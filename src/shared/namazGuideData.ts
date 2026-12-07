export type NamazGuideTab =
  | 'purity'
  | 'rakats'
  | 'steps'
  | 'sahu'
  | 'special'
  | 'janazah';

export interface NamazStep {
  stepNumber: number;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  arabic?: string;
  pronunciationBn?: string;
  meaningBn?: string;
  meaningEn?: string;
}

export interface WaqtRakatRow {
  id: string;
  nameBn: string;
  nameEn: string;
  sunnatBeforeBn: string;
  fardBn: string;
  sunnatAfterBn: string;
  naflWitrBn: string;
  totalBn: string;
  timeRuleBn: string;
  timeRuleEn: string;
}

export interface SpecialPrayerGuide {
  id: string;
  titleBn: string;
  titleEn: string;
  rakatBn: string;
  rakatEn: string;
  timingBn: string;
  timingEn: string;
  methodBn: readonly string[];
  methodEn: readonly string[];
  arabicDua?: string;
  duaPronunciationBn?: string;
  duaMeaningBn?: string;
  duaMeaningEn?: string;
}

export const PURITY_GUIDES = {
  wuduFardBn: [
    'সমস্ত মুখমণ্ডল একবার ধোয়া (কপালের চুলের গোড়া থেকে থুতনির নিচ এবং এক কানের লতি থেকে অন্য কানের লতি পর্যন্ত)।',
    'উভয় হাত কনুইসহ একবার ধোয়া।',
    'মাথার এক-চতুর্থাংশ একবার মাসেহ করা।',
    'উভয় পা টাখনুসহ একবার ধোয়া।',
  ],
  wuduFardEn: [
    'Washing the entire face once (hairline to chin, ear to ear).',
    'Washing both arms including the elbows once.',
    'Wiping (Masah) at least one-quarter of the head once.',
    'Washing both feet including the ankles once.',
  ],
  wuduBreakersBn: [
    'পায়খানা বা প্রস্রাবের রাস্তা দিয়ে কোনো কিছু নির্গত হওয়া (বায়ু, মলমূত্র ইত্যাদি)।',
    'শরীরের যেকোনো স্থান থেকে রক্ত, পুঁজ বা পানি বের হয়ে গড়িয়ে পড়া।',
    'মুখ ভরে বমি হওয়া।',
    'চিত, কাত হয়ে বা কোনো কিছুতে হেলান দিয়ে ঘুমিয়ে পড়া।',
    'অজ্ঞান, মাতাল বা পাগল হয়ে যাওয়া এবং রুকু-সিজদাযুক্ত নামাজে উচ্চস্বরে হাসা।',
  ],
  wuduBreakersEn: [
    'Anything exiting the private passages (urine, stool, passing wind).',
    'Blood or pus flowing beyond the site of a wound.',
    'Mouthful vomiting.',
    'Deep sleep lying down or leaning completely on a support.',
    'Loss of consciousness, intoxication, or laughing aloud during Salah.',
  ],
  ghuslFardBn: [
    'গড়গড়াসহ ভালোভাবে কুলি করা (রোজা অবস্থায় গড়গড়া নয়)।',
    'নাকের নরম অংশ পর্যন্ত পানি পৌঁছানো।',
    'সমস্ত শরীর ভালোভাবে ধোয়া যেন একটি লোমের গোড়াও শুকনো না থাকে।',
  ],
  ghuslFardEn: [
    'Rinsing the mouth thoroughly (gargling when not fasting).',
    'Rinsing the nostrils up to the soft bone.',
    'Pouring water over the entire body so no single spot remains dry.',
  ],
  tayammumBn: [
    'পানি না পাওয়া গেলে বা পানি ব্যবহারে রোগ বৃদ্ধির আশঙ্কা হলে পবিত্র মাটি, বালি বা পাথর দিয়ে তায়াম্মুম করা বৈধ।',
    'তায়াম্মুমের ফরজ ৩টি: (১) নিয়ত করা, (২) পবিত্র মাটিতে উভয় হাত মেরে সমস্ত মুখমণ্ডল মাসেহ করা, (৩) দ্বিতীয়বার মাটিতে হাত মেরে উভয় হাত কনুইসহ মাসেহ করা।',
  ],
  tayammumEn: [
    'Permitted when water is unavailable or harmful for health, using pure earth, sand, or stone.',
    '3 obligatory acts: (1) Intention, (2) Striking pure earth once and wiping the whole face, (3) Striking again and wiping both arms up to and including the elbows.',
  ],
  wuduAfterDua: {
    arabic: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
    pronunciationBn:
      'আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহু। আল্লাহুম্মাজ আলনী মিনাত তাউওয়াবীনা ওয়াজ আলনী মিনাল মুতাতাহহিরীন।',
    meaningBn:
      'আমি সাক্ষ্য দিচ্ছি যে আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই, তিনি এক ও অদ্বিতীয় এবং মুহাম্মাদ (সা.) তাঁর বান্দা ও রাসূল। হে আল্লাহ! আমাকে তওবাকারী ও পবিত্রতা অর্জনকারীদের অন্তর্ভুক্ত করুন। (সহীহ মুসলিম ও তিরমিযী)',
    meaningEn:
      'I bear witness that none has the right to be worshipped except Allah alone, and Muhammad is His servant and messenger. O Allah, make me among those who repent and purify themselves. (Sahih Muslim & Tirmidhi)',
  },
};

