import {
  CAR_MODEL_MAP,
  DECAL_TYPES,
  FRONT_BUMPER_STYLES,
  HEADLIGHT_COLORS,
  PAINT_FINISHES,
  ROOF_ACCESSORIES,
  SIDE_SKIRT_STYLES,
  SPOILER_STYLES,
  TAILLIGHT_COLORS,
  WHEEL_STYLES,
  WINDOW_TINTS,
} from '../data/catalog';
import type { CarConfig, CarModelId, SavedDesign, SculptParams } from '../types/car';

const DB_NAME = 'hotwheels-3d-studio-db';
const DB_VERSION = 1;
const STORE_NAME = 'designs';
const LOCAL_STORAGE_KEY = 'hotwheels-3d-studio:designs:v1';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const SAFE_THUMBNAIL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i;

const PAINT_IDS = new Set(PAINT_FINISHES.map((x) => x.id));
const WHEEL_IDS = new Set(WHEEL_STYLES.map((x) => x.id));
const TINT_IDS = new Set(WINDOW_TINTS.map((x) => x.id));
const DECAL_IDS = new Set(DECAL_TYPES.map((x) => x.id));
const SPOILER_IDS = new Set(SPOILER_STYLES.map((x) => x.id));
const BUMPER_IDS = new Set(FRONT_BUMPER_STYLES.map((x) => x.id));
const SKIRT_IDS = new Set(SIDE_SKIRT_STYLES.map((x) => x.id));
const ROOF_IDS = new Set(ROOF_ACCESSORIES.map((x) => x.id));
const HEADLIGHT_IDS = new Set(HEADLIGHT_COLORS.map((x) => x.id));
const TAILLIGHT_IDS = new Set(TAILLIGHT_COLORS.map((x) => x.id));

const SCULPT_BOUNDS: Record<keyof SculptParams, [number, number]> = {
  bodyWidthScale: [0.88, 1.14],
  wheelbaseScale: [0.9, 1.12],
  roofHeightScale: [0.84, 1.12],
  hoodLengthScale: [0.9, 1.12],
  haunchFlareScale: [0.95, 1.12],
  rideHeightOffset: [-0.07, 0.1],
  trackOffset: [-0.05, 0.08],
  wheelScale: [0.86, 1.16],
  wheelCamberDeg: [-10, 0],
  spoilerHeightScale: [0.72, 1.45],
  spoilerPitchDeg: [0, 32],
  clearcoat: [0, 1],
  metallic: [0, 1],
  roughness: [0.04, 0.92],
  windowOpacity: [0.15, 1],
};

const NULLABLE_SCULPT_KEYS = new Set<keyof SculptParams>([
  'clearcoat',
  'metallic',
  'roughness',
  'windowOpacity',
]);

export type StorageBackend = 'indexeddb' | 'localstorage';

let dbPromise: Promise<IDBDatabase> | null = null;

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function clampFinite(val: unknown, min: number, max: number): number | undefined {
  if (typeof val !== 'number' || !Number.isFinite(val)) return undefined;
  return Math.min(max, Math.max(min, val));
}

