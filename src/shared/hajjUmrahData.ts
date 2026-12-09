// ============================================================================
// NOOR — Complete Hajj, Umrah, Five Miqats, Sacred Ziyarah & Budget Data
// Airport-to-Haram step-by-step route guidance, Ihram rules, Madinah Rawdah,
// historical Islamic sites in Saudi Arabia, and separate Hajj/Umrah budgets.
// ============================================================================

export interface MiqatLocation {
  id: string;
  nameBn: string;
  nameEn: string;
  arabicName: string;
  forTravelersBn: string;
  forTravelersEn: string;
  distanceFromMakkahKm: number;
  lat: number;
  lng: number;
  noteBn: string;
  noteEn: string;
}

export interface JourneyStep {
  id: string;
  stepNumber: number;
  dayLabelBn: string;
  dayLabelEn: string;
  fromBn: string;
  fromEn: string;
  toBn: string;
  toEn: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  actionsBn: string[];
  actionsEn: string[];
  duaArabic?: string;
  duaBn?: string;
  duaEn?: string;
  lat?: number;
  lng?: number;
}

export interface ZiyarahSite {
  id: string;
  city: 'makkah' | 'madinah' | 'saudi_history';
  nameBn: string;
  nameEn: string;
  arabicName: string;
  lat: number;
  lng: number;
  virtueBn: string;
  virtueEn: string;
  whatToDoBn: string;
  whatToDoEn: string;
  historyBn: string;
  historyEn: string;
}

export interface BudgetLineItem {
  id: string;
  labelBn: string;
  labelEn: string;
  defaultAmountBdt: number;
}

export const TALBIYAH_ARABIC =
  'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ';

export const TALBIYAH_BN =
  'লাব্বাইক আল্লাহুম্মা লাব্বাইক, লাব্বাইকা লা শারীকা লাকা লাব্বাইক, ইন্নাল হামদা ওয়ান-নি‘মাতা লাকা ওয়াল মুলক, লা শারীকা লাক। — হে আল্লাহ! আমি হাজির, আপনার কোনো শরীক নেই। নিশ্চয়ই সমস্ত প্রশংসা, নেয়ামত ও রাজত্ব আপনারই।';

export const TALBIYAH_EN =
  'Here I am, O Allah, here I am. Here I am, You have no partner, here I am. Verily all praise, grace, and sovereignty belong to You. You have no partner.';

export const FIVE_MIQATS: ReadonlyArray<MiqatLocation> = [
  {
    id: 'yalamlam',
    nameBn: 'ইয়ালামলাম (আস-সাদিয়্যাহ)',
    nameEn: 'Yalamlam (As-Sa‘diyyah)',
    arabicName: 'يلملم',
    forTravelersBn: 'বাংলাদেশ, ভারত, পাকিস্তান, দক্ষিণ এশিয়া ও ইয়েমেন থেকে আগতদের মীকাত',
    forTravelersEn: 'For pilgrims arriving from Bangladesh, South Asia & Yemen',
    distanceFromMakkahKm: 120,
    lat: 20.5177,
    lng: 39.8732,
    noteBn: 'ঢাকা বা চট্টগ্রাম থেকে জেদ্দাগামী ফ্লাইটে ইয়ালামলাম অতিক্রমের ৩০ মিনিট আগে বিমানে বা এয়ারপোর্ট থেকেই ইহরামের নিয়ত করে নিতে হয়।',
    noteEn: 'Put on Ihram garments before boarding or make Niyyah on the flight ~30 minutes prior to crossing Yalamlam.',
  },
  {
    id: 'dhul-hulayfah',
    nameBn: 'জুল হুলাইফা (আবিয়ার আলী)',
    nameEn: 'Dhul Hulayfah (Abyar Ali)',
    arabicName: 'ذو الحليفة (أبيار علي)',
    forTravelersBn: 'মদিনা মুনাওয়ারা থেকে মক্কাগামী হাজী ও ওমরাহকারীদের মীকাত',
    forTravelersEn: 'For pilgrims traveling from Madinah to Makkah',
    distanceFromMakkahKm: 410,
    lat: 24.4136,
    lng: 39.5428,
    noteBn: 'মসজিদে নববী থেকে মাত্র ১১ কিমি দূরে। হারামাইন হাই-স্পিড ট্রেনে যাওয়ার আগে হোটেল থেকে ইহরাম বেঁধে ট্রেন স্টেশন বা মসজিদে শাজারাহ থেকে নিয়ত করা উত্তম।',
    noteEn: 'Located ~11 km from Masjid an-Nabawi. Wear Ihram at your hotel or pray 2 rak‘ats at Masjid Dhul Hulayfah.',
  },
  {
    id: 'al-juhfah',
    nameBn: 'আল-জুহফাহ (রাবিগ)',
    nameEn: 'Al-Juhfah (Rabigh)',
    arabicName: 'الجحفة (رابغ)',
    forTravelersBn: 'মিশর, শাম (সিরিয়া/জর্ডান), তুরস্ক, ইউরোপ ও উত্তর আফ্রিকা থেকে আগতদের মীকাত',
    forTravelersEn: 'For pilgrims arriving from Egypt, Levant, Europe & North Africa',
    distanceFromMakkahKm: 183,
    lat: 22.7106,
    lng: 39.1489,
    noteBn: 'বর্তমানে রাবিগ শহর থেকে এই মীকাতের ইহরাম বাঁধা হয়।',
    noteEn: 'Pilgrims commonly enter Ihram at nearby Rabigh.',
  },
  {
    id: 'qarn-al-manazil',
    nameBn: 'কারনুল মানাজিল (আস-সাইলুল কাবীর)',
    nameEn: 'Qarn al-Manazil (As-Sayl al-Kabir)',
    arabicName: 'قرن المنازل (السيل الكبير)',
    forTravelersBn: 'রিয়াদ, তায়েফ, নাজদ, সংযুক্ত আরব আমিরাত ও উপসাগরীয় অঞ্চল থেকে আগতদের মীকাত',
    forTravelersEn: 'For pilgrims arriving from Riyadh, Taif, UAE & Gulf countries',
    distanceFromMakkahKm: 75,
    lat: 21.6333,
    lng: 40.4272,
    noteBn: 'তায়েফের নিকটবর্তী প্রশস্ত মসজিদে মীকাত রয়েছে, যেখানে গোসল ও নামাজের সুব্যবস্থা আছে।',
    noteEn: 'Features spacious facilities for Ghusl and 2 rak‘ats near Taif.',
  },
  {
    id: 'dhat-irq',
    nameBn: 'জাতু ইরক',
    nameEn: 'Dhat Irq',
    arabicName: 'ذات عرق',
    forTravelersBn: 'ইরাক, ইরান ও উত্তর-পূর্ব অঞ্চল থেকে আগতদের মীকাত',
    forTravelersEn: 'For pilgrims arriving from Iraq, Iran & the Northeast',
    distanceFromMakkahKm: 94,
    lat: 21.9292,
    lng: 40.4253,
    noteBn: 'হযরত উমর (রা.) কর্তৃক নির্ধারিত পূর্ব দিকের মীকাত।',
    noteEn: 'Eastern Miqat designated during the caliphate of Umar (RA).',
  },
];

