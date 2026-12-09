import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  calculateDetailedQaza,
  computeDiaryLoggedPrayerCounts,
  QAZA_FIQH_GUIDANCE,
  type QazaCalculationMode,
} from '../../shared/qazaCalculator';
import type { SalatWaqt } from '../../shared/validation';
import { getTodayDateKey } from '../../state/guestStore';
import { Button, SurfaceCard } from '../ui/Primitives';

const WAQTS: Array<{ key: SalatWaqt; bn: string; en: string }> = [
  { key: 'fajr', bn: 'ফজর', en: 'Fajr' },
  { key: 'dhuhr', bn: 'যোহর', en: 'Dhuhr' },
  { key: 'asr', bn: 'আসর', en: 'Asr' },
  { key: 'maghrib', bn: 'মাগরিব', en: 'Maghrib' },
  { key: 'isha', bn: 'এশা', en: 'Isha' },
  { key: 'witr', bn: 'বিতর', en: 'Witr' },
];

export function QazaCalculatorSection() {
  const { locale, state, applyDetailedQazaCalculation, pushToast } = useApp();
  const today = getTodayDateKey();
  const currentYear = Number(today.slice(0, 4)) || new Date().getFullYear();
  const ledger = state.qazaLedger;

  const [mode, setMode] = useState<QazaCalculationMode>(
    ledger.birthDate ? 'birth_date' : 'birth_date'
  );
  const [birthDate, setBirthDate] = useState<string>(
    ledger.birthDate ?? `${ledger.birthYear ?? 1998}-01-01`
  );
  const [birthYear, setBirthYear] = useState<string>(String(ledger.birthYear ?? 1998));
  const [balighAge, setBalighAge] = useState<string>(String(ledger.balighAge ?? 14));
  const [startDate, setStartDate] = useState<string>(
    ledger.obligationStartDate ?? `${(ledger.birthYear ?? 1998) + (ledger.balighAge ?? 14)}-01-01`
  );
  const [endDate, setEndDate] = useState<string>(today);
  const [exemptDaysPerMonth, setExemptDaysPerMonth] = useState<string>(
    String(ledger.exemptDaysPerMonth ?? 0)
  );
  const [includeWitr, setIncludeWitr] = useState<boolean>(true);
  const [dailyTarget, setDailyTarget] = useState<string>(String(ledger.dailyQazaTarget ?? 6));

  const diaryLoggedCounts = useMemo(
    () => computeDiaryLoggedPrayerCounts(state.dailyIbadah),
    [state.dailyIbadah]
  );
  const totalDiaryLogged =
    diaryLoggedCounts.fajr +
    diaryLoggedCounts.dhuhr +
    diaryLoggedCounts.asr +
    diaryLoggedCounts.maghrib +
    diaryLoggedCounts.isha +
    diaryLoggedCounts.witr;

  const [alreadyPrayed, setAlreadyPrayed] = useState<Record<SalatWaqt, string>>({
    fajr: String(diaryLoggedCounts.fajr || 0),
    dhuhr: String(diaryLoggedCounts.dhuhr || 0),
    asr: String(diaryLoggedCounts.asr || 0),
    maghrib: String(diaryLoggedCounts.maghrib || 0),
    isha: String(diaryLoggedCounts.isha || 0),
    witr: String(diaryLoggedCounts.witr || 0),
  });

  const [showGuidance, setShowGuidance] = useState<boolean>(true);

  const calculation = useMemo(
    () =>
      calculateDetailedQaza({
        mode,
        birthDate,
        birthYear: Number(birthYear) || 1998,
        balighAge: Number(balighAge) || 14,
        startDate,
        endDate: endDate || today,
        exemptDaysPerMonth: Number(exemptDaysPerMonth) || 0,
        includeWitr,
        alreadyPrayed: {
          fajr: Number(alreadyPrayed.fajr) || 0,
          dhuhr: Number(alreadyPrayed.dhuhr) || 0,
          asr: Number(alreadyPrayed.asr) || 0,
          maghrib: Number(alreadyPrayed.maghrib) || 0,
          isha: Number(alreadyPrayed.isha) || 0,
          witr: Number(alreadyPrayed.witr) || 0,
        },
        dailyQazaTarget: Number(dailyTarget) || 6,
      }),
    [
      mode,
      birthDate,
      birthYear,
      balighAge,
      startDate,
      endDate,
      today,
      exemptDaysPerMonth,
      includeWitr,
      alreadyPrayed,
      dailyTarget,
    ]
  );

  const applyPercentagePrayed = (pct: number) => {
    const val = String(Math.round((calculation.obligatedDays * pct) / 100));
    setAlreadyPrayed({
      fajr: val,
      dhuhr: val,
      asr: val,
      maghrib: val,
      isha: val,
      witr: includeWitr ? val : '0',
    });
  };

  const syncFromDiary = () => {
    setAlreadyPrayed({
      fajr: String(diaryLoggedCounts.fajr),
      dhuhr: String(diaryLoggedCounts.dhuhr),
      asr: String(diaryLoggedCounts.asr),
      maghrib: String(diaryLoggedCounts.maghrib),
      isha: String(diaryLoggedCounts.isha),
      witr: String(diaryLoggedCounts.witr),
    });
    pushToast(
      locale === 'bn'
        ? `আপনার দৈনিক ডায়েরি থেকে মোট ${totalDiaryLogged} ওয়াক্ত পড়া নামাজ যুক্ত হয়েছে।`
        : `Loaded ${totalDiaryLogged} logged prayers from your Daily Diary.`,
      'info'
    );
  };

  const handleSaveToLedger = () => {
    const derivedBirthYear =
      mode === 'birth_date' && /^\d{4}-/.test(birthDate)
        ? Number(birthDate.slice(0, 4))
        : Number(birthYear) || undefined;

    applyDetailedQazaCalculation(calculation, {
      birthDate: mode === 'birth_date' ? birthDate : undefined,
      birthYear: mode === 'date_range' ? undefined : derivedBirthYear,
      balighAge: mode === 'date_range' ? undefined : Number(balighAge) || 14,
      exemptDaysPerMonth: Number(exemptDaysPerMonth) || 0,
      dailyQazaTarget: Number(dailyTarget) || 6,
    });
    pushToast(
      locale === 'bn'
        ? `আলহামদুলিল্লাহ! মোট ${calculation.totalRemainingWaqts.toLocaleString('bn-BD')} ওয়াক্ত কাজা নামাজ আপনার খতিয়ানে সংরক্ষিত হয়েছে।`
        : `Saved ${calculation.totalRemainingWaqts.toLocaleString()} remaining Qaza prayers to your ledger.`,
      'success'
    );
  };

  return (
    <div className="space-y-5">
      <SurfaceCard className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-main)]">
              {locale === 'bn'
                ? 'পূর্ণাঙ্গ কাজা নামাজ ক্যালকুলেটর (জন্ম তারিখ, সাল ও ডেট অনুযায়ী)'
                : 'Complete Qaza Calculator (By Exact DOB, Birth Year, or Date Range)'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {locale === 'bn'
                ? 'আপনার সঠিক জন্ম তারিখ বা জন্ম সাল ও বালেগ হওয়ার বয়স দিন — অ্যাপ নিজে থেকেই আজ পর্যন্ত মোট ফরজ দিন বের করবে। তারপর যে ওয়াক্ত যতটি পড়েছেন তা বাদ দিয়ে নিখুঁত বাকি কাজা ও পরিশোধের রোডম্যাপ তৈরি করে দেবে।'
                : 'Enter your exact Date of Birth or Birth Year + puberty age to compute exact obligated days up to today, deduct prayers you already offered per waqt, and build a realistic repayment plan.'}
            </p>
          </div>
        </div>

        {/* 3 Mode Selector */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setMode('birth_date')}
            className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'birth_date'
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {locale === 'bn' ? 'জন্ম তারিখ (দিন-মাস-সাল)' : 'Exact Date of Birth'}
          </button>
          <button
            type="button"
            onClick={() => setMode('birth_year')}
            className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'birth_year'
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {locale === 'bn' ? 'শুধু জন্ম সাল ও বালেগ বয়স' : 'Birth Year & Baligh Age'}
          </button>
          <button
            type="button"
            onClick={() => setMode('date_range')}
            className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'date_range'
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {locale === 'bn' ? 'নির্দিষ্ট তারিখ থেকে তারিখ' : 'Custom Date Range'}
          </button>
        </div>

        {/* Date / Birth Inputs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {mode === 'birth_date' && (
            <>
              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {locale === 'bn' ? 'আপনার জন্ম তারিখ (জন্মের ডেট)' : 'Your Date of Birth'}
                </span>
                <input
                  type="date"
                  max={today}
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {locale === 'bn' ? 'কত বছর বয়সে নামাজ ফরজ হয়েছে?' : 'Age Salah Became Obligatory'}
                </span>
                <input
                  type="number"
                  min={9}
                  max={25}
                  value={balighAge}
                  onChange={(e) => setBalighAge(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </label>
            </>
          )}

          {mode === 'birth_year' && (
            <>
              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {locale === 'bn' ? 'জন্ম সাল (যেমন: ১৯৯৮)' : 'Birth Year (e.g. 1998)'}
                </span>
                <input
                  type="number"
                  min={1930}
                  max={currentYear}
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {locale === 'bn' ? 'কত বছর বয়সে নামাজ ফরজ হয়েছে?' : 'Age Salah Became Obligatory'}
                </span>
                <input
                  type="number"
                  min={9}
                  max={25}
                  value={balighAge}
                  onChange={(e) => setBalighAge(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </label>
            </>
          )}

          {mode === 'date_range' && (
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {locale === 'bn' ? 'কোন তারিখ থেকে নামাজ হিসাব শুরু?' : 'Start Date of Missed Span'}
              </span>
              <input
                type="date"
                max={today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </label>
          )}

          <label className="block">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {locale === 'bn' ? 'কোন তারিখ পর্যন্ত হিসাব?' : 'Calculate Up To Date'}
            </span>
            <input
              type="date"
              max={today}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {locale === 'bn' ? 'মাসিক ওজর/হায়েয দিন (নারীদের জন্য)' : 'Monthly Exempt Days (Sisters)'}
            </span>
            <input
              type="number"
              min={0}
              max={10}
              value={exemptDaysPerMonth}
              onChange={(e) => setExemptDaysPerMonth(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </label>
        </div>

        {/* Exact Obligation Span Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--brand-primary)]/25 bg-[var(--brand-soft)]/50 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[var(--text-main)]">
            <Calendar className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>
              {locale === 'bn' ? (
                <>
                  হিসাবের সময়কাল: <strong>{calculation.obligationStartDate}</strong> থেকে{' '}
                  <strong>{calculation.endDate}</strong> — মোট{' '}
                  <strong>{calculation.totalCalendarDays.toLocaleString('bn-BD')} দিন</strong>
                  {calculation.exemptDaysDeducted > 0 && (
                    <> (ওজর বাদে <strong>{calculation.obligatedDays.toLocaleString('bn-BD')} দিন</strong>)</>
                  )}
                </>
              ) : (
                <>
                  Calculated span: <strong>{calculation.obligationStartDate}</strong> to{' '}
                  <strong>{calculation.endDate}</strong> —{' '}
                  <strong>{calculation.totalCalendarDays.toLocaleString()} days</strong>
                  {calculation.exemptDaysDeducted > 0 && (
                    <> ({calculation.obligatedDays.toLocaleString()} obligated days)</>
                  )}
                </>
              )}
            </span>
          </div>
          <label className="inline-flex items-center gap-2 font-semibold text-[var(--text-main)] cursor-pointer">
            <input
              type="checkbox"
              checked={includeWitr}
              onChange={(e) => setIncludeWitr(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-primary)]"
            />
            <span>{locale === 'bn' ? 'বিতর (৩ রাকাত) যুক্ত করুন' : 'Include Witr'}</span>
          </label>
        </div>

        {/* Already Prayed Per-Waqt Inputs */}
        <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--text-main)]">
                {locale === 'bn'
                  ? 'এই সময়ে আপনি কোন ওয়াক্ত কতটি নামাজ পড়েছেন? (লিখে দিন)'
                  : 'How many prayers have you ALREADY prayed per waqt?'}
              </h3>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {locale === 'bn'
                  ? 'প্রতিটি ওয়াক্ত আলাদাভাবে লিখতে পারেন, শতাংশ অনুমান চাপতে পারেন, অথবা আপনার দৈনিক ডায়েরি থেকে অটো-যুক্ত করতে পারেন।'
                  : 'Enter exact per-waqt counts, use a quick percentage estimate, or load prayers already logged in your Daily Diary.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {totalDiaryLogged > 0 && (
                <button
                  type="button"
                  onClick={syncFromDiary}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand-primary)] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90 cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {locale === 'bn'
                      ? `ডায়েরি থেকে নিন (${totalDiaryLogged})`
                      : `Load Diary (${totalDiaryLogged})`}
                  </span>
                </button>
              )}
              {[0, 25, 50, 75].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => applyPercentagePrayed(pct)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] cursor-pointer"
                >
                  {locale === 'bn' ? `${pct}% পড়েছি` : `${pct}% prayed`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {WAQTS.map((w) => {
              const disabled = w.key === 'witr' && !includeWitr;
              return (
                <label
                  key={w.key}
                  className={`block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 ${
                    disabled ? 'opacity-45' : ''
                  }`}
                >
                  <span className="block text-xs font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? `${w.bn} পড়েছি` : `${w.en} Prayed`}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={calculation.obligatedDays}
                    disabled={disabled}
                    value={disabled ? '0' : alreadyPrayed[w.key]}
                    onChange={(e) =>
                      setAlreadyPrayed((prev) => ({ ...prev, [w.key]: e.target.value }))
                    }
                    className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 text-sm font-bold tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                  <span className="mt-1 block text-[11px] font-medium text-[var(--brand-primary)] tabular-nums">
                    {locale === 'bn'
                      ? `বাকি: ${calculation.remainingPerWaqt[w.key].toLocaleString('bn-BD')}`
                      : `Left: ${calculation.remainingPerWaqt[w.key].toLocaleString()}`}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Live Calculated Result Summary + Save CTA */}
        <div className="rounded-2xl bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] p-5 text-white">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <div className="text-xs text-[#D8C289]">
                {locale === 'bn' ? 'মোট বাকি কাজা নামাজ' : 'Total Remaining Qaza'}
              </div>
              <div className="mt-1 font-display text-3xl font-bold tabular-nums">
                {calculation.totalRemainingWaqts.toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US')}
              </div>
              <div className="mt-0.5 text-[11px] text-white/75">
                {locale === 'bn'
                  ? `পড়া নামাজ বাদ দেওয়া হয়েছে: ${calculation.totalPrayedDeducted.toLocaleString('bn-BD')} ওয়াক্ত`
                  : `Already prayed deducted: ${calculation.totalPrayedDeducted.toLocaleString()} waqts`}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#D8C289]">
                {locale === 'bn' ? 'প্রতিদিন কত ওয়াক্ত কাজা পড়বেন?' : 'Your Daily Qaza Goal'}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={dailyTarget}
                  onChange={(e) => setDailyTarget(e.target.value)}
                  className="min-h-[38px] w-20 rounded-xl border border-white/25 bg-white/15 px-3 text-base font-bold text-white tabular-nums focus:outline-none"
                />
                <span className="text-xs text-white/85">
                  {locale === 'bn' ? 'ওয়াক্ত / দিন' : 'waqts / day'}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-white/75">
                {locale === 'bn'
                  ? `আনুমানিক সমাপ্তি: ${calculation.estimatedCompletionDate} (${calculation.estimatedCompletionDays} দিন)`
                  : `Est. completion: ${calculation.estimatedCompletionDate} (${calculation.estimatedCompletionDays} days)`}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-2 sm:items-end">
              <div className="text-xs text-white/80 sm:text-right">
                {locale === 'bn'
                  ? `গড় কাজা সময়কাল: প্রায় ${calculation.baselineYears} বছর`
                  : `Average span: ~${calculation.baselineYears} yrs`}
              </div>
              <Button
                variant="secondary"
                size="md"
                onClick={handleSaveToLedger}
                className="w-full sm:w-auto border-0 bg-white text-[#0B3D32] hover:bg-[#FAF7F2]"
              >
                <CheckCircle2 className="h-4 w-4 text-[#145A46]" aria-hidden="true" />
                <span>
                  {locale === 'bn' ? 'এই হিসাব খতিয়ানে সেভ করুন' : 'Save to My Qaza Ledger'}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* Recommended Personal Repayment Plans */}
      <SurfaceCard className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[var(--accent-gold)]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[var(--text-main)]">
            {locale === 'bn'
              ? 'আপনার জন্য প্রস্তাবিত কাজা পরিশোধ পরিকল্পনা'
              : 'Recommended Qaza Completion Plans'}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {calculation.plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl border p-4 space-y-2 ${
                plan.id === 'standard'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/50'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--brand-primary)]">
                  {locale === 'bn'
                    ? `প্রতিদিন ${plan.dailyWaqts} ওয়াক্ত`
                    : `${plan.dailyWaqts} waqts / day`}
                </span>
                <span className="text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                  {locale === 'bn' ? `≈ ${plan.yearsNeeded} বছর` : `≈ ${plan.yearsNeeded} yrs`}
                </span>
              </div>
              <div className="text-sm font-bold text-[var(--text-main)]">
                {locale === 'bn' ? plan.labelBn : plan.labelEn}
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {locale === 'bn' ? plan.scheduleBn : plan.scheduleEn}
              </p>
              <div className="pt-1 text-[11px] font-semibold text-[var(--text-main)] tabular-nums">
                {locale === 'bn'
                  ? `সম্ভাব্য শেষ তারিখ: ${plan.finishDate}`
                  : `Target finish: ${plan.finishDate}`}
              </div>
            </div>
          ))}
        </div>
      </SurfaceCard>

      {/* Fiqh Guide: Best Times, Forbidden Times, How to Pray & Niyyah */}
      <SurfaceCard className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[var(--text-main)]">
              {locale === 'bn'
                ? 'কাজা নামাজ কখন ও কীভাবে পড়া উত্তম? (বিস্তারিত মাসআলা)'
                : 'When & How to Pray Qaza Namaz (Complete Fiqh Guide)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowGuidance((v) => !v)}
            className="text-xs font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer"
          >
            {showGuidance
              ? locale === 'bn'
                ? 'লুকান'
                : 'Hide'
              : locale === 'bn'
              ? 'বিস্তারিত দেখুন'
              : 'Show Guide'}
          </button>
        </div>

        {showGuidance && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--brand-primary)]">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>
                  {locale === 'bn'
                    ? 'কোন সময় কাজা নামাজ পড়লে সবচেয়ে ভালো?'
                    : 'Best Times to Pray Qaza'}
                </span>
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {(locale === 'bn'
                  ? QAZA_FIQH_GUIDANCE.bestTimesBn
                  : QAZA_FIQH_GUIDANCE.bestTimesEn
                ).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 rounded-xl border border-[var(--status-warning)]/30 bg-[var(--status-warning-soft)] p-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--status-warning)]">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {locale === 'bn'
                      ? 'যে ৩টি নিষিদ্ধ সময়ে কোনো নামাজ পড়া যাবে না'
                      : '3 Forbidden Solar Times'}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-[var(--text-main)]">
                  {(locale === 'bn'
                    ? QAZA_FIQH_GUIDANCE.forbiddenTimesBn
                    : QAZA_FIQH_GUIDANCE.forbiddenTimesEn
                  ).map((item, idx) => (
                    <li key={idx}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="text-sm font-bold text-[var(--text-main)]">
                {locale === 'bn'
                  ? 'কীভাবে কাজা নামাজ আদায় করবেন ও নিয়ত করবেন?'
                  : 'How to Pray & Make Niyyah for Qaza'}
              </div>
              <ol className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)] list-decimal pl-4">
                {(locale === 'bn'
                  ? QAZA_FIQH_GUIDANCE.howToPrayStepsBn
                  : QAZA_FIQH_GUIDANCE.howToPrayStepsEn
                ).map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>

              <div className="rounded-xl border border-[var(--brand-primary)]/25 bg-[var(--brand-soft)]/50 p-3">
                <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--brand-primary)]">
                  {locale === 'bn' ? 'নিয়তের নমুনা' : 'Sample Intention (Niyyah)'}
                </div>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--text-main)]">
                  {locale === 'bn'
                    ? QAZA_FIQH_GUIDANCE.niyyahFormulaBn
                    : QAZA_FIQH_GUIDANCE.niyyahFormulaEn}
                </p>
              </div>
            </div>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
