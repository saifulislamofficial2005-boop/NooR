export type RecitationTimeSlot = 'morning' | 'midday' | 'night' | 'friday' | 'daily';

export interface FeaturedSurahItem {
  id: string;
  surahNumber: number;
  startAyah?: number;
  endAyah?: number;
  titleBn: string;
  titleEn: string;
  titleArabic: string;
  recommendedSlots: RecitationTimeSlot[];
  whenToReadBn: string;
  whenToReadEn: string;
  virtueSummaryBn: string;
  virtueSummaryEn: string;
  referenceBn: string;
  referenceEn: string;
  authenticityNoteBn: string;
  authenticityNoteEn: string;
  estimatedMinutes: number;
}

/**
 * Curated "Important & Regular Surahs / Passages" with transparent, attributed hadith provenance.
 * Where narrations have scholarly grading discussion, it is stated honestly rather than overstated.
 */
export const FEATURED_REGULAR_SURAHS: readonly FeaturedSurahItem[] = [
  {
    id: 'surah-kahf-friday',
    surahNumber: 18,
    titleBn: 'সূরা আল-কাহফ',
    titleEn: 'Surah Al-Kahf',
    titleArabic: 'سُورَةُ ٱلْكَهْفِ',
    recommendedSlots: ['friday'],
    whenToReadBn: 'বৃহস্পতিবার সূর্যাস্তের পর থেকে শুক্রবার সূর্যাস্ত পর্যন্ত (জুমার দিন)',
    whenToReadEn: 'From Thursday sunset until Friday sunset (Jumu’ah)',
    virtueSummaryBn:
      'জুমার দিনে সূরা আল-কাহফ তিলাওয়াত করলে দুই জুমার মধ্যবর্তী সময় নূর (আলো) দ্বারা আলোকিত হয়। এছাড়া এর প্রথম দশ আয়াত মুখস্থ রাখলে দাজ্জালের ফিতনা থেকে সুরক্ষা পাওয়া যায়।',
    virtueSummaryEn:
      'Reciting Surah Al-Kahf on Friday illuminates the reciter with light between two Fridays. Memorizing its first ten ayahs offers protection from the trial of Dajjal.',
    referenceBn: 'সহিহ মুসলিম ৮০৯; মুসতাদরাক হাকিম ৩৩৯২ (সহিহুল জামে ৬৪৭০)',
    referenceEn: 'Sahih Muslim 809; Al-Mustadrak al-Hakim 3392 (Sahih al-Jami 6470)',
    authenticityNoteBn: 'সহিহ হাদিস দ্বারা প্রমাণিত',
    authenticityNoteEn: 'Established in authentic (Sahih) narrations',
    estimatedMinutes: 18,
  },
  {
    id: 'surah-mulk-night',
    surahNumber: 67,
    titleBn: 'সূরা আল-মুলক',
    titleEn: 'Surah Al-Mulk',
    titleArabic: 'سُورَةُ ٱلْمُلْكِ',
    recommendedSlots: ['night', 'daily'],
    whenToReadBn: 'প্রতি রাতে ঘুমানোর আগে (এশার পর)',
    whenToReadEn: 'Every night before sleep (after Isha)',
    virtueSummaryBn:
      'ত্রিশ আয়াতবিশিষ্ট এই সূরা তার পাঠকারীর জন্য সুপারিশ করতে থাকবে যতক্ষণ না তাকে ক্ষমা করা হয়। নবী কারিম (সা.) প্রতি রাতে ঘুমানোর আগে সূরা আস-সাজদা ও সূরা আল-মুলক তিলাওয়াত করতেন।',
    virtueSummaryEn:
      'A thirty-verse surah that intercedes for its reciter until they are forgiven. The Prophet (peace be upon him) regularly recited Al-Mulk and As-Sajdah before sleeping.',
    referenceBn: 'সুনান আত-তিরমিজি ২৮৯১ (হাসান), ২৮৯২ (সহিহ); সুনান আবু দাউদ ১৪০০',
    referenceEn: 'Sunan al-Tirmidhi 2891 (Hasan), 2892 (Sahih); Sunan Abi Dawud 1400',
    authenticityNoteBn: 'হাসান ও সহিহ হাদিস দ্বারা প্রমাণিত',
    authenticityNoteEn: 'Established in Hasan/Sahih narrations',
    estimatedMinutes: 5,
  },
  {
    id: 'surah-waqiah-night',
    surahNumber: 56,
    titleBn: 'সূরা আল-ওয়াকিয়া',
    titleEn: 'Surah Al-Waqi’ah',
    titleArabic: 'سُورَةُ ٱلْوَاقِعَةِ',
    recommendedSlots: ['night'],
    whenToReadBn: 'প্রতি রাতে (মাগরিব বা এশার পর নিয়মিত অভ্যাস হিসেবে)',
    whenToReadEn: 'Nightly (after Maghrib or Isha as a regular habit)',
    virtueSummaryBn:
      'কিয়ামতের নিশ্চয়তা, আখিরাতের তিন শ্রেণির মানুষ এবং আল্লাহর রিজিক ও ক্ষমতার নিদর্শন স্মরণ করায়। মুসলিম সমাজে রাতে নিয়মিত পাঠের সুন্দর অভ্যাস রয়েছে।',
    virtueSummaryEn:
      'Reflects on the certainty of the Hereafter and Allah’s complete sovereignty over sustenance. Widely practiced as a nightly recitation among Muslims.',
    referenceBn: 'কোরআন তিলাওয়াতের সাধারণ সওয়াব: সহিহ মুসলিম ৮০৪; রাতের বিশেষ বর্ণনা: শুআবুল ঈমান ২৪৯৮',
    referenceEn: 'General recitation reward: Sahih Muslim 804; nightly narration: Bayhaqi Shu’ab al-Iman 2498',
    authenticityNoteBn: 'নোট: দারিদ্র্য দূর হওয়া সংক্রান্ত বর্ণনার সনদ নিয়ে মুহাদ্দিসগণের মতভেদ (দুর্বল/মাওকুফ) রয়েছে; তবে কোরআন হিসেবে নিয়মিত তিলাওয়াত অত্যন্ত উত্তম।',
    authenticityNoteEn: 'Note: Scholars note weakness in the chain of the specific poverty-prevention report, while reciting it as Quran carries established reward.',
    estimatedMinutes: 8,
  },
  {
    id: 'surah-yasin-morning',
    surahNumber: 36,
    titleBn: 'সূরা ইয়াসিন',
    titleEn: 'Surah Ya-Sin',
    titleArabic: 'سُورَةُ يَسٓ',
    recommendedSlots: ['morning', 'daily'],
    whenToReadBn: 'সকালে (ফজরের পর) অথবা দিনের যেকোনো সময়ে',
    whenToReadEn: 'Morning (after Fajr) or any time of the day',
    virtueSummaryBn:
      'তাওহিদ, রিসালাত ও পুনরুত্থানের জোরালো বিবরণ এতে এসেছে। কোরআনের প্রতিটি হরফ তিলাওয়াতে দশটি নেকি পাওয়া যায় এবং সূরা ইয়াসিন মুসলিমদের মাঝে নিয়মিত পাঠের অন্যতম প্রিয় সূরা।',
    virtueSummaryEn:
      'Presents vivid reflections on Tawhid, prophethood, and resurrection. Beloved for daily morning recitation; every letter of the Quran recited brings ten rewards.',
    referenceBn: 'প্রতি হরফে ১০ নেকি: সুনান আত-তিরমিজি ২৯১০ (সহিহ); বিশেষ ফজিলত: তিরমিজি ২৮৮৭, দারিমি ৩৪১৮',
    referenceEn: 'Ten rewards per letter: Sunan al-Tirmidhi 2910 (Sahih); specific reports: Tirmidhi 2887, Darimi 3418',
    authenticityNoteBn: 'নোট: সূরা ইয়াসিনের নির্দিষ্ট কিছু ফজিলতের বর্ণনার সনদ নিয়ে হাদিসবিশারদদের আলোচনা (দুর্বলতা) রয়েছে; তাই কোনো বানোয়াট দাবি ছাড়াই স্বচ্ছভাবে উল্লেখ করা হলো।',
    authenticityNoteEn: 'Note: Several specific virtue narrations for Surah Ya-Sin have disputed/weak chains among hadith scholars; recited for its Quranic guidance and general reward.',
    estimatedMinutes: 10,
  },
  {
    id: 'ayatul-kursi',
    surahNumber: 2,
    startAyah: 255,
    endAyah: 255,
    titleBn: 'আয়াতুল কুরসি (সূরা বাকারা ২:২৫৫)',
    titleEn: 'Ayat al-Kursi (Al-Baqarah 2:255)',
    titleArabic: 'آيَةُ الْكُرْسِيِّ',
    recommendedSlots: ['morning', 'midday', 'night', 'daily'],
    whenToReadBn: 'প্রতি ফরজ নামাজের পর, সকাল-সন্ধ্যায় এবং রাতে ঘুমানোর আগে',
    whenToReadEn: 'After every obligatory prayer, morning & evening, and before sleep',
    virtueSummaryBn:
      'পবিত্র কোরআনের সর্বশ্রেষ্ঠ আয়াত। ঘুমানোর আগে পাঠ করলে আল্লাহর পক্ষ থেকে একজন প্রহরী নিযুক্ত থাকেন এবং শয়তান কাছে আসতে পারে না। ফরজ নামাজের পর নিয়মিত পাঠের বিশেষ ফজিলত রয়েছে।',
    virtueSummaryEn:
      'The greatest verse in the Quran. Reciting it before sleep grants Allah’s protection through the night, and reciting it after every obligatory prayer is highly virtuous.',
    referenceBn: 'সহিহ মুসলিম ৮১০; সহিহ বুখারি ২৩১১; সুনান আন-নাসায়ি আল-কুবরা ৯৯২৮',
    referenceEn: 'Sahih Muslim 810; Sahih al-Bukhari 2311; Sunan an-Nasa’i al-Kubra 9928',
    authenticityNoteBn: 'সহিহ হাদিস দ্বারা প্রমাণিত',
    authenticityNoteEn: 'Established in authentic (Sahih) narrations',
    estimatedMinutes: 1,
  },
  {
    id: 'baqarah-last-two',
    surahNumber: 2,
    startAyah: 285,
    endAyah: 286,
    titleBn: 'সূরা বাকারার শেষ ২ আয়াত (২:২৮৫–২৮৬)',
    titleEn: 'Last 2 Ayahs of Al-Baqarah (2:285–286)',
    titleArabic: 'خَوَاتِيمُ سُورَةِ الْبَقَرَةِ',
    recommendedSlots: ['night'],
    whenToReadBn: 'প্রতি রাতে ঘুমানোর আগে',
    whenToReadEn: 'Every night before sleep',
    virtueSummaryBn:
      'যে ব্যক্তি রাতে সূরা আল-বাকারার শেষ দুটি আয়াত তিলাওয়াত করে, সে রাতের জন্য তা তার পক্ষে যথেষ্ট হয়ে যায় (সুরক্ষা ও ইবাদতের বরকতের জন্য)।',
    virtueSummaryEn:
      'Whoever recites the last two verses of Surah Al-Baqarah at night, they will be sufficient for him (in protection and spiritual sufficiency).',
    referenceBn: 'সহিহ বুখারি ৫০০৯; সহিহ মুসলিম ৮০৭',
    referenceEn: 'Sahih al-Bukhari 5009; Sahih Muslim 807',
    authenticityNoteBn: 'সহিহ হাদিস দ্বারা প্রমাণিত (মুত্তাফাকুন আলাইহি)',
    authenticityNoteEn: 'Agreed upon (Sahih al-Bukhari & Sahih Muslim)',
    estimatedMinutes: 2,
  },
  {
    id: 'surah-sajdah-night',
    surahNumber: 32,
    titleBn: 'সূরা আস-সাজদা',
    titleEn: 'Surah As-Sajdah',
    titleArabic: 'سُورَةُ ٱلسَّجْدَةِ',
    recommendedSlots: ['night', 'friday'],
    whenToReadBn: 'রাতে ঘুমানোর আগে (সূরা মুলকের সাথে) এবং জুমার ফজরে',
    whenToReadEn: 'Before sleep (alongside Al-Mulk) & Fajr on Friday',
    virtueSummaryBn:
      'রাসূলুল্লাহ (সা.) রাতে সূরা আস-সাজদা ও সূরা আল-মুলক তিলাওয়াত না করে ঘুমাতেন না এবং জুমার দিন ফজরের নামাজে সূরা আস-সাজদা ও সূরা আল-ইনসান পড়তেন।',
    virtueSummaryEn:
      'The Prophet (peace be upon him) did not sleep until reciting As-Sajdah and Al-Mulk, and recited As-Sajdah in Friday Fajr prayer.',
    referenceBn: 'সুনান আত-তিরমিজি ২৮৯২ (সহিহ); সহিহ বুখারি ৮৯১; সহিহ মুসলিম ৮৮০',
    referenceEn: 'Sunan al-Tirmidhi 2892 (Sahih); Sahih al-Bukhari 891; Sahih Muslim 880',
    authenticityNoteBn: 'সহিহ হাদিস দ্বারা প্রমাণিত',
    authenticityNoteEn: 'Established in authentic (Sahih) narrations',
    estimatedMinutes: 6,
  },
  {
    id: 'surah-fatiha-daily',
    surahNumber: 1,
    titleBn: 'সূরা আল-ফাতিহা',
    titleEn: 'Surah Al-Fatiha',
    titleArabic: 'سُورَةُ ٱلْفَاتِحَةِ',
    recommendedSlots: ['morning', 'midday', 'daily'],
    whenToReadBn: 'প্রতিদিন প্রতি রাকাআত নামাজে ও দোয়া-রুকইয়ার অংশ হিসেবে',
    whenToReadEn: 'In every unit of prayer daily & as ruqyah/supplication',
    virtueSummaryBn:
      'কোরআনের সর্বশ্রেষ্ঠ সূরা, উম্মুল কিতাব এবং আস-সাবউল মাসানি। এটি বান্দা ও আল্লাহর মধ্যকার সরাসরি কথোপকথন এবং নিরাময়ের (আশ-শিফা) সূরা।',
    virtueSummaryEn:
      'The greatest surah of the Quran, the Mother of the Book, and a direct dialogue between the servant and Allah.',
    referenceBn: 'সহিহ বুখারি ৪৪৭৪, ৫০০৭; সহিহ মুসলিম ৩৯৫',
    referenceEn: 'Sahih al-Bukhari 4474, 5007; Sahih Muslim 395',
    authenticityNoteBn: 'সহিহ হাদিস দ্বারা প্রমাণিত',
    authenticityNoteEn: 'Established in authentic (Sahih) narrations',
    estimatedMinutes: 1,
  },
  {
    id: 'surah-rahman-daily',
    surahNumber: 55,
    titleBn: 'সূরা আর-রহমান',
    titleEn: 'Surah Ar-Rahman',
    titleArabic: 'سُورَةُ ٱلرَّحْمَٰنِ',
    recommendedSlots: ['morning', 'daily'],
    whenToReadBn: 'সকালে বা অবসর সময়ে আল্লাহর নিয়ামত স্মরণে তিলাওয়াত',
    whenToReadEn: 'Morning or quiet reflection on Allah’s favors',
    virtueSummaryBn:
      'আল্লাহর অসংখ্য দুনিয়াবি ও আখিরাতের নিয়ামতের শোকর আদায় ও কৃতজ্ঞতার গভীর অনুভূতি জাগ্রত করে। প্রতি হরফে দশ নেকির সহিহ ফজিলতসহ নিয়মিত পাঠের উপযোগী।',
    virtueSummaryEn:
      'Cultivates deep gratitude through reflection on Allah’s blessings in this world and the Hereafter.',
    referenceBn: 'সুনান আত-তিরমিজি ২৯১০ (সহিহ — সাধারণ কোরআন তিলাওয়াতের ফজিলত)',
    referenceEn: 'Sunan al-Tirmidhi 2910 (Sahih — reward of Quran recitation)',
    authenticityNoteBn: 'মূল কোরআনের নিয়ামত-স্মরণ ও সহিহ সাধারণ ফজিলত',
    authenticityNoteEn: 'Grounded in Quranic reflection & authentic general recitation reward',
    estimatedMinutes: 6,
  },
  {
    id: 'surah-ikhlas-daily',
    surahNumber: 112,
    titleBn: 'সূরা আল-ইখলাস',
    titleEn: 'Surah Al-Ikhlas',
    titleArabic: 'سُورَةُ ٱلْإِخْلَاصِ',
    recommendedSlots: ['morning', 'midday', 'night', 'daily'],
    whenToReadBn: 'সকাল-সন্ধ্যায় (৩ বার), ফরজ নামাজের পর ও ঘুমানোর আগে',
    whenToReadEn: 'Morning & evening (3x), after prayers, and before sleep',
    virtueSummaryBn:
      'একবার সূরা আল-ইখলাস তিলাওয়াত করা সওয়াবের দিক থেকে এক-তৃতীয়াংশ কোরআন পাঠের সমতুল্য। এটি খাঁটি তাওহিদের সারাংশ।',
    virtueSummaryEn:
      'Reciting Surah Al-Ikhlas equals one-third of the Quran in reward and encapsulates pure monotheism (Tawhid).',
    referenceBn: 'সহিহ বুখারি ৫০১৩; সহিহ মুসলিম ৮১১',
    referenceEn: 'Sahih al-Bukhari 5013; Sahih Muslim 811',
    authenticityNoteBn: 'সহিহ হাদিস দ্বারা প্রমাণিত',
    authenticityNoteEn: 'Established in authentic (Sahih) narrations',
    estimatedMinutes: 1,
  },
  {
    id: 'surah-falaq-nas',
    surahNumber: 113,
    titleBn: 'সূরা আল-ফালাক ও আন-নাস (মুআওয়িযাতাইন)',
    titleEn: 'Surah Al-Falaq & An-Nas',
    titleArabic: 'ٱلْمُعَوِّذَتَانِ',
    recommendedSlots: ['morning', 'night', 'daily'],
    whenToReadBn: 'সকাল-সন্ধ্যায় ৩ বার, প্রতি ফরজ নামাজের পর এবং ঘুমানোর আগে',
    whenToReadEn: '3 times morning & evening, after obligatory prayers, and before sleep',
    virtueSummaryBn:
      'সব ধরনের অকল্যাণ, হিংসা ও শয়তানের ওয়াসওয়াসা থেকে আল্লাহর আশ্রয় প্রার্থনার সর্বশ্রেষ্ঠ দুটি সূরা।',
    virtueSummaryEn:
      'The two finest surahs for seeking Allah’s refuge from harm, envy, and whispers of evil.',
    referenceBn: 'সহিহ বুখারি ৫০১৭; সহিহ মুসলিম ৮১৪; সুনান আবু দাউদ ৫০৮২ (হাসান সহিহ)',
    referenceEn: 'Sahih al-Bukhari 5017; Sahih Muslim 814; Sunan Abi Dawud 5082 (Hasan Sahih)',
    authenticityNoteBn: 'সহিহ হাদিস দ্বারা প্রমাণিত',
    authenticityNoteEn: 'Established in authentic (Sahih) narrations',
    estimatedMinutes: 1,
  },
  {
    id: 'surah-kafirun-night',
    surahNumber: 109,
    titleBn: 'সূরা আল-কাফিরুন',
    titleEn: 'Surah Al-Kafirun',
    titleArabic: 'سُورَةُ ٱلْكَافِرُونَ',
    recommendedSlots: ['night'],
    whenToReadBn: 'রাতে ঘুমানোর আগে এবং ফজর ও মাগরিবের সুন্নত নামাজে',
    whenToReadEn: 'Before sleep and in Fajr & Maghrib Sunnah prayers',
    virtueSummaryBn:
      'ঘুমানোর আগে সূরা আল-কাফিরুন পাঠ করলে শিরক থেকে মুক্ত থাকার ঘোষণা দেওয়া হয়।',
    virtueSummaryEn:
      'Reciting Surah Al-Kafirun before sleeping serves as a declaration of freedom from shirk.',
    referenceBn: 'সুনান আবু দাউদ ৫০৫৫; সুনান আত-তিরমিজি ৩৪০৩ (হাসান)',
    referenceEn: 'Sunan Abi Dawud 5055; Sunan al-Tirmidhi 3403 (Hasan)',
    authenticityNoteBn: 'হাসান হাদিস দ্বারা প্রমাণিত',
    authenticityNoteEn: 'Established in Hasan narrations',
    estimatedMinutes: 1,
  },
] as const;