function sanitizeSculpt(raw: unknown): Partial<SculptParams> | undefined {
  if (!isPlainObject(raw)) return undefined;
  const out: Partial<SculptParams> = {};
  for (const key of Object.keys(SCULPT_BOUNDS) as (keyof SculptParams)[]) {
    if (!(key in raw)) continue;
    const val = raw[key];
    if (NULLABLE_SCULPT_KEYS.has(key) && val === null) {
      (out as Record<string, number | null>)[key] = null;
      continue;
    }
    const [min, max] = SCULPT_BOUNDS[key];
    const clamped = clampFinite(val, min, max);
    if (clamped !== undefined) {
      (out as Record<string, number | null>)[key] = clamped;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function sanitizeEnum<T extends string>(raw: unknown, allowed: Set<T>, fallback: T): T {
  return typeof raw === 'string' && allowed.has(raw as T) ? (raw as T) : fallback;
}

function sanitizeTimestamp(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : fallback;
}

export function sanitizeThumbnail(raw: unknown): string {
  if (typeof raw !== 'string' || raw.length === 0) return '';
  return SAFE_THUMBNAIL_RE.test(raw) ? raw : '';
}

export function sanitizeDesign(raw: unknown): SavedDesign | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.id !== 'string' || raw.id.trim().length === 0 || raw.id.length > 128) {
    return null;
  }
  if (!isPlainObject(raw.config)) return null;

  const rawModel = raw.config.model;
  if (
    typeof rawModel !== 'string' ||
    !Object.prototype.hasOwnProperty.call(CAR_MODEL_MAP, rawModel)
  ) {
    return null;
  }
  const model = rawModel as CarModelId;
  const defaults = CAR_MODEL_MAP[model].defaultConfig;

  const bodyColor =
    typeof raw.config.bodyColor === 'string' && HEX_COLOR_RE.test(raw.config.bodyColor)
      ? raw.config.bodyColor.toLowerCase()
      : defaults.bodyColor;

  const decalColor =
    typeof raw.config.decalColor === 'string' && HEX_COLOR_RE.test(raw.config.decalColor)
      ? raw.config.decalColor.toLowerCase()
      : defaults.decalColor;

  const decalNumber =
    typeof raw.config.decalNumber === 'string'
      ? raw.config.decalNumber.replace(/[^0-9A-Za-z]/g, '').slice(0, 3)
      : defaults.decalNumber;

  const customText =
    typeof raw.config.customText === 'string'
      ? raw.config.customText.slice(0, 14)
      : defaults.customText;

  const sculpt = sanitizeSculpt(raw.config.sculpt);

  const config: CarConfig = {
    model,
    bodyColor,
    paintFinish: sanitizeEnum(raw.config.paintFinish, PAINT_IDS, defaults.paintFinish),
    wheelStyle: sanitizeEnum(raw.config.wheelStyle, WHEEL_IDS, defaults.wheelStyle),
    windowTint: sanitizeEnum(raw.config.windowTint, TINT_IDS, defaults.windowTint),
    decalType: sanitizeEnum(raw.config.decalType, DECAL_IDS, defaults.decalType),
    decalColor,
    decalNumber,
    customText,
    spoiler: sanitizeEnum(raw.config.spoiler, SPOILER_IDS, defaults.spoiler),
    frontBumper: sanitizeEnum(raw.config.frontBumper, BUMPER_IDS, defaults.frontBumper),
    sideSkirts: sanitizeEnum(raw.config.sideSkirts, SKIRT_IDS, defaults.sideSkirts),
    roofAccessory: sanitizeEnum(raw.config.roofAccessory, ROOF_IDS, defaults.roofAccessory),
    headlightColor: sanitizeEnum(raw.config.headlightColor, HEADLIGHT_IDS, defaults.headlightColor),
    taillightColor: sanitizeEnum(raw.config.taillightColor, TAILLIGHT_IDS, defaults.taillightColor),
    ...(sculpt ? { sculpt } : {}),
  };

  const epochFallback = new Date(0).toISOString();
  const updatedAt = sanitizeTimestamp(raw.updatedAt, epochFallback);
  const createdAt = sanitizeTimestamp(raw.createdAt, updatedAt);
  const name =
    typeof raw.name === 'string' && raw.name.trim().length > 0
      ? raw.name.trim().slice(0, 64)
      : `Custom ${CAR_MODEL_MAP[model].name}`;

  return {
    id: raw.id.trim(),
    name,
    config,
    thumbnail: sanitizeThumbnail(raw.thumbnail),
    createdAt,
    updatedAt,
  };
}

function sanitizeDesignList(raw: unknown): SavedDesign[] {
  if (!Array.isArray(raw)) return [];
  const valid: SavedDesign[] = [];
  for (const item of raw) {
    const clean = sanitizeDesign(item);
    if (clean) valid.push(clean);
  }
  return valid;
}

function hasIndexedDB(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Failed to open IndexedDB'));
    };
  });
  return dbPromise;
}

function readLocalStorage(): SavedDesign[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return sanitizeDesignList(parsed);
  } catch {
    return [];
  }
}

function writeLocalStorage(items: SavedDesign[]): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Strip large thumbnails and retry; swallow QuotaExceededError gracefully
    try {
      const trimmed = items.map((item) => ({
        ...item,
        thumbnail: item.thumbnail.length > 100000 ? '' : item.thumbnail,
      }));
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Storage quota exhausted or disabled; keep app responsive without throwing
    }
  }
}

function sortNewest(list: SavedDesign[]): SavedDesign[] {
  return [...list].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function loadAllDesigns(): Promise<{
  designs: SavedDesign[];
  backend: StorageBackend;
}> {
  if (hasIndexedDB()) {
    try {
      const db = await openDB();
      const rawDesigns = await new Promise<unknown>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error('IndexedDB read error'));
      });
      return { designs: sortNewest(sanitizeDesignList(rawDesigns)), backend: 'indexeddb' };
    } catch {
      return { designs: sortNewest(readLocalStorage()), backend: 'localstorage' };
    }
  }
  return { designs: sortNewest(readLocalStorage()), backend: 'localstorage' };
}

export async function putDesign(design: SavedDesign): Promise<StorageBackend> {
  const safeDesign = sanitizeDesign(design) ?? design;
  if (hasIndexedDB()) {
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(safeDesign);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write error'));
      });
      return 'indexeddb';
    } catch {
      // Fallback below
    }
  }
  const existing = readLocalStorage().filter((item) => item.id !== safeDesign.id);
  writeLocalStorage(sortNewest([safeDesign, ...existing]));
  return 'localstorage';
}

export async function removeDesign(id: string): Promise<StorageBackend> {
  if (hasIndexedDB()) {
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete error'));
      });
      return 'indexeddb';
    } catch {
      // Fallback below
    }
  }
  const remaining = readLocalStorage().filter((item) => item.id !== id);
  writeLocalStorage(remaining);
  return 'localstorage';
}

export async function clearAllDesigns(): Promise<void> {
  if (hasIndexedDB()) {
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Fall through to clear localStorage too
    }
  }
  try {
    window.localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // No-op
  }
}
