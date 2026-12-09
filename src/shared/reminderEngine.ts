// ============================================================================
// NOOR — Real Adhan, Voice Announcement, Nafl, Sehri & Iftar Alarm Engine
// - 5 Fard Prayers: Per-waqt toggleable Authentic Adhan + Voice Announcement
// - Nafl Prayers (Tahajjud, Ishraq, Chasht/Duha, Awwabin): NO Adhan — uses
//   User's Custom Mobile Ringtone or Gentle Bell + Voice Announcement
// - Sehri 5-Min Countdown Warning, Sehri Ended Voice Alarm & Iftar Voice Alarm
// ============================================================================

import type { DailyPrayerTimes, WaqtKey } from './prayerTimes';
import { getCustomRingtoneObjectUrl } from '../state/customRingtoneStore';

export type ReminderSoundMode = 'adhan_real' | 'adhan_chime' | 'gentle_bell' | 'silent';
export type AdhanMuezzinId = 'makkah' | 'madinah' | 'alafasy';
export type NaflReminderKey = 'tahajjud' | 'ishraq' | 'chasht' | 'awwabin';
export type NaflToneMode = 'custom_ringtone' | 'gentle_bell' | 'voice_only';

export interface ReminderSettings {
  enabled: boolean;
  soundMode: ReminderSoundMode;
  adhanMuezzin: AdhanMuezzinId;
  voiceAnnouncement: boolean;
  browserNotifications: boolean;
  minutesBefore: number; // 0, 5, 10, 15
  prayers: Record<WaqtKey, boolean>;
  prayerAdhan: Record<WaqtKey, boolean>; // Per-waqt Adhan ON/OFF toggle
  naflReminders: Record<NaflReminderKey, boolean>;
  naflToneMode: NaflToneMode;
  tahajjudEnabled: boolean; // Kept in sync with naflReminders.tahajjud for backward compatibility
  tahajjudTime: string; // Optional override HH:MM; empty uses auto district schedule.tahajjud
  sehriWarningEnabled: boolean; // 5-min, 3-min & 1-min countdown before Sehri ends
  sehriEndAlarmEnabled: boolean; // Exact Sehri end voice alarm
  iftarAlarmEnabled: boolean; // Exact Iftar voice alarm
  customRingtoneName: string;
  quranReminderEnabled: boolean;
  quranReminderTime: string; // HH:MM
  morningDuaEnabled: boolean;
  morningDuaTime: string; // HH:MM
  eveningDuaEnabled: boolean;
  eveningDuaTime: string; // HH:MM
}

export type ReminderKind =
  | 'prayer'
  | 'prayer_pre'
  | 'nafl'
  | 'sehri_warning'
  | 'sehri_end'
  | 'iftar'
  | 'quran'
  | 'dua';

export interface TriggeredReminder {
  key: string; // unique per day + event to avoid duplicate firing
  kind: ReminderKind;
  waqt?: WaqtKey;
  naflKey?: NaflReminderKey;
  minutesRemaining?: number;
  useAdhan: boolean; // True ONLY for 5 Fard prayers with prayerAdhan[waqt] enabled
  useCustomRingtone: boolean; // True for Nafl / Sehri / Iftar when user chooses ringtone
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  voiceTextBn: string;
  voiceTextEn: string;
  voiceTextAr: string;
  actionRoute: 'prayer' | 'quran' | 'dua' | 'amal' | 'ramadan';
}

export const ADHAN_MUEZZIN_OPTIONS: ReadonlyArray<{
  id: AdhanMuezzinId;
  nameBn: string;
  nameEn: string;
  descBn: string;
  descEn: string;
}> = [
  {
    id: 'makkah',
    nameBn: 'মক্কা শরীফ (মসজিদুল হারাম)',
    nameEn: 'Makkah (Masjid al-Haram)',
    descBn: 'হারাম শরীফের সুমধুর আযান',
    descEn: 'Authentic Makkah Haram Adhan',
  },
  {
    id: 'madinah',
    nameBn: 'মদিনা শরীফ (মসজিদে নববী)',
    nameEn: 'Madinah (Masjid an-Nabawi)',
    descBn: 'মসজিদে নববীর হৃদয়স্পর্শী আযান',
    descEn: 'Authentic Masjid an-Nabawi Adhan',
  },
  {
    id: 'alafasy',
    nameBn: 'শাইখ মিশারী আল-আফাসী',
    nameEn: 'Sheikh Mishary Alafasy',
    descBn: 'মিশারী রাশিদ আল-আফাসীর আযান',
    descEn: 'Mishary Rashid Alafasy Adhan',
  },
];

export function createDefaultReminderSettings(): ReminderSettings {
  return {
    enabled: true,
    soundMode: 'adhan_real',
    adhanMuezzin: 'makkah',
    voiceAnnouncement: true,
    browserNotifications: false,
    minutesBefore: 0,
    prayers: {
      fajr: true,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
    },
    prayerAdhan: {
      fajr: true,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
    },
    naflReminders: {
      tahajjud: true,
      ishraq: false,
      chasht: false,
      awwabin: false,
    },
    naflToneMode: 'custom_ringtone',
    tahajjudEnabled: true,
    tahajjudTime: '',
    sehriWarningEnabled: true,
    sehriEndAlarmEnabled: true,
    iftarAlarmEnabled: true,
    customRingtoneName: '',
    quranReminderEnabled: false,
    quranReminderTime: '06:30',
    morningDuaEnabled: false,
    morningDuaTime: '06:00',
    eveningDuaEnabled: false,
    eveningDuaTime: '17:30',
  };
}

