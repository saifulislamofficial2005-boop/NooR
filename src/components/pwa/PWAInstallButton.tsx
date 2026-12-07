import React, { useState } from 'react';
import { CheckCircle2, Download, Share2, Smartphone, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Button, NoorLogo } from '../ui/Primitives';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card' | 'compact';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { locale, pushToast } = useApp();
  const { isInstallable, isInstalled, isIOS, isEmbedded, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-4 py-3 text-sm text-[var(--text-main)]">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>
            {locale === 'bn'
              ? 'নূর অ্যাপ ইতিমধ্যেই আপনার ডিভাইসে ইনস্টল করা আছে।'
              : 'NOOR is already installed as an app on this device.'}
          </span>
        </div>
      );
    }
    return null;
  }

  const handleTrigger = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        pushToast(
          locale === 'bn'
            ? 'আলহামদুলিল্লাহ! নূর অ্যাপ আপনার ফোনে ইনস্টল হয়েছে।'
            : 'NOOR app installed on your device.',
          'success'
        );
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'header' && (
        <button
          type="button"
          onClick={() => void handleTrigger()}
          aria-label={locale === 'bn' ? 'অ্যাপ ইনস্টল করুন' : 'Install App'}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--brand-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-primary)] hover:text-white whitespace-nowrap cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === 'bn' ? 'ইনস্টল' : 'Install'}</span>
        </button>
      )}

      {variant === 'compact' && (
        <button
          type="button"
          onClick={() => void handleTrigger()}
          aria-label={locale === 'bn' ? 'ফোনে অ্যাপ ইনস্টল করুন' : 'Install NOOR App'}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] transition-colors cursor-pointer"
        >
          <Download className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      )}

      {variant === 'card' && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--brand-primary)]/25 bg-gradient-to-r from-[var(--brand-soft)] to-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            <NoorLogo size={44} />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[var(--text-main)]">
                {locale === 'bn' ? 'মোবাইলে নূর অ্যাপ ইনস্টল করুন' : 'Install NOOR on Your Phone'}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? 'হোম স্ক্রিনে সরাসরি আইকন যোগ করুন — ব্রাউজার ছাড়াই দ্রুত ও অফলাইনে ব্যবহার করুন।'
                  : 'Add directly to your home screen for full-screen native launch & offline access.'}
              </p>
            </div>
          </div>
          <Button size="sm" onClick={() => void handleTrigger()} className="shrink-0">
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'bn' ? 'অ্যাপ ইনস্টল করুন' : 'Install App'}</span>
          </Button>
        </div>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-floating)]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <NoorLogo size={44} />
                <div>
                  <h2
                    id="pwa-install-guide-title"
                    className="text-base font-bold text-[var(--text-main)]"
                  >
                    {locale === 'bn' ? 'মোবাইলে NOOR ইনস্টল করুন' : 'Install NOOR App'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {locale === 'bn'
                      ? 'Android ও iPhone—দুই ফোনেই সম্পূর্ণ ফ্রি'
                      : 'Works on Android, iPhone & Desktop'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={locale === 'bn' ? 'বন্ধ করুন' : 'Close'}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {isEmbedded && (
                <div className="rounded-2xl border border-[var(--accent-gold)]/35 bg-[var(--accent-gold-soft)] p-3.5 text-xs text-[var(--text-main)]">
                  {locale === 'bn'
                    ? 'প্রিভিউ ফ্রেমের ভেতর থেকে সরাসরি ইনস্টল পপ-আপ আসে না। ফোনে ইনস্টল করতে অ্যাপের লিংকটি সরাসরি ফোনের Chrome বা Safari ব্রাউজারে ওপেন করুন।'
                    : 'Direct install prompts require opening the app link directly in your phone browser (Chrome or Safari), outside an embedded preview frame.'}
                </div>
              )}

              {isIOS ? (
                <ol className="list-decimal space-y-2 pl-5 text-xs sm:text-sm">
                  <li>
                    {locale === 'bn' ? (
                      <>
                        নিচের Safari বারে <strong className="text-[var(--text-main)]">Share</strong>{' '}
                        <Share2 className="inline h-3.5 w-3.5 text-[var(--brand-primary)]" /> বাটনে ট্যাপ করুন।
                      </>
                    ) : (
                      <>
                        Tap the <strong className="text-[var(--text-main)]">Share</strong> button in
                        Safari.
                      </>
                    )}
                  </li>
                  <li>
                    {locale === 'bn' ? (
                      <>
                        নিচে স্ক্রল করে{' '}
                        <strong className="text-[var(--text-main)]">Add to Home Screen</strong> নির্বাচন করুন।
                      </>
                    ) : (
                      <>
                        Scroll down and tap{' '}
                        <strong className="text-[var(--text-main)]">Add to Home Screen</strong>.
                      </>
                    )}
                  </li>
                  <li>
                    {locale === 'bn' ? (
                      <>
                        উপরে ডানদিকে <strong className="text-[var(--text-main)]">Add</strong> চাপুন—NOOR অ্যাপ ফোনে যুক্ত হয়ে যাবে।
                      </>
                    ) : (
                      <>
                        Tap <strong className="text-[var(--text-main)]">Add</strong> to place NOOR on your home screen.
                      </>
                    )}
                  </li>
                </ol>
              ) : (
                <ol className="list-decimal space-y-2 pl-5 text-xs sm:text-sm">
                  <li>
                    {locale === 'bn' ? (
                      <>
                        অ্যান্ড্রয়েড ফোনের <strong className="text-[var(--text-main)]">Chrome</strong> ব্রাউজারে অ্যাপের লিংকটি খুলুন।
                      </>
                    ) : (
                      <>
                        Open the app URL directly in <strong className="text-[var(--text-main)]">Chrome</strong> on your Android phone.
                      </>
                    )}
                  </li>
                  <li>
                    {locale === 'bn' ? (
                      <>
                        উপরে ডানদিকের <strong className="text-[var(--text-main)]">⋮ (তিন ডট)</strong> মেনুতে ট্যাপ করে{' '}
                        <strong className="text-[var(--text-main)]">Install app</strong> বা{' '}
                        <strong className="text-[var(--text-main)]">Add to Home screen</strong> নির্বাচন করুন।
                      </>
                    ) : (
                      <>
                        Tap the <strong className="text-[var(--text-main)]">⋮ Menu</strong> in the top-right corner and select{' '}
                        <strong className="text-[var(--text-main)]">Install app</strong>.
                      </>
                    )}
                  </li>
                  <li>
                    {locale === 'bn' ? (
                      <>
                        <strong className="text-[var(--text-main)]">Install</strong> চাপলেই ফোনের অ্যাপ ড্রয়ারে NOOR লোগোসহ ইনস্টল হয়ে যাবে।
                      </>
                    ) : (
                      <>
                        Confirm <strong className="text-[var(--text-main)]">Install</strong> to add NOOR to your app drawer with full offline support.
                      </>
                    )}
                  </li>
                </ol>
              )}

              <div className="flex items-center gap-2 rounded-xl bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-muted)]">
                <Smartphone className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                <span>
                  {locale === 'bn'
                    ? 'ইনস্টল করার পর ব্রাউজার বার ছাড়াই সাধারণ মোবাইল অ্যাপের মতো চলবে।'
                    : 'Runs full-screen like a native app with offline Quran & Prayer Times.'}
                </span>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setShowGuide(false)}>
                {locale === 'bn' ? 'বুঝেছি' : 'Got It'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