export interface ActiveRecitationWindow {
  slot: RecitationTimeSlot;
  isFridayWindow: boolean;
  labelBn: string;
  labelEn: string;
  guidanceBn: string;
  guidanceEn: string;
  recommended: FeaturedSurahItem[];
}

/**
 * Pure local clock calculation (zero AI/API calls) determining which regular Surahs
 * are most relevant for the user's current time of day & day of week.
 */
export function getCurrentRecommendedWindow(date: Date = new Date()): ActiveRecitationWindow {
  const hour = date.getHours();
  const day = date.getDay(); // 0=Sun ... 4=Thu, 5=Fri

  // Islamic Friday begins at Thursday Maghrib (~18:00) through Friday sunset (~18:00)
  const isFridayWindow = (day === 4 && hour >= 18) || (day === 5 && hour < 18);

  let slot: RecitationTimeSlot;
  let labelBn: string;
  let labelEn: string;
  let guidanceBn: string;
  let guidanceEn: string;

  if (hour >= 4 && hour < 12) {
    slot = 'morning';
    labelBn = isFridayWindow ? 'জুমার সকাল · ফজর ও প্রভাত' : 'সকাল · ফজর ও প্রভাতের আমল';
    labelEn = isFridayWindow ? 'Friday Morning · Fajr' : 'Morning · Fajr & Dawn';
    guidanceBn = isFridayWindow
      ? 'আজ জুমার দিন! সূরা আল-কাহফ, সূরা ইয়াসিন, আয়াতুল কুরসি ও সকালের ৩ কুল পড়ার উত্তম সময়।'
      : 'দিনের শুরুতে সূরা ইয়াসিন, সূরা ফাতিহা, আয়াতুল কুরসি এবং সকালের ৩ কুল তিলাওয়াত করুন।';
    guidanceEn = isFridayWindow
      ? 'It is Friday! Ideal time to read Surah Al-Kahf, Surah Ya-Sin, Ayat al-Kursi, and the morning Quls.'
      : 'Start the morning with Surah Ya-Sin, Surah Al-Fatiha, Ayat al-Kursi, and the morning Quls.';
  } else if (hour >= 12 && hour < 18) {
    slot = isFridayWindow ? 'friday' : 'midday';
    labelBn = isFridayWindow ? 'জুমার দিন · আসর পর্যন্ত' : 'দুপুর ও আসর · নিয়মিত পাঠ';
    labelEn = isFridayWindow ? 'Friday · Before Maghrib' : 'Midday & Afternoon';
    guidanceBn = isFridayWindow
      ? 'সূর্যাস্তের আগেই সূরা আল-কাহফ সম্পন্ন করার উত্তম সময়।'
      : 'প্রতি ফরজ নামাজের পর আয়াতুল কুরসি, সূরা ইখলাস ও নিয়মিত ছোট সূরাগুলো পড়ুন।';
    guidanceEn = isFridayWindow
      ? 'Great time to complete Surah Al-Kahf before sunset.'
      : 'Recite Ayat al-Kursi after prayers along with Surah Al-Ikhlas and regular daily passages.';
  } else {
    slot = 'night';
    labelBn = isFridayWindow
      ? 'জুমার রাত · মাগরিব ও ঘুমের আগে'
      : 'সন্ধ্যা ও রাত · ঘুমের আগের সূরাসমূহ';
    labelEn = isFridayWindow
      ? 'Friday Eve · Night Recitations'
      : 'Evening & Night · Before Sleep';
    guidanceBn = isFridayWindow
      ? 'বৃহস্পতিবার সূর্যাস্তের পর জুমার রাত শুরু হয়েছে—সূরা আল-কাহফ, সূরা আল-মুলক, সূরা ওয়াকিয়া ও বাকারার শেষ ২ আয়াত পড়ুন।'
      : 'রাতের ও ঘুমের আগের বিশেষ সূরা: সূরা আল-মুলক, সূরা আল-ওয়াকিয়া, সূরা আস-সাজদা, বাকারার শেষ ২ আয়াত ও ৩ কুল।';
    guidanceEn = isFridayWindow
      ? 'Friday evening has begun—read Surah Al-Kahf, Al-Mulk, Al-Waqi’ah, and the last 2 ayahs of Al-Baqarah.'
      : 'Recommended nightly & bedtime surahs: Al-Mulk, Al-Waqi’ah, As-Sajdah, last 2 ayahs of Al-Baqarah, and the 3 Quls.';
  }

  const prioritized = FEATURED_REGULAR_SURAHS.filter((item) => {
    if (isFridayWindow && item.recommendedSlots.includes('friday')) return true;
    return item.recommendedSlots.includes(slot);
  });

  // Sort Friday Kahf first when in Friday window, otherwise keep curated priority
  const recommended = [...prioritized].sort((a, b) => {
    if (isFridayWindow) {
      const aFri = a.recommendedSlots.includes('friday') ? 0 : 1;
      const bFri = b.recommendedSlots.includes('friday') ? 0 : 1;
      if (aFri !== bFri) return aFri - bFri;
    }
    return 0;
  });

  return {
    slot,
    isFridayWindow,
    labelBn,
    labelEn,
    guidanceBn,
    guidanceEn,
    recommended,
  };
}