function sanitizeTimeString(raw: unknown, fallback: string, allowEmpty = false): string {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (allowEmpty && trimmed === '') return '';
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(trimmed)) return trimmed;
  }
  return fallback;
}

export function sanitizeReminderSettings(raw: unknown): ReminderSettings {
  const defaults = createDefaultReminderSettings();
  if (!raw || typeof raw !== 'object') return defaults;
  const r = raw as Record<string, unknown>;
  const p = (r.prayers && typeof r.prayers === 'object'
    ? r.prayers
    : {}) as Record<string, unknown>;
  const pa = (r.prayerAdhan && typeof r.prayerAdhan === 'object'
    ? r.prayerAdhan
    : {}) as Record<string, unknown>;
  const nr = (r.naflReminders && typeof r.naflReminders === 'object'
    ? r.naflReminders
    : {}) as Record<string, unknown>;

  const soundMode: ReminderSoundMode =
    r.soundMode === 'adhan_real' ||
    r.soundMode === 'adhan_chime' ||
    r.soundMode === 'gentle_bell' ||
    r.soundMode === 'silent'
      ? r.soundMode
      : defaults.soundMode;

  const adhanMuezzin: AdhanMuezzinId =
    r.adhanMuezzin === 'madinah' || r.adhanMuezzin === 'alafasy' ? r.adhanMuezzin : 'makkah';

  const naflToneMode: NaflToneMode =
    r.naflToneMode === 'gentle_bell' || r.naflToneMode === 'voice_only'
      ? r.naflToneMode
      : 'custom_ringtone';

  const minsRaw = Number(r.minutesBefore);
  const minutesBefore = [0, 5, 10, 15].includes(minsRaw) ? minsRaw : 0;

  const tahajjudOn =
    nr.tahajjud !== undefined
      ? Boolean(nr.tahajjud)
      : r.tahajjudEnabled !== undefined
      ? Boolean(r.tahajjudEnabled)
      : defaults.naflReminders.tahajjud;

  return {
    enabled: r.enabled === undefined ? defaults.enabled : Boolean(r.enabled),
    soundMode,
    adhanMuezzin,
    voiceAnnouncement:
      r.voiceAnnouncement === undefined ? defaults.voiceAnnouncement : Boolean(r.voiceAnnouncement),
    browserNotifications: Boolean(r.browserNotifications),
    minutesBefore,
    prayers: {
      fajr: p.fajr === undefined ? true : Boolean(p.fajr),
      dhuhr: p.dhuhr === undefined ? true : Boolean(p.dhuhr),
      asr: p.asr === undefined ? true : Boolean(p.asr),
      maghrib: p.maghrib === undefined ? true : Boolean(p.maghrib),
      isha: p.isha === undefined ? true : Boolean(p.isha),
    },
    prayerAdhan: {
      fajr: pa.fajr === undefined ? true : Boolean(pa.fajr),
      dhuhr: pa.dhuhr === undefined ? true : Boolean(pa.dhuhr),
      asr: pa.asr === undefined ? true : Boolean(pa.asr),
      maghrib: pa.maghrib === undefined ? true : Boolean(pa.maghrib),
      isha: pa.isha === undefined ? true : Boolean(pa.isha),
    },
    naflReminders: {
      tahajjud: tahajjudOn,
      ishraq: Boolean(nr.ishraq),
      chasht: Boolean(nr.chasht),
      awwabin: Boolean(nr.awwabin),
    },
    naflToneMode,
    tahajjudEnabled: tahajjudOn,
    tahajjudTime: sanitizeTimeString(r.tahajjudTime, '', true),
    sehriWarningEnabled:
      r.sehriWarningEnabled === undefined ? true : Boolean(r.sehriWarningEnabled),
    sehriEndAlarmEnabled:
      r.sehriEndAlarmEnabled === undefined ? true : Boolean(r.sehriEndAlarmEnabled),
    iftarAlarmEnabled:
      r.iftarAlarmEnabled === undefined ? true : Boolean(r.iftarAlarmEnabled),
    customRingtoneName:
      typeof r.customRingtoneName === 'string' ? r.customRingtoneName.trim().slice(0, 120) : '',
    quranReminderEnabled: Boolean(r.quranReminderEnabled),
    quranReminderTime: sanitizeTimeString(r.quranReminderTime, defaults.quranReminderTime),
    morningDuaEnabled: Boolean(r.morningDuaEnabled),
    morningDuaTime: sanitizeTimeString(r.morningDuaTime, defaults.morningDuaTime),
    eveningDuaEnabled: Boolean(r.eveningDuaEnabled),
    eveningDuaTime: sanitizeTimeString(r.eveningDuaTime, defaults.eveningDuaTime),
  };
}

function parseHhMmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return -1;
  return h * 60 + m;
}

