import type {
  JuzDetailResponse,
  JuzSummary,
  MushafPageResponse,
  SurahDetailResponse,
  SurahSummary,
} from '../shared/quranTypes';

const CACHE_NAME = 'noor-quran-verified-v1';

async function openCache(): Promise<Cache | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    return await window.caches.open(CACHE_NAME);
  } catch {
    return null;
  }
}

async function fetchWithCache<T>(url: string): Promise<{ data: T; fromCache: boolean }> {
  const cache = await openCache();

  if (cache) {
    const cached = await cache.match(url);
    if (cached) {
      const data = (await cached.json()) as T;
      return { data, fromCache: true };
    }
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }

  if (cache) {
    try {
      await cache.put(url, res.clone());
    } catch {
      // Storage quota full — degrade gracefully without crashing
    }
  }

  const data = (await res.json()) as T;
  return { data, fromCache: false };
}

export async function loadSurahIndex(): Promise<{ data: SurahSummary[]; fromCache: boolean }> {
  return fetchWithCache<SurahSummary[]>('/api/quran/surahs');
}

export async function loadSurahDetail(
  surahNumber: number
): Promise<{ data: SurahDetailResponse; fromCache: boolean }> {
  return fetchWithCache<SurahDetailResponse>(`/api/quran/surahs/${surahNumber}`);
}

export async function loadJuzIndex(): Promise<{ data: JuzSummary[]; fromCache: boolean }> {
  return fetchWithCache<JuzSummary[]>('/api/quran/juz');
}

export async function loadJuzDetail(
  juzNumber: number
): Promise<{ data: JuzDetailResponse; fromCache: boolean }> {
  return fetchWithCache<JuzDetailResponse>(`/api/quran/juz/${juzNumber}`);
}

export async function loadMushafPage(
  pageNumber: number
): Promise<{ data: MushafPageResponse; fromCache: boolean }> {
  return fetchWithCache<MushafPageResponse>(`/api/quran/page/${pageNumber}`);
}

export async function prefetchSurahsForOffline(surahNumbers: number[]): Promise<number> {
  let cachedCount = 0;
  for (const num of surahNumbers) {
    try {
      await loadSurahDetail(num);
      cachedCount++;
    } catch {
      // Skip if offline
    }
  }
  return cachedCount;
}

export async function getOfflineCacheStats(): Promise<{
  cachedSurahs: number;
  totalEntries: number;
  approxKB: number;
}> {
  const cache = await openCache();
  if (!cache) return { cachedSurahs: 0, totalEntries: 0, approxKB: 0 };
  try {
    const keys = await cache.keys();
    let cachedSurahs = 0;
    let totalBytes = 0;

    for (const req of keys) {
      if (/\/api\/quran\/surahs\/\d+$/.test(req.url)) {
        cachedSurahs++;
      }
      const match = await cache.match(req);
      if (match) {
        const blob = await match.blob();
        totalBytes += blob.size;
      }
    }

    return {
      cachedSurahs,
      totalEntries: keys.length,
      approxKB: Math.round(totalBytes / 1024),
    };
  } catch {
    return { cachedSurahs: 0, totalEntries: 0, approxKB: 0 };
  }
}

export async function clearOfflineQuranCache(): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  try {
    return await window.caches.delete(CACHE_NAME);
  } catch {
    return false;
  }
}
