// ============================================================================
// NOOR — IndexedDB Custom Mobile Ringtone Storage
// Lets users pick any audio file from their phone/device and use it for
// Nafl prayers, Sehri/Iftar alarms, or prayer alerts offline.
// ============================================================================

const DB_NAME = 'noor_custom_ringtone_db';
const DB_VERSION = 1;
const STORE_NAME = 'ringtones';
const RINGTONE_KEY = 'user_alarm_ringtone';
const MAX_RINGTONE_BYTES = 15 * 1024 * 1024; // 15 MB

export interface StoredCustomRingtone {
  blob: Blob;
  fileName: string;
  mimeType: string;
  size: number;
  updatedAt: string;
}

let cachedObjectUrl: string | null = null;

function openRingtoneDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Could not open ringtone store'));
  });
}

export function isSupportedAudioFile(file: File): boolean {
  if (file.type && file.type.startsWith('audio/')) return true;
  return /\.(mp3|wav|m4a|ogg|aac|flac|webm|opus)$/i.test(file.name);
}

export async function saveCustomRingtone(
  file: File
): Promise<{ ok: true; record: StoredCustomRingtone } | { ok: false; error: string }> {
  if (!isSupportedAudioFile(file)) {
    return { ok: false, error: 'INVALID_AUDIO_TYPE' };
  }
  if (file.size <= 0 || file.size > MAX_RINGTONE_BYTES) {
    return { ok: false, error: 'AUDIO_TOO_LARGE' };
  }

  try {
    const db = await openRingtoneDb();
    const record: StoredCustomRingtone = {
      blob: file,
      fileName: file.name.slice(0, 120),
      mimeType: file.type || 'audio/mpeg',
      size: file.size,
      updatedAt: new Date().toISOString(),
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record, RINGTONE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to store ringtone'));
    });
    db.close();
    revokeCustomRingtoneObjectUrl();
    return { ok: true, record };
  } catch {
    return { ok: false, error: 'STORAGE_FAILED' };
  }
}

export async function loadCustomRingtone(): Promise<StoredCustomRingtone | null> {
  try {
    const db = await openRingtoneDb();
    const record = await new Promise<StoredCustomRingtone | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RINGTONE_KEY);
      req.onsuccess = () => resolve((req.result as StoredCustomRingtone | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('Failed to load ringtone'));
    });
    db.close();
    return record;
  } catch {
    return null;
  }
}

export async function deleteCustomRingtone(): Promise<boolean> {
  try {
    const db = await openRingtoneDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(RINGTONE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete ringtone'));
    });
    db.close();
    revokeCustomRingtoneObjectUrl();
    return true;
  } catch {
    return false;
  }
}

export async function getCustomRingtoneObjectUrl(): Promise<string | null> {
  if (cachedObjectUrl) return cachedObjectUrl;
  const record = await loadCustomRingtone();
  if (!record?.blob || typeof URL === 'undefined') return null;
  cachedObjectUrl = URL.createObjectURL(record.blob);
  return cachedObjectUrl;
}

export function revokeCustomRingtoneObjectUrl(): void {
  if (cachedObjectUrl && typeof URL !== 'undefined') {
    try {
      URL.revokeObjectURL(cachedObjectUrl);
    } catch {
      // ignore
    }
    cachedObjectUrl = null;
  }
}
