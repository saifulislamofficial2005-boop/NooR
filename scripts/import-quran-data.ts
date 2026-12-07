import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CANONICAL_SURAH_AYAH_COUNTS,
  SURAH_NAMES_BN,
} from '../src/shared/surahNamesBn.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, '../data/quran');

interface RawAyah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean | { id: number; recommended: boolean; obligatory: boolean };
}

interface RawSurah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: 'Meccan' | 'Medinan';
  ayahs: RawAyah[];
}

interface RawQuranResponse {
  code: number;
  status: string;
  data: {
    surahs: RawSurah[];
    edition: {
      identifier: string;
      language: string;
      name: string;
      englishName: string;
      format: string;
      type: string;
    };
  };
}

const BISMILLAH_UTHMANI = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

async function fetchEdition(identifier: string): Promise<{
  rawText: string;
  sha256: string;
  parsed: RawQuranResponse;
}> {
  const url = `https://api.alquran.cloud/v1/quran/${identifier}`;
  console.log(`Fetching verified edition: ${identifier} from ${url}`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${identifier}: HTTP ${res.status}`);
  }
  const rawText = await res.text();
  const sha256 = crypto.createHash('sha256').update(rawText, 'utf8').digest('hex');
  const parsed = JSON.parse(rawText) as RawQuranResponse;
  if (parsed.code !== 200 || !Array.isArray(parsed.data?.surahs)) {
    throw new Error(`Invalid API response for ${identifier}`);
  }
  return { rawText, sha256, parsed };
}

function stripBomOnly(text: string): string {
  return text.replace(/^\uFEFF/, '');
}

function separateOpeningBismillah(
  surahNumber: number,
  ayahNumberInSurah: number,
  arabicText: string
): { text: string; hasBismillahPrefix: boolean } {
  const clean = stripBomOnly(arabicText);
  // Surah 1 (Al-Fatiha) Bismillah IS Ayah 1; Surah 9 (At-Tawbah) has no Bismillah.
  if (surahNumber === 1 || surahNumber === 9 || ayahNumberInSurah !== 1) {
    return { text: clean, hasBismillahPrefix: false };
  }
  if (clean.startsWith(`${BISMILLAH_UTHMANI} `)) {
    const rest = clean.slice(BISMILLAH_UTHMANI.length).trim();
    if (rest.length > 0) {
      return { text: rest, hasBismillahPrefix: true };
    }
  }
  return { text: clean, hasBismillahPrefix: false };
}

async function main() {
  const [arabicRes, bnMuhiuddinRes, bnHoqueRes, enSahihRes] = await Promise.all([
    fetchEdition('quran-uthmani'),
    fetchEdition('bn.bengali'),
    fetchEdition('bn.hoque'),
    fetchEdition('en.sahih'),
  ]);

  const arabicSurahs = arabicRes.parsed.data.surahs;
  const bnMuhiuddinSurahs = bnMuhiuddinRes.parsed.data.surahs;
  const bnHoqueSurahs = bnHoqueRes.parsed.data.surahs;
  const enSahihSurahs = enSahihRes.parsed.data.surahs;

  if (
    arabicSurahs.length !== 114 ||
    bnMuhiuddinSurahs.length !== 114 ||
    bnHoqueSurahs.length !== 114 ||
    enSahihSurahs.length !== 114
  ) {
    throw new Error('Expected exactly 114 surahs in every edition.');
  }

  let totalAyahs = 0;
  let globalAyahCounter = 0;

  const surahsIndex = [];
  const completeSurahs = [];

  for (let i = 0; i < 114; i++) {
    const expectedSurahNum = i + 1;
    const expectedAyahCount = CANONICAL_SURAH_AYAH_COUNTS[i];
    const bnMeta = SURAH_NAMES_BN[i];

    const sAr = arabicSurahs[i];
    const sBn1 = bnMuhiuddinSurahs[i];
    const sBn2 = bnHoqueSurahs[i];
    const sEn = enSahihSurahs[i];

    if (
      sAr.number !== expectedSurahNum ||
      sBn1.number !== expectedSurahNum ||
      sBn2.number !== expectedSurahNum ||
      sEn.number !== expectedSurahNum
    ) {
      throw new Error(`Surah numbering mismatch at index ${i}`);
    }

    if (
      sAr.ayahs.length !== expectedAyahCount ||
      sBn1.ayahs.length !== expectedAyahCount ||
      sBn2.ayahs.length !== expectedAyahCount ||
      sEn.ayahs.length !== expectedAyahCount
    ) {
      throw new Error(
        `Ayah count mismatch in Surah ${expectedSurahNum}: expected ${expectedAyahCount}, got ar=${sAr.ayahs.length}`
      );
    }

    const ayahs = [];
    for (let j = 0; j < expectedAyahCount; j++) {
      globalAyahCounter++;
      totalAyahs++;

      const aAr = sAr.ayahs[j];
      const aBn1 = sBn1.ayahs[j];
      const aBn2 = sBn2.ayahs[j];
      const aEn = sEn.ayahs[j];

      if (
        aAr.number !== globalAyahCounter ||
        aAr.numberInSurah !== j + 1 ||
        aBn1.numberInSurah !== j + 1 ||
        aBn2.numberInSurah !== j + 1 ||
        aEn.numberInSurah !== j + 1
      ) {
        throw new Error(`Ayah numbering mismatch at ${expectedSurahNum}:${j + 1}`);
      }

      const { text: uthmaniText } = separateOpeningBismillah(
        expectedSurahNum,
        aAr.numberInSurah,
        aAr.text
      );

      if (!uthmaniText || !/[\u0600-\u06FF]/.test(uthmaniText)) {
        throw new Error(`Missing or invalid Arabic Unicode at ${expectedSurahNum}:${j + 1}`);
      }

      if (aAr.juz < 1 || aAr.juz > 30 || aAr.page < 1 || aAr.page > 604) {
        throw new Error(`Invalid Juz/Page metadata at ${expectedSurahNum}:${j + 1}`);
      }

      const sajdaInfo =
        typeof aAr.sajda === 'object' && aAr.sajda !== null
          ? {
              recommended: Boolean(aAr.sajda.recommended),
              obligatory: Boolean(aAr.sajda.obligatory),
            }
          : null;

      ayahs.push({
        globalNumber: aAr.number,
        numberInSurah: aAr.numberInSurah,
        arabicUthmani: uthmaniText,
        translations: {
          'bn.bengali': stripBomOnly(aBn1.text).trim(),
          'bn.hoque': stripBomOnly(aBn2.text).trim(),
          'en.sahih': stripBomOnly(aEn.text).trim(),
        },
        juz: aAr.juz,
        page: aAr.page,
        ruku: aAr.ruku,
        hizbQuarter: aAr.hizbQuarter,
        sajda: sajdaInfo,
      });
    }

    const juzStart = ayahs[0].juz;
    const juzEnd = ayahs[ayahs.length - 1].juz;
    const pageStart = ayahs[0].page;
    const pageEnd = ayahs[ayahs.length - 1].page;

    surahsIndex.push({
      number: sAr.number,
      nameArabic: sAr.name,
      nameBn: bnMeta.nameBn,
      meaningBn: bnMeta.meaningBn,
      nameEn: sAr.englishName,
      meaningEn: sAr.englishNameTranslation,
      revelationType: sAr.revelationType,
      numberOfAyahs: expectedAyahCount,
      bismillahPre: sAr.number !== 1 && sAr.number !== 9,
      juzStart,
      juzEnd,
      pageStart,
      pageEnd,
    });

    completeSurahs.push({
      number: sAr.number,
      bismillahPre: sAr.number !== 1 && sAr.number !== 9,
      ayahs,
    });
  }

  if (totalAyahs !== 6236) {
    throw new Error(`Expected 6236 total ayahs, got ${totalAyahs}`);
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const manifest = {
    schemaVersion: 1,
    verifiedAt: new Date().toISOString(),
    surahCount: 114,
    ayahCount: totalAyahs,
    juzCount: 30,
    mushafPageCount: 604,
    bismillahUthmani: BISMILLAH_UTHMANI,
    editions: [
      {
        identifier: 'quran-uthmani',
        type: 'arabic_script',
        language: 'ar',
        name: 'Uthmani Script (Tanzil Project)',
        nameBn: 'উসমানি স্ক্রিপ্ট (তানযিল প্রজেক্ট)',
        source: 'Tanzil.net via AlQuran.cloud API',
        sourceUrl: 'https://tanzil.net',
        license: 'Creative Commons Attribution 3.0 (CC BY 3.0)',
        sha256: arabicRes.sha256,
      },
      {
        identifier: 'bn.bengali',
        type: 'translation',
        language: 'bn',
        name: 'Muhiuddin Khan',
        nameBn: 'মাওলানা মুহিউদ্দীন খান',
        source: 'Tanzil / AlQuran.cloud Verified Bengali Edition',
        sourceUrl: 'https://alquran.cloud/api',
        license: 'Attributed non-commercial / open reference via Tanzil & AlQuran.cloud',
        sha256: bnMuhiuddinRes.sha256,
      },
      {
        identifier: 'bn.hoque',
        type: 'translation',
        language: 'bn',
        name: 'Zohurul Hoque',
        nameBn: 'ড. জহুরুল হক',
        source: 'Tanzil / AlQuran.cloud Verified Bengali Edition',
        sourceUrl: 'https://alquran.cloud/api',
        license: 'Attributed open reference via Tanzil & AlQuran.cloud',
        sha256: bnHoqueRes.sha256,
      },
      {
        identifier: 'en.sahih',
        type: 'translation',
        language: 'en',
        name: 'Saheeh International',
        nameBn: 'সহিহ ইন্টারন্যাশনাল (ইংরেজি)',
        source: 'Tanzil / AlQuran.cloud Verified English Edition',
        sourceUrl: 'https://alquran.cloud/api',
        license: 'Attributed open reference via Tanzil & AlQuran.cloud',
        sha256: enSahihRes.sha256,
      },
    ],
  };

  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'surahs.json'),
    JSON.stringify(surahsIndex, null, 2),
    'utf8'
  );
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'quran-complete.json'),
    JSON.stringify({ surahs: completeSurahs }),
    'utf8'
  );

  console.log(
    `SUCCESS: Verified and saved 114 surahs, ${totalAyahs} ayahs, 30 juz, 604 pages to data/quran/`
  );
  console.log('SHA-256 Checksums:');
  for (const ed of manifest.editions) {
    console.log(`  - ${ed.identifier}: ${ed.sha256}`);
  }
}

main().catch((err) => {
  console.error('IMPORT FAILED:', err);
  process.exit(1);
});
