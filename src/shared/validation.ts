import type { TranslationEditionId } from './quranTypes';
import {
  DEFAULT_RECITER_ID,
  isVerifiedReciterId,
  type VerifiedReciterId,
} from './audioCatalog';
import type { AsrMadhhab, CalculationMethodId } from './prayerTimes';
import {
  isValidHexColor,
  type ColorThemePresetId,
  type UiCornerStyle,
} from './themeBuilder';
import {
  createDefaultReminderSettings,
  sanitizeReminderSettings,
  type ReminderSettings,
} from './reminderEngine';

export type Locale = 'bn' | 'en' | 'ar' | 'ur' | 'id' | 'tr';
export type ThemeMode = 'light' | 'dark';
export type QuranReadingMode = 'arabic_translation' | 'arabic_only' | 'translation_focus';
export type QuranScriptStyle =
  | 'uthmani'
  | 'indopak'
  | 'noorani_hafezi'
  | 'amiri_classic'
  | 'noto_naskh';
export type MushafLayoutMode = 'cards' | 'mushaf_page' | 'noorani_ruled';
export type MushafPaperTone = 'ivory' | 'white' | 'sepia' | 'dark';
export type AudioRepeatMode = 'none' | 'ayah' | 'surah';

export type SalatStatus = 'unmarked' | 'prayed' | 'qaza_done' | 'missed';
export type SalatWaqt = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'witr';

export interface DailyIbadahEntry {
  dateKey: string; // YYYY-MM-DD
  fajr: SalatStatus;
  dhuhr: SalatStatus;
  asr: SalatStatus;
  maghrib: SalatStatus;
  isha: SalatStatus;
  witr: SalatStatus;
  tahajjud: boolean;
  ishraq?: boolean;
  duha: boolean;
  awwabin?: boolean;
  quranRead: boolean;
  hadithRead: boolean;
  zikrDone: boolean;
  sadaqahDone: boolean;
  fastingDone: boolean;
  tasbihCount: number;
  diaryNote?: string;
}

export interface QazaLedger {
  fajr: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
  witr: number;
  completedTotal: number;
  baselineYears: number;
  birthYear?: number;
  birthDate?: string; // Exact DOB YYYY-MM-DD
  balighAge?: number;
  obligationStartDate?: string;
  exemptDaysPerMonth?: number;
  dailyQazaTarget?: number;
}

export interface MosqueSearchInput {
  query?: string;
  latitude?: number;
  longitude?: number;
  locale: Locale;
}

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export interface AmalHabit {
  id: string;
  labelBn: string;
  labelEn: string;
  category: 'salah' | 'quran' | 'dhikr' | 'custom';
  isDefault?: boolean;
}

export interface GuestPreferences {
  locale: Locale;
  theme: ThemeMode;
  colorPreset: ColorThemePresetId;
  customAccentHex: string;
  uiCornerStyle: UiCornerStyle;
  arabicFontSize: number; // 24 - 46 px
  translationFontSize: number; // 14 - 22 px
  readingMode: QuranReadingMode;
  quranScriptStyle: QuranScriptStyle;
  mushafLayout: MushafLayoutMode;
  mushafPaperTone: MushafPaperTone;
  translationEdition: TranslationEditionId;
  showQuranArabic: boolean;
  showQuranBanglaPronunciation: boolean;
  showQuranLatinTransliteration: boolean;
  showQuranBanglaTranslation: boolean;
  showSecondaryEnglish: boolean;
  audioRepeatMode: AudioRepeatMode;
  audioPlaybackSpeed: number; // 0.75 | 1 | 1.25 | 1.5
  audioLowDataMode: boolean;
  selectedReciterId: VerifiedReciterId;
  audioAutoAdvance: boolean;
  audioFollowAlongScroll: boolean;
  savedCity: string;
  savedLat?: number;
  savedLng?: number;
  savedUtcOffset?: number;
  prayerMethod: CalculationMethodId;
  asrMadhhab: AsrMadhhab;
  reminders: ReminderSettings;
}

export interface GuestBookmark {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  page?: number;
  surahNameBn: string;
  surahNameEn: string;
  reference: string;
  note: string;
  createdAt: string;
}

export interface LastReadPosition {
  surahNumber: number;
  ayahNumber: number;
  page: number;
  juz: number;
  surahNameBn: string;
  surahNameEn: string;
  updatedAt: string;
}