export const FIVE_WAQT_RAKATS: readonly WaqtRakatRow[] = [
  {
    id: 'fajr',
    nameBn: 'ফজর',
    nameEn: 'Fajr',
    sunnatBeforeBn: '২ সুন্নতে মুয়াক্কাদা',
    fardBn: '২ ফরজ',
    sunnatAfterBn: '—',
    naflWitrBn: '—',
    totalBn: '৪ রাকাত',
    timeRuleBn: 'সুবহে সাদিক থেকে সূর্যোদয়ের আগ পর্যন্ত।',
    timeRuleEn: 'From true dawn (Subh Sadiq) until just before sunrise.',
  },
  {
    id: 'dhuhr',
    nameBn: 'যোহর',
    nameEn: 'Dhuhr',
    sunnatBeforeBn: '৪ সুন্নতে মুয়াক্কাদা',
    fardBn: '৪ ফরজ',
    sunnatAfterBn: '২ সুন্নতে মুয়াক্কাদা',
    naflWitrBn: '২ নফল (ঐচ্ছিক)',
    totalBn: '১০–১২ রাকাত',
    timeRuleBn: 'সূর্য ঠিক মাথার ওপর থেকে পশ্চিম দিকে ঢলে পড়ার পর থেকে আসরের আগ পর্যন্ত।',
    timeRuleEn: 'From just after solar zenith until Asr begins.',
  },
  {
    id: 'asr',
    nameBn: 'আসর',
    nameEn: 'Asr',
    sunnatBeforeBn: '৪ গায়রে মুয়াক্কাদা (ঐচ্ছিক)',
    fardBn: '৪ ফরজ',
    sunnatAfterBn: '—',
    naflWitrBn: '—',
    totalBn: '৪–৮ রাকাত',
    timeRuleBn: 'কোনো বস্তুর ছায়া দ্বিগুণ (হানাফী) বা একগুণ (শাফেয়ী) হওয়া থেকে সূর্যাস্তের আগ পর্যন্ত। সূর্য হলুদ হওয়ার আগেই পড়া উত্তম।',
    timeRuleEn: 'From afternoon shadow threshold until sunset (best prayed before sun turns pale).',
  },
  {
    id: 'maghrib',
    nameBn: 'মাগরিব',
    nameEn: 'Maghrib',
    sunnatBeforeBn: '—',
    fardBn: '৩ ফরজ',
    sunnatAfterBn: '২ সুন্নতে মুয়াক্কাদা',
    naflWitrBn: '২ নফল (ঐচ্ছিক)',
    totalBn: '৫–৭ রাকাত',
    timeRuleBn: 'সূর্য সম্পূর্ণ ডুবে যাওয়ার পর থেকে পশ্চিম আকাশের লালিমা/শুভ্রতা মিলিয়ে যাওয়ার আগ পর্যন্ত।',
    timeRuleEn: 'From complete sunset until twilight fades into Isha.',
  },
  {
    id: 'isha',
    nameBn: 'এশা ও বিতর',
    nameEn: 'Isha & Witr',
    sunnatBeforeBn: '৪ গায়রে মুয়াক্কাদা (ঐচ্ছিক)',
    fardBn: '৪ ফরজ',
    sunnatAfterBn: '২ সুন্নতে মুয়াক্কাদা',
    naflWitrBn: '৩ বিতর (ওয়াজিব) + ২ নফল',
    totalBn: '৯–১৫ রাকাত',
    timeRuleBn: 'মাগরিবের ওয়াক্ত শেষ হওয়ার পর থেকে সুবহে সাদিকের আগ পর্যন্ত। অর্ধরাতের আগে ফরজ পড়া উত্তম।',
    timeRuleEn: 'From nightfall until true dawn; best prayed before midnight.',
  },
  {
    id: 'jumuah',
    nameBn: 'জুমা (শুক্রবার)',
    nameEn: "Jumu'ah (Friday)",
    sunnatBeforeBn: '৪ কাবলাল জুমা (সুন্নত)',
    fardBn: '২ ফরজ (জামাতে)',
    sunnatAfterBn: '৪ + ২ বা’দাল জুমা',
    naflWitrBn: '২ নফল (ঐচ্ছিক)',
    totalBn: '১২–১৪ রাকাত',
    timeRuleBn: 'শুক্রবার যোহরের ওয়াক্তে খুতবার পর ইমামের পেছনে ২ রাকাত ফরজ আদায় করতে হয়।',
    timeRuleEn: 'Prayed in congregation during Dhuhr time on Fridays after the Khutbah.',
  },
];

export const FORBIDDEN_PRAYER_TIMES = [
  {
    titleBn: '১. সূর্যোদয়ের সময়',
    titleEn: '1. During Sunrise',
    detailBn: 'সূর্য উদিত হতে শুরু করা থেকে পুরোপুরি ওপরে ওঠা পর্যন্ত (প্রায় ১৫–২০ মিনিট)।',
    detailEn: 'From the start of sunrise until the sun rises fully (~15–20 minutes).',
  },
  {
    titleBn: '২. ঠিক দ্বিপ্রহর (যাওয়াল)',
    titleEn: '2. Solar Zenith (Midday)',
    detailBn: 'সূর্য ঠিক মাথার ওপর অবস্থান করার সময় (যোহর শুরুর পূর্বের প্রায় ৫–১০ মিনিট)।',
    detailEn: 'When the sun is directly overhead just before Dhuhr (~5–10 minutes).',
  },
  {
    titleBn: '৩. সূর্যাস্তের সময়',
    titleEn: '3. During Sunset',
    detailBn: 'সূর্য হলুদ/লাল হয়ে অস্ত যেতে শুরু করা থেকে সম্পূর্ণ ডুবে যাওয়া পর্যন্ত (তবে ঐ দিনের আসরের ফরজ বাকি থাকলে পড়া যাবে)।',
    detailEn: 'While the sun is actively setting (except that day’s delayed Asr Fard if missed).',
  },
] as const;

