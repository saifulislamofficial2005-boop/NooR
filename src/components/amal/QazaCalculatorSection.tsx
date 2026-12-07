import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ALL_TRACKED_WAQTS,
  computeSalatAndQazaSummary,
} from '../../shared/ibadahStats';
import {
  QAZA_FIQH_GUIDANCE,
  computeLifetimeQaza,
  computeQazaRecoveryPlan,
} from '../../shared/qazaCalculator';
import type { SalatWaqt } from '../../shared/validation';
import { getTodayDateKey } from '../../state/guestStore';
import { Button, SurfaceCard } from '../ui/Primitives';

const WAQT_LABELS: Record<
  SalatWaqt,
  { bn: string; en: string; rakatBn: string; rakatEn: string }
> = {
  fajr: { bn: 'ফজর', en: 'Fajr', rakatBn: '২ রাকাত ফরজ', rakatEn: '2 Fard' },
  dhuhr: { bn: 'যোহর', en: 'Dhuhr', rakatBn: '৪ রাকাত ফরজ', rakatEn: '4 Fard' },
  asr: { bn: 'আসর', en: 'Asr', rakatBn: '৪ রাকাত ফরজ', rakatEn: '4 Fard' },
  maghrib: { bn: 'মাগরিব', en: 'Maghrib', rakatBn: '৩ রাকাত ফরজ', rakatEn: '3 Fard' },
  isha: { bn: 'এশা', en: 'Isha', rakatBn: '৪ রাকাত ফরজ', rakatEn: '4 Fard' },
  witr: { bn: 'বিতর', en: 'Witr', rakatBn: '৩ রাকাত ওয়াজিব', rakatEn: '3 Wajib' },
};

interface QazaCalculatorSectionProps {
  onJumpToDateLogger: (dateKey: string) => void;
}