function hoursToMinutes(hoursFloat: number): number {
  if (!Number.isFinite(hoursFloat)) return -1;
  const wrapped = ((hoursFloat % 24) + 24) % 24;
  return Math.round(wrapped * 60) % (24 * 60);
}

const WAQT_NAMES: Record<WaqtKey, { bn: string; en: string; ar: string }> = {
  fajr: { bn: 'ফজর', en: 'Fajr', ar: 'الفجر' },
  dhuhr: { bn: 'যোহর', en: 'Dhuhr', ar: 'الظهر' },
  asr: { bn: 'আসর', en: 'Asr', ar: 'العصر' },
  maghrib: { bn: 'মাগরিব', en: 'Maghrib', ar: 'المغرب' },
  isha: { bn: 'এশা', en: 'Isha', ar: 'العشاء' },
};

const NAFL_NAMES: Record<
  NaflReminderKey,
  { bn: string; en: string; ar: string; tipBn: string; tipEn: string }
> = {
  tahajjud: {
    bn: 'তাহাজ্জুদ',
    en: 'Tahajjud',
    ar: 'التهجد',
    tipBn: 'শেষ রাতে উঠে তাহাজ্জুদ ও মুনাজাতের সেরা সময়।',
    tipEn: 'The blessed final third of the night for Tahajjud and Du‘a.',
  },
  ishraq: {
    bn: 'ইশরাক',
    en: 'Ishraq',
    ar: 'الإشراق',
    tipBn: 'সূর্যোদয়ের ১৫ মিনিট পর ২ বা ৪ রাকাত ইশরাক নামাজের ফজিলত অপার।',
    tipEn: 'Pray 2 or 4 rak‘ats of Ishraq 15 minutes after sunrise.',
  },
  chasht: {
    bn: 'চাশত (সালাতুদ দোহা)',
    en: 'Chasht (Salat ad-Duha)',
    ar: 'الضحى',
    tipBn: 'চাশত বা দোহার নফল নামাজের সময় শুরু হয়েছে।',
    tipEn: 'Time for Salat ad-Duha (Chasht) voluntary prayer.',
  },
  awwabin: {
    bn: 'আওয়াবিন',
    en: 'Awwabin',
    ar: 'الأوابين',
    tipBn: 'মাগরিবের ফরজ ও সুন্নতের পর ৬ রাকাত আওয়াবিন নামাজের সময়।',
    tipEn: 'Time for 6 rak‘ats of Awwabin prayer after Maghrib.',
  },
};

function isMinuteDue(nowMin: number, targetMin: number): boolean {
  if (targetMin < 0) return false;
  // Allow 2-minute window (exact minute or 1 minute catch-up if browser throttled)
  return nowMin === targetMin || nowMin === targetMin + 1;
}

/**
 * Pure function that evaluates which reminders are due right now.
 * Uses strict `alreadyFiredKeys` deduplication so each alert fires once per day.
 */
