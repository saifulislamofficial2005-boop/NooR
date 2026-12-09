// ============================================================================
// NOOR — Complete Qaza Namaz Calculator & Personal Repayment Schedule Engine
// Supports:
//  1) Exact Date of Birth (YYYY-MM-DD) + Baligh age -> exact days until today
//  2) Birth Year + Baligh age -> calendar days until end date
//  3) Exact Start Date -> End Date custom range
//  4) Per-waqt already-prayed counts + optional sync with Daily Diary logs
//  5) Monthly exemption days (for sisters) & detailed fiqh repayment plans
// ============================================================================

import type { DailyIbadahEntry, SalatWaqt } from './validation';

export type QazaCalculationMode = 'birth_date' | 'birth_year' | 'date_range';

export interface QazaCalculationInput {
  mode: QazaCalculationMode;
  birthDate?: string; // YYYY-MM-DD (used when mode === 'birth_date')
  birthYear?: number; // e.g., 1998 (used when mode === 'birth_year')
  balighAge?: number; // e.g., 12–15
  startDate?: string; // YYYY-MM-DD (used when mode === 'date_range')
  endDate: string; // YYYY-MM-DD (usually today)
  exemptDaysPerMonth?: number; // 0..10 (menstruation / post-natal exemption for women)
  includeWitr: boolean;
  alreadyPrayed: Partial<Record<SalatWaqt, number>>; // Prayers already offered during that span
  dailyQazaTarget: number; // Number of Qaza waqts planned per day (e.g., 5 = 1 full Qaza day/day)
}

export interface QazaCalculationResult {
  obligationStartDate: string;
  endDate: string;
  totalCalendarDays: number;
  exemptDaysDeducted: number;
  obligatedDays: number;
  remainingPerWaqt: Record<SalatWaqt, number>;
  totalRemainingWaqts: number;
  totalPrayedDeducted: number;
  baselineYears: number;
  estimatedCompletionDays: number;
  estimatedCompletionDate: string;
  plans: Array<{
    id: 'steady' | 'standard' | 'accelerated';
    dailyWaqts: number;
    daysNeeded: number;
    yearsNeeded: number;
    finishDate: string;
    labelBn: string;
    labelEn: string;
    scheduleBn: string;
    scheduleEn: string;
  }>;
}

