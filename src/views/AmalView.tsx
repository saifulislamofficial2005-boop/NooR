import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Flame,
  HandHeart,
  Lock,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp, type DailyBooleanField } from '../context/AppContext';
import { getTodayDateKey } from '../state/guestStore';
import {
  createEmptyDailyIbadahEntry,
  type SalatStatus,
  type SalatWaqt,
} from '../shared/validation';
import {
  ALL_TRACKED_WAQTS,
  computeQuranAndIbadahStreaks,
  computeSalatAndQazaSummary,
  countPrayedFardForDay,
  FARD_WAQTS,
  getRecentDateKeys,
  shiftDateKey,
} from '../shared/ibadahStats';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

type AmalSubTab = 'today' | 'qaza' | 'tasbih' | 'history';

const WAQT_META: Record<
  SalatWaqt,
  { bn: string; en: string; ar: string; rakatBn: string; rakatEn: string }
> = {
  fajr: { bn: 'ফজর', en: 'Fajr', ar: 'الفجر', rakatBn: '২ রাকাত ফরজ', rakatEn: '2 Fard' },
  dhuhr: { bn: 'যোহর', en: 'Dhuhr', ar: 'الظهر', rakatBn: '৪ রাকাত ফরজ', rakatEn: '4 Fard' },
  asr: { bn: 'আসর', en: 'Asr', ar: 'العصر', rakatBn: '৪ রাকাত ফরজ', rakatEn: '4 Fard' },
  maghrib: { bn: 'মাগরিব', en: 'Maghrib', ar: 'المغرب', rakatBn: '৩ রাকাত ফরজ', rakatEn: '3 Fard' },
  isha: { bn: 'এশা', en: 'Isha', ar: 'العشاء', rakatBn: '৪ রাকাত ফরজ', rakatEn: '4 Fard' },
  witr: { bn: 'বিতর', en: 'Witr', ar: 'الوتر', rakatBn: '৩ রাকাত ওয়াজিব', rakatEn: '3 Wajib' },
};

const TASBIH_PRESETS = [
  {
    id: 'subhanallah',
    ar: 'سُبْحَانَ اللَّهِ',
    bn: 'সুবহানাল্লাহ',
    en: 'SubhanAllah',
    target: 33,
  },
  {
    id: 'alhamdulillah',
    ar: 'الْحَمْدُ لِلَّهِ',
    bn: 'আলহামদুলিল্লাহ',
    en: 'Alhamdulillah',
    target: 33,
  },
  {
    id: 'allahuakbar',
    ar: 'اللَّهُ أَكْبَرُ',
    bn: 'আল্লাহু আকবার',
    en: 'Allahu Akbar',
    target: 34,
  },
  {
    id: 'istighfar',
    ar: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    bn: 'আস্তাগফিরুল্লাহাল আজিম',
    en: 'Astaghfirullah al-Azim',
    target: 100,
  },
  {
    id: 'durood',
    ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    bn: 'দরুদ শরিফ',
    en: 'Salawat / Durood',
    target: 100,
  },
] as const;

