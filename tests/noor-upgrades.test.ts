import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  calculateDetailedQaza,
  computeDiaryLoggedPrayerCounts,
} from '../src/shared/qazaCalculator';
import {
  COLOR_THEME_PRESETS,
  deriveCustomPalette,
  isValidHexColor,
  resolveThemeTokens,
} from '../src/shared/themeBuilder';
import {
  createDefaultReminderSettings,
  createTestReminder,
  evaluateDueReminders,
  sanitizeReminderSettings,
} from '../src/shared/reminderEngine';
import {
  PRESET_CITIES,
  compute30DayRamadanCalendar,
  computeDailyPrayerTimes,
} from '../src/shared/prayerTimes';
import {
  BANGLADESH_64_DISTRICTS,
  BANGLADESH_DIVISIONS,
} from '../src/shared/bangladeshDistricts';
import {
  transliterateArabicToBengali,
  transliterateArabicToLatin,
} from '../src/shared/arabicTransliteration';
import {
  FIVE_MIQATS,
  HAJJ_BUDGET_DEFAULTS,
  HAJJ_JOURNEY_STEPS,
  SACRED_ZIYARAH_SITES,
  UMRAH_BUDGET_DEFAULTS,
  UMRAH_JOURNEY_STEPS,
  buildGoogleMapsDirectionsUrl,
} from '../src/shared/hajjUmrahData';
import {
  computeFullDiaryAccounting,
  isDiaryEntryNonEmpty,
} from '../src/shared/ibadahStats';
import { createDefaultGuestState } from '../src/state/guestStore';
import {
  createEmptyDailyIbadahEntry,
  validateGuestBackupPayload,
} from '../src/shared/validation';
import { createApp } from '../server';

test('Qaza Calculator supports Exact Date of Birth (birth_date) + Baligh age + leap day safety', () => {
  const result = calculateDetailedQaza({
    mode: 'birth_date',
    birthDate: '2000-02-29',
    balighAge: 14,
    endDate: '2026-12-08',
    exemptDaysPerMonth: 0,
    includeWitr: true,
    alreadyPrayed: {
      fajr: 100,
      dhuhr: 200,
      asr: 150,
      maghrib: 300,
      isha: 250,
      witr: 250,
    },
    dailyQazaTarget: 6,
  });

  // 2014 is non-leap, so 2000-02-29 + 14 years safely clamps to 2014-02-28
  assert.equal(result.obligationStartDate, '2014-02-28');
  assert.equal(result.endDate, '2026-12-08');
  assert.ok(result.totalCalendarDays > 4600);
  assert.equal(result.remainingPerWaqt.fajr, result.obligatedDays - 100);
  assert.equal(result.remainingPerWaqt.maghrib, result.obligatedDays - 300);
  assert.equal(result.totalPrayedDeducted, 100 + 200 + 150 + 300 + 250 + 250);
  assert.equal(result.plans.length, 3);
  assert.ok(result.estimatedCompletionDays > 0);
});

test('Qaza Calculator computes birth_year mode and deducts monthly exempt days accurately', () => {
  const result = calculateDetailedQaza({
    mode: 'birth_year',
    birthYear: 2000,
    balighAge: 15,
    endDate: '2025-01-01',
    exemptDaysPerMonth: 0,
    includeWitr: true,
    alreadyPrayed: {
      fajr: 500,
      dhuhr: 1000,
      asr: 1000,
      maghrib: 1500,
      isha: 1200,
      witr: 1200,
    },
    dailyQazaTarget: 6,
  });

  assert.equal(result.obligationStartDate, '2015-01-01');
  assert.equal(result.totalCalendarDays, 3654);
  assert.equal(result.remainingPerWaqt.fajr, 3154);
  assert.equal(result.remainingPerWaqt.maghrib, 2154);
  assert.equal(result.remainingPerWaqt.witr, 2454);

  const rangeWithExempt = calculateDetailedQaza({
    mode: 'date_range',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    exemptDaysPerMonth: 6,
    includeWitr: false,
    alreadyPrayed: {},
    dailyQazaTarget: 5,
  });
  assert.equal(rangeWithExempt.totalCalendarDays, 366);
  assert.ok(rangeWithExempt.exemptDaysDeducted >= 70 && rangeWithExempt.exemptDaysDeducted <= 74);
  assert.equal(rangeWithExempt.remainingPerWaqt.witr, 0);
  assert.equal(rangeWithExempt.remainingPerWaqt.fajr, rangeWithExempt.obligatedDays);
});