export function evaluateDueReminders(
  now: Date,
  schedule: DailyPrayerTimes,
  settings: ReminderSettings,
  alreadyFiredKeys: ReadonlySet<string>
): TriggeredReminder[] {
  if (!settings.enabled) return [];

  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const due: TriggeredReminder[] = [];

  // 1. Five Fard Prayers (Exact time with per-waqt Adhan ON/OFF + optional pre-alert)
  const waqts: WaqtKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  for (const w of waqts) {
    if (!settings.prayers[w]) continue;
    const prayerMin = hoursToMinutes(schedule[w]);
    const names = WAQT_NAMES[w];
    const adhanEnabled = Boolean(settings.prayerAdhan[w]);

    // Pre-alert (no Adhan)
    if (settings.minutesBefore > 0) {
      const preMin = prayerMin - settings.minutesBefore;
      const preKey = `${dateKey}:prayer-pre:${w}`;
      if (preMin >= 0 && isMinuteDue(nowMin, preMin) && !alreadyFiredKeys.has(preKey)) {
        due.push({
          key: preKey,
          kind: 'prayer_pre',
          waqt: w,
          minutesRemaining: settings.minutesBefore,
          useAdhan: false,
          useCustomRingtone: false,
          titleBn: `${names.bn} নামাজের ${settings.minutesBefore} মিনিট বাকি`,
          titleEn: `${settings.minutesBefore} mins until ${names.en}`,
          bodyBn: `অজু করে ${names.bn} নামাজের প্রস্তুতি নিন।`,
          bodyEn: `Prepare for ${names.en} prayer with Wudu.`,
          voiceTextBn: `আর মাত্র ${settings.minutesBefore} মিনিট পর ${names.bn} নামাজের সময় হবে। অনুগ্রহ করে অজু করে প্রস্তুতি নিন।`,
          voiceTextEn: `${settings.minutesBefore} minutes remaining until ${names.en} prayer.`,
          voiceTextAr: `بقي ${settings.minutesBefore} دقائق على صلاة ${names.ar}`,
          actionRoute: 'prayer',
        });
      }
    }

    // Exact Prayer Time (Voice + Real Adhan if prayerAdhan[w] is ON)
    const exactKey = `${dateKey}:prayer:${w}`;
    if (isMinuteDue(nowMin, prayerMin) && !alreadyFiredKeys.has(exactKey)) {
      due.push({
        key: exactKey,
        kind: 'prayer',
        waqt: w,
        useAdhan: adhanEnabled,
        useCustomRingtone: false,
        titleBn: `${names.bn} নামাজের সময় হয়েছে`,
        titleEn: `Time for ${names.en} Prayer`,
        bodyBn: adhanEnabled
          ? `আল্লাহু আকবার — এখন ${names.bn} নামাজের ওয়াক্ত শুরু হয়েছে (আযান চালু আছে)।`
          : `এখন ${names.bn} নামাজের ওয়াক্ত শুরু হয়েছে। সময়মতো নামাজ আদায় করুন।`,
        bodyEn: adhanEnabled
          ? `Allahu Akbar — ${names.en} prayer time has entered (Adhan active).`
          : `${names.en} prayer time has entered. Stand for Salah.`,
        voiceTextBn: `${names.bn} নামাজের সময় হয়েছে। অনুগ্রহ করে নামাজের প্রস্তুতি নিন।`,
        voiceTextEn: `It is now time for ${names.en} prayer.`,
        voiceTextAr: `حان الآن وقت صلاة ${names.ar}`,
        actionRoute: 'prayer',
      });
    }
  }

  // 2. Nafl Prayers (Tahajjud, Ishraq, Chasht/Duha, Awwabin) — NO Adhan, Voice + Custom Ringtone/Bell!
  const naflTargetMinutes: Record<NaflReminderKey, number> = {
    tahajjud:
      settings.tahajjudTime && parseHhMmToMinutes(settings.tahajjudTime) >= 0
        ? parseHhMmToMinutes(settings.tahajjudTime)
        : hoursToMinutes(schedule.tahajjud),
    ishraq: hoursToMinutes(schedule.ishraq),
    chasht: hoursToMinutes(schedule.chashtStart),
    awwabin: hoursToMinutes(schedule.awwabinStart),
  };

  const naflKeys: NaflReminderKey[] = ['tahajjud', 'ishraq', 'chasht', 'awwabin'];
  for (const nk of naflKeys) {
    if (!settings.naflReminders[nk]) continue;
    const targetMin = naflTargetMinutes[nk];
    const key = `${dateKey}:nafl:${nk}`;
    if (isMinuteDue(nowMin, targetMin) && !alreadyFiredKeys.has(key)) {
      const meta = NAFL_NAMES[nk];
      due.push({
        key,
        kind: 'nafl',
        naflKey: nk,
        useAdhan: false, // Explicitly NO Adhan for Nafl prayers
        useCustomRingtone: settings.naflToneMode === 'custom_ringtone',
        titleBn: `${meta.bn} নফল নামাজের সময় হয়েছে`,
        titleEn: `Time for ${meta.en} Nafl Prayer`,
        bodyBn: meta.tipBn,
        bodyEn: meta.tipEn,
        voiceTextBn: `এখন ${meta.bn} নফল নামাজের সময় হয়েছে। ${meta.tipBn}`,
        voiceTextEn: `It is now time for ${meta.en} prayer. ${meta.tipEn}`,
        voiceTextAr: `حان وقت صلاة ${meta.ar}`,
        actionRoute: 'prayer',
      });
    }
  }

  // 3. Sehri 5-Minute Countdown Warning (at 5 min, 3 min, and 1 min before Sehri ends)
  const sehriEndMin = hoursToMinutes(schedule.sehriEnd);
  if (settings.sehriWarningEnabled && sehriEndMin > 5) {
    const countdownOffsets = [5, 3, 1];
    for (const minsLeft of countdownOffsets) {
      const warnMin = sehriEndMin - minsLeft;
      const key = `${dateKey}:sehri-warn:${minsLeft}`;
      if (nowMin === warnMin && !alreadyFiredKeys.has(key)) {
        const bnNum = minsLeft === 5 ? '৫' : minsLeft === 3 ? '৩' : '১';
        due.push({
          key,
          kind: 'sehri_warning',
          minutesRemaining: minsLeft,
          useAdhan: false,
          useCustomRingtone: settings.naflToneMode === 'custom_ringtone',
          titleBn: `সেহরির আর মাত্র ${bnNum} মিনিট বাকি!`,
          titleEn: `Only ${minsLeft} minute${minsLeft > 1 ? 's' : ''} left for Sehri!`,
          bodyBn: `সতর্কতা: সেহরির শেষ সময় হতে আর মাত্র ${bnNum} মিনিট বাকি আছে। দ্রুত খাওয়া ও পানি পান সম্পন্ন করুন।`,
          bodyEn: `Warning: Only ${minsLeft} minute${minsLeft > 1 ? 's' : ''} remaining until Sehri ends.`,
          voiceTextBn: `সতর্কতা! সেহরির আর মাত্র ${bnNum} মিনিট সময় বাকি আছে। অনুগ্রহ করে দ্রুত সেহরি সম্পন্ন করুন।`,
          voiceTextEn: `Attention! Only ${minsLeft} minute${minsLeft > 1 ? 's' : ''} remaining before Sehri ends.`,
          voiceTextAr: `تنبيه، بقي ${minsLeft} دقائق على انتهاء وقت السحور`,
          actionRoute: 'ramadan',
        });
      }
    }
  }

  // 4. Sehri Ended Voice Alarm
  if (settings.sehriEndAlarmEnabled && sehriEndMin >= 0) {
    const key = `${dateKey}:sehri-end`;
    if (isMinuteDue(nowMin, sehriEndMin) && !alreadyFiredKeys.has(key)) {
      due.push({
        key,
        kind: 'sehri_end',
        useAdhan: false,
        useCustomRingtone: settings.naflToneMode === 'custom_ringtone',
        titleBn: 'সেহরির সময় শেষ হয়ে গিয়েছে',
        titleEn: 'Sehri Time Has Ended',
        bodyBn: 'এখন পানাহার বন্ধ করুন, রোজার নিয়ত করুন এবং ফজরের নামাজের প্রস্তুতি নিন।',
        bodyEn: 'Stop eating and drinking now, make your intention for fasting, and prepare for Fajr.',
        voiceTextBn: 'সেহরির সময় শেষ হয়ে গিয়েছে। এখন পানাহার বন্ধ করুন এবং ফজরের নামাজের প্রস্তুতি নিন।',
        voiceTextEn: 'Sehri time has now ended. Please stop eating and drinking and prepare for Fajr prayer.',
        voiceTextAr: 'انتهى وقت السحور الآن، أمسكوا عن الطعام والشراب',
        actionRoute: 'ramadan',
      });
    }
  }

  // 5. Iftar Voice Alarm
  const iftarMin = hoursToMinutes(schedule.iftar);
  if (settings.iftarAlarmEnabled && iftarMin >= 0) {
    const key = `${dateKey}:iftar`;
    if (isMinuteDue(nowMin, iftarMin) && !alreadyFiredKeys.has(key)) {
      due.push({
        key,
        kind: 'iftar',
        useAdhan: false,
        useCustomRingtone: settings.naflToneMode === 'custom_ringtone',
        titleBn: 'আলহামদুলিল্লাহ! ইফতারের সময় হয়েছে',
        titleEn: 'Alhamdulillah! It Is Time for Iftar',
        bodyBn: 'বিসমিল্লাহ বলে ইফতার শুরু করুন এবং ইফতারের দোয়া পড়ুন।',
        bodyEn: 'Say Bismillah, break your fast, and recite the Dua for Iftar.',
        voiceTextBn: 'আলহামদুলিল্লাহ! ইফতারের সময় হয়েছে। বিসমিল্লাহ বলে ইফতার করুন এবং দোয়া পড়ুন।',
        voiceTextEn: 'Alhamdulillah! It is now time for Iftar. Say Bismillah and break your fast.',
        voiceTextAr: 'الحمد لله، حان الآن وقت الإفطار',
        actionRoute: 'ramadan',
      });
    }
  }

  // 6. Daily Quran Recitation Reminder
  if (settings.quranReminderEnabled) {
    const qMin = parseHhMmToMinutes(settings.quranReminderTime);
    const key = `${dateKey}:quran`;
    if (isMinuteDue(nowMin, qMin) && !alreadyFiredKeys.has(key)) {
      due.push({
        key,
        kind: 'quran',
        useAdhan: false,
        useCustomRingtone: false,
        titleBn: 'দৈনিক কোরআন তিলাওয়াতের সময়',
        titleEn: 'Daily Quran Recitation Reminder',
        bodyBn: 'অন্তত কয়েকটি আয়াত অর্থসহ তিলাওয়াত করুন।',
        bodyEn: 'Take a peaceful moment to recite a few verses of the Holy Quran.',
        voiceTextBn: 'আপনার দৈনিক কোরআন তিলাওয়াতের সময় হয়েছে।',
        voiceTextEn: 'It is time for your daily Quran recitation.',
        voiceTextAr: 'حان وقت تلاوة القرآن اليومية',
        actionRoute: 'quran',
      });
    }
  }

  // 7. Morning & Evening Dua Reminders
  if (settings.morningDuaEnabled) {
    const mMin = parseHhMmToMinutes(settings.morningDuaTime);
    const key = `${dateKey}:dua:morning`;
    if (isMinuteDue(nowMin, mMin) && !alreadyFiredKeys.has(key)) {
      due.push({
        key,
        kind: 'dua',
        useAdhan: false,
        useCustomRingtone: false,
        titleBn: 'সকালের মাসনুন দোয়া ও যিকির',
        titleEn: 'Morning Adhkar & Duas',
        bodyBn: 'দিনটি বরকতময় করতে সকালের মাসনুন দোয়া ও আয়াতুল কুরসি পড়ুন।',
        bodyEn: 'Begin your morning with authentic Adhkar and protection Duas.',
        voiceTextBn: 'সকালের মাসনুন দোয়া ও যিকির পাঠ করার সময় হয়েছে।',
        voiceTextEn: 'Time for your morning Adhkar and Duas.',
        voiceTextAr: 'حان وقت أذكار الصباح',
        actionRoute: 'dua',
      });
    }
  }

  if (settings.eveningDuaEnabled) {
    const eMin = parseHhMmToMinutes(settings.eveningDuaTime);
    const key = `${dateKey}:dua:evening`;
    if (isMinuteDue(nowMin, eMin) && !alreadyFiredKeys.has(key)) {
      due.push({
        key,
        kind: 'dua',
        useAdhan: false,
        useCustomRingtone: false,
        titleBn: 'সন্ধ্যার মাসনুন দোয়া ও যিকির',
        titleEn: 'Evening Adhkar & Duas',
        bodyBn: 'আল্লাহর হেফাজতের জন্য সন্ধ্যার মাসনুন দোয়া ও যিকির পড়ুন।',
        bodyEn: 'Recite your evening Adhkar for peace and protection.',
        voiceTextBn: 'সন্ধ্যার মাসনুন দোয়া ও যিকির পাঠ করার সময় হয়েছে।',
        voiceTextEn: 'Time for your evening Adhkar and Duas.',
        voiceTextAr: 'حان وقت أذكار المساء',
        actionRoute: 'dua',
      });
    }
  }

  return due;
}