export const UMRAH_JOURNEY_STEPS: ReadonlyArray<JourneyStep> = [
  {
    id: 'umrah-1-airport',
    stepNumber: 1,
    dayLabelBn: 'ধাপ ১ — এয়ারপোর্ট ও যাত্রা প্রস্তুতি',
    dayLabelEn: 'Step 1 — Airport & Departure Prep',
    fromBn: 'নিজ বাড়ি / ঢাকা হযরত শাহজালাল এয়ারপোর্ট',
    fromEn: 'Home / Departure Airport',
    toBn: 'জেদ্দা (কিং আব্দুল আজিজ এয়ারপোর্ট) বা মদিনা এয়ারপোর্ট',
    toEn: 'Jeddah (KAIA) or Madinah Airport',
    titleBn: 'পরিচ্ছন্নতা, ইহরামের কাপড় ও পাসপোর্ট-নুসুক প্রস্তুতি',
    titleEn: 'Purification, Ihram Garments & Travel Prep',
    summaryBn: 'ফ্লাইটের আগেই নখ-চুল পরিষ্কার করে গোসল করুন। সরাসরি মক্কায় গেলে ঢাকা এয়ারপোর্টেই সেলাইবিহীন সাদা ২ টুকরো ইহরামের কাপড় পরে নেওয়া সবচেয়ে সহজ (নিয়ত মীকাতের আগে বিমানে করবেন)। আর আগে মদিনায় গেলে সাধারণ পোশাকেই যাবেন।',
    summaryEn: 'Trim nails, perform Ghusl before departure. If landing in Jeddah heading straight to Makkah, wear the 2 unstitched white cloths at the airport and make Niyyah on the plane before Yalamlam. If landing in Madinah first, travel in regular clothing.',
    actionsBn: [
      'পুরুষরা ২ খণ্ড সেলাইবিহীন সাদা কাপড় (ইজার ও রিদা) এবং ফিতাসহ খোলা স্যান্ডেল সাথে রাখুন।',
      'মহিলারা স্বাভাবিক শালীন হিজাব ও বোরকা পরবেন (তবে ইহরাম অবস্থায় মুখমণ্ডলে কাপড় লাগানো ও হাতমোজা নিষিদ্ধ)।',
      'Nusuk অ্যাপে রওজা শরীফের পারমিট, ভিসা কপি, হোটেলের ঠিকানা ও জরুরি ওষুধ হাতব্যাগে রাখুন।',
    ],
    actionsEn: [
      'Men pack two unstitched white sheets (Izar & Rida) and open sandals exposing the ankle bone.',
      'Women wear modest regular attire (avoiding face-touching niqab and gloves while in Ihram).',
      'Keep passport, visa, Nusuk app permit, hotel address, and medicines in carry-on.',
    ],
    lat: 21.6796,
    lng: 39.1565,
  },
  {
    id: 'umrah-2-miqat',
    stepNumber: 2,
    dayLabelBn: 'ধাপ ২ — মীকাতে ইহরামের নিয়ত ও তালবিয়াহ',
    dayLabelEn: 'Step 2 — Miqat, Ihram Niyyah & Talbiyah',
    fromBn: 'ইয়ালামলাম (বিমানে) বা জুল হুলাইফা (মদিনা থেকে)',
    fromEn: 'Yalamlam (in flight) or Dhul Hulayfah (from Madinah)',
    toBn: 'মক্কা মুকাররমা (হোটেল ও মসজিদুল হারাম)',
    toEn: 'Makkah al-Mukarramah',
    titleBn: 'ওমরাহর নিয়ত বাঁধা ও তালবিয়াহ পাঠ শুরু',
    titleEn: 'Enter Ihram & Recite Talbiyah',
    summaryBn: 'মীকাত অতিক্রমের আগেই ২ রাকাত নফল নামাজ (মাকরুহ ওয়াক্ত না হলে) পড়ে ওমরাহর নিয়ত করুন এবং উচ্চস্বরে (পুরুষ) বা অনুচ্চস্বরে (মহিলা) তালবিয়াহ পড়া শুরু করুন।',
    summaryEn: 'Before crossing the Miqat, pray 2 rak‘ats (outside Makruh times), declare the intention for Umrah, and begin reciting Talbiyah continuously until reaching the Kaaba.',
    actionsBn: [
      'নিয়ত বলুন: "লাব্বাইকা উমরাতান" বা "আল্লাহুম্মা ইন্নী উরীদুল উমরাতা ফায়াসসিরহা লী ওয়া তাকাব্বালহা মিন্নী"।',
      'ইহরাম অবস্থায় সুগন্ধি, নখ-চুল কাটা, সেলাইযুক্ত পোশাক (পুরুষ), ঝগড়া ও শিকার সম্পূর্ণ নিষিদ্ধ।',
      'জেদ্দা এয়ারপোর্ট থেকে হারামাইন ট্রেন বা এসি বাসে ১–১.৫ ঘণ্টায় মক্কার হোটেলে পৌঁছে হালকা বিশ্রাম নিন।',
    ],
    actionsEn: [
      'Say: "Labbayka Umratan" (Here I am for Umrah).',
      'Observe all Ihram prohibitions: no perfume, cutting hair/nails, stitched garments for men, or arguing.',
      'Transfer from Jeddah Airport to your Makkah hotel via Haramain Train or bus (~60–90 mins).',
    ],
    duaArabic: TALBIYAH_ARABIC,
    duaBn: TALBIYAH_BN,
    duaEn: TALBIYAH_EN,
    lat: 21.4225,
    lng: 39.8262,
  },
  {
    id: 'umrah-3-haram',
    stepNumber: 3,
    dayLabelBn: 'ধাপ ৩ — মসজিদুল হারামে প্রবেশ',
    dayLabelEn: 'Step 3 — Entering Masjid al-Haram',
    fromBn: 'মক্কার হোটেল',
    fromEn: 'Makkah Hotel',
    toBn: 'মসজিদুল হারাম (কিং ফাহাদ / কিং আব্দুল আজিজ গেট)',
    toEn: 'Masjid al-Haram (Mataf Courtyard)',
    titleBn: 'পবিত্র কাবা দর্শন ও প্রথম দোয়া',
    titleEn: 'First Sight of the Kaaba & Supplication',
    summaryBn: 'অজুসহ ডান পা দিয়ে মসজিদে প্রবেশের দোয়া পড়ে ভেতরে ঢুকুন। প্রথমবার পবিত্র কাবা শরিফ দেখার সাথে সাথে তাকবীর-তাহলীল পড়ে মন ভরে দোয়া করুন—এ সময় দোয়া কবুল হয়।',
    summaryEn: 'Enter with Wudu using your right foot, reciting the Masjid entrance Dua. Upon first seeing the Holy Kaaba, pause and make heartfelt supplications.',
    actionsBn: [
      'মসজিদে প্রবেশের সময় গেট নম্বর মনে রাখুন বা ছবি তুলে রাখুন যাতে ফেরার পথে সহজে বের হতে পারেন।',
      'তাওয়াফ শুরুর আগে পুরুষরা ইজতিবা করুন (ডান কাঁধ খোলা রেখে চাদর বাম কাঁধের উপর রাখুন)।',
      'তাওয়াফ শুরুর মুহূর্তে তালবিয়াহ পাঠ বন্ধ করে দিন।',
    ],
    actionsEn: [
      'Note your entrance gate number so you can easily find your exit back to your hotel.',
      'Men observe Idtiba (uncovering the right shoulder) during the Tawaf of Umrah.',
      'Stop reciting Talbiyah as you begin Tawaf at the Black Stone line.',
    ],
    duaArabic: 'بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    duaBn: 'বিসমিল্লাহি ওয়াস-সালাতু ওয়াস-সালামু আলা রাসূলিল্লাহ, আল্লাহুম্মাফতাহ লী আবওয়াবা রাহমাতিক।',
    duaEn: 'In the name of Allah, blessings and peace upon the Messenger of Allah. O Allah, open for me the gates of Your mercy.',
    lat: 21.4225,
    lng: 39.8262,
  },
  {
    id: 'umrah-4-tawaf',
    stepNumber: 4,
    dayLabelBn: 'ধাপ ৪ — কাবা ঘরের ৭ চক্কর তাওয়াফ',
    dayLabelEn: 'Step 4 — 7 Circuits of Tawaf',
    fromBn: 'হাজরে আসওয়াদ (সবুজ বাতি লাইন)',
    fromEn: 'Hajar al-Aswad (Green Light Line)',
    toBn: 'মাকামে ইব্রাহীম ও যমযম কুয়া',
    toEn: 'Maqam Ibrahim & Zamzam Stations',
    titleBn: 'তাওয়াফ, ২ রাকাত ওয়াজিবুত তাওয়াফ ও যমযম পান',
    titleEn: 'Tawaf, 2 Rak‘ats & Drinking Zamzam',
    summaryBn: 'হাজরে আসওয়াদের বরাবর সবুজ বাতি থেকে বিসমিল্লাহি আল্লাহু আকবার বলে ইশারা করে বাম দিকে কাবা রেখে ঘড়ির কাঁটার বিপরীতে ৭ বার প্রদক্ষিণ করুন।',
    summaryEn: 'Start aligned with the Black Stone (green light), say "Bismillahi Allahu Akbar", and complete 7 counter-clockwise rounds keeping the Kaaba on your left.',
    actionsBn: [
      'পুরুষরা প্রথম ৩ চক্করে সম্ভব হলে রমল (বীরদর্পে দ্রুত হাঁটা) করবেন; পরের ৪ চক্করে স্বাভাবিক হাঁটবেন।',
      'রুকনে ইয়ামানী থেকে হাজরে আসওয়াদ পর্যন্ত "রাব্বানা আতিনা ফিদ-দুনিয়া হাসানাহ..." পাঠ করা সুন্নত।',
      '৭ চক্কর শেষে ইজতিবা ছেড়ে কাঁধ ঢেকে মাকামে ইব্রাহীমের পেছনে (অথবা হারামের যেকোনো স্থানে) ২ রাকাত নামাজ পড়ুন এবং কেবলামুখী হয়ে পেট ভরে যমযম পানি পান করুন।',
    ],
    actionsEn: [
      'Men perform Raml (brisk walking) in the first 3 rounds if space permits.',
      'Between Rukn al-Yamani and Hajar al-Aswad, recite "Rabbana atina fid-dunya hasanah...".',
      'After 7 rounds, cover both shoulders, pray 2 rak‘ats behind Maqam Ibrahim (or anywhere in Haram), and drink Zamzam water while making Dua.',
    ],
    duaArabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    duaBn: 'রাব্বানা আতিনা ফিদ-দুনিয়া হাসানাতাও ওয়া ফিল আখিরাতি হাসানাতাও ওয়া কিনা আজাবান নার।',
    duaEn: 'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the torment of the Fire.',
    lat: 21.4225,
    lng: 39.8262,
  },
  {
    id: 'umrah-5-sai',
    stepNumber: 5,
    dayLabelBn: 'ধাপ ৫ — সাফা ও মারওয়া পাহাড়ে ৭ চক্কর সাঈ',
    dayLabelEn: 'Step 5 — 7 Laps of Sa‘i (Safa & Marwah)',
    fromBn: 'সাফা পাহাড় (Mas‘a প্রবেশপথ)',
    fromEn: 'Mount Safa',
    toBn: 'মারওয়া পাহাড় (৭ম চক্করের সমাপ্তি)',
    toEn: 'Mount Marwah',
    titleBn: 'হাজেরা (আ.)-এর স্মৃতিময় সাফা-মারওয়া সাঈ',
    titleEn: 'Sa‘i Between Safa and Marwah',
    summaryBn: 'সাফা পাহাড়ে উঠে কাবার দিকে ফিরে দোয়া করে সাঈ শুরু করুন। সাফা থেকে মারওয়া = ১ চক্কর, মারওয়া থেকে সাফা = ২য় চক্কর — এভাবে ৭ম চক্কর মারওয়ায় গিয়ে শেষ হবে।',
    summaryEn: 'Ascend Safa, face the Kaaba, praise Allah and make Dua. Walking Safa → Marwah is lap 1; Marwah → Safa is lap 2; lap 7 concludes at Marwah.',
    actionsBn: [
      'সাফা ও মারওয়ার মধ্যবর্তী ২টি সবুজ আলোর চিহ্নিত অংশে শুধু পুরুষরা হালকা দৌড়াবেন (মহিলাদের স্বাভাবিক হাঁটতে হবে)।',
      'প্রতিবার সাফা ও মারওয়ায় পৌঁছে কাবার দিকে ফিরে হাত তুলে নিজের, পরিবারের ও উম্মাহর জন্য দোয়া করুন।',
      'বয়স্ক বা অসুস্থ ব্যক্তিদের জন্য ২য় তলায় ইলেকট্রিক গল্ফ কার্ট ও হুইলচেয়ারের ব্যবস্থা রয়েছে।',
    ],
    actionsEn: [
      'Between the two green fluorescent markers, men jog lightly while women walk at normal pace.',
      'Pause at each hill facing the Kaaba to recite Takbir and personal Duas.',
      'Electric carts and wheelchairs are available on the upper floor for elderly pilgrims.',
    ],
    duaArabic: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ',
    duaBn: 'ইন্নাস-সাফা ওয়াল মারওয়াতা মিন শা‘আয়িরিল্লাহ। (নিশ্চয়ই সাফা ও মারওয়া আল্লাহর নিদর্শনসমূহের অন্তর্ভুক্ত।)',
    duaEn: 'Indeed, Safa and Marwah are among the symbols of Allah.',
    lat: 21.4234,
    lng: 39.8273,
  },
  {
    id: 'umrah-6-halq',
    stepNumber: 6,
    dayLabelBn: 'ধাপ ৬ — হলক বা কসর ও ইহরাম থেকে মুক্ত হওয়া',
    dayLabelEn: 'Step 6 — Halq / Taqsir & Exiting Ihram',
    fromBn: 'মারওয়া গেটের বাইরের সেলুন / হোটেল',
    fromEn: 'Marwah Exit Barbershops / Hotel',
    toBn: 'স্বাভাবিক পোশাক ও ওমরাহ সম্পন্ন',
    toEn: 'Umrah Complete',
    titleBn: 'মাথা মুণ্ডন (হলক) বা চুল ছাঁটা (কসর)',
    titleEn: 'Shaving or Trimming Hair to Complete Umrah',
    summaryBn: 'সাঈ শেষ করে পুরুষরা সম্পূর্ণ মাথা মুণ্ডন (হলক—সর্বাধিক ফজিলতপূর্ণ) অথবা পুরো মাথার চুল সমানভাবে ছোট (কসর) করবেন। মহিলারা চুলের অগ্রভাগ থেকে এক আঙুলের ডগা (প্রায় ১ ইঞ্চি) কাটবেন।',
    summaryEn: 'Men shave their entire head (Halq, highest reward) or trim hair evenly all around (Taqsir). Women trim a fingertip length (~2 cm) from the ends of their hair.',
    actionsBn: [
      'হলক বা কসর সম্পন্ন হওয়ার সাথে সাথেই ওমরাহর ইহরাম শেষ হয়ে যাবে এবং সব নিষেধাজ্ঞা উঠে যাবে।',
      'মারওয়া গেটের বাইরে নিচতলায় অনুমোদিত পরিচ্ছন্ন সেলুন রয়েছে (সবসময় নতুন ব্লেড নিশ্চিত করুন)।',
      'আল্লাহর শুকরিয়া আদায় করুন এবং হোটেলে ফিরে গোসল করে স্বাভাবিক পোশাক পরুন।',
    ],
    actionsEn: [
      'Immediately upon Halq or Taqsir, your Umrah is complete and all Ihram restrictions lift.',
      'Licensed clean barbershops are located right outside the Marwah exit (ensure a fresh blade).',
      'Thank Allah and return to your hotel for rest.',
    ],
    lat: 21.4251,
    lng: 39.8275,
  },
];

