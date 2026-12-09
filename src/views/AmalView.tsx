import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  Flame,
  History,
  LogIn,
  NotebookPen,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { QazaCalculatorSection } from '../components/amal/QazaCalculatorSection';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';
import { useApp, type DailyBooleanField } from '../context/AppContext';
import {
  computeFullDiaryAccounting,
  computeQuranAndIbadahStreaks,
  computeSalatAndQazaSummary,
  countMissedFardForDay,
  countPrayedFardForDay,
  isDiaryEntryNonEmpty,
  shiftDateKey,
} from '../shared/ibadahStats';
import {
  createEmptyDailyIbadahEntry,
  type SalatStatus,
  type SalatWaqt,
} from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';

type AmalSubTab = 'daily' | 'qaza' | 'habits' | 'history';
type DiaryFilter = 'all' | 'missed' | 'quran_hadith' | 'notes';

interface WaqtRowMeta {
  key: SalatWaqt;
  bn: string;
  en: string;
  rakaatBn: string;
  rakaatEn: string;
}

const WAQT_META: readonly WaqtRowMeta[] = [
  { key: 'fajr', bn: 'ফজর', en: 'Fajr', rakaatBn: '২ ফরজ', rakaatEn: '2 Fard' },
  { key: 'dhuhr', bn: 'যোহর', en: 'Dhuhr', rakaatBn: '৪ ফরজ', rakaatEn: '4 Fard' },
  { key: 'asr', bn: 'আসর', en: 'Asr', rakaatBn: '৪ ফরজ', rakaatEn: '4 Fard' },
  { key: 'maghrib', bn: 'মাগরিব', en: 'Maghrib', rakaatBn: '৩ ফরজ', rakaatEn: '3 Fard' },
  { key: 'isha', bn: 'এশা', en: 'Isha', rakaatBn: '৪ ফরজ', rakaatEn: '4 Fard' },
  { key: 'witr', bn: 'বিতর', en: 'Witr', rakaatBn: '৩ ওয়াজিব', rakaatEn: '3 Wajib' },
];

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
    setDailyDiaryNote,
    incrementTasbih,
    resetTasbih,
    updateQazaLedger,
    repayQazaPrayer,
    toggleHabitForDate,
    addCustomHabit,
    removeHabit,
    pushToast,
    navigate,
  } = useApp();

  const today = getTodayDateKey();
  const [activeTab, setActiveTab] = useState<AmalSubTab>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [newHabitText, setNewHabitText] = useState('');
  const [diaryFilter, setDiaryFilter] = useState<DiaryFilter>('all');
  const [diarySearch, setDiarySearch] = useState('');

  const selectedEntry = useMemo(
    () => state.dailyIbadah[selectedDate] ?? createEmptyDailyIbadahEntry(selectedDate),
    [state.dailyIbadah, selectedDate]
  );

  const selectedDateHabits = useMemo(
    () => state.amalLogs[selectedDate] ?? [],
    [state.amalLogs, selectedDate]
  );

  const summary = useMemo(
    () => computeSalatAndQazaSummary(state.dailyIbadah, state.qazaLedger, today),
    [state.dailyIbadah, state.qazaLedger, today]
  );

  const streaks = useMemo(
    () => computeQuranAndIbadahStreaks(state.dailyIbadah, today),
    [state.dailyIbadah, today]
  );

  const fullAccounting = useMemo(
    () => computeFullDiaryAccounting(state.dailyIbadah, state.amalLogs),
    [state.dailyIbadah, state.amalLogs]
  );

  // Build full browsable list of ALL recorded dates (plus today), newest first
  const recordedDates = useMemo(() => {
    const keys = new Set<string>([
      today,
      ...Object.keys(state.dailyIbadah),
      ...Object.keys(state.amalLogs),
    ]);
    const sorted = Array.from(keys)
      .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k))
      .filter((k) => k === today || isDiaryEntryNonEmpty(state.dailyIbadah[k], state.amalLogs[k]))
      .sort((a, b) => b.localeCompare(a));

    const q = diarySearch.trim().toLowerCase();
    return sorted.filter((dateKey) => {
      const entry = state.dailyIbadah[dateKey];
      if (diaryFilter === 'missed' && countMissedFardForDay(entry) === 0) return false;
      if (diaryFilter === 'quran_hadith' && !(entry?.quranRead || entry?.hadithRead)) return false;
      if (diaryFilter === 'notes' && !(entry?.diaryNote && entry.diaryNote.trim().length > 0)) {
        return false;
      }
      if (q) {
        const noteText = (entry?.diaryNote ?? '').toLowerCase();
        if (!dateKey.includes(q) && !noteText.includes(q)) return false;
      }
      return true;
    });
  }, [state.dailyIbadah, state.amalLogs, today, diaryFilter, diarySearch]);

  const handleStatusClick = (waqt: SalatWaqt, targetStatus: SalatStatus) => {
    const nextStatus = selectedEntry[waqt] === targetStatus ? 'unmarked' : targetStatus;
    setSalatStatus(selectedDate, waqt, nextStatus);
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitText.trim()) return;
    addCustomHabit(newHabitText);
    setNewHabitText('');
    pushToast(
      locale === 'bn' ? 'নতুন ব্যক্তিগত আমল যুক্ত হয়েছে।' : 'Custom habit added.',
      'success'
    );
  };

  const selectedDayPrayed = countPrayedFardForDay(selectedEntry);
  const selectedDayMissed = countMissedFardForDay(selectedEntry);

  const ibadahChecklist: Array<{
    field: DailyBooleanField;
    bn: string;
    en: string;
    subBn: string;
    subEn: string;
  }> = [
    { field: 'quranRead', bn: 'কোরআন তিলাওয়াত', en: 'Quran Recitation', subBn: 'দৈনিক পাঠ/অর্থ', subEn: 'Daily reading' },
    { field: 'hadithRead', bn: 'সহীহ হাদিস পাঠ', en: 'Hadith Study', subBn: 'কমপক্ষে ১টি হাদিস', subEn: 'At least 1 Hadith' },
    { field: 'zikrDone', bn: 'সকাল-সন্ধ্যা যিকির', en: 'Morning & Evening Adhkar', subBn: 'মাসনুন দোয়া ও যিকির', subEn: 'Daily protection adhkar' },
    { field: 'tahajjud', bn: 'তাহাজ্জুদ নামাজ', en: 'Tahajjud Prayer', subBn: 'শেষ রাতের নফল', subEn: 'Late-night prayer' },
    { field: 'ishraq', bn: 'ইশরাক নামাজ', en: 'Ishraq Prayer', subBn: 'সূর্যোদয়ের পর নফল', subEn: 'Post-sunrise Nafl' },
    { field: 'duha', bn: 'চাশত / দোহা', en: 'Chasht / Duha', subBn: 'সকালের নফল নামাজ', subEn: 'Forenoon voluntary prayer' },
    { field: 'awwabin', bn: 'আওয়াবিন নামাজ', en: 'Awwabin Prayer', subBn: 'মাগরিবের পর ৬ রাকাত', subEn: 'After-Maghrib Nafl' },
    { field: 'sadaqahDone', bn: 'সদকা / দান', en: 'Charity / Sadaqah', subBn: 'সাধ্যমতো দান বা উপকার', subEn: 'Any act of giving' },
    { field: 'fastingDone', bn: 'রোজা (ফরজ/নফল)', en: 'Fasting (Sawm)', subBn: 'রমজান বা নফল রোজা', subEn: 'Obligatory or voluntary' },
  ];

  const tabs: Array<{
    id: AmalSubTab;
    bn: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'daily', bn: 'দৈনিক ডায়েরি', en: 'Daily Diary', icon: CheckCircle2 },
    { id: 'qaza', bn: 'কাজা নামাজ হিসাব', en: 'Qaza Calculator', icon: Clock },
    { id: 'habits', bn: 'ব্যক্তিগত আমল', en: 'Custom Habits', icon: Sparkles },
    { id: 'history', bn: 'সম্পূর্ণ খতিয়ান ও ডায়েরি', en: 'Full Ledger & Archive', icon: History },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'দৈনিক ইবাদত ডায়েরি ও কাজা হিসাব' : 'Daily Ibadah Diary & Qaza Accounting'}
        subtitle={
          locale === 'bn'
            ? 'যেকোনো তারিখের ৫ ওয়াক্ত নামাজ, নফল, কোরআন, হাদিস, যিকির, রোজা ও ব্যক্তিগত নোট সংরক্ষণ করুন — কাজা খতিয়ানের সাথে সম্পূর্ণ স্বয়ংক্রিয়ভাবে যুক্ত।'
            : 'Log any date’s 5 daily prayers, Nafl, Quran, Hadith, Dhikr, Fasting, Tasbih, and personal journal notes — automatically synced with your lifetime Qaza ledger.'
        }
        action={
          cloudUser ? (
            <button
              type="button"
              onClick={() => navigate({ tab: 'more', sub: 'settings' })}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--brand-soft)] px-3.5 text-xs font-semibold text-[var(--brand-primary)] cursor-pointer"
            >
              <Cloud className="h-4 w-4" aria-hidden="true" />
              <span>
                {syncStatus === 'syncing'
                  ? locale === 'bn'
                    ? 'সিঙ্ক হচ্ছে…'
                    : 'Syncing…'
                  : locale === 'bn'
                  ? 'ক্লাউডে সুরক্ষিত'
                  : 'Cloud Synced'}
              </span>
            </button>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => void signInWithGoogle()}>
              <LogIn className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>{locale === 'bn' ? 'Google-এ ব্যাকআপ রাখুন' : 'Backup with Google'}</span>
            </Button>
          )
        }
      />

      {/* Top 4 KPI Accounting Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {locale === 'bn' ? 'আজকের ৫ ওয়াক্ত ফরজ' : 'Today’s 5 Fard'}
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-[var(--brand-primary)] tabular-nums">
            {summary.todayPrayed}/5
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {summary.todayMissed > 0
              ? locale === 'bn'
                ? `${summary.todayMissed} ওয়াক্ত কাজা হয়েছে`
                : `${summary.todayMissed} missed today`
              : locale === 'bn'
              ? `মোট রেকর্ড: ${fullAccounting.totalRecordedDays} দিন`
              : `${fullAccounting.totalRecordedDays} days logged`}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {locale === 'bn' ? 'মোট বাকি কাজা' : 'Total Qaza Due'}
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-[var(--text-main)] tabular-nums">
            {summary.qazaTotalRemaining.toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US')}
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--brand-primary)]">
            {locale === 'bn'
              ? `আদায় হয়েছে: ${summary.qazaCompletedTotal.toLocaleString('bn-BD')} ওয়াক্ত`
              : `Repaid: ${summary.qazaCompletedTotal.toLocaleString()} prayers`}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
            <Flame className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
            <span>{locale === 'bn' ? 'কোরআন ধারাবাহিকতা' : 'Quran Streak'}</span>
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-[var(--text-main)] tabular-nums">
            {streaks.currentStreakDays}{' '}
            <span className="text-sm font-normal text-[var(--text-muted)]">
              {locale === 'bn' ? 'দিন' : 'days'}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {locale === 'bn'
              ? `মোট কোরআন: ${fullAccounting.totalQuranDays} দিন · হাদিস: ${fullAccounting.totalHadithDays} দিন`
              : `Total Quran: ${fullAccounting.totalQuranDays}d · Hadith: ${fullAccounting.totalHadithDays}d`}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {locale === 'bn' ? 'মোট আদায় (সব দিন)' : 'Lifetime Logged'}
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-[var(--text-main)] tabular-nums">
            {(fullAccounting.totalFardPrayed + fullAccounting.totalFardQazaDone).toLocaleString(
              locale === 'bn' ? 'bn-BD' : 'en-US'
            )}
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {locale === 'bn'
              ? `নফল: ${fullAccounting.totalNaflCount} · তাসবীহ: ${fullAccounting.totalTasbihCount}`
              : `Nafl: ${fullAccounting.totalNaflCount} · Tasbih: ${fullAccounting.totalTasbihCount}`}
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'bn' ? tab.bn : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* TAB 1: DAILY IBADAH DIARY (ANY DATE)                                */}
      {/* =================================================================== */}
      {activeTab === 'daily' && (
        <div className="space-y-6">
          {/* Date Picker Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDate((d) => shiftDateKey(d, -1))}
                aria-label={locale === 'bn' ? 'আগের দিন' : 'Previous day'}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:border-[var(--brand-primary)] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <label className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-sm font-semibold text-[var(--text-main)]">
                <Calendar className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                <input
                  type="date"
                  max={today}
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) setSelectedDate(e.target.value);
                  }}
                  className="bg-transparent text-sm font-semibold text-[var(--text-main)] focus:outline-none cursor-pointer"
                />
              </label>

              <button
                type="button"
                disabled={selectedDate >= today}
                onClick={() => setSelectedDate((d) => (d < today ? shiftDateKey(d, 1) : d))}
                aria-label={locale === 'bn' ? 'পরের দিন' : 'Next day'}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:border-[var(--brand-primary)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {selectedDate !== today && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(today)}
                  className="rounded-xl bg-[var(--brand-soft)] px-3 py-2 text-xs font-semibold text-[var(--brand-primary)] cursor-pointer"
                >
                  {locale === 'bn' ? 'আজ' : 'Today'}
                </button>
              )}
            </div>

            <div className="text-xs font-semibold text-[var(--text-secondary)]">
              {locale === 'bn'
                ? `এই তারিখে আদায়: ${selectedDayPrayed}/৫ ফরজ${selectedDayMissed > 0 ? ` · কাজা: ${selectedDayMissed}` : ''}`
                : `Logged on date: ${selectedDayPrayed}/5 Fard${selectedDayMissed > 0 ? ` · Missed: ${selectedDayMissed}` : ''}`}
            </div>
          </div>

          {/* 5-Waqt Fard + Witr Salat Grid */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--text-main)]">
                  {locale === 'bn'
                    ? '৫ ওয়াক্ত ফরজ ও বিতর নামাজ রেকর্ড'
                    : '5 Daily Fard & Witr Prayer Log'}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {locale === 'bn'
                    ? '"কাজা হয়েছে" চাপলে স্বয়ংক্রিয়ভাবে বাকি কাজায় +১ যোগ হয়, আর "কাজা আদায়" চাপলে বাকি কাজা থেকে -১ কমে যায়।'
                    : 'Marking "Missed" automatically adds +1 to your Qaza ledger; marking "Qaza Done" deducts -1 and updates total repaid.'}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  for (const w of WAQT_META) {
                    if (selectedEntry[w.key] === 'unmarked') {
                      setSalatStatus(selectedDate, w.key, 'prayed');
                    }
                  }
                }}
              >
                <Check className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                <span>{locale === 'bn' ? 'সবগুলো আদায় মার্ক করুন' : 'Mark All Prayed'}</span>
              </Button>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {WAQT_META.map((w) => {
                const status = selectedEntry[w.key];
                return (
                  <div
                    key={w.key}
                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          status === 'prayed'
                            ? 'bg-[var(--brand-primary)] text-white'
                            : status === 'qaza_done'
                            ? 'bg-[var(--accent-gold)] text-white'
                            : status === 'missed'
                            ? 'bg-[var(--status-error-soft)] text-[var(--status-error)]'
                            : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
                        }`}
                      >
                        {status === 'prayed' || status === 'qaza_done' ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : status === 'missed' ? (
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          w.bn.slice(0, 1)
                        )}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-[var(--text-main)]">
                          {locale === 'bn' ? w.bn : w.en}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {locale === 'bn' ? w.rakaatBn : w.rakaatEn}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStatusClick(w.key, 'prayed')}
                        className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer ${
                          status === 'prayed'
                            ? 'bg-[var(--brand-primary)] text-white'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)]'
                        }`}
                      >
                        {locale === 'bn' ? 'আদায় করেছি' : 'Prayed'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStatusClick(w.key, 'qaza_done')}
                        className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer ${
                          status === 'qaza_done'
                            ? 'bg-[var(--accent-gold)] text-white'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]'
                        }`}
                      >
                        {locale === 'bn' ? 'কাজা আদায়' : 'Qaza Done'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStatusClick(w.key, 'missed')}
                        className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer ${
                          status === 'missed'
                            ? 'bg-[var(--status-error)] text-white'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--status-error)]'
                        }`}
                      >
                        {locale === 'bn' ? 'কাজা হয়েছে' : 'Missed'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </SurfaceCard>

          {/* Daily Ibadah & Nafl Checklist + Tasbih Counter */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <SurfaceCard className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[var(--text-main)]">
                  {locale === 'bn'
                    ? 'কোরআন, হাদিস, নফল নামাজ ও দৈনিক আমল'
                    : 'Quran, Hadith, Nafl Prayers & Daily Ibadah'}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate({ tab: 'quran', quran: { mode: 'index', tab: 'surahs' } })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'কোরআন খুলুন' : 'Open Quran'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {ibadahChecklist.map((item) => {
                  const done = Boolean(selectedEntry[item.field]);
                  return (
                    <button
                      key={item.field}
                      type="button"
                      onClick={() => toggleDailyIbadahFlag(selectedDate, item.field)}
                      aria-pressed={done}
                      className={`flex min-h-[60px] items-center gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        done
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]/40'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                          done
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--text-main)]">
                          {locale === 'bn' ? item.bn : item.en}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {locale === 'bn' ? item.subBn : item.subEn}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Personal Daily Diary Note */}
              <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2">
                <label
                  htmlFor="daily-diary-note"
                  className="flex items-center gap-2 text-xs font-bold text-[var(--text-main)]"
                >
                  <NotebookPen className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span>
                    {locale === 'bn'
                      ? `দৈনিক আমল ডায়েরি নোট (${selectedDate})`
                      : `Personal Ibadah Diary Note (${selectedDate})`}
                  </span>
                </label>
                <textarea
                  id="daily-diary-note"
                  rows={3}
                  maxLength={500}
                  value={selectedEntry.diaryNote ?? ''}
                  onChange={(e) => setDailyDiaryNote(selectedDate, e.target.value)}
                  placeholder={
                    locale === 'bn'
                      ? 'আজ কোন সূরা বা হাদিস পড়লেন, কোনো বিশেষ দোয়া, সদকা বা আত্মসমালোচনা লিখে রাখুন — সম্পূর্ণ সংরক্ষিত থাকবে…'
                      : 'Write what Surah/Hadith you studied, reflections, Sadaqah, or personal reminders for this date…'
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>
                    {locale === 'bn'
                      ? 'লেখা মাত্রই অটো-সেভ হয়ে যায় এবং সম্পূর্ণ খতিয়ানে দেখা যাবে।'
                      : 'Auto-saved instantly and searchable in your Full Diary Archive.'}
                  </span>
                  <span className="tabular-nums">{(selectedEntry.diaryNote ?? '').length}/500</span>
                </div>
              </div>
            </SurfaceCard>

            {/* Quick Daily Tasbih Counter */}
            <SurfaceCard className="lg:col-span-4 flex flex-col justify-between space-y-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-main)]">
                  {locale === 'bn' ? 'দৈনিক যিকির ও তাসবীহ' : 'Daily Tasbih Counter'}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {locale === 'bn'
                    ? 'সুবহানাল্লাহ · আলহামদুলিল্লাহ · আল্লাহু আকবার · আস্তাগফিরুল্লাহ'
                    : 'SubhanAllah · Alhamdulillah · Allahu Akbar · Istighfar'}
                </p>
              </div>

              <div className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-5 text-center">
                <div className="font-display text-4xl font-bold text-[var(--brand-primary)] tabular-nums">
                  {selectedEntry.tasbihCount}
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  {locale === 'bn' ? `${selectedDate} তারিখের তাসবীহ` : `Count for ${selectedDate}`}
                </div>

                <div className="mt-4 flex items-center justify-center gap-2">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => incrementTasbih(selectedDate, 1)}
                    className="flex-1"
                  >
                    +1
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => incrementTasbih(selectedDate, 33)}
                  >
                    +33
                  </Button>
                  <Button
                    variant="ghost"
                    size="md"
                    aria-label={locale === 'bn' ? 'রিসেট' : 'Reset'}
                    onClick={() => resetTasbih(selectedDate)}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </SurfaceCard>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: LIFETIME QAZA LEDGER & COMPLETE CALCULATOR                   */}
      {/* =================================================================== */}
      {activeTab === 'qaza' && (
        <div className="space-y-6">
          <QazaCalculatorSection />

          {/* Current Remaining Qaza Balances with One-Tap Repayment */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--text-main)]">
                  {locale === 'bn'
                    ? 'বাকি কাজা নামাজ পরিশোধ খতিয়ান (আদায় করলে -১ দিন)'
                    : 'Live Qaza Repayment Ledger (Tap to Deduct)'}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {locale === 'bn'
                    ? `এখন পর্যন্ত মোট আদায়: ${state.qazaLedger.completedTotal.toLocaleString('bn-BD')} ওয়াক্ত (${summary.qazaCompletionPct}%)`
                    : `Total repaid so far: ${state.qazaLedger.completedTotal.toLocaleString()} prayers (${summary.qazaCompletionPct}%)`}
                </p>
              </div>
              {summary.estimatedDaysAtOnePerWaqt > 0 && (
                <div className="rounded-xl bg-[var(--brand-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)]">
                  {locale === 'bn'
                    ? `প্রতি ওয়াক্তে ১টি কাজা পড়লে শেষ হতে লাগবে ≈ ${summary.estimatedDaysAtOnePerWaqt} দিন`
                    : `At 1 Qaza/waqt: ≈ ${summary.estimatedDaysAtOnePerWaqt} days to finish`}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WAQT_META.map((w) => {
                const remaining = state.qazaLedger[w.key];
                return (
                  <div
                    key={w.key}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[var(--text-main)]">
                          {locale === 'bn' ? w.bn : w.en}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {locale === 'bn' ? w.rakaatBn : w.rakaatEn}
                        </div>
                      </div>
                      <div className="font-display text-2xl font-bold text-[var(--brand-primary)] tabular-nums">
                        {remaining.toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US')}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={remaining <= 0}
                        onClick={() => repayQazaPrayer(w.key, 1)}
                        className="flex-1"
                      >
                        {locale === 'bn' ? '১টি আদায় (−১)' : 'Prayed 1 (−1)'}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={remaining <= 0}
                        onClick={() => repayQazaPrayer(w.key, 5)}
                      >
                        −5
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={locale === 'bn' ? '১টি যোগ করুন' : 'Add 1'}
                        onClick={() =>
                          updateQazaLedger({
                            [w.key]: Math.min(50000, remaining + 1),
                          })
                        }
                      >
                        +1
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: CUSTOM PERSONAL HABITS (DATE-AWARE!)                         */}
      {/* =================================================================== */}
      {activeTab === 'habits' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SurfaceCard className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-main)]">
                    {locale === 'bn' ? 'দৈনিক ব্যক্তিগত আমল তালিকা' : 'Personal Habit Checklist'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {locale === 'bn'
                      ? `নির্বাচিত তারিখ: ${selectedDate} (${selectedDateHabits.length}/${state.amalHabits.length} সম্পন্ন)`
                      : `Selected date: ${selectedDate} (${selectedDateHabits.length}/${state.amalHabits.length} done)`}
                  </p>
                </div>
                <input
                  type="date"
                  max={today}
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) setSelectedDate(e.target.value);
                  }}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)]"
                />
              </div>

              <div className="space-y-2">
                {state.amalHabits.map((habit) => {
                  const done = selectedDateHabits.includes(habit.id);
                  return (
                    <div
                      key={habit.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                        done
                          ? 'border-[var(--brand-primary)]/40 bg-[var(--brand-soft)]/50'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleHabitForDate(selectedDate, habit.id)}
                        className="flex min-h-[36px] flex-1 items-center gap-3 text-left cursor-pointer"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                            done
                              ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                          }`}
                        >
                          {done && <Check className="h-4 w-4" aria-hidden="true" />}
                        </span>
                        <span
                          className={`text-sm font-medium ${
                            done
                              ? 'line-through text-[var(--text-muted)]'
                              : 'text-[var(--text-main)]'
                          }`}
                        >
                          {locale === 'bn' ? habit.labelBn : habit.labelEn}
                        </span>
                      </button>

                      {!habit.isDefault && (
                        <button
                          type="button"
                          onClick={() => removeHabit(habit.id)}
                          aria-label={t.common.delete}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--status-error-soft)] hover:text-[var(--status-error)] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </SurfaceCard>
          </div>

          <div className="lg:col-span-5">
            <SurfaceCard className="space-y-4">
              <h2 className="text-base font-bold text-[var(--text-main)]">
                {locale === 'bn' ? 'নতুন ব্যক্তিগত আমল যোগ করুন' : 'Add Custom Habit'}
              </h2>
              <form onSubmit={handleAddHabit} className="space-y-3">
                <input
                  type="text"
                  maxLength={80}
                  value={newHabitText}
                  onChange={(e) => setNewHabitText(e.target.value)}
                  placeholder={t.amal.addHabitPlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
                <Button type="submit" size="md" className="w-full" disabled={!newHabitText.trim()}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.amal.addHabitButton}</span>
                </Button>
              </form>
            </SurfaceCard>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: FULL DAILY DIARY ARCHIVE & COMPLETE ACCOUNTING LEDGER        */}
      {/* =================================================================== */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          {/* Lifetime Per-Waqt Accounting Table */}
          <SurfaceCard className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[var(--text-main)]">
                {locale === 'bn'
                  ? 'সম্পূর্ণ ওয়াক্তভিত্তিক নামাজ ও ইবাদত খতিয়ান (সকল রেকর্ডকৃত দিন)'
                  : 'Complete Lifetime Prayer & Ibadah Accounting'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? `মোট ${fullAccounting.totalRecordedDays} দিনের ডায়েরি রেকর্ড বিশ্লেষণ করা হয়েছে।`
                  : `Aggregated across all ${fullAccounting.totalRecordedDays} recorded diary days.`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {WAQT_META.map((w) => (
                <div
                  key={w.key}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                >
                  <div className="text-xs font-bold text-[var(--text-main)]">
                    {locale === 'bn' ? w.bn : w.en}
                  </div>
                  <div className="mt-1.5 space-y-0.5 text-[11px] tabular-nums">
                    <div className="flex justify-between text-[var(--brand-primary)]">
                      <span>{locale === 'bn' ? 'আদায়:' : 'Prayed:'}</span>
                      <strong>{fullAccounting.perWaqtPrayed[w.key]}</strong>
                    </div>
                    <div className="flex justify-between text-[var(--accent-gold)]">
                      <span>{locale === 'bn' ? 'কাজা আদায়:' : 'Qaza:'}</span>
                      <strong>{fullAccounting.perWaqtQazaDone[w.key]}</strong>
                    </div>
                    <div className="flex justify-between text-[var(--status-error)]">
                      <span>{locale === 'bn' ? 'ছুটেছে:' : 'Missed:'}</span>
                      <strong>{fullAccounting.perWaqtMissed[w.key]}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-3 lg:grid-cols-6 text-center">
              {[
                { bn: 'কোরআন দিন', en: 'Quran Days', val: fullAccounting.totalQuranDays },
                { bn: 'হাদিস দিন', en: 'Hadith Days', val: fullAccounting.totalHadithDays },
                { bn: 'যিকির দিন', en: 'Dhikr Days', val: fullAccounting.totalZikrDays },
                { bn: 'মোট নফল', en: 'Nafl Total', val: fullAccounting.totalNaflCount },
                { bn: 'রোজা (দিন)', en: 'Fasting Days', val: fullAccounting.totalFastingDays },
                { bn: 'সদকা (দিন)', en: 'Charity Days', val: fullAccounting.totalSadaqahDays },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[var(--bg-canvas)] px-2.5 py-2 border border-[var(--border-subtle)]"
                >
                  <div className="font-display text-lg font-bold text-[var(--brand-primary)] tabular-nums">
                    {stat.val}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {locale === 'bn' ? stat.bn : stat.en}
                  </div>
                </div>
              ))}
            </div>
          </SurfaceCard>

          {/* Searchable Browsable Daily Diary Archive */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[var(--text-main)]">
                  {locale === 'bn'
                    ? 'তারিখভিত্তিক সম্পূর্ণ ডায়েরি তালিকা'
                    : 'All Recorded Diary Entries'}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {locale === 'bn'
                    ? 'যেকোনো তারিখে ট্যাপ করলে সেই দিনের সম্পূর্ণ আমল ও নোট দেখতে বা আপডেট করতে পারবেন।'
                    : 'Tap any date row to view or edit that day’s complete prayers, deeds, and notes.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={diarySearch}
                    onChange={(e) => setDiarySearch(e.target.value)}
                    placeholder={locale === 'bn' ? 'তারিখ বা নোট খুঁজুন…' : 'Search date or note…'}
                    className="min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-8 pr-3 text-xs text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', bn: 'সব রেকর্ড', en: 'All Entries' },
                  { id: 'missed', bn: 'শুধু ছুটে যাওয়া নামাজ', en: 'Has Missed' },
                  { id: 'quran_hadith', bn: 'কোরআন / হাদিস পড়া দিন', en: 'Quran / Hadith' },
                  { id: 'notes', bn: 'ডায়েরি নোটসহ দিন', en: 'With Notes' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setDiaryFilter(f.id)}
                  className={`min-h-[34px] rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                    diaryFilter === f.id
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  {locale === 'bn' ? f.bn : f.en}
                </button>
              ))}
            </div>

            {recordedDates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center text-xs text-[var(--text-muted)]">
                {locale === 'bn'
                  ? 'এই ফিল্টারে কোনো ডায়েরি রেকর্ড পাওয়া যায়নি।'
                  : 'No diary entries match this filter yet.'}
              </div>
            ) : (
              <div className="space-y-2.5">
                {recordedDates.map((dateKey) => {
                  const entry = state.dailyIbadah[dateKey];
                  const prayed = countPrayedFardForDay(entry);
                  const missed = countMissedFardForDay(entry);
                  const note = entry?.diaryNote?.trim();
                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => {
                        setSelectedDate(dateKey);
                        setActiveTab('daily');
                      }}
                      className="flex w-full flex-col gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-left hover:border-[var(--brand-primary)] transition-colors cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold tabular-nums text-[var(--text-main)]">
                            {dateKey}
                          </span>
                          {dateKey === today && (
                            <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--brand-primary)]">
                              {locale === 'bn' ? 'আজ' : 'Today'}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                          <span className="rounded-lg bg-[var(--brand-soft)] px-2 py-0.5 text-[var(--brand-primary)] tabular-nums">
                            {locale === 'bn' ? `ফরজ ${prayed}/৫` : `Fard ${prayed}/5`}
                          </span>
                          {missed > 0 && (
                            <span className="rounded-lg bg-[var(--status-error-soft)] px-2 py-0.5 text-[var(--status-error)] tabular-nums">
                              {locale === 'bn' ? `কাজা ${missed}` : `Missed ${missed}`}
                            </span>
                          )}
                          {entry?.quranRead && (
                            <span className="rounded-lg bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--text-main)] border border-[var(--border-subtle)]">
                              {locale === 'bn' ? 'কোরআন' : 'Quran'}
                            </span>
                          )}
                          {entry?.hadithRead && (
                            <span className="rounded-lg bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--text-main)] border border-[var(--border-subtle)]">
                              {locale === 'bn' ? 'হাদিস' : 'Hadith'}
                            </span>
                          )}
                          {entry?.fastingDone && (
                            <span className="rounded-lg bg-[var(--accent-gold-soft)] px-2 py-0.5 text-[var(--accent-gold)]">
                              {locale === 'bn' ? 'রোজা' : 'Fasted'}
                            </span>
                          )}
                          {(entry?.tasbihCount ?? 0) > 0 && (
                            <span className="rounded-lg bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--text-secondary)] tabular-nums border border-[var(--border-subtle)]">
                              {locale === 'bn'
                                ? `তাসবীহ ${entry?.tasbihCount}`
                                : `Tasbih ${entry?.tasbihCount}`}
                            </span>
                          )}
                        </div>
                      </div>

                      {note && (
                        <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                          “{note}”
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
