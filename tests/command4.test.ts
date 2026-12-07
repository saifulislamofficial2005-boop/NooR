import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARABIC_LETTERS_29,
  HARAKAT_LESSONS,
  MAKHRAJ_ZONES,
  PRACTICE_SURAH_NUMBERS,
  TAJWEED_RULES,
  WAQF_SIGNS,
} from '../src/shared/learnData.ts';
import {
  computeQuranAndIbadahStreaks,
  computeSalatAndQazaSummary,
  countPrayedFardForDay,
  shiftDateKey,
} from '../src/shared/ibadahStats.ts';
import {
  createEmptyDailyIbadahEntry,
  validateGuestBackupPayload,
  type DailyIbadahEntry,
} from '../src/shared/validation.ts';
import { createDefaultGuestState } from '../src/state/guestStore.ts';

test('Self-learning Noorani Qaida, Harakat, Makharij, Tajweed, and Waqf catalogs are complete', () => {
  assert.equal(ARABIC_LETTERS_29.length, 29);
  for (const letter of ARABIC_LETTERS_29) {
    assert.ok(letter.isolated.trim().length > 0);
    assert.ok(letter.initial.trim().length > 0);
    assert.ok(letter.medial.trim().length > 0);
    assert.ok(letter.final.trim().length > 0);
    assert.ok(letter.nameBn.trim().length > 0);
    assert.ok(letter.nameEn.trim().length > 0);
    assert.ok(letter.makhrajBn.trim().length > 0);
  }
  assert.equal(ARABIC_LETTERS_29[0]?.isolated, 'ا');
  assert.equal(ARABIC_LETTERS_29[28]?.isolated, 'ي');

  assert.equal(Object.keys(MAKHRAJ_ZONES).length, 5);
  assert.ok(HARAKAT_LESSONS.length >= 8);
  assert.ok(TAJWEED_RULES.length >= 7);
  assert.ok(WAQF_SIGNS.length >= 7);
  assert.ok(PRACTICE_SURAH_NUMBERS.length >= 5);
});

test('Quran reading streak and Ibadah 30-day statistics compute accurately (e.g. 6-day streak)', () => {
  const today = '2026-12-06';
  const logs: Record<string, DailyIbadahEntry> = {};

  // Simulate 6 consecutive days of Quran reading (including today)
  for (let i = 0; i < 6; i += 1) {
    const dk = shiftDateKey(today, -i);
    logs[dk] = {
      ...createEmptyDailyIbadahEntry(dk),
      quranRead: true,
      hadithRead: i % 2 === 0,
      zikrDone: true,
      fajr: 'prayed',
      dhuhr: 'prayed',
      asr: 'prayed',
      maghrib: 'prayed',
      isha: i === 0 ? 'missed' : 'prayed',
    };
  }

  const streak = computeQuranAndIbadahStreaks(logs, today);
  assert.equal(streak.currentStreakDays, 6);
  assert.equal(streak.last30DaysCount, 6);
  assert.equal(streak.hadithLast30Days, 3);
  assert.equal(streak.zikrLast30Days, 6);

  assert.equal(countPrayedFardForDay(logs[today]), 4);
  assert.equal(countPrayedFardForDay(logs[shiftDateKey(today, -1)]), 5);

  const summary = computeSalatAndQazaSummary(
    logs,
    {
      fajr: 10,
      dhuhr: 10,
      asr: 12,
      maghrib: 8,
      isha: 11,
      witr: 5,
      completedTotal: 44,
      baselineYears: 0.1,
    },
    today
  );
  assert.equal(summary.todayPrayed, 4);
  assert.equal(summary.todayMissed, 1);
  assert.equal(summary.last30DaysPerfectDays, 5);
  assert.equal(summary.qazaFardRemaining, 51);
  assert.equal(summary.qazaTotalRemaining, 56);
  assert.equal(summary.qazaCompletionPct, 44);
  assert.equal(summary.estimatedDaysAtOnePerWaqt, 12);
});

test('Guest backup validation preserves Command 4 Noorani Hafezi, paper tone, dailyIbadah, and qazaLedger', () => {
  const base = createDefaultGuestState();
  base.preferences.quranScriptStyle = 'noorani_hafezi';
  base.preferences.mushafLayout = 'noorani_ruled';
  base.preferences.mushafPaperTone = 'sepia';
  base.qazaLedger = {
    fajr: 365,
    dhuhr: 365,
    asr: 365,
    maghrib: 365,
    isha: 365,
    witr: 365,
    completedTotal: 25,
    baselineYears: 1,
  };
  base.dailyIbadah['2026-12-06'] = {
    ...createEmptyDailyIbadahEntry('2026-12-06'),
    fajr: 'prayed',
    dhuhr: 'prayed',
    asr: 'qaza_done',
    maghrib: 'prayed',
    isha: 'missed',
    quranRead: true,
    hadithRead: true,
    zikrDone: true,
    tasbihCount: 99,
  };

  const valid = validateGuestBackupPayload(base);
  assert.equal(valid.ok, true);
  assert.equal(valid.data?.preferences.quranScriptStyle, 'noorani_hafezi');
  assert.equal(valid.data?.preferences.mushafLayout, 'noorani_ruled');
  assert.equal(valid.data?.preferences.mushafPaperTone, 'sepia');
  assert.equal(valid.data?.qazaLedger.fajr, 365);
  assert.equal(valid.data?.qazaLedger.completedTotal, 25);
  assert.equal(valid.data?.dailyIbadah['2026-12-06']?.tasbihCount, 99);
  assert.equal(valid.data?.dailyIbadah['2026-12-06']?.asr, 'qaza_done');
  assert.equal(valid.data?.dailyIbadah['2026-12-06']?.isha, 'missed');

  // Invalid paper tone / corrupted qaza values safely sanitize
  const sanitized = validateGuestBackupPayload({
    ...base,
    preferences: {
      ...base.preferences,
      mushafPaperTone: 'neon_pink',
    },
    qazaLedger: {
      fajr: -5,
      dhuhr: 999999,
      asr: 'bad',
    },
  });
  assert.equal(sanitized.ok, true);
  assert.equal(sanitized.data?.preferences.mushafPaperTone, 'ivory');
  assert.equal(sanitized.data?.qazaLedger.fajr, 0);
  assert.equal(sanitized.data?.qazaLedger.dhuhr, 50000);
  assert.equal(sanitized.data?.qazaLedger.asr, 0);
});
