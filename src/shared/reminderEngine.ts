import type { DailyPrayerSchedule, WaqtKey } from './prayerTimes';
import type { Locale } from './validation';

export type ReminderSoundMode = 'adhan_chime' | 'gentle_bell' | 'silent';

export interface ReminderSettings {
  enabled: boolean;
  soundMode: ReminderSoundMode;
  voiceAnnouncement: boolean;
  browserNotifications: boolean;
  leadMinutes: 0 | 5 | 10 | 15;
  prayers: Record<WaqtKey, boolean>;
  quranReminderEnabled: boolean;
  quranReminderTime: string; // HH:MM (24h)
  morningDuaEnabled: boolean;
  morningDuaTime: string; // HH:MM
  eveningDuaEnabled: boolean;
  eveningDuaTime: string; // HH:MM
  tahajjudReminderEnabled: boolean;
  tahajjudReminderTime: string; // HH:MM
}

export interface TriggeredReminder {
  key: string; // Unique per-day key to avoid duplicate alerts
  kind: 'prayer' | 'quran' | 'morning_dua' | 'evening_dua' | 'tahajjud';
  waqt?: WaqtKey;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  voiceTextBn: string;
  voiceTextEn: string;
  voiceTextAr: string;
  actionRoute: 'prayer' | 'quran' | 'dua' | 'amal';
}

export function createDefaultReminderSettings(): ReminderSettings {
  return {
    enabled: false,
    soundMode: 'adhan_chime',
    voiceAnnouncement: true,
    browserNotifications: false,
    leadMinutes: 0,
    prayers: {
      fajr: true,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
    },
    quranReminderEnabled: true,
    quranReminderTime: '06:30',
    morningDuaEnabled: true,
    morningDuaTime: '06:00',
    eveningDuaEnabled: true,
    eveningDuaTime: '17:30',
    tahajjudReminderEnabled: false,
    tahajjudReminderTime: '04:00',
  };
}

export function isValidTimeHHMM(val: unknown): val is string {
  return typeof val === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(val);
}

export function sanitizeReminderSettings(input: unknown): ReminderSettings {
  const def = createDefaultReminderSettings();
  if (!input || typeof input !== 'object') return def;
  const r = input as Record<string, unknown>;
  const prayersRaw = (r.prayers && typeof r.prayers === 'object'
    ? r.prayers
    : {}) as Record<string, unknown>;
  const leadRaw = Number(r.leadMinutes);
  const leadMinutes: 0 | 5 | 10 | 15 =
    leadRaw === 5 || leadRaw === 10 || leadRaw === 15 ? leadRaw : 0;

  return {
    enabled: Boolean(r.enabled),
    soundMode:
      r.soundMode === 'gentle_bell' || r.soundMode === 'silent' ? r.soundMode : 'adhan_chime',
    voiceAnnouncement:
      r.voiceAnnouncement === undefined ? def.voiceAnnouncement : Boolean(r.voiceAnnouncement),
    browserNotifications: Boolean(r.browserNotifications),
    leadMinutes,
    prayers: {
      fajr: prayersRaw.fajr === undefined ? true : Boolean(prayersRaw.fajr),
      dhuhr: prayersRaw.dhuhr === undefined ? true : Boolean(prayersRaw.dhuhr),
      asr: prayersRaw.asr === undefined ? true : Boolean(prayersRaw.asr),
      maghrib: prayersRaw.maghrib === undefined ? true : Boolean(prayersRaw.maghrib),
      isha: prayersRaw.isha === undefined ? true : Boolean(prayersRaw.isha),
    },
    quranReminderEnabled:
      r.quranReminderEnabled === undefined
        ? def.quranReminderEnabled
        : Boolean(r.quranReminderEnabled),
    quranReminderTime: isValidTimeHHMM(r.quranReminderTime)
      ? r.quranReminderTime
      : def.quranReminderTime,
    morningDuaEnabled:
      r.morningDuaEnabled === undefined ? def.morningDuaEnabled : Boolean(r.morningDuaEnabled),
    morningDuaTime: isValidTimeHHMM(r.morningDuaTime) ? r.morningDuaTime : def.morningDuaTime,
    eveningDuaEnabled:
      r.eveningDuaEnabled === undefined ? def.eveningDuaEnabled : Boolean(r.eveningDuaEnabled),
    eveningDuaTime: isValidTimeHHMM(r.eveningDuaTime) ? r.eveningDuaTime : def.eveningDuaTime,
    tahajjudReminderEnabled: Boolean(r.tahajjudReminderEnabled),
    tahajjudReminderTime: isValidTimeHHMM(r.tahajjudReminderTime)
      ? r.tahajjudReminderTime
      : def.tahajjudReminderTime,
  };
}

function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

const PRAYER_REMINDER_LABELS: Record<
  WaqtKey,
  { bn: string; en: string; ar: string }
