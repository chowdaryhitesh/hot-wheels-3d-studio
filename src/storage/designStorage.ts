import type { SavedDesign } from '../types/car';

const DB_NAME = 'hotwheels-3d-studio-db';
const DB_VERSION = 1;
const STORE_NAME = 'designs';
const LOCAL_STORAGE_KEY = 'hotwheels-3d-studio:designs:v1';

export type StorageBackend = 'indexeddb' | 'localstorage';

let dbPromise: Promise<IDBDatabase> | null = null;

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
    return Array.isArray(parsed) ? (parsed as SavedDesign[]) : [];
  } catch {
    return [];
  }
}

function writeLocalStorage(items: SavedDesign[]): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors gracefully if thumbnail data is large
    const trimmed = items.map((item) => ({
      ...item,
      thumbnail: item.thumbnail.length > 100000 ? '' : item.thumbnail,
    }));
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trimmed));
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
      const designs = await new Promise<SavedDesign[]>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as SavedDesign[]);
        req.onerror = () => reject(req.error ?? new Error('IndexedDB read error'));
      });
      return { designs: sortNewest(designs), backend: 'indexeddb' };
    } catch {
      return { designs: sortNewest(readLocalStorage()), backend: 'localstorage' };
    }
  }
  return { designs: sortNewest(readLocalStorage()), backend: 'localstorage' };
}

export async function putDesign(design: SavedDesign): Promise<StorageBackend> {
  if (hasIndexedDB()) {
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(design);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write error'));
      });
      return 'indexeddb';
    } catch {
      // Fallback below
    }
  }
  const existing = readLocalStorage().filter((item) => item.id !== design.id);
  writeLocalStorage(sortNewest([design, ...existing]));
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
