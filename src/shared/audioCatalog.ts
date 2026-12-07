import { CANONICAL_SURAH_AYAH_COUNTS } from './surahNamesBn';

export type VerifiedReciterId =
  | 'ar.alafasy'
  | 'ar.husary'
  | 'ar.abdurrahmaansudais'
  | 'ar.mahermuaiqly'
  | 'ar.minshawi'
  | 'ar.shaatree'
  | 'ar.abdulsamad';

export interface VerifiedReciter {
  id: VerifiedReciterId;
  nameArabic: string;
  nameBn: string;
  nameEn: string;
  styleBn: string;
  styleEn: string;
  originBn: string;
  originEn: string;
  supportedBitrates: readonly number[];
  defaultBitrate: number;
  lowDataBitrate: number;
  provider: string;
  timingGranularity: 'ayah-file-exact';
  licenseNoteBn: string;
  licenseNoteEn: string;
}

/**
 * Verified public Quran reciter catalog backed by canonical per-ayah MP3 streams
 * on Islamic Network CDN (AlQuran.cloud). Every reciter and bitrate has been live-checked.
 * Zero AI-synthesized audio; zero fake timers.
 */
export const VERIFIED_RECITERS: readonly VerifiedReciter[] = [
  {
    id: 'ar.alafasy',
    nameArabic: 'مشاري راشد العفاسي',
    nameBn: 'শায়খ মিশারী রাশিদ আল-আফাসী',
    nameEn: 'Mishary Rashid Alafasy',
    styleBn: 'মুরাত্তাল · স্পষ্ট ও সুললিত',
    styleEn: 'Murattal · Clear & Melodic',
    originBn: 'কুয়েত',
    originEn: 'Kuwait',
    supportedBitrates: [128, 64],
    defaultBitrate: 128,
    lowDataBitrate: 64,
    provider: 'Islamic Network CDN (AlQuran.cloud)',
    timingGranularity: 'ayah-file-exact',
    licenseNoteBn: 'যাচাইকৃত পাবলিক কোরআন অডিও সিডিএন (আয়াত-ভিত্তিক ৬,২৩৬ ফাইল)।',
    licenseNoteEn: 'Verified public Quran audio CDN (6,236 canonical per-ayah files).',
  },
  {
    id: 'ar.husary',
    nameArabic: 'محمود خليل الحصري',
    nameBn: 'শায়খ মাহমূদ খলীল আল-হুসারী',
    nameEn: 'Mahmoud Khalil Al-Husary',
    styleBn: 'মুরাত্তাল · তাজবিদ শেখার জন্য আদর্শ',
    styleEn: 'Murattal · Ideal for Tajweed Study',
    originBn: 'মিসর',
    originEn: 'Egypt',
    supportedBitrates: [128, 64],
    defaultBitrate: 128,
    lowDataBitrate: 64,
    provider: 'Islamic Network CDN (AlQuran.cloud)',
    timingGranularity: 'ayah-file-exact',
    licenseNoteBn: 'যাচাইকৃত ক্লাসিক মুরাত্তাল রেকর্ডিং (আয়াত-ভিত্তিক ৬,২৩৬ ফাইল)।',
    licenseNoteEn: 'Verified classic Murattal recording (6,236 canonical per-ayah files).',
  },
  {
    id: 'ar.abdurrahmaansudais',
    nameArabic: 'عبدالرحمن السديس',
    nameBn: 'শায়খ আবদুর রহমান আস-সুদাইস',
    nameEn: 'Abdurrahman As-Sudais',
    styleBn: 'মুরাত্তাল · মসজিদুল হারাম',
    styleEn: 'Murattal · Masjid al-Haram',
    originBn: 'সৌদি আরব',
    originEn: 'Saudi Arabia',
    supportedBitrates: [192, 64],
    defaultBitrate: 192,
    lowDataBitrate: 64,
    provider: 'Islamic Network CDN (AlQuran.cloud)',
    timingGranularity: 'ayah-file-exact',
    licenseNoteBn: 'যাচাইকৃত পাবলিক কোরআন অডিও সিডিএন (১৯২ ও ৬৪ kbps)।',
    licenseNoteEn: 'Verified public Quran audio CDN (192 & 64 kbps).',
  },
  {
    id: 'ar.mahermuaiqly',
    nameArabic: 'ماهر المعيقلي',
    nameBn: 'শায়খ মাহের আল-মুআইকলী',
    nameEn: 'Maher Al-Muaiqly',
    styleBn: 'মুরাত্তাল · মসজিদুল হারাম',
    styleEn: 'Murattal · Masjid al-Haram',
    originBn: 'সৌদি আরব',
    originEn: 'Saudi Arabia',
    supportedBitrates: [128, 64],
    defaultBitrate: 128,
    lowDataBitrate: 64,
    provider: 'Islamic Network CDN (AlQuran.cloud)',
    timingGranularity: 'ayah-file-exact',
    licenseNoteBn: 'যাচাইকৃত পাবলিক কোরআন অডিও সিডিএন (১২৮ ও ৬৪ kbps)।',
    licenseNoteEn: 'Verified public Quran audio CDN (128 & 64 kbps).',
  },
  {
    id: 'ar.minshawi',
    nameArabic: 'محمد صديق المنشاوي',
    nameBn: 'শায়খ মুহাম্মাদ সিদ্দিক আল-মিনশাভী',
    nameEn: 'Muhammad Siddiq Al-Minshawi',
    styleBn: 'মুরাত্তাল · গভীর ও হৃদয়গ্রাহী',
    styleEn: 'Murattal · Reflective & Classical',
    originBn: 'মিসর',
    originEn: 'Egypt',
    supportedBitrates: [128],
    defaultBitrate: 128,
    lowDataBitrate: 128,
    provider: 'Islamic Network CDN (AlQuran.cloud)',
    timingGranularity: 'ayah-file-exact',
    licenseNoteBn: 'যাচাইকৃত ক্লাসিক মুরাত্তাল রেকর্ডিং (১২৮ kbps)।',
    licenseNoteEn: 'Verified classic Murattal recording (128 kbps).',
  },
  {
    id: 'ar.shaatree',
    nameArabic: 'أبو بكر الشاطري',
    nameBn: 'শায়খ আবু বকর আশ-শাতরী',
    nameEn: 'Abu Bakr Al-Shatri',
    styleBn: 'মুরাত্তাল · শান্ত ও আবেগঘন',
    styleEn: 'Murattal · Calm & Expressive',
    originBn: 'সৌদি আরব',
    originEn: 'Saudi Arabia',
    supportedBitrates: [128, 64],
    defaultBitrate: 128,
    lowDataBitrate: 64,
    provider: 'Islamic Network CDN (AlQuran.cloud)',
    timingGranularity: 'ayah-file-exact',
    licenseNoteBn: 'যাচাইকৃত পাবলিক কোরআন অডিও সিডিএন (১২৮ ও ৬৪ kbps)।',
    licenseNoteEn: 'Verified public Quran audio CDN (128 & 64 kbps).',
  },
  {
    id: 'ar.abdulsamad',
    nameArabic: 'عبد الباسط عبد الصمد',
    nameBn: 'শায়খ আব্দুল বাসিত আব্দুস সামাদ',
    nameEn: 'Abdul Basit Abdus Samad',
    styleBn: 'মুরাত্তাল · চিরায়ত ও সুস্পষ্ট',
    styleEn: 'Murattal · Timeless Classic',
    originBn: 'মিসর',
    originEn: 'Egypt',
    supportedBitrates: [64],
    defaultBitrate: 64,
    lowDataBitrate: 64,
    provider: 'Islamic Network CDN (AlQuran.cloud)',
    timingGranularity: 'ayah-file-exact',
    licenseNoteBn: 'যাচাইকৃত কম-ডেটা মুরাত্তাল রেকর্ডিং (৬৪ kbps)।',
    licenseNoteEn: 'Verified low-data Murattal recording (64 kbps).',
  },
];