// ============================================================================
// Live Audio & Speech Controller (Real Adhan MP3 + Custom Ringtone + Voice)
// ============================================================================

let activeAudioElement: HTMLAudioElement | null = null;
let activeAudioContext: AudioContext | null = null;
let activeSequenceId = 0;

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!activeAudioContext || activeAudioContext.state === 'closed') {
    activeAudioContext = new Ctx();
  }
  if (activeAudioContext.state === 'suspended') {
    void activeAudioContext.resume().catch(() => {});
  }
  return activeAudioContext;
}

/**
 * Call from any button click/tap to unlock browser audio autoplay & preload voices.
 */
export function unlockReminderAudio(): void {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getSharedAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  } catch {
    // ignore
  }
}

/**
 * Immediately stops any currently playing Adhan MP3, custom ringtone, chime, or voice announcement.
 */
export function stopAllReminderAudio(): void {
  activeSequenceId += 1;
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.src = '';
    } catch {
      // ignore
    }
    activeAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Plays synthesized Hijaz Adhan melody or Gentle Bell chime via Web Audio API (100% offline fallback).
 */
export function playReminderSound(mode: ReminderSoundMode): void {
  if (mode === 'silent' || typeof window === 'undefined') return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Hijaz-inspired harmonic motif for Adhan fallback, or 3-note chime for gentle bell
    const notes =
      mode === 'adhan_chime' || mode === 'adhan_real'
        ? [
            { freq: 392.0, start: 0, dur: 0.42 },
            { freq: 440.0, start: 0.46, dur: 0.48 },
            { freq: 523.25, start: 1.0, dur: 0.65 },
            { freq: 493.88, start: 1.72, dur: 0.42 },
            { freq: 440.0, start: 2.2, dur: 0.55 },
            { freq: 392.0, start: 2.82, dur: 0.85 },
          ]
        : [
            { freq: 523.25, start: 0, dur: 0.28 },
            { freq: 659.25, start: 0.3, dur: 0.35 },
            { freq: 783.99, start: 0.68, dur: 0.55 },
          ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = mode === 'gentle_bell' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      gain.gain.setValueAtTime(0.0001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(0.18, now + n.start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.04);
    }
  } catch {
    // Audio playback blocked or unavailable
  }
}