export interface GuestStoreState {
  schemaVersion: 1;
  updatedAt: string;
  preferences: GuestPreferences;
  amalHabits: AmalHabit[];
  amalLogs: Record<string, string[]>; // YYYY-MM-DD -> completed habit IDs
  regularSurahLogs: Record<string, string[]>; // YYYY-MM-DD -> completed featured surah IDs
  dailyIbadah: Record<string, DailyIbadahEntry>; // YYYY-MM-DD -> full Salat & Ibadah ledger
  qazaLedger: QazaLedger;
  bookmarks: GuestBookmark[];
  lastRead: LastReadPosition | null;
  recentSurahs: number[];
}

export function createEmptyDailyIbadahEntry(dateKey: string): DailyIbadahEntry {
  return {
    dateKey,
    fajr: 'unmarked',
    dhuhr: 'unmarked',
    asr: 'unmarked',
    maghrib: 'unmarked',
    isha: 'unmarked',
    witr: 'unmarked',
    tahajjud: false,
    ishraq: false,
    duha: false,
    awwabin: false,
    quranRead: false,
    hadithRead: false,
    zikrDone: false,
    sadaqahDone: false,
    fastingDone: false,
    tasbihCount: 0,
    diaryNote: '',
  };
}

export function createDefaultQazaLedger(): QazaLedger {
  return {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
    witr: 0,
    completedTotal: 0,
    baselineYears: 0,
  };
}

export function validateMosqueSearchRequest(body: unknown): ValidationResult<MosqueSearchInput> {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request payload.' };
  }

  const record = body as Record<string, unknown>;
  const locale: Locale = parseLocale(record.locale);
  const rawQuery = typeof record.query === 'string' ? record.query.trim() : '';

  if (rawQuery.length > 120) {
    return { ok: false, error: 'Search location must be 120 characters or fewer.' };
  }

  const safeQuery = rawQuery.replace(/[\u0000-\u001F\u007F]/g, '').trim();

  const hasLat = record.latitude !== undefined && record.latitude !== null;
  const hasLng = record.longitude !== undefined && record.longitude !== null;

  let latitude: number | undefined;
  let longitude: number | undefined;

  if (hasLat || hasLng) {
    const lat = Number(record.latitude);
    const lng = Number(record.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return { ok: false, error: 'Coordinates must be valid latitude (-90..90) and longitude (-180..180).' };
    }
    latitude = lat;
    longitude = lng;
  }

  if (!safeQuery && (latitude === undefined || longitude === undefined)) {
    return {
      ok: false,
      error: 'Please enter a city or area name, or provide your location coordinates.',
    };
  }

  return {
    ok: true,
    data: {
      query: safeQuery || undefined,
      latitude,
      longitude,
      locale,
    },
  };
}

function parseTranslationEdition(val: unknown): TranslationEditionId {
  if (val === 'bn.hoque' || val === 'en.sahih' || val === 'bn.bengali') {
    return val;
  }
  return 'bn.bengali';
}

export function parseLocale(val: unknown): Locale {
  if (
    val === 'bn' ||
    val === 'en' ||
    val === 'ar' ||
    val === 'ur' ||
    val === 'id' ||
    val === 'tr'
  ) {
    return val;
  }
  return 'bn';
}

function parseSalatStatus(val: unknown): SalatStatus {
  if (val === 'prayed' || val === 'qaza_done' || val === 'missed') {
    return val;
  }
  return 'unmarked';
}