test('Daily Ibadah Diary accounting & Qaza diary-logged counter aggregate every waqt, Nafl, and note accurately', () => {
  const d1 = {
    ...createEmptyDailyIbadahEntry('2026-12-07'),
    fajr: 'prayed' as const,
    dhuhr: 'prayed' as const,
    asr: 'missed' as const,
    maghrib: 'qaza_done' as const,
    isha: 'prayed' as const,
    witr: 'prayed' as const,
    tahajjud: true,
    ishraq: true,
    awwabin: true,
    quranRead: true,
    hadithRead: true,
    tasbihCount: 99,
    diaryNote: 'আজ সূরা মুলক তিলাওয়াত করেছি।',
  };
  const d2 = {
    ...createEmptyDailyIbadahEntry('2026-12-08'),
    fajr: 'prayed' as const,
    dhuhr: 'missed' as const,
    fastingDone: true,
  };
  const map = { '2026-12-07': d1, '2026-12-08': d2 };

  assert.equal(isDiaryEntryNonEmpty(d1), true);
  assert.equal(isDiaryEntryNonEmpty(createEmptyDailyIbadahEntry('2026-12-01')), false);

  const diaryPrayed = computeDiaryLoggedPrayerCounts(map);
  assert.equal(diaryPrayed.fajr, 2);
  assert.equal(diaryPrayed.dhuhr, 1);
  assert.equal(diaryPrayed.asr, 0);
  assert.equal(diaryPrayed.maghrib, 1); // qaza_done counts as offered

  const acc = computeFullDiaryAccounting(map, { '2026-12-07': ['salah-five-daily'] });
  assert.equal(acc.totalRecordedDays, 2);
  assert.equal(acc.totalFardPrayed, 4);
  assert.equal(acc.totalFardQazaDone, 1);
  assert.equal(acc.totalFardMissed, 2);
  assert.equal(acc.totalWitrPrayed, 1);
  assert.equal(acc.totalNaflCount, 3);
  assert.equal(acc.totalQuranDays, 1);
  assert.equal(acc.totalHadithDays, 1);
  assert.equal(acc.totalFastingDays, 1);
  assert.equal(acc.totalTasbihCount, 99);
  assert.equal(acc.totalDiaryNotes, 1);
});

test('Personal Color & Theme Builder provides 6 curated presets and contrast-safe custom palettes', () => {
  assert.equal(COLOR_THEME_PRESETS.length, 6);
  assert.equal(isValidHexColor('#145A46'), true);
  assert.equal(isValidHexColor('not-a-hex'), false);

  const custom = deriveCustomPalette('#2563EB');
  assert.equal(isValidHexColor(custom.light.brandPrimary), true);
  assert.equal(isValidHexColor(custom.dark.brandPrimary), true);
  assert.equal(isValidHexColor(custom.light.heroFrom), true);

  const kaabaDark = resolveThemeTokens('kaaba_gold', '#145A46', 'dark');
  assert.equal(kaabaDark.brandPrimary, '#C99732');
});

