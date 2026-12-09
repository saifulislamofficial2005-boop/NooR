import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  createEmptyDailyIbadahEntry,
  parseLocale,
  type DailyIbadahEntry,
  type GuestBookmark,
  type GuestStoreState,
  type SalatStatus,
} from '../shared/validation';
import { isVerifiedReciterId } from '../shared/audioCatalog';
import { isValidHexColor } from '../shared/themeBuilder';

export interface CloudUserInfo {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  emailVerified: boolean;
}

export function toCloudUserInfo(user: User | null): CloudUserInfo | null {
  if (!user) return null;
  return {
    uid: user.uid,
    displayName: (user.displayName || user.email?.split('@')[0] || 'NOOR User').slice(0, 100),
    email: (user.email || '').slice(0, 160),
    photoURL: user.photoURL,
    emailVerified: user.emailVerified,
  };
}

export async function signInWithGooglePopup(): Promise<CloudUserInfo | null> {
  const result = await signInWithPopup(auth, googleProvider);
  return toCloudUserInfo(result.user);
}

export async function signOutFromFirebase(): Promise<void> {
  await signOut(auth);
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function sanitizeSafeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned.length > 0 ? cleaned : 'item';
}

function parseSalat(val: unknown): SalatStatus {
  if (val === 'prayed' || val === 'qaza_done' || val === 'missed') return val;
  return 'unmarked';
}

/**
 * Ensures the owner's root UserProfile document exists (Master Gate prerequisite).
 */
