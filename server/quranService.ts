import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  AyahWithSurahMeta,
  JuzDetailResponse,
  JuzSummary,
  MushafPageResponse,
  QuranAyah,
  QuranManifest,
  QuranSearchHit,
  QuranSearchResponse,
  SurahDetailResponse,
  SurahSummary,
  TranslationEditionId,
} from '../src/shared/quranTypes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data/quran');

interface RawStoredComplete {
  surahs: Array<{
    number: number;
    bismillahPre: boolean;
    ayahs: Array<Omit<QuranAyah, 'surahNumber'>>;
  }>;
}

interface SearchIndexEntry {
  ayah: AyahWithSurahMeta;
  arabicNormalized: string;
  bnBengaliLower: string;
  bnHoqueLower: string;
  enSahihLower: string;
}

interface LoadedQuranStore {
  manifest: QuranManifest;
  surahs: SurahSummary[];
  surahMap: Map<number, SurahSummary>;
  surahAyahsMap: Map<number, QuranAyah[]>;
  juzSummaries: JuzSummary[];
  juzAyahsMap: Map<number, AyahWithSurahMeta[]>;
  pageAyahsMap: Map<number, AyahWithSurahMeta[]>;
  searchIndex: SearchIndexEntry[];
}

let cachedStore: LoadedQuranStore | null = null;

/**
 * Strips Arabic diacritics and normalizes Alef/Ya/Ta Marbuta ONLY for ephemeral search matching.
 * Never used to alter displayed canonical Quran Uthmani scripture.
 */
