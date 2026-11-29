// Local-only IndexedDB storage. Nothing here ever leaves the device.
const DB_NAME = 'romy-photo-party';
const DB_VERSION = 1;

export interface SessionMeta {
  id: string;
  createdAt: number;
  themeId: string;
  layout: string;
  photoCount: number;
  thumb: Blob;
}

export interface SessionRecord extends SessionMeta {
  final: Blob;
  originals: Blob[];
}

export interface ImportedAsset {
  id: string;
  name: string;
  createdAt: number;
  blob: Blob; // re-encoded PNG
  kind?: 'sticker' | 'frame'; // missing = sticker (older imports)
  width: number;
  height: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

export function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new StorageError('unavailable', 'IndexedDB indisponible'));
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('sessions')) db.createObjectStore('sessions', { keyPath: 'id' }).createIndex('createdAt', 'createdAt');
      if (!db.objectStoreNames.contains('blobs')) db.createObjectStore('blobs');
      if (!db.objectStoreNames.contains('imports')) db.createObjectStore('imports', { keyPath: 'id' });
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      dbPromise = null;
      reject(toStorageError(req.error));
    };
    req.onblocked = () => reject(new StorageError('blocked', 'Base de données bloquée'));
  });
  return dbPromise;
}

export class StorageError extends Error {
  constructor(public kind: 'quota' | 'unavailable' | 'blocked' | 'unknown', message: string) {
    super(message);
  }
}

function toStorageError(e: unknown): StorageError {
  if (e instanceof StorageError) return e;
  const name = (e as DOMException | null)?.name ?? '';
  if (name === 'QuotaExceededError') return new StorageError('quota', "Plus assez d'espace de stockage");
  return new StorageError('unknown', (e as Error | null)?.message || 'Erreur de stockage');
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(toStorageError(tx.error));
    tx.onabort = () => reject(toStorageError(tx.error ?? new DOMException('aborted', 'AbortError')));
  });
}

function reqP<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(toStorageError(r.error));
  });
}

export function newId(): string {
  const rnd = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${rnd}`;
}

/** Saves the session atomically; resolves only after the transaction has committed. */
export async function saveSession(rec: SessionRecord): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(['sessions', 'blobs'], 'readwrite');
  const done = txDone(tx);
  const meta: SessionMeta = { id: rec.id, createdAt: rec.createdAt, themeId: rec.themeId, layout: rec.layout, photoCount: rec.originals.length, thumb: rec.thumb };
  tx.objectStore('sessions').put(meta);
  const blobs = tx.objectStore('blobs');
  blobs.put(rec.final, `${rec.id}/final`);
  rec.originals.forEach((b, i) => blobs.put(b, `${rec.id}/orig-${i}`));
  await done;
}

export async function listSessions(): Promise<SessionMeta[]> {
  const db = await openDb();
  const all = await reqP(db.transaction('sessions').objectStore('sessions').getAll() as IDBRequest<SessionMeta[]>);
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getFinal(id: string): Promise<Blob | undefined> {
  const db = await openDb();
  return reqP(db.transaction('blobs').objectStore('blobs').get(`${id}/final`) as IDBRequest<Blob | undefined>);
}

export async function getOriginal(id: string, i: number): Promise<Blob | undefined> {
  const db = await openDb();
  return reqP(db.transaction('blobs').objectStore('blobs').get(`${id}/orig-${i}`) as IDBRequest<Blob | undefined>);
}

export async function deleteSession(id: string): Promise<void> {
  const db = await openDb();
  const meta = await reqP(db.transaction('sessions').objectStore('sessions').get(id) as IDBRequest<SessionMeta | undefined>);
  const tx = db.transaction(['sessions', 'blobs'], 'readwrite');
  const done = txDone(tx);
  tx.objectStore('sessions').delete(id);
  const blobs = tx.objectStore('blobs');
  blobs.delete(`${id}/final`);
  for (let i = 0; i < Math.max(meta?.photoCount ?? 0, 8); i++) blobs.delete(`${id}/orig-${i}`);
  await done;
}

export async function saveImport(a: ImportedAsset): Promise<void> {
  const db = await openDb();
  const tx = db.transaction('imports', 'readwrite');
  const done = txDone(tx);
  tx.objectStore('imports').put(a);
  await done;
}

export async function listImports(): Promise<ImportedAsset[]> {
  const db = await openDb();
  const all = await reqP(db.transaction('imports').objectStore('imports').getAll() as IDBRequest<ImportedAsset[]>);
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function deleteImport(id: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction('imports', 'readwrite');
  const done = txDone(tx);
  tx.objectStore('imports').delete(id);
  await done;
}

export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}

export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  try {
    const e = await navigator.storage?.estimate?.();
    return e ? { usage: e.usage ?? 0, quota: e.quota ?? 0 } : null;
  } catch {
    return null;
  }
}

/** Test hook: forces the next saves to fail with a quota error. */
export const faults = { failNextSaves: 0 };
export async function saveSessionWithFaults(rec: SessionRecord) {
  if (faults.failNextSaves > 0) {
    faults.failNextSaves--;
    throw new StorageError('quota', "Plus assez d'espace de stockage (simulé)");
  }
  return saveSession(rec);
}
