import type { DailyIbadahEntry, QazaLedger, SalatWaqt } from './validation';

export const FARD_WAQTS: readonly SalatWaqt[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const ALL_TRACKED_WAQTS: readonly SalatWaqt[] = [
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
  'witr',
];

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKeyToLocalDate(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function shiftDateKey(dateKey: string, offsetDays: number): string {
  const dt = parseDateKeyToLocalDate(dateKey);
  dt.setDate(dt.getDate() + offsetDays);
  return formatDateKey(dt);
}

export function getRecentDateKeys(count: number, anchorDateKey: string): string[] {
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    out.push(shiftDateKey(anchorDateKey, -i));
  }
  return out;
}

export function countPrayedFardForDay(entry: DailyIbadahEntry | undefined): number {
  if (!entry) return 0;
  let count = 0;
  for (const w of FARD_WAQTS) {
    if (entry[w] === 'prayed' || entry[w] === 'qaza_done') count += 1;
  }
  return count;
}

export function countMissedFardForDay(entry: DailyIbadahEntry | undefined): number {
  if (!entry) return 0;
  let count = 0;
  for (const w of FARD_WAQTS) {
    if (entry[w] === 'missed') count += 1;
  }
  return count;
}

export interface QuranStreakStats {
  currentStreakDays: number;
  last30DaysCount: number;
  hadithLast30Days: number;
  zikrLast30Days: number;
}

export function computeQuranAndIbadahStreaks(
  dailyIbadah: Record<string, DailyIbadahEntry>,
  todayDateKey: string
): QuranStreakStats {
  // Current consecutive Quran reading streak (checks today; if not marked today yet, checks yesterday)
  let streak = 0;
  let cursor = dailyIbadah[todayDateKey]?.quranRead
    ? todayDateKey
    : shiftDateKey(todayDateKey, -1);

  for (let i = 0; i < 365; i += 1) {
    if (dailyIbadah[cursor]?.quranRead) {
      streak += 1;
      cursor = shiftDateKey(cursor, -1);
    } else {
      break;
    }
  }

  const last30 = getRecentDateKeys(30, todayDateKey);
  let last30DaysCount = 0;
  let hadithLast30Days = 0;
  let zikrLast30Days = 0;
  for (const key of last30) {
    const entry = dailyIbadah[key];
    if (entry?.quranRead) last30DaysCount += 1;
    if (entry?.hadithRead) hadithLast30Days += 1;
    if (entry?.zikrDone) zikrLast30Days += 1;
  }

  return {
    currentStreakDays: streak,
    last30DaysCount,
    hadithLast30Days,
    zikrLast30Days,
  };
}

export interface SalatAndQazaSummary {
  todayPrayed: number;
  todayMissed: number;
  last7DaysPrayed: number;
  last7DaysMissed: number;
  last30DaysPrayed: number;
  last30DaysPerfectDays: number;
  qazaTotalRemaining: number;
  qazaFardRemaining: number;
  qazaCompletedTotal: number;
  qazaCompletionPct: number;
  estimatedDaysAtOnePerWaqt: number;
}

export function computeSalatAndQazaSummary(
  dailyIbadah: Record<string, DailyIbadahEntry>,
  qazaLedger: QazaLedger,
  todayDateKey: string
): SalatAndQazaSummary {
  const todayEntry = dailyIbadah[todayDateKey];
  const todayPrayed = countPrayedFardForDay(todayEntry);
  const todayMissed = countMissedFardForDay(todayEntry);

  const last7 = getRecentDateKeys(7, todayDateKey);
  let last7DaysPrayed = 0;
  let last7DaysMissed = 0;
  for (const key of last7) {
    last7DaysPrayed += countPrayedFardForDay(dailyIbadah[key]);
    last7DaysMissed += countMissedFardForDay(dailyIbadah[key]);
  }

  const last30 = getRecentDateKeys(30, todayDateKey);
  let last30DaysPrayed = 0;
  let last30DaysPerfectDays = 0;
  for (const key of last30) {
    const p = countPrayedFardForDay(dailyIbadah[key]);
    last30DaysPrayed += p;
    if (p === 5) last30DaysPerfectDays += 1;
  }

  const qazaFardRemaining =
    qazaLedger.fajr +
    qazaLedger.dhuhr +
    qazaLedger.asr +
    qazaLedger.maghrib +
    qazaLedger.isha;
  const qazaTotalRemaining = qazaFardRemaining + qazaLedger.witr;
  const lifetimeDenominator = qazaTotalRemaining + qazaLedger.completedTotal;
  const qazaCompletionPct =
    lifetimeDenominator > 0
      ? Math.round((qazaLedger.completedTotal / lifetimeDenominator) * 100)
      : 0;
  const estimatedDaysAtOnePerWaqt = Math.max(
    qazaLedger.fajr,
    qazaLedger.dhuhr,
    qazaLedger.asr,
    qazaLedger.maghrib,
    qazaLedger.isha,
    qazaLedger.witr
  );

  return {
    todayPrayed,
    todayMissed,
    last7DaysPrayed,
    last7DaysMissed,
    last30DaysPrayed,
    last30DaysPerfectDays,
    qazaTotalRemaining,
    qazaFardRemaining,
    qazaCompletedTotal: qazaLedger.completedTotal,
    qazaCompletionPct,
    estimatedDaysAtOnePerWaqt,
  };
}

export interface FullDiaryAccounting {
  totalRecordedDays: number;
  totalFardPrayed: number;
  totalFardQazaDone: number;
  totalFardMissed: number;
  totalWitrPrayed: number;
  perWaqtPrayed: Record<SalatWaqt, number>;
  perWaqtQazaDone: Record<SalatWaqt, number>;
  perWaqtMissed: Record<SalatWaqt, number>;
  totalNaflCount: number;
  totalQuranDays: number;
  totalHadithDays: number;
  totalZikrDays: number;
  totalSadaqahDays: number;
  totalFastingDays: number;
  totalTasbihCount: number;
  totalDiaryNotes: number;
  totalHabitsCompleted: number;
}

export function isDiaryEntryNonEmpty(
  entry: DailyIbadahEntry | undefined,
  habitsForDate?: string[]
): boolean {
  if (habitsForDate && habitsForDate.length > 0) return true;
  if (!entry) return false;
  if (
    entry.fajr !== 'unmarked' ||
    entry.dhuhr !== 'unmarked' ||
    entry.asr !== 'unmarked' ||
    entry.maghrib !== 'unmarked' ||
    entry.isha !== 'unmarked' ||
    entry.witr !== 'unmarked'
  ) {
    return true;
  }
  return Boolean(
    entry.tahajjud ||
      entry.ishraq ||
      entry.duha ||
      entry.awwabin ||
      entry.quranRead ||
      entry.hadithRead ||
      entry.zikrDone ||
      entry.sadaqahDone ||
      entry.fastingDone ||
      entry.tasbihCount > 0 ||
      (entry.diaryNote && entry.diaryNote.trim().length > 0)
  );
}

export function computeFullDiaryAccounting(
  dailyIbadah: Record<string, DailyIbadahEntry>,
  amalLogs: Record<string, string[]> = {}
): FullDiaryAccounting {
  const perWaqtPrayed: Record<SalatWaqt, number> = {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
    witr: 0,
  };
  const perWaqtQazaDone: Record<SalatWaqt, number> = {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
    witr: 0,
  };
  const perWaqtMissed: Record<SalatWaqt, number> = {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
    witr: 0,
  };

  let totalRecordedDays = 0;
  let totalFardPrayed = 0;
  let totalFardQazaDone = 0;
  let totalFardMissed = 0;
  let totalWitrPrayed = 0;
  let totalNaflCount = 0;
  let totalQuranDays = 0;
  let totalHadithDays = 0;
  let totalZikrDays = 0;
  let totalSadaqahDays = 0;
  let totalFastingDays = 0;
  let totalTasbihCount = 0;
  let totalDiaryNotes = 0;
  let totalHabitsCompleted = 0;

  const allDateKeys = new Set<string>([
    ...Object.keys(dailyIbadah),
    ...Object.keys(amalLogs),
  ]);

  for (const dateKey of allDateKeys) {
    const entry = dailyIbadah[dateKey];
    const habits = amalLogs[dateKey] ?? [];
    if (!isDiaryEntryNonEmpty(entry, habits)) continue;
    totalRecordedDays += 1;
    totalHabitsCompleted += habits.length;
    if (!entry) continue;

    for (const w of ALL_TRACKED_WAQTS) {
      const st = entry[w];
      if (st === 'prayed') {
        perWaqtPrayed[w] += 1;
        if (w === 'witr') totalWitrPrayed += 1;
        else totalFardPrayed += 1;
      } else if (st === 'qaza_done') {
        perWaqtQazaDone[w] += 1;
        if (w === 'witr') totalWitrPrayed += 1;
        else totalFardQazaDone += 1;
      } else if (st === 'missed') {
        perWaqtMissed[w] += 1;
        if (w !== 'witr') totalFardMissed += 1;
      }
    }

    if (entry.tahajjud) totalNaflCount += 1;
    if (entry.ishraq) totalNaflCount += 1;
    if (entry.duha) totalNaflCount += 1;
    if (entry.awwabin) totalNaflCount += 1;
    if (entry.quranRead) totalQuranDays += 1;
    if (entry.hadithRead) totalHadithDays += 1;
    if (entry.zikrDone) totalZikrDays += 1;
    if (entry.sadaqahDone) totalSadaqahDays += 1;
    if (entry.fastingDone) totalFastingDays += 1;
    totalTasbihCount += entry.tasbihCount || 0;
    if (entry.diaryNote && entry.diaryNote.trim().length > 0) totalDiaryNotes += 1;
  }

  return {
    totalRecordedDays,
    totalFardPrayed,
    totalFardQazaDone,
    totalFardMissed,
    totalWitrPrayed,
    perWaqtPrayed,
    perWaqtQazaDone,
    perWaqtMissed,
    totalNaflCount,
    totalQuranDays,
    totalHadithDays,
    totalZikrDays,
    totalSadaqahDays,
    totalFastingDays,
    totalTasbihCount,
    totalDiaryNotes,
    totalHabitsCompleted,
  };
}

