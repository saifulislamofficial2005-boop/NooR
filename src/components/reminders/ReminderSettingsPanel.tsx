import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  Clock,
  LocateFixed,
  Moon,
  Music,
  Play,
  Square,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  computeDailyPrayerTimes,
  formatPrayerHour,
  type WaqtKey,
} from '../../shared/prayerTimes';
import {
  ADHAN_MUEZZIN_OPTIONS,
  previewAdhanMuezzin,
  previewCustomRingtone,
  requestReminderNotificationPermission,
  stopAllReminderAudio,
  unlockReminderAudio,
  type AdhanMuezzinId,
  type NaflReminderKey,
  type NaflToneMode,
  type ReminderSoundMode,
  type TestReminderPreset,
} from '../../shared/reminderEngine';
import {
  deleteCustomRingtone,
  loadCustomRingtone,
  saveCustomRingtone,
} from '../../state/customRingtoneStore';
import { Button, SurfaceCard } from '../ui/Primitives';

interface ReminderSettingsPanelProps {
  compact?: boolean;
}

export function ReminderSettingsPanel({ compact = false }: ReminderSettingsPanelProps) {
  const {
    locale,
    state,
    activeCoords,
    updateReminders,
    detectCurrentLocation,
    triggerTestReminder,
    pushToast,
  } = useApp();
  const r = state.preferences.reminders;

  const [locating, setLocating] = useState(false);
  const [notifStatus, setNotifStatus] = useState<string>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [ringtoneLabel, setRingtoneLabel] = useState<string>(r.customRingtoneName || '');
  const [uploadingRingtone, setUploadingRingtone] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    void loadCustomRingtone().then((rec) => {
      if (!active) return;
      if (rec?.fileName) {
        setRingtoneLabel(rec.fileName);
        if (rec.fileName !== r.customRingtoneName) {
          updateReminders({ customRingtoneName: rec.fileName });
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const todaySchedule = useMemo(
    () =>
      computeDailyPrayerTimes({
        date: new Date(),
        lat: activeCoords.lat,
        lng: activeCoords.lng,
        utcOffsetHours: activeCoords.utcOffsetHours,
        method: state.preferences.prayerMethod,
        madhhab: state.preferences.asrMadhhab,
      }),
    [
      activeCoords.lat,
      activeCoords.lng,
      activeCoords.utcOffsetHours,
      state.preferences.prayerMethod,
      state.preferences.asrMadhhab,
    ]
  );

  const handleEnableBrowserNotif = async () => {
    unlockReminderAudio();
    if (r.browserNotifications) {
      updateReminders({ browserNotifications: false });
      return;
    }
    const perm = await requestReminderNotificationPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      updateReminders({ browserNotifications: true });
      pushToast(
        locale === 'bn'
          ? 'ব্রাউজার নোটিফিকেশন চালু হয়েছে।'
          : 'Browser notifications enabled.',
        'success'
      );
    } else {
      pushToast(
        locale === 'bn'
          ? 'নোটিফিকেশন অনুমতি পাওয়া যায়নি—তবে অ্যাপ খোলা থাকলে ভয়েস ও আযান অ্যালার্ট চলবে।'
          : 'Notification permission not granted — in-app voice & Adhan alerts still work.',
        'info'
      );
    }
  };

  const handleLocate = async () => {
    setLocating(true);
    await detectCurrentLocation();
    setLocating(false);
  };

  const handleRingtoneUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    unlockReminderAudio();
    setUploadingRingtone(true);
    const res = await saveCustomRingtone(file);
    setUploadingRingtone(false);
    if (fileInputRef.current) fileInputRef.current.value = '';

    if (res.ok) {
      setRingtoneLabel(res.record.fileName);
      updateReminders({
        customRingtoneName: res.record.fileName,
        naflToneMode: 'custom_ringtone',
      });
      pushToast(
        locale === 'bn'
          ? `কাস্টম রিংটোন "${res.record.fileName}" সেভ হয়েছে।`
          : `Custom ringtone "${res.record.fileName}" saved.`,
        'success'
      );
    } else {
      pushToast(
        res.error === 'AUDIO_TOO_LARGE'
          ? locale === 'bn'
            ? 'অডিও ফাইল ১৫ MB-এর কম হতে হবে।'
            : 'Audio file must be smaller than 15 MB.'
          : locale === 'bn'
          ? 'অনুগ্রহ করে একটি বৈধ অডিও ফাইল (MP3, WAV, M4A, OGG) নির্বাচন করুন।'
          : 'Please choose a valid audio file (MP3, WAV, M4A, OGG).',
        'error'
      );
    }
  };

  const handleRemoveRingtone = async () => {
    stopAllReminderAudio();
    setPreviewPlaying(false);
    await deleteCustomRingtone();
    setRingtoneLabel('');
    updateReminders({ customRingtoneName: '' });
    pushToast(
      locale === 'bn'
        ? 'কাস্টম রিংটোন মুছে ফেলা হয়েছে।'
        : 'Custom ringtone removed.',
      'info'
    );
  };

  const handlePreviewAdhan = async (id: AdhanMuezzinId) => {
    unlockReminderAudio();
    setPreviewPlaying(true);
    await previewAdhanMuezzin(id);
  };

  const handlePreviewRingtone = async () => {
    unlockReminderAudio();
    setPreviewPlaying(true);
    await previewCustomRingtone();
  };

  const handleStopSound = () => {
    stopAllReminderAudio();
    setPreviewPlaying(false);
  };

  const handleTest = (preset: TestReminderPreset) => {
    unlockReminderAudio();
    setPreviewPlaying(true);
    triggerTestReminder(preset);
  };

  const prayerList: Array<{ key: WaqtKey; bn: string; en: string; time: string }> = [
    { key: 'fajr', bn: 'ফজর', en: 'Fajr', time: formatPrayerHour(todaySchedule.fajr, locale) },
    { key: 'dhuhr', bn: 'যোহর', en: 'Dhuhr', time: formatPrayerHour(todaySchedule.dhuhr, locale) },
    { key: 'asr', bn: 'আসর', en: 'Asr', time: formatPrayerHour(todaySchedule.asr, locale) },
    { key: 'maghrib', bn: 'মাগরিব', en: 'Maghrib', time: formatPrayerHour(todaySchedule.maghrib, locale) },
    { key: 'isha', bn: 'এশা', en: 'Isha', time: formatPrayerHour(todaySchedule.isha, locale) },
  ];

  const naflList: Array<{ key: NaflReminderKey; bn: string; en: string; time: string }> = [
    {
      key: 'tahajjud',
      bn: 'তাহাজ্জুদ',
      en: 'Tahajjud',
      time: r.tahajjudTime || formatPrayerHour(todaySchedule.tahajjud, locale),
    },
    {
      key: 'ishraq',
      bn: 'ইশরাক',
      en: 'Ishraq',
      time: formatPrayerHour(todaySchedule.ishraq, locale),
    },
    {
      key: 'chasht',
      bn: 'চাশত (দোহা)',
      en: 'Chasht (Duha)',
      time: formatPrayerHour(todaySchedule.chashtStart, locale),
    },
    {
      key: 'awwabin',
      bn: 'আওয়াবিন',
      en: 'Awwabin',
      time: formatPrayerHour(todaySchedule.awwabinStart, locale),
    },
  ];

  const soundModes: Array<{ id: ReminderSoundMode; bn: string; en: string }> = [
    { id: 'adhan_real', bn: 'বাস্তব আযান (MP3)', en: 'Authentic Adhan' },
    { id: 'adhan_chime', bn: 'আযান সুর (অফলাইন)', en: 'Adhan Melody' },
    { id: 'gentle_bell', bn: 'সফট ঘণ্টি', en: 'Gentle Bell' },
    { id: 'silent', bn: 'শুধু ভয়েস/নীরব', en: 'Silent / Visual' },
  ];

  const naflTones: Array<{ id: NaflToneMode; bn: string; en: string }> = [
    { id: 'custom_ringtone', bn: 'নিজের মোবাইল রিংটোন', en: 'My Mobile Ringtone' },
    { id: 'gentle_bell', bn: 'সফট ঘণ্টি + ভয়েস', en: 'Gentle Bell + Voice' },
    { id: 'voice_only', bn: 'শুধু ভয়েস ঘোষণা', en: 'Voice Only' },
  ];

  return (
    <SurfaceCard className="space-y-6">
      {/* Header & Master Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            {r.enabled ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
          </span>
          <div>
            <h2 className="text-base font-bold text-[var(--text-main)]">
              {locale === 'bn'
                ? 'আযান, ভয়েস ঘোষণা, নফল ও সেহরি–ইফতার অ্যালার্ম'
                : 'Adhan, Voice Announcements, Nafl & Sehri–Iftar Alarms'}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {locale === 'bn'
                ? '৫ ওয়াক্তে আযান চালু/বন্ধ, নফল নামাজে আযান ছাড়াই নিজের রিংটোন + ভয়েস, এবং সেহরির ৫ মিনিট আগে থেকে ভয়েস সতর্কতা।'
                : 'Toggle real Adhan per Fard prayer, custom ringtone + voice (no Adhan) for Nafl prayers, and Sehri 5-min & Iftar voice alarms.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={r.enabled}
          onClick={() => {
            unlockReminderAudio();
            updateReminders({ enabled: !r.enabled });
          }}
          className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors cursor-pointer ${
            r.enabled
              ? 'bg-[var(--brand-primary)] text-white'
              : 'border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
          }`}
        >
          <span>{r.enabled ? (locale === 'bn' ? 'অ্যালার্ম চালু আছে' : 'Alarms ON') : locale === 'bn' ? 'অ্যালার্ম বন্ধ' : 'Alarms OFF'}</span>
        </button>
      </div>

      {/* Location Sync Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            {locale === 'bn' ? 'সংযুক্ত জেলা / অবস্থান' : 'Synced Location'}
          </div>
          <div className="mt-0.5 text-sm font-semibold text-[var(--text-main)]">
            {locale === 'bn' ? activeCoords.labelBn : activeCoords.labelEn}{' '}
            <span className="text-xs font-normal text-[var(--text-muted)]">
              (UTC{activeCoords.utcOffsetHours >= 0 ? '+' : ''}
              {activeCoords.utcOffsetHours})
            </span>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={handleLocate} disabled={locating}>
          <LocateFixed className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>
            {locating
              ? locale === 'bn'
                ? 'অবস্থান খুঁজছে…'
                : 'Locating…'
              : locale === 'bn'
              ? 'আমার বর্তমান লোকেশন নিন'
              : 'Use My GPS Location'}
          </span>
        </Button>
      </div>

      {r.enabled && (
        <div className="space-y-6">
          {/* SECTION 1: 5 FARD PRAYERS + PER-WAQT ADHAN ON/OFF */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-main)]">
                  {locale === 'bn'
                    ? '১. পাঁচ ওয়াক্ত ফরজ নামাজ ও আলাদা আযান কন্ট্রোল'
                    : '1. Five Daily Fard Prayers & Per-Waqt Adhan Control'}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {locale === 'bn'
                    ? 'প্রতিটি ওয়াক্তে চাইলে আযান চালু রাখতে পারেন অথবা শুধু ভয়েস অ্যালার্ট রাখতে পারেন।'
                    : 'Choose independently whether each prayer plays full Adhan or voice alert only.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateReminders({
                      prayerAdhan: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
                    })
                  }
                  className="min-h-[36px] rounded-lg bg-[var(--brand-soft)] px-3 py-1.5 text-[11px] font-semibold text-[var(--brand-primary)] cursor-pointer"
                >
                  {locale === 'bn' ? 'সব ওয়াক্তে আযান চালু' : 'All Adhan ON'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateReminders({
                      prayerAdhan: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
                    })
                  }
                  className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] cursor-pointer"
                >
                  {locale === 'bn' ? 'সব আযান বন্ধ' : 'All Adhan OFF'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {prayerList.map((p) => {
                const prayerOn = r.prayers[p.key];
                const adhanOn = r.prayerAdhan[p.key];
                return (
                  <div
                    key={p.key}
                    className={`rounded-xl border p-3 transition-colors ${
                      prayerOn
                        ? 'border-[var(--brand-primary)]/40 bg-[var(--bg-surface)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div>
                        <div className="text-sm font-bold text-[var(--text-main)]">
                          {locale === 'bn' ? p.bn : p.en}
                        </div>
                        <div className="text-[11px] font-medium tabular-nums text-[var(--brand-primary)]">
                          {p.time}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          unlockReminderAudio();
                          updateReminders({
                            prayers: { ...r.prayers, [p.key]: !prayerOn },
                          });
                        }}
                        className={`min-h-[36px] rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                          prayerOn
                            ? 'bg-[var(--brand-primary)] text-white'
                            : 'bg-[var(--bg-canvas)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                        }`}
                      >
                        {prayerOn ? (locale === 'bn' ? 'চালু' : 'ON') : locale === 'bn' ? 'বন্ধ' : 'OFF'}
                      </button>
                    </div>

                    {prayerOn && (
                      <button
                        type="button"
                        onClick={() => {
                          unlockReminderAudio();
                          updateReminders({
                            prayerAdhan: { ...r.prayerAdhan, [p.key]: !adhanOn },
                          });
                        }}
                        className={`mt-2.5 flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg border px-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                          adhanOn
                            ? 'border-[var(--brand-primary)]/40 bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                        }`}
                      >
                        {adhanOn ? (
                          <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {adhanOn
                            ? locale === 'bn'
                              ? 'আযান চালু'
                              : 'Adhan ON'
                            : locale === 'bn'
                            ? 'আযান বন্ধ'
                            : 'Adhan OFF'}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Muezzin Selector + Sound Mode */}
            <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-3 lg:grid-cols-2">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? 'মুয়াজ্জিন ও আযানের ধরন বেছে নিন' : 'Choose Authentic Adhan Muezzin'}
                </div>
                <div className="space-y-1.5">
                  {ADHAN_MUEZZIN_OPTIONS.map((m) => {
                    const selected = r.adhanMuezzin === m.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                          selected
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            unlockReminderAudio();
                            updateReminders({ adhanMuezzin: m.id, soundMode: 'adhan_real' });
                          }}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="text-xs font-bold text-[var(--text-main)]">
                            {locale === 'bn' ? m.nameBn : m.nameEn}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            {locale === 'bn' ? m.descBn : m.descEn}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handlePreviewAdhan(m.id)}
                          aria-label={locale === 'bn' ? 'আযান শুনুন' : 'Preview Adhan'}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[var(--brand-primary)] px-2.5 text-[11px] font-semibold text-white hover:opacity-90 cursor-pointer shrink-0"
                        >
                          <Play className="h-3 w-3" aria-hidden="true" />
                          <span>{locale === 'bn' ? 'শুনুন' : 'Play'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="mb-1.5 text-xs font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? 'আযান ও সাউন্ড মোড' : 'Adhan & Alert Sound Mode'}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {soundModes.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          unlockReminderAudio();
                          updateReminders({ soundMode: m.id });
                        }}
                        className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                          r.soundMode === m.id
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {locale === 'bn' ? m.bn : m.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? 'নামাজের কত মিনিট আগে আগাম সতর্কতা?' : 'Early Pre-Alert Before Prayer'}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[0, 5, 10, 15].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => updateReminders({ minutesBefore: mins })}
                        className={`min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer ${
                          r.minutesBefore === mins
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {mins === 0
                          ? locale === 'bn'
                            ? 'ঠিক সময়ে'
                            : 'Exact'
                          : locale === 'bn'
                          ? `${mins} মি.`
                          : `${mins}m`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: NAFL PRAYERS (NO ADHAN — VOICE + CUSTOM MOBILE RINGTONE) */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-main)]">
                  {locale === 'bn'
                    ? '২. নফল নামাজের ভয়েস অ্যালার্ম (আযান ছাড়া)'
                    : '2. Nafl Prayer Voice Reminders (No Adhan)'}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {locale === 'bn'
                    ? 'তাহাজ্জুদ, ইশরাক, চাশত ও আওয়াবিনে আযান বাজবে না — আপনার মোবাইল রিংটোন বা সফট ঘণ্টিসহ নামাজের নাম ভয়েসে বলে দেবে।'
                    : 'No Adhan plays for Nafl prayers — plays your chosen ringtone or gentle chime with spoken prayer announcement.'}
                </p>
              </div>
              <span className="rounded-lg bg-[var(--accent-gold-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-gold)]">
                {locale === 'bn' ? 'আযান ছাড়া' : 'No Adhan'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {naflList.map((nf) => {
                const active = r.naflReminders[nf.key];
                return (
                  <button
                    key={nf.key}
                    type="button"
                    onClick={() => {
                      unlockReminderAudio();
                      const nextVal = !active;
                      updateReminders({
                        naflReminders: { ...r.naflReminders, [nf.key]: nextVal },
                        ...(nf.key === 'tahajjud' ? { tahajjudEnabled: nextVal } : {}),
                      });
                    }}
                    className={`flex min-h-[66px] flex-col justify-between rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/75'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--text-main)]">
                        {locale === 'bn' ? nf.bn : nf.en}
                      </span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                          active
                            ? 'bg-[var(--brand-primary)] text-white'
                            : 'bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                        }`}
                      >
                        {active ? (locale === 'bn' ? 'চালু' : 'ON') : locale === 'bn' ? 'বন্ধ' : 'OFF'}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] font-medium tabular-nums text-[var(--text-secondary)]">
                      <Clock className="h-3 w-3 text-[var(--brand-primary)]" aria-hidden="true" />
                      <span>{nf.time}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Optional Tahajjud custom time + Nafl Tone Mode */}
            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? 'তাহাজ্জুদ নিজস্ব সময় (ঐচ্ছিক)' : 'Custom Tahajjud Time (Optional)'}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {locale === 'bn'
                      ? `খালি রাখলে জেলার সময় (${formatPrayerHour(todaySchedule.tahajjud, locale)}) নেবে`
                      : `Empty = auto district time (${formatPrayerHour(todaySchedule.tahajjud, locale)})`}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    value={r.tahajjudTime}
                    onChange={(e) => updateReminders({ tahajjudTime: e.target.value })}
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1 text-xs font-semibold text-[var(--text-main)]"
                  />
                  {r.tahajjudTime && (
                    <button
                      type="button"
                      onClick={() => updateReminders({ tahajjudTime: '' })}
                      className="text-[11px] font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer"
                    >
                      {locale === 'bn' ? 'অটো' : 'Auto'}
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
                <div className="mb-1.5 text-xs font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? 'নফল ও সেহরি–ইফতারে কোন সাউন্ড বাজবে?' : 'Sound for Nafl & Sehri–Iftar'}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {naflTones.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => {
                        unlockReminderAudio();
                        updateReminders({ naflToneMode: tone.id });
                      }}
                      className={`min-h-[32px] rounded-lg px-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                        r.naflToneMode === tone.id
                          ? 'bg-[var(--brand-primary)] text-white'
                          : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {locale === 'bn' ? tone.bn : tone.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: SEHRI 5-MIN COUNTDOWN, SEHRI END & IFTAR VOICE ALARMS */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-main)]">
                {locale === 'bn'
                  ? '৩. সেহরি ও ইফতার ভয়েস অ্যালার্ম (৫ মিনিট আগাম সতর্কতাসহ)'
                  : '3. Sehri & Iftar Voice Alarms (With 5-Min Countdown)'}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? 'সেহরি শেষ হওয়ার ৫ মিনিট, ৩ মিনিট ও ১ মিনিট আগে ভয়েসে জানিয়ে দেবে; সেহরি শেষ ও ইফতারের সময় হলেও সরাসরি ভয়েস বলে দেবে।'
                  : 'Spoken countdown at 5, 3, and 1 minute before Sehri ends, plus voice announcements when Sehri ends and Iftar begins.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => {
                  unlockReminderAudio();
                  updateReminders({ sehriWarningEnabled: !r.sehriWarningEnabled });
                }}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  r.sehriWarningEnabled
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Moon className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      r.sehriWarningEnabled
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                    }`}
                  >
                    {r.sehriWarningEnabled ? (locale === 'bn' ? 'চালু' : 'ON') : locale === 'bn' ? 'বন্ধ' : 'OFF'}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="text-xs font-bold text-[var(--text-main)]">
                    {locale === 'bn' ? 'সেহরি ৫ মিনিট আগে সতর্কতা' : 'Sehri 5-Min Countdown'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {locale === 'bn'
                      ? '৫, ৩ ও ১ মিনিট বাকি থাকতে ভয়েস সতর্কতা'
                      : 'Voice alerts at 5, 3 & 1 min left'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  unlockReminderAudio();
                  updateReminders({ sehriEndAlarmEnabled: !r.sehriEndAlarmEnabled });
                }}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  r.sehriEndAlarmEnabled
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Clock className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      r.sehriEndAlarmEnabled
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                    }`}
                  >
                    {r.sehriEndAlarmEnabled ? (locale === 'bn' ? 'চালু' : 'ON') : locale === 'bn' ? 'বন্ধ' : 'OFF'}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="text-xs font-bold text-[var(--text-main)]">
                    {locale === 'bn' ? 'সেহরি শেষ ভয়েস অ্যালার্ম' : 'Sehri Ended Alarm'}
                  </div>
                  <div className="mt-0.5 text-[11px] tabular-nums text-[var(--text-secondary)]">
                    {locale === 'bn'
                      ? `আজকের সময়: ${formatPrayerHour(todaySchedule.sehriEnd, locale)}`
                      : `Today: ${formatPrayerHour(todaySchedule.sehriEnd, locale)}`}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  unlockReminderAudio();
                  updateReminders({ iftarAlarmEnabled: !r.iftarAlarmEnabled });
                }}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  r.iftarAlarmEnabled
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Sun className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      r.iftarAlarmEnabled
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                    }`}
                  >
                    {r.iftarAlarmEnabled ? (locale === 'bn' ? 'চালু' : 'ON') : locale === 'bn' ? 'বন্ধ' : 'OFF'}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="text-xs font-bold text-[var(--text-main)]">
                    {locale === 'bn' ? 'ইফতারের সময় ভয়েস অ্যালার্ম' : 'Iftar Time Alarm'}
                  </div>
                  <div className="mt-0.5 text-[11px] tabular-nums text-[var(--text-secondary)]">
                    {locale === 'bn'
                      ? `আজকের সময়: ${formatPrayerHour(todaySchedule.iftar, locale)}`
                      : `Today: ${formatPrayerHour(todaySchedule.iftar, locale)}`}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* SECTION 4: CUSTOM MOBILE RINGTONE UPLOADER */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <Music className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[var(--text-main)]">
                    {locale === 'bn'
                      ? '৪. আপনার মোবাইলের নিজস্ব রিংটোন সেট করুন'
                      : '4. Set Your Own Mobile Ringtone'}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {locale === 'bn'
                      ? 'ফোন থেকে যেকোনো MP3 / WAV / M4A অডিও বেছে নিন — নফল নামাজ, সেহরি ও ইফতার অ্যালার্মে বাজবে।'
                      : 'Pick any MP3 / WAV / M4A audio file from your phone — stored offline for Nafl, Sehri & Iftar alerts.'}
                  </p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleRingtoneUpload}
                className="hidden"
                aria-label={locale === 'bn' ? 'রিংটোন ফাইল নির্বাচন করুন' : 'Choose audio ringtone'}
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingRingtone}
              >
                <Upload className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                <span>
                  {uploadingRingtone
                    ? locale === 'bn'
                      ? 'সেভ হচ্ছে…'
                      : 'Saving…'
                    : ringtoneLabel
                    ? locale === 'bn'
                      ? 'অন্য রিংটোন বদলান'
                      : 'Change Ringtone'
                    : locale === 'bn'
                    ? 'মোবাইল থেকে অডিও বাছুন'
                    : 'Choose Audio File'}
                </span>
              </Button>
            </div>

            {ringtoneLabel ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--bg-surface)] px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[var(--brand-primary)]">
                    {locale === 'bn' ? 'সংরক্ষিত কাস্টম রিংটোন' : 'Saved Custom Ringtone'}
                  </div>
                  <div className="truncate text-xs font-bold text-[var(--text-main)]">
                    {ringtoneLabel}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button variant="secondary" size="sm" onClick={() => void handlePreviewRingtone()}>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === 'bn' ? 'শুনুন' : 'Play'}</span>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => void handleRemoveRingtone()}>
                    <Trash2 className="h-3.5 w-3.5 text-[var(--status-error)]" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-muted)]">
                {locale === 'bn'
                  ? 'এখনো নিজস্ব রিংটোন যোগ করা হয়নি — যোগ না করলে সফট ইসলামিক ঘণ্টি + ভয়েস অ্যালার্ম বাজবে।'
                  : 'No custom ringtone uploaded yet — gentle Islamic chime + voice will play by default.'}
              </div>
            )}
          </div>

          {/* Voice Announcement & Browser Notifications */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-main)] cursor-pointer">
              <input
                type="checkbox"
                checked={r.voiceAnnouncement}
                onChange={(e) => {
                  unlockReminderAudio();
                  updateReminders({ voiceAnnouncement: e.target.checked });
                }}
                className="h-4 w-4 accent-[var(--brand-primary)]"
              />
              <Volume2 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>
                {locale === 'bn'
                  ? 'ভয়েস ঘোষণা চালু (বাংলা/ইংরেজি/আরবি)'
                  : 'Voice Announcements (BN/EN/AR)'}
              </span>
            </label>

            <button
              type="button"
              onClick={handleEnableBrowserNotif}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold cursor-pointer ${
                r.browserNotifications
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span>
                {r.browserNotifications
                  ? locale === 'bn'
                    ? 'ব্রাউজার নোটিফিকেশন চালু'
                    : 'Browser Notifications ON'
                  : notifStatus === 'denied'
                  ? locale === 'bn'
                    ? 'নোটিফিকেশন ব্লক করা'
                    : 'Notifications Blocked'
                  : locale === 'bn'
                  ? 'ব্রাউজার নোটিফিকেশন চালু করুন'
                  : 'Enable Browser Notifications'}
              </span>
            </button>
          </div>

          {/* Optional Quran & Daily Dua Schedule (full mode) */}
          {!compact && (
            <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-3">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-main)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={r.quranReminderEnabled}
                    onChange={(e) => updateReminders({ quranReminderEnabled: e.target.checked })}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  <BookOpen className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'দৈনিক কোরআন' : 'Daily Quran'}</span>
                </label>
                <input
                  type="time"
                  value={r.quranReminderTime}
                  onChange={(e) => updateReminders({ quranReminderTime: e.target.value })}
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-semibold text-[var(--text-main)]"
                />
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-main)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={r.morningDuaEnabled}
                    onChange={(e) => updateReminders({ morningDuaEnabled: e.target.checked })}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  <span>{locale === 'bn' ? 'সকালের দোয়া' : 'Morning Dua'}</span>
                </label>
                <input
                  type="time"
                  value={r.morningDuaTime}
                  onChange={(e) => updateReminders({ morningDuaTime: e.target.value })}
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-semibold text-[var(--text-main)]"
                />
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-main)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={r.eveningDuaEnabled}
                    onChange={(e) => updateReminders({ eveningDuaEnabled: e.target.checked })}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  <span>{locale === 'bn' ? 'সন্ধ্যার দোয়া' : 'Evening Dua'}</span>
                </label>
                <input
                  type="time"
                  value={r.eveningDuaTime}
                  onChange={(e) => updateReminders({ eveningDuaTime: e.target.value })}
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-semibold text-[var(--text-main)]"
                />
              </div>
            </div>
          )}

          {/* SECTION 5: INSTANT LIVE SOUND & VOICE TEST CONTROLS */}
          <div className="space-y-3 rounded-2xl border border-[var(--brand-primary)]/25 bg-[var(--brand-soft)]/35 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--brand-primary)]">
                  {locale === 'bn'
                    ? 'লাইভ সাউন্ড, আযান ও ভয়েস টেস্ট করুন'
                    : 'Live Test Audio, Adhan & Voice Alerts'}
                </h3>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {locale === 'bn'
                    ? 'নিচের যেকোনো বাটনে ট্যাপ করে এখনই সরাসরি শুনে যাচাই করুন।'
                    : 'Tap any scenario below to verify your speaker, voice, Adhan, and custom ringtone immediately.'}
                </p>
              </div>
              {previewPlaying && (
                <Button variant="danger" size="sm" onClick={handleStopSound}>
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'সাউন্ড / আযান বন্ধ করুন' : 'Stop Sound'}</span>
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" size="sm" onClick={() => handleTest('fard_adhan')}>
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'bn' ? '৫ ওয়াক্ত ভয়েস + আযান' : 'Test Fard + Adhan'}</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleTest('nafl')}>
                <Music className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'bn' ? 'নফল (রিংটোন + ভয়েস)' : 'Test Nafl (No Adhan)'}</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleTest('sehri_5min')}>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'bn' ? 'সেহরি ৫ মি. বাকি' : 'Test Sehri 5m'}</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleTest('sehri_end')}>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'bn' ? 'সেহরি শেষ অ্যালার্ম' : 'Test Sehri End'}</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleTest('iftar')}>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'bn' ? 'ইফতার অ্যালার্ম' : 'Test Iftar'}</span>
              </Button>
              {!previewPlaying && (
                <Button variant="ghost" size="sm" onClick={handleStopSound}>
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'থামান' : 'Stop'}</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </SurfaceCard>
  );
}
