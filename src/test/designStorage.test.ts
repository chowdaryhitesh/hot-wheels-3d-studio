import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAR_MODEL_MAP } from '../data/catalog';
import {
  clearAllDesigns,
  loadAllDesigns,
  putDesign,
  removeDesign,
  sanitizeDesign,
  sanitizeThumbnail,
} from '../storage/designStorage';
import type { SavedDesign } from '../types/car';

const STORAGE_KEY = 'hotwheels-3d-studio:designs:v1';

function makeValidDesign(overrides?: Partial<SavedDesign>): SavedDesign {
  const now = new Date('2026-01-15T12:00:00.000Z').toISOString();
  return {
    id: 'valid-id-1',
    name: 'Test Build',
    config: { ...CAR_MODEL_MAP.sports.defaultConfig },
    thumbnail: 'data:image/jpeg;base64,abc123',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('designStorage hardening & fallback', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await clearAllDesigns();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('falls back to localStorage when IndexedDB is unavailable', async () => {
    const design = makeValidDesign();
    const backend = await putDesign(design);
    expect(backend).toBe('localstorage');

    const loaded = await loadAllDesigns();
    expect(loaded.backend).toBe('localstorage');
    expect(loaded.designs).toHaveLength(1);
    expect(loaded.designs[0].id).toBe('valid-id-1');

    const delBackend = await removeDesign('valid-id-1');
    expect(delBackend).toBe('localstorage');
    const afterDelete = await loadAllDesigns();
    expect(afterDelete.designs).toHaveLength(0);
  });

  it('falls back safely when localStorage contains corrupt JSON', async () => {
    window.localStorage.setItem(STORAGE_KEY, '{not valid json!!!');
    const loaded = await loadAllDesigns();
    expect(loaded.designs).toEqual([]);

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ not: 'an array' }));
    const loadedObj = await loadAllDesigns();
    expect(loadedObj.designs).toEqual([]);
  });

  it('filters invalid models and sanitizes hex colors, thumbnails, enums, and sculpt values', async () => {
    const dirtyRecords = [
      null,
      { id: '', name: 'Empty ID', config: { model: 'sports' } },
      { id: 'bad-model', name: 'Unknown', config: { model: 'spaceship' } },
      {
        id: 'dirty-valid',
        name: '  Sanitized Car  ',
        config: {
          model: 'supercar',
          bodyColor: 'javascript:alert(1)',
          decalColor: '#zzz',
          paintFinish: 'radioactive',
          wheelStyle: 'hover',
          windowTint: 'mirror',
          decalType: 'graffiti',
          decalNumber: '99!!88',
          customText: 'THIS TEXT IS MUCH TOO LONG FOR A DOOR',
          sculpt: {
            bodyWidthScale: 9.9,
            wheelbaseScale: Number.NaN,
            rideHeightOffset: -5,
            wheelCamberDeg: -45,
            clearcoat: null,
            metallic: 1.5,
            roughness: -1,
            windowOpacity: 0.01,
          },
        },
        thumbnail: 'data:image/svg+xml;base64,PHN2Zz4=',
        createdAt: 'not-a-date',
        updatedAt: 'also-invalid',
      },
    ];

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dirtyRecords));
    const { designs } = await loadAllDesigns();
    expect(designs).toHaveLength(1);

    const d = designs[0];
    expect(d.id).toBe('dirty-valid');
    expect(d.name).toBe('Sanitized Car');
    expect(d.config.bodyColor).toBe(CAR_MODEL_MAP.supercar.defaultConfig.bodyColor);
    expect(d.config.decalColor).toBe(CAR_MODEL_MAP.supercar.defaultConfig.decalColor);
    expect(d.config.paintFinish).toBe(CAR_MODEL_MAP.supercar.defaultConfig.paintFinish);
    expect(d.config.wheelStyle).toBe(CAR_MODEL_MAP.supercar.defaultConfig.wheelStyle);
    expect(d.config.decalNumber).toBe('998');
    expect(d.config.customText.length).toBe(14);
    expect(d.thumbnail).toBe('');
    expect(d.config.sculpt?.bodyWidthScale).toBe(1.14);
    expect(d.config.sculpt?.wheelbaseScale).toBeUndefined();
    expect(d.config.sculpt?.rideHeightOffset).toBe(-0.07);
    expect(d.config.sculpt?.wheelCamberDeg).toBe(-10);
    expect(d.config.sculpt?.clearcoat).toBeNull();
    expect(d.config.sculpt?.metallic).toBe(1);
    expect(d.config.sculpt?.roughness).toBe(0.04);
    expect(d.config.sculpt?.windowOpacity).toBe(0.15);
    expect(Number.isFinite(Date.parse(d.updatedAt))).toBe(true);
  });

  it('rejects dangerous thumbnail schemes and preserves valid raster data URLs', () => {
    expect(sanitizeThumbnail('javascript:alert(1)')).toBe('');
    expect(sanitizeThumbnail('https://example.com/evil.png')).toBe('');
    expect(sanitizeThumbnail('data:image/svg+xml;base64,PHN2Zz4=')).toBe('');
    expect(sanitizeThumbnail('data:image/png;base64,iVBORw0KGgo=')).toBe(
      'data:image/png;base64,iVBORw0KGgo=',
    );
    expect(sanitizeThumbnail('data:image/webp;base64,UklGRg==')).toBe(
      'data:image/webp;base64,UklGRg==',
    );
    expect(sanitizeDesign(makeValidDesign({ thumbnail: 'data:image/png;base64,AA==' }))?.thumbnail).toBe(
      'data:image/png;base64,AA==',
    );
  });

  it('falls back to localStorage when IndexedDB open fails', async () => {
    const originalIDB = window.indexedDB;
    Object.defineProperty(window, 'indexedDB', {
      configurable: true,
      value: {
        open: () => {
          throw new Error('IDB blocked');
        },
      },
    });
    try {
      const backend = await putDesign(makeValidDesign({ id: 'idb-fail-1' }));
      expect(backend).toBe('localstorage');
      const loaded = await loadAllDesigns();
      expect(loaded.backend).toBe('localstorage');
      expect(loaded.designs[0].id).toBe('idb-fail-1');
    } finally {
      Object.defineProperty(window, 'indexedDB', {
        configurable: true,
        value: originalIDB,
      });
    }
  });

  it('handles QuotaExceededError gracefully when writing to localStorage fallback', async () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    const largeThumb = `data:image/png;base64,${'A'.repeat(120000)}`;
    await expect(putDesign(makeValidDesign({ thumbnail: largeThumb }))).resolves.toBe('localstorage');
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