export const DEFAULT_RECITER_ID: VerifiedReciterId = 'ar.alafasy';

const SURAH_START_GLOBAL_AYAH: number[] = (() => {
  const starts: number[] = [];
  let offset = 1;
  for (let i = 0; i < CANONICAL_SURAH_AYAH_COUNTS.length; i++) {
    starts.push(offset);
    offset += CANONICAL_SURAH_AYAH_COUNTS[i];
  }
  return starts;
})();

export function isVerifiedReciterId(value: unknown): value is VerifiedReciterId {
  return typeof value === 'string' && VERIFIED_RECITERS.some((r) => r.id === value);
}

export function getReciterById(id: string): VerifiedReciter {
  return VERIFIED_RECITERS.find((r) => r.id === id) ?? VERIFIED_RECITERS[0];
}

export function resolveReciterBitrate(reciterId: VerifiedReciterId, lowDataMode: boolean): number {
  const reciter = getReciterById(reciterId);
  return lowDataMode ? reciter.lowDataBitrate : reciter.defaultBitrate;
}

export function getSurahAyahCount(surahNumber: number): number {
  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) return 0;
  return CANONICAL_SURAH_AYAH_COUNTS[surahNumber - 1] ?? 0;
}

/**
 * Deterministically maps canonical (surahNumber 1..114, ayahNumber 1..N) to global ayah number (1..6236).
 */
