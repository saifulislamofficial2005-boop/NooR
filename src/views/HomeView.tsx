import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calculator,
  Check,
  Clock,
  Compass,
  Flame,
  GraduationCap,
  HeartHandshake,
  ListChecks,
  MapPin,
  MoonStar,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import {
  computeDailyPrayerTimes,
  formatCompactTime,
  formatCountdown,
  formatPrayerHour,
  getNextPrayerCountdown,
  toBengaliDigits,
  type WaqtKey,
} from '../shared/prayerTimes';
import { getDailyFeaturedHadith, VERIFIED_HADITHS } from '../shared/hadithData';
import { getDailyFeaturedDua } from '../shared/duaData';
import {
  computeQuranAndIbadahStreaks,
  computeSalatAndQazaSummary,
} from '../shared/ibadahStats';
import { createEmptyDailyIbadahEntry } from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';
import { RegularSurahsSection } from '../components/quran/RegularSurahsSection';
import { PWAInstallButton } from '../components/pwa/PWAInstallButton';
import { Button, SurfaceCard } from '../components/ui/Primitives';

export function HomeView() {
  const {
    t,
    locale,
    state,
    activeCoords,
    navigate,
    openSurah,
    openQuranTab,
    openMushafPage,
    updatePreferences,
    setSalatStatus,
    toggleHabitToday,
  } = useApp();
  const { playSurahAyah } = useAudioPlayer();

  const [now, setNow] = useState<Date>(() => new Date());
  const [dailyCardTab, setDailyCardTab] = useState<'hadith' | 'dua'>('hadith');
  const [hadithShift, setHadithShift] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const prayerTimes = useMemo(
    () =>
      computeDailyPrayerTimes({
        date: now,
        lat: activeCoords.lat,
        lng: activeCoords.lng,
        utcOffsetHours: activeCoords.utcOffsetHours,
        method: state.preferences.prayerMethod,
        madhhab: state.preferences.asrMadhhab,
      }),
    [now, activeCoords, state.preferences.prayerMethod, state.preferences.asrMadhhab]
  );

  const nextPrayer = useMemo(
    () => getNextPrayerCountdown(prayerTimes, now),
    [prayerTimes, now]
  );

  const today = getTodayDateKey();
  const todayLogs = state.amalLogs[today] ?? [];
  const todayIbadah = state.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);

  const streakStats = useMemo(
    () => computeQuranAndIbadahStreaks(state.dailyIbadah, today),
    [state.dailyIbadah, today]
  );
  const salatSummary = useMemo(
    () => computeSalatAndQazaSummary(state.dailyIbadah, state.qazaLedger, today),
    [state.dailyIbadah, state.qazaLedger, today]
  );

  const dailyHadith = useMemo(() => {
    const base = getDailyFeaturedHadith(now);
    const idx = VERIFIED_HADITHS.findIndex((h) => h.id === base.id);
    return VERIFIED_HADITHS[(Math.max(0, idx) + hadithShift) % VERIFIED_HADITHS.length];
  }, [now, hadithShift]);
  const dailyDua = useMemo(() => getDailyFeaturedDua(now), [now]);

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(now),
    [locale, now]
  );

  const hijriDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(
        locale === 'bn' ? 'bn-u-ca-islamic-umalqura' : 'en-u-ca-islamic-umalqura',
        { day: 'numeric', month: 'long', year: 'numeric' }
      ).format(now);
    } catch {
      return '';
    }
  }, [locale, now]);

  const openNooraniHafezi = () => {
    updatePreferences({
      mushafLayout: 'noorani_ruled',
      quranScriptStyle: 'noorani_hafezi',
    });
    openMushafPage(state.lastRead?.page ?? 1);
  };

  const fiveWaqts: Array<{
    key: WaqtKey;
    labelBn: string;
    labelEn: string;
    hour: number;
  }> = [
    { key: 'fajr', labelBn: 'ফজর', labelEn: 'Fajr', hour: prayerTimes.fajr },
    { key: 'dhuhr', labelBn: 'যোহর', labelEn: 'Dhuhr', hour: prayerTimes.dhuhr },
    { key: 'asr', labelBn: 'আসর', labelEn: 'Asr', hour: prayerTimes.asr },
    { key: 'maghrib', labelBn: 'মাগরিব', labelEn: 'Maghrib', hour: prayerTimes.maghrib },
    { key: 'isha', labelBn: 'এশা', labelEn: 'Isha', hour: prayerTimes.isha },
  ];

  // Progress ring math (today's 5 daily prayers)
  const ringRadius = 30;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringRatio = Math.min(1, salatSummary.todayPrayed / 5);
  const ringDashOffset = ringCircumference * (1 - ringRatio);

  const primaryApps = [
    {
      title: locale === 'bn' ? 'কোরআন' : 'Quran',
      sub: locale === 'bn' ? '১১৪ সূরা' : '114 Surahs',
      icon: BookOpen,
      tint: 'bg-[#E6F4EE] text-[#145A46] dark:bg-[#193B2F] dark:text-[#6EE7B7]',
      onClick: () => openQuranTab('surahs'),
    },
    {
      title: locale === 'bn' ? 'নূরানী হাফিজি' : 'Noorani',
      sub: locale === 'bn' ? 'দাগযুক্ত পৃষ্ঠা' : 'Ruled Pages',
      icon: Sparkles,
      tint: 'bg-[#F8F1DF] text-[#9A7222] dark:bg-[#3A2E14] dark:text-[#E7C67A]',
      onClick: openNooraniHafezi,
    },
    {
      title: locale === 'bn' ? 'নামাজের সময়' : 'Prayer',
      sub: locale === 'bn' ? '৫ ওয়াক্ত' : 'Live Times',
      icon: Clock,
      tint: 'bg-[#E6F1FA] text-[#1D5B8A] dark:bg-[#162F44] dark:text-[#7CC4FA]',
      onClick: () => navigate({ tab: 'more', sub: 'prayer' }),
    },
    {
      title: locale === 'bn' ? 'কিবলা' : 'Qibla',
      sub: locale === 'bn' ? 'কম্পাস' : 'Compass',
      icon: Compass,
      tint: 'bg-[#F3ECE6] text-[#8B4E24] dark:bg-[#362418] dark:text-[#F1B687]',
      onClick: () => navigate({ tab: 'more', sub: 'qibla' }),
    },
    {
      title: locale === 'bn' ? 'দোয়া ও যিকির' : 'Duas',
      sub: locale === 'bn' ? 'সকাল-সন্ধ্যা' : 'Adhkar',
      icon: HeartHandshake,
      tint: 'bg-[#FCECEF] text-[#9D2E4D] dark:bg-[#3B1823] dark:text-[#F6A5BC]',
      onClick: () => navigate({ tab: 'more', sub: 'dua' }),
    },
    {
      title: locale === 'bn' ? 'হাদিস' : 'Hadith',
      sub: locale === 'bn' ? 'সহীহ সংকলন' : 'Authentic',
      icon: BookMarked,
      tint: 'bg-[#EFEAF8] text-[#5B3A99] dark:bg-[#281E3E] dark:text-[#C5AEF7]',
      onClick: () => navigate({ tab: 'more', sub: 'hadith' }),
    },
    {
      title: locale === 'bn' ? 'কায়দা শিক্ষা' : 'Learn',
      sub: locale === 'bn' ? 'তাজবিদ ও ভয়েস' : 'Qaida & Voice',
      icon: GraduationCap,
      tint: 'bg-[#E7F4F2] text-[#136660] dark:bg-[#143634] dark:text-[#6EE1D8]',
      onClick: () => navigate({ tab: 'more', sub: 'learn' }),
    },
    {
      title: locale === 'bn' ? 'যাকাত' : 'Zakat',
      sub: locale === 'bn' ? 'ক্যালকুলেটর' : 'Calculator',
      icon: Calculator,
      tint: 'bg-[#EEF3E4] text-[#466B1D] dark:bg-[#223215] dark:text-[#AEDB78]',
      onClick: () => navigate({ tab: 'more', sub: 'zakat' }),
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. DOMINANT APP SANCTUARY CARD: Live Next Prayer Countdown + 5-Waqt Interactive Timeline */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] p-5 text-[#FAF8F2] shadow-sm sm:p-6">
        {/* Subtle Architectural Geometric Pattern Accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 text-[#C49A45]/10"
        >
          <polygon
            points="120,10 150,90 230,120 150,150 120,230 90,150 10,120 90,90"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="120" cy="120" r="88" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="56" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative space-y-5">
          {/* Top Location & Islamic Date Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate({ tab: 'more', sub: 'prayer' })}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1 text-xs font-medium text-[#FAF8F2] transition-colors hover:bg-white/15 cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5 text-[#D8C289]" aria-hidden="true" />
              <span>
                {locale === 'bn' ? activeCoords.labelBn : activeCoords.labelEn}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#D8C289]">
              {hijriDate && <span className="font-medium">{hijriDate}</span>}
              {hijriDate && <span aria-hidden="true">·</span>}
              <span className="text-[#D4E6DF]">{formattedDate}</span>
            </div>
          </div>

          {/* Center Focal Point: Next Prayer + Live Countdown */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-medium text-[#C8DDD5]">
                {t.home.greeting} · {locale === 'bn' ? 'পরবর্তী নামাজের ওয়াক্ত' : 'Next Prayer'}
              </div>
              <div className="mt-1 flex items-baseline gap-3">
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {locale === 'bn' ? nextPrayer.nextNameBn : nextPrayer.nextNameEn}
                </h1>
                <span className="text-base font-semibold text-[#E5CF93] tabular-nums sm:text-lg">
                  {formatPrayerHour(nextPrayer.nextTimeFloat, locale)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#C8DDD5] tabular-nums">
                <span>
                  {locale === 'bn' ? 'সেহরি শেষ: ' : 'Sehri: '}
                  <strong className="font-semibold text-white">
                    {formatPrayerHour(prayerTimes.sehriEnd, locale)}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {locale === 'bn' ? 'ইফতার: ' : 'Iftar: '}
                  <strong className="font-semibold text-white">
                    {formatPrayerHour(prayerTimes.iftar, locale)}
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-black/15 px-4 py-3 sm:flex-col sm:items-end sm:justify-center sm:px-5">
              <span className="text-[11px] font-medium text-[#D8C289]">
                {locale === 'bn' ? 'ওয়াক্ত শুরু হতে বাকি' : 'Time Remaining'}
              </span>
              <span className="font-display text-2xl font-bold tracking-tight text-white tabular-nums sm:text-3xl">
                {formatCountdown(nextPrayer.remainingSeconds, locale)}
              </span>
            </div>
          </div>

          {/* Interactive 5-Waqt Prayer Timeline Bar */}
          <div className="grid grid-cols-5 gap-1.5 border-t border-white/15 pt-4 sm:gap-2.5">
            {fiveWaqts.map((w) => {
              const isUpcoming = nextPrayer.nextWaqt === w.key;
              const status = todayIbadah[w.key];
              const isPrayed = status === 'prayed' || status === 'qaza_done';
              return (
                <button
                  key={w.key}
                  type="button"
                  onClick={() =>
                    setSalatStatus(today, w.key, isPrayed ? 'unmarked' : 'prayed')
                  }
                  aria-pressed={isPrayed}
                  title={
                    locale === 'bn'
                      ? 'ট্যাপ করে নামাজ আদায়ের টিক দিন'
                      : 'Tap to mark prayer completed'
                  }
                  className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl border px-1 py-2 text-center transition-colors cursor-pointer ${
                    isPrayed
                      ? 'border-[#D8C289]/60 bg-[#FAF8F2] text-[#0B3D32]'
                      : isUpcoming
                      ? 'border-[#D8C289] bg-white/15 text-white'
                      : 'border-white/12 bg-white/6 text-[#E4F0EB] hover:bg-white/12'
                  }`}
                >
                  <div className="flex items-center gap-1 text-[11px] font-semibold sm:text-xs">
                    {isPrayed && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                    <span>{locale === 'bn' ? w.labelBn : w.labelEn}</span>
                  </div>
                  <div
                    className={`mt-1 text-[11px] font-medium tabular-nums sm:text-xs ${
                      isPrayed ? 'text-[#145A46]' : isUpcoming ? 'text-[#E5CF93]' : 'text-[#C8DDD5]'
                    }`}
                  >
                    {formatCompactTime(w.hour, locale)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. CONTINUE READING & NOORANI HAFEZI QUICK BAR */}
      <SurfaceCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-[var(--brand-primary)]">
              {state.lastRead
                ? locale === 'bn'
                  ? `সর্বশেষ পাঠ · পারা ${toBengaliDigits(state.lastRead.juz)} · পৃষ্ঠা ${toBengaliDigits(state.lastRead.page)}`
                  : `Last Read · Juz ${state.lastRead.juz} · Page ${state.lastRead.page}`
                : locale === 'bn'
                ? 'কোরআন তিলাওয়াত শুরু করুন'
                : 'Begin Reading the Quran'}
            </div>
            <h2 className="mt-0.5 truncate text-base font-bold text-[var(--text-main)] sm:text-lg">
              {state.lastRead
                ? locale === 'bn'
                  ? `${state.lastRead.surahNameBn} — আয়াত ${toBengaliDigits(state.lastRead.ayahNumber)}`
                  : `${state.lastRead.surahNameEn} — Ayah ${state.lastRead.ayahNumber}`
                : locale === 'bn'
                ? 'সূরা আল-ফাতিহা (পৃষ্ঠা ১)'
                : 'Surah Al-Fatiha (Page 1)'}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              state.lastRead
                ? openSurah(state.lastRead.surahNumber, state.lastRead.ayahNumber)
                : openSurah(1)
            }
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'bn' ? 'পড়া চালিয়ে যান' : 'Continue'}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={openNooraniHafezi}>
            <Sparkles className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
            <span>{locale === 'bn' ? 'নূরানী হাফিজি' : 'Noorani Page'}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              playSurahAyah(state.lastRead?.surahNumber ?? 67, state.lastRead?.ayahNumber ?? 1)
            }
            aria-label={locale === 'bn' ? 'তিলাওয়াত শুনুন' : 'Listen recitation'}
          >
            <Play className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>{locale === 'bn' ? 'শুনুন' : 'Listen'}</span>
          </Button>
        </div>
      </SurfaceCard>

      {/* Install NOOR on Phone Card (auto-hides once installed in standalone mode) */}
      <PWAInstallButton variant="card" />

      {/* 3. NATIVE APP FEATURE LAUNCHER GRID (4x2 Mobile, 4x2 / 8x1 Desktop) */}
      <section className="space-y-3">
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5 lg:grid-cols-8">
          {primaryApps.map((app) => {
            const Icon = app.icon;
            return (
              <button
                key={app.title}
                type="button"
                onClick={app.onClick}
                className="group flex min-h-[96px] flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-3 text-center transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]/40 cursor-pointer"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${app.tint}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="mt-2 max-w-full truncate text-xs font-semibold text-[var(--text-main)]">
                  {app.title}
                </span>
                <span className="mt-0.5 hidden max-w-full truncate text-[10px] text-[var(--text-muted)] sm:block">
                  {app.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Compact Tool Strip */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {[
            {
              label: locale === 'bn' ? 'হজ ও ওমরাহ গাইড' : 'Hajj & Umrah Guide',
              icon: MapPin,
              onClick: () => navigate({ tab: 'more', sub: 'hajj' }),
            },
            {
              label: locale === 'bn' ? 'রমজান ৩০ দিন' : '30-Day Ramadan',
              icon: MoonStar,
              onClick: () => navigate({ tab: 'more', sub: 'ramadan' }),
            },
            {
              label: locale === 'bn' ? 'নামাজ ও সাহু সিজদা' : 'Salah & Sahu Guide',
              icon: ListChecks,
              onClick: () => navigate({ tab: 'more', sub: 'namaz-guide' }),
            },
            {
              label: locale === 'bn' ? 'ডিজিটাল তাসবীহ' : 'Digital Tasbih',
              icon: Sparkles,
              onClick: () => navigate({ tab: 'more', sub: 'tasbih' }),
            },
            {
              label: locale === 'bn' ? 'আল্লাহর ৯৯ নাম' : '99 Names',
              icon: Sparkles,
              onClick: () => navigate({ tab: 'more', sub: 'asma' }),
            },
            {
              label: locale === 'bn' ? 'কাছাকাছি মসজিদ' : 'Nearby Mosques',
              icon: MapPin,
              onClick: () => navigate({ tab: 'more', sub: 'mosques' }),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] cursor-pointer"
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. TWO-COLUMN APP PULSE: Worship Ring & Habits + Daily Hadith/Dua */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Today's Worship Progress Ring, Streak & Quick Habits */}
        <SurfaceCard className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {/* Tactile Progress Ring */}
                <div className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center">
                  <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="36"
                      cy="36"
                      r={ringRadius}
                      fill="none"
                      stroke="var(--border-subtle)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="36"
                      cy="36"
                      r={ringRadius}
                      fill="none"
                      stroke="var(--brand-primary)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringDashOffset}
                      style={{ transition: 'stroke-dashoffset 220ms ease' }}
                    />
                  </svg>
                  <span className="absolute text-sm font-bold text-[var(--text-main)] tabular-nums">
                    {locale === 'bn'
                      ? `${toBengaliDigits(salatSummary.todayPrayed)}/৫`
                      : `${salatSummary.todayPrayed}/5`}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? 'আজকের ইবাদত ও আমল' : "Today's Worship Pulse"}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-gold)]">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      {locale === 'bn'
                        ? `${toBengaliDigits(streakStats.currentStreakDays)} দিন একটানা কোরআন`
                        : `${streakStats.currentStreakDays}d Quran streak`}
                    </span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                    <span>
                      {locale === 'bn'
                        ? `বাকি কাজা ${toBengaliDigits(salatSummary.qazaTotalRemaining)}`
                        : `${salatSummary.qazaTotalRemaining} Qaza left`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <ul className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-2">
              {state.amalHabits.slice(0, 3).map((habit) => {
                const checked = todayLogs.includes(habit.id);
                return (
                  <li key={habit.id} className="py-2 first:pt-1 last:pb-0">
                    <button
                      type="button"
                      onClick={() => toggleHabitToday(habit.id)}
                      aria-pressed={checked}
                      className="flex min-h-[40px] w-full items-center gap-3 text-left cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          checked
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                            : 'border-[var(--border-strong)] bg-[var(--bg-canvas)]'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span
                        className={`text-sm ${
                          checked
                            ? 'text-[var(--text-muted)] line-through'
                            : 'text-[var(--text-main)]'
                        }`}
                      >
                        {locale === 'bn' ? habit.labelBn : habit.labelEn}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              {locale === 'bn'
                ? `আজকের তাসবিহ: ${toBengaliDigits(todayIbadah.tasbihCount)} বার`
                : `Today's Tasbih: ${todayIbadah.tasbihCount}`}
            </span>
            <Button variant="ghost" size="sm" onClick={() => navigate({ tab: 'amal' })}>
              <span>{locale === 'bn' ? 'কাজা ও সম্পূর্ণ আমল' : 'Qaza & Full Amal'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </SurfaceCard>

        {/* Right: Daily Selected Hadith & Dua Switcher Card */}
        <SurfaceCard className="flex flex-col justify-between lg:col-span-6">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label={locale === 'bn' ? 'আজকের পাঠ' : 'Daily reflection'}
                className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={dailyCardTab === 'hadith'}
                  onClick={() => setDailyCardTab('hadith')}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    dailyCardTab === 'hadith'
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {locale === 'bn' ? 'আজকের হাদিস' : 'Daily Hadith'}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={dailyCardTab === 'dua'}
                  onClick={() => setDailyCardTab('dua')}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    dailyCardTab === 'dua'
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {locale === 'bn' ? 'আজকের দোয়া' : 'Daily Dua'}
                </button>
              </div>

              <span className="truncate text-xs font-medium text-[var(--brand-primary)]">
                {dailyCardTab === 'hadith'
                  ? locale === 'bn'
                    ? dailyHadith.gradeBn
                    : dailyHadith.gradeEn
                  : locale === 'bn'
                  ? dailyDua.sourceBn
                  : dailyDua.sourceEn}
              </span>
            </div>

            {dailyCardTab === 'hadith' ? (
              <div className="space-y-3">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic-quran rounded-2xl bg-[var(--bg-canvas)] px-4 py-3 text-right text-xl leading-[2] text-[var(--text-main)]"
                >
                  {dailyHadith.arabic}
                </p>
                <p className="text-sm leading-relaxed text-[var(--text-main)]">
                  {locale === 'bn' ? dailyHadith.translationBn : dailyHadith.translationEn}
                </p>
                <div className="text-xs text-[var(--text-muted)]">
                  {locale === 'bn'
                    ? `${dailyHadith.narratorBn} · ${dailyHadith.sourceBn}`
                    : `${dailyHadith.narratorEn} · ${dailyHadith.sourceEn}`}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-sm font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? dailyDua.titleBn : dailyDua.titleEn}
                </div>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic-quran rounded-2xl bg-[var(--bg-canvas)] px-4 py-3 text-right text-xl leading-[2] text-[var(--text-main)]"
                >
                  {dailyDua.arabic}
                </p>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {locale === 'bn' ? dailyDua.meaningBn : dailyDua.meaningEn}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
            {dailyCardTab === 'hadith' ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setHadithShift((prev) => prev + 1)}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'bn' ? 'পরের হাদিস' : 'Next Hadith'}</span>
              </Button>
            ) : (
              <span />
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                navigate({
                  tab: 'more',
                  sub: dailyCardTab === 'hadith' ? 'hadith' : 'dua',
                })
              }
            >
              <span>
                {dailyCardTab === 'hadith'
                  ? locale === 'bn'
                    ? 'সিহাহ সিত্তাহ হাদিস'
                    : 'All Hadiths'
                  : locale === 'bn'
                  ? 'সব দোয়া ও ৬ কালিমা'
                  : 'All Duas & Kalimas'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </SurfaceCard>
      </div>

      {/* 5. TIME-AWARE REGULAR SURAHS */}
      <RegularSurahsSection compact />
    </div>
  );
}
