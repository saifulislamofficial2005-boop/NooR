import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRESET_CITIES,
  calculateQiblaDirection,
  computeDailyPrayerTimes,
  formatCountdown,
  getNextPrayerCountdown,
} from '../src/shared/prayerTimes.ts';
import { VERIFIED_HADITHS, getDailyFeaturedHadith } from '../src/shared/hadithData.ts';
import { VERIFIED_DUAS, getDailyFeaturedDua } from '../src/shared/duaData.ts';
import { VERIFIED_TAFSIR_ENTRIES } from '../src/shared/tafsirData.ts';
import { TRANSLATIONS } from '../src/i18n/translations.ts';
import { UMMAH_LOCALES, isRtlLocale } from '../src/i18n/ummahLocales.ts';
import { parseLocale } from '../src/shared/validation.ts';
import {
  FIVE_WAQT_RAKATS,
  FORBIDDEN_PRAYER_TIMES,
  JANAZAH_GUIDE,
  NAMAZ_STEPS,
  PURITY_GUIDES,
  SAHU_SIJDA_GUIDE,
  SPECIAL_PRAYERS,
} from '../src/shared/namazGuideData.ts';

test('Local astronomical prayer times compute valid chronological schedules across global cities', () => {
  const testDate = new Date(2026, 3, 15, 12, 0, 0); // April 15, 2026
  const citiesToCheck = ['dhaka', 'makkah', 'london'];

  for (const cityId of citiesToCheck) {
    const city = PRESET_CITIES.find((c) => c.id === cityId);
    assert.ok(city, `Preset city ${cityId} must exist`);

    const hanafi = computeDailyPrayerTimes({
      date: testDate,
      lat: city.lat,
      lng: city.lng,
      utcOffsetHours: city.utcOffsetHours,
      method: 'karachi',
      madhhab: 'hanafi',
    });

    const standard = computeDailyPrayerTimes({
      date: testDate,
      lat: city.lat,
      lng: city.lng,
      utcOffsetHours: city.utcOffsetHours,
      method: 'karachi',
      madhhab: 'standard',
    });

    // Strict chronological ordering throughout the day (hours float)
    assert.ok(hanafi.sehriEnd < hanafi.fajr, `${cityId}: sehriEnd < fajr`);
    assert.ok(hanafi.fajr < hanafi.sunrise, `${cityId}: fajr < sunrise`);
    assert.ok(hanafi.sunrise < hanafi.ishraq, `${cityId}: sunrise < ishraq`);
    assert.ok(hanafi.ishraq < hanafi.dhuhr, `${cityId}: ishraq < dhuhr`);
    assert.ok(hanafi.dhuhr < hanafi.asr, `${cityId}: dhuhr < asr`);
    assert.ok(hanafi.asr < hanafi.maghrib, `${cityId}: asr < maghrib`);
    assert.ok(hanafi.maghrib < hanafi.isha, `${cityId}: maghrib < isha`);

    // Hanafi Asr is always later than Standard (Shafi'i/Maliki/Hanbali) Asr
    assert.ok(
      hanafi.asr > standard.asr,
      `${cityId}: Hanafi Asr must be later than Standard Asr`
    );

    // Reasonable Dhaka Fajr (~4:00-4:50 AM) & Maghrib (~6:00-6:45 PM) in mid-April
    if (cityId === 'dhaka') {
      assert.ok(hanafi.fajr >= 3.8 && hanafi.fajr <= 4.9);
      assert.ok(hanafi.maghrib >= 18.0 && hanafi.maghrib <= 18.8);
    }
  }
});

test('Qibla bearing and Kaaba distance calculations match known geographic bearings', () => {
  const dhaka = PRESET_CITIES.find((c) => c.id === 'dhaka')!;
  const dhakaQibla = calculateQiblaDirection(dhaka.lat, dhaka.lng);
  assert.ok(
    dhakaQibla.bearingDegrees >= 276 && dhakaQibla.bearingDegrees <= 279,
    `Dhaka Qibla should be ~277.6°, got ${dhakaQibla.bearingDegrees}`
  );
  assert.ok(
    dhakaQibla.distanceKm >= 5100 && dhakaQibla.distanceKm <= 5250,
    `Dhaka distance to Kaaba should be ~5170km, got ${dhakaQibla.distanceKm}`
  );

  const london = PRESET_CITIES.find((c) => c.id === 'london')!;
  const londonQibla = calculateQiblaDirection(london.lat, london.lng);
  assert.ok(
    londonQibla.bearingDegrees >= 117 && londonQibla.bearingDegrees <= 121,
    `London Qibla should be ~119°, got ${londonQibla.bearingDegrees}`
  );
});

