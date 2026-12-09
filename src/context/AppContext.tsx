import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { TRANSLATIONS, type Translations } from '../i18n/translations';
import {
  detectBrowserUmmahLocale,
  isRtlLocale,
  UMMAH_LOCALES,
} from '../i18n/ummahLocales';
import {
  createDefaultGuestState,
  getTodayDateKey,
  GUEST_STORAGE_KEY,
  loadGuestStateFromStorage,
  parseGuestBackupJson,
  saveGuestStateToStorage,
  serializeGuestBackup,
} from '../state/guestStore';
import {
  deleteAllCloudUserData,
  deleteBookmarkFromCloud,
  pullAndMergeCloudState,
  pushBookmarkToCloud,
  pushDailyLogToCloud,
  pushFullStateToCloud,
  pushPreferencesToCloud,
  pushReadingProgressToCloud,
  signInWithGooglePopup,
  signOutFromFirebase,
  toCloudUserInfo,
  type CloudUserInfo,
} from '../state/cloudSyncService';
import {
  createEmptyDailyIbadahEntry,
  type AmalHabit,
  type DailyIbadahEntry,
  type GuestBookmark,
  type GuestPreferences,
  type GuestStoreState,
  type LastReadPosition,
  type Locale,
  type QazaLedger,
  type SalatStatus,
  type SalatWaqt,
  type ThemeMode,
} from '../shared/validation';
import {
  computeDailyPrayerTimes,
  matchCityPreset,
} from '../shared/prayerTimes';
import { resolveThemeTokens } from '../shared/themeBuilder';
import type { QazaCalculationResult } from '../shared/qazaCalculator';
import {
  createTestReminder,
  evaluateDueReminders,
  playReminderAlert,
  stopAllReminderAudio,
  type ReminderSettings,
  type TestReminderPreset,
  type TriggeredReminder,
} from '../shared/reminderEngine';

export interface ActiveLocationCoords {
  lat: number;
  lng: number;
  utcOffsetHours: number;
  labelBn: string;
  labelEn: string;
  isGps: boolean;
}

export type PrimaryTab = 'home' | 'quran' | 'audio' | 'amal' | 'more';

export type QuranSubRoute =
  | { mode: 'index'; tab?: 'surahs' | 'regular' | 'juz' | 'bookmarks' | 'search' }
  | { mode: 'surah'; surahNumber: number; ayahNumber?: number; highlightEndAyah?: number }
  | { mode: 'juz'; juzNumber: number }
  | { mode: 'page'; pageNumber: number };

export type AppRoute =
  | { tab: 'home'; sub?: undefined }
  | { tab: 'quran'; quran?: QuranSubRoute }
  | { tab: 'audio'; sub?: undefined }
  | { tab: 'amal'; sub?: undefined }
  | {
      tab: 'more';
      sub?:
        | 'mosques'
        | 'prayer'
        | 'namaz-guide'
        | 'hajj'
        | 'qibla'
        | 'learn'
        | 'hadith'
        | 'tafsir'
        | 'dua'
        | 'ramadan'
        | 'zakat'
        | 'asma'
        | 'tasbih'
        | 'provenance'
        | 'design-system'
        | 'settings';
    };

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

export type DailyBooleanField =
  | 'tahajjud'
  | 'ishraq'
  | 'duha'
  | 'awwabin'
  | 'quranRead'
  | 'hadithRead'
  | 'zikrDone'
  | 'sadaqahDone'
  | 'fastingDone';

export type SyncStatus = 'guest' | 'syncing' | 'synced' | 'error';

interface AppContextValue {
  state: GuestStoreState;
  locale: Locale;
  theme: ThemeMode;
  t: Translations;
  route: AppRoute;
  isOnline: boolean;
  toasts: ToastItem[];
  // Cloud Account & Sync
  cloudUser: CloudUserInfo | null;
  authReady: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutCloud: () => Promise<void>;
  syncNow: () => Promise<void>;
  deleteCloudAccountData: () => Promise<void>;
  // Navigation
  navigate: (next: AppRoute) => void;
  openSurah: (surahNumber: number, ayahNumber?: number, highlightEndAyah?: number) => void;
  openJuz: (juzNumber: number) => void;
  openMushafPage: (pageNumber: number) => void;
  openQuranTab: (tab: 'surahs' | 'regular' | 'juz' | 'bookmarks' | 'search') => void;
  // Preferences & Reading
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  updatePreferences: (patch: Partial<GuestPreferences>) => void;
  updateReminders: (patch: Partial<ReminderSettings>) => void;
  activeCoords: ActiveLocationCoords;
  detectCurrentLocation: () => Promise<boolean>;
  activeReminder: TriggeredReminder | null;
  dismissActiveReminder: () => void;
  triggerTestReminder: (preset?: TestReminderPreset) => void;
  setLastRead: (pos: Omit<LastReadPosition, 'updatedAt'>) => void;
  upsertBookmark: (bm: {
    surahNumber: number;
    ayahNumber: number;
    page?: number;
    surahNameBn: string;
    surahNameEn: string;
    note?: string;
  }) => void;
  removeBookmark: (surahNumber: number, ayahNumber: number) => void;
  toggleRegularSurahToday: (featuredId: string) => void;
  // Daily Salat, Qaza & Ibadah Diary Ledger
  setSalatStatus: (dateKey: string, waqt: SalatWaqt, status: SalatStatus) => void;
  toggleDailyIbadahFlag: (dateKey: string, field: DailyBooleanField) => void;
  setDailyDiaryNote: (dateKey: string, note: string) => void;
  incrementTasbih: (dateKey: string, delta?: number) => void;
  resetTasbih: (dateKey: string) => void;
  updateQazaLedger: (patch: Partial<QazaLedger>) => void;
  applyLifetimeQazaEstimate: (
    years: number,
    months: number,
    days: number,
    includeWitr: boolean
  ) => void;
  applyDetailedQazaCalculation: (
    result: QazaCalculationResult,
    meta: {
      birthYear?: number;
      birthDate?: string;
      balighAge?: number;
      exemptDaysPerMonth?: number;
      dailyQazaTarget?: number;
    }
  ) => void;
  repayQazaPrayer: (waqt: SalatWaqt, count?: number) => void;
  // Custom Amal Habits (date-aware)
  toggleHabitToday: (habitId: string) => void;
  toggleHabitForDate: (dateKey: string, habitId: string) => void;
  addCustomHabit: (label: string) => void;
  removeHabit: (habitId: string) => void;
  resetTodayHabits: () => void;
  // Local Backup & Utilities
  exportBackupFile: () => void;
  importBackupText: (jsonText: string) => boolean;
  clearAllGuestData: () => void;
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function parseHashToRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home') return { tab: 'home' };