export const HAJJ_JOURNEY_STEPS: ReadonlyArray<JourneyStep> = [
  {
    id: 'hajj-0-prep',
    stepNumber: 1,
    dayLabelBn: 'হজের প্রস্তুতি (তামাত্তু হজের নিয়ম)',
    dayLabelEn: 'Preparation (Hajj at-Tamattu‘)',
    fromBn: 'বাংলাদেশ / মদিনা',
    fromEn: 'Home / Madinah',
    toBn: 'মক্কা মুকাররমা (হোটেল)',
    toEn: 'Makkah Hotel',
    titleBn: 'ওমরাহ সম্পন্ন ও ৮ জিলহজের আগে হজের প্রস্তুতি',
    titleEn: 'Complete Umrah & Prepare for 8 Dhul Hijjah',
    summaryBn: 'বাংলাদেশ থেকে অধিকাংশ হাজী "তামাত্তু হজ" করেন: আগে মক্কায় এসে একটি পূর্ণাঙ্গ ওমরাহ করে ইহরাম খুলে ফেলেন এবং ৮ জিলহজ সকালে মক্কার হোটেল থেকেই পুনরায় হজের ইহরাম বাঁধেন।',
    summaryEn: 'Most international pilgrims perform Hajj at-Tamattu‘: perform Umrah first, exit Ihram, and re-enter Ihram for Hajj from your Makkah hotel on the morning of 8 Dhul Hijjah.',
    actionsBn: [
      'আপনার মক্তব নম্বর, মিনা তাঁবু নম্বর, নুসুক কার্ড ও মোয়াল্লেমের যোগাযোগ নম্বর নিরাপদে সংরক্ষণ করুন।',
      'মিনা-আরাফার জন্য হালকা পিঠব্যাগ, ছাতা, পাওয়ার ব্যাংক, পানির বোতল, জায়নামাজ ও স্যান্ডেল গুছিয়ে নিন।',
    ],
    actionsEn: [
      'Keep your Nusuk ID card, Maktab number, and Mina tent zone number handy at all times.',
      'Pack a light daypack for the 5 days: umbrella, power bank, water bottle, prayer mat, and comfortable sandals.',
    ],
    lat: 21.4225,
    lng: 39.8262,
  },
  {
    id: 'hajj-1-mina',
    stepNumber: 2,
    dayLabelBn: '৮ জিলহজ — ইয়াওমুত তারউইয়া (১ম দিন)',
    dayLabelEn: '8 Dhul Hijjah — Day of Tarwiyah (Day 1)',
    fromBn: 'মক্কার হোটেল',
    fromEn: 'Makkah Hotel',
    toBn: 'মিনা তাঁবু নগরী (~৮ কিমি পূর্বে)',
    toEn: 'Mina Tent City (~8 km East)',
    titleBn: 'হজের ইহরাম বেঁধে মিনায় গমন ও ৫ ওয়াক্ত নামাজ',
    titleEn: 'Enter Hajj Ihram & Stay Overnight in Mina',
    summaryBn: '৮ জিলহজ ফজর বা সূর্যোদয়ের পর মক্কার হোটেল থেকে গোসল করে হজের ইহরাম বেঁধে তালবিয়াহ পড়তে পড়তে মিনায় পৌঁছান।',
    summaryEn: 'After Fajr/sunrise on 8 Dhul Hijjah, wear Ihram from your Makkah residence, make Niyyah for Hajj ("Labbayka Hajjan"), and travel to Mina.',
    actionsBn: [
      'মিনায় যোহর, আসর, মাগরিব, এশা এবং ৯ জিলহজের ফজর—মোট ৫ ওয়াক্ত নামাজ আদায় করা সুন্নত।',
      'চার রাকাত ফরজ নামাজগুলো (যোহর, আসর, এশা) ২ রাকাত করে কসর আদায় করবেন, তবে একত্রিত (জমা) করবেন না।',
      'রাতটি মিনায় অবস্থান করে ইবাদত, তালবিয়াহ ও দোয়ায় কাটান।',
    ],
    actionsEn: [
      'Pray Dhuhr, Asr, Maghrib, Isha, and Fajr of the 9th in Mina.',
      'Shorten 4-rak‘at prayers (Dhuhr, Asr, Isha) to 2 rak‘ats each at their respective times (do not combine).',
      'Spend the night in Mina resting, reciting Talbiyah, and making Dua.',
    ],
    duaArabic: TALBIYAH_ARABIC,
    duaBn: 'লাব্বাইকা হাজ্জান — হে আল্লাহ, আমি হজের জন্য হাজির।',
    duaEn: 'Labbayka Hajjan — Here I am, O Allah, for Hajj.',
    lat: 21.4133,
    lng: 39.8933,
  },
  {
    id: 'hajj-2-arafah',
    stepNumber: 3,
    dayLabelBn: '৯ জিলহজ — ইয়াওমে আরাফা (হজের মূল ফরজ দিন)',
    dayLabelEn: '9 Dhul Hijjah — Day of Arafah (Pillar of Hajj)',
    fromBn: 'মিনা তাঁবু',
    fromEn: 'Mina Camps',
    toBn: 'আরাফার ময়দান (~১৪ কিমি পূর্বে)',
    toEn: 'Plain of Arafah (~14 km East)',
    titleBn: 'উকূফে আরাফা — হজের সর্বশ্রেষ্ঠ রুকন',
    titleEn: 'Standing at Arafah (Wuquf) Until Sunset',
    summaryBn: 'রাসূল (সা.) বলেছেন: "আল-হাজ্জু আরাফাহ — আরাফায় অবস্থানই মূল হজ।" সূর্যোদয়ের পর মিনা থেকে আরাফায় পৌঁছে যোহর থেকে সূর্যাস্ত পর্যন্ত সীমানার ভেতরে অবস্থান করা হজের প্রধান ফরজ।',
    summaryEn: 'The Prophet (ﷺ) said: "Hajj is Arafah." Travel from Mina to Arafah after sunrise and remain strictly within the Arafah boundaries until sunset.',
    actionsBn: [
      'মসজিদে নামিরায় ইমামের পেছনে অথবা তাঁবুতে যোহর ও আসর নামাজ আদায় করুন (হানাফি মতে তাঁবুতে নিজ ওয়াক্তে, অন্য মতে যোহরের ওয়াক্তে একত্রে কসর)।',
      'দুপুরের পর থেকে সূর্যাস্ত পর্যন্ত কিবলামুখী হয়ে কান্নাকাটি, তওবা, তালবিয়াহ ও জিকিরে মগ্ন থাকুন।',
      'সতর্কতা: সূর্যাস্তের এক মিনিট আগেও আরাফার সীমানা ত্যাগ করা যাবে না!',
    ],
    actionsEn: [
      'Pray Dhuhr and Asr (shortened; combined at Masjid Namirah or according to your madhhab in camp).',
      'Dedicate the entire afternoon until sunset to intense Dua, Istighfar, and Dhikr facing the Qibla.',
      'CRITICAL: Do NOT leave the boundaries of Arafah before sunset.',
    ],
    duaArabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    duaBn: 'লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, লাহুল মুলকু ওয়া লাহুল হামদু ওয়া হুয়া আলা কুল্লি শাইয়িন কাদীর।',
    duaEn: 'None has the right to be worshipped except Allah alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent.',
    lat: 21.3549,
    lng: 39.9841,
  },
  {
    id: 'hajj-3-muzdalifah',
    stepNumber: 4,
    dayLabelBn: '৯ জিলহজ রাত — মুযদালিফায় রাত্রিযাপন',
    dayLabelEn: 'Night of 9–10 Dhul Hijjah — Muzdalifah',
    fromBn: 'আরাফার ময়দান (সূর্যাস্তের পর)',
    fromEn: 'Plain of Arafah (after sunset)',
    toBn: 'মুযদালিফা (~৯ কিমি মিনার দিকে)',
    toEn: 'Muzdalifah (~9 km toward Mina)',
    titleBn: 'মাগরিব-এশা একত্রে পড়া, খোলা আকাশের নিচে রাত ও কঙ্কর সংগ্রহ',
    titleEn: 'Combine Maghrib–Isha, Night Under the Sky & Collect Pebbles',
    summaryBn: 'সূর্যাস্তের পর আরাফায় মাগরিব না পড়ে ধীরে-সুস্থে মুযদালিফায় আসুন। সেখানে পৌঁছে এশার ওয়াক্তে এক আজান ও এক ইকামতে মাগরিব (৩ রাকাত) ও এশা (২ রাকাত কসর) একত্রে পড়ুন।',
    summaryEn: 'Leave Arafah after sunset without praying Maghrib there. Upon reaching Muzdalifah, combine Maghrib (3) and shortened Isha (2) at Isha time, sleep under the open sky, and gather pebbles.',
    actionsBn: [
      'মুযদালিফায় সুবহে সাদিক থেকে সূর্যোদয়ের আগে পর্যন্ত অবস্থান (উকূফে মুযদালিফা) ওয়াজিব।',
      'বুটের দানার মতো ছোট ছোট ৭০টি কঙ্কর (১ম দিন ৭টি, পরের ৩ দিন ২১×৩ = ৬৩টি) এখান থেকে কুড়িয়ে নিন (অথবা মিনা থেকেও নেওয়া যায়)।',
      '১০ জিলহজ আউয়াল ওয়াক্তে ফজর পড়ে মাশআরে হারামের কাছে দোয়া করে সূর্যোদয়ের সামান্য আগে মিনার উদ্দেশে রওনা দিন।',
    ],
    actionsEn: [
      'Remaining in Muzdalifah until after Fajr (Wuquf) is Wajib (elderly/weak may depart late night).',
      'Collect ~49–70 chickpea-sized pebbles for stoning the Jamarat.',
      'Pray Fajr early on 10 Dhul Hijjah, make Dua until bright dawn, then move to Mina before sunrise.',
    ],
    lat: 21.3925,
    lng: 39.9367,
  },
  {
    id: 'hajj-4-nahr',
    stepNumber: 5,
    dayLabelBn: '১০ জিলহজ — কুরবানির দিন (বড় ৪টি কাজ)',
    dayLabelEn: '10 Dhul Hijjah — Day of Nahr (4 Major Rituals)',
    fromBn: 'মুযদালিফা → জামারাত → মক্কা (কাবা)',
    fromEn: 'Muzdalifah → Jamarat → Makkah (Kaaba)',
    toBn: 'মিনা তাঁবুতে প্রত্যাবর্তন',
    toEn: 'Return to Mina Camp',
    titleBn: 'বড় জামারায় পাথর, দমে শোকর কুরবানি, হলক ও তাওয়াফে জিয়ারত',
    titleEn: 'Stone Jamarat al-Aqabah, Qurbani, Halq & Tawaf al-Ifadah',
    summaryBn: 'হজের সবচেয়ে ব্যস্ত ও বরকতময় দিন। সুন্নত ধারাবাহিকতা হলো: (১) বড় জামারায় ৭টি পাথর নিক্ষেপ, (২) কুরবানি (দমে শোকর), (৩) মাথা মুণ্ডন/চুল ছাঁটা, (৪) তাওয়াফে জিয়ারত (ফরজ) ও হজের সাঈ।',
    summaryEn: 'The Sunnah sequence on Eid day: (1) Stone only the Large Pillar (Jamarat al-Aqabah) with 7 pebbles, (2) Animal Sacrifice (Hady), (3) Shave/Trim hair, (4) Tawaf al-Ifadah (Fard) & Hajj Sa‘i.',
    actionsBn: [
      '১. বড় জামারায় (জামারাতুল আকাবা) প্রতিটি পাথর মারার সময় "বিসমিল্লাহি আল্লাহু আকবার" বলুন—প্রথম পাথর মারার সাথে তালবিয়াহ বন্ধ হবে।',
      '২. তামাত্তু ও কিরান হাজীদের জন্য কুরবানি (দমে শোকর) ওয়াজিব (ব্যাংক আল-রাজহী বা আদাহি ভাউচারের মাধ্যমে নিরাপদে করা যায়)।',
      '৩. কুরবানির নিশ্চিত খবর পাওয়ার পর মাথা মুণ্ডন (হলক) বা কসর করে স্বাভাবিক পোশাক পরুন (প্রাথমিক হালাল)।',
      '৪. ১০ থেকে ১২ জিলহজ সূর্যাস্তের মধ্যে মক্কায় গিয়ে "তাওয়াফে জিয়ারত" (হজের ফরজ) ও হজের সাঈ সম্পন্ন করে মিনায় ফিরে আসুন।',
    ],
    actionsEn: [
      '1. Throw 7 pebbles at Jamarat al-Aqabah saying "Bismillahi Allahu Akbar" on each throw (stop Talbiyah).',
      '2. Complete Hady sacrifice (official Adahi / Al-Rajhi vouchers are safest and verified).',
      '3. Shave (Halq) or trim (Taqsir) your hair to exit Ihram partially and wear regular clothes.',
      '4. Perform Tawaf al-Ifadah (Fard pillar of Hajj) and Hajj Sa‘i between 10–12 Dhul Hijjah, then return to Mina.',
    ],
    lat: 21.4211,
    lng: 39.8732,
  },
  {
    id: 'hajj-5-tashriq',
    stepNumber: 6,
    dayLabelBn: '১১, ১২ ও (ঐচ্ছিক) ১৩ জিলহজ — আইয়ামে তাশরীক',
    dayLabelEn: '11, 12 & (Optional) 13 Dhul Hijjah — Days of Tashriq',
    fromBn: 'মিনা তাঁবু',
    fromEn: 'Mina Camp',
    toBn: 'জামারাত ব্রিজ (ছোট → মেজো → বড়)',
    toEn: 'Jamarat Bridge (Small → Medium → Large)',
    titleBn: 'তিন জামারায় প্রতিদিন ২১টি করে কঙ্কর নিক্ষেপ',
    titleEn: 'Stone All Three Jamarat Pillars (21 Pebbles/Day)',
    summaryBn: '১১ ও ১২ জিলহজ প্রতিদিন যোহরের ওয়াক্ত (দুপুর) শুরু হওয়ার পর ক্রমানুসারে ছোট (উলা), মেজো (উস্তা) ও বড় (আকাবা) — তিনটি জামারায় ৭টি করে মোট ২১টি পাথর নিক্ষেপ করুন।',
    summaryEn: 'After Dhuhr (midday) on the 11th and 12th, stone all three pillars in strict order: Small (7 pebbles + Dua), Medium (7 pebbles + Dua), then Large (7 pebbles, no pause).',
    actionsBn: [
      'ছোট ও মেজো জামারায় পাথর মারার পর একটু সরে কিবলামুখী হয়ে দীর্ঘ দোয়া করা সুন্নত; বড় জামারায় পাথর মেরে না থেমে চলে আসবেন।',
      '১২ জিলহজ সূর্যাস্তের আগে মিনা ত্যাগ করে মক্কায় ফিরতে চাইলে তা বৈধ; সূর্যাস্ত হয়ে গেলে ১৩ জিলহজও পাথর মেরে ফিরতে হবে।',
      'জামারাত ব্রিজে সর্বদা নিরাপত্তা কর্মীদের নির্দেশনা ও শীতাতপ নিয়ন্ত্রিত পথ অনুসরণ করুন।',
    ],
    actionsEn: [
      'Make long Duas facing Qibla after stoning the Small and Medium pillars; move on directly after the Large pillar.',
      'You may depart Mina for Makkah before sunset on the 12th; if sunset passes in Mina, stay to stone again on the 13th.',
      'Always follow crowd-flow arrows and shaded walkways on the Jamarat Bridge.',
    ],
    lat: 21.4211,
    lng: 39.8732,
  },
  {
    id: 'hajj-6-wida',
    stepNumber: 7,
    dayLabelBn: 'বিদায়ী তাওয়াফ ও মদিনা মুনাওয়ারা সফর',
    dayLabelEn: 'Farewell Tawaf & Madinah Ziyarah',
    fromBn: 'মক্কা (মসজিদুল হারাম)',
    fromEn: 'Makkah (Masjid al-Haram)',
    toBn: 'মদিনা শরীফ (মসজিদে নববী) / স্বদেশ প্রত্যাবর্তন',
    toEn: 'Madinah (Masjid an-Nabawi) / Return Home',
    titleBn: 'তাওয়াফে বিদা (ওয়াজিব) ও নবীজির রওজা জিয়ারত',
    titleEn: 'Tawaf al-Wida (Wajib) & Visiting the Prophet’s City',
    summaryBn: 'মক্কা ত্যাগের আগে বিদেশ থেকে আগত সকল হাজীর জন্য বিদায়ী তাওয়াফ (তাওয়াফে বিদা — ৭ চক্কর, সাঈ নেই) আদায় করা ওয়াজিব (ঋতুবতী নারীদের জন্য মাফ)। এরপর মদিনা মুনাওয়ারায় নবীজি (সা.)-এর রওজা জিয়ারত করুন।',
    summaryEn: 'Before leaving Makkah, perform Tawaf al-Wida (7 rounds, no Sa‘i — Wajib for visiting pilgrims; excused for menstruating women). Then visit Madinah and Masjid an-Nabawi.',
    actionsBn: [
      'তাওয়াফে বিদার পর ২ রাকাত নামাজ পড়ে যমযম পান করে অশ্রুসিক্ত চোখে কাবার জন্য দোয়া করুন।',
      'মদিনায় পৌঁছে মসজিদে নববীতে ৪০ ওয়াক্ত বা যত বেশি সম্ভব নামাজ আদায় করুন ও নুসুক অ্যাপের মাধ্যমে রিয়াজুল জান্নাতে প্রবেশ করুন।',
    ],
    actionsEn: [
      'Pray 2 rak‘ats after Farewell Tawaf, drink Zamzam, and pray for acceptance and return.',
      'In Madinah, offer prayers at Masjid an-Nabawi and use your Nusuk slot to pray inside Rawdah ash-Sharifah.',
    ],
    lat: 24.4672,
    lng: 39.6111,
  },
];

