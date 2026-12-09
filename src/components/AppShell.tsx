import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  Cloud,
  Globe,
  Headphones,
  Home,
  LayoutGrid,
  ListChecks,
  LogIn,
  MapPin,
  Moon,
  Settings,
  Sun,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import { useApp, type AppRoute, type PrimaryTab } from '../context/AppContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { UMMAH_LOCALES, getUmmahLocaleMeta } from '../i18n/ummahLocales';
import type { Locale } from '../shared/validation';
import { PersistentMiniPlayer } from './audio/PersistentMiniPlayer';
import { PWAInstallButton } from './pwa/PWAInstallButton';
import { ActiveReminderBanner } from './reminders/ActiveReminderBanner';
import { NoorLogo, ToastRegion } from './ui/Primitives';

interface AppShellProps {
  children: React.ReactNode;
}

function getScreenTitle(route: AppRoute, locale: Locale, nav: { home: string; quran: string; audio: string; amal: string; more: string }): string {
  if (route.tab === 'home') return locale === 'bn' ? 'নূর — ইসলামিক অ্যাপ' : 'NOOR Companion';
  if (route.tab === 'quran') {
    if (route.quran?.mode === 'surah') return locale === 'bn' ? `সূরা #${route.quran.surahNumber}` : `Surah #${route.quran.surahNumber}`;
    if (route.quran?.mode === 'juz') return locale === 'bn' ? `পারা ${route.quran.juzNumber}` : `Juz ${route.quran.juzNumber}`;
    if (route.quran?.mode === 'page') return locale === 'bn' ? `মুসহাফ পৃষ্ঠা ${route.quran.pageNumber}` : `Mushaf Page ${route.quran.pageNumber}`;
    return nav.quran;
  }
  if (route.tab === 'audio') return nav.audio;
  if (route.tab === 'amal') return nav.amal;

  switch (route.sub) {
    case 'prayer':
      return locale === 'bn' ? 'নামাজের সময়সূচি' : 'Prayer Times';
    case 'namaz-guide':
      return locale === 'bn' ? 'নামাজ ও সাহু সিজদা' : 'Salah & Fiqh Guide';
    case 'hajj':
      return locale === 'bn' ? 'হজ, ওমরাহ ও মক্কা-মদিনা' : 'Hajj, Umrah & Ziyarah';
    case 'qibla':
      return locale === 'bn' ? 'কিবলা কম্পাস' : 'Qibla Compass';
    case 'ramadan':
      return locale === 'bn' ? 'রমজান ৩০ দিন' : '30-Day Ramadan';
    case 'zakat':
      return locale === 'bn' ? 'যাকাত ক্যালকুলেটর' : 'Zakat Calculator';
    case 'mosques':
      return locale === 'bn' ? 'নিকটস্থ মসজিদ' : 'Nearby Mosques';
    case 'learn':
      return locale === 'bn' ? 'নূরানী কায়দা শিক্ষা' : 'Quran Learning';
    case 'hadith':
      return locale === 'bn' ? 'সহীহ হাদিস' : 'Authentic Hadith';
    case 'tafsir':
      return locale === 'bn' ? 'তাফসীর' : 'Tafsir';
    case 'dua':
      return locale === 'bn' ? 'দোয়া ও ৬ কালিমা' : 'Duas & Kalimas';
    case 'asma':
      return locale === 'bn' ? 'আল্লাহর ৯৯ নাম' : '99 Names of Allah';
    case 'tasbih':
      return locale === 'bn' ? 'ডিজিটাল তাসবীহ' : 'Digital Tasbih';
    case 'settings':
      return locale === 'bn' ? 'অ্যাপ সেটিংস ও কালার' : 'Settings & Theme';
    default:
      return nav.more;
  }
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

  const quickTools: Array<{
    sub: NonNullable<Extract<AppRoute, { tab: 'more' }>['sub']>;
    labelBn: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { sub: 'hajj', labelBn: 'হজ ও ওমরাহ গাইড', labelEn: 'Hajj & Umrah', icon: MapPin },
    { sub: 'prayer', labelBn: 'নামাজের সময় (৬৪ জেলা)', labelEn: 'Prayer Times', icon: Clock },
    { sub: 'ramadan', labelBn: 'রমজান ৩০ দিন', labelEn: 'Ramadan 30 Days', icon: Calendar },
    { sub: 'namaz-guide', labelBn: 'নামাজ শিক্ষা', labelEn: 'Salah Guide', icon: ListChecks },
    { sub: 'settings', labelBn: 'কালার ও সেটিংস', labelEn: 'Theme & Settings', icon: Settings },
  ];

  const isSubScreen =
    (route.tab === 'more' && Boolean(route.sub)) ||
    (route.tab === 'quran' && route.quran !== undefined && route.quran.mode !== 'index');

  const handleBack = () => {
    if (route.tab === 'quran') {
      openQuranTab('surahs');
    } else if (route.tab === 'more' && route.sub) {
      navigate({ tab: 'more' });
    } else {
      navigate({ tab: 'home' });
    }
  };

  const screenTitle = getScreenTitle(route, locale, t.nav);

  return (
    <div className="flex min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-main)]">
      {/* Spacious Native Desktop Sidebar (shown on lg+ >= 1024px; tablets & phones use clean bottom bar) */}
      <aside
        aria-label="Application sidebar"
        className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:flex"
      >
        {/* Brand Header */}
        <div className="flex h-[58px] items-center justify-start border-b border-[var(--border-subtle)] px-4">
          <button
            type="button"
            onClick={() => navigate({ tab: 'home' })}
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-[var(--text-main)] whitespace-nowrap cursor-pointer"
          >
            <NoorLogo size={36} />
            <div className="flex flex-col text-left leading-none">
              <span className="font-display text-base font-bold tracking-tight">NOOR</span>
              <span className="mt-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                {locale === 'bn' ? 'ইসলামিক সঙ্গী' : 'Islamic Companion'}
              </span>
            </div>
          </button>
        </div>

        {/* Primary App Destinations */}
        <nav aria-label="Primary navigation" className="no-scrollbar flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              route.tab === item.tab && !(item.tab === 'more' && route.tab === 'more' && route.sub);
            return (
              <button
                key={item.tab}
                type="button"
                title={item.label}
                onClick={() =>
                  item.tab === 'quran' ? openQuranTab('surahs') : navigate({ tab: item.tab })
                }
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[44px] w-full items-center justify-start gap-3 rounded-xl px-3 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[var(--brand-primary)]"
                  />
                )}
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {/* Quick Islamic Tools Section */}
          <div className="my-3 border-t border-[var(--border-subtle)] pt-3">
            <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {locale === 'bn' ? 'প্রয়োজনীয় সেবা' : 'Essential Tools'}
            </div>
            <div className="space-y-1">
              {quickTools.map((tool) => {
                const Icon = tool.icon;
                const active = route.tab === 'more' && route.sub === tool.sub;
                return (
                  <button
                    key={tool.sub}
                    type="button"
                    title={locale === 'bn' ? tool.labelBn : tool.labelEn}
                    onClick={() => navigate({ tab: 'more', sub: tool.sub })}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[40px] w-full items-center justify-start gap-3 rounded-xl px-3 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {locale === 'bn' ? tool.labelBn : tool.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Bottom Native Sidebar Dock: Install, Sync, Language, Theme */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] p-3">
          <div>
            <PWAInstallButton variant="header" />
          </div>

          <button
            type="button"
            onClick={() =>
              cloudUser ? navigate({ tab: 'more', sub: 'settings' }) : void signInWithGoogle()
            }
            title={
              cloudUser
                ? cloudUser.displayName
                : locale === 'bn'
                ? 'Google লগইন করে ব্যাকআপ রাখুন'
                : 'Sign in with Google to sync'
            }
            className="flex min-h-[40px] w-full items-center justify-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-main)] hover:border-[var(--brand-primary)] cursor-pointer"
          >
            {cloudUser ? (
              <>
                <Cloud className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                <span className="truncate">
                  {syncStatus === 'syncing'
                    ? locale === 'bn'
                      ? 'সিঙ্ক হচ্ছে…'
                      : 'Syncing…'
                    : cloudUser.displayName}
                </span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                <span className="truncate">
                  {locale === 'bn' ? 'ক্লাউড লগইন' : 'Cloud Sign In'}
                </span>
              </>
            )}
          </button>

          <div className="flex items-center gap-1.5">
            <label className="flex min-h-[38px] flex-1 items-center justify-start gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-main)]">
              <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <span className="sr-only">{t.common.language}</span>
              <select
                aria-label={t.common.language}
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                title={getUmmahLocaleMeta(locale).englishName}
                className="w-full bg-transparent text-left text-xs font-medium text-[var(--text-main)] focus:outline-none cursor-pointer"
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
              title={theme === 'dark' ? t.common.lightTheme : t.common.darkTheme}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:bg-[var(--brand-soft)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Application Frame */}
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col lg:pl-[248px]">
        {/* Single Compact 54px Native App Top Bar (with Back Arrow on Sub-Screens) */}
        <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
          <div className="mx-auto flex h-[54px] max-w-5xl items-center justify-between gap-2 px-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              {isSubScreen ? (
                <button
                  type="button"
                  onClick={handleBack}
                  aria-label={locale === 'bn' ? 'ফিরে যান' : 'Back'}
                  className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-[var(--text-main)] hover:bg-[var(--bg-surface-muted)] active:scale-95 transition-transform cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate({ tab: 'home' })}
                  className="inline-flex min-h-[42px] items-center gap-2.5 text-base font-bold tracking-tight text-[var(--text-main)] whitespace-nowrap shrink-0 cursor-pointer lg:hidden"
                >
                  <NoorLogo size={34} />
                  <span className="font-display text-base font-bold">NOOR</span>
                </button>
              )}

              <span
                className={`truncate text-sm font-semibold text-[var(--text-main)] sm:text-base ${
                  isSubScreen ? 'inline' : 'hidden lg:inline'
                }`}
              >
                {screenTitle}
              </span>
            </div>

            {/* Right Compact Native Actions */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="lg:hidden">
                <PWAInstallButton variant="compact" />
              </div>

              <button
                type="button"
                onClick={() => openQuranTab('regular')}
                className="hidden min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)] transition-colors cursor-pointer sm:inline-flex"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'bn' ? 'নিয়মিত সূরা' : 'Regular Surahs'}</span>
              </button>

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
                className={`inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl transition-colors cursor-pointer lg:hidden ${
                  cloudUser
                    ? 'text-[var(--brand-primary)] hover:bg-[var(--brand-soft)]'
                    : 'text-[var(--text-main)] hover:bg-[var(--bg-surface-muted)]'
                }`}
              >
                {cloudUser ? (
                  <UserCheck className="h-[19px] w-[19px]" aria-hidden="true" />
                ) : (
                  <LogIn className="h-[19px] w-[19px]" aria-hidden="true" />
                )}
              </button>

              <label className="relative inline-flex min-h-[40px] items-center lg:hidden">
                <span className="sr-only">{t.common.language}</span>
                <select
                  aria-label={t.common.language}
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as Locale)}
                  className="min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none cursor-pointer"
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
                className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-[var(--text-main)] hover:bg-[var(--bg-surface-muted)] cursor-pointer lg:hidden"
              >
                {theme === 'dark' ? (
                  <Sun className="h-[19px] w-[19px]" aria-hidden="true" />
                ) : (
                  <Moon className="h-[19px] w-[19px]" aria-hidden="true" />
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
            <div className="mx-auto flex max-w-5xl items-center gap-2">
              <WifiOff className="h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
              <span>{t.common.offlineBanner}</span>
            </div>
          </div>
        )}

        {/* Main Application Content Workspace */}
        <main
          className={`mx-auto w-full max-w-5xl flex-1 px-4 pt-4 sm:px-6 lg:pt-6 ${
            track ? 'pb-44 lg:pb-28' : 'pb-24 lg:pb-10'
          }`}
        >
          {children}
        </main>

        {/* Persistent Compact Audio Mini-Player */}
        <PersistentMiniPlayer />
      </div>

      {/* Mobile & Tablet Native Fixed 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/98 shadow-[0_-4px_20px_rgba(11,61,50,0.08)] backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="mx-auto grid h-[64px] max-w-2xl grid-cols-5 items-center px-1 sm:px-4">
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
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 transition-transform active:scale-95 cursor-pointer ${
                  active
                    ? 'text-[var(--brand-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    active ? 'bg-[var(--brand-soft)]' : 'bg-transparent'
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
                </span>
                <span
                  className={`max-w-full truncate text-[11px] leading-tight ${
                    active ? 'font-semibold' : 'font-medium'
                  }`}
                >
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
