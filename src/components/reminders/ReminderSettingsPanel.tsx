import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  BookOpen,
  LocateFixed,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { WaqtKey } from '../../shared/prayerTimes';
import type { ReminderSoundMode } from '../../shared/reminderEngine';
import { Button, SurfaceCard } from '../ui/Primitives';

const WAQT_OPTIONS: Array<{ key: WaqtKey; bn: string; en: string }> = [
  { key: 'fajr', bn: 'ফজর', en: 'Fajr' },
  { key: 'dhuhr', bn: 'যোহর', en: 'Dhuhr' },
  { key: 'asr', bn: 'আসর', en: 'Asr' },
  { key: 'maghrib', bn: 'মাগরিব', en: 'Maghrib' },
  { key: 'isha', bn: 'এশা', en: 'Isha' },
];

export function ReminderSettingsPanel() {
  const {
    locale,
    state,
    activeCoords,
    updateReminders,
    detectCurrentLocation,
    triggerTestReminder,
    pushToast,
  } = useApp();

  const isBn = locale === 'bn';
  const rem = state.preferences.reminders;
  const [locating, setLocating] = useState(false);

  const handleConnectGps = async () => {
    setLocating(true);
    try {
      await detectCurrentLocation();
    } finally {
      setLocating(false);
    }
  };

  const handleToggleBrowserNotifications = async () => {
    if (rem.browserNotifications) {
      updateReminders({ browserNotifications: false });
      return;
    }
    if (typeof window === 'undefined' || !('Notification' in window)) {
      pushToast(
        isBn
          ? 'এই ব্রাউজারে পুশ নোটিফিকেশন সমর্থিত নয়; তবে অ্যাপের ভেতরে আযান ও ভয়েস অ্যালার্ট কাজ করবে।'
          : 'Browser push notifications are not supported here, but in-app Adhan and voice alerts will still play.',
        'info'
      );
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        updateReminders({ browserNotifications: true, enabled: true });
        pushToast(
          isBn
            ? 'ব্রাউজার নোটিফিকেশন চালু হয়েছে।'
            : 'Browser notifications enabled.',
          'success'
        );
      } else {
        pushToast(
          isBn
            ? 'নোটিফিকেশন অনুমতি দেওয়া হয়নি। অ্যাপের ভেতরে অ্যালার্ট চালু থাকবে।'
            : 'Notification permission declined. In-app alerts remain active.',
          'info'
        );
      }
    } catch {
      pushToast(
        isBn
          ? 'নোটিফিকেশন চালু করা যায়নি।'
          : 'Could not enable browser notifications.',
        'error'
      );
    }
  };

  return (
    <SurfaceCard className="space-y-5">
      {/* Header + Master Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <BellRing className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {isBn
                ? 'নামাজ, আযান, কোরআন ও দোয়ার স্মার্ট রিমাইন্ডার'
                : 'Smart Prayer, Adhan, Quran & Dua Reminders'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {isBn
                ? 'আপনার বর্তমান অবস্থান ও লোকাল সময় অনুযায়ী ৫ ওয়াক্ত নামাজের সময় হলে আযান/ভয়েস বার্তা এবং আপনার পছন্দের সময়ে কোরআন ও দোয়ার রিমাইন্ডার পান।'
                : 'Receive local prayer time alerts with Adhan chime & voice announcements, plus your own custom daily schedule for Quran and Duas.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={rem.enabled}
          onClick={() => updateReminders({ enabled: !rem.enabled })}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors cursor-pointer ${
            rem.enabled
              ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
              : 'border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:border-[var(--brand-primary)]'
          }`}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          <span>
            {rem.enabled
              ? isBn
                ? 'রিমাইন্ডার চালু আছে'
                : 'Reminders Active'
              : isBn
              ? 'রিমাইন্ডার চালু করুন'
              : 'Enable Reminders'}
          </span>
        </button>
      </div>

      {/* Connected Local Time / GPS Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs">
        <div className="space-y-0.5">
          <div className="font-semibold text-[var(--text-main)]">
            {isBn ? 'সংযুক্ত স্থান ও লোকাল টাইম:' : 'Synced Local Place & Timezone:'}{' '}
            <span className="text-[var(--brand-primary)]">
              {isBn ? activeCoords.labelBn : activeCoords.labelEn}
            </span>
          </div>
          <div className="tabular-nums text-[var(--text-muted)]">
            UTC{activeCoords.utcOffsetHours >= 0 ? `+${activeCoords.utcOffsetHours}` : activeCoords.utcOffsetHours} ·{' '}
            {isBn
              ? 'অবস্থান পরিবর্তন করলে নামাজের রিমাইন্ডার স্বয়ংক্রিয়ভাবে আপডেট হয়'
              : 'Prayer alerts automatically adjust whenever your location updates'}
          </div>
        </div>
        <Button variant="secondary" size="sm" disabled={locating} onClick={() => void handleConnectGps()}>
          <LocateFixed className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>
            {locating
              ? isBn
                ? 'খোঁজা হচ্ছে…'
                : 'Connecting…'
              : isBn
              ? 'অটো GPS কানেক্ট করুন'
              : 'Auto-Connect GPS'}
          </span>
        </Button>
      </div>

      {/* 5-Waqt Prayer Toggles + Lead Time */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-[var(--text-main)]">
            {isBn ? 'কোন ওয়াক্তগুলোর রিমাইন্ডার চান?' : 'Which Prayer Alerts to Notify'}
          </span>
          <div className="flex items-center gap-1.5">
            <label htmlFor="reminder-lead-select" className="text-xs text-[var(--text-muted)]">
              {isBn ? 'অ্যালার্ট সময়:' : 'Alert timing:'}
            </label>
            <select
              id="reminder-lead-select"
              value={rem.leadMinutes}
              onChange={(e) =>
                updateReminders({ leadMinutes: Number(e.target.value) as 0 | 5 | 10 | 15 })
              }
              className="min-h-[36px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-main)]"
            >
              <option value={0}>{isBn ? 'ঠিক ওয়াক্তের সময়' : 'Exact prayer time'}</option>
              <option value={5}>{isBn ? '৫ মিনিট আগে' : '5 minutes before'}</option>
              <option value={10}>{isBn ? '১০ মিনিট আগে' : '10 minutes before'}</option>
              <option value={15}>{isBn ? '১৫ মিনিট আগে' : '15 minutes before'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {WAQT_OPTIONS.map((w) => {
            const active = rem.prayers[w.key];
            return (
              <button
                key={w.key}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateReminders({
                    enabled: true,
                    prayers: { ...rem.prayers, [w.key]: !active },
                  })
                }
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                }`}
              >
                {isBn ? w.bn : w.en} {active ? '✓' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sound Mode, Voice Announcement & Push Notification */}
      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <span className="block text-sm font-medium text-[var(--text-main)]">
          {isBn ? 'আযান সুর ও ঘোষণা সেটিংস' : 'Adhan Tone & Announcement Mode'}
        </span>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              {
                id: 'adhan_chime',
                bn: 'মসজিদ আযান সুর (Chime)',
                en: 'Masjid Adhan Melody',
                icon: Volume2,
              },
              {
                id: 'gentle_bell',
                bn: 'মৃদু ঘণ্টি (Gentle)',
                en: 'Gentle Bell',
                icon: Bell,
              },
              {
                id: 'silent',
                bn: 'নিঃশব্দ ব্যানার',
                en: 'Silent Visual Only',
                icon: VolumeX,
              },
            ] as Array<{
              id: ReminderSoundMode;
              bn: string;
              en: string;
              icon: React.ComponentType<{ className?: string }>;
            }>
          ).map((opt) => {
            const Icon = opt.icon;
            const active = rem.soundMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateReminders({ soundMode: opt.id })}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:border-[var(--brand-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isBn ? opt.bn : opt.en}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={rem.voiceAnnouncement}
              onChange={(e) => updateReminders({ voiceAnnouncement: e.target.checked })}
              className="h-4 w-4 accent-[var(--brand-primary)]"
            />
            <span>
              {isBn
                ? 'কণ্ঠস্বরে ওয়াক্ত ঘোষণা ("যোহরের নামাজের সময় হয়েছে")'
                : 'Spoken voice alert ("It is time for Dhuhr prayer")'}
            </span>
          </label>

          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={rem.browserNotifications}
              onChange={() => void handleToggleBrowserNotifications()}
              className="h-4 w-4 accent-[var(--brand-primary)]"
            />
            <span>
              {isBn ? 'মোবাইল/ব্রাউজার নোটিফিকেশন' : 'Device / Browser Notifications'}
            </span>
          </label>
        </div>
      </div>

      {/* Custom Quran, Morning Dua, Evening Dua & Tahajjud Times */}
      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <span className="block text-sm font-medium text-[var(--text-main)]">
          {isBn
            ? 'কোরআন তিলাওয়াত, দোয়া ও তাহাজ্জুদের নিজস্ব সময়'
            : 'Custom Daily Quran, Dua & Tahajjud Schedule'}
        </span>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              key: 'quran',
              icon: BookOpen,
              titleBn: 'কোরআন তিলাওয়াত',
              titleEn: 'Quran Recitation',
              enabled: rem.quranReminderEnabled,
              time: rem.quranReminderTime,
              onToggle: () =>
                updateReminders({ enabled: true, quranReminderEnabled: !rem.quranReminderEnabled }),
              onTime: (v: string) => updateReminders({ quranReminderTime: v }),
            },
            {
              key: 'morning_dua',
              icon: Sun,
              titleBn: 'সকালের দোয়া ও যিকির',
              titleEn: 'Morning Duas & Adhkar',
              enabled: rem.morningDuaEnabled,
              time: rem.morningDuaTime,
              onToggle: () =>
                updateReminders({ enabled: true, morningDuaEnabled: !rem.morningDuaEnabled }),
              onTime: (v: string) => updateReminders({ morningDuaTime: v }),
            },
            {
              key: 'evening_dua',
              icon: Moon,
              titleBn: 'সন্ধ্যার দোয়া ও যিকির',
              titleEn: 'Evening Duas & Adhkar',
              enabled: rem.eveningDuaEnabled,
              time: rem.eveningDuaTime,
              onToggle: () =>
                updateReminders({ enabled: true, eveningDuaEnabled: !rem.eveningDuaEnabled }),
              onTime: (v: string) => updateReminders({ eveningDuaTime: v }),
            },
            {
              key: 'tahajjud',
              icon: Bell,
              titleBn: 'তাহাজ্জুদ ও শেষ রাত',
              titleEn: 'Tahajjud Reminder',
              enabled: rem.tahajjudReminderEnabled,
              time: rem.tahajjudReminderTime,
              onToggle: () =>
                updateReminders({
                  enabled: true,
                  tahajjudReminderEnabled: !rem.tahajjudReminderEnabled,
                }),
              onTime: (v: string) => updateReminders({ tahajjudReminderTime: v }),
            },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.key}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-3"
              >
                <label className="flex min-w-0 items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={row.enabled}
                    onChange={row.onToggle}
                    className="h-4 w-4 shrink-0 accent-[var(--brand-primary)]"
                  />
                  <Icon
                    className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs font-semibold text-[var(--text-main)]">
                    {isBn ? row.titleBn : row.titleEn}
                  </span>
                </label>

                <input
                  type="time"
                  value={row.time}
                  onChange={(e) => row.onTime(e.target.value)}
                  aria-label={`${isBn ? row.titleBn : row.titleEn} time`}
                  className="tabular-nums min-h-[36px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs font-semibold text-[var(--text-main)]"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Test Alert Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
        <p className="text-xs text-[var(--text-muted)]">
          {isBn
            ? 'আযানের সুর, কণ্ঠস্বর ঘোষণা ও ব্যানার এখনই পরীক্ষা করে দেখুন।'
            : 'Preview your Adhan melody, voice announcement, and alert banner right now.'}
        </p>
        <Button variant="secondary" size="sm" onClick={triggerTestReminder}>
          <Volume2 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>{isBn ? 'আযান ও অ্যালার্ট টেস্ট করুন' : 'Test Adhan & Alert'}</span>
        </Button>
      </div>
    </SurfaceCard>
  );
}
