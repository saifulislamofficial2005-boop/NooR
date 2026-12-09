import React from 'react';
import { BellRing, ArrowRight, VolumeX, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { stopAllReminderAudio } from '../../shared/reminderEngine';

export function ActiveReminderBanner() {
  const { locale, activeReminder, dismissActiveReminder, navigate, openQuranTab } = useApp();

  if (!activeReminder) return null;

  const title = locale === 'bn' ? activeReminder.titleBn : activeReminder.titleEn;
  const body = locale === 'bn' ? activeReminder.bodyBn : activeReminder.bodyEn;

  const handleOpen = () => {
    stopAllReminderAudio();
    if (activeReminder.actionRoute === 'prayer') {
      navigate({ tab: 'more', sub: 'prayer' });
    } else if (activeReminder.actionRoute === 'ramadan') {
      navigate({ tab: 'more', sub: 'ramadan' });
    } else if (activeReminder.actionRoute === 'quran') {
      openQuranTab('surahs');
    } else if (activeReminder.actionRoute === 'dua') {
      navigate({ tab: 'more', sub: 'dua' });
    } else {
      navigate({ tab: 'amal' });
    }
    dismissActiveReminder();
  };

  return (
    <div
      role="alert"
      className="sticky top-[54px] z-30 border-b border-[var(--accent-gold)]/40 bg-gradient-to-r from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] text-white shadow-md"
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#F2D99B]">
            <BellRing className="h-5 w-5 animate-pulse" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-bold leading-snug text-white">{title}</div>
            <p className="mt-0.5 text-xs leading-relaxed text-white/85">{body}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={dismissActiveReminder}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-3 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
          >
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {activeReminder.useAdhan
                ? locale === 'bn'
                  ? 'আযান বন্ধ করুন'
                  : 'Stop Adhan'
                : locale === 'bn'
                ? 'সাউন্ড থামান'
                : 'Silence'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpen}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-white px-3 text-xs font-semibold text-[#0B3D32] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <span>{locale === 'bn' ? 'দেখুন' : 'Open'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={dismissActiveReminder}
            aria-label={locale === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
