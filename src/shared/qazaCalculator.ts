import type { SalatWaqt } from './validation';

export interface QazaCalculationInput {
  mode: 'birth_year' | 'date_range';
  birthYear: number;
  balighAge: number;
  startDate: string; // YYYY-MM-DD (used in date_range mode)
  endDate: string; // YYYY-MM-DD (default today)
  exemptDaysPerMonth: number; // 0..10 (optional Hayd/Nifas days/month)
  includeWitr: boolean;
  alreadyPrayed: Record<SalatWaqt, number>;
}

export interface QazaCalculationResult {
  obligationStartDate: string;
  endDate: string;
  totalCalendarDays: number;
  exemptDaysDeducted: number;
  effectiveObligatedDays: number;
  obligatedPerWaqt: Record<SalatWaqt, number>;
  prayedDeducted: Record<SalatWaqt, number>;
  remainingPerWaqt: Record<SalatWaqt, number>;
  totalRemainingPrayers: number;
  baselineYears: number;
}

export interface QazaRecoveryPlan {
  dailyQazaPace: number;
  daysToComplete: number;
  monthsToComplete: number;
  yearsToComplete: number;
  estimatedFinishDate: string;
}

export function parseIsoDateUtc(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1920 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function formatIsoDateUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeLifetimeQaza(input: QazaCalculationInput): QazaCalculationResult {
  const todayUtc = new Date();
  const endDt =
    parseIsoDateUtc(input.endDate) ??
    new Date(Date.UTC(todayUtc.getFullYear(), todayUtc.getMonth(), todayUtc.getDate()));

  let startDt: Date;
  if (input.mode === 'birth_year') {
    const safeBirthYear = Math.min(endDt.getUTCFullYear(), Math.max(1930, Math.round(input.birthYear)));
    const safeBaligh = Math.min(25, Math.max(9, Math.round(input.balighAge)));
    const obligationYear = Math.min(endDt.getUTCFullYear(), safeBirthYear + safeBaligh);
    startDt = new Date(Date.UTC(obligationYear, 0, 1));
  } else {
    startDt = parseIsoDateUtc(input.startDate) ?? new Date(endDt.getTime() - 365 * 86400000);
  }

  if (startDt.getTime() > endDt.getTime()) {
    startDt = new Date(endDt.getTime());
  }

  const totalCalendarDays = Math.max(
    0,
    Math.floor((endDt.getTime() - startDt.getTime()) / 86400000)
  );

  const safeExemptPerMonth = Math.min(10, Math.max(0, Number(input.exemptDaysPerMonth) || 0));
  const exemptDaysDeducted = Math.min(
    totalCalendarDays,
    Math.round((totalCalendarDays / 30.4375) * safeExemptPerMonth)
  );
  const effectiveObligatedDays = Math.max(0, totalCalendarDays - exemptDaysDeducted);

  const obligatedPerWaqt: Record<SalatWaqt, number> = {
    fajr: Math.min(50000, effectiveObligatedDays),
    dhuhr: Math.min(50000, effectiveObligatedDays),
    asr: Math.min(50000, effectiveObligatedDays),
    maghrib: Math.min(50000, effectiveObligatedDays),
    isha: Math.min(50000, effectiveObligatedDays),
    witr: input.includeWitr ? Math.min(50000, effectiveObligatedDays) : 0,
  };

  const clampPrayed = (val: number, maxVal: number) =>
    Math.min(maxVal, Math.max(0, Math.round(Number(val) || 0)));

  const prayedDeducted: Record<SalatWaqt, number> = {
    fajr: clampPrayed(input.alreadyPrayed.fajr, obligatedPerWaqt.fajr),
    dhuhr: clampPrayed(input.alreadyPrayed.dhuhr, obligatedPerWaqt.dhuhr),
    asr: clampPrayed(input.alreadyPrayed.asr, obligatedPerWaqt.asr),
    maghrib: clampPrayed(input.alreadyPrayed.maghrib, obligatedPerWaqt.maghrib),
    isha: clampPrayed(input.alreadyPrayed.isha, obligatedPerWaqt.isha),
    witr: input.includeWitr ? clampPrayed(input.alreadyPrayed.witr, obligatedPerWaqt.witr) : 0,
  };

  const remainingPerWaqt: Record<SalatWaqt, number> = {
    fajr: Math.max(0, obligatedPerWaqt.fajr - prayedDeducted.fajr),
    dhuhr: Math.max(0, obligatedPerWaqt.dhuhr - prayedDeducted.dhuhr),
    asr: Math.max(0, obligatedPerWaqt.asr - prayedDeducted.asr),
    maghrib: Math.max(0, obligatedPerWaqt.maghrib - prayedDeducted.maghrib),
    isha: Math.max(0, obligatedPerWaqt.isha - prayedDeducted.isha),
    witr: Math.max(0, obligatedPerWaqt.witr - prayedDeducted.witr),
  };

  const totalRemainingPrayers =
    remainingPerWaqt.fajr +
    remainingPerWaqt.dhuhr +
    remainingPerWaqt.asr +
    remainingPerWaqt.maghrib +
    remainingPerWaqt.isha +
    remainingPerWaqt.witr;

  const avgDaysRemaining =
    (remainingPerWaqt.fajr +
      remainingPerWaqt.dhuhr +
      remainingPerWaqt.asr +
      remainingPerWaqt.maghrib +
      remainingPerWaqt.isha) /
    5;

  return {
    obligationStartDate: formatIsoDateUtc(startDt),
    endDate: formatIsoDateUtc(endDt),
    totalCalendarDays,
    exemptDaysDeducted,
    effectiveObligatedDays,
    obligatedPerWaqt,
    prayedDeducted,
    remainingPerWaqt,
    totalRemainingPrayers,
    baselineYears: Math.round((avgDaysRemaining / 365) * 10) / 10,
  };
}

export function computeQazaRecoveryPlan(
  totalRemainingPrayers: number,
  dailyQazaPace: number,
  fromDate: Date = new Date()
): QazaRecoveryPlan {
  const safePace = Math.max(1, Math.min(50, Math.round(dailyQazaPace)));
  const safeRemaining = Math.max(0, Math.round(totalRemainingPrayers));
  const daysToComplete = safeRemaining === 0 ? 0 : Math.ceil(safeRemaining / safePace);

  const finish = new Date(
    Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate())
  );
  finish.setUTCDate(finish.getUTCDate() + daysToComplete);

  return {
    dailyQazaPace: safePace,
    daysToComplete,
    monthsToComplete: Math.round((daysToComplete / 30.4375) * 10) / 10,
    yearsToComplete: Math.round((daysToComplete / 365.25) * 10) / 10,
    estimatedFinishDate: formatIsoDateUtc(finish),
  };
}

