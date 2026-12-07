import type { Locale } from '../shared/validation';

export interface UmmahLocaleMeta {
  code: Locale;
  nativeLabel: string;
  shortLabel: string;
  englishName: string;
  regionHint: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
}

export const UMMAH_LOCALES: readonly UmmahLocaleMeta[] = [
  {
    code: 'bn',
    nativeLabel: 'বাংলা',
    shortLabel: 'বাংলা',
    englishName: 'Bengali',
    regionHint: 'Bangladesh · India',
    dir: 'ltr',
    bcp47: 'bn-BD',
  },
  {
    code: 'en',
    nativeLabel: 'English',
    shortLabel: 'EN',
    englishName: 'English',
    regionHint: 'Global',
    dir: 'ltr',
    bcp47: 'en-US',
  },
  {
    code: 'ar',
    nativeLabel: 'العربية',
    shortLabel: 'عربي',
    englishName: 'Arabic',
    regionHint: 'Middle East · North Africa',
    dir: 'rtl',
    bcp47: 'ar-SA',
  },
  {
    code: 'ur',
    nativeLabel: 'اردو',
    shortLabel: 'اردو',
    englishName: 'Urdu',
    regionHint: 'Pakistan · South Asia',
    dir: 'rtl',
    bcp47: 'ur-PK',
  },
  {
    code: 'id',
    nativeLabel: 'Bahasa Indonesia',
    shortLabel: 'ID',
    englishName: 'Indonesian',
    regionHint: 'Indonesia · Malaysia',
    dir: 'ltr',
    bcp47: 'id-ID',
  },
  {
    code: 'tr',
    nativeLabel: 'Türkçe',
    shortLabel: 'TR',
    englishName: 'Turkish',
    regionHint: 'Türkiye · Europe',
    dir: 'ltr',
    bcp47: 'tr-TR',
  },
];

export function getUmmahLocaleMeta(locale: Locale): UmmahLocaleMeta {
  return UMMAH_LOCALES.find((item) => item.code === locale) ?? UMMAH_LOCALES[0];
}

export function isRtlLocale(locale: Locale): boolean {
  return locale === 'ar' || locale === 'ur';
}

/**
 * Detects an appropriate Muslim Ummah locale from browser language preferences
 * on a brand-new first visit (when no saved user preference exists yet).
 */
export function detectBrowserUmmahLocale(
  languages?: readonly string[] | string
): Locale {
  const candidates: string[] = [];
  if (typeof languages === 'string') {
    candidates.push(languages);
  } else if (Array.isArray(languages)) {
    candidates.push(...languages);
  } else if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
    if (navigator.language) candidates.push(navigator.language);
  }

  for (const raw of candidates) {
    const code = raw.toLowerCase().trim().split(/[-_]/)[0];
    if (code === 'bn') return 'bn';
    if (code === 'ar') return 'ar';
    if (code === 'ur') return 'ur';
    if (code === 'id' || code === 'ms') return 'id';
    if (code === 'tr') return 'tr';
    if (code === 'en') return 'en';
  }
  return 'bn';
}
