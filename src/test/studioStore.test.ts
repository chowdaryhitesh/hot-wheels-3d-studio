import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAR_MODEL_MAP } from '../data/catalog';
import { clearAllDesigns } from '../storage/designStorage';
import { useStudioStore } from '../store/useStudioStore';
import { DEFAULT_SCULPT } from '../types/car';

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
      toastMessage: null,
      toastId: 0,
      importedModel: null,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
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

  it('supports updateSculpt, resetSculpt, and deep-clone isolation of sculpt', async () => {
    useStudioStore.getState().updateSculpt({ bodyWidthScale: 1.08, wheelCamberDeg: -6 });
    expect(useStudioStore.getState().currentConfig.sculpt?.bodyWidthScale).toBe(1.08);
    expect(useStudioStore.getState().currentConfig.sculpt?.wheelCamberDeg).toBe(-6);

    const saved = await useStudioStore.getState().saveCurrentDesign();
    // Baseline, saved record, and currentConfig must not share the same sculpt reference
    expect(useStudioStore.getState().currentConfig.sculpt).not.toBe(saved.config.sculpt);
    expect(useStudioStore.getState().currentConfig.sculpt).not.toBe(
      useStudioStore.getState().baselineConfig.sculpt,
    );

    const copy = await useStudioStore.getState().duplicateDesign(saved.id);
    expect(copy).not.toBeNull();
    expect(copy?.config.sculpt).not.toBe(saved.config.sculpt);

    useStudioStore.getState().updateSculpt({ bodyWidthScale: 0.92 });
    expect(saved.config.sculpt?.bodyWidthScale).toBe(1.08);

    useStudioStore.getState().loadDesign(saved.id);
    expect(useStudioStore.getState().currentConfig.sculpt?.bodyWidthScale).toBe(1.08);
    expect(useStudioStore.getState().currentConfig.sculpt).not.toBe(saved.config.sculpt);

    useStudioStore.getState().resetSculpt();
    expect(useStudioStore.getState().currentConfig.sculpt).toEqual(DEFAULT_SCULPT);
  });

  it('caps undo history at 50 entries (MAX_HISTORY)', () => {
    const store = useStudioStore.getState();
    for (let i = 0; i < 65; i++) {
      store.updateConfig({ decalNumber: String(i).padStart(2, '0') });
    }
    expect(useStudioStore.getState().historyPast).toHaveLength(50);
  });

  it('revokes previous blob URL when replacing or clearing importedModel', () => {
    const originalRevoke = (URL as unknown as { revokeObjectURL?: (u: string) => void })
      .revokeObjectURL;
    const revokeSpy = vi.fn();
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: revokeSpy,
    });

    try {
      useStudioStore.getState().setImportedModel({
        name: 'first.glb',
        url: 'blob:http://localhost/first',
        fileSizeBytes: 1024,
      });
      expect(revokeSpy).not.toHaveBeenCalled();

      // Setting same URL should not revoke it
      useStudioStore.getState().setImportedModel({
        name: 'first.glb',
        url: 'blob:http://localhost/first',
        fileSizeBytes: 1024,
      });
      expect(revokeSpy).not.toHaveBeenCalled();

      // Replacing with a new blob URL revokes the old one
      useStudioStore.getState().setImportedModel({
        name: 'second.glb',
        url: 'blob:http://localhost/second',
        fileSizeBytes: 2048,
      });
      expect(revokeSpy).toHaveBeenCalledTimes(1);
      expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/first');

      // Non-blob URLs are never revoked
      useStudioStore.getState().setImportedModel({
        name: 'data.gltf',
        url: 'data:model/gltf+json;base64,e30=',
        fileSizeBytes: 64,
      });
      expect(revokeSpy).toHaveBeenCalledTimes(2);
      expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/second');

      // Clearing a data URL does not call revokeObjectURL
      useStudioStore.getState().setImportedModel(null);
      expect(revokeSpy).toHaveBeenCalledTimes(2);
    } finally {
      if (originalRevoke) {
        Object.defineProperty(URL, 'revokeObjectURL', {
          configurable: true,
          writable: true,
          value: originalRevoke,
        });
      } else {
        delete (URL as unknown as { revokeObjectURL?: unknown }).revokeObjectURL;
      }
    }
  });

  it('increments toastId even when firing the same message repeatedly', () => {
    useStudioStore.getState().showToast('Saved!');
    const id1 = useStudioStore.getState().toastId;
    useStudioStore.getState().showToast('Saved!');
    const id2 = useStudioStore.getState().toastId;
    expect(id2).toBeGreaterThan(id1);

    useStudioStore.getState().showToast(null);
    expect(useStudioStore.getState().toastMessage).toBeNull();
    expect(useStudioStore.getState().toastId).toBe(id2);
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