function pickBestSpeechVoice(langPrefix: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;
  const exact = voices.find((v) => v.lang.toLowerCase() === langPrefix.toLowerCase());
  if (exact) return exact;
  const prefix = langPrefix.split('-')[0].toLowerCase();
  return voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ?? null;
}

/**
 * Speaks the voice announcement and resolves when speech completes (or after a safety timeout).
 */
export function speakReminderAnnouncement(
  reminder: TriggeredReminder,
  locale: string
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    try {
      const text =
        locale === 'ar'
          ? reminder.voiceTextAr
          : locale === 'bn'
          ? reminder.voiceTextBn
          : reminder.voiceTextEn;
      const lang = locale === 'ar' ? 'ar-SA' : locale === 'bn' ? 'bn-BD' : 'en-US';

      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = 0.94;
      utter.pitch = 1.0;

      const voice = pickBestSpeechVoice(lang);
      if (voice) {
        utter.voice = voice;
      }

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve();
      };

      const timeoutId = window.setTimeout(finish, 6500);
      utter.onend = () => {
        window.clearTimeout(timeoutId);
        finish();
      };
      utter.onerror = () => {
        window.clearTimeout(timeoutId);
        finish();
      };

      window.speechSynthesis.speak(utter);
    } catch {
      resolve();
    }
  });
}