export const SACRED_ZIYARAH_SITES: ReadonlyArray<ZiyarahSite> = [
  {
    id: 'masjid-al-haram',
    city: 'makkah',
    nameBn: 'মসজিদুল হারাম ও পবিত্র কাবা শরীফ',
    nameEn: 'Masjid al-Haram & Holy Kaaba',
    arabicName: 'المسجد الحرام والكعبة المشرفة',
    lat: 21.4225,
    lng: 39.8262,
    virtueBn: 'এখানে এক ওয়াক্ত নামাজ পড়লে অন্যান্য মসজিদের তুলনায় ১ লক্ষ গুণ সওয়াব পাওয়া যায় (ইবনে মাজাহ)।',
    virtueEn: 'A single prayer in Masjid al-Haram carries the reward of 100,000 prayers elsewhere.',
    whatToDoBn: 'বেশি বেশি নফল তাওয়াফ, কোরআন তিলাওয়াত, মুলতাজাম ও হাতীমে দোয়া এবং যমযম পান।',
    whatToDoEn: 'Perform voluntary Tawaf, recite Quran, drink Zamzam, and make Dua facing the Kaaba.',
    historyBn: 'হযরত ইব্রাহীম (আ.) ও ইসমাঈল (আ.) কর্তৃক পুনর্নির্মিত পৃথিবীর সর্বপ্রথম ইবাদতঘর (সূরা আলে ইমরান: ৯৬)।',
    historyEn: 'The first House of worship appointed for humanity, raised by Prophets Ibrahim (AS) and Ismail (AS).',
  },
  {
    id: 'jabal-al-noor',
    city: 'makkah',
    nameBn: 'জাবালে নূর ও হেরা গুহা',
    nameEn: 'Jabal al-Noor & Cave of Hira',
    arabicName: 'جبل النور وغار حراء',
    lat: 21.4575,
    lng: 39.8594,
    virtueBn: 'এখানেই সর্বপ্রথম পবিত্র কোরআনের সূরা আলাকের প্রথম ৫ আয়াত নাজিল হয়।',
    virtueEn: 'The sacred mountain where the first revelation ("Iqra") descended to Prophet Muhammad (ﷺ).',
    whatToDoBn: 'নিচে অবস্থিত "হেরা কালচারাল ডিস্ট্রিক্ট" ওহী মিউজিয়াম পরিদর্শন ও ঐতিহাসিক শিক্ষা গ্রহণ। পাহাড়ে চড়া জরুরি নয়।',
    whatToDoEn: 'Visit the Hira Cultural District Revelation Museum at the base and reflect on the beginning of Prophethood.',
    historyBn: 'মসজিদুল হারাম থেকে প্রায় ৪ কিমি উত্তর-পূর্বে অবস্থিত, যেখানে নবীজি (সা.) নবুওয়াতের আগে ধ্যানমগ্ন থাকতেন।',
    historyEn: 'Located ~4 km northeast of Masjid al-Haram, where the Prophet (ﷺ) used to retreat in contemplation.',
  },
  {
    id: 'jabal-thawr',
    city: 'makkah',
    nameBn: 'জাবালে সাওর (সাওর গুহা)',
    nameEn: 'Mount Thawr (Cave of Thawr)',
    arabicName: 'جبل ثور',
    lat: 21.3772,
    lng: 39.8497,
    virtueBn: 'হিজরতের সময় নবীজি (সা.) ও হযরত আবু বকর (রা.) এখানে ৩ রাত অবস্থান করেছিলেন (সূরা তাওবা: ৪০)।',
    virtueEn: 'Where Prophet Muhammad (ﷺ) and Abu Bakr (RA) took shelter for 3 nights during the Hijrah.',
    whatToDoBn: 'দূর থেকে পরিদর্শন করে আল্লাহর ওপর তাওয়াক্কুল ("লা তাহযান ইন্নাল্লাহা মা‘আনা") স্মরণ করুন।',
    whatToDoEn: 'View from the base and reflect on the Quranic verse: "Do not grieve; indeed Allah is with us."',
    historyBn: 'মক্কার দক্ষিণে অবস্থিত দুর্গম পাহাড়; কুরাইশরা গুহার মুখে এসেও আল্লাহর কুদরতে ভেতরে দেখতে পায়নি।',
    historyEn: 'South of Makkah; Allah miraculously protected them when Quraysh trackers reached the cave entrance.',
  },
  {
    id: 'jannat-al-mualla',
    city: 'makkah',
    nameBn: 'জান্নাতুল মুআল্লা',
    nameEn: 'Jannat al-Mu‘alla',
    arabicName: 'جنة المعلى',
    lat: 21.4342,
    lng: 39.8286,
    virtueBn: 'উম্মুল মুমিনীন হযরত খাদিজা (রা.) সহ অসংখ্য সাহাবী ও নবীজির পূর্বপুরুষ এখানে শায়িত আছেন।',
    virtueEn: 'Historic cemetery of Makkah where Sayyidah Khadijah (RA) and noble companions rest.',
    whatToDoBn: 'বাইরে থেকে কবরবাসীদের জন্য সালাম ও মাগফিরাতের দোয়া করুন (পুরুষদের প্রবেশাধিকার নির্দিষ্ট সময়ে)।',
    whatToDoEn: 'Offer Salam and pray for the forgiveness of the believers resting here.',
    historyBn: 'মসজিদুল হারাম থেকে উত্তর-পূর্বে হাঁটা দূরত্বে প্রাচীন মক্কার ঐতিহাসিক কবরস্থান।',
    historyEn: 'Walking distance northeast of Masjid al-Haram, dating back to pre-Islamic Makkah.',
  },
  {
    id: 'masjid-nabawi-rawdah',
    city: 'madinah',
    nameBn: 'মসজিদে নববী, নবীজির রওজা ও রিয়াজুল জান্নাত',
    nameEn: 'Masjid an-Nabawi, Prophet’s Rawdah & Riyad al-Jannah',
    arabicName: 'المسجد النبوي والروضة الشريفة',
    lat: 24.4672,
    lng: 39.6111,
    virtueBn: 'এখানে এক রাকাত নামাজের সওয়াব ১,০০০ গুণ (বুখারী)। নবীজির মিম্বর ও হুজরার মধ্যবর্তী স্থান (রিয়াজুল জান্নাত) জান্নাতের একটি বাগান।',
    virtueEn: 'One prayer here equals 1,000 prayers elsewhere. The area between the Prophet’s home and pulpit is a garden from the gardens of Paradise.',
    whatToDoBn: 'নুসুক অ্যাপে অ্যাপয়েন্টমেন্ট নিয়ে রিয়াজুল জান্নাতে ২ রাকাত নফল নামাজ পড়ুন। বাবুস সালাম দিয়ে গিয়ে নবীজি (সা.), হযরত আবু বকর (রা.) ও হযরত উমর (রা.)-কে অত্যন্ত আদবের সাথে নিচু স্বরে সালাম পেশ করুন।',
    whatToDoEn: 'Book a Nusuk permit to pray 2 rak‘ats in Rawdah. Enter via Bab as-Salam to offer peaceful Salam to Prophet Muhammad (ﷺ), Abu Bakr (RA), and Umar (RA).',
    historyBn: '১ম হিজরীতে (৬২২ খ্রি.) রাসূল (সা.) ও সাহাবীগণ নিজ হাতে এই পবিত্র মসজিদ নির্মাণ করেন এবং সবুজ গম্বুজের নিচে হযরত আয়েশা (রা.)-এর হুজরায় নবীজি (সা.) শায়িত আছেন।',
    historyEn: 'Built by the Prophet (ﷺ) upon arrival in Madinah in 622 CE; the Green Dome marks his sacred resting chamber.',
  },
  {
    id: 'jannat-al-baqi',
    city: 'madinah',
    nameBn: 'জান্নাতুল বাকী',
    nameEn: 'Jannat al-Baqi‘',
    arabicName: 'بقيع الغرقد',
    lat: 24.4673,
    lng: 39.6161,
    virtueBn: 'হযরত উসমান (রা.), হযরত ফাতেমা (রা.), উম্মাহাতুল মুমিনীন ও প্রায় ১০,০০০ সাহাবী এখানে সমাহিত।',
    virtueEn: 'Resting place of Caliph Uthman (RA), Fatimah (RA), the Mothers of the Believers, and ~10,000 Companions.',
    whatToDoBn: 'ফজর ও আসরের পর পুরুষরা ভেতরে গিয়ে সালাম ও দোয়া করতে পারেন; মহিলারা বাইরে থেকে দোয়া করবেন।',
    whatToDoEn: 'Open to men after Fajr and Asr; recite the prophetic greeting for the inhabitants of the cemetery.',
    historyBn: 'মসজিদে নববীর পূর্ব প্রাঙ্গণ সংলগ্ন মদিনার প্রধান ঐতিহাসিক কবরস্থান।',
    historyEn: 'Immediately east of Masjid an-Nabawi’s courtyard.',
  },
  {
    id: 'masjid-quba',
    city: 'madinah',
    nameBn: 'মসজিদে কুবা',
    nameEn: 'Masjid Quba',
    arabicName: 'مسجد قباء',
    lat: 24.4393,
    lng: 39.6173,
    virtueBn: 'হোটেল বা বাসা থেকে অজু করে এসে এখানে ২ রাকাত নফল নামাজ পড়লে একটি মকবুল ওমরাহর সওয়াব পাওয়া যায় (ইবনে মাজাহ)।',
    virtueEn: 'Making Wudu at your residence and praying 2 rak‘ats in Masjid Quba earns the reward of an accepted Umrah.',
    whatToDoBn: 'অজু করে গিয়ে অন্তত ২ রাকাত তাহিয়্যাতুল মসজিদ বা নফল নামাজ পড়ুন (শনিবার যাওয়া বিশেষ সুন্নত)।',
    whatToDoEn: 'Arrive with Wudu and pray 2 rak‘ats (the Prophet ﷺ frequently visited on Saturdays).',
    historyBn: 'ইসলামের ইতিহাসে তাকওয়ার ভিত্তির ওপর নির্মিত সর্বপ্রথম মসজিদ (সূরা তাওবা: ১০৮)।',
    historyEn: 'The very first mosque built in Islam upon arrival in Madinah (Quran 9:108).',
  },
  {
    id: 'mount-uhud',
    city: 'madinah',
    nameBn: 'উহুদ পাহাড় ও শুহাদায়ে উহুদ প্রান্তর',
    nameEn: 'Mount Uhud & Martyrs’ Cemetery',
    arabicName: 'جبل أحد وشهداء أحد',
    lat: 24.5032,
    lng: 39.6114,
    virtueBn: 'নবীজি (সা.) বলেছেন: "উহুদ এমন পাহাড় যা আমাদের ভালোবাসে এবং আমরাও একে ভালোবাসি।"',
    virtueEn: 'The Prophet (ﷺ) said: "Uhud is a mountain that loves us and we love it."',
    whatToDoBn: 'সাইয়্যেদুশ শুহাদা হযরত হামজা (রা.) ও ৭০ জন শহীদ সাহাবীর জন্য দোয়া করুন এবং জাবালে রুমাত (তীরন্দাজদের টিলা) দেখুন।',
    whatToDoEn: 'Send Salam upon Sayyid ash-Shuhada Hamza (RA) and the 70 martyrs, and view the Archers’ Hill (Jabal ar-Rumat).',
    historyBn: '৩য় হিজরীতে ইসলামের ইতিহাসের অন্যতম গুরুত্বপূর্ণ উহুদের যুদ্ধ এই প্রান্তরে সংঘটিত হয়।',
    historyEn: 'Site of the historic Battle of Uhud in 3 AH (625 CE).',
  },
  {
    id: 'masjid-qiblatayn',
    city: 'madinah',
    nameBn: 'মসজিদে কিবলাতাইন',
    nameEn: 'Masjid al-Qiblatayn',
    arabicName: 'مسجد القبلتين',
    lat: 24.4841,
    lng: 39.5786,
    virtueBn: 'এখানেই নামাজেরত অবস্থায় কিবলা বাইতুল মুকাদ্দাস থেকে পবিত্র কাবার দিকে পরিবর্তনের ওহী নাজিল হয়।',
    virtueEn: 'The mosque where the revelation commanding the change of Qibla from Jerusalem to the Kaaba was received mid-prayer.',
    whatToDoBn: '২ রাকাত নফল নামাজ আদায় করুন ও সূরা বাকারার ১৪৪ নং আয়াত স্মরণ করুন।',
    whatToDoEn: 'Pray 2 rak‘ats and reflect on Surah Al-Baqarah 2:144.',
    historyBn: '২য় হিজরীর শাবান মাসে সাহাবীগণ যোহর/আসর নামাজের মাঝপথেই ১৮০ ডিগ্রি ঘুরে মক্কার দিকে দাঁড়িয়েছিলেন।',
    historyEn: 'In 2 AH, the congregation turned 180 degrees mid-prayer toward Makkah.',
  },
  {
    id: 'badr-battlefield',
    city: 'saudi_history',
    nameBn: 'বদর প্রান্তর (ইসলামের প্রথম বিজয়)',
    nameEn: 'Battlefield of Badr',
    arabicName: 'غزوة بدر الكبرى',
    lat: 23.7731,
    lng: 38.7916,
    virtueBn: '১৭ রমজান ২য় হিজরীতে মাত্র ৩১৩ জন সাহাবীর সাথে আল্লাহর ফেরেশতাদের সাহায্যে ঐতিহাসিক বদর বিজয় অর্জিত হয়।',
    virtueEn: 'Site of the decisive Battle of Badr (17 Ramadan, 2 AH), where 313 believers were aided by angels.',
    whatToDoBn: 'মদিনা থেকে প্রায় ১৫০ কিমি দক্ষিণ-পশ্চিমে অবস্থিত; বদরের ১৪ জন শহীদের কবর জিয়ারত ও দোয়া।',
    whatToDoEn: 'Located ~150 km southwest of Madinah; visit the memorial of the 14 martyrs of Badr.',
    historyBn: 'পবিত্র কোরআনে বদরের দিনকে "ইয়াওমুল ফুরকান" (সত্য-মিথ্যার পার্থক্যকারী দিন) বলা হয়েছে।',
    historyEn: 'Named "Yawm al-Furqan" (Day of Criterion) in Surah Al-Anfal.',
  },
  {
    id: 'taif-history',
    city: 'saudi_history',
    nameBn: 'তায়েফ ও মসজিদে আব্দুল্লাহ ইবনে আব্বাস (রা.)',
    nameEn: 'Taif & Masjid Abdullah ibn Abbas (RA)',
    arabicName: 'الطائف ومسجد ابن عباس',
    lat: 21.2703,
    lng: 40.4062,
    virtueBn: 'নবীজি (সা.)-এর ধৈর্য, ক্ষমাশীলতা ও রহমতের অনন্য নিদর্শন এই তায়েফ নগরী।',
    virtueEn: 'Historic highland city symbolizing the Prophet’s (ﷺ) supreme mercy and patience.',
    whatToDoBn: 'মসজিদে কু‘, মসজিদে আদ্দাস ও ইবনে আব্বাস (রা.)-এর মসজিদ পরিদর্শন এবং তায়েফের প্রসিদ্ধ দোয়া পাঠ।',
    whatToDoEn: 'Visit Masjid al-Koo‘, Masjid Addas, and Masjid Ibn Abbas (RA) ~85 km southeast of Makkah.',
    historyBn: 'নবুওয়াতের ১০ম বর্ষে তায়েফবাসীর নির্যাতনের পরও নবীজি (সা.) তাদের ধ্বংস না চেয়ে তাদের বংশধরের হেদায়েতের দোয়া করেছিলেন।',
    historyEn: 'When offered the destruction of Taif by the Angel of the Mountains, the Prophet (ﷺ) prayed instead for their future generations to worship Allah.',
  },
  {
    id: 'jeddah-balad',
    city: 'saudi_history',
    nameBn: 'জেদ্দা (আল-বালাদ ও হাজীদের ঐতিহাসিক বন্দর)',
    nameEn: 'Historic Jeddah (Al-Balad — Gateway to Makkah)',
    arabicName: 'جدة التاريخية (البلد)',
    lat: 21.4858,
    lng: 39.1862,
    virtueBn: 'হযরত উসমান (রা.)-এর যুগে ৬৪৭ খ্রিস্টাব্দে মক্কার প্রধান সমুদ্রবন্দর হিসেবে প্রতিষ্ঠিত।',
    virtueEn: 'Established by Caliph Uthman (RA) in 647 CE as the maritime gateway for pilgrims to Makkah.',
    whatToDoBn: 'মক্কা গেট (বাব মক্কা) এবং প্রাচীন মসজিদ আল-শাফেয়ী পরিদর্শন করুন।',
    whatToDoEn: 'Explore Bab Makkah (Makkah Gate) and the centuries-old Al-Shafi‘i Mosque.',
    historyBn: 'শতাব্দীর পর শতাব্দী ধরে ভারতীয় উপমহাদেশসহ বিশ্বজুড়ে হাজীরা এই জেদ্দা বন্দর হয়ে মক্কায় প্রবেশ করেছেন।',
    historyEn: 'For over 1,300 years, pilgrims arriving by sea entered the Hijaz through Jeddah.',
  },
];