  if (clean === 'quran') return { tab: 'quran', quran: { mode: 'index', tab: 'surahs' } };
  if (clean.startsWith('quran/')) {
    const rest = clean.slice(6);
    const [pathPart, queryPart] = rest.split('?');
    const params = new URLSearchParams(queryPart ?? '');

    if (
      pathPart === 'surahs' ||
      pathPart === 'regular' ||
      pathPart === 'juz' ||
      pathPart === 'bookmarks' ||
      pathPart === 'search'
    ) {
      return { tab: 'quran', quran: { mode: 'index', tab: pathPart } };
    }

    const surahMatch = pathPart.match(/^surah\/(\d{1,3})$/);
    if (surahMatch) {
      const sNum = Number(surahMatch[1]);
      if (sNum >= 1 && sNum <= 114) {
        const ayahParam = Number(params.get('ayah'));
        const endParam = Number(params.get('end'));
        return {
          tab: 'quran',
          quran: {
            mode: 'surah',
            surahNumber: sNum,
            ayahNumber: Number.isInteger(ayahParam) && ayahParam > 0 ? ayahParam : undefined,
            highlightEndAyah: Number.isInteger(endParam) && endParam > 0 ? endParam : undefined,
          },
        };
      }
    }

    const juzMatch = pathPart.match(/^juz\/(\d{1,2})$/);
    if (juzMatch) {
      const jNum = Number(juzMatch[1]);
      if (jNum >= 1 && jNum <= 30) {
        return { tab: 'quran', quran: { mode: 'juz', juzNumber: jNum } };
      }
    }

    const pageMatch = pathPart.match(/^page\/(\d{1,3})$/);
    if (pageMatch) {
      const pNum = Number(pageMatch[1]);
      if (pNum >= 1 && pNum <= 604) {
        return { tab: 'quran', quran: { mode: 'page', pageNumber: pNum } };
      }
    }

    return { tab: 'quran', quran: { mode: 'index', tab: 'surahs' } };
  }

  if (clean === 'audio') return { tab: 'audio' };
  if (clean === 'amal') return { tab: 'amal' };
  if (clean === 'more') return { tab: 'more' };
  if (clean.startsWith('more/')) {
    const rawSub = clean.slice(5);
    const normalized = rawSub.startsWith('preview-') ? rawSub.slice(8) : rawSub;
    const validSubs = new Set([
      'mosques',
      'prayer',
      'namaz-guide',
      'hajj',
      'qibla',
      'learn',
      'hadith',
      'tafsir',
      'dua',
      'ramadan',
      'zakat',
      'asma',
      'tasbih',
      'provenance',
      'design-system',
      'settings',
    ]);
    if (validSubs.has(normalized)) {
      return {
        tab: 'more',
        sub: normalized as NonNullable<Extract<AppRoute, { tab: 'more' }>['sub']>,
      };
    }
    return { tab: 'more' };
  }
  return { tab: 'home' };
}

