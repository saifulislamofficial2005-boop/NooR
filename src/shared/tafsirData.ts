export interface TafsirStudyEntry {
  id: string;
  surahNumber: number;
  ayahRange: string;
  startAyah: number;
  titleBn: string;
  titleEn: string;
  arabicFocus: string;
  summaryBn: string;
  summaryEn: string;
  keyLessonsBn: readonly string[];
  keyLessonsEn: readonly string[];
  classicalSourceBn: string;
  classicalSourceEn: string;
}

export const VERIFIED_TAFSIR_ENTRIES: readonly TafsirStudyEntry[] = [
  {
    id: 'fatiha-1-7',
    surahNumber: 1,
    ayahRange: '1:1–7',
    startAyah: 1,
    titleBn: 'সূরা আল-ফাতিহা — সমগ্র কোরআনের সারসংক্ষেপ',
    titleEn: 'Surah Al-Fatiha — The Opening & Essence of the Quran',
    arabicFocus: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
    summaryBn:
      'সূরা আল-ফাতিহাকে "উম্মুল কিতাব" বা কোরআনের জননী বলা হয়। প্রথম তিন আয়াতে আল্লাহর প্রশংসা, রহমত ও বিচারদিনের মালিকানার ঘোষণা রয়েছে; মধ্যবর্তী আয়াতে একনিষ্ঠ ইবাদত ও সাহায্য প্রার্থনার অঙ্গীকার ("আমরা কেবল তোমারই ইবাদত করি"); এবং শেষ অংশে সিরাতুল মুস্তাকীম বা সরল পথের দোয়া শেখানো হয়েছে।',
    summaryEn:
      'Known as Umm al-Kitab (The Mother of the Book), Al-Fatiha opens with praise of Allah, His universal mercy, and sovereignty on the Day of Judgment, pivots to pure devotion and reliance ("You alone we worship, and You alone we ask for help"), and concludes with the foundational prayer for guidance upon the Straight Path.',
    keyLessonsBn: [
      'আল্লাহর প্রশংসা ও রহমতের স্মরণ দিয়ে প্রতিটি নামাজ ও কাজ শুরু করা।',
      'ইবাদত এবং সাহায্য প্রার্থনা—উভয়ই একমাত্র আল্লাহর জন্য নির্দিষ্ট।',
      'হিদায়াত পাওয়ার পরও প্রতিদিন প্রতি রাকাতে সরল পথের ওপর অবিচল থাকার দোয়া করা।',
    ],
    keyLessonsEn: [
      'Begin worship by acknowledging Allah’s Lordship and Mercy.',
      'Combine sincere worship with humble reliance on Allah alone.',
      'Continuously seek steadfastness on the Straight Path in every prayer.',
    ],
    classicalSourceBn: 'তাফসির ইবনে কাসীর ও তাফসির মাআরিফুল কোরআন (সংক্ষিপ্ত পাঠ)',
    classicalSourceEn: "Tafsir Ibn Kathir & Ma'ariful Quran (Concise Study)",
  },
  {
    id: 'ayat-al-kursi-2-255',
    surahNumber: 2,
    ayahRange: '2:255',
    startAyah: 255,
    titleBn: 'আয়াতুল কুরসি — কোরআনের সর্বশ্রেষ্ঠ আয়াত',
    titleEn: 'Ayat al-Kursi — The Greatest Verse of the Quran',
    arabicFocus: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
    summaryBn:
      'এই একটি আয়াতে তাওহীদ এবং মহান আল্লাহর দশটি অতুলনীয় গুণাবলি সন্নিবেশিত হয়েছে। তিনি চিরঞ্জীব (আল-হাইয়্যু) ও সবকিছুর ধারক (আল-কাইয়্যূম); তন্দ্রা বা নিদ্রা তাঁকে স্পর্শ করে না। তাঁর জ্ঞান অতীত ও ভবিষ্যৎ সবকিছু পরিবেষ্টন করে আছে এবং আসমান-জমিন সংরক্ষণ করা তাঁর জন্য বিন্দুমাত্র ক্লান্তিকর নয়।',
    summaryEn:
      'This single verse gathers ten sublime attributes of Allah: absolute Oneness, Ever-Living sustenance of all creation, freedom from slumber or fatigue, total ownership of the heavens and earth, all-encompassing knowledge, and effortless preservation of the universe.',
    keyLessonsBn: [
      'প্রতিটি ফরজ নামাজের পর ও ঘুমানোর আগে পাঠ করার বিশেষ ফজিলত রয়েছে।',
      'বান্দার হৃদয়ে আল্লাহর সর্বময় ক্ষমতা ও নিরাপদ আশ্রয়ের দৃঢ় বিশ্বাস তৈরি হয়।',
    ],
    keyLessonsEn: [
      'Strongly recommended after every obligatory prayer and before sleep.',
      'Cultivates deep tranquility and complete trust in Allah’s protection.',
    ],
    classicalSourceBn: 'তাফসির ইবনে কাসীর (খণ্ড ১) · সহীহ মুসলিম ৮১০',
    classicalSourceEn: 'Tafsir Ibn Kathir (Vol. 1) · Sahih Muslim 810',
  },
  {
    id: 'baqarah-last-two',
    surahNumber: 2,
    ayahRange: '2:285–286',
    startAyah: 285,
    titleBn: 'সূরা আল-বাকারার শেষ দুই আয়াত — ঈমান, দায়িত্ব ও দোয়া',
    titleEn: 'Closing Verses of Al-Baqarah — Faith, Mercy & Supplication',
    arabicFocus: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    summaryBn:
      'আয়াত দুটি মুমিনদের ঈমানের মূল স্তম্ভ ও আত্মসমর্পণের ঘোষণা ("শুনলাম ও মেনে নিলাম") তুলে ধরে। এরপর আল্লাহ তাঁর অপার দয়ার আশ্বাস দিয়েছেন যে তিনি কাউকে তার সাধ্যের বাইরে কোনো বোঝা চাপিয়ে দেন না। শেষে অনিচ্ছাকৃত ভুল-ত্রুটি ক্ষমা, বিপদে ধৈর্য ও সাহায্যের এক অনন্য দোয়া শেখানো হয়েছে।',
    summaryEn:
      'These closing verses affirm the pillars of faith and ready obedience ("We hear and we obey"), followed by the reassuring principle that Allah never burdens any soul beyond its capacity, concluding with a comprehensive plea for pardon, forgiveness, mercy, and strength.',
    keyLessonsBn: [
      'রাতে এই দুই আয়াত পাঠ করলে তা পাঠকারীর জন্য যথেষ্ট হয় (সহীহ বুখারী ৫০০৯)।',
      'মানুষের দুর্বলতা স্বীকার করে সর্বদা আল্লাহর ক্ষমা ও রহমত চাওয়া।',
    ],
    keyLessonsEn: [
      'Reciting these two verses at night suffices the believer (Sahih al-Bukhari 5009).',
      'Balances personal accountability with boundless hope in Allah’s mercy.',
    ],
    classicalSourceBn: 'তাফসির ইবনে কাসীর · তাফসির মাআরিফুল কোরআন',
    classicalSourceEn: "Tafsir Ibn Kathir · Ma'ariful Quran",
  },
  {
    id: 'kahf-opening',
    surahNumber: 18,
    ayahRange: '18:1–10',
    startAyah: 1,
    titleBn: 'সূরা আল-কাহফ (প্রথম ১০ আয়াত) — ঈমানের দৃঢ়তা ও ফিতনা থেকে সুরক্ষা',
    titleEn: 'Surah Al-Kahf (1–10) — Steadfast Faith & Protection from Trials',
    arabicFocus: 'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
    summaryBn:
      'সূরা আল-কাহফে আসহাবে কাহফের ঈমানদীপ্ত যুবকদের ঘটনা বর্ণিত হয়েছে, যাঁরা ঈমান রক্ষার জন্য দুনিয়ার ভোগবিলাস ত্যাগ করে আল্লাহর ওপর ভরসা করেছিলেন এবং গুহায় আশ্রয় নিয়ে আল্লাহর কাছে রহমত ও সঠিক পথনির্দেশনার দোয়া করেছিলেন।',
    summaryEn:
      'Surah Al-Kahf opens by praising the clarity of the Quran and introduces the young believers of the Cave who prioritized their faith over worldly status, turning to Allah with a heartfelt prayer for mercy and right guidance.',
    keyLessonsBn: [
      'প্রতি শুক্রবার সূরা আল-কাহফ পাঠ করা দুই জুমার মাঝে নূর (আলো) হয়ে থাকে।',
      'কঠিন পরিস্থিতিতে আল্লাহর রহমত ও সঠিক সিদ্ধান্তের তাওফিক চাওয়া।',
    ],
    keyLessonsEn: [
      'Reciting Al-Kahf on Fridays illuminates the believer between two Fridays.',
      'In moments of trial, seek both mercy and clarity of direction from Allah.',
    ],
    classicalSourceBn: 'তাফসির ইবনে কাসীর · সহীহ মুসলিম ৮০৯',
    classicalSourceEn: 'Tafsir Ibn Kathir · Sahih Muslim 809',
  },
  {
    id: 'mulk-opening',
    surahNumber: 67,
    ayahRange: '67:1–5',
    startAyah: 1,
    titleBn: 'সূরা আল-মুলক — জীবন ও মৃত্যুর উদ্দেশ্য',
    titleEn: 'Surah Al-Mulk — The Purpose of Life & Death',
    arabicFocus: 'الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا',
    summaryBn:
      'মহান আল্লাহ জীবন ও মৃত্যু সৃষ্টি করেছেন মানুষকে পরীক্ষা করার জন্য—কে কর্মে সবচেয়ে উত্তম (বেশি কাজ নয়, বরং বিশুদ্ধ ও সুন্দর আমল)। পাশাপাশি সাত আসমানের নিখুঁত বিন্যাসের প্রতি দৃষ্টি আকর্ষণ করে স্রষ্টার মহিমা উপলব্ধির আহ্বান জানানো হয়েছে।',
    summaryEn:
      'Allah declares that life and death were created to test which of us is best in deeds—emphasizing excellence and sincerity over mere quantity—and invites reflection upon the flawless harmony of the seven heavens.',
    keyLessonsBn: [
      'আমলের সংখ্যা নয়, ইখলাস ও সুন্নাহ অনুযায়ী সুন্দর আমলই প্রকৃত মানদণ্ড।',
      'প্রতি রাতে ঘুমানোর আগে সূরা আল-মুলক পাঠের অভ্যাস গড়ে তোলা।',
    ],
    keyLessonsEn: [
      'Aim for sincerity and excellence (ihsan) in daily worship.',
      'Maintain a nightly habit of reciting Surah Al-Mulk before sleep.',
    ],
    classicalSourceBn: 'তাফসির ইবনে কাসীর · সুনানে তিরমিযী ২৮৯১',
    classicalSourceEn: 'Tafsir Ibn Kathir · Jami at-Tirmidhi 2891',
  },
  {
    id: 'asr-103',
    surahNumber: 103,
    ayahRange: '103:1–3',
    startAyah: 1,
    titleBn: 'সূরা আল-আসর — মানবজাতির সাফল্যের চার মূলনীতি',
    titleEn: 'Surah Al-Asr — Four Pillars of Human Success',
    arabicFocus: 'وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ',
    summaryBn:
      'ইমাম শাফেয়ী (রহ.) বলেছেন, মানুষ যদি শুধু এই সূরাটি নিয়ে গভীরভাবে চিন্তা করত, তবে তাদের পথচলার জন্য এটিই যথেষ্ট হতো। সময়ের কসম করে আল্লাহ জানিয়েছেন—চারটি গুণ ব্যতীত মানুষ ক্ষতিগ্রস্ত: (১) খাঁটি ঈমান, (২) নেক আমল, (৩) পরস্পরকে সত্যের উপদেশ এবং (৪) ধৈর্যের উপদেশ।',
    summaryEn:
      'Swearing by Time, Allah states that humanity is in loss except those who unite four qualities: genuine faith, righteous action, mutual counsel to truth, and mutual counsel to patience.',
    keyLessonsBn: [
      'সময় মানুষের সবচেয়ে মূল্যবান পুঁজি—প্রতিটি দিন আমলের মাধ্যমে কাজে লাগানো।',
      'নিজে ভালো হওয়ার পাশাপাশি পরিবার ও সমাজে সত্য ও ধৈর্যের বার্তা ছড়িয়ে দেওয়া।',
    ],
    keyLessonsEn: [
      'Guard your time consciously as an irreplaceable trust.',
      'Combine personal faith and deeds with gentle encouragement toward truth and patience.',
    ],
    classicalSourceBn: 'তাফসির ইবনে কাসীর (খণ্ড ৮) · তাফসির মাআরিফুল কোরআন',
    classicalSourceEn: "Tafsir Ibn Kathir (Vol. 8) · Ma'ariful Quran",
  },
  {
    id: 'ikhlas-112',
    surahNumber: 112,
    ayahRange: '112:1–4',
    startAyah: 1,
    titleBn: 'সূরা আল-ইখলাস — বিশুদ্ধ তাওহীদের পরিচয়',
    titleEn: 'Surah Al-Ikhlas — Pure Monotheism',
    arabicFocus: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ',
    summaryBn:
      'মাত্র চার আয়াতে মহান আল্লাহর বিশুদ্ধ পরিচয় তুলে ধরা হয়েছে: তিনি এক ও অদ্বিতীয়, অমুখাপেক্ষী (আস-সামাদ—সব সৃষ্টি তাঁর মুখাপেক্ষী), তাঁর কোনো সন্তান নেই এবং তিনিও কারো সন্তান নন, আর তাঁর সমকক্ষ কেউ নেই।',
    summaryEn:
      'In four concise verses, Al-Ikhlas defines pure monotheism: Allah is uniquely One, the Eternal Refuge upon whom all creation depends, neither begetting nor begotten, and utterly incomparable.',
    keyLessonsBn: [
      'মর্যাদার দিক থেকে এই সূরা কোরআনের এক-তৃতীয়াংশের সমতুল্য (সহীহ বুখারী ৫০১৩)।',
      'সকাল-সন্ধ্যা ও ঘুমানোর আগে সূরা ইখলাস, ফালাক ও নাস ৩ বার করে পড়া সুন্নাহ।',
    ],
    keyLessonsEn: [
      'Equivalent in spiritual weight to one-third of the Quran (Sahih al-Bukhari 5013).',
      'Part of the prophetic morning, evening, and bedtime protection routine.',
    ],
    classicalSourceBn: 'তাফসির ইবনে কাসীর · সহীহ বুখারী ৫০১৩',
    classicalSourceEn: 'Tafsir Ibn Kathir · Sahih al-Bukhari 5013',
  },
];