test('Reminder Engine fires 5-Waqt Adhan (respecting per-waqt toggle), Nafl WITHOUT Adhan, Sehri 5-min warning, Sehri End & Iftar alarms', () => {
  const schedule = computeDailyPrayerTimes({
    date: new Date('2026-06-15T12:00:00'),
    lat: 23.8103,
    lng: 90.4125,
    utcOffsetHours: 6,
    method: 'karachi',
    madhhab: 'hanafi',
  });

  const makeDateAtMinute = (min: number) =>
    new Date(2026, 5, 15, Math.floor(min / 60), min % 60, 0);

  const settings = {
    ...createDefaultReminderSettings(),
    enabled: true,
    minutesBefore: 0,
    prayerAdhan: {
      fajr: true,
      dhuhr: true,
      asr: false, // Explicitly OFF for Asr
      maghrib: true,
      isha: true,
    },
    naflReminders: {
      tahajjud: true,
      ishraq: true,
      chasht: true,
      awwabin: true,
    },
    naflToneMode: 'custom_ringtone' as const,
    sehriWarningEnabled: true,
    sehriEndAlarmEnabled: true,
    iftarAlarmEnabled: true,
  };

  const toMin = (hoursFloat: number) => Math.round((((hoursFloat % 24) + 24) % 24) * 60) % (24 * 60);

  // 1. Dhuhr triggers WITH Adhan + deduplicates on second check
  const fired = new Set<string>();
  const dhuhrDue = evaluateDueReminders(
    makeDateAtMinute(toMin(schedule.dhuhr)),
    schedule,
    settings,
    fired
  );
  const dhuhrAlert = dhuhrDue.find((r) => r.kind === 'prayer' && r.waqt === 'dhuhr');
  assert.ok(dhuhrAlert);
  assert.equal(dhuhrAlert.useAdhan, true);
  for (const item of dhuhrDue) fired.add(item.key);
  const dhuhrDup = evaluateDueReminders(
    makeDateAtMinute(toMin(schedule.dhuhr)),
    schedule,
    settings,
    fired
  );
  assert.equal(dhuhrDup.filter((r) => r.waqt === 'dhuhr').length, 0);

  // 1b. 1-minute catch-up window still fires if not previously fired
  const dhuhrCatchup = evaluateDueReminders(
    makeDateAtMinute(toMin(schedule.dhuhr) + 1),
    schedule,
    settings,
    new Set()
  );
  assert.ok(dhuhrCatchup.some((r) => r.kind === 'prayer' && r.waqt === 'dhuhr'));

  // 2. Asr triggers WITHOUT Adhan because prayerAdhan.asr === false
  const asrDue = evaluateDueReminders(
    makeDateAtMinute(toMin(schedule.asr)),
    schedule,
    settings,
    new Set()
  );
  const asrAlert = asrDue.find((r) => r.kind === 'prayer' && r.waqt === 'asr');
  assert.ok(asrAlert);
  assert.equal(asrAlert.useAdhan, false);

  // 3. Nafl (Ishraq & Awwabin) triggers with useAdhan === false and useCustomRingtone === true
  const ishraqDue = evaluateDueReminders(
    makeDateAtMinute(toMin(schedule.ishraq)),
    schedule,
    settings,
    new Set()
  );
  const ishraqAlert = ishraqDue.find((r) => r.kind === 'nafl' && r.naflKey === 'ishraq');
  assert.ok(ishraqAlert);
  assert.equal(ishraqAlert.useAdhan, false);
  assert.equal(ishraqAlert.useCustomRingtone, true);

  // 4. Sehri 5-minute, 3-minute, and 1-minute countdown warnings fire before sehriEnd
  const sehriEndMin = toMin(schedule.sehriEnd);
  for (const minsLeft of [5, 3, 1]) {
    const sehriWarnDue = evaluateDueReminders(
      makeDateAtMinute(sehriEndMin - minsLeft),
      schedule,
      settings,
      new Set()
    );
    const warn = sehriWarnDue.find(
      (r) => r.kind === 'sehri_warning' && r.minutesRemaining === minsLeft
    );
    assert.ok(warn);
    assert.equal(warn.useAdhan, false);
  }

  // 5. Sehri Ended voice alarm fires at exact sehriEnd
  const sehriEndDue = evaluateDueReminders(
    makeDateAtMinute(sehriEndMin),
    schedule,
    settings,
    new Set()
  );
  const sehriEndAlert = sehriEndDue.find((r) => r.kind === 'sehri_end');
  assert.ok(sehriEndAlert);
  assert.equal(sehriEndAlert.useAdhan, false);

  // 6. Iftar voice alarm fires at exact iftar time
  const iftarDue = evaluateDueReminders(
    makeDateAtMinute(toMin(schedule.iftar)),
    schedule,
    settings,
    new Set()
  );
  const iftarAlert = iftarDue.find((r) => r.kind === 'iftar');
  assert.ok(iftarAlert);
  assert.equal(iftarAlert.useAdhan, false);

  // 7. Test reminder presets construct valid payloads
  assert.equal(createTestReminder('fard_adhan', settings).useAdhan, true);
  assert.equal(createTestReminder('nafl', settings).useAdhan, false);
  assert.equal(createTestReminder('sehri_5min', settings).kind, 'sehri_warning');
  assert.equal(createTestReminder('iftar', settings).kind, 'iftar');
});

