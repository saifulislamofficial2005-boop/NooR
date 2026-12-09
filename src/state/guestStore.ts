import {
  createDefaultQazaLedger,
  validateGuestBackupPayload,
  type AmalHabit,
  type GuestStoreState,
} from '../shared/validation';
import { createDefaultReminderSettings } from '../shared/reminderEngine';

export const GUEST_STORAGE_KEY = 'noor_guest_state_v1';

export const DEFAULT_AMAL_HABITS: readonly AmalHabit[] = [
  {
    id: 'salah-five-daily',
    labelBn: 'পাঁচ ওয়াক্ত ফরজ নামাজ আদায়',
    labelEn: 'Five daily obligatory prayers',
    category: 'salah',
    isDefault: true,
  },
  {
    id: 'quran-daily-reading',
    labelBn: 'দৈনিক কোরআন তিলাওয়াত ও অর্থ পাঠ',
    labelEn: 'Daily Quran reading & reflection',
    category: 'quran',
    isDefault: true,
  },
  {
    id: 'morning-evening-dhikr',
    labelBn: 'সকাল ও সন্ধ্যার যিকির',
    labelEn: 'Morning & evening adhkar',
    category: 'dhikr',
    isDefault: true,
  },
  {
    id: 'istighfar-durood',
    labelBn: 'ইস্তিগফার ও দরুদ শরিফ পাঠ',
    labelEn: 'Istighfar & Durood remembrance',
    category: 'dhikr',
    isDefault: true,
  },
];

export function getTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDefaultGuestState(): GuestStoreState {
  return {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    preferences: {
      locale: 'bn',
      theme: 'light',
      colorPreset: 'emerald',
      customAccentHex: '#145A46',
      uiCornerStyle: 'soft',
      arabicFontSize: 32,
      translationFontSize: 16,
      readingMode: 'arabic_translation',
      quranScriptStyle: 'noorani_hafezi',
      mushafLayout: 'cards',
      mushafPaperTone: 'ivory',
      translationEdition: 'bn.bengali',
      showQuranArabic: true,
      showQuranBanglaPronunciation: false,
      showQuranLatinTransliteration: false,
      showQuranBanglaTranslation: true,
      showSecondaryEnglish: false,
      audioRepeatMode: 'none',
      audioPlaybackSpeed: 1,
      audioLowDataMode: false,
      selectedReciterId: 'ar.alafasy',
      audioAutoAdvance: true,
      audioFollowAlongScroll: true,
      savedCity: '',
      prayerMethod: 'karachi',
      asrMadhhab: 'hanafi',
      reminders: createDefaultReminderSettings(),
    },
    amalHabits: DEFAULT_AMAL_HABITS.map((h) => ({ ...h })),
    amalLogs: {},
    regularSurahLogs: {},
    dailyIbadah: {},
    qazaLedger: createDefaultQazaLedger(),
    bookmarks: [],
    lastRead: null,
    recentSurahs: [],
  };
}

export function loadGuestStateFromStorage(
  storage: Pick<Storage, 'getItem'> | null | undefined
): GuestStoreState {
  if (!storage) return createDefaultGuestState();
  try {
    const raw = storage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createDefaultGuestState();
    const parsed: unknown = JSON.parse(raw);
    const validated = validateGuestBackupPayload(parsed);
    if (validated.ok && validated.data) {
      return validated.data;
    }
    return createDefaultGuestState();
  } catch {
    return createDefaultGuestState();
  }
}

export function saveGuestStateToStorage(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  state: GuestStoreState
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function serializeGuestBackup(state: GuestStoreState): string {
  return JSON.stringify(
    {
      ...state,
      exportedAt: new Date().toISOString(),
      app: 'NOOR',
    },
    null,
    2
  );
}

export function parseGuestBackupJson(jsonText: string) {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    return validateGuestBackupPayload(parsed);
  } catch {
    return { ok: false as const, error: 'Invalid JSON syntax.' };
  }
}
