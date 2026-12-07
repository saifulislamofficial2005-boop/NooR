import React from 'react';
import { BellRing, ArrowRight, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ActiveReminderBanner() {
  const { activeReminder, dismissActiveReminder, locale, navigate, openQuranTab } = useApp();
  if (!activeReminder) return null;

  const handleAction = () => {
    const route = activeReminder.actionRoute;
    dismissActiveReminder();
    if (route === 'quran') {
      openQuranTab('surahs');
    } else if (route === 'dua') {
      navigate({ tab: 'more', sub: 'dua' });
    } else if (route === 'amal') {
      navigate({ tab: 'amal' });
    } else {
      navigate({ tab: 'more', sub: 'prayer' });
    }
  };

  const actionLabel =
    activeReminder.actionRoute === 'quran'
      ? locale === 'bn'
        ? 'কোরআন খুলুন'
        : 'Open Quran'
      : activeReminder.actionRoute === 'dua'
      ? locale === 'bn'
        ? 'দোয়া পড়ুন'
        : 'Open Duas'
      : activeReminder.actionRoute === 'amal'
      ? locale === 'bn'
        ? 'আমল দেখুন'
        : 'Open Amal'
      : locale === 'bn'
      ? 'নামাজের সময় দেখুন'
      : 'Open Prayer';

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="border-b border-[var(--border-subtle)] bg-[var(--brand-primary)] text-white"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <BellRing className="h-4 w-4 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold leading-snug text-white">
              {locale === 'bn' ? activeReminder.titleBn : activeReminder.titleEn}
            </div>
            <p className="mt-0.5 text-xs text-white/90">
              {locale === 'bn' ? activeReminder.bodyBn : activeReminder.bodyEn}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAction}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-semibold text-[var(--brand-dark)] transition-colors hover:bg-white/90 cursor-pointer"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={dismissActiveReminder}
            aria-label={locale === 'bn' ? 'রিমাইন্ডার বন্ধ করুন' : 'Dismiss reminder'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