export function validateGuestBackupPayload(raw: unknown): ValidationResult<GuestStoreState> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Backup file must be a valid JSON object.' };
  }

  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1) {
    return { ok: false, error: 'Unsupported backup schema version.' };
  }

  if (!obj.preferences || typeof obj.preferences !== 'object') {
    return { ok: false, error: 'Missing preferences in backup.' };
  }

  const prefs = obj.preferences as Record<string, unknown>;
  const locale: Locale = parseLocale(prefs.locale);
  const theme: ThemeMode = prefs.theme === 'dark' ? 'dark' : 'light';
  const arabicFontSize = clampNumber(prefs.arabicFontSize, 24, 46, 32);
  const translationFontSize = clampNumber(prefs.translationFontSize, 14, 22, 16);
  const readingMode: QuranReadingMode =
    prefs.readingMode === 'arabic_only' || prefs.readingMode === 'translation_focus'
      ? prefs.readingMode
      : 'arabic_translation';
  const quranScriptStyle: QuranScriptStyle =
    prefs.quranScriptStyle === 'indopak' ||
    prefs.quranScriptStyle === 'noorani_hafezi' ||
    prefs.quranScriptStyle === 'amiri_classic' ||
    prefs.quranScriptStyle === 'noto_naskh'
      ? prefs.quranScriptStyle
      : 'uthmani';
  const mushafLayout: MushafLayoutMode =
    prefs.mushafLayout === 'mushaf_page' || prefs.mushafLayout === 'noorani_ruled'
      ? prefs.mushafLayout
      : 'cards';
  const mushafPaperTone: MushafPaperTone =
    prefs.mushafPaperTone === 'white' ||
    prefs.mushafPaperTone === 'sepia' ||
    prefs.mushafPaperTone === 'dark'
      ? prefs.mushafPaperTone
      : 'ivory';
  const translationEdition = parseTranslationEdition(prefs.translationEdition);
  const showQuranArabic =
    prefs.showQuranArabic === undefined ? true : Boolean(prefs.showQuranArabic);
  const showQuranBanglaPronunciation =
    prefs.showQuranBanglaPronunciation === undefined
      ? false
      : Boolean(prefs.showQuranBanglaPronunciation);
  const showQuranLatinTransliteration =
    prefs.showQuranLatinTransliteration === undefined
      ? false
      : Boolean(prefs.showQuranLatinTransliteration);
  const showQuranBanglaTranslation =
    prefs.showQuranBanglaTranslation === undefined
      ? readingMode !== 'arabic_only'
      : Boolean(prefs.showQuranBanglaTranslation);
  const showSecondaryEnglish = Boolean(prefs.showSecondaryEnglish);
  const audioRepeatMode: AudioRepeatMode =
    prefs.audioRepeatMode === 'ayah' || prefs.audioRepeatMode === 'surah'
      ? prefs.audioRepeatMode
      : 'none';
  const allowedSpeeds = [0.75, 1, 1.25, 1.5];
  const audioPlaybackSpeed = allowedSpeeds.includes(Number(prefs.audioPlaybackSpeed))
    ? Number(prefs.audioPlaybackSpeed)
    : 1;
  const audioLowDataMode = Boolean(prefs.audioLowDataMode);
  const selectedReciterId: VerifiedReciterId = isVerifiedReciterId(prefs.selectedReciterId)
    ? prefs.selectedReciterId
    : DEFAULT_RECITER_ID;
  const audioAutoAdvance =
    prefs.audioAutoAdvance === undefined ? true : Boolean(prefs.audioAutoAdvance);
  const audioFollowAlongScroll =
    prefs.audioFollowAlongScroll === undefined ? true : Boolean(prefs.audioFollowAlongScroll);
  const savedCity = typeof prefs.savedCity === 'string' ? prefs.savedCity.trim().slice(0, 80) : '';

  const colorPreset: ColorThemePresetId =
    prefs.colorPreset === 'kaaba_gold' ||
    prefs.colorPreset === 'madinah_teal' ||
    prefs.colorPreset === 'andalus_indigo' ||
    prefs.colorPreset === 'makkah_rosewood' ||
    prefs.colorPreset === 'olive_aqsa' ||
    prefs.colorPreset === 'custom'
      ? prefs.colorPreset
      : 'emerald';
  const customAccentHex =
    typeof prefs.customAccentHex === 'string' && isValidHexColor(prefs.customAccentHex)
      ? prefs.customAccentHex.toUpperCase()
      : '#145A46';
  const uiCornerStyle: UiCornerStyle = prefs.uiCornerStyle === 'crisp' ? 'crisp' : 'soft';

  const latNum = Number(prefs.savedLat);
  const lngNum = Number(prefs.savedLng);
  const offsetNum = Number(prefs.savedUtcOffset);
  const hasValidSavedCoords =
    prefs.savedLat !== undefined &&
    prefs.savedLng !== undefined &&
    Number.isFinite(latNum) &&
    Number.isFinite(lngNum) &&
    latNum >= -90 &&
    latNum <= 90 &&
    lngNum >= -180 &&
    lngNum <= 180;
  const savedLat = hasValidSavedCoords ? latNum : undefined;
  const savedLng = hasValidSavedCoords ? lngNum : undefined;
  const savedUtcOffset =
    hasValidSavedCoords && Number.isFinite(offsetNum) && offsetNum >= -12 && offsetNum <= 14
      ? offsetNum
      : undefined;

  const prayerMethod: CalculationMethodId =
    prefs.prayerMethod === 'mwl' ||
    prefs.prayerMethod === 'isna' ||
    prefs.prayerMethod === 'makkah' ||
    prefs.prayerMethod === 'egypt'
      ? prefs.prayerMethod
      : 'karachi';
  const asrMadhhab: AsrMadhhab = prefs.asrMadhhab === 'standard' ? 'standard' : 'hanafi';
  const reminders = prefs.reminders
    ? sanitizeReminderSettings(prefs.reminders)
    : createDefaultReminderSettings();

  if (!Array.isArray(obj.amalHabits)) {
    return { ok: false, error: 'Invalid amal habits list in backup.' };
  }

  const amalHabits: AmalHabit[] = obj.amalHabits
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .slice(0, 40)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim().slice(0, 64) : `habit-${idx}`,
      labelBn: typeof item.labelBn === 'string' ? item.labelBn.trim().slice(0, 80) : 'ব্যক্তিগত আমল',
      labelEn: typeof item.labelEn === 'string' ? item.labelEn.trim().slice(0, 80) : 'Personal Habit',
      category:
        item.category === 'salah' || item.category === 'quran' || item.category === 'dhikr'
          ? item.category
          : 'custom',
      isDefault: Boolean(item.isDefault),
    }));

  const amalLogs = sanitizeDateLogMap(obj.amalLogs);
  const regularSurahLogs = sanitizeDateLogMap(obj.regularSurahLogs);
  const dailyIbadah = sanitizeDailyIbadahMap(obj.dailyIbadah);
  const qazaLedger = sanitizeQazaLedger(obj.qazaLedger);

  const bookmarks: GuestBookmark[] = Array.isArray(obj.bookmarks)
    ? obj.bookmarks
        .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === 'object'))
        .slice(0, 300)
        .map((b, idx) => {
          const surahNum = clampNumber(b.surahNumber, 1, 114, 1);
          const ayahNum = clampNumber(b.ayahNumber, 1, 286, 1);
          const refStr =
            typeof b.reference === 'string' && b.reference.trim()
              ? b.reference.trim().slice(0, 120)
              : `${surahNum}:${ayahNum}`;
          const pageRaw = Number(b.page);
          const page =
            Number.isInteger(pageRaw) && pageRaw >= 1 && pageRaw <= 604 ? pageRaw : undefined;
          return {
            id: typeof b.id === 'string' && b.id.trim() ? b.id.trim().slice(0, 64) : `bm-${surahNum}-${ayahNum}-${idx}`,
            surahNumber: surahNum,
            ayahNumber: ayahNum,
            ...(page !== undefined ? { page } : {}),
            surahNameBn: typeof b.surahNameBn === 'string' ? b.surahNameBn.slice(0, 80) : '',
            surahNameEn: typeof b.surahNameEn === 'string' ? b.surahNameEn.slice(0, 80) : '',
            reference: refStr,
            note: typeof b.note === 'string' ? b.note.trim().slice(0, 600) : '',
            createdAt: typeof b.createdAt === 'string' ? b.createdAt : new Date().toISOString(),
          };
        })
    : [];

  let lastRead: LastReadPosition | null = null;
  if (obj.lastRead && typeof obj.lastRead === 'object') {
    const lr = obj.lastRead as Record<string, unknown>;
    const sNum = Number(lr.surahNumber);
    const aNum = Number(lr.ayahNumber);
    if (Number.isInteger(sNum) && sNum >= 1 && sNum <= 114 && Number.isInteger(aNum) && aNum >= 1 && aNum <= 286) {
      lastRead = {
        surahNumber: sNum,
        ayahNumber: aNum,
        page: clampNumber(lr.page, 1, 604, 1),
        juz: clampNumber(lr.juz, 1, 30, 1),
        surahNameBn: typeof lr.surahNameBn === 'string' ? lr.surahNameBn.slice(0, 80) : '',
        surahNameEn: typeof lr.surahNameEn === 'string' ? lr.surahNameEn.slice(0, 80) : '',
        updatedAt: typeof lr.updatedAt === 'string' ? lr.updatedAt : new Date().toISOString(),
      };
    }
  }

  const recentSurahs: number[] = Array.isArray(obj.recentSurahs)
    ? Array.from(
        new Set(
          obj.recentSurahs
            .map((n) => Number(n))
            .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114)
        )
      ).slice(0, 8)
    : [];

  return {
    ok: true,
    data: {
      schemaVersion: 1,
      updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
      preferences: {
        locale,
        theme,
        colorPreset,
        customAccentHex,
        uiCornerStyle,
        arabicFontSize,
        translationFontSize,
        readingMode,
        quranScriptStyle,
        mushafLayout,
        mushafPaperTone,
        translationEdition,
        showQuranArabic,
        showQuranBanglaPronunciation,
        showQuranLatinTransliteration,
        showQuranBanglaTranslation,
        showSecondaryEnglish,
        audioRepeatMode,
        audioPlaybackSpeed,
        audioLowDataMode,
        selectedReciterId,
        audioAutoAdvance,
        audioFollowAlongScroll,
        savedCity,
        ...(savedLat !== undefined ? { savedLat } : {}),
        ...(savedLng !== undefined ? { savedLng } : {}),
        ...(savedUtcOffset !== undefined ? { savedUtcOffset } : {}),
        prayerMethod,
        asrMadhhab,
        reminders,
      },
      amalHabits,
      amalLogs,
      regularSurahLogs,
      dailyIbadah,
      qazaLedger,
      bookmarks,
      lastRead,
      recentSurahs,
    },
  };
}

