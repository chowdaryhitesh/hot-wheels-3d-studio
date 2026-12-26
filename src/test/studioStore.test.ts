import { beforeEach, describe, expect, it } from 'vitest';
import { CAR_MODEL_MAP } from '../data/catalog';
import { clearAllDesigns } from '../storage/designStorage';
import { useStudioStore } from '../store/useStudioStore';

describe('useStudioStore state & persistence', () => {
  beforeEach(async () => {
    await clearAllDesigns();
    useStudioStore.setState({
      currentConfig: { ...CAR_MODEL_MAP.sports.defaultConfig },
      baselineConfig: { ...CAR_MODEL_MAP.sports.defaultConfig },
      designName: 'Test Build',
      editingDesignId: null,
      historyPast: [],
      historyFuture: [],
      savedDesigns: [],
      designsLoaded: true,
      compareMode: false,
      autoRotate: false,
      cameraPreset: 'hero',
      cameraRequestId: 0,
    });
  });

  it('supports undo and redo across customizations', () => {
    const store = useStudioStore.getState();
    const initialColor = store.currentConfig.bodyColor;

    store.updateConfig({ bodyColor: '#1458d6' });
    store.updateConfig({ wheelStyle: 'racing' });
    expect(useStudioStore.getState().currentConfig.bodyColor).toBe('#1458d6');
    expect(useStudioStore.getState().currentConfig.wheelStyle).toBe('racing');
    expect(useStudioStore.getState().historyPast).toHaveLength(2);

    useStudioStore.getState().undo();
    expect(useStudioStore.getState().currentConfig.wheelStyle).toBe('sport');
    expect(useStudioStore.getState().currentConfig.bodyColor).toBe('#1458d6');

    useStudioStore.getState().undo();
    expect(useStudioStore.getState().currentConfig.bodyColor).toBe(initialColor);

    useStudioStore.getState().redo();
    expect(useStudioStore.getState().currentConfig.bodyColor).toBe('#1458d6');
  });

  it('saves, reloads, duplicates, renames, and deletes designs', async () => {
    useStudioStore.getState().setModel('muscle', true);
    useStudioStore.getState().updateConfig({
      bodyColor: '#6e28b5',
      paintFinish: 'pearl',
      wheelStyle: 'black-alloy',
      customText: 'NITRO',
    });
    useStudioStore.getState().setDesignName('Purple Titan');

    const saved = await useStudioStore.getState().saveCurrentDesign('data:image/jpeg;base64,abc');
    expect(saved.name).toBe('Purple Titan');
    expect(useStudioStore.getState().savedDesigns).toHaveLength(1);

    // Edit and duplicate
    await useStudioStore.getState().renameDesign(saved.id, 'Royal Titan');
    expect(useStudioStore.getState().savedDesigns[0].name).toBe('Royal Titan');

    const copy = await useStudioStore.getState().duplicateDesign(saved.id);
    expect(copy).not.toBeNull();
    expect(copy?.name).toBe('Royal Titan (Copy)');
    expect(useStudioStore.getState().savedDesigns).toHaveLength(2);

    // Switch car and reopen saved design
    useStudioStore.getState().setModel('suv', true);
    expect(useStudioStore.getState().currentConfig.model).toBe('suv');
    useStudioStore.getState().loadDesign(saved.id);
    expect(useStudioStore.getState().currentConfig.model).toBe('muscle');
    expect(useStudioStore.getState().currentConfig.bodyColor).toBe('#6e28b5');
    expect(useStudioStore.getState().currentConfig.customText).toBe('NITRO');

    // Hydrate fresh from storage
    useStudioStore.setState({ savedDesigns: [], designsLoaded: false });
    await useStudioStore.getState().hydrateDesigns();
    expect(useStudioStore.getState().savedDesigns).toHaveLength(2);

    // Delete
    await useStudioStore.getState().deleteDesign(saved.id);
    expect(useStudioStore.getState().savedDesigns).toHaveLength(1);
  });

  it('randomizes config and tracks camera preset requests', () => {
    useStudioStore.getState().randomize();
    expect(useStudioStore.getState().historyPast.length).toBeGreaterThanOrEqual(1);

    useStudioStore.getState().toggleAutoRotate();
    expect(useStudioStore.getState().autoRotate).toBe(true);

    useStudioStore.getState().requestCameraPreset('rear');
    expect(useStudioStore.getState().cameraPreset).toBe('rear');
    expect(useStudioStore.getState().autoRotate).toBe(false);
    expect(useStudioStore.getState().cameraRequestId).toBe(1);
  });
});
