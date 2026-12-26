import { create } from 'zustand';
import { CAR_MODEL_MAP, CAR_MODELS, createRandomConfig } from '../data/catalog';
import {
  loadAllDesigns,
  putDesign,
  removeDesign,
  type StorageBackend,
} from '../storage/designStorage';
import type {
  CameraPreset,
  CarConfig,
  CarModelId,
  ImportedModelState,
  SavedDesign,
  SculptParams,
  StudioInspectionState,
} from '../types/car';
import { DEFAULT_SCULPT } from '../types/car';

const MAX_HISTORY = 50;

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `design-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function cloneConfig(config: CarConfig): CarConfig {
  return {
    ...config,
    ...(config.sculpt ? { sculpt: { ...config.sculpt } } : {}),
  };
}

function configsEqual(a: CarConfig, b: CarConfig): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export interface StudioState {
  currentConfig: CarConfig;
  baselineConfig: CarConfig;
  designName: string;
  editingDesignId: string | null;
  historyPast: CarConfig[];
  historyFuture: CarConfig[];
  cameraPreset: CameraPreset;
  cameraRequestId: number;
  autoRotate: boolean;
  transparentExport: boolean;
  compareMode: boolean;
  isFullscreen: boolean;
  savedDesigns: SavedDesign[];
  designsLoaded: boolean;
  storageBackend: StorageBackend;
  toastMessage: string | null;
  toastId: number;
  inspection: StudioInspectionState;
  importedModel: ImportedModelState | null;

  updateConfig: (patch: Partial<CarConfig>) => void;
  updateSculpt: (patch: Partial<SculptParams>) => void;
  resetSculpt: () => void;
  updateInspection: (patch: Partial<StudioInspectionState>) => void;
  setImportedModel: (model: ImportedModelState | null) => void;
  setModel: (model: CarModelId, applyDefaults?: boolean) => void;
  setDesignName: (name: string) => void;
  undo: () => void;
  redo: () => void;
  randomize: () => void;
  resetConfig: () => void;
  setBaselineToCurrent: () => void;
  setCompareMode: (enabled: boolean) => void;
  requestCameraPreset: (preset: CameraPreset) => void;
  toggleAutoRotate: () => void;
  setAutoRotate: (enabled: boolean) => void;
  setTransparentExport: (enabled: boolean) => void;
  setFullscreen: (enabled: boolean) => void;
  showToast: (msg: string | null) => void;

  hydrateDesigns: () => Promise<void>;
  saveCurrentDesign: (thumbnail?: string, saveAsNew?: boolean) => Promise<SavedDesign>;
  loadDesign: (id: string) => SavedDesign | null;
  duplicateDesign: (id: string) => Promise<SavedDesign | null>;
  renameDesign: (id: string, name: string) => Promise<void>;
  deleteDesign: (id: string) => Promise<void>;
  seedDemoDesigns: () => Promise<void>;
}

const initialModel = CAR_MODEL_MAP.sports;

export const useStudioStore = create<StudioState>((set, get) => ({
  currentConfig: cloneConfig(initialModel.defaultConfig),
  baselineConfig: cloneConfig(initialModel.defaultConfig),
  designName: 'Crimson Apex GT-R',
  editingDesignId: null,
  historyPast: [],
  historyFuture: [],
  cameraPreset: 'hero',
  cameraRequestId: 0,
  autoRotate: false,
  transparentExport: false,
  compareMode: false,
  isFullscreen: false,
  savedDesigns: [],
  designsLoaded: false,
  storageBackend: 'indexeddb',
  toastMessage: null,
  toastId: 0,
  inspection: {
    wireframe: false,
    xray: false,
    exploded: 0,
    showGridDimensions: false,
  },
  importedModel: null,

  updateConfig: (patch) => {
    const prev = get().currentConfig;
    const next: CarConfig = cloneConfig({ ...prev, ...patch });
    if (configsEqual(prev, next)) return;
    set((state) => ({
      currentConfig: next,
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneConfig(prev)],
      historyFuture: [],
    }));
  },

  updateSculpt: (patch) => {
    const prev = get().currentConfig;
    const nextSculpt: SculptParams = { ...DEFAULT_SCULPT, ...(prev.sculpt ?? {}), ...patch };
    const next: CarConfig = { ...prev, sculpt: nextSculpt };
    if (configsEqual(prev, next)) return;
    set((state) => ({
      currentConfig: next,
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneConfig(prev)],
      historyFuture: [],
    }));
  },

  resetSculpt: () => {
    const prev = get().currentConfig;
    const next: CarConfig = { ...prev, sculpt: { ...DEFAULT_SCULPT } };
    if (configsEqual(prev, next)) return;
    set((state) => ({
      currentConfig: next,
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneConfig(prev)],
      historyFuture: [],
    }));
  },

  updateInspection: (patch) =>
    set((state) => ({
      inspection: { ...state.inspection, ...patch },
    })),

  setImportedModel: (model) => {
    const prev = get().importedModel;
    if (prev?.url && prev.url !== model?.url && prev.url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(prev.url);
      } catch {
        // Ignore revoke error
      }
    }
    set({ importedModel: model });
  },

  setModel: (model, applyDefaults = false) => {
    const prev = get().currentConfig;
    const meta = CAR_MODEL_MAP[model];
    const next: CarConfig = applyDefaults
      ? cloneConfig(meta.defaultConfig)
      : cloneConfig({ ...prev, model });
    if (configsEqual(prev, next)) return;
    set((state) => ({
      currentConfig: next,
      baselineConfig: applyDefaults ? cloneConfig(meta.defaultConfig) : state.baselineConfig,
      designName: applyDefaults ? `Custom ${meta.name}` : state.designName,
      editingDesignId: applyDefaults ? null : state.editingDesignId,
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneConfig(prev)],
      historyFuture: [],
    }));
  },

  setDesignName: (name) => set({ designName: name }),

  undo: () => {
    const { historyPast, currentConfig, historyFuture } = get();
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    set({
      currentConfig: cloneConfig(previous),
      historyPast: historyPast.slice(0, -1),
      historyFuture: [cloneConfig(currentConfig), ...historyFuture.slice(0, MAX_HISTORY - 1)],
    });
  },

  redo: () => {
    const { historyPast, currentConfig, historyFuture } = get();
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    set({
      currentConfig: cloneConfig(next),
      historyPast: [...historyPast.slice(-(MAX_HISTORY - 1)), cloneConfig(currentConfig)],
      historyFuture: historyFuture.slice(1),
    });
  },

  randomize: () => {
    const prev = get().currentConfig;
    const next = cloneConfig(createRandomConfig());
    const modelName = CAR_MODEL_MAP[next.model].name;
    set((state) => ({
      currentConfig: next,
      designName: `Custom ${modelName} #${next.decalNumber}`,
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneConfig(prev)],
      historyFuture: [],
    }));
  },

  resetConfig: () => {
    const prev = get().currentConfig;
    const defaults = cloneConfig(CAR_MODEL_MAP[prev.model].defaultConfig);
    set((state) => ({
      currentConfig: defaults,
      baselineConfig: cloneConfig(defaults),
      compareMode: false,
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneConfig(prev)],
      historyFuture: [],
    }));
  },

  setBaselineToCurrent: () => {
    set((state) => ({ baselineConfig: cloneConfig(state.currentConfig) }));
  },

  setCompareMode: (enabled) => set({ compareMode: enabled }),

  requestCameraPreset: (preset) =>
    set((state) => ({
      cameraPreset: preset,
      cameraRequestId: state.cameraRequestId + 1,
      autoRotate: false,
    })),

  toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),
  setAutoRotate: (enabled) => set({ autoRotate: enabled }),
  setTransparentExport: (enabled) => set({ transparentExport: enabled }),
  setFullscreen: (enabled) => set({ isFullscreen: enabled }),
  showToast: (msg) =>
    set((state) => ({
      toastMessage: msg,
      toastId: msg === null ? state.toastId : state.toastId + 1,
    })),

  hydrateDesigns: async () => {
    const { designs, backend } = await loadAllDesigns();
    set({
      savedDesigns: designs,
      designsLoaded: true,
      storageBackend: backend,
    });
  },

  saveCurrentDesign: async (thumbnail = '', saveAsNew = false) => {
    const { currentConfig, designName, editingDesignId, savedDesigns } = get();
    const trimmedName = designName.trim() || `Custom ${CAR_MODEL_MAP[currentConfig.model].name}`;
    const now = new Date().toISOString();
    const existing =
      !saveAsNew && editingDesignId
        ? savedDesigns.find((d) => d.id === editingDesignId)
        : undefined;

    const record: SavedDesign = {
      id: existing ? existing.id : generateId(),
      name: trimmedName,
      config: cloneConfig(currentConfig),
      thumbnail: thumbnail || existing?.thumbnail || '',
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    };

    const backend = await putDesign(record);
    const updatedList = [record, ...savedDesigns.filter((d) => d.id !== record.id)].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    set({
      savedDesigns: updatedList,
      editingDesignId: record.id,
      designName: record.name,
      storageBackend: backend,
      baselineConfig: cloneConfig(currentConfig),
    });
    return record;
  },

  loadDesign: (id) => {
    const found = get().savedDesigns.find((d) => d.id === id);
    if (!found) return null;
    const prev = get().currentConfig;
    set((state) => ({
      currentConfig: cloneConfig(found.config),
      baselineConfig: cloneConfig(found.config),
      designName: found.name,
      editingDesignId: found.id,
      compareMode: false,
      historyPast: [...state.historyPast.slice(-(MAX_HISTORY - 1)), cloneConfig(prev)],
      historyFuture: [],
    }));
    return found;
  },

  duplicateDesign: async (id) => {
    const found = get().savedDesigns.find((d) => d.id === id);
    if (!found) return null;
    const now = new Date().toISOString();
    const copy: SavedDesign = {
      id: generateId(),
      name: `${found.name} (Copy)`,
      config: cloneConfig(found.config),
      thumbnail: found.thumbnail,
      createdAt: now,
      updatedAt: now,
    };
    const backend = await putDesign(copy);
    set((state) => ({
      savedDesigns: [copy, ...state.savedDesigns],
      storageBackend: backend,
    }));
    return copy;
  },

  renameDesign: async (id, name) => {
    const found = get().savedDesigns.find((d) => d.id === id);
    if (!found) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    const updated: SavedDesign = {
      ...found,
      name: trimmed,
      updatedAt: new Date().toISOString(),
    };
    const backend = await putDesign(updated);
    set((state) => ({
      savedDesigns: state.savedDesigns
        .map((d) => (d.id === id ? updated : d))
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
      designName: state.editingDesignId === id ? trimmed : state.designName,
      storageBackend: backend,
    }));
  },

  deleteDesign: async (id) => {
    const backend = await removeDesign(id);
    set((state) => ({
      savedDesigns: state.savedDesigns.filter((d) => d.id !== id),
      editingDesignId: state.editingDesignId === id ? null : state.editingDesignId,
      storageBackend: backend,
    }));
  },

  seedDemoDesigns: async () => {
    const now = Date.now();
    const presets: { name: string; offsetMin: number; config: CarConfig }[] = [
      {
        name: 'Monza Midnight GT-R',
        offsetMin: 5,
        config: cloneConfig(CAR_MODELS[0].defaultConfig),
      },
      {
        name: 'Solar Flare V8 Titan',
        offsetMin: 25,
        config: cloneConfig(CAR_MODELS[1].defaultConfig),
      },
      {
        name: 'Cobalt Aero Valkyrie',
        offsetMin: 60,
        config: cloneConfig(CAR_MODELS[2].defaultConfig),
      },
    ];

    const created: SavedDesign[] = [];
    for (const p of presets) {
      const ts = new Date(now - p.offsetMin * 60_000).toISOString();
      const design: SavedDesign = {
        id: generateId(),
        name: p.name,
        config: p.config,
        thumbnail: '',
        createdAt: ts,
        updatedAt: ts,
      };
      await putDesign(design);
      created.push(design);
    }

    set((state) => ({
      savedDesigns: [...created, ...state.savedDesigns].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    }));
  },
}));
