export type DuaCategory =
  | 'kalima'
  | 'morning_evening'
  | 'salah'
  | 'sleep'
  | 'daily'
  | 'rabbana';

export interface DuaEntry {
  id: string;
  category: DuaCategory;
  titleBn: string;
  titleEn: string;
  arabic: string;
  pronunciationBn: string;
  meaningBn: string;
  meaningEn: string;
  sourceBn: string;
  sourceEn: string;
  recommendedCount: number;
}

export const DUA_CATEGORIES: ReadonlyArray<{
  id: DuaCategory | 'all';
  labelBn: string;
  labelEn: string;
}> = [
  { id: 'all', labelBn: 'সব দোয়া ও কালেমা', labelEn: 'All Duas & Kalimas' },
  { id: 'kalima', labelBn: '৬ কালিমা ও ঈমান', labelEn: 'Six Kalimas' },
  { id: 'morning_evening', labelBn: 'সকাল-সন্ধ্যার যিকির', labelEn: 'Morning & Evening' },
  { id: 'salah', labelBn: 'নামাজের পর', labelEn: 'After Salah' },
  { id: 'sleep', labelBn: 'ঘুমের আগে-পরে', labelEn: 'Sleep & Waking' },
  { id: 'daily', labelBn: 'দৈনন্দিন মাসনুন দোয়া', labelEn: 'Daily Masnoon' },
  { id: 'rabbana', labelBn: 'কোরআনের রাব্বানা দোয়া', labelEn: 'Quranic Rabbana' },
];