export const UMRAH_BUDGET_DEFAULTS: ReadonlyArray<BudgetLineItem> = [
  { id: 'umrah_flight', labelBn: 'রিটার্ন বিমান ভাড়া (ঢাকা–জেদ্দা/মদিনা)', labelEn: 'Round-Trip Airfare', defaultAmountBdt: 95000 },
  { id: 'umrah_visa', labelBn: 'ওমরাহ ভিসা ও স্বাস্থ্য বীমা', labelEn: 'Umrah Visa & Medical Insurance', defaultAmountBdt: 24000 },
  { id: 'umrah_hotel', labelBn: 'মক্কা ও মদিনা হোটেল (১৪ দিন)', labelEn: 'Makkah & Madinah Hotels (14 days)', defaultAmountBdt: 45000 },
  { id: 'umrah_transport', labelBn: 'হারামাইন ট্রেন, বাস ও জিয়ারত যাতায়াত', labelEn: 'Haramain Train, Bus & Ziyarah', defaultAmountBdt: 14000 },
  { id: 'umrah_food', labelBn: 'খাওয়া-দাওয়া, সিম কার্ড ও ব্যক্তিগত খরচ', labelEn: 'Food, SIM Card & Personal Expenses', defaultAmountBdt: 18000 },
  { id: 'umrah_sadaqah', labelBn: 'সদকা, হাদিয়া ও খেজুর-জায়নামাজ', labelEn: 'Sadaqah & Gifts (Dates, Prayer Mats)', defaultAmountBdt: 12000 },
];