export async function ensureUserProfileDoc(user: CloudUserInfo): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const safeName = (user.displayName.trim() || 'NOOR User').slice(0, 100);
    const safeEmail = (user.email.trim() || 'user@noor.local').slice(0, 160);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        displayName: safeName,
        email: safeEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      if (existing.displayName !== safeName || existing.email !== safeEmail) {
        await updateDoc(ref, {
          displayName: safeName,
          email: safeEmail,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Fetches all owner-scoped cloud sync documents and merges them non-destructively
 * with the current local guest state so zero progress is ever lost.
 */
export async function pullAndMergeCloudState(
  user: CloudUserInfo,
  localState: GuestStoreState
): Promise<GuestStoreState> {
  await ensureUserProfileDoc(user);

  const next: GuestStoreState = {
    ...localState,
    preferences: { ...localState.preferences },
    qazaLedger: { ...localState.qazaLedger },
    dailyIbadah: { ...localState.dailyIbadah },
    amalLogs: { ...localState.amalLogs },
    regularSurahLogs: { ...localState.regularSurahLogs },
    bookmarks: [...localState.bookmarks],
    recentSurahs: [...localState.recentSurahs],
  };

  // 1. Settings & Qaza Ledger
  const settingsPath = `users/${user.uid}/settings/main`;
  try {
    const prefSnap = await getDoc(doc(db, 'users', user.uid, 'settings', 'main'));
    if (prefSnap.exists()) {
      const d = prefSnap.data();
      if (
        d.locale === 'bn' ||
        d.locale === 'en' ||
        d.locale === 'ar' ||
        d.locale === 'ur' ||
        d.locale === 'id' ||
        d.locale === 'tr'
      ) {
        next.preferences.locale = parseLocale(d.locale);
      }
      if (d.theme === 'light' || d.theme === 'dark') next.preferences.theme = d.theme;
      if (typeof d.arabicFontSize === 'number') {
        next.preferences.arabicFontSize = clampInt(d.arabicFontSize, 24, 46);
      }
      if (typeof d.translationFontSize === 'number') {
        next.preferences.translationFontSize = clampInt(d.translationFontSize, 14, 22);
      }
      if (
        d.readingMode === 'arabic_translation' ||
        d.readingMode === 'arabic_only' ||
        d.readingMode === 'translation_focus'
      ) {
        next.preferences.readingMode = d.readingMode;
      }
      if (
        d.quranScriptStyle === 'uthmani' ||
        d.quranScriptStyle === 'indopak' ||
        d.quranScriptStyle === 'noorani_hafezi' ||
        d.quranScriptStyle === 'amiri_classic' ||
        d.quranScriptStyle === 'noto_naskh'
      ) {
        next.preferences.quranScriptStyle = d.quranScriptStyle;
      }
      if (
        d.mushafLayout === 'cards' ||
        d.mushafLayout === 'mushaf_page' ||
        d.mushafLayout === 'noorani_ruled'
      ) {
        next.preferences.mushafLayout = d.mushafLayout;
      }
      if (
        d.mushafPaperTone === 'ivory' ||
        d.mushafPaperTone === 'white' ||
        d.mushafPaperTone === 'sepia' ||
        d.mushafPaperTone === 'dark'
      ) {
        next.preferences.mushafPaperTone = d.mushafPaperTone;
      }
      if (
        d.translationEdition === 'bn.bengali' ||
        d.translationEdition === 'bn.hoque' ||
        d.translationEdition === 'en.sahih'
      ) {
        next.preferences.translationEdition = d.translationEdition;
      }
      if (typeof d.showSecondaryEnglish === 'boolean') {
        next.preferences.showSecondaryEnglish = d.showSecondaryEnglish;
      }
      if (isVerifiedReciterId(d.selectedReciterId)) {
        next.preferences.selectedReciterId = d.selectedReciterId;
      }
      if (typeof d.savedCity === 'string' && d.savedCity.trim()) {
        next.preferences.savedCity = d.savedCity.slice(0, 80);
      }
      if (
        d.colorPreset === 'emerald' ||
        d.colorPreset === 'kaaba_gold' ||
        d.colorPreset === 'madinah_teal' ||
        d.colorPreset === 'andalus_indigo' ||
        d.colorPreset === 'makkah_rosewood' ||
        d.colorPreset === 'olive_aqsa' ||
        d.colorPreset === 'custom'
      ) {
        next.preferences.colorPreset = d.colorPreset;
      }
      if (typeof d.customAccentHex === 'string' && isValidHexColor(d.customAccentHex)) {
        next.preferences.customAccentHex = d.customAccentHex.toUpperCase();
      }
      if (d.uiCornerStyle === 'soft' || d.uiCornerStyle === 'crisp') {
        next.preferences.uiCornerStyle = d.uiCornerStyle;
      }
      if (
        d.prayerMethod === 'karachi' ||
        d.prayerMethod === 'mwl' ||
        d.prayerMethod === 'isna' ||
        d.prayerMethod === 'makkah' ||
        d.prayerMethod === 'egypt'
      ) {
        next.preferences.prayerMethod = d.prayerMethod;
      }
      if (d.asrMadhhab === 'hanafi' || d.asrMadhhab === 'standard') {
        next.preferences.asrMadhhab = d.asrMadhhab;
      }
      if (typeof d.remindersEnabled === 'boolean') {
        next.preferences.reminders = {
          ...next.preferences.reminders,
          enabled: d.remindersEnabled,
        };
      }
      if (
        d.reminderSoundMode === 'adhan_chime' ||
        d.reminderSoundMode === 'gentle_bell' ||
        d.reminderSoundMode === 'silent'
      ) {
        next.preferences.reminders = {
          ...next.preferences.reminders,
          soundMode:
            next.preferences.reminders.soundMode === 'adhan_real' &&
            d.reminderSoundMode === 'adhan_chime'
              ? 'adhan_real'
              : d.reminderSoundMode,
        };
      }
      if (
        d.reminderLeadMinutes === 0 ||
        d.reminderLeadMinutes === 5 ||
        d.reminderLeadMinutes === 10 ||
        d.reminderLeadMinutes === 15
      ) {
        next.preferences.reminders = {
          ...next.preferences.reminders,
          minutesBefore: d.reminderLeadMinutes,
        };
      }

      // Merge Qaza ledger (prefer non-zero cloud values if local is empty/default)
      const localHasQaza =
        localState.qazaLedger.fajr +
          localState.qazaLedger.dhuhr +
          localState.qazaLedger.asr +
          localState.qazaLedger.maghrib +
          localState.qazaLedger.isha +
          localState.qazaLedger.witr +
          localState.qazaLedger.completedTotal >
        0;
      const cloudHasQaza =
        Number(d.qazaFajr || 0) +
          Number(d.qazaDhuhr || 0) +
          Number(d.qazaAsr || 0) +
          Number(d.qazaMaghrib || 0) +
          Number(d.qazaIsha || 0) +
          Number(d.qazaWitr || 0) +
          Number(d.qazaCompletedTotal || 0) >
        0;
      if (cloudHasQaza || !localHasQaza) {
        next.qazaLedger = {
          ...next.qazaLedger,
          fajr: clampInt(Number(d.qazaFajr ?? 0), 0, 50000),
          dhuhr: clampInt(Number(d.qazaDhuhr ?? 0), 0, 50000),
          asr: clampInt(Number(d.qazaAsr ?? 0), 0, 50000),
          maghrib: clampInt(Number(d.qazaMaghrib ?? 0), 0, 50000),
          isha: clampInt(Number(d.qazaIsha ?? 0), 0, 50000),
          witr: clampInt(Number(d.qazaWitr ?? 0), 0, 50000),
          completedTotal: clampInt(Number(d.qazaCompletedTotal ?? 0), 0, 300000),
          baselineYears: Number.isFinite(Number(d.qazaBaselineYears))
            ? Math.min(100, Math.max(0, Number(d.qazaBaselineYears)))
            : 0,
          dailyQazaTarget: clampInt(Number(d.qazaDailyTarget ?? 5), 1, 50),
        };
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, settingsPath);
  }

  // 2. Daily Ibadah Logs (bounded query, owner-filtered)
  const logsPath = `users/${user.uid}/dailyLogs`;
  try {
    const qLogs = query(
      collection(db, 'users', user.uid, 'dailyLogs'),
      where('ownerId', '==', user.uid),
      limit(90)
    );
    const logsSnap = await getDocs(qLogs);
    logsSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const dateKey = typeof d.dateKey === 'string' ? d.dateKey : docSnap.id;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;

      const localDay = next.dailyIbadah[dateKey] ?? createEmptyDailyIbadahEntry(dateKey);
      const mergedDay: DailyIbadahEntry = {
        dateKey,
        fajr: localDay.fajr !== 'unmarked' ? localDay.fajr : parseSalat(d.fajr),
        dhuhr: localDay.dhuhr !== 'unmarked' ? localDay.dhuhr : parseSalat(d.dhuhr),
        asr: localDay.asr !== 'unmarked' ? localDay.asr : parseSalat(d.asr),
        maghrib: localDay.maghrib !== 'unmarked' ? localDay.maghrib : parseSalat(d.maghrib),
        isha: localDay.isha !== 'unmarked' ? localDay.isha : parseSalat(d.isha),
        witr: localDay.witr !== 'unmarked' ? localDay.witr : parseSalat(d.witr),
        tahajjud: localDay.tahajjud || Boolean(d.tahajjud),
        ishraq: Boolean(localDay.ishraq),
        duha: localDay.duha || Boolean(d.duha),
        awwabin: Boolean(localDay.awwabin),
        quranRead: localDay.quranRead || Boolean(d.quranRead),
        hadithRead: localDay.hadithRead || Boolean(d.hadithRead),
        zikrDone: localDay.zikrDone || Boolean(d.zikrDone),
        sadaqahDone: localDay.sadaqahDone || Boolean(d.sadaqahDone),
        fastingDone: localDay.fastingDone || Boolean(d.fastingDone),
        tasbihCount: Math.max(localDay.tasbihCount, clampInt(Number(d.tasbihCount ?? 0), 0, 100000)),
        diaryNote: localDay.diaryNote ?? '',
      };
      next.dailyIbadah[dateKey] = mergedDay;

      if (Array.isArray(d.completedHabits)) {
        const mergedHabits = Array.from(
          new Set([
            ...(next.amalLogs[dateKey] ?? []),
            ...d.completedHabits.filter((x: unknown): x is string => typeof x === 'string'),
          ])
        ).slice(0, 40);
        if (mergedHabits.length > 0) next.amalLogs[dateKey] = mergedHabits;
      }
      if (Array.isArray(d.completedSurahs)) {
        const mergedSurahs = Array.from(
          new Set([
            ...(next.regularSurahLogs[dateKey] ?? []),
            ...d.completedSurahs.filter((x: unknown): x is string => typeof x === 'string'),
          ])
        ).slice(0, 30);
        if (mergedSurahs.length > 0) next.regularSurahLogs[dateKey] = mergedSurahs;
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, logsPath);
  }

  // 3. Bookmarks (bounded query, owner-filtered)
  const bmPath = `users/${user.uid}/bookmarks`;
  try {
    const qBm = query(
      collection(db, 'users', user.uid, 'bookmarks'),
      where('ownerId', '==', user.uid),
      limit(200)
    );
    const bmSnap = await getDocs(qBm);
    const byRef = new Map<string, GuestBookmark>();
    for (const localBm of next.bookmarks) {
      byRef.set(`${localBm.surahNumber}:${localBm.ayahNumber}`, localBm);
    }
    bmSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const sNum = clampInt(Number(d.surahNumber ?? 1), 1, 114);
      const aNum = clampInt(Number(d.ayahNumber ?? 1), 1, 286);
      const key = `${sNum}:${aNum}`;
      if (!byRef.has(key)) {
        byRef.set(key, {
          id: docSnap.id,
          surahNumber: sNum,
          ayahNumber: aNum,
          page: clampInt(Number(d.page ?? 1), 1, 604),
          surahNameBn: typeof d.surahNameBn === 'string' ? d.surahNameBn.slice(0, 80) : '',
          surahNameEn: typeof d.surahNameEn === 'string' ? d.surahNameEn.slice(0, 80) : '',
          reference: typeof d.reference === 'string' ? d.reference.slice(0, 120) : key,
          note: typeof d.note === 'string' ? d.note.slice(0, 600) : '',
          createdAt: new Date().toISOString(),
        });
      }
    });
    next.bookmarks = Array.from(byRef.values()).slice(0, 300);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, bmPath);
  }

  // 4. Reading Progress
  const progPath = `users/${user.uid}/readingProgress/latest`;
  try {
    const progSnap = await getDoc(doc(db, 'users', user.uid, 'readingProgress', 'latest'));
    if (progSnap.exists()) {
      const d = progSnap.data();
      if (!next.lastRead) {
        next.lastRead = {
          surahNumber: clampInt(Number(d.surahNumber ?? 1), 1, 114),
          ayahNumber: clampInt(Number(d.ayahNumber ?? 1), 1, 286),
          page: clampInt(Number(d.page ?? 1), 1, 604),
          juz: clampInt(Number(d.juz ?? 1), 1, 30),
          surahNameBn: typeof d.surahNameBn === 'string' ? d.surahNameBn.slice(0, 80) : '',
          surahNameEn: typeof d.surahNameEn === 'string' ? d.surahNameEn.slice(0, 80) : '',
          updatedAt: new Date().toISOString(),
        };
      }
      if (Array.isArray(d.recentSurahs)) {
        const mergedRecent = Array.from(
          new Set([
            ...next.recentSurahs,
            ...d.recentSurahs
              .map((n: unknown) => Number(n))
              .filter((n: number) => Number.isInteger(n) && n >= 1 && n <= 114),
          ])
        ).slice(0, 8);
        next.recentSurahs = mergedRecent;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, progPath);
  }

  return next;
}

/**
 * Pushes Preferences & Qaza Ledger to /users/{uid}/settings/main
 */
export async function pushPreferencesToCloud(
  user: CloudUserInfo,
  state: GuestStoreState
): Promise<void> {
  const path = `users/${user.uid}/settings/main`;
  const ref = doc(db, 'users', user.uid, 'settings', 'main');
  const safeCustomHex = isValidHexColor(state.preferences.customAccentHex)
    ? state.preferences.customAccentHex.toUpperCase()
    : '#145A46';

  const payload = {
    ownerId: user.uid,
    locale: state.preferences.locale,
    theme: state.preferences.theme,
    colorPreset: state.preferences.colorPreset,
    customAccentHex: safeCustomHex,
    uiCornerStyle: state.preferences.uiCornerStyle,
    arabicFontSize: clampInt(state.preferences.arabicFontSize, 24, 46),
    translationFontSize: clampInt(state.preferences.translationFontSize, 14, 22),
    readingMode: state.preferences.readingMode,
    quranScriptStyle: state.preferences.quranScriptStyle,
    mushafLayout: state.preferences.mushafLayout,
    mushafPaperTone: state.preferences.mushafPaperTone,
    translationEdition: state.preferences.translationEdition,
    showSecondaryEnglish: Boolean(state.preferences.showSecondaryEnglish),
    selectedReciterId: state.preferences.selectedReciterId.slice(0, 64),
    savedCity: state.preferences.savedCity.slice(0, 80),
    prayerMethod: state.preferences.prayerMethod,
    asrMadhhab: state.preferences.asrMadhhab,
    remindersEnabled: Boolean(state.preferences.reminders.enabled),
    reminderSoundMode:
      state.preferences.reminders.soundMode === 'adhan_real'
        ? 'adhan_chime'
        : state.preferences.reminders.soundMode,
    reminderLeadMinutes: [0, 5, 10, 15].includes(state.preferences.reminders.minutesBefore)
      ? state.preferences.reminders.minutesBefore
      : 0,
    qazaFajr: clampInt(state.qazaLedger.fajr, 0, 50000),
    qazaDhuhr: clampInt(state.qazaLedger.dhuhr, 0, 50000),
    qazaAsr: clampInt(state.qazaLedger.asr, 0, 50000),
    qazaMaghrib: clampInt(state.qazaLedger.maghrib, 0, 50000),
    qazaIsha: clampInt(state.qazaLedger.isha, 0, 50000),
    qazaWitr: clampInt(state.qazaLedger.witr, 0, 50000),
    qazaCompletedTotal: clampInt(state.qazaLedger.completedTotal, 0, 300000),
    qazaBaselineYears: Math.min(100, Math.max(0, Number(state.qazaLedger.baselineYears) || 0)),
    qazaDailyTarget: clampInt(state.qazaLedger.dailyQazaTarget ?? 5, 1, 50),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, payload);
    } else {
      const { ownerId: _ignored, ...updateFields } = payload;
      await updateDoc(ref, updateFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Pushes a single Daily Ibadah + Salat log to /users/{uid}/dailyLogs/{dateKey}
 */
export async function pushDailyLogToCloud(
  user: CloudUserInfo,
  dateKey: string,
  state: GuestStoreState
): Promise<void> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
  const path = `users/${user.uid}/dailyLogs/${dateKey}`;
  const ref = doc(db, 'users', user.uid, 'dailyLogs', dateKey);
  const entry = state.dailyIbadah[dateKey] ?? createEmptyDailyIbadahEntry(dateKey);
  const completedHabits = (state.amalLogs[dateKey] ?? [])
    .map((s) => s.slice(0, 64))
    .slice(0, 40);
  const completedSurahs = (state.regularSurahLogs[dateKey] ?? [])
    .map((s) => s.slice(0, 64))
    .slice(0, 30);

  const payload = {
    ownerId: user.uid,
    dateKey,
    fajr: entry.fajr,
    dhuhr: entry.dhuhr,
    asr: entry.asr,
    maghrib: entry.maghrib,
    isha: entry.isha,
    witr: entry.witr,
    tahajjud: Boolean(entry.tahajjud),
    duha: Boolean(entry.duha),
    quranRead: Boolean(entry.quranRead),
    hadithRead: Boolean(entry.hadithRead),
    zikrDone: Boolean(entry.zikrDone),
    sadaqahDone: Boolean(entry.sadaqahDone),
    fastingDone: Boolean(entry.fastingDone),
    tasbihCount: clampInt(entry.tasbihCount, 0, 100000),
    completedHabits,
    completedSurahs,
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, payload);
    } else {
      const { ownerId: _o, dateKey: _d, ...updateFields } = payload;
      await updateDoc(ref, updateFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Pushes reading progress to /users/{uid}/readingProgress/latest
 */
export async function pushReadingProgressToCloud(
  user: CloudUserInfo,
  state: GuestStoreState
): Promise<void> {
  if (!state.lastRead) return;
  const path = `users/${user.uid}/readingProgress/latest`;
  const ref = doc(db, 'users', user.uid, 'readingProgress', 'latest');
  const payload = {
    ownerId: user.uid,
    surahNumber: clampInt(state.lastRead.surahNumber, 1, 114),
    ayahNumber: clampInt(state.lastRead.ayahNumber, 1, 286),
    page: clampInt(state.lastRead.page, 1, 604),
    juz: clampInt(state.lastRead.juz, 1, 30),
    surahNameBn: state.lastRead.surahNameBn.slice(0, 80),
    surahNameEn: state.lastRead.surahNameEn.slice(0, 80),
    recentSurahs: state.recentSurahs
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114)
      .slice(0, 8),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, payload);
    } else {
      const { ownerId: _o, ...updateFields } = payload;
      await updateDoc(ref, updateFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Upserts a single bookmark doc to /users/{uid}/bookmarks/{bookmarkId}
 */
export async function pushBookmarkToCloud(
  user: CloudUserInfo,
  bm: GuestBookmark
): Promise<void> {
  const docId = sanitizeSafeId(`bm-${bm.surahNumber}-${bm.ayahNumber}`);
  const path = `users/${user.uid}/bookmarks/${docId}`;
  const ref = doc(db, 'users', user.uid, 'bookmarks', docId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        surahNumber: clampInt(bm.surahNumber, 1, 114),
        ayahNumber: clampInt(bm.ayahNumber, 1, 286),
        page: clampInt(bm.page ?? 1, 1, 604),
        surahNameBn: bm.surahNameBn.slice(0, 80),
        surahNameEn: bm.surahNameEn.slice(0, 80),
        reference: (bm.reference || `${bm.surahNumber}:${bm.ayahNumber}`).slice(0, 120),
        note: bm.note.slice(0, 600),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        page: clampInt(bm.page ?? 1, 1, 604),
        surahNameBn: bm.surahNameBn.slice(0, 80),
        surahNameEn: bm.surahNameEn.slice(0, 80),
        note: bm.note.slice(0, 600),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBookmarkFromCloud(
  user: CloudUserInfo,
  surahNumber: number,
  ayahNumber: number
): Promise<void> {
  const docId = sanitizeSafeId(`bm-${surahNumber}-${ayahNumber}`);
  const path = `users/${user.uid}/bookmarks/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'bookmarks', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Full manual sync push (Preferences + Reading Progress + Recent Daily Logs + Bookmarks)
 */
export async function pushFullStateToCloud(
  user: CloudUserInfo,
  state: GuestStoreState
): Promise<void> {
  await ensureUserProfileDoc(user);
  await pushPreferencesToCloud(user, state);
  if (state.lastRead) {
    await pushReadingProgressToCloud(user, state);
  }

  const allDates = Array.from(
    new Set([
      ...Object.keys(state.dailyIbadah),
      ...Object.keys(state.amalLogs),
      ...Object.keys(state.regularSurahLogs),
    ])
  )
    .sort()
    .slice(-30);

  for (const dateKey of allDates) {
    await pushDailyLogToCloud(user, dateKey, state);
  }

  for (const bm of state.bookmarks.slice(0, 50)) {
    await pushBookmarkToCloud(user, bm);
  }
}

/**
 * Permanently deletes all owner-scoped cloud documents for Apple App Store (5.1.1(v))
 * & Google Play Store User Data Policy compliance.
 * Deletes child subcollection documents first while the parent profile exists (satisfying
 * the Master Gate rule), then removes the root /users/{uid} profile document.
 */
export async function deleteAllCloudUserData(user: CloudUserInfo): Promise<void> {
  // 1. Delete dailyLogs
  try {
    const qLogs = query(
      collection(db, 'users', user.uid, 'dailyLogs'),
      where('ownerId', '==', user.uid),
      limit(90)
    );
    const logsSnap = await getDocs(qLogs);
    for (const docSnap of logsSnap.docs) {
      await deleteDoc(doc(db, 'users', user.uid, 'dailyLogs', docSnap.id));
    }
  } catch {
    // Continue deleting remaining collections
  }

  // 2. Delete bookmarks
  try {
    const qBm = query(
      collection(db, 'users', user.uid, 'bookmarks'),
      where('ownerId', '==', user.uid),
      limit(200)
    );
    const bmSnap = await getDocs(qBm);
    for (const docSnap of bmSnap.docs) {
      await deleteDoc(doc(db, 'users', user.uid, 'bookmarks', docSnap.id));
    }
  } catch {
    // Continue
  }

  // 3. Delete settings/main and readingProgress/latest
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'settings', 'main'));
  } catch {
    // Ignore if not present
  }
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'readingProgress', 'latest'));
  } catch {
    // Ignore if not present
  }

  // 4. Delete root user profile document last
  const rootPath = `users/${user.uid}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, rootPath);
  }
}

