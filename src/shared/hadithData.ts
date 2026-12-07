export type HadithTopic =
  | 'iman'
  | 'salah'
  | 'quran'
  | 'character'
  | 'dhikr'
  | 'charity'
  | 'family'
  | 'knowledge';

export type HadithBook =
  | 'bukhari'
  | 'muslim'
  | 'abudawud'
  | 'tirmidhi'
  | 'nasai'
  | 'ibnmajah'
  | 'riyad';

export interface HadithEntry {
  id: string;
  book: HadithBook;
  topic: HadithTopic;
  arabic: string;
  translationBn: string;
  translationEn: string;
  narratorBn: string;
  narratorEn: string;
  sourceBn: string;
  sourceEn: string;
  gradeBn: string;
  gradeEn: string;
}

export const HADITH_BOOKS: ReadonlyArray<{
  id: HadithBook | 'all';
  labelBn: string;
  labelEn: string;
}> = [
  { id: 'all', labelBn: 'সকল গ্রন্থ (সিহাহ সিত্তাহ)', labelEn: 'All Sihah Sittah' },
  { id: 'bukhari', labelBn: 'সহীহ বুখারী', labelEn: 'Sahih al-Bukhari' },
  { id: 'muslim', labelBn: 'সহীহ মুসলিম', labelEn: 'Sahih Muslim' },
  { id: 'abudawud', labelBn: 'সুনানে আবু দাউদ', labelEn: 'Sunan Abi Dawud' },
  { id: 'tirmidhi', labelBn: 'জামে আত-তিরমিযী', labelEn: "Jami' at-Tirmidhi" },
  { id: 'nasai', labelBn: 'সুনানে নাসাঈ', labelEn: "Sunan an-Nasa'i" },
  { id: 'ibnmajah', labelBn: 'সুনানে ইবনে মাজাহ', labelEn: 'Sunan Ibn Majah' },
  { id: 'riyad', labelBn: 'রিয়াদুস সালিহীন', labelEn: 'Riyad as-Salihin' },
];

export const HADITH_TOPICS: ReadonlyArray<{
  id: HadithTopic | 'all';
  labelBn: string;
  labelEn: string;
}> = [
  { id: 'all', labelBn: 'সব বিষয়', labelEn: 'All Topics' },
  { id: 'iman', labelBn: 'নিয়ত ও ঈমান', labelEn: 'Intention & Faith' },
  { id: 'salah', labelBn: 'নামাজ ও পবিত্রতা', labelEn: 'Prayer & Purity' },
  { id: 'quran', labelBn: 'কোরআন', labelEn: 'Quran' },
  { id: 'character', labelBn: 'চরিত্র ও আদব', labelEn: 'Character & Ethics' },
  { id: 'dhikr', labelBn: 'দোয়া ও যিকির', labelEn: 'Dhikr & Dua' },
  { id: 'charity', labelBn: 'সদকা ও কল্যাণ', labelEn: 'Charity & Kindness' },
  { id: 'family', labelBn: 'পিতা-মাতা ও পরিবার', labelEn: 'Parents & Family' },
  { id: 'knowledge', labelBn: 'ইলম ও শিক্ষা', labelEn: 'Knowledge' },
];

