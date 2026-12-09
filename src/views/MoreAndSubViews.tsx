import React, { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Calculator,
  ChevronRight,
  Clock,
  Cloud,
  CloudDownload,
  Compass,
  Download,
  GraduationCap,
  HeartHandshake,
  ListChecks,
  LogIn,
  LogOut,
  MapPin,
  MoonStar,
  RefreshCw,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { useApp, type AppRoute } from '../context/AppContext';
import { UMMAH_LOCALES } from '../i18n/ummahLocales';
import { CONTENT_PROVENANCE_REGISTRY, type ProvenanceRecord } from '../shared/provenance';
import { FEATURED_REGULAR_SURAHS } from '../shared/featuredSurahs';
import {
  clearOfflineQuranCache,
  getOfflineCacheStats,
  prefetchSurahsForOffline,
} from '../state/quranOfflineCache';
import { PWAInstallButton } from '../components/pwa/PWAInstallButton';
import { ReminderSettingsPanel } from '../components/reminders/ReminderSettingsPanel';
import { ThemeBuilderCard } from '../components/settings/ThemeBuilderCard';
import {
  Button,
  ConfirmDialog,
  PageHeader,
  StateCard,
  SurfaceCard,
} from '../components/ui/Primitives';

type MoreSub = NonNullable<Extract<AppRoute, { tab: 'more' }>['sub']>;

export function MoreView() {
  const { t, locale, navigate, pushToast } = useApp();

  const handleShareApp = async () => {
    const shareData = {
      title: 'NOOR (নূর) — The Islamic Companion',
      text:
        locale === 'bn'
          ? 'নূর (NOOR) — সম্পূর্ণ কোরআন শরীফ, ৬৪ জেলার নামাজের সময়, আজান অ্যালার্ম, কিবলা, হাদিস, দোয়া, কাজা হিসাব ও হজ-ওমরাহ গাইড।'
          : 'NOOR — Complete Quran Sharif, Prayer Times, Adhan Alarms, Qibla, Verified Hadith, Duas, Qaza Tracker & Hajj/Umrah Guide.',
      url: window.location.origin,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      // Fall through to clipboard copy if user cancels or share unavailable
    }
    try {
      await navigator.clipboard.writeText(window.location.origin);
      pushToast(
        locale === 'bn'
          ? 'অ্যাপের লিংক কপি হয়েছে! পরিবারের সাথে শেয়ার করুন।'
          : 'App link copied! Share NOOR with family and friends.',
        'success'
      );
    } catch {
      pushToast(window.location.origin, 'info');
    }
  };

  const worshipTools: Array<{
    sub: MoreSub;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      sub: 'prayer',
      title: t.more.items.prayer.title,
      desc: t.more.items.prayer.desc,
      icon: Clock,
    },
    {
      sub: 'namaz-guide',
      title:
        locale === 'bn'
          ? 'সম্পূর্ণ নামাজ শিক্ষা ও সাহু সিজদা গাইড'
          : 'Complete Salah, Sahu Sijda & Fiqh Guide',
      desc:
        locale === 'bn'
          ? 'অজু-গোসল, ৫ ওয়াক্তের রাকাত, ধাপে ধাপে নামাজ, সাহু সিজদা, বিতর-তাহাজ্জুদ-ঈদ ও জানাজার নিয়ম।'
          : 'Wudu, 5-waqt rakats, step-by-step Salah, Sahu Sijda, Witr, Tahajjud, Eid, Istikhara & Janazah.',
      icon: ListChecks,
    },
    {
      sub: 'hajj',
      title:
        locale === 'bn'
          ? 'সম্পূর্ণ হজ, ওমরাহ ও মক্কা-মদিনা গাইড'
          : 'Complete Hajj, Umrah & Makkah-Madinah Guide',
      desc:
        locale === 'bn'
          ? 'এয়ারপোর্ট থেকে মিকাত, ইহরাম, তাওয়াফ-সাঈ কাউন্টার, হজের ৫ দিনের রুট, নবীজির রওজা ও আলাদা বাজেট হিসাব।'
          : 'Airport-to-Miqat Ihram, live Tawaf/Sa‘i counters, 5-day Hajj route, Prophet’s Rawdah, Ziyarah & budgets.',
      icon: MapPin,
    },
    {
      sub: 'qibla',
      title: t.more.items.qibla.title,
      desc: t.more.items.qibla.desc,
      icon: Compass,
    },
    {
      sub: 'tasbih',
      title: locale === 'bn' ? 'ডিজিটাল তাসবীহ ও যিকির' : 'Digital Tasbih Counter',
      desc:
        locale === 'bn'
          ? '৩৩ ও ১০০ বারের লক্ষ্যসহ শান্ত ও সহজ তাসবীহ গণনা এবং ভাইব্রেশন ফিডব্যাক।'
          : 'Tactile Dhikr counter with 33/100 presets, gentle haptics, and daily Ibadah sync.',
      icon: Sparkles,
    },
    {
      sub: 'mosques',
      title: t.more.items.mosques.title,
      desc: t.more.items.mosques.desc,
      icon: MapPin,
    },
    {
      sub: 'ramadan',
      title: t.more.items.ramadan.title,
      desc: t.more.items.ramadan.desc,
      icon: MoonStar,
    },
    {
      sub: 'zakat',
      title: t.more.items.zakat.title,
      desc: t.more.items.zakat.desc,
      icon: Calculator,
    },
  ];

  const libraryTools: Array<{
    sub: MoreSub;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      sub: 'learn',
      title: t.more.items.learn.title,
      desc: t.more.items.learn.desc,
      icon: GraduationCap,
    },
    {
      sub: 'asma',
      title: locale === 'bn' ? 'আল্লাহর ৯৯ নাম (আসমাউল হুসনা)' : '99 Names of Allah',
      desc:
        locale === 'bn'
          ? 'আরবি ক্যালিগ্রাফি, বাংলা উচ্চারণ ও অর্থসহ মহান আল্লাহর ৯৯টি পবিত্র নাম।'
          : 'All 99 Beautiful Names of Allah with Arabic script, pronunciation, and meanings.',
      icon: Sparkles,
    },
    {
      sub: 'hadith',
      title: t.more.items.hadith.title,
      desc: t.more.items.hadith.desc,
      icon: BookMarked,
    },
    {
      sub: 'tafsir',
      title: t.more.items.tafsir.title,
      desc: t.more.items.tafsir.desc,
      icon: BookOpen,
    },
    {
      sub: 'dua',
      title: t.more.items.dua.title,
      desc: t.more.items.dua.desc,
      icon: HeartHandshake,
    },
  ];

  const accountTools: Array<{
    sub: MoreSub;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      sub: 'settings',
      title: t.more.items.settings.title,
      desc: t.more.items.settings.desc,
      icon: Settings,
    },
  ];

  const renderGroup = (
    heading: string,
    items: Array<{
      sub: MoreSub;
      title: string;
      desc: string;
      icon: React.ComponentType<{ className?: string }>;
    }>
  ) => (
    <section className="space-y-3">
      <h2 className="text-base font-semibold text-[var(--text-main)]">{heading}</h2>
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.sub}
              type="button"
              onClick={() => navigate({ tab: 'more', sub: item.sub })}
              className="flex min-h-[68px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[var(--bg-surface-muted)]/70 cursor-pointer"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--text-main)]">
                    {item.title}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.desc}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="space-y-8">
      <PageHeader title={t.more.title} subtitle={t.more.subtitle} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <PWAInstallButton variant="card" />
        <SurfaceCard className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'সাদাকাহ জারিয়াহ হিসেবে শেয়ার করুন' : 'Share NOOR with Family'}
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {locale === 'bn'
                ? 'পরিবার ও বন্ধুদের সাথে এই ফ্রি ইসলামিক অ্যাপটি শেয়ার করুন।'
                : 'Invite loved ones to read Quran and track daily prayers.'}
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => void handleShareApp()}>
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'bn' ? 'শেয়ার' : 'Share'}</span>
          </Button>
        </SurfaceCard>
      </div>
      {renderGroup(t.more.worshipToolsTitle, worshipTools)}
      {renderGroup(t.more.libraryToolsTitle, libraryTools)}
      {renderGroup(t.more.appFoundationTitle, accountTools)}
    </div>
  );
}