export const NAMAZ_STEPS: readonly NamazStep[] = [
  {
    stepNumber: 1,
    titleBn: 'কিবলামুখী হয়ে নিয়ত ও তাকবীরে তাহরীমা',
    titleEn: 'Face Qibla, Intention & Takbir-e-Tahrima',
    descBn:
      'অজু অবস্থায় পবিত্র স্থানে কিবলামুখী হয়ে দাঁড়ান। মনে মনে কোন ওয়াক্তের কত রাকাত নামাজ পড়ছেন তার নিয়ত করুন। এরপর দুই হাত কানের লতি (পুরুষ) বা কাঁধ (নারী) পর্যন্ত তুলে "আল্লাহু আকবার" বলে নাভির নিচে বা বুকের ওপর হাত বাঁধুন।',
    descEn:
      'Stand facing Qibla in purity, make sincere intention in the heart for the specific prayer, raise your hands saying "Allahu Akbar", and fold the right hand over the left.',
    arabic: 'اللَّهُ أَكْبَرُ',
    pronunciationBn: 'আল্লাহু আকবার',
    meaningBn: 'আল্লাহ সর্বশ্রেষ্ঠ।',
    meaningEn: 'Allah is the Greatest.',
  },
  {
    stepNumber: 2,
    titleBn: 'সানা (প্রথম রাকাতে পড়া সুন্নত)',
    titleEn: 'Thana (Opening Supplication)',
    descBn: 'তাকবীরে তাহরীমার পর প্রথম রাকাতে নীরবে সানা পড়ুন।',
    descEn: 'Recite the opening supplication quietly in the first rakat.',
    arabic: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ',
    pronunciationBn:
      'সুবহানাকা আল্লাহুম্মা ওয়া বিহামদিকা, ওয়া তাবারাকাসমুকা, ওয়া তাআলা জাদ্দুকা, ওয়া লা ইলাহা গাইরুকা।',
    meaningBn:
      'হে আল্লাহ! আপনি পবিত্র ও প্রশংসাময়, আপনার নাম বরকতময়, আপনার মর্যাদা সুউচ্চ এবং আপনি ছাড়া কোনো উপাস্য নেই।',
    meaningEn:
      'Glory and praise be to You, O Allah. Blessed is Your Name, exalted is Your Majesty, and none is worthy of worship besides You.',
  },
  {
    stepNumber: 3,
    titleBn: 'আউযুবিল্লাহ, বিসমিল্লাহ, সূরা ফাতিহা ও কিরাত',
    titleEn: 'Ta’awwudh, Basmalah, Surah Al-Fatiha & Quran Recitation',
    descBn:
      'আউযুবিল্লাহ ও বিসমিল্লাহ পড়ে সূরা আল-ফাতিহা পড়ুন, শেষে নীরবে "আমীন" বলুন। এরপর ফরজ নামাজের প্রথম ২ রাকাতে (এবং সুন্নত/নফলের সব রাকাতে) কোরআনের যেকোনো একটি সূরা বা অন্তত ৩টি ছোট আয়াত মিলান। (জামাতে ইমামের পেছনে মুক্তাদী চুপ থাকবেন বা ফাতিহা বিষয়ে নিজ মাযহাব অনুসরণ করবেন।)',
    descEn:
      'Recite A’udhu billah, Bismillah, Surah Al-Fatiha, say Ameen, and then recite another Surah or at least three short verses in the first two rakats of Fard (and all rakats of Sunnah/Nafl).',
    arabic: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ ۝ بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    pronunciationBn: 'আউযু বিল্লাহি মিনাশ শাইতানির রাজীম। বিসমিল্লাহির রাহমানির রাহীম।',
    meaningBn: 'বিতাড়িত শয়তান থেকে আল্লাহর আশ্রয় চাইছি। পরম করুণাময় অসীম দয়ালু আল্লাহর নামে শুরু করছি।',
    meaningEn: 'I seek refuge in Allah from Satan the accursed. In the name of Allah, the Most Merciful.',
  },
  {
    stepNumber: 4,
    titleBn: 'রুকু ও তাসবীহ',
    titleEn: 'Ruku (Bowing)',
    descBn:
      '"আল্লাহু আকবার" বলে রুকুতে যান। দুই হাত দিয়ে হাঁটু শক্ত করে ধরুন, পিঠ ও মাথা সমান্তরাল রাখুন এবং শান্তভাবে অন্তত ৩ বার রুকুর তাসবীহ পড়ুন।',
    descEn:
      'Say "Allahu Akbar", bow with back straight and hands firmly on knees, and calmly recite the Ruku tasbih at least 3 times.',
    arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
    pronunciationBn: 'সুবহানা রাব্বিয়াল আযীম (৩ বার)',
    meaningBn: 'আমার মহান প্রতিপালক অতি পবিত্র।',
    meaningEn: 'Glory be to my Lord, the Most Great (3 times).',
  },
  {
    stepNumber: 5,
    titleBn: 'কওমা (রুকু থেকে সোজা হয়ে দাঁড়ানো)',
    titleEn: 'Qawmah (Rising from Ruku)',
    descBn:
      'তাসমী বলে সম্পূর্ণ সোজা হয়ে দাঁড়ান এবং শান্তভাবে তাহমীদ পড়ুন। (ইমাম তাসমী বলবেন, মুক্তাদী তাহমীদ বলবেন, একাকী নামাজি উভয়টি পড়বেন।)',
    descEn:
      'Rise completely upright saying Tasmi’ and pause calmly reciting Tahmid.',
    arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا لَكَ الْحَمْدُ',
    pronunciationBn: 'সামিআল্লাহু লিমান হামিদাহ। রাব্বানা ওয়া লাকাল হামদ।',
    meaningBn: 'যে আল্লাহর প্রশংসা করে আল্লাহ তার কথা শোনেন। হে আমাদের প্রতিপালক! আপনারই জন্য সমস্ত প্রশংসা।',
    meaningEn: 'Allah hears the one who praises Him. Our Lord, to You belongs all praise.',
  },
  {
    stepNumber: 6,
    titleBn: 'সিজদা (প্রতি রাকাতে ২টি সিজদা)',
    titleEn: 'Sajdah (Prostration — Twice per Rakat)',
    descBn:
      '"আল্লাহু আকবার" বলে প্রথমে হাঁটু, তারপর হাত, তারপর নাক ও কপাল মাটিতে রেখে সিজদা করুন। ৭টি অঙ্গ (কপাল-নাক, দুই হাত, দুই হাঁটু, দুই পায়ের আঙুল) মাটিতে স্পর্শ করবে। অন্তত ৩ বার সিজদার তাসবীহ পড়ুন।',
    descEn:
      'Say "Allahu Akbar" and prostrate on seven bones (forehead/nose, palms, knees, toes), reciting the Sajdah tasbih at least 3 times.',
    arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
    pronunciationBn: 'সুবহানা রাব্বিয়াল আ’লা (৩ বার)',
    meaningBn: 'আমার সুউচ্চ প্রতিপালক অতি পবিত্র।',
    meaningEn: 'Glory be to my Lord, the Most High (3 times).',
  },
  {
    stepNumber: 7,
    titleBn: 'জলসা (দুই সিজদার মাঝে শান্তভাবে বসা)',
    titleEn: 'Jalsah (Sitting Calmly Between Two Sajdahs)',
    descBn:
      '"আল্লাহু আকবার" বলে প্রথম সিজদা থেকে উঠে শান্তভাবে বসুন, ক্ষমার দোয়া পড়ুন এবং এরপর "আল্লাহু আকবার" বলে দ্বিতীয় সিজদা আদায় করুন।',
    descEn:
      'Rise to a calm sitting posture between the two prostrations, recite the short prayer for forgiveness, then perform the second Sajdah.',
    arabic: 'رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاهْدِنِي وَارْزُقْنِي',
    pronunciationBn: 'রাব্বিগফিরলী ওয়ারহামনী ওয়াহদিনী ওয়ারযুকনী।',
    meaningBn: 'হে আমার রব! আমাকে ক্ষমা করুন, রহম করুন, হিদায়াত দিন ও রিযিক দান করুন।',
    meaningEn: 'O my Lord, forgive me, have mercy on me, guide me, and grant me provision.',
  },
  {
    stepNumber: 8,
    titleBn: 'তাশাহহুদ / আত্তাহিয়্যাতু (২য় ও শেষ রাকাতে বৈঠক)',
    titleEn: 'Tashahhud (Sitting in 2nd & Final Rakat)',
    descBn:
      'দ্বিতীয় রাকাতের দুই সিজদার পর বসে আত্তাহিয়্যাতু পড়ুন। "আশহাদু আল্লা ইলাহা" বলার সময় ডান হাতের শাহাদাত আঙুল তুলে "ইল্লাল্লাহ" বলে নামিয়ে দিন। ৩ বা ৪ রাকাত নামাজ হলে প্রথম বৈঠকে শুধু আত্তাহিয়্যাতু পড়েই দাঁড়িয়ে যান।',
    descEn:
      'Sit after the 2nd rakat and recite Tashahhud. If praying 3 or 4 rakats, stand up right after Tashahhud; in the final sitting, continue to Durood & Dua.',
    arabic:
      'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    pronunciationBn:
      'আত্তাহিয়্যাতু লিল্লাহি ওয়াস সালাওয়াতু ওয়াত তাইয়্যিবাতু। আস-সালামু আলাইকা আইয়্যুহান নাবিয়্যু ওয়া রাহমাতুল্লাহি ওয়া বারাকাতুহু। আস-সালামু আলাইনা ওয়া আলা ইবাদিল্লাহিস সালিহীন। আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহু।',
    meaningBn:
      'সমস্ত মৌখিক, শারীরিক ও আর্থিক ইবাদত আল্লাহর জন্য। হে নবী! আপনার ওপর শান্তি, আল্লাহর রহমত ও বরকত বর্ষিত হোক। শান্তি বর্ষিত হোক আমাদের ও আল্লাহর নেক বান্দাদের ওপর। আমি সাক্ষ্য দিচ্ছি আল্লাহ ছাড়া কোনো উপাস্য নেই এবং মুহাম্মাদ (সা.) তাঁর বান্দা ও রাসূল।',
    meaningEn:
      'All compliments, prayers, and pure words are due to Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that none is worthy of worship except Allah, and Muhammad is His servant and messenger.',
  },
  {
    stepNumber: 9,
    titleBn: 'দরুদ শরীফ (দরূদে ইবরাহীম — শেষ বৈঠকে)',
    titleEn: 'Durood Ibrahim (Final Sitting)',
    descBn: 'শেষ বৈঠকে আত্তাহিয়্যাতুর পর দরূদে ইবরাহীম পড়ুন।',
    descEn: 'In the final sitting, recite Durood Ibrahim after Tashahhud.',
    arabic:
      'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ ۝ اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    pronunciationBn:
      'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদিউ ওয়া আলা আলি মুহাম্মাদ, কামা সাল্লাইতা আলা ইবরাহীমা ওয়া আলা আলি ইবরাহীমা ইন্নাকা হামীদুম মাজীদ। আল্লাহুম্মা বারিক আলা মুহাম্মাদিউ ওয়া আলা আলি মুহাম্মাদ, কামা বারাকতা আলা ইবরাহীমা ওয়া আলা আলি ইবরাহীমা ইন্নাকা হামীদুম মাজীদ।',
    meaningBn:
      'হে আল্লাহ! মুহাম্মাদ (সা.) ও তাঁর পরিবারবর্গের ওপর রহমত ও বরকত বর্ষণ করুন, যেভাবে আপনি ইবরাহীম (আ.) ও তাঁর পরিবারবর্গের ওপর বর্ষণ করেছেন। নিশ্চয়ই আপনি প্রশংসিত ও সম্মানিত।',
    meaningEn:
      'O Allah, send peace and blessings upon Muhammad and the family of Muhammad, as You sent peace and blessings upon Ibrahim and the family of Ibrahim. Truly, You are Praiseworthy and Glorious.',
  },
  {
    stepNumber: 10,
    titleBn: 'দোয়ায়ে মাসূরা ও সালাম ফিরানো',
    titleEn: 'Dua Masura & Ending Salam',
    descBn:
      'দরূদের পর দোয়ায়ে মাসূরা পড়ুন। এরপর প্রথমে ডান কাঁধের দিকে এবং পরে বাম কাঁধের দিকে মুখ ঘুরিয়ে "আস-সালামু আলাইকুম ওয়া রাহমাতুল্লাহ" বলে নামাজ শেষ করুন।',
    descEn:
      'Recite Dua Masura, then turn your head to the right and to the left saying "As-salamu alaykum wa rahmatullah" to conclude Salah.',
    arabic:
      'اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ ۝ السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
    pronunciationBn:
      'আল্লাহুম্মা ইন্নী যালামতু নাফসী যুলমান কাসীরা, ওয়া লা ইয়াগফিরুয যুনূবা ইল্লা আনতা, ফাগফিরলী মাগফিরাতাম মিন ইনদিকা ওয়ারহামনী ইন্নাকা আনতাল গাফূরুর রাহীম। (সালাম) আস-সালামু আলাইকুম ওয়া রাহমাতুল্লাহ।',
    meaningBn:
      'হে আল্লাহ! আমি নিজের ওপর অনেক জুলুম করেছি, আপনি ছাড়া গুনাহ ক্ষমা করার কেউ নেই। আপনার পক্ষ থেকে আমাকে ক্ষমা করুন ও দয়া করুন। নিশ্চয়ই আপনি পরম ক্ষমাশীল ও দয়ালু। — আপনার ওপর শান্তি ও আল্লাহর রহমত বর্ষিত হোক।',
    meaningEn:
      'O Allah, I have greatly wronged myself and none forgives sins except You; grant me forgiveness from Yourself and have mercy on me. — Peace and mercy of Allah be upon you.',
  },
];