export function normalizeArabicForSearch(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Converts Bengali digits (০-৯) and Arabic-Indic digits (٠-٩) to ASCII digits for reference parsing.
 */
export function normalizeDigits(input: string): string {
  const bnMap: Record<string, string> = {
    '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
    '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
  };
  return input.replace(/[০-৯٠-٩]/g, (ch) => bnMap[ch] ?? ch);
}

function loadStore(): LoadedQuranStore {
  if (cachedStore) return cachedStore;

  const manifestPath = path.join(DATA_DIR, 'manifest.json');
  const surahsPath = path.join(DATA_DIR, 'surahs.json');
  const completePath = path.join(DATA_DIR, 'quran-complete.json');

  if (!fs.existsSync(manifestPath) || !fs.existsSync(surahsPath) || !fs.existsSync(completePath)) {
    throw new Error('Verified Quran dataset files are missing in data/quran/. Run import-quran-data.ts.');
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as QuranManifest;
  const surahs = JSON.parse(fs.readFileSync(surahsPath, 'utf8')) as SurahSummary[];
  const complete = JSON.parse(fs.readFileSync(completePath, 'utf8')) as RawStoredComplete;

  const surahMap = new Map<number, SurahSummary>();
  for (const s of surahs) {
    surahMap.set(s.number, s);
  }

  const surahAyahsMap = new Map<number, QuranAyah[]>();
  const juzAyahsMap = new Map<number, AyahWithSurahMeta[]>();
  const pageAyahsMap = new Map<number, AyahWithSurahMeta[]>();
  const searchIndex: SearchIndexEntry[] = [];

  for (const storedSurah of complete.surahs) {
    const meta = surahMap.get(storedSurah.number);
    if (!meta) continue;

    const ayahs: QuranAyah[] = storedSurah.ayahs.map((a) => ({
      ...a,
      surahNumber: storedSurah.number,
    }));
    surahAyahsMap.set(storedSurah.number, ayahs);

    for (const ayah of ayahs) {
      const enriched: AyahWithSurahMeta = {
        ...ayah,
        surahNameArabic: meta.nameArabic,
        surahNameBn: meta.nameBn,
        surahNameEn: meta.nameEn,
        surahBismillahPre: meta.bismillahPre,
      };

      const juzList = juzAyahsMap.get(ayah.juz) ?? [];
      juzList.push(enriched);
      juzAyahsMap.set(ayah.juz, juzList);

      const pageList = pageAyahsMap.get(ayah.page) ?? [];
      pageList.push(enriched);
      pageAyahsMap.set(ayah.page, pageList);

      searchIndex.push({
        ayah: enriched,
        arabicNormalized: normalizeArabicForSearch(ayah.arabicUthmani),
        bnBengaliLower: ayah.translations['bn.bengali'].toLowerCase(),
        bnHoqueLower: ayah.translations['bn.hoque'].toLowerCase(),
        enSahihLower: ayah.translations['en.sahih'].toLowerCase(),
      });
    }
  }

  const juzSummaries: JuzSummary[] = [];
  for (let j = 1; j <= 30; j++) {
    const list = juzAyahsMap.get(j) ?? [];
    if (list.length === 0) continue;
    const first = list[0];
    const last = list[list.length - 1];
    juzSummaries.push({
      juzNumber: j,
      startSurah: first.surahNumber,
      startSurahNameBn: first.surahNameBn,
      startSurahNameEn: first.surahNameEn,
      startSurahNameArabic: first.surahNameArabic,
      startAyah: first.numberInSurah,
      endSurah: last.surahNumber,
      endSurahNameBn: last.surahNameBn,
      endSurahNameEn: last.surahNameEn,
      endAyah: last.numberInSurah,
      pageStart: first.page,
      pageEnd: last.page,
      ayahCount: list.length,
    });
  }

  cachedStore = {
    manifest,
    surahs,
    surahMap,
    surahAyahsMap,
    juzSummaries,
    juzAyahsMap,
    pageAyahsMap,
    searchIndex,
  };
  return cachedStore;
}

export function getQuranManifest(): QuranManifest {
  return loadStore().manifest;
}

export function getAllSurahs(): SurahSummary[] {
  return loadStore().surahs;
}

export function getSurahDetail(surahNumber: number): SurahDetailResponse | null {
  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    return null;
  }
  const store = loadStore();
  const surah = store.surahMap.get(surahNumber);
  const ayahs = store.surahAyahsMap.get(surahNumber);
  if (!surah || !ayahs) return null;
  return {
    surah,
    bismillahUthmani: store.manifest.bismillahUthmani,
    ayahs,
  };
}

export function getJuzIndex(): JuzSummary[] {
  return loadStore().juzSummaries;
}

export function getJuzDetail(juzNumber: number): JuzDetailResponse | null {
  if (!Number.isInteger(juzNumber) || juzNumber < 1 || juzNumber > 30) {
    return null;
  }
  const store = loadStore();
  const juz = store.juzSummaries.find((j) => j.juzNumber === juzNumber);
  const ayahs = store.juzAyahsMap.get(juzNumber);
  if (!juz || !ayahs) return null;
  return {
    juz,
    bismillahUthmani: store.manifest.bismillahUthmani,
    ayahs,
  };
}

export function getMushafPage(pageNumber: number): MushafPageResponse | null {
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > 604) {
    return null;
  }
  const store = loadStore();
  const ayahs = store.pageAyahsMap.get(pageNumber);
  if (!ayahs) return null;
  const juzNumbers = Array.from(new Set(ayahs.map((a) => a.juz))).sort((a, b) => a - b);
  return {
    pageNumber,
    totalPages: store.manifest.mushafPageCount,
    juzNumbers,
    bismillahUthmani: store.manifest.bismillahUthmani,
    ayahs,
  };
}