test('Reminder Engine sanitizes invalid times and preserves Adhan/Nafl/Sehri toggles safely', () => {
  const safe = sanitizeReminderSettings({
    enabled: true,
    soundMode: 'adhan_real',
    adhanMuezzin: 'madinah',
    minutesBefore: 10,
    quranReminderTime: '99:99',
    morningDuaTime: '05:45',
    prayerAdhan: { fajr: false, maghrib: true },
    naflReminders: { ishraq: true, awwabin: true },
  });
  assert.equal(safe.enabled, true);
  assert.equal(safe.soundMode, 'adhan_real');
  assert.equal(safe.adhanMuezzin, 'madinah');
  assert.equal(safe.minutesBefore, 10);
  assert.equal(safe.quranReminderTime, '06:30');
  assert.equal(safe.morningDuaTime, '05:45');
  assert.equal(safe.prayerAdhan.fajr, false);
  assert.equal(safe.prayerAdhan.maghrib, true);
  assert.equal(safe.naflReminders.ishraq, true);
  assert.equal(safe.naflReminders.awwabin, true);
});

test('All 64 Bangladesh districts across 8 divisions produce valid prayer, Nafl, Makruh, and 30-day Ramadan timetables', () => {
  assert.equal(BANGLADESH_DIVISIONS.length, 8);
  assert.equal(BANGLADESH_64_DISTRICTS.length, 64);

  const ids = new Set(BANGLADESH_64_DISTRICTS.map((d) => d.id));
  assert.equal(ids.size, 64);
  assert.ok(PRESET_CITIES.length >= 64);

  const sylhet = BANGLADESH_64_DISTRICTS.find((d) => d.id === 'sylhet')!;
  const panchagarh = BANGLADESH_64_DISTRICTS.find((d) => d.id === 'panchagarh')!;
  const date = new Date('2026-03-15T12:00:00');
  const tSyl = computeDailyPrayerTimes({
    date,
    lat: sylhet.lat,
    lng: sylhet.lng,
    utcOffsetHours: 6,
  });
  const tPan = computeDailyPrayerTimes({
    date,
    lat: panchagarh.lat,
    lng: panchagarh.lng,
    utcOffsetHours: 6,
  });

  assert.ok(tSyl.maghrib < tPan.maghrib);
  assert.ok(tSyl.ishraq > tSyl.sunrise);
  assert.ok(tSyl.chashtStart >= tSyl.ishraq);
  assert.ok(tSyl.zawalStart < tSyl.dhuhr && tSyl.zawalEnd === tSyl.dhuhr);
  assert.ok(tSyl.sunsetMakruhStart < tSyl.maghrib);
  assert.ok(tSyl.awwabinStart > tSyl.maghrib && tSyl.awwabinEnd === tSyl.isha);

  const ramadan30 = compute30DayRamadanCalendar({
    startDateIso: '2027-02-08',
    lat: sylhet.lat,
    lng: sylhet.lng,
    utcOffsetHours: 6,
  });
  assert.equal(ramadan30.length, 30);
  assert.equal(ramadan30.filter((r) => r.ashra === 'rahmat').length, 10);
  assert.equal(ramadan30.filter((r) => r.ashra === 'maghfirah').length, 10);
  assert.equal(ramadan30.filter((r) => r.ashra === 'najat').length, 10);
});

test('Arabic-to-Bengali & Arabic-to-Latin Quran phonetic transliteration renders readable pronunciation offline', () => {
  const bismillah = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
  const bn = transliterateArabicToBengali(bismillah);
  const la = transliterateArabicToLatin(bismillah);

  assert.ok(bn.includes('বিসমি'));
  assert.ok(bn.includes('রহীম'));
  assert.ok(la.toLowerCase().includes('bismi'));
  assert.ok(la.toLowerCase().includes('rahim'));

  const ikhlas = transliterateArabicToBengali('قُلْ هُوَ اللَّهُ أَحَدٌ');
  assert.ok(ikhlas.includes('কুল'));
  assert.ok(ikhlas.includes('আহাদ'));
});

test('Hajj, Umrah, Miqat, Ziyarah & Budget datasets are complete and generate safe Maps directions URLs', () => {
  assert.equal(FIVE_MIQATS.length, 5);
  assert.equal(UMRAH_JOURNEY_STEPS.length, 6);
  assert.equal(HAJJ_JOURNEY_STEPS.length, 7);
  assert.ok(SACRED_ZIYARAH_SITES.some((s) => s.id === 'masjid-nabawi-rawdah'));
  assert.ok(SACRED_ZIYARAH_SITES.some((s) => s.city === 'makkah'));
  assert.ok(SACRED_ZIYARAH_SITES.some((s) => s.city === 'madinah'));
  assert.ok(SACRED_ZIYARAH_SITES.some((s) => s.city === 'saudi_history'));
  assert.ok(UMRAH_BUDGET_DEFAULTS.length >= 5);
  assert.ok(HAJJ_BUDGET_DEFAULTS.length >= 5);

  const url = buildGoogleMapsDirectionsUrl(21.4225, 39.8262);
  assert.ok(url.startsWith('https://www.google.com/maps/dir/?api=1&destination='));
});