export const SAHU_SIJDA_GUIDE = {
  introBn:
    'নামাজের ভেতর অনিচ্ছাকৃতভাবে কোনো ওয়াজিব বাদ পড়লে, আগে-পরে হয়ে গেলে কিংবা রাকাত সংখ্যায় সন্দেহ হলে নামাজ শুদ্ধ করার জন্য ইসলামের সহজ বিধান হলো "সাহু সিজদা" (ভুলের সিজদা)।',
  introEn:
    'If a Wajib (necessary) act is unintentionally missed, delayed, or repeated in Salah, Islam provides Sajdah as-Sahw (Prostration of Forgetfulness) to mend the prayer without restarting it.',
  whenWajibBn: [
    'ফরজ নামাজের প্রথম ২ রাকাতে সূরা ফাতিহা পড়তে ভুলে যাওয়া বা সূরা মিলাতে ভুলে যাওয়া।',
    '৩ বা ৪ রাকাত নামাজের ২য় রাকাত শেষে প্রথম বৈঠকে (আত্তাহিয়্যাতু) না বসেই ভুলে দাঁড়িয়ে যাওয়া।',
    'প্রথম বৈঠকে আত্তাহিয়্যাতুর পর ভুলে দরুদ শরীফের উল্লেখযোগ্য অংশ ("আল্লাহুম্মা সাল্লি আলা মুহাম্মাদ") পড়ে ফেলা।',
    'বিতর নামাজের ৩য় রাকাতে দোয়ায়ে কুনূত পড়তে ভুলে যাওয়া।',
    'ভুলে রুকু বা সিজদা অতিরিক্ত করা, অথবা সিরিয়াল (তারতীব) ভঙ্গ করা (যেমন সূরা ফাতিহার আগে অন্য সূরা পড়ে ফেলা)।',
    'রাকাত সংখ্যায় সন্দেহ হলে (৩ না ৪ রাকাত?)—প্রবল ধারণা অনুযায়ী চলবেন, আর সমান সন্দেহ হলে কম সংখ্যা (৩) ধরে বাকি রাকাত পড়বেন, প্রতি রাকাতে বসবেন এবং শেষে সাহু সিজদা দেবেন।',
  ],
  whenWajibEn: [
    'Unintentionally skipping Surah Al-Fatiha or the additional Surah in the first two rakats of Fard.',
    'Forgetting the first sitting (Qadah Ula) in a 3 or 4 rakat prayer and standing fully upright.',
    'Reciting Durood accidentally during the first sitting.',
    'Forgetting Dua Qunoot in the 3rd rakat of Witr prayer.',
    'Accidentally adding an extra Ruku/Sajdah or altering the order of recitation.',
    'Genuine doubt about rakat count (e.g., 3 vs 4): act on strong certainty, or take the lesser count, sit appropriately, and perform Sajdah as-Sahw.',
  ],
  howToPerformStepsBn: [
    'শেষ বৈঠকে যথারীতি শুধুমাত্র "আত্তাহিয়্যাতু" (তাশাহহুদ) পড়ুন।',
    'আত্তাহিয়্যাতু শেষ করে শুধুমাত্র ডান দিকে একবার সালাম ফিরান ("আস-সালামু আলাইকুম ওয়া রাহমাতুল্লাহ")।',
    'সালামের পরপরই "আল্লাহু আকবার" বলে পরপর ২টি সিজদা আদায় করুন (সাধারণ সিজদার মতোই)।',
    'দ্বিতীয় সিজদা থেকে উঠে আবার বসুন এবং নতুন করে আত্তাহিয়্যাতু, দরুদ শরীফ ও দোয়ায়ে মাসূরা পড়ুন।',
    'সবশেষে ডান ও বাম উভয় দিকে সালাম ফিরিয়ে নামাজ সমাপ্ত করুন।',
  ],
  howToPerformStepsEn: [
    'In the final sitting, recite Tashahhud (At-Tahiyyat).',
    'Turn your head to the right only and say one Salam (Hanafi method; in Shafi’i/Hanbali, perform the two Sajdahs right before Salam).',
    'Immediately say "Allahu Akbar" and perform two normal prostrations (Sajdah).',
    'Sit back up and recite Tashahhud, Durood Ibrahim, and Dua Masura.',
    'Conclude with Salam to both right and left sides.',
  ],
  whatInvalidatesBn: [
    'নামাজের কোনো ফরজ (যেমন কিয়াম, কিরাত, রুকু, সিজদা বা শেষ বৈঠক) বাদ পড়লে সাহু সিজদায় তা পূরণ হয় না—নামাজ পুনরায় পড়তে হবে।',
    'ইচ্ছাকৃতভাবে কথা বলা, খাওয়া-পান করা, অজু ভেঙে যাওয়া, কিবলা থেকে বুক ঘুরে যাওয়া বা শব্দ করে হাসা।',
    'ইমামের পেছনে মুক্তাদী নিজে ভুল করলে মুক্তাদীর ওপর সাহু সিজদা ওয়াজিব নয়; তবে ইমাম ভুল করে সাহু সিজদা দিলে মুক্তাদীকেও অনুসরণ করতে হবে।',
  ],
  whatInvalidatesEn: [
    'Missing a Fard pillar (like Ruku, Sajdah, or final sitting) cannot be fixed by Sahu Sijda—the prayer must be repeated.',
    'Speaking intentionally, eating/drinking, breaking Wudu, turning the chest away from Qibla, or laughing aloud.',
    'A follower (Muqtadi) praying behind an Imam does not do Sahu Sijda for their own minor mistake, but must follow the Imam if the Imam performs it.',
  ],
  masbuqRuleBn:
    'জামাতে দেরিতে যোগ দিলে (মাসবুক): ইমামের সাথে যে রাকাতের রুকু পাবেন, সেই রাকাত আপনি পেয়েছেন বলে গণ্য হবে। ইমাম দুই দিকে সালাম ফিরালে আপনি সালাম না ফিরিয়ে দাঁড়িয়ে যাবেন এবং নিজের ছুটে যাওয়া রাকাতগুলো (প্রথমে ফাতিহা+সূরা, পরে কেবল ফাতিহা—রাকাত সংখ্যা অনুযায়ী) পূর্ণ করে শেষ বৈঠক ও সালামের মাধ্যমে নামাজ শেষ করবেন।',
  masbuqRuleEn:
    'Joining Congregation Late (Masbuq): Any rakat in which you join the Imam in Ruku counts as caught. When the Imam completes both Salams, stand up without saying Salam and finish your missed rakats.',
};