export function ProvenanceView() {
  const { t, locale, navigate } = useApp();
  const [records, setRecords] = useState<readonly ProvenanceRecord[]>(CONTENT_PROVENANCE_REGISTRY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/provenance')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data && Array.isArray(data.records)) {
          setRecords(data.records);
        }
      })
      .catch(() => {
        // Fallback to local verified catalog
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.provenance.title}
        subtitle={t.provenance.subtitle}
        onBack={() => navigate({ tab: 'more' })}
        backLabel={t.common.back}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-5 py-3.5 text-xs text-[var(--text-main)]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>{t.provenance.policySummary}</span>
        </div>
        <span className="text-[var(--text-muted)]">
          {loading
            ? t.common.loading
            : locale === 'bn'
            ? 'যাচাইকৃত তালিকা'
            : 'Verified catalog'}
        </span>
      </div>

      <div className="space-y-4">
        {records.map((rec) => {
          const isLive = rec.status === 'active_live_grounding' || rec.status === 'verified';
          return (
            <SurfaceCard key={rec.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? rec.titleBn : rec.titleEn}
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    <span
                      className={
                        isLive
                          ? 'font-medium text-[var(--status-success)]'
                          : 'font-medium text-[var(--accent-gold)]'
                      }
                    >
                      {rec.status === 'active_live_grounding'
                        ? t.common.activeLive
                        : rec.status === 'verified'
                        ? t.common.verified
                        : t.common.pendingVerification}
                    </span>
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {locale === 'bn' ? rec.notesBn : rec.notesEn}
              </p>

              <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="font-medium text-[var(--text-muted)]">{t.provenance.sourceLabel}</dt>
                  <dd className="mt-0.5 text-[var(--text-main)]">{rec.sourceName}</dd>
                </div>
                <div>
                  <dt className="font-medium text-[var(--text-muted)]">{t.provenance.editionLabel}</dt>
                  <dd className="mt-0.5 text-[var(--text-main)]">{rec.editionOrVersion}</dd>
                </div>
                <div>
                  <dt className="font-medium text-[var(--text-muted)]">{t.provenance.licenseLabel}</dt>
                  <dd className="mt-0.5 text-[var(--text-main)]">{rec.licenseStatus}</dd>
                </div>
              </dl>
            </SurfaceCard>
          );
        })}
      </div>
    </div>
  );
}

