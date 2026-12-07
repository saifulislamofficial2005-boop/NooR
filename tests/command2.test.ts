import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { CANONICAL_SURAH_AYAH_COUNTS } from '../src/shared/surahNamesBn.ts';
import {
  FEATURED_REGULAR_SURAHS,
  getCurrentRecommendedWindow,
} from '../src/shared/featuredSurahs.ts';
import {
  getAllSurahs,
  getJuzDetail,
  getJuzIndex,
  getMushafPage,
  getQuranManifest,
  getSurahDetail,
  normalizeArabicForSearch,
  normalizeDigits,
  searchQuran,
} from '../server/quranService.ts';
import { createApp } from '../server.ts';

test('Canonical Quran dataset passes 114-surah and 6,236-ayah integrity verification', () => {
  const manifest = getQuranManifest();
  assert.equal(manifest.surahCount, 114);
  assert.equal(manifest.ayahCount, 6236);
  assert.equal(manifest.juzCount, 30);
  assert.equal(manifest.mushafPageCount, 604);
  assert.equal(manifest.editions.length, 4);
  for (const ed of manifest.editions) {
    assert.match(ed.sha256, /^[a-f0-9]{64}$/, `Edition ${ed.identifier} must have valid SHA-256`);
  }

  const surahs = getAllSurahs();
  assert.equal(surahs.length, 114);

  let totalAyahs = 0;
  for (let i = 0; i < 114; i++) {
    const surahNum = i + 1;
    assert.equal(surahs[i].number, surahNum);
    assert.equal(surahs[i].numberOfAyahs, CANONICAL_SURAH_AYAH_COUNTS[i]);
    const detail = getSurahDetail(surahNum);
    assert.ok(detail);
    assert.equal(detail.ayahs.length, CANONICAL_SURAH_AYAH_COUNTS[i]);
    totalAyahs += detail.ayahs.length;

    // Spot-check first & last ayah non-empty Arabic & all 3 translations
    const first = detail.ayahs[0];
    const last = detail.ayahs[detail.ayahs.length - 1];
    assert.match(first.arabicUthmani, /[\u0600-\u06FF]/);
    assert.match(last.arabicUthmani, /[\u0600-\u06FF]/);
    assert.ok(first.translations['bn.bengali'].length > 0);
    assert.ok(first.translations['bn.hoque'].length > 0);
    assert.ok(first.translations['en.sahih'].length > 0);
  }
  assert.equal(totalAyahs, 6236);

  // Surah 1 (Fatiha) and Surah 9 (At-Tawbah) must NOT have pre-Bismillah header; Surah 2 & 36 must
  assert.equal(getSurahDetail(1)?.surah.bismillahPre, false);
  assert.equal(getSurahDetail(9)?.surah.bismillahPre, false);
  assert.equal(getSurahDetail(2)?.surah.bismillahPre, true);
  assert.equal(getSurahDetail(36)?.surah.bismillahPre, true);
});

test('Juz (1..30) and Madani Mushaf Pages (1..604) cover every canonical ayah', () => {
  const juzIndex = getJuzIndex();
  assert.equal(juzIndex.length, 30);
  const juzTotal = juzIndex.reduce((acc, j) => acc + j.ayahCount, 0);
  assert.equal(juzTotal, 6236);

  const juz30 = getJuzDetail(30);
  assert.ok(juz30);
  assert.equal(juz30.ayahs[0].surahNumber, 78); // An-Naba 78:1

  const page1 = getMushafPage(1);
  assert.ok(page1);
  assert.equal(page1.ayahs[0].surahNumber, 1);

  const page604 = getMushafPage(604);
  assert.ok(page604);
  assert.equal(page604.ayahs[page604.ayahs.length - 1].surahNumber, 114);
});