async function playAudioUrl(url: string, seqId: number, maxDurationMs?: number): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  return new Promise((resolve) => {
    if (seqId !== activeSequenceId) {
      resolve(false);
      return;
    }
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.volume = 1.0;
    activeAudioElement = audio;

    let stopTimer: number | null = null;
    if (maxDurationMs && maxDurationMs > 0) {
      stopTimer = window.setTimeout(() => {
        if (activeAudioElement === audio) {
          try {
            audio.pause();
            audio.currentTime = 0;
          } catch {
            // ignore
          }
          activeAudioElement = null;
        }
      }, maxDurationMs);
    }

    audio.onended = () => {
      if (stopTimer !== null) window.clearTimeout(stopTimer);
      if (activeAudioElement === audio) activeAudioElement = null;
      resolve(true);
    };
    audio.onerror = () => {
      if (stopTimer !== null) window.clearTimeout(stopTimer);
      if (activeAudioElement === audio) activeAudioElement = null;
      resolve(false);
    };

    const p = audio.play();
    if (p) {
      p.then(() => resolve(true)).catch(() => {
        if (stopTimer !== null) window.clearTimeout(stopTimer);
        if (activeAudioElement === audio) activeAudioElement = null;
        resolve(false);
      });
    } else {
      resolve(true);
    }
  });
}

/**
 * Preview a real Adhan audio stream directly from the settings panel.
 */
export async function previewAdhanMuezzin(muezzin: AdhanMuezzinId): Promise<boolean> {
  stopAllReminderAudio();
  const seqId = activeSequenceId;
  const ok = await playAudioUrl(`/api/audio/adhan/${muezzin}`, seqId);
  if (!ok && seqId === activeSequenceId) {
    playReminderSound('adhan_chime');
  }
  return ok;
}

/**
 * Preview the user's uploaded custom mobile ringtone from IndexedDB.
 */
export async function previewCustomRingtone(): Promise<boolean> {
  stopAllReminderAudio();
  const seqId = activeSequenceId;
  const objUrl = await getCustomRingtoneObjectUrl();
  if (!objUrl) {
    playReminderSound('gentle_bell');
    return false;
  }
  const ok = await playAudioUrl(objUrl, seqId, 18000);
  if (!ok && seqId === activeSequenceId) {
    playReminderSound('gentle_bell');
  }
  return ok;
}

/**
 * Master orchestrator for firing any reminder cleanly:
 * - 5 Fard Prayers (useAdhan = true): Voice announcement -> Real Adhan MP3 (or melody fallback)
 * - Nafl / Sehri / Iftar (useAdhan = false): Custom Mobile Ringtone (or gentle bell) + Voice announcement
 */
export async function playReminderAlert(
  reminder: TriggeredReminder,
  settings: ReminderSettings,
  locale: string
): Promise<void> {
  stopAllReminderAudio();
  const seqId = activeSequenceId;

  if (settings.browserNotifications) {
    showBrowserReminderNotification(reminder, locale);
  }

  // Case A: 5 Fard Prayer with Adhan enabled
  if (reminder.useAdhan && settings.soundMode !== 'silent') {
    if (settings.voiceAnnouncement) {
      await speakReminderAnnouncement(reminder, locale);
    }
    if (seqId !== activeSequenceId) return;

    if (settings.soundMode === 'adhan_real') {
      const played = await playAudioUrl(`/api/audio/adhan/${settings.adhanMuezzin}`, seqId);
      if (!played && seqId === activeSequenceId) {
        playReminderSound('adhan_chime');
      }
    } else {
      playReminderSound(settings.soundMode);
    }
    return;
  }

  // Case B: Nafl Prayer, Sehri 5-Min Warning, Sehri End, Iftar, or Fard Prayer with Adhan turned OFF
  if (settings.soundMode !== 'silent') {
    if (reminder.useCustomRingtone) {
      const objUrl = await getCustomRingtoneObjectUrl();
      if (objUrl && seqId === activeSequenceId) {
        // Play custom ringtone for up to 10s alongside/before voice announcement
        const played = await playAudioUrl(objUrl, seqId, 10000);
        if (!played && seqId === activeSequenceId) {
          playReminderSound('gentle_bell');
        }
      } else if (settings.naflToneMode !== 'voice_only') {
        playReminderSound('gentle_bell');
      }
    } else if (reminder.kind !== 'nafl' || settings.naflToneMode !== 'voice_only') {
      playReminderSound('gentle_bell');
    }
  }

  if (settings.voiceAnnouncement && seqId === activeSequenceId) {
    // Brief 600ms delay so chime/ringtone intro is audible before voice speaks
    await new Promise((r) => window.setTimeout(r, 600));
    if (seqId === activeSequenceId) {
      await speakReminderAnnouncement(reminder, locale);
    }
  }
}

export type TestReminderPreset = 'fard_adhan' | 'nafl' | 'sehri_5min' | 'sehri_end' | 'iftar';