export function getGlobalAyahNumber(surahNumber: number, ayahNumber: number): number | null {
  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) return null;
  const maxAyah = CANONICAL_SURAH_AYAH_COUNTS[surahNumber - 1];
  if (!Number.isInteger(ayahNumber) || ayahNumber < 1 || ayahNumber > maxAyah) return null;
  return SURAH_START_GLOBAL_AYAH[surahNumber - 1] + (ayahNumber - 1);
}

/**
 * Returns the first and last global ayah number for a surah (inclusive).
 */
export function getSurahGlobalRange(surahNumber: number): { start: number; end: number; count: number } | null {
  const count = getSurahAyahCount(surahNumber);
  if (count <= 0) return null;
  const start = SURAH_START_GLOBAL_AYAH[surahNumber - 1];
  return { start, end: start + count - 1, count };
}

/**
 * Builds the same-origin, allowlisted API URL for streaming and offline-caching a canonical per-ayah MP3.
 */
export function buildAyahAudioApiUrl(
  reciterId: VerifiedReciterId,
  bitrate: number,
  globalAyahNumber: number
): string {
  return `/api/audio/ayah/${encodeURIComponent(reciterId)}/${bitrate}/${globalAyahNumber}`;
}

export function validateAudioProxyParams(
  reciterId: string,
  bitrateRaw: number,
  globalAyahRaw: number
): { ok: true; reciter: VerifiedReciter; bitrate: number; globalAyah: number; upstreamUrl: string } | { ok: false; error: string } {
  if (!isVerifiedReciterId(reciterId)) {
    return { ok: false, error: 'Reciter is not in the verified allowlist.' };
  }
  const reciter = getReciterById(reciterId);
  if (!Number.isInteger(bitrateRaw) || !reciter.supportedBitrates.includes(bitrateRaw)) {
    return { ok: false, error: 'Unsupported bitrate for the selected reciter.' };
  }
  if (!Number.isInteger(globalAyahRaw) || globalAyahRaw < 1 || globalAyahRaw > 6236) {
    return { ok: false, error: 'Global ayah number must be an integer between 1 and 6236.' };
  }
  return {
    ok: true,
    reciter,
    bitrate: bitrateRaw,
    globalAyah: globalAyahRaw,
    upstreamUrl: `https://cdn.islamic.network/quran/audio/${bitrateRaw}/${reciter.id}/${globalAyahRaw}.mp3`,
  };
}