test('Quran search resolves Surah:Ayah references (ASCII & Bengali), Arabic normalized text, and translations', () => {
  assert.equal(normalizeDigits('২:২৫৫'), '2:255');
  assert.equal(normalizeArabicForSearch('بِسْمِ ٱللَّهِ'), 'بسم الله');

  // Ayat al-Kursi by Bengali digits
  const kursi = searchQuran('২:২৫৫', 'bn.bengali');
  assert.equal(kursi.ayahHits.length, 1);
  assert.equal(kursi.ayahHits[0].surahNumber, 2);
  assert.equal(kursi.ayahHits[0].numberInSurah, 255);
  assert.equal(kursi.ayahHits[0].matchedIn, 'reference');

  // Surah name search in Bengali
  const mulk = searchQuran('মুলক', 'bn.bengali');
  assert.ok(mulk.matchedSurahs.some((s) => s.number === 67));

  // Arabic keyword search without diacritics (canonical word in 2:255 'كُرْسِيُّهُ' and 'ٱلرَّحْمَٰنِ')
  const arabicHit = searchQuran('كرسيه', 'bn.bengali');
  assert.ok(arabicHit.ayahHits.some((h) => h.surahNumber === 2 && h.numberInSurah === 255));
  const rahmanHit = searchQuran('الرحمن', 'bn.bengali');
  assert.ok(rahmanHit.ayahHits.length > 0);

  // English keyword search
  const englishHit = searchQuran('Merciful', 'en.sahih');
  assert.ok(englishHit.ayahHits.length > 0);
});

test('Time-aware Important & Regular Surahs engine adapts accurately for Friday, Morning, and Night', () => {
  assert.ok(FEATURED_REGULAR_SURAHS.some((s) => s.surahNumber === 67)); // Al-Mulk
  assert.ok(FEATURED_REGULAR_SURAHS.some((s) => s.surahNumber === 36)); // Ya-Sin
  assert.ok(FEATURED_REGULAR_SURAHS.some((s) => s.surahNumber === 56)); // Al-Waqi'ah
  assert.ok(FEATURED_REGULAR_SURAHS.some((s) => s.surahNumber === 18)); // Al-Kahf

  // Friday morning (Dec 4, 2026 is a Friday)
  const fridayMorning = getCurrentRecommendedWindow(new Date(2026, 11, 4, 9, 0));
  assert.equal(fridayMorning.isFridayWindow, true);
  assert.equal(fridayMorning.recommended[0].surahNumber, 18); // Surah Al-Kahf prioritized first

  // Tuesday night (Dec 1, 2026 at 22:00)
  const tuesdayNight = getCurrentRecommendedWindow(new Date(2026, 11, 1, 22, 0));
  assert.equal(tuesdayNight.slot, 'night');
  assert.ok(tuesdayNight.recommended.some((s) => s.surahNumber === 67)); // Al-Mulk
  assert.ok(tuesdayNight.recommended.some((s) => s.surahNumber === 56)); // Al-Waqi'ah

  // Wednesday morning (Dec 2, 2026 at 07:00)
  const wedMorning = getCurrentRecommendedWindow(new Date(2026, 11, 2, 7, 0));
  assert.equal(wedMorning.slot, 'morning');
  assert.ok(wedMorning.recommended.some((s) => s.surahNumber === 36)); // Ya-Sin
});

test('Express /api/quran/* HTTP endpoints return verified data and reject out-of-range parameters', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const surahsRes = await fetch(`${baseUrl}/api/quran/surahs`);
    assert.equal(surahsRes.status, 200);
    const surahsJson = (await surahsRes.json()) as unknown[];
    assert.equal(surahsJson.length, 114);

    const yasinRes = await fetch(`${baseUrl}/api/quran/surahs/36`);
    assert.equal(yasinRes.status, 200);
    const yasinJson = (await yasinRes.json()) as { ayahs: unknown[] };
    assert.equal(yasinJson.ayahs.length, 83);

    const badSurah = await fetch(`${baseUrl}/api/quran/surahs/115`);
    assert.equal(badSurah.status, 400);

    const badPage = await fetch(`${baseUrl}/api/quran/page/605`);
    assert.equal(badPage.status, 400);

    const searchRes = await fetch(`${baseUrl}/api/quran/search?q=2:255`);
    assert.equal(searchRes.status, 200);
    const searchJson = (await searchRes.json()) as { ayahHits: Array<{ surahNumber: number; numberInSurah: number }> };
    assert.equal(searchJson.ayahHits[0].surahNumber, 2);
    assert.equal(searchJson.ayahHits[0].numberInSurah, 255);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