export const HAJJ_BUDGET_DEFAULTS: ReadonlyArray<BudgetLineItem> = [
  { id: 'hajj_package', labelBn: 'সরকারি / বেসরকারি হজ প্যাকেজ ও মক্তব ফি', labelEn: 'Hajj Package, Maktab & Mina/Arafah Camp', defaultAmountBdt: 520000 },
  { id: 'hajj_flight', labelBn: 'হজ বিমান ভাড়া ও লাগেজ', labelEn: 'Hajj Airfare & Baggage', defaultAmountBdt: 195000 },
  { id: 'hajj_qurbani', labelBn: 'দমে শোকর কুরবানি (আদাহি ভাউচার)', labelEn: 'Hady / Qurbani (Adahi Voucher)', defaultAmountBdt: 26000 },
  { id: 'hajj_food', labelBn: '৪০ দিনের খাবার ও পানীয় (প্যাকেজের বাইরে)', labelEn: 'Meals & Drinks (40 Days)', defaultAmountBdt: 35000 },
  { id: 'hajj_ziyarah', labelBn: 'মক্কা-মদিনা জিয়ারত ও অতিরিক্ত যাতায়াত', labelEn: 'Local Ziyarah & Transport', defaultAmountBdt: 15000 },
  { id: 'hajj_personal', labelBn: 'ইহরাম কাপড়, ওষুধ, সিম ও জরুরি তহবিল', labelEn: 'Ihram, Medicine, SIM & Emergency Fund', defaultAmountBdt: 25000 },
];

export function buildGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  const safeLat = Number.isFinite(lat) ? lat.toFixed(6) : '21.422487';
  const safeLng = Number.isFinite(lng) ? lng.toFixed(6) : '39.826206';
  return `https://www.google.com/maps/dir/?api=1&destination=${safeLat},${safeLng}`;
}
