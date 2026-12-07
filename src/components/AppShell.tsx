import React from 'react';
import {
  BookOpen,
  CheckSquare,
  Cloud,
  Globe,
  Headphones,
  Home,
  LayoutGrid,
  LogIn,
  Moon,
  Sun,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import { useApp, type PrimaryTab } from '../context/AppContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { UMMAH_LOCALES, getUmmahLocaleMeta } from '../i18n/ummahLocales';
import type { Locale } from '../shared/validation';
import { PersistentMiniPlayer } from './audio/PersistentMiniPlayer';
import { PWAInstallButton } from './pwa/PWAInstallButton';
import { ActiveReminderBanner } from './reminders/ActiveReminderBanner';
import { Button, NoorLogo, ToastRegion } from './ui/Primitives';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const {
    t,
    locale,
    theme,
    route,
    isOnline,
    toasts,
    cloudUser,
    syncStatus,
    signInWithGoogle,
    navigate,
    openQuranTab,
    setLocale,
    toggleTheme,
    dismissToast,
  } = useApp();
  const { track } = useAudioPlayer();

  const navItems: Array<{
    tab: PrimaryTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { tab: 'home', label: t.nav.home, icon: Home },
    { tab: 'quran', label: t.nav.quran, icon: BookOpen },
    { tab: 'audio', label: t.nav.audio, icon: Headphones },
    { tab: 'amal', label: t.nav.amal, icon: CheckSquare },
    { tab: 'more', label: t.nav.more, icon: LayoutGrid },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-canvas)] text-[var(--text-main)]">
      {/* Desktop App Header: Strict 3-Zone Contract (Brand — 5 App Destinations — 1 Primary Action) */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto hidden h-16 max-w-6xl items-center justify-between gap-8 px-6 md:flex">
          <button
            type="button"
            onClick={() => navigate({ tab: 'home' })}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[var(--text-main)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <NoorLogo size={28} />
            <span className="font-display">NOOR</span>
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-7">
            {navItems.map((item) => {
              const active = route.tab === item.tab;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() =>
                    item.tab === 'quran' ? openQuranTab('surahs') : navigate({ tab: item.tab })
                  }
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'text-[var(--brand-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[var(--brand-primary)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <Button size="sm" onClick={() => openQuranTab('regular')}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'bn' ? 'নিয়মিত সূরা' : 'Regular Surahs'}</span>
            </Button>
          </div>
        </div>

        {/* Mobile Compact App Header (52px height) */}
        <div className="flex h-[52px] items-center justify-between gap-3 px-4 md:hidden">
          <button
            type="button"
            onClick={() => navigate({ tab: 'home' })}
            className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold tracking-tight text-[var(--text-main)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <NoorLogo size={24} />
            <span className="font-display">NOOR</span>
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            <PWAInstallButton variant="compact" />
            <button
              type="button"
              onClick={() =>
                cloudUser ? navigate({ tab: 'more', sub: 'settings' }) : void signInWithGoogle()
              }
              aria-label={
                cloudUser
                  ? locale === 'bn'
                    ? 'অ্যাকাউন্ট ও ক্লাউড সিঙ্ক'
                    : 'Account & Cloud Sync'
                  : locale === 'bn'
                  ? 'Google লগইন'
                  : 'Sign in with Google'
              }
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors cursor-pointer ${
                cloudUser
                  ? 'text-[var(--brand-primary)] hover:bg-[var(--brand-soft)]'
                  : 'text-[var(--text-main)] hover:bg-[var(--bg-surface-muted)]'
              }`}
            >
              {cloudUser ? (
                <UserCheck className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <LogIn className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
            <label className="relative inline-flex min-h-[44px] items-center">
              <span className="sr-only">{t.common.language}</span>
              <select
                aria-label={t.common.language}
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-semibold text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none cursor-pointer"
              >
                {UMMAH_LOCALES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.shortLabel}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.common.lightTheme : t.common.darkTheme}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--text-main)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Active Prayer / Adhan / Quran / Dua Reminder Alert */}
      <ActiveReminderBanner />

      {/* Offline Awareness Banner */}
      {!isOnline && (
        <div
          role="status"
          className="border-b border-[var(--border-subtle)] bg-[var(--status-warning-soft)] px-4 py-2 text-xs text-[var(--text-main)]"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
            <span>{t.common.offlineBanner}</span>
          </div>
        </div>
      )}

      {/* Desktop Compact App Bar: Account Sync + Language + Theme */}
      <div className="hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-1.5">
          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            {cloudUser ? (
              <button
                type="button"
                onClick={() => navigate({ tab: 'more', sub: 'settings' })}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--brand-primary)] hover:underline cursor-pointer"
              >
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{cloudUser.displayName}</span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span className="text-[var(--text-secondary)]">
                  {syncStatus === 'syncing'
                    ? locale === 'bn'
                      ? 'সিঙ্ক হচ্ছে…'
                      : 'Syncing…'
                    : syncStatus === 'error'
                    ? locale === 'bn'
                      ? 'ডিভাইসে সংরক্ষিত'
                      : 'Saved locally'
                    : locale === 'bn'
                    ? 'ক্লাউডে সুরক্ষিত'
                    : 'Cloud synced'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--brand-primary)] hover:underline cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {locale === 'bn'
                    ? 'Google লগইন করে ডেটা নিরাপদ রাখুন'
                    : 'Sign in with Google to Back Up'}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <PWAInstallButton variant="header" />
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-main)]">
              <Globe className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
              <span className="sr-only">{t.common.language}</span>
              <select
                aria-label={t.common.language}
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                title={getUmmahLocaleMeta(locale).englishName}
                className="bg-transparent text-xs font-medium text-[var(--text-main)] focus:outline-none cursor-pointer"
              >
                {UMMAH_LOCALES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.nativeLabel}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--brand-soft)] whitespace-nowrap transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>{t.common.lightTheme}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span>{t.common.darkTheme}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Application Workspace */}
      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-4 pt-5 sm:px-6 md:pt-6 ${
          track ? 'pb-40 md:pb-28' : 'pb-24 md:pb-10'
        }`}
      >
        {children}
      </main>

      {/* Persistent Compact Audio Mini-Player */}
      <PersistentMiniPlayer />

      {/* Mobile Fixed 5-Tab App Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/96 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid h-[58px] grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route.tab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() =>
                  item.tab === 'quran' ? openQuranTab('surahs') : navigate({ tab: item.tab })
                }
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--brand-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="max-w-full truncate text-[11px] font-medium leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