export function DesignSystemView() {
  const { t, locale, navigate } = useApp();

  const swatches = [
    { name: 'Primary Deep Green', hex: '#145A46', varName: '--brand-primary' },
    { name: 'Dark Green', hex: '#0B3D32', varName: '--brand-dark' },
    { name: 'Soft Green', hex: '#EAF3EE', varName: '--brand-soft' },
    { name: 'Warm Ivory Canvas', hex: '#FAF8F2', varName: '--bg-canvas' },
    { name: 'Surface White', hex: '#FFFFFF', varName: '--bg-surface' },
    { name: 'Gold Accent', hex: '#C49A45', varName: '--accent-gold' },
    { name: 'Success', hex: '#16804A', varName: '--status-success' },
    { name: 'Error', hex: '#B42318', varName: '--status-error' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.designSystem.title}
        subtitle={t.designSystem.subtitle}
        onBack={() => navigate({ tab: 'more' })}
        backLabel={t.common.back}
      />

      <SurfaceCard>
        <h2 className="mb-4 text-base font-semibold text-[var(--text-main)]">
          {t.designSystem.paletteTitle}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {swatches.map((s) => (
            <div
              key={s.name}
              className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
            >
              <div className="h-14 w-full" style={{ backgroundColor: s.hex }} />
              <div className="p-3">
                <div className="text-xs font-semibold text-[var(--text-main)]">{s.name}</div>
                <div className="mt-0.5 tabular-nums text-xs text-[var(--text-muted)]">{s.hex}</div>
              </div>
            </div>
          ))}
        </div>
      </SurfaceCard>

      <SurfaceCard className="space-y-4">
        <h2 className="text-base font-semibold text-[var(--text-main)]">
          {t.designSystem.typographyTitle}
        </h2>
        <div className="divide-y divide-[var(--border-subtle)]">
          <div className="py-3">
            <div className="text-xs text-[var(--text-muted)]">Noto Sans Bengali (SIL OFL)</div>
            <p className="font-bengali mt-1 text-lg font-semibold text-[var(--text-main)]">
              নূর — কোরআন পড়ুন, শুনুন, শিখুন ও দৈনন্দিন ইসলামিক জীবন গুছিয়ে নিন।
            </p>
          </div>
          <div className="py-3">
            <div className="text-xs text-[var(--text-muted)]">Plus Jakarta Sans (SIL OFL)</div>
            <p className="font-display mt-1 text-lg font-semibold text-[var(--text-main)]">
              NOOR — The Islamic Companion. Calm, legible, and built for everyday reading.
            </p>
          </div>
          <div className="py-3">
            <div className="text-xs text-[var(--text-muted)]">
              Amiri Quran (SIL OFL · RTL · Non-scripture greeting sample)
            </div>
            <p dir="rtl" lang="ar" className="font-arabic-quran mt-2 text-right text-3xl text-[var(--text-main)]">
              السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
            </p>
          </div>
        </div>
      </SurfaceCard>

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-[var(--text-main)]">
          {t.designSystem.statesTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <StateCard
            variant="loading"
            title={t.designSystem.loadingStateLabel}
            body={
              locale === 'bn'
                ? 'ডেটা লোড হওয়ার সময় পরিষ্কার ভিজ্যুয়াল নির্দেশক দেখানো হয়।'
                : 'Displays a clear, low-motion progress indicator while content loads.'
            }
          />
          <StateCard
            variant="empty"
            title={t.designSystem.emptyStateLabel}
            body={
              locale === 'bn'
                ? 'তথ্য না থাকলে ব্যবহারকারীকে পরবর্তী সহজ পদক্ষেপ জানানো হয়।'
                : 'Guides the user calmly to the next action when no items exist yet.'
            }
          />
          <StateCard
            variant="error"
            title={t.designSystem.errorStateLabel}
            body={
              locale === 'bn'
                ? 'কোনো ত্রুটি হলে নিরাপদ ও বোধগম্য বার্তা এবং রিট্রাই সুবিধা থাকে।'
                : 'Provides a plain, non-technical error message with recovery controls.'
            }
          />
          <StateCard
            variant="offline"
            title={t.designSystem.offlineStateLabel}
            body={
              locale === 'bn'
                ? 'ইন্টারনেট না থাকলে অফলাইন অবস্থা স্পষ্টভাবে জানানো হয়।'
                : 'Clearly labels offline status and preserves local device features.'
            }
          />
        </div>
      </section>
    </div>
  );
}

export function SettingsView() {
  const {
    t,
    locale,
    theme,
    state,
    cloudUser,
    syncStatus,
    lastSyncedAt,
    signInWithGoogle,
    signOutCloud,
    syncNow,
    deleteCloudAccountData,
    navigate,
    setLocale,
    setTheme,
    updatePreferences,
    exportBackupFile,
    importBackupText,
    clearAllGuestData,
    pushToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmDeleteCloudOpen, setConfirmDeleteCloudOpen] = useState(false);
  const [cacheStats, setCacheStats] = useState<{
    cachedSurahs: number;
    totalEntries: number;
    approxKB: number;
  } | null>(null);
  const [cachingBusy, setCachingBusy] = useState(false);

  const refreshCacheStats = async () => {
    const stats = await getOfflineCacheStats();
    setCacheStats(stats);
  };

  useEffect(() => {
    void refreshCacheStats();
  }, []);

  const handlePrefetchRegular = async () => {
    setCachingBusy(true);
    try {
      const uniqueSurahs = Array.from(
        new Set(FEATURED_REGULAR_SURAHS.map((item) => item.surahNumber))
      );
      const count = await prefetchSurahsForOffline(uniqueSurahs);
      await refreshCacheStats();
      pushToast(
        locale === 'bn'
          ? `নিয়মিত ${count}টি সূরা অফলাইন পড়ার জন্য সংরক্ষিত হয়েছে।`
          : `Saved ${count} regular Surahs for offline reading.`,
        'success'
      );
    } catch {
      pushToast(
        locale === 'bn'
          ? 'অফলাইন ক্যাশ সংরক্ষণ করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।'
          : 'Could not save offline cache. Please check your connection.',
        'error'
      );
    } finally {
      setCachingBusy(false);
    }
  };

  const handleClearOfflineCache = async () => {
    setCachingBusy(true);
    try {
      await clearOfflineQuranCache();
      await refreshCacheStats();
      pushToast(
        locale === 'bn'
          ? 'অফলাইন কোরআন ক্যাশ পরিষ্কার করা হয়েছে।'
          : 'Offline Quran cache cleared.',
        'info'
      );
    } finally {
      setCachingBusy(false);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importBackupText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.settings.title}
        subtitle={t.settings.subtitle}
        onBack={() => navigate({ tab: 'more' })}
        backLabel={t.common.back}
      />

      {/* Mobile App Installation Card */}
      <PWAInstallButton variant="card" />

      {/* Google / Gmail Account & Cloud Backup */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
              {cloudUser ? (
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Cloud className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {locale === 'bn'
                  ? 'Google / Gmail অ্যাকাউন্ট ও ক্লাউড সিঙ্ক'
                  : 'Google / Gmail Account & Cloud Sync'}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                {cloudUser
                  ? locale === 'bn'
                    ? 'আপনার দৈনিক ৫ ওয়াক্ত নামাজ, কাজা হিসাব, কোরআন তিলাওয়াতের ধারাবাহিকতা, বুকমার্ক ও সেটিংস নিরাপদে আপনার অ্যাকাউন্টে সংরক্ষিত হচ্ছে।'
                    : 'Your daily 5-waqt prayers, Qaza ledger, Quran streak, bookmarks, and preferences are safely synced to your account.'
                  : locale === 'bn'
                  ? 'আপনি অ্যাকাউন্ট ছাড়াই গেস্ট মোডে ব্যবহার করতে পারবেন। তবে Google/Gmail দিয়ে লগইন করলে ফোন পরিবর্তন করলেও আপনার নামাজ, কাজা ও কোরআনের কোনো ডেটা কখনো হারাবে না।'
                  : 'You can use NOOR freely as a guest. Sign in with Google/Gmail so your Salat, Qaza, Quran streak, and bookmarks never get lost across devices.'}
              </p>
            </div>
          </div>
        </div>

        {cloudUser ? (
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[var(--text-main)]">
                  {cloudUser.displayName}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">{cloudUser.email}</div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  {syncStatus === 'syncing'
                    ? locale === 'bn'
                      ? 'অবস্থা: ক্লাউডে সিঙ্ক হচ্ছে…'
                      : 'Status: Syncing with cloud…'
                    : syncStatus === 'error'
                    ? locale === 'bn'
                      ? 'অবস্থা: লোকাল সেভ আছে · আবার সিঙ্ক করুন'
                      : 'Status: Saved locally · Retry sync'
                    : locale === 'bn'
                    ? `অবস্থা: ক্লাউডে সুরক্ষিত${lastSyncedAt ? ` · সর্বশেষ সিঙ্ক ${new Date(lastSyncedAt).toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })}` : ''}`
                    : `Status: Synced${lastSyncedAt ? ` · Last synced ${new Date(lastSyncedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}` : ''}`}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={syncStatus === 'syncing'}
                  onClick={() => void syncNow()}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {locale === 'bn' ? 'এখনই ব্যাকআপ নিন' : 'Sync Now'}
                  </span>
                </Button>
                <Button variant="secondary" size="sm" onClick={() => void signOutCloud()}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'সাইন আউট' : 'Sign Out'}</span>
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" size="md" onClick={() => void signInWithGoogle()}>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>
                {locale === 'bn'
                  ? 'Google / Gmail দিয়ে অ্যাকাউন্ট খুলুন ও লগইন করুন'
                  : 'Create Account / Sign In with Google'}
              </span>
            </Button>
          </div>
        )}
      </SurfaceCard>

      {/* Appearance & Language */}
      <SurfaceCard className="space-y-5">
        <h2 className="text-base font-semibold text-[var(--text-main)]">
          {t.settings.appearanceTitle}
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[var(--text-main)]">
              {t.settings.languageLabel}
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {UMMAH_LOCALES.map((item) => {
                const active = locale === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLocale(item.code)}
                    className={`flex min-h-[48px] flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    <span className="text-sm font-semibold">{item.nativeLabel}</span>
                    <span
                      className={`text-[11px] ${
                        active ? 'text-white/80' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {item.englishName} · {item.regionHint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-[var(--text-main)]">
              {t.settings.themeLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={theme === 'light' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setTheme('light')}
              >
                {t.common.lightTheme}
              </Button>
              <Button
                variant={theme === 'dark' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setTheme('dark')}
              >
                {t.common.darkTheme}
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-4">
          <label
            htmlFor="saved-city-input"
            className="mb-2 block text-sm font-medium text-[var(--text-main)]"
          >
            {t.settings.savedCityLabel}
          </label>
          <input
            id="saved-city-input"
            type="text"
            maxLength={80}
            value={state.preferences.savedCity}
            onChange={(e) =>
              updatePreferences({
                savedCity: e.target.value,
                savedLat: undefined,
                savedLng: undefined,
                savedUtcOffset: undefined,
              })
            }
            placeholder={t.settings.savedCityPlaceholder}
            className="min-h-[44px] w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </div>
      </SurfaceCard>

      {/* Personal Color & Theme Builder */}
      <ThemeBuilderCard />

      {/* Prayer, Adhan, Quran & Dua Reminders */}
      <ReminderSettingsPanel />

      {/* Quran Script & Reading Layout (Noorani Hafezi vs Indo-Pak vs Uthmani) */}
      <SurfaceCard className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            {locale === 'bn' ? 'কুরআন লিপি ও পড়ার বিন্যাস' : 'Quran Script & Reading Layout'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {locale === 'bn'
              ? 'নূরানী হাফিজি (স্পষ্ট মোটা হরফ ও দাগযুক্ত পৃষ্ঠা), ইন্দো-পাক অথবা উসমানি—আপনার পছন্দের লিপি ও পড়ার বিন্যাস বেছে নিন।'
              : 'Choose Noorani Hafezi (bold calligraphic print with ruled Mushaf lines), Indo-Pak Naskh, or Uthmani script.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              {
                id: 'noorani_hafezi',
                titleBn: 'নূরানী হাফিজি (মোটা স্পষ্ট হরফ)',
                titleEn: 'Noorani Hafezi (Bold)',
                fontClass: 'font-arabic-noorani',
              },
              {
                id: 'indopak',
                titleBn: 'ইন্দো-পাক লিপি (Indo-Pak)',
                titleEn: 'Indo-Pak Script',
                fontClass: 'font-arabic-indopak',
              },
              {
                id: 'uthmani',
                titleBn: 'উসমানি মাদানি (Uthmani)',
                titleEn: 'Uthmani Script',
                fontClass: 'font-arabic-quran',
              },
              {
                id: 'amiri_classic',
                titleBn: 'আমিরি ক্লাসিক (Amiri)',
                titleEn: 'Amiri Classic Naskh',
                fontClass: 'font-arabic-amiri',
              },
              {
                id: 'noto_naskh',
                titleBn: 'নোটো নাসখ স্পষ্ট (Noto Naskh)',
                titleEn: 'Noto Naskh Clear',
                fontClass: 'font-arabic-noto-naskh',
              },
            ] as const
          ).map((opt) => {
            const active = state.preferences.quranScriptStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => updatePreferences({ quranScriptStyle: opt.id })}
                className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? opt.titleBn : opt.titleEn}
                  </span>
                  {active && (
                    <span className="font-semibold text-[var(--brand-primary)]">
                      {locale === 'bn' ? 'সক্রিয়' : 'Active'}
                    </span>
                  )}
                </div>
                <p
                  dir="rtl"
                  lang="ar"
                  className={`${opt.fontClass} mt-2.5 text-center text-2xl text-[var(--text-main)]`}
                >
                  ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ
                </p>
              </button>
            );
          })}
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-4">
          <span className="mb-2 block text-sm font-medium text-[var(--text-main)]">
            {locale === 'bn' ? 'ডিফল্ট রিডার বিন্যাস' : 'Default Reader Layout'}
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Button
              variant={state.preferences.mushafLayout === 'noorani_ruled' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() =>
                updatePreferences({
                  mushafLayout: 'noorani_ruled',
                  quranScriptStyle: 'noorani_hafezi',
                })
              }
            >
              {locale === 'bn' ? 'নূরানী হাফিজি পৃষ্ঠা' : 'Noorani Hafezi Ruled'}
            </Button>
            <Button
              variant={state.preferences.mushafLayout === 'mushaf_page' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => updatePreferences({ mushafLayout: 'mushaf_page' })}
            >
              {locale === 'bn' ? 'মুসহাফ পৃষ্ঠা মোড' : 'Printed Mushaf Page'}
            </Button>
            <Button
              variant={state.preferences.mushafLayout === 'cards' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => updatePreferences({ mushafLayout: 'cards' })}
            >
              {locale === 'bn' ? 'আয়াত কার্ড ও অনুবাদ' : 'Ayah Cards'}
            </Button>
          </div>
        </div>
      </SurfaceCard>

      {/* Local-First JSON Backup Export / Import */}
      <SurfaceCard className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            {t.settings.backupTitle}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {t.settings.backupDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="md" onClick={exportBackupFile}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{t.settings.exportButton}</span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{t.settings.importButton}</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="sr-only"
            aria-label={t.settings.importButton}
          />
        </div>
      </SurfaceCard>

      {/* Offline Quran Cache Manager */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'অফলাইন কোরআন ক্যাশ' : 'Offline Quran Cache'}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
              {locale === 'bn'
                ? 'আপনি যে সূরাগুলো খুলবেন তা স্বয়ংক্রিয়ভাবে ডিভাইসে সংরক্ষিত হয়। চাইলে এক ট্যাপে সব নিয়মিত ও ফজিলতপূর্ণ সূরা অফলাইনের জন্য সংরক্ষণ করতে পারেন।'
                : 'Surahs you open are cached locally on this device automatically. You can also save all important regular Surahs in one tap for offline reading.'}
            </p>
          </div>
          {cacheStats && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-right">
              <div className="text-sm font-semibold text-[var(--brand-primary)]">
                {locale === 'bn'
                  ? `${cacheStats.cachedSurahs}টি সূরা সংরক্ষিত`
                  : `${cacheStats.cachedSurahs} Surahs cached`}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {cacheStats.approxKB > 0 ? `~${cacheStats.approxKB} KB` : locale === 'bn' ? 'খালি' : 'Empty'}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="md"
            disabled={cachingBusy}
            onClick={() => void handlePrefetchRegular()}
          >
            <CloudDownload className="h-4 w-4" aria-hidden="true" />
            <span>
              {cachingBusy
                ? locale === 'bn'
                  ? 'সংরক্ষণ হচ্ছে…'
                  : 'Saving…'
                : locale === 'bn'
                  ? 'নিয়মিত সূরাগুলো অফলাইনে সেভ করুন'
                  : 'Save Regular Surahs Offline'}
            </span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            disabled={cachingBusy || !cacheStats || cacheStats.totalEntries === 0}
            onClick={() => void handleClearOfflineCache()}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'bn' ? 'অফলাইন ক্যাশ মুছুন' : 'Clear Offline Cache'}</span>
          </Button>
        </div>
      </SurfaceCard>

      {/* Play Store & Apple App Store Privacy Policy, Permissions & Data Safety */}
      <SurfaceCard className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn'
                ? 'প্রাইভেসি পলিসি, অ্যাপ পারমিশন ও ডেটা সুরক্ষা'
                : 'Privacy Policy, App Permissions & Data Safety'}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
              {t.settings.freeTierBody}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="text-xs font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? '১. লোকেশন (GPS / ৬৪ জেলা)' : '1. Location (GPS / 64 Districts)'}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {locale === 'bn'
                ? 'শুধুমাত্র আপনার এলাকার সঠিক নামাজের সময়, কিবলা কম্পাস ও কাছাকাছি মসজিদ দেখানোর জন্য ব্যবহৃত হয়।'
                : 'Used strictly to compute accurate local prayer times, Qibla bearing, and nearby mosques.'}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="text-xs font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? '২. মাইক্রোফোন (ভয়েস প্র্যাকটিস)' : '2. Microphone (Voice Practice)'}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {locale === 'bn'
                ? 'কায়দা ও সূরা উচ্চারণ অনুশীলনের সময় ১০০% আপনার ডিভাইসে কাজ করে; কোনো অডিও সার্ভারে সংরক্ষিত হয় না।'
                : 'Processed 100% on-device for Qaida and Surah recitation practice; voice audio is never stored.'}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="text-xs font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? '৩. অডিও ও রিমাইন্ডার অ্যালার্ম' : '3. Audio & Adhan Reminders'}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {locale === 'bn'
                ? '৫ ওয়াক্তের কণ্ঠের আজান, নফল রিংটোন এবং সেহরি ও ইফতারের ভয়েস অ্যালার্ম আপনার ফোনেই চলে।'
                : 'Delivers 5-Waqt Adhan alerts, Nafl prayer chimes, and Sehri/Iftar alarms locally on your device.'}
            </p>
          </div>
        </div>
      </SurfaceCard>

      {/* Clear Local Data & In-App Cloud Account Deletion (App Store 5.1.1(v) & Play Store Policy) */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--status-error)]">
              {t.settings.clearDataTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {t.settings.clearDataDesc}
            </p>
          </div>
          <Button variant="danger" size="sm" onClick={() => setConfirmClearOpen(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.settings.clearDataButton}</span>
          </Button>
        </div>

        {cloudUser && (
          <div className="flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--status-error)]">
                {locale === 'bn'
                  ? 'ক্লাউড অ্যাকাউন্ট ও সকল ক্লাউড ডেটা স্থায়ীভাবে মুছুন'
                  : 'Delete Cloud Account Data Permanently'}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? 'আপনার Google অ্যাকাউন্টের সাথে যুক্ত সকল ক্লাউড ব্যাকআপ, নামাজ ও কাজা রেকর্ড স্থায়ীভাবে মুছে যাবে এবং অ্যাকাউন্ট সাইন আউট হবে।'
                  : 'Permanently erases all cloud-synced prayer logs, Qaza ledger, bookmarks, and profile data from our servers and signs you out.'}
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setConfirmDeleteCloudOpen(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {locale === 'bn' ? 'ক্লাউড অ্যাকাউন্ট ডেটা মুছুন' : 'Delete Cloud Account Data'}
              </span>
            </Button>
          </div>
        )}
      </SurfaceCard>

      <ConfirmDialog
        open={confirmClearOpen}
        title={t.settings.clearConfirmTitle}
        body={t.settings.clearConfirmBody}
        confirmLabel={t.common.confirm}
        cancelLabel={t.common.cancel}
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          clearAllGuestData();
          setConfirmClearOpen(false);
        }}
      />

      <ConfirmDialog
        open={confirmDeleteCloudOpen}
        title={
          locale === 'bn'
            ? 'ক্লাউড অ্যাকাউন্ট ও ডেটা স্থায়ীভাবে মুছে ফেলবেন?'
            : 'Permanently delete your cloud account data?'
        }
        body={
          locale === 'bn'
            ? 'এটি নিশ্চিত করলে আপনার ক্লাউড প্রোফাইল, নামাজের ডায়েরি, কাজা হিসাব ও বুকমার্ক সার্ভার ও ডিভাইস থেকে স্থায়ীভাবে মুছে যাবে।'
            : 'This will permanently delete all your cloud-synced prayer logs, Qaza records, bookmarks, and account profile from the server and reset local data.'
        }
        confirmLabel={locale === 'bn' ? 'স্থায়ীভাবে মুছুন' : 'Delete Permanently'}
        cancelLabel={t.common.cancel}
        onCancel={() => setConfirmDeleteCloudOpen(false)}
        onConfirm={() => {
          setConfirmDeleteCloudOpen(false);
          void deleteCloudAccountData();
        }}
      />
    </div>
  );
}