export const SPECIAL_PRAYERS: readonly SpecialPrayerGuide[] = [
  {
    id: 'witr-qunoot',
    titleBn: 'বিতর নামাজ ও দোয়ায়ে কুনূত',
    titleEn: 'Witr Prayer & Dua Qunoot',
    rakatBn: '৩ রাকাত ওয়াজিব (এশার পর)',
    rakatEn: '3 Rakats Wajib (after Isha)',
    timingBn: 'এশার ফরজ ও ২ রাকাত সুন্নতের পর থেকে সুবহে সাদিকের আগ পর্যন্ত।',
    timingEn: 'After Isha Fard & Sunnah until true dawn.',
    methodBn: [
      'প্রথম ২ রাকাত সাধারণ নামাজের মতো পড়ে বসে শুধু আত্তাহিয়্যাতু পড়ে ৩য় রাকাতে দাঁড়ান।',
      '৩য় রাকাতে সূরা ফাতিহা ও অন্য একটি সূরা মিলানোর পর কান পর্যন্ত হাত তুলে "আল্লাহু আকবার" বলে পুনরায় হাত বাঁধুন।',
      'এরপর নীরবে দোয়ায়ে কুনূত পড়ুন, তারপর রুকু, সিজদা ও শেষ বৈঠক করে সালাম ফিরান।',
      'দোয়ায়ে কুনূত মুখস্থ না থাকলে "রাব্বানা আতিনা ফিদ্দুনিয়া..." বা ৩ বার "আল্লাহুম্মাগফিরলী" পড়া যাবে।',
    ],
    methodEn: [
      'Pray the first 2 rakats normally, sit for Tashahhud, and stand for the 3rd rakat.',
      'After Surah Al-Fatiha and a Surah in the 3rd rakat, raise hands saying "Allahu Akbar" and fold them again.',
      'Recite Dua Qunoot quietly, then complete Ruku, Sajdah, and final Salam.',
    ],
    arabicDua:
      'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ، وَنَشْكُرُكَ وَلَا نَكْفُرُكَ، وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ، اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَإِلَيْكَ نَسْعَى وَنَحْفِدُ وَنَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',
    duaPronunciationBn:
      'আল্লাহুম্মা ইন্না নাস্তাঈনুকা ওয়া নাস্তাগফিরুকা ওয়া নু’মিনু বিকা ওয়া নাতাওয়াক্কালু আলাইকা ওয়া নুছনী আলাইকাল খাইর, ওয়া নাশকুরুকা ওয়া লা নাকফুরুকা ওয়া নাখলাউ ওয়া নাতরুকু মাই ইয়াফজুরুকা। আল্লাহুম্মা ইয়্যাকা না’বুদু ওয়া লাকা নুসাল্লী ওয়া নাসজুদু ওয়া ইলাইকা নাসআ ওয়া নাহফিদু ওয়া নারজু রাহমাতাকা ওয়া নাখশা আযাবাকা ইন্না আযাবাকা বিল কুফফারি মুলহিক।',
    duaMeaningBn:
      'হে আল্লাহ! আমরা আপনার সাহায্য ও ক্ষমা চাই, আপনার ওপর ঈমান ও ভরসা রাখি, আপনার প্রশংসা ও কৃতজ্ঞতা আদায় করি। হে আল্লাহ! আমরা কেবল আপনারই ইবাদত করি, আপনার জন্যই নামাজ ও সিজদা করি, আপনার রহমতের আশা করি এবং আপনার শাস্তিকে ভয় করি।',
    duaMeaningEn:
      'O Allah, we seek Your help and forgiveness, believe in You, rely on You, and praise You. You alone we worship, to You we pray and prostrate, hoping for Your mercy and fearing Your punishment.',
  },
  {
    id: 'tahajjud',
    titleBn: 'তাহাজ্জুদ নামাজ',
    titleEn: 'Tahajjud (Night Vigil Prayer)',
    rakatBn: '২ থেকে ৮ বা ১২ রাকাত নফল (২ রাকাত করে)',
    rakatEn: '2 to 8+ Rakats Nafl (in sets of 2)',
    timingBn: 'এশার পর কিছুক্ষণ ঘুমিয়ে রাতের শেষ তৃতীয়াংশে সুবহে সাদিকের আগ পর্যন্ত পড়া উত্তম।',
    timingEn: 'Best prayed in the final third of the night before Fajr.',
    methodBn: [
      '২ রাকাত করে নিয়ত করে ধীরস্থিরভাবে দীর্ঘ কিরাত ও লম্বা রুকু-সিজদাসহ আদায় করুন।',
      'রাতের শেষ প্রহরে আল্লাহ বান্দার দোয়া ও ইস্তিগফার বিশেষভাবে কবুল করেন (সহীহ বুখারী ১১৪৫)।',
    ],
    methodEn: [
      'Pray in sets of 2 rakats calmly with lengthened recitation, Ruku, and Sajdah.',
      'The final third of the night is a blessed time when supplications and repentance are answered (Sahih al-Bukhari 1145).',
    ],
  },
  {
    id: 'ishraq-duha',
    titleBn: 'ইশরাক, চাশত (দুহা) ও আওয়াবীন',
    titleEn: 'Ishraq, Duha (Chasht) & Awwabin',
    rakatBn: 'ইশরাক ২–৪ · দুহা ২–৮ · আওয়াবীন ৬ রাকাত',
    rakatEn: 'Ishraq 2–4 · Duha 2–8 · Awwabin 6 Rakats',
    timingBn: 'ইশরাক: সূর্যোদয়ের ১৫–২০ মিনিট পর। দুহা: সকাল ৯টা–১১টার দিকে। আওয়াবীন: মাগরিবের সুন্নতের পর।',
    timingEn: 'Ishraq: 15–20 min after sunrise. Duha: mid-morning. Awwabin: after Maghrib Sunnah.',
    methodBn: [
      'ইশরাক: ফজরের পর জিকির-তিলাওয়াতে বসে থেকে সূর্য ওঠার ১৫–২০ মিনিট পর ২ রাকাত পড়লে পূর্ণ হজ ও ওমরাহর সওয়াবের সুসংবাদ রয়েছে (তিরমিযী)।',
      'দুহা (চাশত): শরীরের প্রতিটি জোড়ার সদকা আদায় হয় (সহীহ মুসলিম ৭২০)।',
      'আওয়াবীন: মাগরিবের পর ২ রাকাত করে ৬ রাকাত নফল।',
    ],
    methodEn: [
      'Ishraq: Praying 2 rakats 15–20 minutes after sunrise brings immense reward.',
      'Duha: Serves as charity on behalf of every joint in the body (Sahih Muslim 720).',
      'Awwabin: 6 optional rakats in sets of 2 after Maghrib.',
    ],
  },
  {
    id: 'eid',
    titleBn: 'ঈদুল ফিতর ও ঈদুল আযহার নামাজ',
    titleEn: 'Eid al-Fitr & Eid al-Adha Prayer',
    rakatBn: '২ রাকাত ওয়াজিব (অতিরিক্ত ৬ তাকবীরসহ)',
    rakatEn: '2 Rakats Wajib (with 6 Extra Takbirs)',
    timingBn: 'ঈদের দিন সূর্যোদয়ের প্রায় ২০ মিনিট পর থেকে যাওয়ালের আগ পর্যন্ত জামাতে।',
    timingEn: 'In congregation from ~20 minutes after sunrise until just before midday.',
    methodBn: [
      'প্রথম রাকাত: তাকবীরে তাহরীমা ও সানা পড়ার পর ইমামের সাথে অতিরিক্ত ৩টি তাকবীর দিন (১ম ও ২য় তাকবীরে হাত ছেড়ে দিন, ৩য় তাকবীরে হাত বাঁধুন)। এরপর ফাতিহা, সূরা, রুকু ও সিজদা করুন।',
      'দ্বিতীয় রাকাত: ফাতিহা ও সূরা পাঠের পর রুকুতে যাওয়ার আগে অতিরিক্ত ৩টি তাকবীর দিন (প্রতিটিতে হাত তুলে ছেড়ে দিন) এবং ৪র্থ তাকবীরে রুকুতে যান।',
      'নামাজ শেষে বসে ২টি খুতবা শোনা সুন্নত।',
    ],
    methodEn: [
      '1st Rakat: After opening Takbir and Thana, say 3 extra Takbirs raising hands (release after 1st & 2nd, fold after 3rd), then recite Fatiha & Surah.',
      '2nd Rakat: After Fatiha & Surah, say 3 extra Takbirs before Ruku, then bow on the 4th Takbir.',
      'Listen calmly to the two Eid Khutbahs after the prayer.',
    ],
  },
  {
    id: 'tarawih',
    titleBn: 'তারাবীহ নামাজ (রমজান)',
    titleEn: 'Tarawih Prayer (Ramadan)',
    rakatBn: '২০ রাকাত (বা ৮ রাকাত) সুন্নতে মুয়াক্কাদা (২ রাকাত করে)',
    rakatEn: '20 (or 8) Rakats Sunnah in sets of 2',
    timingBn: 'রমজান মাসে এশার ফরজ ও ২ রাকাত সুন্নতের পর বিতরের আগে।',
    timingEn: 'During Ramadan after Isha Fard & Sunnah, before Witr.',
    methodBn: [
      'প্রতি ২ রাকাত পর সালাম ফিরাতে হয় এবং প্রতি ৪ রাকাত পর সামান্য বিশ্রাম ও তাসবীহ-ইস্তিগফার পড়া মুস্তাহাব।',
      'জামাতে খতম তারাবীহ পড়া বা ঘরে সূরা তারাবীহ পড়া—উভয়ই বিশুদ্ধ।',
    ],
    methodEn: [
      'Prayed in sets of 2 rakats with a brief rest and Dhikr after every 4 rakats.',
      'Can be prayed in congregation at the mosque or individually at home.',
    ],
  },
  {
    id: 'istikhara',
    titleBn: 'সালাতুল ইস্তিখারা (কল্যাণ প্রার্থনার নামাজ)',
    titleEn: 'Salat al-Istikhara (Guidance Prayer)',
    rakatBn: '২ রাকাত নফল + ইস্তিখারার দোয়া',
    rakatEn: '2 Rakats Nafl + Istikhara Dua',
    timingBn: 'যেকোনো বৈধ গুরুত্বপূর্ণ সিদ্ধান্তের আগে নিষিদ্ধ সময় ছাড়া যেকোনো সময়।',
    timingEn: 'Any non-forbidden time before an important permissible decision.',
    methodBn: [
      '২ রাকাত নফল নামাজ আদায় করে সালাম ফিরান।',
      'এরপর আল্লাহর প্রশংসা ও দরুদ পড়ে নিচের মাসনুন দোয়াটি পড়ুন এবং নিজের প্রয়োজনের কথা মনে মনে ভাবুন।',
      'স্বপ্ন দেখা জরুরি নয়; বরং যেদিকে মন শান্ত ও ঝুঁকে যায় এবং পরিস্থিতি সহজ হয়, তা-ই কল্যাণকর।',
    ],
    methodEn: [
      'Pray 2 optional rakats and conclude with Salam.',
      'Praise Allah, send blessings on the Prophet (PBUH), and recite the Istikhara supplication while thinking of your matter.',
    ],
    arabicDua:
      'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ',
    duaPronunciationBn:
      'আল্লাহুম্মা ইন্নী আসতাখীরুকা বিইলমিকা ওয়া আসতাকদিরুকা বিকুদরাতিকা ওয়া আসআলুকা মিন ফাদলিকাল আযীম... (সহীহ বুখারী ১১৬২)',
    duaMeaningBn:
      'হে আল্লাহ! আমি আপনার জ্ঞানের মাধ্যমে কল্যাণ প্রার্থনা করছি এবং আপনার শক্তির মাধ্যমে সামর্থ্য চাইছি। এই বিষয়টি আমার দ্বীন, জীবন ও পরকালের জন্য কল্যাণকর হলে তা আমার জন্য সহজ ও বরকতময় করে দিন; আর অকল্যাণকর হলে আমাকে তা থেকে ফিরিয়ে রাখুন এবং যেখানে কল্যাণ রয়েছে তা আমার জন্য নির্ধারণ করে দিন।',
    duaMeaningEn:
      'O Allah, I seek Your guidance by Your knowledge and ability by Your power. If You know this matter is good for my faith, livelihood, and outcome, decree and bless it for me; if it is harmful, turn it away from me and decree good wherever it may be.',
  },
  {
    id: 'qasr-qaza',
    titleBn: 'মুসাফিরের কসর নামাজ ও কাজা নামাজের নিয়ম',
    titleEn: 'Traveler Prayer (Qasr) & Missed Prayer (Qaza)',
    rakatBn: 'কসর: ৪ রাকাত ফরজ = ২ রাকাত · কাজা: শুধু ফরজ ও বিতর',
    rakatEn: 'Qasr: 4-rakat Fard shortened to 2 · Qaza: Fard & Witr only',
    timingBn: 'কমপক্ষে ৪৮ মাইল (প্রায় ৭৮ কি.মি.) দূরত্বের সফরে ১৫ দিনের কম অবস্থানের নিয়ত করলে কসর প্রযোজ্য।',
    timingEn: 'Applies when traveling ≥ ~78 km (48 miles) with intent to stay less than 15 days.',
    methodBn: [
      'কসর: সফরে যোহর, আসর ও এশার ৪ রাকাত ফরজ কমিয়ে ২ রাকাত পড়বেন। ফজর (২), মাগরিব (৩) ও বিতর (৩) পূর্ণই পড়বেন। তবে মুকীম ইমামের পেছনে পড়লে ৪ রাকাতই পড়তে হবে।',
      'কাজা নামাজ: কোনো ফরজ বা বিতর ছুটে গেলে নিষিদ্ধ ৩ সময় ব্যতীত যেকোনো সময় তা কাজা আদায় করা ফরজ। কাজা কেবল ফরজ ও বিতরের হয় (সুন্নতের নয়; তবে ফজর ঐ দিন সূর্য ওঠার পর থেকে যাওয়ালের আগে কাজা করলে সুন্নতসহ পড়া যায়)।',
    ],
    methodEn: [
      'Qasr: Shorten 4-rakat Fard prayers (Dhuhr, Asr, Isha) to 2 rakats. Fajr (2), Maghrib (3), and Witr (3) remain unchanged.',
      'Qaza: Make up missed Fard & Witr prayers anytime outside the 3 forbidden times. Use NOOR’s Amal -> Lifetime Qaza tab to track repayment.',
    ],
  },
];