export const QAZA_FIQH_GUIDANCE = {
  bestTimesBn: [
    'প্রতিদিনের ৫ ওয়াক্ত ফরজ নামাজের আগে বা পরে (যেমন: আজকের ফজরের সাথে ১ ওয়াক্ত কাজা ফজর, যোহরের সাথে ১ ওয়াক্ত কাজা যোহর) আদায় করা সবচেয়ে সহজ ও ধারাবাহিক।',
    'সারা দিন-রাতের যেকোনো সময় কাজা নামাজ পড়া জায়েজ—শুধু ৩টি নিষিদ্ধ সময় ছাড়া: (১) সূর্যোদয়ের সময় (~১৫ মিনিট), (২) ঠিক দুপুর বা যাওয়াল (~১০ মিনিট), (৩) সূর্যাস্তের সময় (~১৫ মিনিট)।',
    'আসরের ফরজ পড়ার পর সূর্য হলুদ হওয়ার আগে এবং ফজরের ফরজের পর সূর্যোদয়ের আগে নফল পড়া মাকরুহ হলেও কাজা নামাজ আদায় করা জায়েজ (লোকচক্ষুর আড়ালে পড়া উত্তম)।',
  ],
  bestTimesEn: [
    'The easiest sustainable method is praying 1 Qaza alongside each current daily prayer (e.g., 1 Qaza Fajr with Fajr, 1 Qaza Dhuhr with Dhuhr).',
    'Qaza prayers may be offered at any hour of the day or night except the 3 forbidden times: sunrise (~15 min), solar zenith/zawal (~10 min), and sunset (~15 min).',
    'Even after Fajr or Asr (when voluntary Nafl is disliked), making up missed Fard Qaza prayers is valid (best performed privately).',
  ],
  howToPerformBn: [
    'শুধুমাত্র ফরজ (ফজর ২, যোহর ৪, আসর ৪, মাগরিব ৩, এশা ৪ রাকাত) এবং হানাফি মাযহাব অনুযায়ী ওয়াজিব বিতর (৩ রাকাত) কাজা পড়তে হয়—সুন্নত বা নফলের কাজা নেই।',
    'নিয়তের সহজ নিয়ম (অনেক দিনের কাজা হলে): "আমি আমার জিম্মায় থাকা প্রথম (অথবা সর্বশেষ) কাজা ফজর নামাজের ২ রাকাত ফরজ আদায় করছি।" নির্দিষ্ট তারিখ মনে না থাকলেও নামাজ শুদ্ধ হবে।',
    'সফর অবস্থায় কোনো ৪ রাকাত ফরজ (যোহর, আসর, এশা) কাজা হয়ে থাকলে তা বাড়ি ফিরেও ২ রাকাত (কসর) হিসেবেই কাজা পড়বেন; আর বাড়িতে থাকা অবস্থায় কাজা হলে সফরে গিয়েও পূর্ণ ৪ রাকাত পড়তে হবে।',
    'তারতীব (ক্রম): যাদের জীবনে মোট কাজা ৬ ওয়াক্তের কম (সাহেবে তারতীব), তাদের জন্য আগে কাজা পড়ে তারপর বর্তমান ওয়াক্ত পড়া ওয়াজিব। তবে কাজা ৬ ওয়াক্ত বা তার বেশি হলে তারতীব জরুরি নয়—যেকোনো ওয়াক্তের কাজা আগে-পরে পড়া যাবে।',
  ],
  howToPerformEn: [
    'Only obligatory Fard prayers (2 Fajr, 4 Dhuhr, 4 Asr, 3 Maghrib, 4 Isha) and Wajib Witr (3 rakats in Hanafi fiqh) are made up—Sunnah and Nafl prayers are not repeated.',
    'Simple Niyyah for many missed prayers: intend "the earliest (or latest) missed Fajr prayer owed by me." Exact dates are not required for validity.',
    'If a 4-rakat prayer was missed while traveling (Safar), make it up as 2 rakats (Qasr) even at home; if missed at home, make it up as 4 rakats even while traveling.',
    'Order (Tartib): If you have fewer than 6 missed prayers total, pray the missed prayer before the current one. Once 6 or more prayers are owed, Tartib is waived and you may repay in any order.',
  ],
} as const;