export function searchQuran(
  rawQuery: string,
  preferredEdition: TranslationEditionId = 'bn.bengali',
  limit = 40
): QuranSearchResponse {
  const store = loadStore();
  const trimmed = rawQuery.trim().slice(0, 120);
  if (!trimmed) {
    return { query: '', totalMatches: 0, matchedSurahs: [], ayahHits: [] };
  }

  const normalizedDigits = normalizeDigits(trimmed);
  const lowerQuery = trimmed.toLowerCase();
  const normalizedArabicQuery = normalizeArabicForSearch(trimmed);
  const isArabicQuery = /[\u0600-\u06FF]/.test(trimmed);

  // 1. Direct Surah:Ayah reference match (e.g., "2:255" or "২:২৫৫")
  const refMatch = normalizedDigits.match(/^(\d{1,3})\s*[:.\-\s]\s*(\d{1,3})$/);
  if (refMatch) {
    const sNum = Number(refMatch[1]);
    const aNum = Number(refMatch[2]);
    const detail = getSurahDetail(sNum);
    const ayah = detail?.ayahs.find((a) => a.numberInSurah === aNum);
    if (detail && ayah) {
      return {
        query: trimmed,
        totalMatches: 1,
        matchedSurahs: [detail.surah],
        ayahHits: [
          {
            surahNumber: sNum,
            surahNameArabic: detail.surah.nameArabic,
            surahNameBn: detail.surah.nameBn,
            surahNameEn: detail.surah.nameEn,
            numberInSurah: ayah.numberInSurah,
            globalNumber: ayah.globalNumber,
            juz: ayah.juz,
            page: ayah.page,
            arabicUthmani: ayah.arabicUthmani,
            translationText: ayah.translations[preferredEdition],
            matchedIn: 'reference',
          },
        ],
      };
    }
  }

  // 2. Surah name or surah number matching
  const exactSurahNumber = /^\d{1,3}$/.test(normalizedDigits) ? Number(normalizedDigits) : null;
  const matchedSurahs = store.surahs
    .filter((s) => {
      if (exactSurahNumber !== null && s.number === exactSurahNumber) return true;
      if (s.nameBn.toLowerCase().includes(lowerQuery)) return true;
      if (s.meaningBn.toLowerCase().includes(lowerQuery)) return true;
      if (s.nameEn.toLowerCase().includes(lowerQuery)) return true;
      if (s.meaningEn.toLowerCase().includes(lowerQuery)) return true;
      if (isArabicQuery && normalizeArabicForSearch(s.nameArabic).includes(normalizedArabicQuery)) {
        return true;
      }
      return false;
    })
    .slice(0, 12);

  // 3. Full-text Ayah search (skip pure single numbers so searching "36" stays crisp)
  const ayahHits: QuranSearchHit[] = [];
  let totalMatches = 0;

  if (exactSurahNumber === null && trimmed.length >= 2) {
    for (const entry of store.searchIndex) {
      let matchedIn: QuranSearchHit['matchedIn'] | null = null;
      let displayEdition: TranslationEditionId = preferredEdition;

      if (isArabicQuery && normalizedArabicQuery.length >= 2) {
        if (entry.arabicNormalized.includes(normalizedArabicQuery)) {
          matchedIn = 'arabic';
        }
      } else {
        if (entry.bnBengaliLower.includes(lowerQuery)) {
          matchedIn = 'bn.bengali';
          displayEdition = 'bn.bengali';
        } else if (entry.bnHoqueLower.includes(lowerQuery)) {
          matchedIn = 'bn.hoque';
          displayEdition = 'bn.hoque';
        } else if (entry.enSahihLower.includes(lowerQuery)) {
          matchedIn = 'en.sahih';
          displayEdition = 'en.sahih';
        }
      }

      if (matchedIn) {
        totalMatches++;
        if (ayahHits.length < limit) {
          ayahHits.push({
            surahNumber: entry.ayah.surahNumber,
            surahNameArabic: entry.ayah.surahNameArabic,
            surahNameBn: entry.ayah.surahNameBn,
            surahNameEn: entry.ayah.surahNameEn,
            numberInSurah: entry.ayah.numberInSurah,
            globalNumber: entry.ayah.globalNumber,
            juz: entry.ayah.juz,
            page: entry.ayah.page,
            arabicUthmani: entry.ayah.arabicUthmani,
            translationText: entry.ayah.translations[displayEdition],
            matchedIn,
          });
        }
      }
    }
  }

  return {
    query: trimmed,
    totalMatches: totalMatches + (ayahHits.length === 0 ? matchedSurahs.length : 0),
    matchedSurahs,
    ayahHits,
  };
}