export const VERIFIED_HADITHS: readonly HadithEntry[] = [
  {
    id: 'bukhari-1',
    book: 'bukhari',
    topic: 'iman',
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    translationBn:
      'নিশ্চয়ই সকল আমল নিয়তের ওপর নির্ভরশীল, আর প্রত্যেক ব্যক্তি তা-ই পাবে যা সে নিয়ত করে।',
    translationEn:
      'Verily, actions are judged by intentions, and every person will receive according to what they intended.',
    narratorBn: 'উমর ইবনুল খাত্তাব (রা.)',
    narratorEn: 'Umar ibn al-Khattab (RA)',
    sourceBn: 'সহীহ বুখারী, হাদিস ১ · সহীহ মুসলিম, হাদিস ১৯০৭',
    sourceEn: 'Sahih al-Bukhari 1 · Sahih Muslim 1907',
    gradeBn: 'সহীহ (মুত্তাফাকুন আলাইহি)',
    gradeEn: 'Sahih (Agreed Upon)',
  },
  {
    id: 'bukhari-5027',
    book: 'bukhari',
    topic: 'quran',
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    translationBn:
      'তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে নিজে কোরআন শিখে এবং অন্যকে শেখায়।',
    translationEn:
      'The best among you are those who learn the Quran and teach it.',
    narratorBn: 'উসমান ইবনে আফফান (রা.)',
    narratorEn: 'Uthman ibn Affan (RA)',
    sourceBn: 'সহীহ বুখারী, হাদিস ৫০২৭',
    sourceEn: 'Sahih al-Bukhari 5027',
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  {
    id: 'muslim-798',
    book: 'muslim',
    topic: 'quran',
    arabic:
      'الْمَاهِرُ بِالْقُرْآنِ مَعَ السَّفَرَةِ الْكِرَامِ الْبَرَرَةِ، وَالَّذِي يَقْرَأُ الْقُرْآنَ وَيَتَتَعْتَعُ فِيهِ وَهُوَ عَلَيْهِ شَاقٌّ لَهُ أَجْرَانِ',
    translationBn:
      'কোরআনে দক্ষ ব্যক্তি সম্মানিত ও নেককার ফেরেশতাদের সাথে থাকবেন। আর যে ব্যক্তি কষ্ট করে থেমে থেমে কোরআন পড়ে, তার জন্য রয়েছে দ্বিগুণ সওয়াব।',
    translationEn:
      'The one who is proficient in reciting the Quran will be with the noble, righteous angels; and the one who recites it with difficulty, stammering through it, will have a double reward.',
    narratorBn: 'আয়িশা (রা.)',
    narratorEn: 'Aisha (RA)',
    sourceBn: 'সহীহ মুসলিম, হাদিস ৭৯৮',
    sourceEn: 'Sahih Muslim 798',
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  {
    id: 'bukhari-528',
    book: 'bukhari',
    topic: 'salah',
    arabic:
      'أَرَأَيْتُمْ لَوْ أَنَّ نَهَرًا بِبَابِ أَحَدِكُمْ يَغْتَسِلُ فِيهِ كُلَّ يَوْمٍ خَمْسًا، مَا تَقُولُ ذَلِكَ يُبْقِي مِنْ دَرَنِهِ؟ قَالُوا: لاَ يُبْقِي مِنْ دَرَنِهِ شَيْئًا، قَالَ: فَذَلِكَ مِثْلُ الصَّلَوَاتِ الْخَمْسِ، يَمْحُو اللَّهُ بِهِ الْخَطَايَا',
    translationBn:
      'তোমরা বলো তো, যদি তোমাদের কারো বাড়ির দরজায় একটি নদী থাকে আর সে প্রতিদিন তাতে পাঁচবার গোসল করে, তবে কি তার শরীরে কোনো ময়লা থাকবে? সাহাবীগণ বললেন: না। নবী (সা.) বললেন: পাঁচ ওয়াক্ত নামাজের উদাহরণ ঠিক তেমনি—এর মাধ্যমে আল্লাহ গুনাহসমূহ মুছে দেন।',
    translationEn:
      'If there were a river at the door of any of you and you bathed in it five times a day, would any dirt remain on you? They replied: No. He said: That is the example of the five daily prayers with which Allah erases sins.',
    narratorBn: 'আবু হুরাইরা (রা.)',
    narratorEn: 'Abu Hurairah (RA)',
    sourceBn: 'সহীহ বুখারী, হাদিস ৫২৮ · সহীহ মুসলিম, হাদিস ৬৬৭',
    sourceEn: 'Sahih al-Bukhari 528 · Sahih Muslim 667',
    gradeBn: 'সহীহ (মুত্তাফাকুন আলাইহি)',
    gradeEn: 'Sahih (Agreed Upon)',
  },
  {
    id: 'muslim-223',
    book: 'muslim',
    topic: 'salah',
    arabic:
      'الطُّهُورُ شَطْرُ الإِيمَانِ، وَالْحَمْدُ لِلَّهِ تَمْلأُ الْمِيزَانَ، وَسُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ تَمْلآنِ مَا بَيْنَ السَّمَاوَاتِ وَالأَرْضِ، وَالصَّلاَةُ نُورٌ',
    translationBn:
      'পবিত্রতা ঈমানের অর্ধেক। আলহামদুলিল্লাহ মীযানকে পূর্ণ করে দেয়। সুবহানাল্লাহ ও আলহামদুলিল্লাহ আসমান ও জমিনের মধ্যবর্তী স্থান পূর্ণ করে দেয়। আর নামাজ হলো নূর (আলো)।',
    translationEn:
      'Cleanliness is half of faith. Alhamdulillah fills the scale, and SubhanAllah and Alhamdulillah fill what is between the heavens and the earth. And Prayer is light.',
    narratorBn: 'আবু মালিক আল-আশআরী (রা.)',
    narratorEn: 'Abu Malik al-Ashari (RA)',
    sourceBn: 'সহীহ মুসলিম, হাদিস ২২৩',
    sourceEn: 'Sahih Muslim 223',
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  {
    id: 'bukhari-6406',
    book: 'bukhari',
    topic: 'dhikr',
    arabic:
      'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    translationBn:
      'দুটি বাক্য উচ্চারণে অত্যন্ত সহজ, আমলনামার পাল্লায় অত্যন্ত ভারী এবং পরম করুণাময় আল্লাহর নিকট অতি প্রিয়: "সুবহানাল্লাহি ওয়া বিহামদিহি, সুবহানাল্লাহিল আযীম"।',
    translationEn:
      'Two phrases are light on the tongue, heavy on the scale, and beloved to the Most Merciful: SubhanAllahi wa bihamdihi, SubhanAllahil-Azim.',
    narratorBn: 'আবু হুরাইরা (রা.)',
    narratorEn: 'Abu Hurairah (RA)',
    sourceBn: 'সহীহ বুখারী, হাদিস ৬৪০৬ · সহীহ মুসলিম, হাদিস ২৬৯৪',
    sourceEn: 'Sahih al-Bukhari 6406 · Sahih Muslim 2694',
    gradeBn: 'সহীহ (মুত্তাফাকুন আলাইহি)',
    gradeEn: 'Sahih (Agreed Upon)',
  },
  {
    id: 'bukhari-6464',
    book: 'bukhari',
    topic: 'iman',
    arabic: 'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
    translationBn:
      'আল্লাহর নিকট সবচেয়ে প্রিয় আমল হলো সেটি, যা নিয়মিত করা হয়—যদিও তা পরিমাণে অল্প হয়।',
    translationEn:
      'The most beloved deeds to Allah are those done consistently, even if they are small.',
    narratorBn: 'আয়িশা (রা.)',
    narratorEn: 'Aisha (RA)',
    sourceBn: 'সহীহ বুখারী, হাদিস ৬৪৬৪ · সহীহ মুসলিম, হাদিস ৭৮৩',
    sourceEn: 'Sahih al-Bukhari 6464 · Sahih Muslim 783',
    gradeBn: 'সহীহ (মুত্তাফাকুন আলাইহি)',
    gradeEn: 'Sahih (Agreed Upon)',
  },
  {
    id: 'bukhari-13',
    book: 'bukhari',
    topic: 'character',
    arabic: 'لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبَّ لِنَفْسِهِ',
    translationBn:
      'তোমাদের কেউ প্রকৃত মুমিন হতে পারবে না, যতক্ষণ না সে তার ভাইয়ের জন্য তা-ই পছন্দ করে যা নিজের জন্য পছন্দ করে।',
    translationEn:
      'None of you truly believes until he loves for his brother what he loves for himself.',
    narratorBn: 'আনাস ইবনে মালিক (রা.)',
    narratorEn: 'Anas ibn Malik (RA)',
    sourceBn: 'সহীহ বুখারী, হাদিস ১৩ · সহীহ মুসলিম, হাদিস ৪৫',
    sourceEn: 'Sahih al-Bukhari 13 · Sahih Muslim 45',
    gradeBn: 'সহীহ (মুত্তাফাকুন আলাইহি)',
    gradeEn: 'Sahih (Agreed Upon)',
  },
  {
    id: 'bukhari-6018',
    book: 'bukhari',
    topic: 'character',
    arabic:
      'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ',
    translationBn:
      'যে ব্যক্তি আল্লাহ ও শেষ দিবসের প্রতি ঈমান রাখে, সে যেন উত্তম কথা বলে অথবা চুপ থাকে।',
    translationEn:
      'Whoever believes in Allah and the Last Day, let him speak good or remain silent.',
    narratorBn: 'আবু হুরাইরা (রা.)',
    narratorEn: 'Abu Hurairah (RA)',
    sourceBn: 'সহীহ বুখারী, হাদিস ৬০১৮ · সহীহ মুসলিম, হাদিস ৪৭',
    sourceEn: 'Sahih al-Bukhari 6018 · Sahih Muslim 47',
    gradeBn: 'সহীহ (মুত্তাফাকুন আলাইহি)',
    gradeEn: 'Sahih (Agreed Upon)',
  },
  {
    id: 'muslim-2588',
    book: 'muslim',
    topic: 'charity',
    arabic:
      'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا، وَمَا تَوَاضَعَ أَحَدٌ لِلَّهِ إِلَّا رَفَعَهُ اللَّهُ',
    translationBn:
      'সদকা কখনো সম্পদ কমায় না। ক্ষমাশীলতার মাধ্যমে আল্লাহ বান্দার সম্মান বাড়িয়ে দেন। আর যে ব্যক্তি আল্লাহর সন্তুষ্টির জন্য বিনয়ী হয়, আল্লাহ তার মর্যাদা উন্নীত করেন।',
    translationEn:
      'Charity never decreases wealth. No one forgives except that Allah increases their honor, and no one humbles themselves for Allah except that Allah raises them.',
    narratorBn: 'আবু হুরাইরা (রা.)',
    narratorEn: 'Abu Hurairah (RA)',
    sourceBn: 'সহীহ মুসলিম, হাদিস ২৫৮৮',
    sourceEn: 'Sahih Muslim 2588',
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  {
    id: 'tirmidhi-1956',
    book: 'tirmidhi',
    topic: 'charity',
    arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
    translationBn: 'তোমার ভাইয়ের মুখের দিকে তাকিয়ে মুচকি হাসাও তোমার জন্য একটি সদকা।',
    translationEn: 'Your smile in the face of your brother is charity for you.',
    narratorBn: 'আবু যর আল-গিফারী (রা.)',
    narratorEn: 'Abu Dharr al-Ghifari (RA)',
    sourceBn: 'জামে আত-তিরমিযী, হাদিস ১৯৫৬',
    sourceEn: "Jami' at-Tirmidhi 1956",
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  {
    id: 'muslim-2699',
    book: 'muslim',
    topic: 'knowledge',
    arabic:
      'وَمَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    translationBn:
      'যে ব্যক্তি দ্বীনি ইলম অর্জনের পথ অবলম্বন করে, আল্লাহ এর বিনিময়ে তার জন্য জান্নাতের পথ সহজ করে দেন।',
    translationEn:
      'Whoever takes a path in pursuit of knowledge, Allah makes easy for him a path to Paradise.',
    narratorBn: 'আবু হুরাইরা (রা.)',
    narratorEn: 'Abu Hurairah (RA)',
    sourceBn: 'সহীহ মুসলিম, হাদিস ২৬৯৯',
    sourceEn: 'Sahih Muslim 2699',
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  {
    id: 'muslim-2704',
    book: 'muslim',
    topic: 'dhikr',
    arabic:
      'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، فَإِنَّهَا كَنْزٌ مِنْ كُنُوزِ الْجَنَّةِ',
    translationBn:
      '"লা হাওলা ওয়ালা কুওয়াতা ইল্লা বিল্লাহ" বেশি বেশি পড়ো, কেননা এটি জান্নাতের ভান্ডারসমূহের একটি ভান্ডার।',
    translationEn:
      'Recite "La hawla wa la quwwata illa billah", for it is one of the treasures of Paradise.',
    narratorBn: 'আবু মূসা আল-আশআরী (রা.)',
    narratorEn: 'Abu Musa al-Ashari (RA)',
    sourceBn: 'সহীহ বুখারী, হাদিস ৬৪০৯ · সহীহ মুসলিম, হাদিস ২৭০৪',
    sourceEn: 'Sahih al-Bukhari 6409 · Sahih Muslim 2704',
    gradeBn: 'সহীহ (মুত্তাফাকুন আলাইহি)',
    gradeEn: 'Sahih (Agreed Upon)',
  },
  {
    id: 'bukhari-6114',
    book: 'bukhari',
    topic: 'character',
    arabic:
      'لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ',
    translationBn:
      'প্রকৃত শক্তিশালী সেই নয় যে কুস্তিতে অন্যকে হারিয়ে দেয়; বরং প্রকৃত শক্তিশালী সেই ব্যক্তি যে রাগের সময় নিজেকে সংযত রাখতে পারে।',
    translationEn:
      'The strong person is not the one who overcomes others in wrestling, but the one who controls himself when angry.',
    narratorBn: 'আবু হুরাইরা (রা.)',
    narratorEn: 'Abu Hurairah (RA)',
    sourceBn: 'সহীহ বুখারী, হাদিস ৬১১৪ · সহীহ মুসলিম, হাদিস ২৬০৯',
    sourceEn: 'Sahih al-Bukhari 6114 · Sahih Muslim 2609',
    gradeBn: 'সহীহ (মুত্তাফাকুন আলাইহি)',
    gradeEn: 'Sahih (Agreed Upon)',
  },
  // Sunan Abi Dawud (Sihah Sittah Book 3)
  {
    id: 'abudawud-4800',
    book: 'abudawud',
    topic: 'character',
    arabic:
      'أَنَا زَعِيمٌ بِبَيْتٍ فِي رَبَضِ الْجَنَّةِ لِمَنْ تَرَكَ الْمِرَاءَ وَإِنْ كَانَ مُحِقًّا، وَبِبَيْتٍ فِي وَسَطِ الْجَنَّةِ لِمَنْ تَرَكَ الْكَذِبَ وَإِنْ كَانَ مَازِحًا، وَبِبَيْتٍ فِي أَعْلَى الْجَنَّةِ لِمَنْ حَسَّنَ خُلُقَهُ',
    translationBn:
      'আমি জান্নাতের পাশে একটি ঘরের জিম্মাদার সেই ব্যক্তির জন্য যে ন্যায়সঙ্গত হওয়া সত্ত্বেও ঝগড়া পরিহার করে; জান্নাতের মধ্যভাগে একটি ঘরের জিম্মাদার যে ঠাট্টাচ্ছলেও মিথ্যা ছাড়ে; আর জান্নাতের সর্বোচ্চ স্তরে ঘরের জিম্মাদার যার চরিত্র সুন্দর।',
    translationEn:
      'I guarantee a house in the surroundings of Paradise for one who avoids arguing even when right, in the middle of Paradise for one who abandons lying even when joking, and in the highest Paradise for one with noble character.',
    narratorBn: 'আবু উমামাহ (রা.)',
    narratorEn: 'Abu Umamah (RA)',
    sourceBn: 'সুনানে আবু দাউদ, হাদিস ৪৮০০',
    sourceEn: 'Sunan Abi Dawud 4800',
    gradeBn: 'হাসান (সহীহ)',
    gradeEn: 'Hasan (Authentic)',
  },
  {
    id: 'abudawud-864',
    book: 'abudawud',
    topic: 'salah',
    arabic:
      'إِنَّ أَوَّلَ مَا يُحَاسَبُ بِهِ الْعَبْدُ يَوْمَ الْقِيَامَةِ مِنْ عَمَلِهِ صَلَاتُهُ، فَإِنْ صَلَحَتْ فَقَدْ أَفْلَحَ وَأَنْجَحَ',
    translationBn:
      'কিয়ামতের দিন বান্দার আমলসমূহের মধ্যে সর্বপ্রথম তার নামাজের হিসাব নেওয়া হবে। যদি নামাজ ঠিক থাকে তবে সে সফলকাম ও নাজাতপ্রাপ্ত হবে।',
    translationEn:
      'The very first deed a servant will be accounted for on the Day of Resurrection is his prayer; if it is sound, he has succeeded and prospered.',
    narratorBn: 'আবু হুরাইরা (রা.)',
    narratorEn: 'Abu Hurairah (RA)',
    sourceBn: 'সুনানে আবু দাউদ, হাদিস ৮৬৪ · তিরমিযী ৪১৩',
    sourceEn: "Sunan Abi Dawud 864 · Jami' at-Tirmidhi 413",
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  {
    id: 'abudawud-4941',
    book: 'abudawud',
    topic: 'charity',
    arabic:
      'الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمَنُ، ارْحَمُوا مَنْ فِي الأَرْضِ يَرْحَمْكُمْ مَنْ فِي السَّمَاءِ',
    translationBn:
      'দয়াশীলদের ওপর পরম করুণাময় আল্লাহ দয়া করেন। তোমরা জমিনবাসীদের প্রতি দয়া করো, তবে আসমানবাসী (আল্লাহ) তোমাদের প্রতি দয়া করবেন।',
    translationEn:
      'The merciful are shown mercy by the Most Merciful. Show mercy to those on earth, and the One above the heavens will show mercy to you.',
    narratorBn: 'আবদুল্লাহ ইবনে আমর (রা.)',
    narratorEn: 'Abdullah ibn Amr (RA)',
    sourceBn: 'সুনানে আবু দাউদ, হাদিস ৪৯৪১ · তিরমিযী ১৯২৪',
    sourceEn: "Sunan Abi Dawud 4941 · Jami' at-Tirmidhi 1924",
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  // Jami' at-Tirmidhi (Sihah Sittah Book 4)
  {
    id: 'tirmidhi-2910',
    book: 'tirmidhi',
    topic: 'quran',
    arabic:
      'مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا، لَا أَقُولُ الم حَرْفٌ وَلَكِنْ أَلِفٌ حَرْفٌ وَلَامٌ حَرْفٌ وَمِيمٌ حَرْفٌ',
    translationBn:
      'যে ব্যক্তি আল্লাহর কিতাবের একটি হরফ পড়বে, সে এর বিনিময়ে একটি নেকী পাবে, আর প্রতিটি নেকী দশ গুণ বৃদ্ধি করা হয়। আমি বলি না "আলিফ-লাম-মীম" একটি হরফ; বরং আলিফ একটি হরফ, লাম একটি হরফ এবং মীম একটি হরফ।',
    translationEn:
      'Whoever recites a letter from the Book of Allah receives a good deed, and a good deed is multiplied tenfold. I do not say Alif-Lam-Mim is one letter; rather Alif is a letter, Lam is a letter, and Mim is a letter.',
    narratorBn: 'আবদুল্লাহ ইবনে মাসউদ (রা.)',
    narratorEn: 'Abdullah ibn Mas’ud (RA)',
    sourceBn: 'জামে আত-তিরমিযী, হাদিস ২৯১০',
    sourceEn: "Jami' at-Tirmidhi 2910",
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  {
    id: 'tirmidhi-1899',
    book: 'tirmidhi',
    topic: 'family',
    arabic: 'رِضَى الرَّبِّ فِي رِضَى الْوَالِدِ، وَسَخَطُ الرَّبِّ فِي سَخَطِ الْوَالِدِ',
    translationBn:
      'পিতার সন্তুষ্টিতে প্রতিপালকের সন্তুষ্টি এবং পিতার অসন্তুষ্টিতে প্রতিপালকের অসন্তুষ্টি নিহিত।',
    translationEn:
      'The pleasure of the Lord lies in the pleasure of the parent, and the displeasure of the Lord lies in the displeasure of the parent.',
    narratorBn: 'আবদুল্লাহ ইবনে আমর (রা.)',
    narratorEn: 'Abdullah ibn Amr (RA)',
    sourceBn: 'জামে আত-তিরমিযী, হাদিস ১৮৯৯',
    sourceEn: "Jami' at-Tirmidhi 1899",
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  // Sunan an-Nasa'i (Sihah Sittah Book 5)
  {
    id: 'nasai-3104',
    book: 'nasai',
    topic: 'family',
    arabic: 'فَالْزَمْهَا، فَإِنَّ الْجَنَّةَ تَحْتَ رِجْلَيْهَا',
    translationBn:
      'তোমার মায়ের খেদমতে লেগে থাকো; কেননা জান্নাত তাঁর পায়ের নিচে অবস্থিত।',
    translationEn:
      'Stay devoted in the service of your mother, for verily Paradise lies beneath her feet.',
    narratorBn: 'জাহিমাহ আস-সুলামী (রা.)',
    narratorEn: 'Jahimah as-Sulami (RA)',
    sourceBn: 'সুনানে নাসাঈ, হাদিস ৩১০৪',
    sourceEn: "Sunan an-Nasa'i 3104",
    gradeBn: 'হাসান সহীহ',
    gradeEn: 'Hasan Sahih',
  },
  {
    id: 'nasai-1297',
    book: 'nasai',
    topic: 'dhikr',
    arabic:
      'مَنْ صَلَّى عَلَيَّ صَلَاةً وَاحِدَةً صَلَّى اللَّهُ عَلَيْهِ عَشْرَ صَلَوَاتٍ وَحُطَّتْ عَنْهُ عَشْرُ خَطِيئَاتٍ وَرُفِعَتْ لَهُ عَشْرُ دَرَجَاتٍ',
    translationBn:
      'যে ব্যক্তি আমার ওপর একবার দরুদ পাঠ করবে, আল্লাহ তার ওপর দশবার রহমত বর্ষণ করবেন, তার দশটি গুনাহ ক্ষমা করবেন এবং তার দশটি মর্যাদা বৃদ্ধি করবেন।',
    translationEn:
      'Whoever sends blessings upon me once, Allah sends blessings upon him ten times, erases ten sins from him, and raises him ten degrees.',
    narratorBn: 'আনাস ইবনে মালিক (রা.)',
    narratorEn: 'Anas ibn Malik (RA)',
    sourceBn: 'সুনানে নাসাঈ, হাদিস ১২৯৭',
    sourceEn: "Sunan an-Nasa'i 1297",
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
  // Sunan Ibn Majah (Sihah Sittah Book 6)
  {
    id: 'ibnmajah-224',
    book: 'ibnmajah',
    topic: 'knowledge',
    arabic: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ',
    translationBn: 'প্রত্যেক মুসলিমের ওপর প্রয়োজনীয় দ্বীনি ইলম অর্জন করা ফরজ।',
    translationEn: 'Seeking beneficial knowledge is an obligation upon every Muslim.',
    narratorBn: 'আনাস ইবনে মালিক (রা.)',
    narratorEn: 'Anas ibn Malik (RA)',
    sourceBn: 'সুনানে ইবনে মাজাহ, হাদিস ২২৪',
    sourceEn: 'Sunan Ibn Majah 224',
    gradeBn: 'হাসান / সহীহ',
    gradeEn: 'Hasan / Sahih',
  },
  {
    id: 'ibnmajah-4251',
    book: 'ibnmajah',
    topic: 'iman',
    arabic:
      'كُلُّ بَنِي آدَمَ خَطَّاءٌ وَخَيْرُ الْخَطَّائِينَ التَّوَّابُونَ',
    translationBn:
      'প্রত্যেক আদম সন্তানই ভুলকারী, আর ভুলকারীদের মধ্যে সর্বোত্তম হলো যারা বেশি বেশি তওবা করে।',
    translationEn:
      'Every child of Adam makes mistakes, and the best of those who err are those who sincerely repent.',
    narratorBn: 'আনাস ইবনে মালিক (রা.)',
    narratorEn: 'Anas ibn Malik (RA)',
    sourceBn: 'সুনানে ইবনে মাজাহ, হাদিস ৪২৫১ · তিরমিযী ২৪৯৯',
    sourceEn: "Sunan Ibn Majah 4251 · Jami' at-Tirmidhi 2499",
    gradeBn: 'হাসান',
    gradeEn: 'Hasan',
  },
  // Riyad as-Salihin
  {
    id: 'riyad-27',
    book: 'riyad',
    topic: 'iman',
    arabic:
      'عَجَبًا لِأَمْرِ الْمُؤْمِنِ إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْرًا لَهُ',
    translationBn:
      'মুমিনের বিষয়টি কতই না বিস্ময়কর! তার প্রতিটি কাজই কল্যাণকর: সুখ এলে সে শুকরিয়া আদায় করে, তা তার জন্য কল্যাণকর হয়; আর বিপদ এলে সে ধৈর্য ধরে, তাও তার জন্য কল্যাণকর হয়।',
    translationEn:
      'How wonderful is the affair of the believer! All of it is good: if prosperity reaches him, he is grateful and that is good for him; if hardship befalls him, he is patient and that is good for him.',
    narratorBn: 'সুহাইব আর-রূমী (রা.)',
    narratorEn: 'Suhayb ar-Rumi (RA)',
    sourceBn: 'রিয়াদুস সালিহীন, হাদিস ২৭ · সহীহ মুসলিম ২৯৯৯',
    sourceEn: 'Riyad as-Salihin 27 · Sahih Muslim 2999',
    gradeBn: 'সহীহ',
    gradeEn: 'Sahih',
  },
];

export function getDailyFeaturedHadith(date: Date = new Date()): HadithEntry {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return VERIFIED_HADITHS[dayOfYear % VERIFIED_HADITHS.length];
}