function sanitizeDailyIbadahMap(input: unknown): Record<string, DailyIbadahEntry> {
  const out: Record<string, DailyIbadahEntry> = {};
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    for (const [dateKey, rawEntry] of Object.entries(input as Record<string, unknown>)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !rawEntry || typeof rawEntry !== 'object') {
        continue;
      }
      const e = rawEntry as Record<string, unknown>;
      out[dateKey] = {
        dateKey,
        fajr: parseSalatStatus(e.fajr),
        dhuhr: parseSalatStatus(e.dhuhr),
        asr: parseSalatStatus(e.asr),
        maghrib: parseSalatStatus(e.maghrib),
        isha: parseSalatStatus(e.isha),
        witr: parseSalatStatus(e.witr),
        tahajjud: Boolean(e.tahajjud),
        ishraq: Boolean(e.ishraq),
        duha: Boolean(e.duha),
        awwabin: Boolean(e.awwabin),
        quranRead: Boolean(e.quranRead),
        hadithRead: Boolean(e.hadithRead),
        zikrDone: Boolean(e.zikrDone),
        sadaqahDone: Boolean(e.sadaqahDone),
        fastingDone: Boolean(e.fastingDone),
        tasbihCount: clampNumber(e.tasbihCount, 0, 100000, 0),
        diaryNote: typeof e.diaryNote === 'string' ? e.diaryNote.trim().slice(0, 500) : '',
      };
    }
  }
  return out;
}