export function QazaCalculatorSection({
  onJumpToDateLogger,
}: QazaCalculatorSectionProps) {
  const {
    locale,
    state,
    updateQazaLedger,
    applyDetailedQazaCalculation,
    repayQazaPrayer,
    pushToast,
  } = useApp();

  const today = getTodayDateKey();
  const isBn = locale === 'bn';
  const numLoc = isBn ? 'bn-BD' : 'en-US';

  const [calcMode, setCalcMode] = useState<'birth_year' | 'date_range'>(
    state.qazaLedger.obligationStartDate && !state.qazaLedger.birthYear
      ? 'date_range'
      : 'birth_year'
  );
  const [birthYear, setBirthYear] = useState<string>(
    String(state.qazaLedger.birthYear ?? 2000)
  );
  const [balighAge, setBalighAge] = useState<string>(
    String(state.qazaLedger.balighAge ?? 13)
  );
  const [startDate, setStartDate] = useState<string>(
    state.qazaLedger.obligationStartDate ?? '2015-01-01'
  );
  const [endDate, setEndDate] = useState<string>(today);
  const [exemptDaysPerMonth, setExemptDaysPerMonth] = useState<string>(
    String(state.qazaLedger.exemptDaysPerMonth ?? 0)
  );
  const [includeWitr, setIncludeWitr] = useState<boolean>(true);
  const [alreadyPrayed, setAlreadyPrayed] = useState<Record<SalatWaqt, string>>({
    fajr: '0',
    dhuhr: '0',
    asr: '0',
    maghrib: '0',
    isha: '0',
    witr: '0',
  });
  const [dailyPace, setDailyPace] = useState<number>(
    state.qazaLedger.dailyQazaTarget ?? 5
  );
  const [specificDateToLog, setSpecificDateToLog] = useState<string>(today);

  const previewResult = useMemo(
    () =>
      computeLifetimeQaza({
        mode: calcMode,
        birthYear: Number(birthYear) || 2000,
        balighAge: Number(balighAge) || 13,
        startDate,
        endDate,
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
      }),
    [
      calcMode,
      birthYear,
      balighAge,
      startDate,
      endDate,
      exemptDaysPerMonth,
      includeWitr,
      alreadyPrayed,
    ]
  );

  const salatSummary = useMemo(
    () => computeSalatAndQazaSummary(state.dailyIbadah, state.qazaLedger, today),
    [state.dailyIbadah, state.qazaLedger, today]
  );

  const recoveryPlan = useMemo(
    () => computeQazaRecoveryPlan(salatSummary.qazaTotalRemaining, dailyPace),
    [salatSummary.qazaTotalRemaining, dailyPace]
  );

  const applyPrayedPercentage = (pct: number) => {
    const days = previewResult.effectiveObligatedDays;
    const count = Math.round((days * pct) / 100);
    setAlreadyPrayed({
      fajr: String(count),
      dhuhr: String(count),
      asr: String(count),
      maghrib: String(count),
      isha: String(count),
      witr: includeWitr ? String(count) : '0',
    });
  };

  const handleSaveCalculation = (e: React.FormEvent) => {
    e.preventDefault();
    applyDetailedQazaCalculation(previewResult, {
      birthYear: calcMode === 'birth_year' ? Number(birthYear) || 2000 : undefined,
      balighAge: calcMode === 'birth_year' ? Number(balighAge) || 13 : undefined,
      exemptDaysPerMonth: Number(exemptDaysPerMonth) || 0,
      dailyQazaTarget: dailyPace,
    });
    pushToast(
      isBn
        ? `হিসাব সংরক্ষিত হয়েছে — মোট ${previewResult.totalRemainingPrayers.toLocaleString('bn-BD')} ওয়াক্ত কাজা বোর্ডে যুক্ত হয়েছে।`
        : `Saved — ${previewResult.totalRemainingPrayers.toLocaleString('en-US')} remaining Qaza prayers updated on your board.`,
      'success'
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. COMPLETE LIFETIME QAZA CALCULATOR (Birth Year / Date Range + Already Prayed) */}
      <SurfaceCard className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {isBn
                ? 'পূর্ণাঙ্গ জীবনের কাজা নামাজ (কাজা-ই-উমরি) ক্যালকুলেটর'
                : 'Complete Lifetime Qaza Namaz Calculator'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {isBn
                ? 'আপনার জন্ম সাল ও বালেগ হওয়ার বয়স অথবা নির্দিষ্ট তারিখ দিন, এরপর কোন ওয়াক্ত কতটা পড়েছেন তা বিয়োগ করে নিখুঁত কাজা হিসাব বের করুন।'
                : 'Enter your birth year & puberty age or exact obligation dates, then deduct prayers already offered per waqt for an accurate Qaza ledger.'}
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
          <button
            type="button"
            onClick={() => setCalcMode('birth_year')}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
              calcMode === 'birth_year'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {isBn ? 'জন্ম সাল ও বয়স দিয়ে' : 'By Birth Year & Age'}
          </button>
          <button
            type="button"
            onClick={() => setCalcMode('date_range')}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
              calcMode === 'date_range'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {isBn ? 'নির্দিষ্ট তারিখ দিয়ে' : 'By Exact Dates'}
          </button>
        </div>

        <form onSubmit={handleSaveCalculation} className="space-y-5">
          {calcMode === 'birth_year' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="qaza-birth-year"
                  className="mb-1 block text-xs font-medium text-[var(--text-main)]"
                >
                  {isBn ? 'জন্ম সাল (Birth Year)' : 'Birth Year'}
                </label>
                <input
                  id="qaza-birth-year"
                  type="number"
                  min={1930}
                  max={2026}
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)]"
                />
              </div>

              <div>
                <label
                  htmlFor="qaza-baligh-age"
                  className="mb-1 block text-xs font-medium text-[var(--text-main)]"
                >
                  {isBn ? 'কত বছর বয়সে ফরজ হয়েছে (বালেগ বয়স)' : 'Puberty / Obligation Age'}
                </label>
                <input
                  id="qaza-baligh-age"
                  type="number"
                  min={9}
                  max={25}
                  value={balighAge}
                  onChange={(e) => setBalighAge(e.target.value)}
                  className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)]"
                />
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {isBn ? 'সাধারণত ১২–১৫ বছর' : 'Typically age 12–15'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="qaza-end-date-birth"
                  className="mb-1 block text-xs font-medium text-[var(--text-main)]"
                >
                  {isBn ? 'কোন তারিখ পর্যন্ত হিসাব' : 'Calculate Until Date'}
                </label>
                <input
                  id="qaza-end-date-birth"
                  type="date"
                  max={today}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)]"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="qaza-start-date"
                  className="mb-1 block text-xs font-medium text-[var(--text-main)]"
                >
                  {isBn ? 'কবে থেকে নামাজ ফরজ হয়েছে (শুরুর তারিখ)' : 'Obligation Start Date'}
                </label>
                <input
                  id="qaza-start-date"
                  type="date"
                  max={endDate}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)]"
                />
              </div>
              <div>
                <label
                  htmlFor="qaza-end-date-range"
                  className="mb-1 block text-xs font-medium text-[var(--text-main)]"
                >
                  {isBn ? 'শেষ তারিখ (আজ বা নির্দিষ্ট দিন)' : 'End Date (Today or Custom)'}
                </label>
                <input
                  id="qaza-end-date-range"
                  type="date"
                  max={today}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)]"
                />
              </div>
            </div>
          )}

          {/* Optional Exemption Days & Witr */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qaza-exempt-days"
                className="mb-1 block text-xs font-medium text-[var(--text-main)]"
              >
                {isBn
                  ? 'মাসিক ওজর/হায়েয গড় দিন (নারীদের জন্য, পুরুষরা ০ রাখুন)'
                  : 'Monthly Exempt Days (Sisters only; keep 0 otherwise)'}
              </label>
              <input
                id="qaza-exempt-days"
                type="number"
                min={0}
                max={10}
                value={exemptDaysPerMonth}
                onChange={(e) => setExemptDaysPerMonth(e.target.value)}
                className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)]"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeWitr}
                  onChange={(e) => setIncludeWitr(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                <span>
                  {isBn
                    ? 'হানাফি মাযহাব অনুযায়ী ওয়াজিব বিতর (৩ রাকাত) যুক্ত করুন'
                    : 'Include Wajib Witr prayer (Hanafi school)'}
                </span>
              </label>
            </div>
          </div>

          {/* Already Prayed Per-Waqt Deduction */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  {isBn
                    ? 'আপনি ইতিমধ্যে আনুমানিক কত ওয়াক্ত নামাজ পড়েছেন? (বিয়োগ হবে)'
                    : 'How Many Prayers Have You Already Prayed? (Deducted)'}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {isBn
                    ? `ফরজ হওয়ার তারিখ (${previewResult.obligationStartDate}) থেকে মোট কার্যকর দিন: ${previewResult.effectiveObligatedDays.toLocaleString('bn-BD')} দিন`
                    : `Effective obligated days since ${previewResult.obligationStartDate}: ${previewResult.effectiveObligatedDays.toLocaleString('en-US')} days`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[0, 25, 50, 75].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => applyPrayedPercentage(pct)}
                    className="min-h-[32px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] cursor-pointer"
                  >
                    {isBn ? `${pct}% পড়েছি` : `${pct}% Prayed`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {ALL_TRACKED_WAQTS.map((waqt) => {
                const disabled = waqt === 'witr' && !includeWitr;
                return (
                  <div key={waqt}>
                    <label
                      htmlFor={`prayed-${waqt}`}
                      className="mb-1 block text-xs font-medium text-[var(--text-main)]"
                    >
                      {isBn ? WAQT_LABELS[waqt].bn : WAQT_LABELS[waqt].en}
                    </label>
                    <input
                      id={`prayed-${waqt}`}
                      type="number"
                      min={0}
                      max={previewResult.obligatedPerWaqt[waqt]}
                      disabled={disabled}
                      value={disabled ? '0' : alreadyPrayed[waqt]}
                      onChange={(e) =>
                        setAlreadyPrayed((prev) => ({ ...prev, [waqt]: e.target.value }))
                      }
                      className="tabular-nums min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-main)] disabled:opacity-45"
                    />
                    <div className="mt-1 tabular-nums text-[11px] text-[var(--text-muted)]">
                      {isBn
                        ? `বাকি: ${previewResult.remainingPerWaqt[waqt].toLocaleString('bn-BD')}`
                        : `Left: ${previewResult.remainingPerWaqt[waqt].toLocaleString('en-US')}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Calculation Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)]/70 px-4 py-3.5">
            <div className="space-y-0.5 text-xs">
              <div className="font-semibold text-[var(--text-main)]">
                {isBn
                  ? `হিসাবকৃত মোট বাকি কাজা: ${previewResult.totalRemainingPrayers.toLocaleString('bn-BD')} ওয়াক্ত`
                  : `Calculated Remaining Qaza: ${previewResult.totalRemainingPrayers.toLocaleString('en-US')} prayers`}
              </div>
              <div className="text-[var(--text-secondary)] tabular-nums">
                {isBn
                  ? `শুরুর তারিখ ${previewResult.obligationStartDate} · মোট ${previewResult.effectiveObligatedDays.toLocaleString('bn-BD')} কার্যকর দিন`
                  : `From ${previewResult.obligationStartDate} · ${previewResult.effectiveObligatedDays.toLocaleString('en-US')} obligated days`}
                {previewResult.exemptDaysDeducted > 0
                  ? isBn
                    ? ` (${previewResult.exemptDaysDeducted.toLocaleString('bn-BD')} ওজর দিন বাদ)`
                    : ` (${previewResult.exemptDaysDeducted.toLocaleString('en-US')} exempt days deducted)`
                  : ''}
              </div>
            </div>

            <Button type="submit">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>{isBn ? 'এই হিসাব সেভ ও প্রয়োগ করুন' : 'Apply & Save to Qaza Board'}</span>
            </Button>
          </div>
        </form>
      </SurfaceCard>

      {/* 2. JUMP TO SPECIFIC PAST DATE TO LOG INDIVIDUAL PRAYERS */}
      <SurfaceCard className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
            <Calendar className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>
              {isBn
                ? 'নির্দিষ্ট তারিখের নামাজ হিসাব যোগ বা সংশোধন করুন'
                : 'Log Prayers for Any Specific Past Date'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {isBn
              ? 'যেকোনো পুরোনো তারিখ বেছে নিয়ে সেদিন কোন কোন ওয়াক্ত পড়েছেন বা মিস হয়েছে তা সরাসরি রেকর্ড করুন।'
              : 'Pick any past calendar date to directly mark which prayers you performed or missed on that day.'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            type="date"
            max={today}
            value={specificDateToLog}
            onChange={(e) => setSpecificDateToLog(e.target.value)}
            aria-label={isBn ? 'তারিখ নির্বাচন' : 'Pick date'}
            className="tabular-nums min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-main)]"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onJumpToDateLogger(specificDateToLog || today)}
          >
            {isBn ? 'এই তারিখে যান' : 'Open Date'}
          </Button>
        </div>
      </SurfaceCard>

      {/* 3. PER-WAQT QAZA REPAYMENT BOARD + DIRECT MANUAL EDIT */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {isBn ? 'ওয়াক্তভিত্তিক কাজা আদায় ও সংশোধন বোর্ড' : 'Per-Waqt Qaza Repayment Board'}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {isBn
                ? 'প্রতিটি ওয়াক্ত আদায় করলে "-১ আদায়" চাপুন অথবা সরাসরি সংখ্যা বসিয়ে আপডেট করুন।'
                : 'Tap Paid as you complete Qaza prayers, or edit any waqt count directly.'}
            </p>
          </div>
          <span className="tabular-nums text-sm font-bold text-[var(--brand-primary)]">
            {salatSummary.qazaCompletionPct}% {isBn ? 'সম্পন্ন' : 'Repaid'}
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
            const meta = WAQT_LABELS[waqt];
            const remaining = state.qazaLedger[waqt];
            return (
              <div
                key={waqt}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-main)]">
                      {isBn ? meta.bn : meta.en}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {isBn ? meta.rakatBn : meta.rakatEn}
                    </div>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={50000}
                    aria-label={`${isBn ? meta.bn : meta.en} remaining`}
                    value={remaining}
                    onChange={(e) => {
                      const val = Math.min(50000, Math.max(0, Math.round(Number(e.target.value) || 0)));
                      updateQazaLedger({ [waqt]: val });
                    }}
                    className="tabular-nums w-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-right text-lg font-bold text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <Button
                    size="sm"
                    disabled={remaining <= 0}
                    onClick={() => {
                      repayQazaPrayer(waqt, 1);
                      pushToast(
                        isBn
                          ? `১ ওয়াক্ত ${meta.bn} কাজা আদায় হিসাব হয়েছে।`
                          : `Recorded 1 ${meta.en} Qaza prayer repaid.`,
                        'success'
                      );
                    }}
                    className="flex-1"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isBn ? '১টি আদায়' : 'Paid 1'}</span>
                  </Button>

                  <button
                    type="button"
                    disabled={remaining < 5}
                    onClick={() => repayQazaPrayer(waqt, 5)}
                    className="min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--brand-primary)] hover:border-[var(--brand-primary)] disabled:opacity-40 cursor-pointer"
                  >
                    -5
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateQazaLedger({ [waqt]: Math.min(50000, remaining + 1) })
                    }
                    aria-label={isBn ? '১টি যোগ করুন' : 'Add 1 missed'}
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

      {/* 4. SMART RECOVERY PLANNER: HOW FAST WILL YOU FINISH? */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {isBn ? 'স্মার্ট কাজা আদায় পরিকল্পনা (কবে শেষ হবে)' : 'Smart Qaza Repayment Schedule'}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { pace: 5, bn: 'দৈনিক ৫টি (১ দিন)', en: '5/day (1 day)' },
              { pace: 10, bn: 'দৈনিক ১০টি (২ দিন)', en: '10/day (2 days)' },
              { pace: 15, bn: 'দৈনিক ১৫টি (৩ দিন)', en: '15/day (3 days)' },
            ].map((opt) => (
              <button
                key={opt.pace}
                type="button"
                onClick={() => {
                  setDailyPace(opt.pace);
                  updateQazaLedger({ dailyQazaTarget: opt.pace });
                }}
                className={`min-h-[34px] rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  dailyPace === opt.pace
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                {isBn ? opt.bn : opt.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--text-muted)]">
              {isBn ? 'দৈনিক লক্ষ্যমাত্রা' : 'Daily Target'}
            </div>
            <div className="mt-1 tabular-nums text-xl font-bold text-[var(--text-main)]">
              {recoveryPlan.dailyQazaPace.toLocaleString(numLoc)}{' '}
              <span className="text-xs font-normal text-[var(--text-secondary)]">
                {isBn ? 'ওয়াক্ত / দিন' : 'prayers / day'}
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--text-muted)]">
              {isBn ? 'সম্ভাব্য সময় লাগবে' : 'Estimated Duration'}
            </div>
            <div className="mt-1 tabular-nums text-xl font-bold text-[var(--brand-primary)]">
              {recoveryPlan.daysToComplete === 0
                ? isBn
                  ? 'সম্পন্ন!'
                  : 'Complete!'
                : recoveryPlan.yearsToComplete >= 1
                ? isBn
                  ? `~${recoveryPlan.yearsToComplete.toLocaleString('bn-BD')} বছর (${recoveryPlan.daysToComplete.toLocaleString('bn-BD')} দিন)`
                  : `~${recoveryPlan.yearsToComplete} yrs (${recoveryPlan.daysToComplete.toLocaleString('en-US')} days)`
                : isBn
                ? `${recoveryPlan.daysToComplete.toLocaleString('bn-BD')} দিন (~${recoveryPlan.monthsToComplete} মাস)`
                : `${recoveryPlan.daysToComplete} days (~${recoveryPlan.monthsToComplete} mos)`}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--text-muted)]">
              {isBn ? 'সম্ভাব্য সমাপ্তির তারিখ' : 'Projected Completion Date'}
            </div>
            <div className="mt-1 tabular-nums text-xl font-bold text-[var(--accent-gold)]">
              {recoveryPlan.daysToComplete === 0
                ? isBn
                  ? 'আলহামদুলিল্লাহ'
                  : 'Alhamdulillah'
                : recoveryPlan.estimatedFinishDate}
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* 5. WHEN TO PRAY QAZA & HOW TO PERFORM IT (COMPLETE FIQH GUIDANCE) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SurfaceCard className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              {isBn ? 'কাজা নামাজ কোন সময় পড়া উত্তম ও কখন নিষিদ্ধ?' : 'Best & Forbidden Times for Qaza'}
            </h3>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {(isBn ? QAZA_FIQH_GUIDANCE.bestTimesBn : QAZA_FIQH_GUIDANCE.bestTimesEn).map(
              (line, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                  <span>{line}</span>
                </li>
              )
            )}
          </ul>
        </SurfaceCard>

        <SurfaceCard className="space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              {isBn ? 'কাজা নামাজের নিয়ত, কসর ও আদায়ের সহজ নিয়ম' : 'Niyyah, Qasr & Tartib Rules'}
            </h3>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {(isBn ? QAZA_FIQH_GUIDANCE.howToPerformBn : QAZA_FIQH_GUIDANCE.howToPerformEn).map(
              (line, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]"
                    aria-hidden="true"
                  />
                  <span>{line}</span>
                </li>
              )
            )}
          </ul>
        </SurfaceCard>
      </div>
    </div>
  );
}