function routeToHash(route: AppRoute): string {
  if (route.tab === 'quran' && route.quran) {
    const q = route.quran;
    if (q.mode === 'surah') {
      const params = new URLSearchParams();
      if (q.ayahNumber) params.set('ayah', String(q.ayahNumber));
      if (q.highlightEndAyah) params.set('end', String(q.highlightEndAyah));
      const qs = params.toString();
      return `#/quran/surah/${q.surahNumber}${qs ? `?${qs}` : ''}`;
    }
    if (q.mode === 'juz') return `#/quran/juz/${q.juzNumber}`;
    if (q.mode === 'page') return `#/quran/page/${q.pageNumber}`;
    return `#/quran/${q.tab ?? 'surahs'}`;
  }
  if (route.tab === 'more' && route.sub) {
    return `#/more/${route.sub}`;
  }
  return `#/${route.tab}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GuestStoreState>(() => {
    if (typeof window === 'undefined') return createDefaultGuestState();
    const hadSaved = window.localStorage.getItem(GUEST_STORAGE_KEY) !== null;
    const loaded = loadGuestStateFromStorage(window.localStorage);
    if (!hadSaved) {
      const detected = detectBrowserUmmahLocale();
      if (detected !== loaded.preferences.locale) {
        return {
          ...loaded,
          preferences: {
            ...loaded.preferences,
            locale: detected,
          },
        };
      }
    }
    return loaded;
  });

  const stateRef = useRef<GuestStoreState>(state);
  stateRef.current = state;

  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window === 'undefined') return { tab: 'home' };
    return parseHashToRoute(window.location.hash);
  });

  const [isOnline, setIsOnline] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return true;
    return navigator.onLine;
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Firebase Auth & Cloud Sync State
  const [cloudUser, setCloudUser] = useState<CloudUserInfo | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('guest');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  // Dirty trackers for quota-efficient debounced Firestore writes
  const dirtyPrefsRef = useRef(false);
  const dirtyProgressRef = useRef(false);
  const dirtyDatesRef = useRef<Set<string>>(new Set());
  const syncTimerRef = useRef<number | null>(null);

  const [activeReminder, setActiveReminder] = useState<TriggeredReminder | null>(null);
  const firedRemindersRef = useRef<Set<string>>(new Set());

  const activeCoords = useMemo<ActiveLocationCoords>(() => {
    const p = state.preferences;
    if (
      typeof p.savedLat === 'number' &&
      typeof p.savedLng === 'number' &&
      Number.isFinite(p.savedLat) &&
      Number.isFinite(p.savedLng)
    ) {
      const tz =
        typeof p.savedUtcOffset === 'number' && Number.isFinite(p.savedUtcOffset)
          ? p.savedUtcOffset
          : -new Date().getTimezoneOffset() / 60;
      const cityLabel = p.savedCity.trim();
      return {
        lat: p.savedLat,
        lng: p.savedLng,
        utcOffsetHours: tz,
        labelBn:
          cityLabel ||
          `আপনার বর্তমান অবস্থান (${p.savedLat.toFixed(2)}°, ${p.savedLng.toFixed(2)}°)`,
        labelEn:
          cityLabel ||
          `Current Location (${p.savedLat.toFixed(2)}°, ${p.savedLng.toFixed(2)}°)`,
        isGps: true,
      };
    }
    const city = matchCityPreset(p.savedCity);
    return {
      lat: city.lat,
      lng: city.lng,
      utcOffsetHours: city.utcOffsetHours,
      labelBn: `${city.nameBn}, ${city.countryBn}`,
      labelEn: `${city.nameEn}, ${city.countryEn}`,
      isGps: false,
    };
  }, [
    state.preferences.savedLat,
    state.preferences.savedLng,
    state.preferences.savedUtcOffset,
    state.preferences.savedCity,
  ]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      saveGuestStateToStorage(window.localStorage, state);
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = state.preferences.locale;
    root.dir = isRtlLocale(state.preferences.locale) ? 'rtl' : 'ltr';
    root.dataset.corners = state.preferences.uiCornerStyle;

    // Apply Theme Builder custom/preset tokens seamlessly for Light & Dark
    const tokens = resolveThemeTokens(
      state.preferences.colorPreset,
      state.preferences.customAccentHex,
      state.preferences.theme
    );
    root.style.setProperty('--brand-primary', tokens.brandPrimary);
    root.style.setProperty('--brand-primary-hover', tokens.brandPrimaryHover);
    root.style.setProperty('--brand-dark', tokens.brandDark);
    root.style.setProperty('--brand-soft', tokens.brandSoft);
    root.style.setProperty('--brand-soft-strong', tokens.brandSoftStrong);
    root.style.setProperty('--hero-from', tokens.heroFrom);
    root.style.setProperty('--hero-via', tokens.heroVia);
    root.style.setProperty('--hero-to', tokens.heroTo);
    root.style.setProperty('--accent-gold', tokens.accentGold);
    root.style.setProperty('--accent-gold-soft', tokens.accentGoldSoft);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', tokens.heroFrom);
    }
  }, [
    state.preferences.theme,
    state.preferences.locale,
    state.preferences.colorPreset,
    state.preferences.customAccentHex,
    state.preferences.uiCornerStyle,
  ]);

  // Background Prayer, Real Adhan, Nafl, Sehri & Iftar Alarm Monitor (checks every 5s)
  useEffect(() => {
    if (!state.preferences.reminders.enabled) return;

    const checkNow = () => {
      const now = new Date();
      const prefs = stateRef.current.preferences;
      const schedule = computeDailyPrayerTimes({
        date: now,
        lat: activeCoords.lat,
        lng: activeCoords.lng,
        utcOffsetHours: activeCoords.utcOffsetHours,
        method: prefs.prayerMethod,
        madhhab: prefs.asrMadhhab,
      });
      const due = evaluateDueReminders(
        now,
        schedule,
        prefs.reminders,
        firedRemindersRef.current
      );
      if (due.length === 0) return;

      const nextAlert = due[0];
      firedRemindersRef.current.add(nextAlert.key);
      setActiveReminder(nextAlert);
      void playReminderAlert(nextAlert, prefs.reminders, prefs.locale);
    };

    checkNow();
    const id = window.setInterval(checkNow, 5000);
    return () => window.clearInterval(id);
  }, [
    state.preferences.reminders.enabled,
    activeCoords.lat,
    activeCoords.lng,
    activeCoords.utcOffsetHours,
  ]);

  useEffect(() => {
    const onHash = () => setRoute(parseHashToRoute(window.location.hash));
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('hashchange', onHash);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Schedule debounced selective cloud sync (>= 1.5s) when signed in
  const scheduleCloudFlush = useCallback(() => {
    if (!cloudUser) return;
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(async () => {
      syncTimerRef.current = null;
      const user = cloudUser;
      if (!user || !navigator.onLine) return;
      const needPrefs = dirtyPrefsRef.current;
      const needProgress = dirtyProgressRef.current;
      const dates = Array.from(dirtyDatesRef.current);
      if (!needPrefs && !needProgress && dates.length === 0) return;

      dirtyPrefsRef.current = false;
      dirtyProgressRef.current = false;
      dirtyDatesRef.current.clear();

      setSyncStatus('syncing');
      try {
        const snapshot = stateRef.current;
        if (needPrefs) {
          await pushPreferencesToCloud(user, snapshot);
        }
        if (needProgress && snapshot.lastRead) {
          await pushReadingProgressToCloud(user, snapshot);
        }
        for (const dateKey of dates) {
          await pushDailyLogToCloud(user, dateKey, snapshot);
        }
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setSyncStatus('error');
      }
    }, 1500);
  }, [cloudUser]);

  // Listen to Firebase Auth state changes and merge cloud data on sign-in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      const info = toCloudUserInfo(fbUser);
      setCloudUser(info);
      setAuthReady(true);

      if (!info) {
        setSyncStatus('guest');
        return;
      }

      setSyncStatus('syncing');
      try {
        const merged = await pullAndMergeCloudState(info, stateRef.current);
        setState(merged);
        await pushPreferencesToCloud(info, merged);
        if (merged.lastRead) {
          await pushReadingProgressToCloud(info, merged);
        }
        const today = getTodayDateKey();
        if (merged.dailyIbadah[today] || merged.amalLogs[today] || merged.regularSurahLogs[today]) {
          await pushDailyLogToCloud(info, today, merged);
        }
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setSyncStatus('error');
      }
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      setSyncStatus('syncing');
      const user = await signInWithGooglePopup();
      if (user) {
        pushToast(
          stateRef.current.preferences.locale === 'bn'
            ? `স্বাগতম ${user.displayName}! আপনার ডেটা নিরাপদে সিঙ্ক হচ্ছে।`
            : `Welcome ${user.displayName}! Your worship data is now syncing securely.`,
          'success'
        );
      }
    } catch (err) {
      setSyncStatus(cloudUser ? 'error' : 'guest');
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') return;
      pushToast(
        stateRef.current.preferences.locale === 'bn'
          ? 'Google লগইন সম্পন্ন করা যায়নি। পপ-আপ ব্লকার বন্ধ করে আবার চেষ্টা করুন।'
          : 'Google sign-in could not complete. Please allow pop-ups and try again.',
        'error'
      );
    }
  }, [cloudUser, pushToast]);

  const signOutCloud = useCallback(async () => {
    try {
      await signOutFromFirebase();
      setCloudUser(null);
      setSyncStatus('guest');
      pushToast(
        stateRef.current.preferences.locale === 'bn'
          ? 'অ্যাকাউন্ট থেকে সাইন আউট হয়েছে। আপনার লোকাল ডেটা ডিভাইসে সুরক্ষিত আছে।'
          : 'Signed out cleanly. Your local data remains safe on this device.',
        'info'
      );
    } catch {
      pushToast(
        stateRef.current.preferences.locale === 'bn'
          ? 'সাইন আউট করতে সমস্যা হয়েছে।'
          : 'Could not sign out.',
        'error'
      );
    }
  }, [pushToast]);

  const syncNow = useCallback(async () => {
    if (!cloudUser) return;
    setSyncStatus('syncing');
    try {
      await pushFullStateToCloud(cloudUser, stateRef.current);
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      pushToast(
        stateRef.current.preferences.locale === 'bn'
          ? 'আপনার সকল নামাজ, কাজা ও কোরআন ডেটা ক্লাউডে সংরক্ষিত হয়েছে।'
          : 'All prayer, Qaza, and Quran progress backed up to your cloud account.',
        'success'
      );
    } catch {
      setSyncStatus('error');
      pushToast(
        stateRef.current.preferences.locale === 'bn'
          ? 'ক্লাউড সিঙ্ক ব্যর্থ হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করুন।'
          : 'Cloud sync failed. Please check your connection.',
        'error'
      );
    }
  }, [cloudUser, pushToast]);

  const deleteCloudAccountData = useCallback(async () => {
    const currentLocale = stateRef.current.preferences.locale;
    if (cloudUser) {
      setSyncStatus('syncing');
      try {
        await deleteAllCloudUserData(cloudUser);
        await signOutFromFirebase();
      } catch {
        // Proceed with local sign out & reset even if offline
        try {
          await signOutFromFirebase();
        } catch {
          // ignore
        }
      }
      setCloudUser(null);
      setSyncStatus('guest');
      setLastSyncedAt(null);
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(GUEST_STORAGE_KEY);
    }
    const fresh = createDefaultGuestState();
    fresh.preferences.locale = currentLocale;
    setState(fresh);
    pushToast(
      currentLocale === 'bn'
        ? 'আপনার ক্লাউড অ্যাকাউন্ট ও লোকাল ডিভাইসের সকল ডেটা স্থায়ীভাবে মুছে ফেলা হয়েছে।'
        : 'Your cloud account data and local device records have been permanently deleted.',
      'info'
    );
  }, [cloudUser, pushToast]);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openSurah = useCallback(
    (surahNumber: number, ayahNumber?: number, highlightEndAyah?: number) => {
      navigate({
        tab: 'quran',
        quran: { mode: 'surah', surahNumber, ayahNumber, highlightEndAyah },
      });
    },
    [navigate]
  );

  const openJuz = useCallback(
    (juzNumber: number) => {
      navigate({ tab: 'quran', quran: { mode: 'juz', juzNumber } });
    },
    [navigate]
  );

  const openMushafPage = useCallback(
    (pageNumber: number) => {
      navigate({ tab: 'quran', quran: { mode: 'page', pageNumber } });
    },
    [navigate]
  );

  const openQuranTab = useCallback(
    (tab: 'surahs' | 'regular' | 'juz' | 'bookmarks' | 'search') => {
      navigate({ tab: 'quran', quran: { mode: 'index', tab } });
    },
    [navigate]
  );

  const updatePreferences = useCallback(
    (patch: Partial<GuestPreferences>) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        preferences: {
          ...prev.preferences,
          ...patch,
        },
      }));
      dirtyPrefsRef.current = true;
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const updateReminders = useCallback(
    (patch: Partial<ReminderSettings>) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        preferences: {
          ...prev.preferences,
          reminders: {
            ...prev.preferences.reminders,
            ...patch,
            prayers: patch.prayers
              ? { ...prev.preferences.reminders.prayers, ...patch.prayers }
              : prev.preferences.reminders.prayers,
            prayerAdhan: patch.prayerAdhan
              ? { ...prev.preferences.reminders.prayerAdhan, ...patch.prayerAdhan }
              : prev.preferences.reminders.prayerAdhan,
            naflReminders: patch.naflReminders
              ? { ...prev.preferences.reminders.naflReminders, ...patch.naflReminders }
              : prev.preferences.reminders.naflReminders,
          },
        },
      }));
      dirtyPrefsRef.current = true;
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const detectCurrentLocation = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      pushToast(
        stateRef.current.preferences.locale === 'bn'
          ? 'এই ব্রাউজারে GPS লোকেশন পাওয়া যায়নি। তালিকা থেকে আপনার শহর বেছে নিন।'
          : 'GPS location is unavailable here. Please select your city from the list.',
        'error'
      );
      return false;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const tzHours = -new Date().getTimezoneOffset() / 60;
          const lat = Math.round(pos.coords.latitude * 10000) / 10000;
          const lng = Math.round(pos.coords.longitude * 10000) / 10000;
          updatePreferences({
            savedLat: lat,
            savedLng: lng,
            savedUtcOffset: tzHours,
            savedCity: `GPS (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`,
          });
          pushToast(
            stateRef.current.preferences.locale === 'bn'
              ? 'আপনার বর্তমান অবস্থান ও লোকাল টাইমের সাথে নামাজের সময় ও রিমাইন্ডার কানেক্ট হয়েছে।'
              : 'Prayer times and reminders are now connected to your current local position.',
            'success'
          );
          resolve(true);
        },
        () => {
          pushToast(
            stateRef.current.preferences.locale === 'bn'
              ? 'লোকেশন অনুমতি দেওয়া হয়নি। নিচের তালিকা থেকে আপনার শহর সিলেক্ট করুন।'
              : 'Location permission declined. Please select your city below.',
            'info'
          );
          resolve(false);
        },
        { enableHighAccuracy: false, timeout: 10000 }
      );
    });
  }, [pushToast, updatePreferences]);

  const dismissActiveReminder = useCallback(() => {
    setActiveReminder(null);
    stopAllReminderAudio();
  }, []);

  const triggerTestReminder = useCallback((preset: TestReminderPreset = 'fard_adhan') => {
    const prefs = stateRef.current.preferences;
    const sample = createTestReminder(preset, prefs.reminders);
    setActiveReminder(sample);
    const effectiveSettings: ReminderSettings = {
      ...prefs.reminders,
      soundMode: prefs.reminders.soundMode === 'silent' ? 'adhan_real' : prefs.reminders.soundMode,
    };
    void playReminderAlert(sample, effectiveSettings, prefs.locale);
  }, []);

  const setLocale = useCallback(
    (locale: Locale) => updatePreferences({ locale }),
    [updatePreferences]
  );

  const toggleLocale = useCallback(() => {
    const idx = UMMAH_LOCALES.findIndex((item) => item.code === stateRef.current.preferences.locale);
    const next = UMMAH_LOCALES[(idx + 1) % UMMAH_LOCALES.length];
    updatePreferences({ locale: next.code });
  }, [updatePreferences]);

  const setTheme = useCallback(
    (theme: ThemeMode) => updatePreferences({ theme }),
    [updatePreferences]
  );

  const toggleTheme = useCallback(() => {
    updatePreferences({
      theme: stateRef.current.preferences.theme === 'dark' ? 'light' : 'dark',
    });
  }, [updatePreferences]);

  const setLastRead = useCallback(
    (pos: Omit<LastReadPosition, 'updatedAt'>) => {
      const now = new Date().toISOString();
      const today = getTodayDateKey();
      setState((prev) => {
        const nextRecent = [
          pos.surahNumber,
          ...prev.recentSurahs.filter((n) => n !== pos.surahNumber),
        ].slice(0, 8);
        const existingToday = prev.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);
        const nextDay: DailyIbadahEntry = {
          ...existingToday,
          quranRead: true,
        };
        const todayHabits = prev.amalLogs[today] ?? [];
        const nextTodayHabits = todayHabits.includes('quran-daily-reading')
          ? todayHabits
          : [...todayHabits, 'quran-daily-reading'];

        return {
          ...prev,
          updatedAt: now,
          lastRead: { ...pos, updatedAt: now },
          recentSurahs: nextRecent,
          dailyIbadah: {
            ...prev.dailyIbadah,
            [today]: nextDay,
          },
          amalLogs: {
            ...prev.amalLogs,
            [today]: nextTodayHabits,
          },
        };
      });
      dirtyProgressRef.current = true;
      dirtyDatesRef.current.add(today);
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const upsertBookmark = useCallback(
    (bm: {
      surahNumber: number;
      ayahNumber: number;
      page?: number;
      surahNameBn: string;
      surahNameEn: string;
      note?: string;
    }) => {
      const now = new Date().toISOString();
      const id = `bm-${bm.surahNumber}-${bm.ayahNumber}`;
      let savedBookmark: GuestBookmark | null = null;
      setState((prev) => {
        const existing = prev.bookmarks.find(
          (item) => item.surahNumber === bm.surahNumber && item.ayahNumber === bm.ayahNumber
        );
        const resolvedPage = bm.page ?? existing?.page;
        const nextBookmark: GuestBookmark = {
          id,
          surahNumber: bm.surahNumber,
          ayahNumber: bm.ayahNumber,
          ...(resolvedPage !== undefined ? { page: resolvedPage } : {}),
          surahNameBn: bm.surahNameBn,
          surahNameEn: bm.surahNameEn,
          reference: `${bm.surahNumber}:${bm.ayahNumber}`,
          note: (bm.note ?? existing?.note ?? '').trim().slice(0, 600),
          createdAt: existing?.createdAt ?? now,
        };
        savedBookmark = nextBookmark;
        const filtered = prev.bookmarks.filter(
          (item) => !(item.surahNumber === bm.surahNumber && item.ayahNumber === bm.ayahNumber)
        );
        return {
          ...prev,
          updatedAt: now,
          bookmarks: [nextBookmark, ...filtered].slice(0, 300),
        };
      });
      if (cloudUser && savedBookmark) {
        void pushBookmarkToCloud(cloudUser, savedBookmark).catch(() => setSyncStatus('error'));
      }
    },
    [cloudUser]
  );

  const removeBookmark = useCallback(
    (surahNumber: number, ayahNumber: number) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        bookmarks: prev.bookmarks.filter(
          (item) => !(item.surahNumber === surahNumber && item.ayahNumber === ayahNumber)
        ),
      }));
      if (cloudUser) {
        void deleteBookmarkFromCloud(cloudUser, surahNumber, ayahNumber).catch(() =>
          setSyncStatus('error')
        );
      }
    },
    [cloudUser]
  );

  const toggleRegularSurahToday = useCallback(
    (featuredId: string) => {
      const today = getTodayDateKey();
      setState((prev) => {
        const current = prev.regularSurahLogs[today] ?? [];
        const exists = current.includes(featuredId);
        const nextList = exists
          ? current.filter((id) => id !== featuredId)
          : [...current, featuredId];
        const existingDay = prev.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          regularSurahLogs: {
            ...prev.regularSurahLogs,
            [today]: nextList,
          },
          dailyIbadah: {
            ...prev.dailyIbadah,
            [today]: {
              ...existingDay,
              quranRead: existingDay.quranRead || nextList.length > 0,
            },
          },
        };
      });
      dirtyDatesRef.current.add(today);
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  // =========================================================================
  // Daily 5-Waqt Salat, Lifetime Qaza & Complete Daily Ibadah Actions
  // =========================================================================
  const setSalatStatus = useCallback(
    (dateKey: string, waqt: SalatWaqt, status: SalatStatus) => {
      setState((prev) => {
        const existingDay = prev.dailyIbadah[dateKey] ?? createEmptyDailyIbadahEntry(dateKey);
        const prevStatus = existingDay[waqt];
        if (prevStatus === status) return prev;

        const nextDay: DailyIbadahEntry = {
          ...existingDay,
          [waqt]: status,
        };

        // Exact bidirectional Qaza Ledger sync across all status transitions
        const nextQaza = { ...prev.qazaLedger };
        if (prevStatus !== 'missed' && status === 'missed') {
          nextQaza[waqt] = Math.min(50000, nextQaza[waqt] + 1);
          if (prevStatus === 'qaza_done') {
            nextQaza.completedTotal = Math.max(0, nextQaza.completedTotal - 1);
          }
        } else if (prevStatus === 'missed' && status !== 'missed') {
          nextQaza[waqt] = Math.max(0, nextQaza[waqt] - 1);
          if (status === 'qaza_done') {
            nextQaza.completedTotal = Math.min(300000, nextQaza.completedTotal + 1);
          }
        } else if (prevStatus !== 'qaza_done' && status === 'qaza_done') {
          if (nextQaza[waqt] > 0) {
            nextQaza[waqt] = Math.max(0, nextQaza[waqt] - 1);
          }
          nextQaza.completedTotal = Math.min(300000, nextQaza.completedTotal + 1);
        } else if (prevStatus === 'qaza_done' && status !== 'qaza_done') {
          nextQaza.completedTotal = Math.max(0, nextQaza.completedTotal - 1);
        }

        // Auto-sync the 5-daily-prayers habit when all 5 fard prayers are prayed or qaza_done
        const isOffered = (s: SalatStatus) => s === 'prayed' || s === 'qaza_done';
        const allFivePrayed =
          isOffered(nextDay.fajr) &&
          isOffered(nextDay.dhuhr) &&
          isOffered(nextDay.asr) &&
          isOffered(nextDay.maghrib) &&
          isOffered(nextDay.isha);
        const currentHabits = prev.amalLogs[dateKey] ?? [];
        const nextHabits = allFivePrayed
          ? Array.from(new Set([...currentHabits, 'salah-five-daily']))
          : currentHabits.filter((id) => id !== 'salah-five-daily');

        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          dailyIbadah: {
            ...prev.dailyIbadah,
            [dateKey]: nextDay,
          },
          qazaLedger: nextQaza,
          amalLogs: {
            ...prev.amalLogs,
            [dateKey]: nextHabits,
          },
        };
      });
      dirtyDatesRef.current.add(dateKey);
      dirtyPrefsRef.current = true;
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const setDailyDiaryNote = useCallback(
    (dateKey: string, note: string) => {
      const safeNote = note.slice(0, 500);
      setState((prev) => {
        const existingDay = prev.dailyIbadah[dateKey] ?? createEmptyDailyIbadahEntry(dateKey);
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          dailyIbadah: {
            ...prev.dailyIbadah,
            [dateKey]: {
              ...existingDay,
              diaryNote: safeNote,
            },
          },
        };
      });
      dirtyDatesRef.current.add(dateKey);
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const toggleDailyIbadahFlag = useCallback(
    (dateKey: string, field: DailyBooleanField) => {
      setState((prev) => {
        const existingDay = prev.dailyIbadah[dateKey] ?? createEmptyDailyIbadahEntry(dateKey);
        const nextVal = !existingDay[field];
        const nextDay: DailyIbadahEntry = {
          ...existingDay,
          [field]: nextVal,
        };

        const currentHabits = prev.amalLogs[dateKey] ?? [];
        let nextHabits = currentHabits;
        if (field === 'quranRead') {
          nextHabits = nextVal
            ? Array.from(new Set([...currentHabits, 'quran-daily-reading']))
            : currentHabits.filter((id) => id !== 'quran-daily-reading');
        } else if (field === 'zikrDone') {
          nextHabits = nextVal
            ? Array.from(new Set([...currentHabits, 'morning-evening-dhikr']))
            : currentHabits.filter((id) => id !== 'morning-evening-dhikr');
        }

        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          dailyIbadah: {
            ...prev.dailyIbadah,
            [dateKey]: nextDay,
          },
          amalLogs: {
            ...prev.amalLogs,
            [dateKey]: nextHabits,
          },
        };
      });
      dirtyDatesRef.current.add(dateKey);
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const incrementTasbih = useCallback(
    (dateKey: string, delta = 1) => {
      setState((prev) => {
        const existingDay = prev.dailyIbadah[dateKey] ?? createEmptyDailyIbadahEntry(dateKey);
        const nextCount = Math.min(100000, Math.max(0, existingDay.tasbihCount + delta));
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          dailyIbadah: {
            ...prev.dailyIbadah,
            [dateKey]: {
              ...existingDay,
              tasbihCount: nextCount,
              zikrDone: existingDay.zikrDone || nextCount >= 33,
            },
          },
        };
      });
      dirtyDatesRef.current.add(dateKey);
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const resetTasbih = useCallback(
    (dateKey: string) => {
      setState((prev) => {
        const existingDay = prev.dailyIbadah[dateKey] ?? createEmptyDailyIbadahEntry(dateKey);
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          dailyIbadah: {
            ...prev.dailyIbadah,
            [dateKey]: {
              ...existingDay,
              tasbihCount: 0,
            },
          },
        };
      });
      dirtyDatesRef.current.add(dateKey);
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const updateQazaLedger = useCallback(
    (patch: Partial<QazaLedger>) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        qazaLedger: {
          ...prev.qazaLedger,
          ...patch,
        },
      }));
      dirtyPrefsRef.current = true;
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const applyLifetimeQazaEstimate = useCallback(
    (years: number, months: number, days: number, includeWitr: boolean) => {
      const safeYears = Math.min(80, Math.max(0, years));
      const safeMonths = Math.min(11, Math.max(0, months));
      const safeDays = Math.min(30, Math.max(0, days));
      const totalDays = Math.round(safeYears * 365 + safeMonths * 30 + safeDays);
      const baselineYears = Math.round((totalDays / 365) * 10) / 10;
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        qazaLedger: {
          ...prev.qazaLedger,
          fajr: Math.min(50000, totalDays),
          dhuhr: Math.min(50000, totalDays),
          asr: Math.min(50000, totalDays),
          maghrib: Math.min(50000, totalDays),
          isha: Math.min(50000, totalDays),
          witr: includeWitr ? Math.min(50000, totalDays) : 0,
          completedTotal: prev.qazaLedger.completedTotal,
          baselineYears,
        },
      }));
      dirtyPrefsRef.current = true;
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const applyDetailedQazaCalculation = useCallback(
    (
      result: QazaCalculationResult,
      meta: {
        birthYear?: number;
        birthDate?: string;
        balighAge?: number;
        exemptDaysPerMonth?: number;
        dailyQazaTarget?: number;
      }
    ) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        qazaLedger: {
          ...prev.qazaLedger,
          fajr: result.remainingPerWaqt.fajr,
          dhuhr: result.remainingPerWaqt.dhuhr,
          asr: result.remainingPerWaqt.asr,
          maghrib: result.remainingPerWaqt.maghrib,
          isha: result.remainingPerWaqt.isha,
          witr: result.remainingPerWaqt.witr,
          baselineYears: result.baselineYears,
          obligationStartDate: result.obligationStartDate,
          ...(meta.birthYear !== undefined ? { birthYear: meta.birthYear } : {}),
          ...(meta.birthDate !== undefined ? { birthDate: meta.birthDate } : {}),
          ...(meta.balighAge !== undefined ? { balighAge: meta.balighAge } : {}),
          ...(meta.exemptDaysPerMonth !== undefined
            ? { exemptDaysPerMonth: meta.exemptDaysPerMonth }
            : {}),
          ...(meta.dailyQazaTarget !== undefined ? { dailyQazaTarget: meta.dailyQazaTarget } : {}),
        },
      }));
      dirtyPrefsRef.current = true;
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const repayQazaPrayer = useCallback(
    (waqt: SalatWaqt, count = 1) => {
      const step = Math.max(1, Math.round(count));
      setState((prev) => {
        const current = prev.qazaLedger[waqt];
        if (current <= 0) return prev;
        const paid = Math.min(current, step);
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          qazaLedger: {
            ...prev.qazaLedger,
            [waqt]: current - paid,
            completedTotal: Math.min(300000, prev.qazaLedger.completedTotal + paid),
          },
        };
      });
      dirtyPrefsRef.current = true;
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const toggleHabitForDate = useCallback(
    (dateKey: string, habitId: string) => {
      setState((prev) => {
        const current = prev.amalLogs[dateKey] ?? [];
        const exists = current.includes(habitId);
        const nextDayLogs = exists
          ? current.filter((id) => id !== habitId)
          : [...current, habitId];
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          amalLogs: {
            ...prev.amalLogs,
            [dateKey]: nextDayLogs,
          },
        };
      });
      dirtyDatesRef.current.add(dateKey);
      scheduleCloudFlush();
    },
    [scheduleCloudFlush]
  );

  const toggleHabitToday = useCallback(
    (habitId: string) => {
      toggleHabitForDate(getTodayDateKey(), habitId);
    },
    [toggleHabitForDate]
  );

  const addCustomHabit = useCallback((rawLabel: string) => {
    const trimmed = rawLabel.trim().slice(0, 80);
    if (!trimmed) return;
    const newHabit: AmalHabit = {
      id: `custom-${Date.now().toString(36)}`,
      labelBn: trimmed,
      labelEn: trimmed,
      category: 'custom',
      isDefault: false,
    };
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      amalHabits: [...prev.amalHabits, newHabit],
    }));
  }, []);

  const removeHabit = useCallback((habitId: string) => {
    setState((prev) => {
      const nextLogs: Record<string, string[]> = {};
      for (const [dateKey, ids] of Object.entries(prev.amalLogs)) {
        nextLogs[dateKey] = ids.filter((id) => id !== habitId);
      }
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        amalHabits: prev.amalHabits.filter((h) => h.id !== habitId),
        amalLogs: nextLogs,
      };
    });
  }, []);

  const resetTodayHabits = useCallback(() => {
    const today = getTodayDateKey();
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      amalLogs: {
        ...prev.amalLogs,
        [today]: [],
      },
    }));
    dirtyDatesRef.current.add(today);
    scheduleCloudFlush();
  }, [scheduleCloudFlush]);

  const exportBackupFile = useCallback(() => {
    const json = serializeGuestBackup(state);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `noor-backup-${getTodayDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    pushToast(TRANSLATIONS[state.preferences.locale].settings.exportSuccess, 'success');
  }, [state, pushToast]);

  const importBackupText = useCallback(
    (jsonText: string): boolean => {
      const result = parseGuestBackupJson(jsonText);
      if (!result.ok || !result.data) {
        pushToast(TRANSLATIONS[state.preferences.locale].settings.importError, 'error');
        return false;
      }
      setState(result.data);
      pushToast(TRANSLATIONS[result.data.preferences.locale].settings.importSuccess, 'success');
      return true;
    },
    [state.preferences.locale, pushToast]
  );

  const clearAllGuestData = useCallback(() => {
    const currentLocale = state.preferences.locale;
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(GUEST_STORAGE_KEY);
    }
    const fresh = createDefaultGuestState();
    fresh.preferences.locale = currentLocale;
    setState(fresh);
    pushToast(TRANSLATIONS[currentLocale].settings.clearSuccess, 'info');
  }, [state.preferences.locale, pushToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      locale: state.preferences.locale,
      theme: state.preferences.theme,
      t: TRANSLATIONS[state.preferences.locale],
      route,
      isOnline,
      toasts,
      cloudUser,
      authReady,
      syncStatus,
      lastSyncedAt,
      signInWithGoogle,
      signOutCloud,
      syncNow,
      deleteCloudAccountData,
      navigate,
      openSurah,
      openJuz,
      openMushafPage,
      openQuranTab,
      setLocale,
      toggleLocale,
      setTheme,
      toggleTheme,
      updatePreferences,
      updateReminders,
      activeCoords,
      detectCurrentLocation,
      activeReminder,
      dismissActiveReminder,
      triggerTestReminder,
      setLastRead,
      upsertBookmark,
      removeBookmark,
      toggleRegularSurahToday,
      setSalatStatus,
      toggleDailyIbadahFlag,
      setDailyDiaryNote,
      incrementTasbih,
      resetTasbih,
      updateQazaLedger,
      applyLifetimeQazaEstimate,
      applyDetailedQazaCalculation,
      repayQazaPrayer,
      toggleHabitToday,
      toggleHabitForDate,
      addCustomHabit,
      removeHabit,
      resetTodayHabits,
      exportBackupFile,
      importBackupText,
      clearAllGuestData,
      pushToast,
      dismissToast,
    }),
    [
      state,
      route,
      isOnline,
      toasts,
      cloudUser,
      authReady,
      syncStatus,
      lastSyncedAt,
      signInWithGoogle,
      signOutCloud,
      syncNow,
      deleteCloudAccountData,
      navigate,
      openSurah,
      openJuz,
      openMushafPage,
      openQuranTab,
      setLocale,
      toggleLocale,
      setTheme,
      toggleTheme,
      updatePreferences,
      updateReminders,
      activeCoords,
      detectCurrentLocation,
      activeReminder,
      dismissActiveReminder,
      triggerTestReminder,
      setLastRead,
      upsertBookmark,
      removeBookmark,
      toggleRegularSurahToday,
      setSalatStatus,
      toggleDailyIbadahFlag,
      setDailyDiaryNote,
      incrementTasbih,
      resetTasbih,
      updateQazaLedger,
      applyLifetimeQazaEstimate,
      applyDetailedQazaCalculation,
      repayQazaPrayer,
      toggleHabitToday,
      toggleHabitForDate,
      addCustomHabit,
      removeHabit,
      resetTodayHabits,
      exportBackupFile,
      importBackupText,
      clearAllGuestData,
      pushToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