function sanitizeQazaLedger(input: unknown): QazaLedger {
  if (!input || typeof input !== 'object') return createDefaultQazaLedger();
  const q = input as Record<string, unknown>;
  const baselineRaw = Number(q.baselineYears);
  const birthYearRaw = Number(q.birthYear);
  const balighRaw = Number(q.balighAge);
  const exemptRaw = Number(q.exemptDaysPerMonth);
  const targetRaw = Number(q.dailyQazaTarget);
  const birthDateRaw =
    typeof q.birthDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(q.birthDate)
      ? q.birthDate
      : undefined;
  const startDateRaw =
    typeof q.obligationStartDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(q.obligationStartDate)
      ? q.obligationStartDate
      : undefined;

  return {
    fajr: clampNumber(q.fajr, 0, 50000, 0),
    dhuhr: clampNumber(q.dhuhr, 0, 50000, 0),
    asr: clampNumber(q.asr, 0, 50000, 0),
    maghrib: clampNumber(q.maghrib, 0, 50000, 0),
    isha: clampNumber(q.isha, 0, 50000, 0),
    witr: clampNumber(q.witr, 0, 50000, 0),
    completedTotal: clampNumber(q.completedTotal, 0, 300000, 0),
    baselineYears: Number.isFinite(baselineRaw)
      ? Math.min(100, Math.max(0, Math.round(baselineRaw * 10) / 10))
      : 0,
    ...(Number.isInteger(birthYearRaw) && birthYearRaw >= 1930 && birthYearRaw <= 2035
      ? { birthYear: birthYearRaw }
      : {}),
    ...(birthDateRaw ? { birthDate: birthDateRaw } : {}),
    ...(Number.isInteger(balighRaw) && balighRaw >= 9 && balighRaw <= 25
      ? { balighAge: balighRaw }
      : {}),
    ...(startDateRaw ? { obligationStartDate: startDateRaw } : {}),
    ...(Number.isFinite(exemptRaw) && exemptRaw >= 0 && exemptRaw <= 10
      ? { exemptDaysPerMonth: Math.round(exemptRaw) }
      : {}),
    ...(Number.isInteger(targetRaw) && targetRaw >= 1 && targetRaw <= 50
      ? { dailyQazaTarget: targetRaw }
      : {}),
  };
}

function sanitizeDateLogMap(input: unknown): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    for (const [dateKey, ids] of Object.entries(input as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && Array.isArray(ids)) {
        out[dateKey] = ids.filter((id): id is string => typeof id === 'string').slice(0, 40);
      }
    }
  }
  return out;
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}