export function createTestReminder(
  preset: TestReminderPreset,
  settings: ReminderSettings
): TriggeredReminder {
  const ts = Date.now();
  switch (preset) {
    case 'nafl':
      return {
        key: `test-nafl-${ts}`,
        kind: 'nafl',
        naflKey: 'tahajjud',
        useAdhan: false,
        useCustomRingtone: settings.naflToneMode === 'custom_ringtone',
        titleBn: 'নফল নামাজ টেস্ট — তাহাজ্জুদ নামাজের সময় হয়েছে',
        titleEn: 'Nafl Prayer Test — Time for Tahajjud',
        bodyBn: 'নফল নামাজে আযান বাজবে না — আপনার কাস্টম রিংটোন বা সফট ঘণ্টি ও ভয়েস অ্যানাউন্সমেন্ট বাজছে।',
        bodyEn: 'No Adhan for Nafl — playing your custom ringtone/chime with voice announcement.',
        voiceTextBn: 'এখন তাহাজ্জুদ নফল নামাজের সময় হয়েছে। শেষ রাতে উঠে তাহাজ্জুদ ও মুনাজাত করুন।',
        voiceTextEn: 'It is now time for Tahajjud voluntary prayer.',
        voiceTextAr: 'حان وقت صلاة التهجد',
        actionRoute: 'prayer',
      };
    case 'sehri_5min':
      return {
        key: `test-sehri-5min-${ts}`,
        kind: 'sehri_warning',
        minutesRemaining: 5,
        useAdhan: false,
        useCustomRingtone: settings.naflToneMode === 'custom_ringtone',
        titleBn: 'সেহরির আর মাত্র ৫ মিনিট বাকি!',
        titleEn: 'Only 5 Minutes Left for Sehri!',
        bodyBn: 'সতর্কতা: সেহরির শেষ সময় হতে আর মাত্র ৫ মিনিট বাকি আছে। দ্রুত সেহরি সম্পন্ন করুন।',
        bodyEn: 'Warning: Only 5 minutes remaining before Sehri ends.',
        voiceTextBn: 'সতর্কতা! সেহরির আর মাত্র ৫ মিনিট সময় বাকি আছে। অনুগ্রহ করে দ্রুত সেহরি সম্পন্ন করুন।',
        voiceTextEn: 'Attention! Only 5 minutes remaining before Sehri ends.',
        voiceTextAr: 'تنبيه، بقي خمس دقائق على انتهاء وقت السحور',
        actionRoute: 'ramadan',
      };
    case 'sehri_end':
      return {
        key: `test-sehri-end-${ts}`,
        kind: 'sehri_end',
        useAdhan: false,
        useCustomRingtone: settings.naflToneMode === 'custom_ringtone',
        titleBn: 'সেহরির সময় শেষ হয়ে গিয়েছে',
        titleEn: 'Sehri Time Has Ended',
        bodyBn: 'এখন পানাহার বন্ধ করুন এবং ফজরের নামাজের প্রস্তুতি নিন।',
        bodyEn: 'Stop eating and drinking now and prepare for Fajr prayer.',
        voiceTextBn: 'সেহরির সময় শেষ হয়ে গিয়েছে। এখন পানাহার বন্ধ করুন এবং ফজরের নামাজের প্রস্তুতি নিন।',
        voiceTextEn: 'Sehri time has ended. Please stop eating and drinking and prepare for Fajr.',
        voiceTextAr: 'انتهى وقت السحور الآن',
        actionRoute: 'ramadan',
      };
    case 'iftar':
      return {
        key: `test-iftar-${ts}`,
        kind: 'iftar',
        useAdhan: false,
        useCustomRingtone: settings.naflToneMode === 'custom_ringtone',
        titleBn: 'আলহামদুলিল্লাহ! ইফতারের সময় হয়েছে',
        titleEn: 'Alhamdulillah! Time for Iftar',
        bodyBn: 'বিসমিল্লাহ বলে ইফতার করুন এবং ইফতারের দোয়া পড়ুন।',
        bodyEn: 'Say Bismillah and break your fast.',
        voiceTextBn: 'আলহামদুলিল্লাহ! ইফতারের সময় হয়েছে। বিসমিল্লাহ বলে ইফতার করুন এবং দোয়া পড়ুন।',
        voiceTextEn: 'Alhamdulillah! It is now time for Iftar. Say Bismillah and break your fast.',
        voiceTextAr: 'الحمد لله، حان الآن وقت الإفطار',
        actionRoute: 'ramadan',
      };
    case 'fard_adhan':
    default:
      return {
        key: `test-fard-${ts}`,
        kind: 'prayer',
        waqt: 'maghrib',
        useAdhan: true,
        useCustomRingtone: false,
        titleBn: 'আযান ও নামাজ টেস্ট — মাগরিবের নামাজের সময় হয়েছে',
        titleEn: 'Adhan & Prayer Test — Time for Maghrib',
        bodyBn: 'প্রথমে ভয়েস ঘোষণা এবং এরপর বাস্তব আযান বাজছে। নিচের "আযান বন্ধ করুন" বাটনে চাপলেই থেমে যাবে।',
        bodyEn: 'Voice announcement followed by authentic Adhan audio. Tap Stop anytime.',
        voiceTextBn: 'মাগরিবের নামাজের সময় হয়েছে। অনুগ্রহ করে নামাজের প্রস্তুতি নিন।',
        voiceTextEn: 'It is now time for Maghrib prayer.',
        voiceTextAr: 'حان الآن وقت صلاة المغرب',
        actionRoute: 'prayer',
      };
  }
}

export function showBrowserReminderNotification(
  reminder: TriggeredReminder,
  locale: string
): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    const title = locale === 'bn' ? reminder.titleBn : reminder.titleEn;
    const body = locale === 'bn' ? reminder.bodyBn : reminder.bodyEn;
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag: reminder.key,
    });
  } catch {
    // Ignore if blocked by iframe/browser policy
  }
}

export async function requestReminderNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}