export const VERIFIED_DUAS: readonly DuaEntry[] = [
  // =========================================================================
  // SIX KALIMAS (৬ কালিমা)
  // =========================================================================
  {
    id: 'kalima-1-tayyibah',
    category: 'kalima',
    titleBn: '১. কালিমা তাইয়্যিবাহ (পবিত্র বাক্য)',
    titleEn: '1st Kalima — Tayyibah (Word of Purity)',
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ',
    pronunciationBn: 'লা ইলাহা ইল্লাল্লাহু মুহাম্মাদুর রাসূলুল্লাহ।',
    meaningBn: 'আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই, মুহাম্মাদ (সা.) আল্লাহর রাসূল।',
    meaningEn: 'There is no deity worthy of worship except Allah; Muhammad is the Messenger of Allah.',
    sourceBn: 'তাওহীদ ও রিসালাতের মূল কালিমা',
    sourceEn: 'Core Declaration of Faith',
    recommendedCount: 1,
  },
  {
    id: 'kalima-2-shahadat',
    category: 'kalima',
    titleBn: '২. কালিমা শাহাদাত (সাক্ষ্যদানের বাক্য)',
    titleEn: '2nd Kalima — Shahadat (Testimony of Faith)',
    arabic:
      'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    pronunciationBn:
      'আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহু।',
    meaningBn:
      'আমি সাক্ষ্য দিচ্ছি যে আল্লাহ ছাড়া কোনো উপাস্য নেই, তিনি এক ও অদ্বিতীয়, তাঁর কোনো শরীক নেই এবং আমি আরও সাক্ষ্য দিচ্ছি যে মুহাম্মাদ (সা.) তাঁর বান্দা ও রাসূল।',
    meaningEn:
      'I bear witness that there is none worthy of worship except Allah alone without partner, and I bear witness that Muhammad is His servant and Messenger.',
    sourceBn: 'সহীহ বুখারী ও সহীহ মুসলিম',
    sourceEn: 'Sahih al-Bukhari & Sahih Muslim',
    recommendedCount: 1,
  },
  {
    id: 'kalima-3-tamjeed',
    category: 'kalima',
    titleBn: '৩. কালিমা তামজীদ (আল্লাহর মহিমা ঘোষণা)',
    titleEn: '3rd Kalima — Tamjeed (Glorification)',
    arabic:
      'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    pronunciationBn:
      'সুবহানাল্লাহি ওয়ালহামদুলিল্লাহি ওয়া লা ইলাহা ইল্লাল্লাহু ওয়াল্লাহু আকবার, ওয়া লা হাওলা ওয়ালা কুওয়াতা ইল্লা বিল্লাহিল আলিয়্যিল আযীম।',
    meaningBn:
      'আল্লাহ মহাপবিত্র, সকল প্রশংসা আল্লাহর জন্য, আল্লাহ ছাড়া কোনো উপাস্য নেই, আল্লাহ সর্বশ্রেষ্ঠ। সুউচ্চ ও মহান আল্লাহর সাহায্য ছাড়া কোনো উপায় ও শক্তি নেই।',
    meaningEn:
      'Glory be to Allah, all praise belongs to Allah, none is worthy of worship except Allah, Allah is the Greatest, and there is no might nor power except with Allah, the Most High, the Most Great.',
    sourceBn: 'সহীহ মুসলিম ও সুনানে আবু দাউদ',
    sourceEn: 'Sahih Muslim & Sunan Abi Dawud',
    recommendedCount: 3,
  },
  {
    id: 'kalima-4-tawheed',
    category: 'kalima',
    titleBn: '৪. কালিমা তাওহীদ (একত্ববাদের ঘোষণা)',
    titleEn: '4th Kalima — Tawheed (Oneness of Allah)',
    arabic:
      'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ أَبَدًا أَبَدًا، ذُو الْجَلَالِ وَالْإِكْرَامِ، بِيَدِهِ الْخَيْرُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    pronunciationBn:
      'লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, লাহুল মুলকু ওয়া লাহুল হামদু ইয়ুহয়ী ওয়া ইয়ুমীতু ওয়া হুওয়া হাইয়্যুল লা ইয়ামূতু আবাদান আবাদা, যুল জালালি ওয়াল ইকরাম, বিয়াদিহিল খাইরু ওয়া হুওয়া আলা কুল্লি শাইইন কাদীর।',
    meaningBn:
      'আল্লাহ ছাড়া কোনো উপাস্য নেই, তিনি এক, তাঁর কোনো শরীক নেই। রাজত্ব তাঁরই এবং সকল প্রশংসা তাঁরই। তিনি জীবন দেন ও মৃত্যু দেন, তিনি চিরঞ্জীব। সকল কল্যাণ তাঁর হাতে এবং তিনি সর্ববিষয়ে সর্বশক্তিমান।',
    meaningEn:
      'None has the right to be worshipped except Allah alone without partner; to Him belongs dominion and praise; He gives life and causes death; He is Ever-Living, Possessor of Majesty and Honor; in His hand is all good and He is Able to do all things.',
    sourceBn: 'জামে আত-তিরমিযী ৩৪২৮ (হাসান)',
    sourceEn: "Jami' at-Tirmidhi 3428",
    recommendedCount: 1,
  },
  {
    id: 'kalima-5-istighfar',
    category: 'kalima',
    titleBn: '৫. কালিমা ইস্তিগফার (ক্ষমা প্রার্থনা ও তওবা)',
    titleEn: '5th Kalima — Istighfar (Seeking Forgiveness)',
    arabic:
      'أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ أَذْنَبْتُهُ عَمَدًا أَوْ خَطَأً سِرًّا أَوْ عَلَانِيَةً وَأَتُوبُ إِلَيْهِ مِنَ الذَّنْبِ الَّذِي أَعْلَمُ وَمِنَ الذَّنْبِ الَّذِي لَا أَعْلَمُ إِنَّكَ أَنْتَ عَلَّامُ الْغُيُوبِ',
    pronunciationBn:
      'আসতাগফিরুল্লাহা রাব্বী মিন কুল্লি যামবিন আযনাবতুহু আমাদান আও খাতাআন সিররান আও আলানিয়াতাও ওয়া আতূবু ইলাইহি মিনায যামবিল্লাযী আ’লামু ওয়া মিনায যামবিল্লাযী লা আ’লামু ইন্নাকা আনতা আল্লামুল গুয়ূব।',
    meaningBn:
      'আমি আমার প্রতিপালক আল্লাহর নিকট ক্ষমা প্রার্থনা করছি প্রতিটি গুনাহ থেকে যা আমি জেনে বা না জেনে, গোপনে বা প্রকাশ্যে করেছি, এবং তাঁর দিকে তওবা করছি। নিশ্চয়ই আপনি অদৃশ্য সম্পর্কে সর্বজ্ঞ।',
    meaningEn:
      'I seek forgiveness from Allah my Lord for every sin I committed knowingly or unknowingly, secretly or openly, and I turn to Him in repentance. Verily, You are the Knower of all unseen.',
    sourceBn: 'সর্বজনবিদিত ইস্তিগফার ও তওবার কালিমা',
    sourceEn: 'Classical Repentance Kalima',
    recommendedCount: 1,
  },
  {
    id: 'kalima-6-iman-mufassal',
    category: 'kalima',
    titleBn: '৬. ঈমানে মুফাসসাল (ঈমানের বিস্তারিত ৭ স্তম্ভ)',
    titleEn: '6th — Iman-e-Mufassal (Detailed Articles of Faith)',
    arabic:
      'آمَنْتُ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الْآخِرِ وَالْقَدْرِ خَيْرِهِ وَشَرِّهِ مِنَ اللَّهِ تَعَالَى وَالْبَعْثِ بَعْدَ الْمَوْتِ',
    pronunciationBn:
      'আমানতু বিল্লাহি ওয়া মালাইকাতিহী ওয়া কুতুবিহী ওয়া রুসুলিহী ওয়াল ইয়াওমিল আখিরি ওয়াল কাদরি খাইরিহী ওয়া শাররিহী মিনাল্লাহি তাআলা ওয়াল বা’সি বা’দাল মাউত।',
    meaningBn:
      'আমি ঈমান আনলাম আল্লাহর প্রতি, তাঁর ফেরেশতাগণের প্রতি, তাঁর আসমানী কিতাবসমূহের প্রতি, তাঁর রাসূলগণের প্রতি, শেষ দিবসের প্রতি, তাকদীরের ভালো-মন্দ আল্লাহর পক্ষ থেকে হওয়ার প্রতি এবং মৃত্যুর পর পুনরুত্থানের প্রতি।',
    meaningEn:
      'I believe in Allah, His angels, His revealed Books, His messengers, the Last Day, Divine Decree—its good and its trials from Allah—and resurrection after death.',
    sourceBn: 'সহীহ মুসলিম, হাদিস ৮ (হাদিসে জিবরীল)',
    sourceEn: 'Sahih Muslim 8 (Hadith of Jibril)',
    recommendedCount: 1,
  },

  // =========================================================================
  // MORNING & EVENING ADHKAR
  // =========================================================================
  {
    id: 'sayyidul-istighfar',
    category: 'morning_evening',
    titleBn: 'সাইয়্যিদুল ইস্তিগফার (ক্ষমা প্রার্থনার শ্রেষ্ঠ দোয়া)',
    titleEn: 'Sayyidul Istighfar (Chief Prayer for Forgiveness)',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    pronunciationBn:
      'আল্লাহুম্মা আনতা রাব্বী লা ইলাহা ইল্লা আনতা, খালাক্বতানী ওয়া আনা আবদুকা, ওয়া আনা আলা আহদিকা ওয়া ওয়া’দিকা মাসতাতা’তু, আউযু বিকা মিন শাররি মা সানা’তু, আবূউ লাকা বিনি’মাতিকা আলাইয়্যা ওয়া আবূউ বিযামবী ফাগফিরলী ফাইন্নাহু লা ইয়াগফিরুয যুনূবা ইল্লা আনতা।',
    meaningBn:
      'হে আল্লাহ! তুমি আমার প্রতিপালক, তুমি ছাড়া কোনো উপাস্য নেই। তুমি আমাকে সৃষ্টি করেছ এবং আমি তোমার বান্দা। আমি সাধ্যমতো তোমার অঙ্গীকার ও ওয়াদার ওপর প্রতিষ্ঠিত। আমি আমার কৃতকর্মের অনিষ্ট থেকে তোমার আশ্রয় চাই। আমার ওপর তোমার নেয়ামত স্বীকার করছি এবং আমার গুনাহও স্বীকার করছি। অতএব আমাকে ক্ষমা করো, কেননা তুমি ছাড়া কেউ গুনাহ ক্ষমা করতে পারে না।',
    meaningEn:
      'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for verily none can forgive sins except You.',
    sourceBn: 'সহীহ বুখারী, হাদিস ৬৩০৬',
    sourceEn: 'Sahih al-Bukhari 6306',
    recommendedCount: 1,
  },
  {
    id: 'bismillah-protection',
    category: 'morning_evening',
    titleBn: 'সকাল-সন্ধ্যার পূর্ণ নিরাপত্তার দোয়া',
    titleEn: 'Morning & Evening Protection',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    pronunciationBn:
      'বিসমিল্লাহিল্লাযী লা ইয়াদুররু মাআসমিহী শাইউন ফিল আরদি ওয়ালা ফিস সামা-ই ওয়া হুওয়াস সামীউল আলীম।',
    meaningBn:
      'আল্লাহর নামে শুরু করছি, যাঁর নামের বরকতে আসমান ও জমিনের কোনো কিছুই ক্ষতি করতে পারে না; আর তিনি সর্বশ্রোতা ও সর্বজ্ঞ।',
    meaningEn:
      'In the Name of Allah, with whose Name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
    sourceBn: 'সুনানে আবু দাউদ ৫০৮৮ · তিরমিযী ৩৩৮৮ (সহীহ)',
    sourceEn: 'Sunan Abi Dawud 5088 · Tirmidhi 3388 (Sahih)',
    recommendedCount: 3,
  },
  {
    id: 'raditu-billahi',
    category: 'morning_evening',
    titleBn: 'ঈমান ও সন্তুষ্টির ঘোষণা (সকাল-সন্ধ্যা ৩ বার)',
    titleEn: 'Contentment with Allah, Islam & the Prophet (3x)',
    arabic:
      'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    pronunciationBn:
      'রাদীতু বিল্লাহি রাব্বান ওয়া বিল ইসলামি দ্বীনান ওয়া বিমুহাম্মাদিন সাল্লাল্লাহু আলাইহি ওয়াসাল্লামা নাবিয়্যা।',
    meaningBn:
      'আমি আল্লাহকে প্রতিপালক হিসেবে, ইসলামকে দ্বীন হিসেবে এবং মুহাম্মাদ (সা.)-কে নবী হিসেবে সন্তুষ্টচিত্তে মেনে নিলাম।',
    meaningEn:
      'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace be upon him) as my Prophet.',
    sourceBn: 'সুনানে আবু দাউদ ৫০৭২ (হাসান/সহীহ)',
    sourceEn: 'Sunan Abi Dawud 5072',
    recommendedCount: 3,
  },

  // =========================================================================
  // AFTER SALAH
  // =========================================================================
  {
    id: 'tasbih-fatimi',
    category: 'salah',
    titleBn: 'ফরজ নামাজের পর তাসবিহ (সুবহানাল্লাহ, আলহামদুলিল্লাহ, আল্লাহু আকবার)',
    titleEn: 'Post-Salah Tasbih (33x Each)',
    arabic: 'سُبْحَانَ اللَّهِ (٣٣) · الْحَمْدُ لِلَّهِ (٣٣) · اللَّهُ أَكْبَرُ (٣٣)',
    pronunciationBn: 'সুবহানাল্লাহ ৩৩ বার · আলহামদুলিল্লাহ ৩৩ বার · আল্লাহু আকবার ৩৩ বার।',
    meaningBn:
      'আল্লাহ মহাপবিত্র · সকল প্রশংসা আল্লাহর জন্য · আল্লাহ সর্বশ্রেষ্ঠ। শেষে একবার লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকালাহু... পড়লে ১০০ পূর্ণ হয়।',
    meaningEn:
      'Glory be to Allah (33x) · All praise is for Allah (33x) · Allah is the Greatest (33x), completed to 100 with Tahlil.',
    sourceBn: 'সহীহ মুসলিম, হাদিস ৫৯৭',
    sourceEn: 'Sahih Muslim 597',
    recommendedCount: 33,
  },
  {
    id: 'after-salah-ainni',
    category: 'salah',
    titleBn: 'যিকির, শুকরিয়া ও সুন্দর ইবাদতের দোয়া',
    titleEn: 'Aid in Remembrance, Gratitude & Good Worship',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    pronunciationBn: 'আল্লাহুম্মা আ’ইন্নী আলা যিকরিকা ওয়া শুকরিকা ওয়া হুসনি ইবাদাতিক।',
    meaningBn:
      'হে আল্লাহ! আমাকে তোমার যিকির, তোমার কৃতজ্ঞতা আদায় এবং সুন্দরভাবে তোমার ইবাদত করার তাওফিক দান করো।',
    meaningEn:
      'O Allah, help me to remember You, to give thanks to You, and to worship You in the best manner.',
    sourceBn: 'সুনানে আবু দাউদ ১৫২২ · সুনানে নাসাঈ ১৩০৩ (সহীহ)',
    sourceEn: "Sunan Abi Dawud 1522 · Nasa'i 1303 (Sahih)",
    recommendedCount: 1,
  },

  // =========================================================================
  // SLEEP & WAKING
  // =========================================================================
  {
    id: 'before-sleep',
    category: 'sleep',
    titleBn: 'ঘুমানোর আগে মাসনুন দোয়া',
    titleEn: 'Dua Before Going to Sleep',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    pronunciationBn: 'বিসমিকা আল্লাহুম্মা আমূতু ওয়া আহইয়া।',
    meaningBn: 'হে আল্লাহ! তোমারই নামে আমি মৃত্যুবরণ (নিদ্রা) করি এবং তোমারই নামে জীবিত (জাগ্রত) হই।',
    meaningEn: 'In Your Name, O Allah, I die (sleep) and I live (wake).',
    sourceBn: 'সহীহ বুখারী, হাদিস ৬৩২৪',
    sourceEn: 'Sahih al-Bukhari 6324',
    recommendedCount: 1,
  },
  {
    id: 'waking-up',
    category: 'sleep',
    titleBn: 'ঘুম থেকে জাগার দোয়া',
    titleEn: 'Dua Upon Waking Up',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    pronunciationBn: 'আলহামদুলিল্লাহিল্লাযী আহইয়ানা বা’দা মা আমাতানা ওয়া ইলাইহিন নুশূর।',
    meaningBn:
      'সকল প্রশংসা সেই আল্লাহর জন্য, যিনি আমাদের মৃত্যু (নিদ্রা) দেওয়ার পর আবার জীবিত করেছেন এবং তাঁরই কাছে পুনরুত্থান।',
    meaningEn:
      'All praise is for Allah who gave us life after having taken it from us (in sleep), and unto Him is the resurrection.',
    sourceBn: 'সহীহ বুখারী, হাদিস ৬৩১২',
    sourceEn: 'Sahih al-Bukhari 6312',
    recommendedCount: 1,
  },

  // =========================================================================
  // DAILY MASNOON DUAS
  // =========================================================================
  {
    id: 'leaving-home',
    category: 'daily',
    titleBn: 'ঘর থেকে বের হওয়ার দোয়া',
    titleEn: 'Leaving Home',
    arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    pronunciationBn: 'বিসমিল্লাহি তাওয়াক্কালতু আলাল্লাহ, ওয়া লা হাওলা ওয়ালা কুওয়াতা ইল্লা বিল্লাহ।',
    meaningBn:
      'আল্লাহর নামে বের হচ্ছি, আল্লাহর ওপর ভরসা করলাম। আল্লাহর সাহায্য ছাড়া কোনো উপায় ও শক্তি নেই।',
    meaningEn:
      'In the Name of Allah, I place my trust in Allah; there is no might nor power except through Allah.',
    sourceBn: 'সুনানে আবু দাউদ ৫০৯৫ · তিরমিযী ৩৪২৬ (সহীহ)',
    sourceEn: 'Sunan Abi Dawud 5095 · Tirmidhi 3426 (Sahih)',
    recommendedCount: 1,
  },
  {
    id: 'entering-mosque',
    category: 'daily',
    titleBn: 'মসজিদে প্রবেশ ও বের হওয়ার দোয়া',
    titleEn: 'Entering & Leaving the Mosque',
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ ۝ اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    pronunciationBn:
      'প্রবেশ: আল্লাহুম্মাফতাহলী আবওয়াবা রাহমাতিক। বের হওয়া: আল্লাহুম্মা ইন্নী আসআলুকা মিন ফাদলিক।',
    meaningBn:
      'হে আল্লাহ! আমার জন্য আপনার রহমতের দরজাগুলো খুলে দিন। (বের হওয়ার সময়) হে আল্লাহ! আমি আপনার অনুগ্রহ প্রার্থনা করছি।',
    meaningEn:
      'Entering: O Allah, open for me the doors of Your mercy. Leaving: O Allah, I ask You from Your bounty.',
    sourceBn: 'সহীহ মুসলিম, হাদিস ৭১৩',
    sourceEn: 'Sahih Muslim 713',
    recommendedCount: 1,
  },
  {
    id: 'knowledge-dua',
    category: 'daily',
    titleBn: 'উপকারী জ্ঞান, হালাল রিযিক ও কবুল আমলের দোয়া (ফজরের পর)',
    titleEn: 'Beneficial Knowledge, Pure Provision & Accepted Deeds',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    pronunciationBn: 'আল্লাহুম্মা ইন্নী আসআলুকা ইলমান নাফিআন, ওয়া রিযকান তাইয়্যিবান, ওয়া আমালান মুতাকাব্বালা।',
    meaningBn:
      'হে আল্লাহ! আমি তোমার কাছে উপকারী জ্ঞান, পবিত্র-হালাল রিযিক এবং কবুল হওয়া আমল প্রার্থনা করছি।',
    meaningEn:
      'O Allah, I ask You for beneficial knowledge, pure provision, and deeds that are accepted.',
    sourceBn: 'সুনানে ইবনে মাজাহ ৯২৫ (সহীহ)',
    sourceEn: 'Sunan Ibn Majah 925 (Sahih)',
    recommendedCount: 1,
  },
  {
    id: 'meal-before-after',
    category: 'daily',
    titleBn: 'খাবার শুরু ও শেষের দোয়া',
    titleEn: 'Before & After Eating',
    arabic:
      'بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ ۝ الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ',
    pronunciationBn:
      'শুরুতে: বিসমিল্লাহি ওয়া আলা বারাকাতিল্লাহ। শেষে: আলহামদুলিল্লাহিল্লাযী আতআমানা ওয়া সাকানা ওয়া জাআলানা মুসলিমীন।',
    meaningBn:
      'আল্লাহর নামে ও তাঁর বরকতে শুরু করছি। সকল প্রশংসা আল্লাহর, যিনি আমাদের খাইয়েছেন, পান করিয়েছেন এবং আমাদের মুসলিম বানিয়েছেন।',
    meaningEn:
      'In the name of Allah and with His blessing. All praise is due to Allah who fed us, gave us drink, and made us Muslims.',
    sourceBn: 'সুনানে আবু দাউদ ৩৮৫০ · তিরমিযী ৩৪৫৭',
    sourceEn: 'Sunan Abi Dawud 3850 · Tirmidhi 3457',
    recommendedCount: 1,
  },
  {
    id: 'travel-dua',
    category: 'daily',
    titleBn: 'যানবাহনে ওঠা ও সফরের দোয়া',
    titleEn: 'Travel & Riding Supplication',
    arabic:
      'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    pronunciationBn:
      'সুবহানাল্লাযী সাখখারা লানা হাযা ওয়া মা কুন্না লাহু মুকরিনীন, ওয়া ইন্না ইলা রাব্বিনা লামুনকালিবূন।',
    meaningBn:
      'পবিত্র সেই সত্তা যিনি আমাদের জন্য একে বশীভূত করে দিয়েছেন, যদিও আমরা একে বশীভূত করতে সক্ষম ছিলাম না। আর নিশ্চয়ই আমরা আমাদের প্রতিপালকের দিকেই প্রত্যাবর্তনকারী।',
    meaningEn:
      'Glory be to Him who has subjected this to us, and we could never have done it ourselves; and surely to our Lord we shall return.',
    sourceBn: 'সূরা যুখরুফ ১৩–১৪ · সহীহ মুসলিম ১৩৪২',
    sourceEn: 'Surah Az-Zukhruf 43:13–14 · Sahih Muslim 1342',
    recommendedCount: 1,
  },
  {
    id: 'shifa-illness',
    category: 'daily',
    titleBn: 'অসুস্থতা থেকে শিফা ও আরোগ্যের দোয়া',
    titleEn: 'Dua for Healing & Recovery (Shifa)',
    arabic:
      'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',
    pronunciationBn:
      'আল্লাহুম্মা রাব্বান-নাসি আযহিবিল বা’স, ইশফিহি ওয়া আনতাশ-শাফী, লা শিফাআ ইল্লা শিফাউকা, শিফাআল লা ইয়ুগাদিরু সাকামা।',
    meaningBn:
      'হে আল্লাহ, মানুষের প্রতিপালক! রোগ দূর করে দিন এবং আরোগ্য দান করুন। আপনিই আরোগ্যদানকারী; আপনার আরোগ্য ছাড়া কোনো আরোগ্য নেই—এমন আরোগ্য দিন যা কোনো রোগ বাকি রাখবে না।',
    meaningEn:
      'O Allah, Lord of mankind, remove the affliction and heal, for You are the Healer; there is no healing except Your healing—a healing that leaves behind no illness.',
    sourceBn: 'সহীহ বুখারী ৫৭৪৩ · সহীহ মুসলিম ২১৯১',
    sourceEn: 'Sahih al-Bukhari 5743 · Sahih Muslim 2191',
    recommendedCount: 3,
  },
  {
    id: 'debt-anxiety-relief',
    category: 'daily',
    titleBn: 'দুশ্চিন্তা ও ঋণমুক্তির মাসনুন দোয়া',
    titleEn: 'Relief from Anxiety, Grief & Debt',
    arabic:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    pronunciationBn:
      'আল্লাহুম্মা ইন্নী আউযু বিকা মিনাল হাম্মি ওয়াল হাযানি, ওয়াল আজযি ওয়াল কাসালি, ওয়াল বুখলি ওয়াল জুবনি, ওয়া দালা’ইদ দাইনি ওয়া গালাবাতির রিজাল।',
    meaningBn:
      'হে আল্লাহ! আমি দুশ্চিন্তা, দুঃখ, অক্ষমতা, অলসতা, কৃপণতা, কাপুরুষতা, ঋণের বোঝা এবং মানুষের চাপ থেকে আপনার আশ্রয় চাইছি।',
    meaningEn:
      'O Allah, I seek refuge in You from anxiety and grief, inability and laziness, miserliness and cowardice, the burden of debt and being overpowered by others.',
    sourceBn: 'সহীহ বুখারী, হাদিস ৬৩৬৯',
    sourceEn: 'Sahih al-Bukhari 6369',
    recommendedCount: 1,
  },
  {
    id: 'beneficial-rain',
    category: 'daily',
    titleBn: 'বৃষ্টি দেখলে ও বিপদে পড়ার দোয়া',
    titleEn: 'During Rain & Calamity',
    arabic: 'اللَّهُمَّ صَيِّبًا نَافِعًا ۝ إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ',
    pronunciationBn:
      'বৃষ্টিতে: আল্লাহুম্মা সাইয়্যিবান নাফিআ। বিপদে: ইন্না লিল্লাহি ওয়া ইন্না ইলাইহি রাজিউন।',
    meaningBn:
      'হে আল্লাহ! উপকারী বৃষ্টি বর্ষণ করুন। (বিপদে) নিশ্চয়ই আমরা আল্লাহর জন্য এবং তাঁরই দিকে আমাদের প্রত্যাবর্তন।',
    meaningEn:
      'O Allah, make it a beneficial rain. (In hardship) Truly to Allah we belong and to Him we return.',
    sourceBn: 'সহীহ বুখারী ১০৩২ · সূরা বাকারা ১৫৬',
    sourceEn: 'Sahih al-Bukhari 1032 · Surah Al-Baqarah 2:156',
    recommendedCount: 1,
  },

  // =========================================================================
  // QURANIC RABBANA DUAS
  // =========================================================================
  {
    id: 'rabbana-atina',
    category: 'rabbana',
    titleBn: 'দুনিয়া ও আখিরাতের কল্যাণের দোয়া',
    titleEn: 'Goodness in This World & the Hereafter',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    pronunciationBn: 'রাব্বানা আতিনা ফিদ্দুনিয়া হাসানাহ, ওয়া ফিল আখিরাতি হাসানাহ, ওয়া ক্বিনা আযাবান্নার।',
    meaningBn:
      'হে আমাদের প্রতিপালক! আমাদের দুনিয়াতে কল্যাণ দাও এবং আখিরাতেও কল্যাণ দাও এবং আমাদের জাহান্নামের শাস্তি থেকে রক্ষা করো।',
    meaningEn:
      'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    sourceBn: 'সূরা আল-বাকারা, আয়াত ২০১',
    sourceEn: 'Surah Al-Baqarah 2:201',
    recommendedCount: 1,
  },
  {
    id: 'rabbana-parents',
    category: 'rabbana',
    titleBn: 'পিতা-মাতার জন্য দোয়া',
    titleEn: 'Prayer for Parents',
    arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    pronunciationBn: 'রাব্বির হামহুমা কামা রাব্বাইয়ানী সাগীরা।',
    meaningBn:
      'হে আমার প্রতিপালক! আমার পিতা-মাতার প্রতি দয়া করো, যেমনভাবে তাঁরা শৈশবে আমাকে লালন-পালন করেছেন।',
    meaningEn:
      'My Lord, have mercy upon them both as they brought me up when I was small.',
    sourceBn: 'সূরা বনী ইসরাঈল (আল-ইসরা), আয়াত ২৪',
    sourceEn: 'Surah Al-Isra 17:24',
    recommendedCount: 1,
  },
  {
    id: 'rabbana-steadfast',
    category: 'rabbana',
    titleBn: 'হিদায়াতের ওপর অবিচল থাকার দোয়া',
    titleEn: 'Steadfastness Upon Guidance',
    arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ',
    pronunciationBn:
      'রাব্বানা লা তুযিগ কুলূবানা বা’দা ইয হাদাইতানা ওয়া হাব লানা মিল্লাদুনকা রাহমাহ, ইন্নাকা আনতাল ওয়াহহাব।',
    meaningBn:
      'হে আমাদের প্রতিপালক! তুমি আমাদের হিদায়াত দেওয়ার পর আমাদের অন্তরসমূহকে বক্র কোরো না এবং তোমার পক্ষ থেকে আমাদের রহমত দান করো। নিশ্চয়ই তুমি মহাদাতা।',
    meaningEn:
      'Our Lord, let not our hearts deviate after You have guided us, and grant us from Yourself mercy. Indeed, You are the Bestower.',
    sourceBn: 'সূরা আলে ইমরান, আয়াত ৮',
    sourceEn: 'Surah Aal-E-Imran 3:8',
    recommendedCount: 1,
  },
];

export function getDailyFeaturedDua(date: Date = new Date()): DuaEntry {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return VERIFIED_DUAS[dayOfYear % VERIFIED_DUAS.length];
}