export const JANAZAH_GUIDE = {
  introBn:
    'জানাজার নামাজ ফরজে কিফায়া। এতে কোনো রুকু বা সিজদা নেই—দাঁড়িয়ে ৪টি তাকবীরের মাধ্যমে আদায় করতে হয়।',
  introEn:
    'Funeral Prayer (Salat al-Janazah) is a communal obligation (Fard Kifayah) prayed standing with 4 Takbirs and no Ruku or Sajdah.',
  stepsBn: [
    '১ম তাকবীর: নিয়ত করে "আল্লাহু আকবার" বলে হাত বাঁধুন এবং সানা পড়ুন ("সুবহানাকা আল্লাহুম্মা..." — সাথে "ওয়া জাল্লা সানাউকা" যুক্ত করা উত্তম)।',
    '২য় তাকবীর: হাত না তুলেই "আল্লাহু আকবার" বলুন এবং সম্পূর্ণ দরূদে ইবরাহীম পড়ুন।',
    '৩য় তাকবীর: "আল্লাহু আকবার" বলে মৃত ব্যক্তির জন্য জানাজার দোয়া পড়ুন (নিচে দেওয়া হলো)।',
    '৪র্থ তাকবীর: "আল্লাহু আকবার" বলে হাত ছেড়ে দিয়ে ডান ও বাম দিকে সালাম ফিরিয়ে নামাজ শেষ করুন।',
  ],
  stepsEn: [
    '1st Takbir: Make intention, raise hands saying "Allahu Akbar", fold hands, and recite Thana (and Surah Al-Fatiha in Shafi’i/Hanbali).',
    '2nd Takbir: Say "Allahu Akbar" and recite Durood Ibrahim.',
    '3rd Takbir: Say "Allahu Akbar" and recite the supplication for the deceased below.',
    '4th Takbir: Say "Allahu Akbar", pause briefly, and conclude with Salam to right and left.',
  ],
  adultDua: {
    arabic:
      'اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا وَشَاهِدِنَا وَغَائِبِنَا وَصَغِيرِنَا وَكَبِيرِنَا وَذَكَرِنَا وَأُنْثَانَا، اللَّهُمَّ مَنْ أَحْيَيْتَهُ مِنَّا فَأَحْيِهِ عَلَى الْإِسْلَامِ وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْإِيمَانِ',
    pronunciationBn:
      'আল্লাহুম্মাগফির লিহাইয়্যিনা ওয়া মাইয়্যিতিনা ওয়া শাহিদিনা ওয়া গায়িবিনা ওয়া সাগীরিনা ওয়া কাবীরিনা ওয়া যাকারিনা ওয়া উনসানা। আল্লাহুম্মা মান আহইয়াইতাহু মিন্না ফাআহয়িহী আলাল ইসলাম, ওয়া মান তাওয়াফফাইতাহু মিন্না ফাতাওয়াফফাহু আলাল ঈমান।',
    meaningBn:
      'হে আল্লাহ! আমাদের জীবিত ও মৃত, উপস্থিত ও অনুপস্থিত, ছোট ও বড়, পুরুষ ও নারী সকলকে ক্ষমা করুন। হে আল্লাহ! আমাদের মধ্যে যাকে জীবিত রাখবেন তাকে ইসলামের ওপর জীবিত রাখুন, আর যাকে মৃত্যু দেবেন তাকে ঈমানের ওপর মৃত্যু দান করুন। (আবু দাউদ, তিরমিযী, ইবনে মাজাহ)',
    meaningEn:
      'O Allah, forgive our living and our dead, those present and absent, our young and old, our males and females. O Allah, whomever among us You keep alive, keep them alive upon Islam, and whomever You take in death, take them upon faith.',
  },
  childDua: {
    arabic: 'اللَّهُمَّ اجْعَلْهُ لَنَا فَرَطًا وَاجْعَلْهُ لَنَا أَجْرًا وَذُخْرًا وَاجْعَلْهُ لَنَا شَافِعًا وَمُشَفَّعًا',
    pronunciationBn:
      'আল্লাহুম্মাজ আলহু লানা ফারাতাও ওয়াজ আলহু লানা আজরাও ওয়া যুখরাও ওয়াজ আলহু লানা শাফিআও ওয়া মুশাফফাআ (মেয়ে শিশুর ক্ষেত্রে "আলহা")।',
    meaningBn:
      'হে আল্লাহ! এই শিশুকে আমাদের জন্য অগ্রগামী, প্রতিদান ও সঞ্চয় বানিয়ে দিন এবং আমাদের জন্য সুপারিশকারী ও কবুলকৃত সুপারিশকারী বানান।',
    meaningEn:
      'O Allah, make this child a forerunner, a reward and treasure for us, and an intercessor whose intercession is accepted.',
  },
};