export function AmalView() {
  const {
    t,
    locale,
    state,
    cloudUser,
    syncStatus,
    signInWithGoogle,
    setSalatStatus,
    toggleDailyIbadahFlag,
    incrementTasbih,
    resetTasbih,
    updateQazaLedger,
    applyLifetimeQazaEstimate,
    repayQazaPrayer,
    toggleHabitToday,
    addCustomHabit,
    removeHabit,
    resetTodayHabits,
    pushToast,
  } = useApp();

  const today = getTodayDateKey();
  const [activeTab, setActiveTab] = useState<AmalSubTab>('today');
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [newHabitText, setNewHabitText] = useState('');

  // Lifetime Qaza Estimator Inputs
  const [estYears, setEstYears] = useState<string>('1');
  const [estMonths, setEstMonths] = useState<string>('0');
  const [estDays, setEstDays] = useState<string>('0');
  const [estIncludeWitr, setEstIncludeWitr] = useState<boolean>(true);

  // Digital Tasbih local cycle counter
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [cycleCount, setCycleCount] = useState(0);

  const dayEntry = state.dailyIbadah[selectedDate] ?? createEmptyDailyIbadahEntry(selectedDate);
  const completedHabitIds = state.amalLogs[selectedDate] ?? [];

  const streakStats = useMemo(
    () => computeQuranAndIbadahStreaks(state.dailyIbadah, today),
    [state.dailyIbadah, today]
  );

  const salatSummary = useMemo(
    () => computeSalatAndQazaSummary(state.dailyIbadah, state.qazaLedger, today),
    [state.dailyIbadah, state.qazaLedger, today]
  );

  const recent14Days = useMemo(() => getRecentDateKeys(14, today).reverse(), [today]);

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitText.trim()) return;
    addCustomHabit(newHabitText);
    setNewHabitText('');
  };

  const handleApplyQazaEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    const y = Number(estYears) || 0;
    const m = Number(estMonths) || 0;
    const d = Number(estDays) || 0;
    if (y === 0 && m === 0 && d === 0) {
      pushToast(
        locale === 'bn'
          ? 'অন্তত বছর, মাস বা দিনের সংখ্যা লিখুন।'
          : 'Enter at least years, months, or days.',
        'error'
      );
      return;
    }
    applyLifetimeQazaEstimate(y, m, d, estIncludeWitr);
    pushToast(
      locale === 'bn'
        ? 'আপনার জীবনের কাজা নামাজের হিসাব সংরক্ষিত হয়েছে। আল্লাহ আদায়ের তাওফিক দান করুন।'
        : 'Lifetime Qaza estimate saved. May Allah make repayment easy for you.',
      'success'
    );
  };

  const activePreset = TASBIH_PRESETS[selectedPresetIdx] ?? TASBIH_PRESETS[0];

  const handleTasbihTap = () => {
    incrementTasbih(today, 1);
    setCycleCount((prev) => {
      const next = prev + 1;
      if (next >= activePreset.target) {
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate(30);
          } catch {
            // ignore unsupported vibration
          }
        }
        return 0;
      }
      return next;
    });
  };

  const tabs: Array<{
    id: AmalSubTab;
    bn: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'today', bn: 'নামাজ ও দৈনিক আমল', en: 'Salat & Daily', icon: CheckCircle2 },
    { id: 'qaza', bn: 'কাজা নামাজ হিসাব', en: 'Lifetime Qaza', icon: Calculator },
    { id: 'tasbih', bn: 'তাসবিহ কাউন্টার', en: 'Tasbih', icon: Sparkles },
    { id: 'history', bn: 'দৈনিক রিপোর্ট ও স্ট্রিক', en: 'Streaks & Report', icon: BarChart3 },
  ];

  const ibadahQuickItems: Array<{
    field: DailyBooleanField;
    bn: string;
    en: string;
    subBn: string;
    subEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      field: 'quranRead',
      bn: 'কোরআন তিলাওয়াত',
      en: 'Quran Recitation',
      subBn: 'কোরআন খুললে স্বয়ংক্রিয়ভাবে যুক্ত হয়',
      subEn: 'Auto-logged when you read Quran',
      icon: BookOpen,
    },
    {
      field: 'hadithRead',
      bn: 'হাদিস পাঠ ও আমল',
      en: 'Hadith Reading',
      subBn: 'দৈনিক অন্তত ১টি হাদিস পড়া',
      subEn: 'Read at least 1 authentic hadith',
      icon: BookMarked,
    },
    {
      field: 'zikrDone',
      bn: 'সকাল ও সন্ধ্যার যিকির',
      en: 'Morning & Evening Zikr',
      subBn: 'মাসনুন দোয়া ও আযকার',
      subEn: 'Daily Sunnah Adhkar',
      icon: Sparkles,
    },
    {
      field: 'tahajjud',
      bn: 'তাহাজ্জুদ নামাজ',
      en: 'Tahajjud Prayer',
      subBn: 'শেষ রাতের নফল নামাজ',
      subEn: 'Late night voluntary prayer',
      icon: Moon,
    },
    {
      field: 'duha',
      bn: 'ইশরাক / চাশত (দুহা)',
      en: 'Ishraq / Duha Prayer',
      subBn: 'সকালের নফল নামাজ',
      subEn: 'Forenoon voluntary prayer',
      icon: Sun,
    },
    {
      field: 'sadaqahDone',
      bn: 'সদকা / দান',
      en: 'Sadaqah / Charity',
      subBn: 'সাধ্য অনুযায়ী দান বা ভালো কাজ',
      subEn: 'Any charity or good deed',
      icon: HandHeart,
    },
    {
      field: 'fastingDone',
      bn: 'নফল / ফরজ রোজা',
      en: 'Fasting (Sawm)',
      subBn: 'সোম-বৃহস্পতি বা আইয়ামে বীজ',
      subEn: 'Obligatory or Sunnah fast',
      icon: Calendar,
    },
  ];

  const isSelectedToday = selectedDate === today;

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'নামাজ, কাজা ও দৈনিক আমল হিসাব' : 'Salat, Qaza & Daily Ibadah'}
        subtitle={
          locale === 'bn'
            ? '৫ ওয়াক্ত নামাজ, জীবনের কাজা নামাজ ক্যালকুলেটর, কোরআন স্ট্রিক, হাদিস ও দৈনিক আমলের সম্পূর্ণ ব্যক্তিগত হিসাব।'
            : 'Complete private tracker for 5 daily prayers, lifetime Qaza calculator, Quran reading streak, Hadith, Tasbih, and daily worship.'
        }
      />

      {/* Top KPI Summary Strip (Zero-pill crisp metric cards) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SurfaceCard className="p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {locale === 'bn' ? 'আজকের ফরজ নামাজ' : "Today's Fard Salat"}
          </div>
          <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--brand-primary)]">
            {salatSummary.todayPrayed} / 5
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {salatSummary.todayMissed > 0
              ? locale === 'bn'
                ? `${salatSummary.todayMissed} ওয়াক্ত কাজা যুক্ত হয়েছে`
                : `${salatSummary.todayMissed} added to Qaza`
              : locale === 'bn'
              ? 'আলহামদুলিল্লাহ, নিয়মিত থাকুন'
              : 'Stay consistent today'}
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
            <Flame className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
            <span>{locale === 'bn' ? 'কোরআন তিলাওয়াত স্ট্রিক' : 'Quran Reading Streak'}</span>
          </div>
          <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--text-main)]">
            {streakStats.currentStreakDays} {locale === 'bn' ? 'দিন' : 'days'}
          </div>
          <div className="mt-0.5 tabular-nums text-[11px] text-[var(--text-secondary)]">
            {locale === 'bn'
              ? `গত ৩০ দিনে ${streakStats.last30DaysCount} দিন পাঠ`
              : `${streakStats.last30DaysCount} days in last 30d`}
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {locale === 'bn' ? 'বাকি কাজা নামাজ' : 'Remaining Qaza'}
          </div>
          <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--accent-gold)]">
            {salatSummary.qazaTotalRemaining.toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US')}
          </div>
          <div className="mt-0.5 tabular-nums text-[11px] text-[var(--text-secondary)]">
            {locale === 'bn'
              ? `আদায় হয়েছে: ${salatSummary.qazaCompletedTotal}`
              : `Repaid: ${salatSummary.qazaCompletedTotal}`}
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {locale === 'bn' ? 'আজকের তাসবিহ' : "Today's Tasbih"}
          </div>
          <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--text-main)]">
            {(state.dailyIbadah[today]?.tasbihCount ?? 0).toLocaleString(
              locale === 'bn' ? 'bn-BD' : 'en-US'
            )}
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {cloudUser
              ? locale === 'bn'
                ? syncStatus === 'syncing'
                  ? 'ক্লাউডে সিঙ্ক হচ্ছে...'
                  : 'Google অ্যাকাউন্টে সুরক্ষিত'
                : syncStatus === 'syncing'
                ? 'Syncing to cloud...'
                : 'Backed up to Google'
              : locale === 'bn'
              ? 'লোকাল ডিভাইসে সংরক্ষিত'
              : 'Saved locally on device'}
          </div>
        </SurfaceCard>
      </div>

      {/* Optional Google Account Cloud Sync Banner if Guest */}
      {!cloudUser && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-4 py-3.5 text-xs sm:text-sm">
          <div className="flex items-start gap-2.5 min-w-0">
            <Cloud
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
              aria-hidden="true"
            />
            <p className="text-[var(--text-main)] leading-relaxed">
              {locale === 'bn'
                ? 'Gmail অ্যাকাউন্ট দিয়ে সাইন-ইন করলে আপনার নামাজ, জীবনের কাজা হিসাব, কোরআন স্ট্রিক ও বুকমার্ক ক্লাউডে নিরাপদ থাকবে—ফোন হারালেও ডেটা হারাবে না।'
                : 'Sign in with Gmail to securely back up your prayers, lifetime Qaza count, Quran streaks, and bookmarks across devices.'}
            </p>
          </div>
          <Button size="sm" onClick={() => void signInWithGoogle()}>
            <span>{locale === 'bn' ? 'Google দিয়ে লগইন করুন' : 'Sign in with Google'}</span>
          </Button>
        </div>
      )}

      {/* 4-Tab Sub Navigation */}
      <div
        role="tablist"
        aria-label={locale === 'bn' ? 'আমল বিভাগ' : 'Ibadah sections'}
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer sm:text-sm ${
                active
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{locale === 'bn' ? tab.bn : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: DAILY 5-WAQT SALAT + IBADAH + CUSTOM HABITS                    */}
      {/* ===================================================================== */}
      {activeTab === 'today' && (
        <div className="space-y-6">
          {/* Date Selector Strip */}
          <SurfaceCard className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
                aria-label={locale === 'bn' ? 'আগের দিন' : 'Previous day'}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:bg-[var(--brand-soft)] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="px-2">
                <div className="tabular-nums text-sm font-bold text-[var(--text-main)]">
                  {isSelectedToday
                    ? locale === 'bn'
                      ? `আজ (${selectedDate})`
                      : `Today (${selectedDate})`
                    : selectedDate}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {locale === 'bn'
                    ? 'যেকোনো দিনের নামাজ ও আমল হিসাব আপডেট করুন'
                    : 'Log or update prayers and worship for any date'}
                </div>
              </div>
              <button
                type="button"
                disabled={isSelectedToday}
                onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
                aria-label={locale === 'bn' ? 'পরের দিন' : 'Next day'}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:bg-[var(--brand-soft)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {!isSelectedToday && (
              <Button variant="secondary" size="sm" onClick={() => setSelectedDate(today)}>
                {locale === 'bn' ? 'আজকে ফিরুন' : 'Back to Today'}
              </Button>
            )}
          </SurfaceCard>

          {/* 5-Waqt Fard Salat + Witr Interactive Tracker */}
          <SurfaceCard className="p-0 sm:p-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? '৫ ওয়াক্ত ফরজ নামাজ ও বিতর' : '5 Daily Fard Prayers & Witr'}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {locale === 'bn'
                    ? 'কোনো ওয়াক্ত “মিস হয়েছে” চাপলে সেটি স্বয়ংক্রিয়ভাবে আপনার কাজা নামাজ হিসাবে যুক্ত হবে।'
                    : 'Marking any prayer as Missed automatically adds it to your Qaza ledger.'}
                </p>
              </div>
              <span className="tabular-nums text-sm font-bold text-[var(--brand-primary)]">
                {countPrayedFardForDay(dayEntry)} / 5
              </span>
            </div>

            <ul className="divide-y divide-[var(--border-subtle)]">
              {ALL_TRACKED_WAQTS.map((waqt) => {
                const meta = WAQT_META[waqt];
                const status: SalatStatus = dayEntry[waqt];
                return (
                  <li
                    key={waqt}
                    className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic-indopak flex h-10 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-sm font-bold text-[var(--brand-primary)]"
                      >
                        {meta.ar}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--text-main)]">
                          {locale === 'bn' ? meta.bn : meta.en}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {locale === 'bn' ? meta.rakatBn : meta.rakatEn}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center">
                      <button
                        type="button"
                        onClick={() =>
                          setSalatStatus(
                            selectedDate,
                            waqt,
                            status === 'prayed' ? 'unmarked' : 'prayed'
                          )
                        }
                        className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                          status === 'prayed'
                            ? 'border-[var(--status-success)] bg-[var(--status-success)] text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--status-success)]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === 'bn' ? 'আদায়' : 'Prayed'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setSalatStatus(
                            selectedDate,
                            waqt,
                            status === 'qaza_done' ? 'unmarked' : 'qaza_done'
                          )
                        }
                        className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                          status === 'qaza_done'
                            ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)] text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]'
                        }`}
                      >
                        <span>{locale === 'bn' ? 'কাজা আদায়' : 'Qaza Paid'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setSalatStatus(
                            selectedDate,
                            waqt,
                            status === 'missed' ? 'unmarked' : 'missed'
                          )
                        }
                        className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                          status === 'missed'
                            ? 'border-[var(--status-error)] bg-[var(--status-error)] text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--status-error)]'
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === 'bn' ? 'মিস' : 'Missed'}</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </SurfaceCard>

          {/* Daily Ibadah Grid (Quran, Hadith, Zikr, Tahajjud, Duha, Sadaqah, Fasting) */}
          <SurfaceCard className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {locale === 'bn'
                  ? 'কোরআন, হাদিস, নফল ও অন্যান্য দৈনিক আমল'
                  : 'Quran, Hadith, Nafl & Daily Worship'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? 'প্রতিদিন কোরআন পড়লে, হাদিস পড়লে বা যিকির করলে এখানে টিক দিয়ে আপনার ধারাবাহিকতা (স্ট্রিক) ধরে রাখুন।'
                  : 'Check off Quran, Hadith, Zikr, voluntary prayers, charity, and fasting to build steady daily habits.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ibadahQuickItems.map((item) => {
                const Icon = item.icon;
                const active = dayEntry[item.field];
                return (
                  <button
                    key={item.field}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDailyIbadahFlag(selectedDate, item.field)}
                    className={`flex min-h-[68px] items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/75'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]/60'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Icon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          active ? 'text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--text-main)]">
                          {locale === 'bn' ? item.bn : item.en}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {locale === 'bn' ? item.subBn : item.subEn}
                        </div>
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </SurfaceCard>

          {/* Personal Custom Habits List */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {locale === 'bn' ? 'ব্যক্তিগত আমলের তালিকা' : 'Custom Personal Checklist'}
              </h2>
              {isSelectedToday && completedHabitIds.length > 0 && (
                <Button variant="ghost" size="sm" onClick={resetTodayHabits}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.amal.resetTodayButton}</span>
                </Button>
              )}
            </div>

            <form onSubmit={handleAddHabit} className="flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="new-amal-input" className="sr-only">
                {t.amal.addHabitPlaceholder}
              </label>
              <input
                id="new-amal-input"
                type="text"
                maxLength={80}
                value={newHabitText}
                onChange={(e) => setNewHabitText(e.target.value)}
                placeholder={t.amal.addHabitPlaceholder}
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
              <Button type="submit" disabled={!newHabitText.trim()}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t.amal.addHabitButton}</span>
              </Button>
            </form>

            <ul className="divide-y divide-[var(--border-subtle)]">
              {state.amalHabits.map((habit) => {
                const checked = (state.amalLogs[today] ?? []).includes(habit.id);
                const label = locale === 'bn' ? habit.labelBn : habit.labelEn;
                return (
                  <li
                    key={habit.id}
                    className="flex min-h-[54px] items-center justify-between gap-3 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleHabitToday(habit.id)}
                      aria-pressed={checked}
                      className="flex min-h-[40px] flex-1 items-center gap-3 text-left cursor-pointer"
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
                        className={`text-sm font-medium ${
                          checked ? 'text-[var(--text-muted)] line-through' : 'text-[var(--text-main)]'
                        }`}
                      >
                        {label}
                      </span>
                    </button>

                    {!habit.isDefault && (
                      <button
                        type="button"
                        onClick={() => removeHabit(habit.id)}
                        aria-label={`${t.common.delete}: ${label}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--status-error-soft)] hover:text-[var(--status-error)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.amal.respectfulNote}</span>
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: LIFETIME QAZA PRAYER CALCULATOR & REPAYMENT TRACKER            */}
      {/* ===================================================================== */}
      {activeTab === 'qaza' && (
        <div className="space-y-6">
          {/* Lifetime Qaza Estimator Card */}
          <SurfaceCard className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {locale === 'bn'
                  ? 'জীবনের মিস হওয়া (কাজা-ই-উমরি) নামাজ ক্যালকুলেটর'
                  : 'Lifetime Missed Prayers (Qaza-e-Umri) Calculator'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? 'বালেগ হওয়ার পর থেকে আনুমানিক কত বছর, মাস বা দিন নামাজ ছুটে গেছে তা লিখুন। প্রতিদিনের নামাজ ট্র্যাকারে কোনো ওয়াক্ত মিস হলে সেটিও স্বয়ংক্রিয়ভাবে এখানে যোগ হবে।'
                  : 'Estimate the years, months, or days of missed prayers since puberty. Any prayer marked Missed in the daily tracker also adds here automatically.'}
              </p>
            </div>

            <form onSubmit={handleApplyQazaEstimate} className="space-y-4">
              <div className="grid grid-cols-3 gap-3 max-w-lg">
                <div>
                  <label
                    htmlFor="qaza-years"
                    className="mb-1 block text-xs font-medium text-[var(--text-main)]"
                  >
                    {locale === 'bn' ? 'বছর (Years)' : 'Years'}
                  </label>
                  <input
                    id="qaza-years"
                    type="number"
                    min={0}
                    max={80}
                    value={estYears}
                    onChange={(e) => setEstYears(e.target.value)}
                    className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="qaza-months"
                    className="mb-1 block text-xs font-medium text-[var(--text-main)]"
                  >
                    {locale === 'bn' ? 'মাস (Months)' : 'Months'}
                  </label>
                  <input
                    id="qaza-months"
                    type="number"
                    min={0}
                    max={11}
                    value={estMonths}
                    onChange={(e) => setEstMonths(e.target.value)}
                    className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="qaza-days"
                    className="mb-1 block text-xs font-medium text-[var(--text-main)]"
                  >
                    {locale === 'bn' ? 'দিন (Days)' : 'Days'}
                  </label>
                  <input
                    id="qaza-days"
                    type="number"
                    min={0}
                    max={30}
                    value={estDays}
                    onChange={(e) => setEstDays(e.target.value)}
                    className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={estIncludeWitr}
                  onChange={(e) => setEstIncludeWitr(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                <span>
                  {locale === 'bn'
                    ? 'হানাফি মাযহাব অনুযায়ী ওয়াজিব বিতর নামাজও কাজা হিসাবে যুক্ত করুন'
                    : 'Include Witr prayer in Qaza calculation (Hanafi school)'}
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit">
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'কাজা হিসাব তৈরি ও সেভ করুন' : 'Calculate & Save Qaza'}</span>
                </Button>
                <span className="tabular-nums text-xs text-[var(--text-muted)]">
                  {locale === 'bn'
                    ? `প্রাক্কলিত মোট দিন: ${Math.round(
                        (Number(estYears) || 0) * 365 +
                          (Number(estMonths) || 0) * 30 +
                          (Number(estDays) || 0)
                      )} দিন`
                    : `Estimated total: ${Math.round(
                        (Number(estYears) || 0) * 365 +
                          (Number(estMonths) || 0) * 30 +
                          (Number(estDays) || 0)
                      )} days`}
                </span>
              </div>
            </form>
          </SurfaceCard>

          {/* Qaza Progress & Completion Plan */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? 'ওয়াক্তভিত্তিক কাজা আদায় বোর্ড' : 'Per-Waqt Qaza Repayment Board'}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {salatSummary.estimatedDaysAtOnePerWaqt > 0
                    ? locale === 'bn'
                      ? `প্রতি ওয়াক্ত ফরজ নামাজের সাথে ১ ওয়াক্ত কাজা আদায় করলে আনুমানিক ${salatSummary.estimatedDaysAtOnePerWaqt.toLocaleString('bn-BD')} দিনে সব কাজা শেষ হবে।`
                      : `Praying 1 Qaza alongside each daily prayer will complete your ledger in ~${salatSummary.estimatedDaysAtOnePerWaqt.toLocaleString('en-US')} days.`
                    : locale === 'bn'
                    ? 'এই মুহূর্তে কোনো বাকি কাজা নামাজ নেই। আলহামদুলিল্লাহ!'
                    : 'No remaining Qaza prayers recorded right now. Alhamdulillah!'}
                </p>
              </div>
              <span className="tabular-nums text-sm font-bold text-[var(--brand-primary)]">
                {salatSummary.qazaCompletionPct}% {locale === 'bn' ? 'সম্পন্ন' : 'Repaid'}
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
              <div
                className="h-full rounded-full bg-[var(--brand-primary)] transition-all"
                style={{ width: `${salatSummary.qazaCompletionPct}%` }}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_TRACKED_WAQTS.map((waqt) => {
                const meta = WAQT_META[waqt];
                const remaining = state.qazaLedger[waqt];
                return (
                  <div
                    key={waqt}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[var(--text-main)]">
                          {locale === 'bn' ? meta.bn : meta.en}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {locale === 'bn' ? meta.rakatBn : meta.rakatEn}
                        </div>
                      </div>
                      <span className="tabular-nums text-xl font-bold text-[var(--brand-primary)]">
                        {remaining.toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US')}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <Button
                        size="sm"
                        disabled={remaining <= 0}
                        onClick={() => {
                          repayQazaPrayer(waqt, 1);
                          pushToast(
                            locale === 'bn'
                              ? `১ ওয়াক্ত ${meta.bn} কাজা আদায় হিসাব হয়েছে।`
                              : `Recorded 1 ${meta.en} Qaza prayer repaid.`,
                            'success'
                          );
                        }}
                        className="flex-1"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === 'bn' ? '১টি আদায় করেছি' : 'Paid 1 Qaza'}</span>
                      </Button>

                      <button
                        type="button"
                        onClick={() =>
                          updateQazaLedger({ [waqt]: Math.min(50000, remaining + 1) })
                        }
                        aria-label={locale === 'bn' ? '১টি যোগ করুন' : 'Add 1 missed'}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: DIGITAL TASBIH COUNTER                                         */}
      {/* ===================================================================== */}
      {activeTab === 'tasbih' && (
        <SurfaceCard className="mx-auto max-w-xl space-y-5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {TASBIH_PRESETS.map((preset, idx) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSelectedPresetIdx(idx);
                  setCycleCount(0);
                }}
                className={`min-h-[36px] rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  selectedPresetIdx === idx
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {locale === 'bn' ? preset.bn : preset.en}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-4">
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic-noorani text-3xl text-[var(--brand-primary)]"
            >
              {activePreset.ar}
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
              {locale === 'bn' ? activePreset.bn : activePreset.en} ·{' '}
              <span className="tabular-nums">
                {cycleCount} / {activePreset.target}
              </span>
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 py-2">
            <button
              type="button"
              onClick={handleTasbihTap}
              className="flex h-40 w-40 flex-col items-center justify-center rounded-full border-4 border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)] shadow-sm transition-transform active:scale-95 cursor-pointer"
            >
              <span className="tabular-nums text-4xl font-bold">{cycleCount}</span>
              <span className="mt-1 text-xs font-medium">
                {locale === 'bn' ? 'ট্যাপ করুন' : 'Tap to Count'}
              </span>
            </button>

            <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
              <span className="tabular-nums font-semibold text-[var(--text-main)]">
                {locale === 'bn'
                  ? `আজকের মোট তাসবিহ: ${state.dailyIbadah[today]?.tasbihCount ?? 0}`
                  : `Total Today: ${state.dailyIbadah[today]?.tasbihCount ?? 0}`}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  setCycleCount(0);
                  resetTasbih(today);
                }}
                className="font-medium text-[var(--status-error)] hover:underline cursor-pointer"
              >
                {locale === 'bn' ? 'রিসেট' : 'Reset'}
              </button>
            </div>
          </div>
        </SurfaceCard>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: 14-DAY HISTORY MATRIX & STREAK ANALYTICS                       */}
      {/* ===================================================================== */}
      {activeTab === 'history' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SurfaceCard className="p-4">
              <div className="text-xs text-[var(--text-muted)]">
                {locale === 'bn' ? 'গত ৩০ দিনে ৫ ওয়াক্ত পূর্ণ দিন' : 'Perfect 5/5 Salat Days (30d)'}
              </div>
              <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--brand-primary)]">
                {salatSummary.last30DaysPerfectDays} / 30
              </div>
            </SurfaceCard>
            <SurfaceCard className="p-4">
              <div className="text-xs text-[var(--text-muted)]">
                {locale === 'bn' ? 'গত ৩০ দিনে হাদিস পাঠ' : 'Hadith Days (Last 30d)'}
              </div>
              <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--text-main)]">
                {streakStats.hadithLast30Days} {locale === 'bn' ? 'দিন' : 'days'}
              </div>
            </SurfaceCard>
            <SurfaceCard className="p-4">
              <div className="text-xs text-[var(--text-muted)]">
                {locale === 'bn' ? 'গত ৩০ দিনে সকাল-সন্ধ্যা যিকির' : 'Zikr Days (Last 30d)'}
              </div>
              <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--text-main)]">
                {streakStats.zikrLast30Days} {locale === 'bn' ? 'দিন' : 'days'}
              </div>
            </SurfaceCard>
          </div>

          <SurfaceCard className="overflow-x-auto p-0 sm:p-0">
            <div className="border-b border-[var(--border-subtle)] px-5 py-4">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {locale === 'bn' ? 'গত ১৪ দিনের বিস্তারিত হিসাব' : 'Last 14 Days Accountability Log'}
              </h2>
            </div>

            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]">
                  <th className="px-4 py-3 font-medium">{locale === 'bn' ? 'তারিখ' : 'Date'}</th>
                  <th className="px-3 py-3 font-medium">{locale === 'bn' ? '৫ ওয়াক্ত নামাজ' : '5 Waqt Salat'}</th>
                  <th className="px-3 py-3 font-medium">{locale === 'bn' ? 'কোরআন' : 'Quran'}</th>
                  <th className="px-3 py-3 font-medium">{locale === 'bn' ? 'হাদিস' : 'Hadith'}</th>
                  <th className="px-3 py-3 font-medium">{locale === 'bn' ? 'যিকির' : 'Zikr'}</th>
                  <th className="px-3 py-3 font-medium text-right">{locale === 'bn' ? 'তাসবিহ' : 'Tasbih'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {recent14Days.map((dateKey) => {
                  const row = state.dailyIbadah[dateKey];
                  return (
                    <tr
                      key={dateKey}
                      onClick={() => {
                        setSelectedDate(dateKey);
                        setActiveTab('today');
                      }}
                      className="hover:bg-[var(--bg-surface-muted)]/60 cursor-pointer"
                    >
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 font-medium text-[var(--text-main)]">
                        {dateKey === today
                          ? locale === 'bn'
                            ? `আজ (${dateKey.slice(5)})`
                            : `Today (${dateKey.slice(5)})`
                          : dateKey}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1">
                          {FARD_WAQTS.map((w) => {
                            const st = row?.[w] ?? 'unmarked';
                            const bg =
                              st === 'prayed'
                                ? 'bg-[var(--status-success)] text-white'
                                : st === 'qaza_done'
                                ? 'bg-[var(--accent-gold)] text-white'
                                : st === 'missed'
                                ? 'bg-[var(--status-error)] text-white'
                                : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]';
                            return (
                              <span
                                key={w}
                                title={`${WAQT_META[w].en}: ${st}`}
                                className={`flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold ${bg}`}
                              >
                                {WAQT_META[w].en[0]}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-3 py-3 font-semibold text-[var(--brand-primary)]">
                        {row?.quranRead ? '✓' : '—'}
                      </td>
                      <td className="px-3 py-3 font-semibold text-[var(--brand-primary)]">
                        {row?.hadithRead ? '✓' : '—'}
                      </td>
                      <td className="px-3 py-3 font-semibold text-[var(--brand-primary)]">
                        {row?.zikrDone ? '✓' : '—'}
                      </td>
                      <td className="tabular-nums px-3 py-3 text-right text-[var(--text-secondary)]">
                        {row?.tasbihCount ?? 0}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