> = {
  fajr: { bn: 'ফজর', en: 'Fajr', ar: 'الفجر' },
  dhuhr: { bn: 'যোহর', en: 'Dhuhr', ar: 'الظهر' },
  asr: { bn: 'আসর', en: 'Asr', ar: 'العصر' },
  maghrib: { bn: 'মাগরিব', en: 'Maghrib', ar: 'المغرب' },
  isha: { bn: 'এশা', en: 'Isha', ar: 'العشاء' },
};

/**
 * Checks whether any prayer or custom Ibadah reminder is due right now (within a 1-minute window).
 */
export function evaluateDueReminders(
  now: Date,
  schedule: DailyPrayerSchedule,
  settings: ReminderSettings,
  alreadyFiredKeys: ReadonlySet<string>
): TriggeredReminder[] {
  if (!settings.enabled) return [];

  const dateKey = schedule.dateKey;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const due: TriggeredReminder[] = [];

  // 1. Five Daily Prayers
  const prayerEntries: Array<{ key: WaqtKey; hourFloat: number }> = [
    { key: 'fajr', hourFloat: schedule.fajr },
    { key: 'dhuhr', hourFloat: schedule.dhuhr },
    { key: 'asr', hourFloat: schedule.asr },
    { key: 'maghrib', hourFloat: schedule.maghrib },
    { key: 'isha', hourFloat: schedule.isha },
  ];

  for (const item of prayerEntries) {
    if (!settings.prayers[item.key]) continue;
    const prayerMinutes = Math.round(item.hourFloat * 60);
    const triggerMinutes = (prayerMinutes - settings.leadMinutes + 1440) % 1440;
    const fireKey = `${dateKey}:prayer:${item.key}:${settings.leadMinutes}`;

    if (nowMinutes === triggerMinutes && !alreadyFiredKeys.has(fireKey)) {
      const label = PRAYER_REMINDER_LABELS[item.key];
      const isEarly = settings.leadMinutes > 0;
      due.push({
        key: fireKey,
        kind: 'prayer',
        waqt: item.key,
        titleBn: isEarly
          ? `${label.bn} নামাজের ${settings.leadMinutes} মিনিট বাকি`
          : `${label.bn} নামাজের সময় হয়েছে`,
        titleEn: isEarly
          ? `${label.en} Prayer in ${settings.leadMinutes} Minutes`
          : `It is Time for ${label.en} Prayer`,
        bodyBn: isEarly
          ? `অজু করে ${label.bn} নামাজের প্রস্তুতি নিন।`
          : `আল্লাহু আকবার — এখন ${label.bn} নামাজের ওয়াক্ত শুরু হয়েছে।`,
        bodyEn: isEarly
          ? `Prepare for Wudu and ${label.en} prayer.`
          : `Allahu Akbar — The time for ${label.en} prayer has entered.`,
        voiceTextBn: isEarly
          ? `${label.bn} নামাজের ${settings.leadMinutes} মিনিট বাকি আছে।`
          : `আল্লাহু আকবার। ${label.bn} নামাজের সময় হয়েছে।`,
        voiceTextEn: isEarly
          ? `${label.en} prayer begins in ${settings.leadMinutes} minutes.`
          : `Allahu Akbar. It is time for ${label.en} prayer.`,
        voiceTextAr: `الله أكبر، حان الآن وقت صلاة ${label.ar}`,
        actionRoute: 'prayer',
      });
    }
  }

  // 2. Custom Quran & Dua Reminders
  const customChecks: Array<{
    enabled: boolean;
    time: string;
    id: 'quran' | 'morning_dua' | 'evening_dua' | 'tahajjud';
    titleBn: string;
    titleEn: string;
    bodyBn: string;
    bodyEn: string;
    voiceBn: string;
    voiceEn: string;
    voiceAr: string;
    route: TriggeredReminder['actionRoute'];
  }> = [
    {
      enabled: settings.quranReminderEnabled,
      time: settings.quranReminderTime,
      id: 'quran',
      titleBn: 'কোরআন তিলাওয়াতের সময় হয়েছে',
      titleEn: 'Time for Quran Recitation',
      bodyBn: 'অন্তত কয়েকটি আয়াত অর্থসহ তিলাওয়াত করে আজকের স্ট্রিক ধরে রাখুন।',
      bodyEn: 'Recite a few verses with reflection to keep your daily Quran streak.',
      voiceBn: 'পবিত্র কোরআন তিলাওয়াতের সময় হয়েছে।',
      voiceEn: 'It is time for your daily Quran recitation.',
      voiceAr: 'حان وقت تلاوة القرآن الكريم',
      route: 'quran',
    },
    {
      enabled: settings.morningDuaEnabled,
      time: settings.morningDuaTime,
      id: 'morning_dua',
      titleBn: 'সকালের মাসনুন দোয়া ও যিকির',
      titleEn: 'Morning Adhkar & Duas',
      bodyBn: 'আয়াতুল কুরসি ও সকালের সুরক্ষার দোয়াগুলো পাঠ করুন।',
      bodyEn: 'Recite Ayatul Kursi and your morning remembrance for barakah and protection.',
      voiceBn: 'সকালের দোয়া ও যিকিরের সময় হয়েছে।',
      voiceEn: 'It is time for morning adhkar and duas.',
      voiceAr: 'حان وقت أذكار الصباح',
      route: 'dua',
    },
    {
      enabled: settings.eveningDuaEnabled,
      time: settings.eveningDuaTime,
      id: 'evening_dua',
      titleBn: 'সন্ধ্যার মাসনুন দোয়া ও যিকির',
      titleEn: 'Evening Adhkar & Duas',
      bodyBn: 'সন্ধ্যার আযকার, ৩ কুল ও ইস্তিগফার পাঠ করুন।',
      bodyEn: 'Take a peaceful moment for evening adhkar and Istighfar.',
      voiceBn: 'সন্ধ্যার দোয়া ও যিকিরের সময় হয়েছে।',
      voiceEn: 'It is time for evening adhkar and duas.',
      voiceAr: 'حان وقت أذكار المساء',
      route: 'dua',
    },
    {
      enabled: settings.tahajjudReminderEnabled,
      time: settings.tahajjudReminderTime,
      id: 'tahajjud',
      titleBn: 'তাহাজ্জুদ ও শেষ রাতের দোয়ার সময়',
      titleEn: 'Tahajjud & Pre-Dawn Prayer',
      bodyBn: 'শেষ রাতের বরকতময় সময়ে ২ রাকাত নফল নামাজ ও দোয়া করুন।',
      bodyEn: 'Stand for two peaceful rakats of Tahajjud and heartfelt Dua.',
      voiceBn: 'তাহাজ্জুদ নামাজের সময় হয়েছে।',
      voiceEn: 'It is time for Tahajjud prayer.',
      voiceAr: 'حان وقت صلاة التهجد',
      route: 'amal',
    },
  ];

  for (const c of customChecks) {
    if (!c.enabled || !isValidTimeHHMM(c.time)) continue;
    const triggerMin = parseTimeToMinutes(c.time);
    const fireKey = `${dateKey}:custom:${c.id}:${c.time}`;
    if (nowMinutes === triggerMin && !alreadyFiredKeys.has(fireKey)) {
      due.push({
        key: fireKey,
        kind: c.id,
        titleBn: c.titleBn,
        titleEn: c.titleEn,
        bodyBn: c.bodyBn,
        bodyEn: c.bodyEn,
        voiceTextBn: c.voiceBn,
        voiceTextEn: c.voiceEn,
        voiceTextAr: c.voiceAr,
        actionRoute: c.route,
      });
    }
  }

  return due;
}