test('Backup validation round-trips Quran layers, Daily Diary notes, Ishraq/Awwabin, and Qaza birthDate cleanly', () => {
  const base = createDefaultGuestState();
  const modified = {
    ...base,
    preferences: {
      ...base.preferences,
      showQuranArabic: false,
      showQuranBanglaPronunciation: true,
      showQuranLatinTransliteration: true,
      showQuranBanglaTranslation: true,
      showSecondaryEnglish: true,
    },
    dailyIbadah: {
      '2026-12-08': {
        ...createEmptyDailyIbadahEntry('2026-12-08'),
        fajr: 'prayed' as const,
        ishraq: true,
        awwabin: true,
        diaryNote: 'আজ ফজর ও ইশরাক পড়েছি।',
      },
    },
    qazaLedger: {
      ...base.qazaLedger,
      birthDate: '1999-05-14',
      birthYear: 1999,
      balighAge: 14,
    },
  };
  const validated = validateGuestBackupPayload(modified);
  assert.equal(validated.ok, true);
  assert.equal(validated.data?.preferences.showQuranArabic, false);
  assert.equal(validated.data?.preferences.showQuranBanglaPronunciation, true);
  assert.equal(validated.data?.dailyIbadah['2026-12-08']?.ishraq, true);
  assert.equal(validated.data?.dailyIbadah['2026-12-08']?.awwabin, true);
  assert.equal(validated.data?.dailyIbadah['2026-12-08']?.diaryNote, 'আজ ফজর ও ইশরাক পড়েছি।');
  assert.equal(validated.data?.qazaLedger.birthDate, '1999-05-14');
});

test('Express Adhan audio catalog and SSRF-safe allowlist reject invalid muezzins with 400', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;

  try {
    const listRes = await fetch(`http://127.0.0.1:${port}/api/audio/adhans`);
    assert.equal(listRes.status, 200);
    const listJson = (await listRes.json()) as { adhans: Array<{ id: string }> };
    assert.deepEqual(
      listJson.adhans.map((a) => a.id),
      ['makkah', 'madinah', 'alafasy']
    );

    const badRes = await fetch(`http://127.0.0.1:${port}/api/audio/adhan/evil-ssrf-host`);
    assert.equal(badRes.status, 400);
    const badJson = (await badRes.json()) as { code: string };
    assert.equal(badJson.code, 'INVALID_MUEZZIN');

    // Play Store & Apple App Store readiness endpoints
    const manifestRes = await fetch(`http://127.0.0.1:${port}/manifest.webmanifest`);
    assert.equal(manifestRes.status, 200);
    const manifestJson = (await manifestRes.json()) as {
      short_name: string;
      display: string;
      prefer_related_applications: boolean;
      icons: Array<{ src: string }>;
    };
    assert.equal(manifestJson.short_name, 'NOOR');
    assert.equal(manifestJson.display, 'standalone');
    assert.equal(manifestJson.prefer_related_applications, false);
    assert.equal(manifestJson.icons.length, 3);

    const assetLinksRes = await fetch(`http://127.0.0.1:${port}/.well-known/assetlinks.json`);
    assert.equal(assetLinksRes.status, 200);
    const assetLinksJson = (await assetLinksRes.json()) as Array<{
      relation: string[];
      target: { namespace: string; package_name: string };
    }>;
    assert.equal(assetLinksJson[0]?.target.namespace, 'android_app');

    const privacyRes = await fetch(`http://127.0.0.1:${port}/api/privacy`);
    assert.equal(privacyRes.status, 200);
    const privacyJson = (await privacyRes.json()) as {
      zeroAds: boolean;
      zeroDataSale: boolean;
      dataControl: { cloudAccountDeletionAvailableInApp: boolean };
    };
    assert.equal(privacyJson.zeroAds, true);
    assert.equal(privacyJson.zeroDataSale, true);
    assert.equal(privacyJson.dataControl.cloudAccountDeletionAvailableInApp, true);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

