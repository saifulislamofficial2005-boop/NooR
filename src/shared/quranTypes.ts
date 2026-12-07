export type TranslationEditionId = 'bn.bengali' | 'bn.hoque' | 'en.sahih';

export interface QuranEditionMeta {
  identifier: string;
  type: 'arabic_script' | 'translation';
  language: 'ar' | 'bn' | 'en';
  name: string;
  nameBn: string;
  source: string;
  sourceUrl: string;
  license: string;
  sha256: string;
}

export interface QuranManifest {
  schemaVersion: number;
  verifiedAt: string;
  surahCount: number;
  ayahCount: number;
  juzCount: number;
  mushafPageCount: number;
  bismillahUthmani: string;
  editions: QuranEditionMeta[];
}

export interface SurahSummary {
  number: number;
  nameArabic: string;
  nameBn: string;
  meaningBn: string;
  nameEn: string;
  meaningEn: string;
  revelationType: 'Meccan' | 'Medinan';
  numberOfAyahs: number;
  bismillahPre: boolean;
  juzStart: number;
  juzEnd: number;
  pageStart: number;
  pageEnd: number;
}

export interface AyahSajdaInfo {
  recommended: boolean;
  obligatory: boolean;
}

export interface QuranAyah {
  globalNumber: number;
  surahNumber: number;
  numberInSurah: number;
  arabicUthmani: string;
  translations: Record<TranslationEditionId, string>;
  juz: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: AyahSajdaInfo | null;
}

export interface SurahDetailResponse {
  surah: SurahSummary;
  bismillahUthmani: string;
  ayahs: QuranAyah[];
}

export interface JuzSummary {
  juzNumber: number;
  startSurah: number;
  startSurahNameBn: string;
  startSurahNameEn: string;
  startSurahNameArabic: string;
  startAyah: number;
  endSurah: number;
  endSurahNameBn: string;
  endSurahNameEn: string;
  endAyah: number;
  pageStart: number;
  pageEnd: number;
  ayahCount: number;
}

export interface AyahWithSurahMeta extends QuranAyah {
  surahNameArabic: string;
  surahNameBn: string;
  surahNameEn: string;
  surahBismillahPre: boolean;
}

export interface JuzDetailResponse {
  juz: JuzSummary;
  bismillahUthmani: string;
  ayahs: AyahWithSurahMeta[];
}

export interface MushafPageResponse {
  pageNumber: number;
  totalPages: number;
  juzNumbers: number[];
  bismillahUthmani: string;
  ayahs: AyahWithSurahMeta[];
}

export interface QuranSearchHit {
  surahNumber: number;
  surahNameArabic: string;
  surahNameBn: string;
  surahNameEn: string;
  numberInSurah: number;
  globalNumber: number;
  juz: number;
  page: number;
  arabicUthmani: string;
  translationText: string;
  matchedIn: 'reference' | 'arabic' | 'bn.bengali' | 'bn.hoque' | 'en.sahih';
}

export interface QuranSearchResponse {
  query: string;
  totalMatches: number;
  matchedSurahs: SurahSummary[];
  ayahHits: QuranSearchHit[];
}