/**
 * Plays a serene, zero-dependency Web Audio Masjid Adhan harmonic chime or gentle bell.
 */
export function playReminderSound(mode: ReminderSoundMode): void {
  if (mode === 'silent' || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Hijaz-inspired serene harmonic notes for Adhan Chime vs gentle single cadence
    const notes =
      mode === 'adhan_chime'
        ? [
            { freq: 293.66, start: 0.0, dur: 0.55 }, // D4
            { freq: 311.13, start: 0.5, dur: 0.45 }, // Eb4
            { freq: 369.99, start: 0.95, dur: 0.65 }, // F#4
            { freq: 392.0, start: 1.55, dur: 0.75 }, // G4
            { freq: 369.99, start: 2.3, dur: 0.55 }, // F#4
            { freq: 293.66, start: 2.85, dur: 1.0 }, // D4 resolve
          ]
        : [
            { freq: 523.25, start: 0.0, dur: 0.45 }, // C5
            { freq: 659.25, start: 0.42, dur: 0.7 }, // E5
          ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.16, now + note.start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.05);
    }

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 4500);
  } catch {
    // Ignore autoplay restriction silently
  }
}

export function speakReminderAnnouncement(reminder: TriggeredReminder, locale: Locale): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      locale === 'ar'
        ? reminder.voiceTextAr
        : locale === 'bn'
        ? reminder.voiceTextBn
        : reminder.voiceTextEn
    );
    utter.lang = locale === 'ar' ? 'ar-SA' : locale === 'bn' ? 'bn-BD' : 'en-US';
    utter.rate = 0.94;
    window.speechSynthesis.speak(utter);
  } catch {
    // Speech synthesis unavailable
  }
}

export function showBrowserReminderNotification(
  reminder: TriggeredReminder,
  locale: Locale
): void {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return;
  }
  try {
    new Notification(locale === 'bn' ? reminder.titleBn : reminder.titleEn, {
      body: locale === 'bn' ? reminder.bodyBn : reminder.bodyEn,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: reminder.key,
    });
  } catch {
    // Ignore notification restrictions in iframe/sandbox
  }
}
