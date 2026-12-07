import {
  buildAyahAudioApiUrl,
  getSurahGlobalRange,
  isVerifiedReciterId,
  type VerifiedReciterId,
} from '../shared/audioCatalog';
import { CANONICAL_SURAH_AYAH_COUNTS } from '../shared/surahNamesBn';

const AUDIO_CACHE_NAME = 'noor-audio-verified-v1';

export interface CachedSurahAudioEntry {
  reciterId: VerifiedReciterId;
  bitrate: number;
  surahNumber: number;
  cachedAyahs: number;
  totalAyahs: number;
  complete: boolean;
}

export interface AudioOfflineCacheStats {
  totalFiles: number;
  approxKB: number;
  cachedSurahs: CachedSurahAudioEntry[];
}

async function openAudioCache(): Promise<Cache | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    return await window.caches.open(AUDIO_CACHE_NAME);
  } catch {
    return null;
  }
}

/**
 * Checks if a specific canonical ayah MP3 is already cached locally.
 * If cached, returns an object URL backed by the local Blob (works 100% offline).
 */
export async function resolveCachedAyahBlobUrl(
  reciterId: VerifiedReciterId,
  bitrate: number,
  globalAyahNumber: number
): Promise<{ blobUrl: string; revoke: () => void } | null> {
  const cache = await openAudioCache();
  if (!cache) return null;
  const apiUrl = buildAyahAudioApiUrl(reciterId, bitrate, globalAyahNumber);
  try {
    const match = await cache.match(apiUrl);
    if (!match) return null;
    const blob = await match.blob();
    const blobUrl = URL.createObjectURL(blob);
    return {
      blobUrl,
      revoke: () => URL.revokeObjectURL(blobUrl),
    };
  } catch {
    return null;
  }
}

/**
 * Opportunistically fetches and caches an ayah MP3 into CacheStorage (used for seamless preloading).
 */
export async function prefetchSingleAyahAudio(
  reciterId: VerifiedReciterId,
  bitrate: number,
  globalAyahNumber: number,
  signal?: AbortSignal
): Promise<boolean> {
  const apiUrl = buildAyahAudioApiUrl(reciterId, bitrate, globalAyahNumber);
  const cache = await openAudioCache();

  if (cache) {
    const existing = await cache.match(apiUrl);
    if (existing) return true;
  }

  try {
    const res = await fetch(apiUrl, { signal });
    if (!res.ok) return false;
    if (cache) {
      try {
        await cache.put(apiUrl, res.clone());
      } catch {
        // Storage quota reached — continue streaming gracefully
      }
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Downloads all canonical ayahs of a Surah for offline listening with polite concurrency (3 at a time).
 */
export async function downloadSurahAudioOffline(
  reciterId: VerifiedReciterId,
  bitrate: number,
  surahNumber: number,
  onProgress?: (completed: number, total: number) => void,
  signal?: AbortSignal
): Promise<{ downloaded: number; total: number; cancelled: boolean }> {
  const range = getSurahGlobalRange(surahNumber);
  if (!range) return { downloaded: 0, total: 0, cancelled: false };

  const total = range.count;
  let completed = 0;
  let cancelled = false;
  const queue: number[] = [];
  for (let g = range.start; g <= range.end; g++) {
    queue.push(g);
  }

  const worker = async () => {
    while (queue.length > 0) {
      if (signal?.aborted) {
        cancelled = true;
        return;
      }
      const nextGlobal = queue.shift();
      if (nextGlobal === undefined) return;
      const ok = await prefetchSingleAyahAudio(reciterId, bitrate, nextGlobal, signal);
      if (ok) {
        completed++;
        onProgress?.(completed, total);
      } else if (signal?.aborted) {
        cancelled = true;
        return;
      }
    }
  };

  const concurrency = Math.min(3, total);
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return { downloaded: completed, total, cancelled };
}

export async function removeSurahAudioCache(
  reciterId: VerifiedReciterId,
  bitrate: number,
  surahNumber: number
): Promise<number> {
  const cache = await openAudioCache();
  const range = getSurahGlobalRange(surahNumber);
  if (!cache || !range) return 0;

  let removed = 0;
  for (let g = range.start; g <= range.end; g++) {
    const apiUrl = buildAyahAudioApiUrl(reciterId, bitrate, g);
    const deleted = await cache.delete(apiUrl);
    if (deleted) removed++;
  }
  return removed;
}

function mapGlobalAyahToSurahNumber(globalAyah: number): number | null {
  let cursor = 1;
  for (let i = 0; i < CANONICAL_SURAH_AYAH_COUNTS.length; i++) {
    const count = CANONICAL_SURAH_AYAH_COUNTS[i];
    if (globalAyah >= cursor && globalAyah < cursor + count) {
      return i + 1;
    }
    cursor += count;
  }
  return null;
}

export async function getAudioCacheStats(): Promise<AudioOfflineCacheStats> {
  const cache = await openAudioCache();
  if (!cache) return { totalFiles: 0, approxKB: 0, cachedSurahs: [] };

  try {
    const keys = await cache.keys();
    let totalBytes = 0;
    const surahBuckets = new Map<
      string,
      { reciterId: VerifiedReciterId; bitrate: number; surahNumber: number; count: number }
    >();

    for (const req of keys) {
      const m = req.url.match(/\/api\/audio\/ayah\/([^/]+)\/(\d+)\/(\d+)$/);
      if (m) {
        const reciterId = decodeURIComponent(m[1]);
        const bitrate = Number(m[2]);
        const globalAyah = Number(m[3]);
        if (isVerifiedReciterId(reciterId) && Number.isInteger(bitrate) && Number.isInteger(globalAyah)) {
          const surahNumber = mapGlobalAyahToSurahNumber(globalAyah);
          if (surahNumber !== null) {
            const bucketKey = `${reciterId}|${bitrate}|${surahNumber}`;
            const current = surahBuckets.get(bucketKey) ?? {
              reciterId,
              bitrate,
              surahNumber,
              count: 0,
            };
            current.count++;
            surahBuckets.set(bucketKey, current);
          }
        }
      }

      const match = await cache.match(req);
      if (match) {
        const lenHeader = match.headers.get('content-length');
        if (lenHeader && Number.isFinite(Number(lenHeader))) {
          totalBytes += Number(lenHeader);
        } else {
          const blob = await match.blob();
          totalBytes += blob.size;
        }
      }
    }

    const cachedSurahs: CachedSurahAudioEntry[] = Array.from(surahBuckets.values())
      .map((item) => {
        const totalAyahs = CANONICAL_SURAH_AYAH_COUNTS[item.surahNumber - 1] ?? 0;
        return {
          reciterId: item.reciterId,
          bitrate: item.bitrate,
          surahNumber: item.surahNumber,
          cachedAyahs: item.count,
          totalAyahs,
          complete: totalAyahs > 0 && item.count >= totalAyahs,
        };
      })
      .sort((a, b) => a.surahNumber - b.surahNumber);

    return {
      totalFiles: keys.length,
      approxKB: Math.round(totalBytes / 1024),
      cachedSurahs,
    };
  } catch {
    return { totalFiles: 0, approxKB: 0, cachedSurahs: [] };
  }
}

export async function clearAllOfflineAudioCache(): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  try {
    return await window.caches.delete(AUDIO_CACHE_NAME);
  } catch {
    return false;
  }
}