export interface QazaGuidanceBlock {
  bestTimesBn: string[];
  bestTimesEn: string[];
  forbiddenTimesBn: string[];
  forbiddenTimesEn: string[];
  howToPrayStepsBn: string[];
  howToPrayStepsEn: string[];
  niyyahFormulaBn: string;
  niyyahFormulaEn: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function parseIsoDateUtc(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

export function formatUtcDateIso(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(dateStr: string, days: number): string {
  const base = parseIsoDateUtc(dateStr) ?? new Date();
  const next = new Date(base.getTime() + Math.max(0, days) * MS_PER_DAY);
  return formatUtcDateIso(next);
}

export function addYearsToIsoDate(dateStr: string, years: number): string | null {
  const dt = parseIsoDateUtc(dateStr);
  if (!dt) return null;
  const targetYear = dt.getUTCFullYear() + years;
  const month = dt.getUTCMonth();
  const day = dt.getUTCDate();
  // Handle Feb 29 cleanly in non-leap years -> Feb 28
  const maxDayInMonth = new Date(Date.UTC(targetYear, month + 1, 0)).getUTCDate();
  const safeDay = Math.min(day, maxDayInMonth);
  return formatUtcDateIso(new Date(Date.UTC(targetYear, month, safeDay)));
}

/**
 * Counts how many times each waqt has been logged as 'prayed' or 'qaza_done'
 * across the user's entire Daily Ibadah Diary.
 */
export function computeDiaryLoggedPrayerCounts(
  dailyIbadah: Record<string, DailyIbadahEntry>
): Record<SalatWaqt, number> {
  const counts: Record<SalatWaqt, number> = {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
    witr: 0,
  };
  const waqts: SalatWaqt[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'witr'];
  for (const entry of Object.values(dailyIbadah)) {
    for (const w of waqts) {
      if (entry[w] === 'prayed' || entry[w] === 'qaza_done') {
        counts[w] += 1;
      }
    }
  }
  return counts;
}

/**
 * Pure, deterministic Qaza Namaz calculation.
 * Computes exact obligated days from DOB/Birth Year/Date Range, deducts exemptions
 * and already-prayed per-waqt counts, and builds realistic daily repayment timelines.
 */
export function calculateDetailedQaza(input: QazaCalculationInput): QazaCalculationResult {
  const endDateObj = parseIsoDateUtc(input.endDate) ?? new Date();
  const safeEndIso = formatUtcDateIso(endDateObj);
  const currentYear = endDateObj.getUTCFullYear();

  const balighAge = Math.min(25, Math.max(9, Math.round(input.balighAge ?? 14)));
  let startDateObj: Date;

  if (input.mode === 'birth_date' && input.birthDate) {
    const startIsoFromDob = addYearsToIsoDate(input.birthDate, balighAge);
    const parsed = startIsoFromDob ? parseIsoDateUtc(startIsoFromDob) : null;
    startDateObj = parsed ?? new Date(Date.UTC(currentYear - 1, 0, 1));
  } else if (input.mode === 'birth_year') {
    const birthYear = Math.min(
      currentYear,
      Math.max(1930, Math.round(input.birthYear ?? currentYear - 25))
    );
    const startYear = birthYear + balighAge;
    startDateObj = new Date(Date.UTC(startYear, 0, 1));
  } else {
    const parsedStart = input.startDate ? parseIsoDateUtc(input.startDate) : null;
    startDateObj = parsedStart ?? new Date(Date.UTC(endDateObj.getUTCFullYear() - 1, 0, 1));
  }

  const startIso = formatUtcDateIso(startDateObj);
  const rawDays = Math.floor((endDateObj.getTime() - startDateObj.getTime()) / MS_PER_DAY) + 1;
  const totalCalendarDays = Math.min(36500, Math.max(0, rawDays));

  const exemptPerMonth = Math.min(10, Math.max(0, Number(input.exemptDaysPerMonth ?? 0)));
  const approxMonths = totalCalendarDays / 30.4375;
  const exemptDaysDeducted = Math.min(totalCalendarDays, Math.round(approxMonths * exemptPerMonth));
  const obligatedDays = Math.max(0, totalCalendarDays - exemptDaysDeducted);

  const clampPrayed = (val: unknown) => {
    const n = Number(val);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(50000, Math.round(n));
  };

  const prayedFajr = clampPrayed(input.alreadyPrayed.fajr);
  const prayedDhuhr = clampPrayed(input.alreadyPrayed.dhuhr);
  const prayedAsr = clampPrayed(input.alreadyPrayed.asr);
  const prayedMaghrib = clampPrayed(input.alreadyPrayed.maghrib);
  const prayedIsha = clampPrayed(input.alreadyPrayed.isha);
  const prayedWitr = input.includeWitr ? clampPrayed(input.alreadyPrayed.witr) : 0;

  const remainingPerWaqt: Record<SalatWaqt, number> = {
    fajr: Math.max(0, obligatedDays - prayedFajr),
    dhuhr: Math.max(0, obligatedDays - prayedDhuhr),
    asr: Math.max(0, obligatedDays - prayedAsr),
    maghrib: Math.max(0, obligatedDays - prayedMaghrib),
    isha: Math.max(0, obligatedDays - prayedIsha),
    witr: input.includeWitr ? Math.max(0, obligatedDays - prayedWitr) : 0,
  };

  const totalRemainingWaqts =
    remainingPerWaqt.fajr +
    remainingPerWaqt.dhuhr +
    remainingPerWaqt.asr +
    remainingPerWaqt.maghrib +
    remainingPerWaqt.isha +
    remainingPerWaqt.witr;

  const totalPrayedDeducted =
    Math.min(obligatedDays, prayedFajr) +
    Math.min(obligatedDays, prayedDhuhr) +
    Math.min(obligatedDays, prayedAsr) +
    Math.min(obligatedDays, prayedMaghrib) +
    Math.min(obligatedDays, prayedIsha) +
    (input.includeWitr ? Math.min(obligatedDays, prayedWitr) : 0);

  const avgRemainingDays =
    (remainingPerWaqt.fajr +
      remainingPerWaqt.dhuhr +
      remainingPerWaqt.asr +
      remainingPerWaqt.maghrib +
      remainingPerWaqt.isha) /
    5;
  const baselineYears = Math.round((avgRemainingDays / 365) * 10) / 10;

  const safeTarget = Math.min(50, Math.max(1, Math.round(input.dailyQazaTarget || 5)));
  const estimatedCompletionDays =
    totalRemainingWaqts > 0 ? Math.ceil(totalRemainingWaqts / safeTarget) : 0;
  const estimatedCompletionDate = addDaysIso(safeEndIso, estimatedCompletionDays);

  const waqtsPerFullDay = input.includeWitr ? 6 : 5;
  const makePlan = (
    id: 'steady' | 'standard' | 'accelerated',
    dailyWaqts: number,
    labelBn: string,
    labelEn: string,
    scheduleBn: string,
    scheduleEn: string
  ) => {
    const daysNeeded = totalRemainingWaqts > 0 ? Math.ceil(totalRemainingWaqts / dailyWaqts) : 0;
    const yearsNeeded = Math.round((daysNeeded / 365) * 10) / 10;
    return {
      id,
      dailyWaqts,
      daysNeeded,
      yearsNeeded,
      finishDate: addDaysIso(safeEndIso, daysNeeded),
      labelBn,
      labelEn,
      scheduleBn,
      scheduleEn,
    };
  };

  const plans = [
    makePlan(
      'steady',
      Math.max(2, Math.round(waqtsPerFullDay / 2)),
      'সহজ ও নিয়মিত গতি (প্রতিদিন অর্ধেক দিন)',
      'Gentle Pace (Half Qaza Day / Day)',
      'ফজরের পর ১টি, যোহরের পর ১টি ও এশার পর ১টি কাজা আদায় করুন।',
      'Pray 1 Qaza after Fajr, 1 after Dhuhr, and 1 after Isha.'
    ),
    makePlan(
      'standard',
      waqtsPerFullDay,
      'সর্বোত্তম সুন্নাহ-বান্ধব রুটিন (প্রতিদিন ১ দিনের কাজা)',
      'Recommended Routine (1 Full Qaza Day / Day)',
      'প্রতিটি ফরজ ওয়াক্তের সাথে সেই ওয়াক্তের ১টি করে কাজা নামাজ (এবং এশার সাথে বিতর) আদায় করুন।',
      'Pair 1 missed prayer with every current daily prayer (plus Witr after Isha).'
    ),
    makePlan(
      'accelerated',
      waqtsPerFullDay * 2,
      'দ্রুত পরিশোধ পরিকল্পনা (প্রতিদিন ২ দিনের কাজা)',
      'Accelerated Plan (2 Full Qaza Days / Day)',
      'প্রতি ওয়াক্তে ২টি করে কাজা আদায় করুন—বিশেষত যোহরের পর, মাগরিবের পর ও এশার পর অতিরিক্ত সময় নিন।',
      'Pray 2 missed prayers with each daily waqt to complete twice as fast.'
    ),
  ];

  return {
    obligationStartDate: startIso,
    endDate: safeEndIso,
    totalCalendarDays,
    exemptDaysDeducted,
    obligatedDays,
    remainingPerWaqt,
    totalRemainingWaqts,
    totalPrayedDeducted,
    baselineYears,
    estimatedCompletionDays,
    estimatedCompletionDate,
    plans,
  };
}

export const QAZA_FIQH_GUIDANCE: QazaGuidanceBlock = {
  bestTimesBn: [
    'প্রতিটি ওয়াক্তের ফরজ নামাজের পর (ফজর ও আসরের পর ছাড়া) অথবা ফরজের আগে সেই ওয়াক্তের ১টি করে কাজা পড়া সবচেয়ে সহজ ও ধারাবাহিক।',
    'ইশরাকের পর (সূর্যোদয়ের ২০ মিনিট পর) থেকে যোহরের পূর্ব পর্যন্ত চাশতের সময়ে একসাথে একাধিক কাজা আদায় করা উত্তম।',
    'মাগরিবের সুন্নতের পর থেকে এশার আগে এবং এশার নামাজের পর থেকে ঘুমানোর আগে শান্ত মনে কাজা আদায় করা যায়।',
    'ফজর ও আসরের ফরজের পরেও কাজা পড়া জায়েয (শুধু সূর্যোদয় ও সূর্যাস্তের নিষিদ্ধ সময় এড়িয়ে চলতে হবে)—তবে লোকচক্ষুর আড়ালে পড়া উত্তম।',
  ],
  bestTimesEn: [
    'Pairing 1 Qaza prayer with each current daily prayer is the most sustainable way to finish years of missed prayers.',
    'Mid-morning (Duha/Chasht, ~20 mins after sunrise until 10 mins before Dhuhr) is an ideal quiet window for batching Qaza prayers.',
    'Between Maghrib and Isha, and after Isha before sleep, are calm windows without Makruh restrictions.',
    'Qaza prayers are valid after Fajr and Asr too, provided you avoid the three strictly forbidden solar times.',
  ],
  forbiddenTimesBn: [
    'ঠিক সূর্যোদয়ের সময় (সূর্য উঠতে শুরু করা থেকে প্রায় ১৫–২০ মিনিট পর্যন্ত)।',
    'ঠিক দ্বিপ্রহর বা সূর্য মাথার উপর স্থির থাকার সময় (যোহরের প্রায় ১০ মিনিট আগে)।',
    'ঠিক সূর্যাস্তের সময় (সূর্য লাল হয়ে অস্ত যাওয়া শুরু করলে; তবে ওই দিনের আসর পড়া যায়)।',
  ],
  forbiddenTimesEn: [
    'Exact Sunrise (from the start of sunrise until ~15–20 minutes after).',
    'Solar Noon / Zawal (about 10 minutes right before Dhuhr begins).',
    'Exact Sunset (when the sun turns pale/reddish and sets, except that day’s Asr).',
  ],
  howToPrayStepsBn: [
    'কাজা শুধু ফরজ নামাজের (ফজর ২, যোহর ৪, আসর ৪, মাগরিব ৩, এশা ৪ রাকাত) এবং হানাফি মতে বিতর ৩ রাকাতের আদায় করতে হয়; সুন্নত ও নফলের কাজা নেই।',
    'সুন্নত নামাজের পরিবর্তে কাজা আদায় করা যায়, তবে সুন্নাতে মুয়াক্কাদা বহাল রেখে আলাদাভাবে কাজা আদায় করা উত্তম।',
    'অনেক বছরের কাজা থাকলে নিয়ত করবেন: "আমার জিম্মায় থাকা প্রথম/সর্বশেষ ফজরের (বা যোহরের) কাজা নামাজ আদায় করছি"—প্রতিবার এভাবে নির্দিষ্ট করে নিয়ত করবেন।',
    'কাজা নামাজে রুকু-সিজদায় ৩ বারের জায়গায় ১ বার তাসবীহ বললেও আদায় হয়ে যায়, তবে ধীরস্থিরতা ও খুশু-খুযু বজায় রাখা উত্তম।',
    'যে দিন যে কাজা আদায় করবেন, সাথে সাথে NOOR-এর "আজকের আমল / কাজা আদায়" খতিয়ানে রেকর্ড করে রাখুন।',
  ],
  howToPrayStepsEn: [
    'Only obligatory (Fard) prayers (Fajr 2, Dhuhr 4, Asr 4, Maghrib 3, Isha 4) and Witr (3 rak‘ats in Hanafi fiqh) are made up—Sunnah and Nafl prayers do not require Qaza.',
    'If you have many missed prayers from unknown dates, intend: "I am praying the earliest (or most recent) missed Fajr/Dhuhr prayer I owe."',
    'Keep a steady daily quota rather than burning out; consistency is most beloved to Allah.',
    'Log each completed Qaza prayer immediately in NOOR so your remaining lifetime balance updates accurately.',
  ],
  niyyahFormulaBn:
    '“হে আল্লাহ, আমার জিম্মায় থাকা সর্বপ্রথম (অথবা সর্বশেষ) ফজর/যোহর/আসর/মাগরিব/এশার ফরজ কাজা নামাজ আপনার সন্তুষ্টির জন্য আদায় করছি।”',
  niyyahFormulaEn:
    '“O Allah, I intend to pray the earliest (or most recent) missed Fard prayer of Fajr/Dhuhr/Asr/Maghrib/Isha that is due upon me.”',
};