test('Next prayer countdown transitions accurately across prayer windows', () => {
  const morning = new Date(2026, 3, 15, 9, 30, 0);
  const dhaka = PRESET_CITIES.find((c) => c.id === 'dhaka')!;
  const schedule = computeDailyPrayerTimes({
    date: morning,
    lat: dhaka.lat,
    lng: dhaka.lng,
    utcOffsetHours: dhaka.utcOffsetHours,
    method: 'karachi',
    madhhab: 'hanafi',
  });

  const next = getNextPrayerCountdown(schedule, morning);
  assert.equal(next.nextWaqt, 'dhuhr');
  assert.ok(next.remainingSeconds > 0);
  assert.match(formatCountdown(next.remainingSeconds, 'en'), /^\d{2}:\d{2}:\d{2}$/);
});

test('Verified Hadith, Dua, and Tafsir collections are complete and properly attributed', () => {
  assert.ok(VERIFIED_HADITHS.length >= 10);
  for (const h of VERIFIED_HADITHS) {
    assert.ok(h.arabic.trim().length > 0);
    assert.ok(h.translationBn.trim().length > 0);
    assert.ok(h.translationEn.trim().length > 0);
    assert.ok(h.sourceBn.trim().length > 0 && h.sourceEn.trim().length > 0);
  }
  assert.ok(getDailyFeaturedHadith(new Date(2026, 3, 15)).id.length > 0);

  assert.ok(VERIFIED_DUAS.length >= 10);
  for (const d of VERIFIED_DUAS) {
    assert.ok(d.arabic.trim().length > 0);
    assert.ok(d.pronunciationBn.trim().length > 0);
    assert.ok(d.meaningBn.trim().length > 0 && d.meaningEn.trim().length > 0);
    assert.ok(d.sourceBn.trim().length > 0);
  }
  assert.ok(getDailyFeaturedDua(new Date(2026, 3, 15)).id.length > 0);

  assert.ok(VERIFIED_TAFSIR_ENTRIES.length >= 5);
  for (const t of VERIFIED_TAFSIR_ENTRIES) {
    assert.ok(t.surahNumber >= 1 && t.surahNumber <= 114);
    assert.ok(t.arabicFocus.trim().length > 0);
    assert.ok(t.summaryBn.trim().length > 0 && t.summaryEn.trim().length > 0);
    assert.ok(t.keyLessonsBn.length >= 2);
  }
});

test('Public UI translations contain zero internal platform or technical disclosure strings', () => {
  const serialized = JSON.stringify(TRANSLATIONS);
  const forbiddenPatterns = [
    /Google AI Studio/i,
    /Maps Grounding/i,
    /gemini-4/i,
    /Master Command/i,
    /AI-generated/i,
    /AI-উৎপাদিত/i,
  ];
  for (const pattern of forbiddenPatterns) {
    assert.equal(
      pattern.test(serialized),
      false,
      `Public translations must not expose internal term matching ${pattern}`
    );
  }
});

test('Complete Salah & Fiqh Guide, 6 Ummah locales, Sihah Sittah Hadiths, and Six Kalimas are intact', () => {
  // Complete Salah, Sahu Sijda & Janazah dataset
  assert.ok(PURITY_GUIDES.wuduFardBn.length >= 4);
  assert.ok(FIVE_WAQT_RAKATS.length >= 6);
  assert.equal(FORBIDDEN_PRAYER_TIMES.length, 3);
  assert.equal(NAMAZ_STEPS.length, 10);
  assert.ok(SAHU_SIJDA_GUIDE.howToPerformStepsBn.length >= 5);
  assert.ok(SPECIAL_PRAYERS.length >= 7);
  assert.ok(JANAZAH_GUIDE.adultDua.arabic.trim().length > 0);

  // 6 Global Ummah locales & RTL detection
  assert.equal(UMMAH_LOCALES.length, 6);
  for (const loc of ['bn', 'en', 'ar', 'ur', 'id', 'tr'] as const) {
    assert.equal(parseLocale(loc), loc);
    assert.ok(TRANSLATIONS[loc], `Translation pack missing for ${loc}`);
  }
  assert.equal(isRtlLocale('ar'), true);
  assert.equal(isRtlLocale('ur'), true);
  assert.equal(isRtlLocale('bn'), false);
  assert.equal(isRtlLocale('en'), false);

  // Sihah Sittah coverage across 24+ verified Hadiths
  assert.ok(VERIFIED_HADITHS.length >= 24);
  const books = new Set(VERIFIED_HADITHS.map((h) => h.book));
  for (const b of ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah'] as const) {
    assert.ok(books.has(b), `Sihah Sittah book ${b} must have authentic hadith entries`);
  }

  // Six Kalimas + everyday Masnoon Duas across 24+ entries
  assert.ok(VERIFIED_DUAS.length >= 24);
  const kalimas = VERIFIED_DUAS.filter((d) => d.category === 'kalima');
  assert.equal(kalimas.length, 6, 'All Six Kalimas must be present');
});
