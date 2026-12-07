export interface JuzTraditionalName {
  juzNumber: number;
  arabic: string;
  nameBn: string;
  nameEn: string;
}

/**
 * Traditional opening-word names for all 30 Juz (Para) of the Noble Quran.
 */
export const JUZ_TRADITIONAL_NAMES: readonly JuzTraditionalName[] = [
  { juzNumber: 1, arabic: 'الٓمٓ', nameBn: 'আলিফ-লাম-মীম', nameEn: 'Alif Lam Meem' },
  { juzNumber: 2, arabic: 'سَيَقُولُ', nameBn: 'সায়াকূলু', nameEn: 'Sayaqool' },
  { juzNumber: 3, arabic: 'تِلْكَ الرُّسُلُ', nameBn: 'তিলকার রুসুলু', nameEn: 'Tilkal Rusul' },
  { juzNumber: 4, arabic: 'لَنْ تَنَالُوا', nameBn: 'লান তানালু', nameEn: 'Lan Tanaloo' },
  { juzNumber: 5, arabic: 'وَالْمُحْصَنَاتُ', nameBn: 'ওয়াল মুহসানাতু', nameEn: 'Wal Mohsanat' },
  { juzNumber: 6, arabic: 'لَا يُحِبُّ اللَّهُ', nameBn: 'লা ইউহিব্বুল্লাহু', nameEn: 'La Yuhibbullah' },
  { juzNumber: 7, arabic: 'وَإِذَا سَمِعُوا', nameBn: 'ওয়া ইযা সামিঊ', nameEn: 'Wa Iza Samiu' },
  { juzNumber: 8, arabic: 'وَلَوْ أَنَّنَا', nameBn: 'ওয়া লাউ আন্নানা', nameEn: 'Wa Lau Annana' },
  { juzNumber: 9, arabic: 'قَالَ الْمَلَأُ', nameBn: 'ক্বালাল মালাউ', nameEn: 'Qalal Malao' },
  { juzNumber: 10, arabic: 'وَاعْلَمُوا', nameBn: 'ওয়া’লামূ', nameEn: "Wa A'lamu" },
  { juzNumber: 11, arabic: 'يَعْتَذِرُونَ', nameBn: 'ইয়া’তাযিরূন', nameEn: 'Yatazeroon' },
  { juzNumber: 12, arabic: 'وَمَا مِنْ دَابَّةٍ', nameBn: 'ওয়া মা মিন দাব্বাতিন', nameEn: 'Wa Mamin Dabbatin' },
  { juzNumber: 13, arabic: 'وَمَا أُبَرِّئُ', nameBn: 'ওয়া মা উবাররিউ', nameEn: 'Wa Ma Ubarrio' },
  { juzNumber: 14, arabic: 'رُبَمَا', nameBn: 'রুবামা', nameEn: 'Rubama' },
  { juzNumber: 15, arabic: 'سُبْحَانَ الَّذِي', nameBn: 'সুবহানাল্লাযী', nameEn: 'Subhanallazi' },
  { juzNumber: 16, arabic: 'قَالَ أَلَمْ', nameBn: 'ক্বালা আলাম', nameEn: 'Qala Alam' },
  { juzNumber: 17, arabic: 'اقْتَرَبَ لِلنَّاسِ', nameBn: 'ইক্বতারাবা লিন্নাসি', nameEn: 'Aqtaraba Linnasi' },
  { juzNumber: 18, arabic: 'قَدْ أَفْلَحَ', nameBn: 'ক্বাদ আফলাহা', nameEn: 'Qad Aflaha' },
  { juzNumber: 19, arabic: 'وَقَالَ الَّذِينَ', nameBn: 'ওয়া ক্বালাল্লাযীনা', nameEn: 'Wa Qalallazina' },
  { juzNumber: 20, arabic: 'أَمَّنْ خَلَقَ', nameBn: 'আম্মান খালাক্বা', nameEn: 'Amman Khalaqa' },
  { juzNumber: 21, arabic: 'اتْلُ مَا أُوحِيَ', nameBn: 'উতলু মা ঊহিয়া', nameEn: 'Utlu Ma Oohi' },
  { juzNumber: 22, arabic: 'وَمَنْ يَقْنُتْ', nameBn: 'ওয়া মাই ইয়াক্বনুত', nameEn: 'Wa Manyaqnut' },
  { juzNumber: 23, arabic: 'وَمَا لِيَ', nameBn: 'ওয়া মা লিয়া', nameEn: 'Wa Mali' },
  { juzNumber: 24, arabic: 'فَمَنْ أَظْلَمُ', nameBn: 'ফামান আযলামু', nameEn: 'Faman Azlamu' },
  { juzNumber: 25, arabic: 'إِلَيْهِ يُرَدُّ', nameBn: 'ইলাইহি ইউরাদ্দু', nameEn: 'Ilaihi Yuraddu' },
  { juzNumber: 26, arabic: 'حٰمٓ', nameBn: 'হা-মীম', nameEn: 'Ha Meem' },
  { juzNumber: 27, arabic: 'قَالَ فَمَا خَطْبُكُمْ', nameBn: 'ক্বালা ফামা খাতবুকুম', nameEn: 'Qala Fama Khatbukum' },
  { juzNumber: 28, arabic: 'قَدْ سَمِعَ اللَّهُ', nameBn: 'ক্বাদ সামিআল্লাহু', nameEn: 'Qad Sami Allah' },
  { juzNumber: 29, arabic: 'تَبَارَكَ الَّذِي', nameBn: 'তাবারাকাল্লাযী', nameEn: 'Tabarakallazi' },
  { juzNumber: 30, arabic: 'عَمَّ', nameBn: 'আম্মা', nameEn: 'Amma Yatasaaloon' },
];

export function getJuzTraditionalName(juzNumber: number): JuzTraditionalName | undefined {
  return JUZ_TRADITIONAL_NAMES[juzNumber - 1];
}
