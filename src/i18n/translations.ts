import type { Locale } from '../shared/validation';

export interface Translations {
  brand: {
    name: string;
    arabic: string;
    bangla: string;
    descriptor: string;
    tagline: string;
    introLine: string;
  };
  nav: {
    home: string;
    quran: string;
    audio: string;
    amal: string;
    more: string;
    readQuranCta: string;
  };
  common: {
    guestMode: string;
    privateLocalOnly: string;
    offlineBanner: string;
    back: string;
    retry: string;
    save: string;
    cancel: string;
    delete: string;
    confirm: string;
    search: string;
    loading: string;
    open: string;
    pendingVerification: string;
    activeLive: string;
    verified: string;
    lightTheme: string;
    darkTheme: string;
    language: string;
    settings: string;
    viewAll: string;
  };
  home: {
    greeting: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    continueReadingTitle: string;
    continueReadingEmpty: string;
    continueReadingAction: string;
    nearbyMosquesTitle: string;
    nearbyMosquesDesc: string;
    nearbyMosquesAction: string;
    amalSummaryTitle: string;
    amalSummaryDesc: string;
    amalOpenAction: string;
    quickToolsTitle: string;
    roadmapTitle: string;
    roadmapSubtitle: string;
    integrityNoticeTitle: string;
    integrityNoticeBody: string;
  };
  quran: {
    title: string;
    subtitle: string;
    statusTitle: string;
    statusBody: string;
    settingsTitle: string;
    arabicSizeLabel: string;
    translationSizeLabel: string;
    readingModeLabel: string;
    modeBoth: string;
    modeArabicOnly: string;
    modeTranslation: string;
    typographyPreviewTitle: string;
    typographyPreviewNotice: string;
    sampleNonScriptureLabel: string;
    sampleArabicPhrase: string;
    sampleTranslationMeaning: string;
    plannedCapabilitiesTitle: string;
    plannedCapabilities: string[];
    checkProvenanceBtn: string;
  };
  audio: {
    title: string;
    subtitle: string;
    statusTitle: string;
    statusBody: string;
    preferencesTitle: string;
    repeatModeLabel: string;
    repeatNone: string;
    repeatAyah: string;
    repeatSurah: string;
    speedLabel: string;
    lowDataLabel: string;
    lowDataDesc: string;
    followAlongPolicyTitle: string;
    followAlongPolicyBody: string;
    rightsPolicyTitle: string;
    rightsPolicyBody: string;
  };
  amal: {
    title: string;
    subtitle: string;
    privacyBanner: string;
    todayProgress: string;
    completedCount: string;
    addHabitPlaceholder: string;
    addHabitButton: string;
    emptyHabits: string;
    resetTodayButton: string;
    respectfulNote: string;
    categories: {
      salah: string;
      quran: string;
      dhikr: string;
      custom: string;
    };
  };
  more: {
    title: string;
    subtitle: string;
    worshipToolsTitle: string;
    libraryToolsTitle: string;
    appFoundationTitle: string;
    items: {
      mosques: { title: string; desc: string };
      prayer: { title: string; desc: string };
      qibla: { title: string; desc: string };
      learn: { title: string; desc: string };
      hadith: { title: string; desc: string };
      tafsir: { title: string; desc: string };
      dua: { title: string; desc: string };
      ramadan: { title: string; desc: string };
      zakat: { title: string; desc: string };
      provenance: { title: string; desc: string };
      designSystem: { title: string; desc: string };
      settings: { title: string; desc: string };
    };
  };
  mosques: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    searchButton: string;
    useLocationButton: string;
    locating: string;
    locationPrivacyNote: string;
    quickCitiesLabel: string;
    resultsTitle: string;
    mapLinksTitle: string;
    openInMaps: string;
    emptyTitle: string;
    emptyBody: string;
    offlineError: string;
    locationDenied: string;
    locationUnsupported: string;
    sourceAttribution: string;
  };
  provenance: {
    title: string;
    subtitle: string;
    policySummary: string;
    sourceLabel: string;
    editionLabel: string;
    licenseLabel: string;
    commandLabel: string;
  };
  designSystem: {
    title: string;
    subtitle: string;
    paletteTitle: string;
    typographyTitle: string;
    statesTitle: string;
    loadingStateLabel: string;
    emptyStateLabel: string;
    errorStateLabel: string;
    offlineStateLabel: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearanceTitle: string;
    languageLabel: string;
    themeLabel: string;
    savedCityLabel: string;
    savedCityPlaceholder: string;
    backupTitle: string;
    backupDesc: string;
    exportButton: string;
    importButton: string;
    clearDataTitle: string;
    clearDataDesc: string;
    clearDataButton: string;
    clearConfirmTitle: string;
    clearConfirmBody: string;
    exportSuccess: string;
    importSuccess: string;
    importError: string;
    clearSuccess: string;
    freeTierTitle: string;
    freeTierBody: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  bn: {
    brand: {
      name: 'NOOR',
      arabic: 'نُور',
      bangla: 'নূর',
      descriptor: 'The Islamic Companion',
      tagline: 'কোরআন পড়ুন, শুনুন, শিখুন—ইসলামি জীবন গুছিয়ে নিন।',
      introLine: 'সাধারণ মুসলিমদের জন্য গেস্ট-ফার্স্ট কোরআন ও ইসলামিক জীবনযাপনের বিশ্বস্ত সঙ্গী।',
    },
    nav: {
      home: 'হোম',
      quran: 'কোরআন',
      audio: 'অডিও',
      amal: 'আমল',
      more: 'আরও',
      readQuranCta: 'কোরআন পড়ুন',
    },
    common: {
      guestMode: 'গেস্ট মোড সক্রিয়',
      privateLocalOnly: 'আপনার ডিভাইসেই সংরক্ষিত',
      offlineBanner: 'আপনি এখন অফলাইনে আছেন। লোকাল ডেটা ও সংরক্ষিত সেটিংস স্বাভাবিকভাবে কাজ করবে।',
      back: 'ফিরে যান',
      retry: 'আবার চেষ্টা করুন',
      save: 'সংরক্ষণ করুন',
      cancel: 'বাতিল',
      delete: 'মুছে ফেলুন',
      confirm: 'নিশ্চিত করুন',
      search: 'খুঁজুন',
      loading: 'লোড হচ্ছে...',
      open: 'খুলুন',
      pendingVerification: 'যাচাই প্রক্রিয়াধীন',
      activeLive: 'সক্রিয়',
      verified: 'যাচাইকৃত',
      lightTheme: 'লাইট থিম',
      darkTheme: 'ডার্ক থিম',
      language: 'ভাষা',
      settings: 'সেটিংস',
      viewAll: 'সব দেখুন',
    },
    home: {
      greeting: 'আসসালামু আলাইকুম',
      heroTitle: 'শান্ত, নির্ভুল ও নিরবচ্ছিন্ন কোরআন পাঠের সঙ্গী',
      heroSubtitle:
        'কোরআন পাঠ, বিশুদ্ধ তিলাওয়াত, নামাজের সময়সূচি, দোয়া-হাদিস ও দৈনন্দিন আমলের জন্য সম্পূর্ণ ব্যক্তিগত ও সহজ ইসলামিক অ্যাপ।',
      primaryCta: 'কোরআন পড়ুন',
      secondaryCta: 'কাছাকাছি মসজিদ খুঁজুন',
      continueReadingTitle: 'সর্বশেষ পাঠ',
      continueReadingEmpty:
        'আপনার সর্বশেষ পঠিত সূরা, আয়াত ও পৃষ্ঠা এখানে স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকবে।',
      continueReadingAction: 'কোরআন শুরু করুন',
      nearbyMosquesTitle: 'কাছাকাছি মসজিদ ও নামাজের স্থান',
      nearbyMosquesDesc:
        'আপনার এলাকা বা বর্তমান অবস্থানের আশপাশের মসজিদ ও নামাজের স্থান সহজেই খুঁজে বের করুন।',
      nearbyMosquesAction: 'মসজিদ খুঁজুন',
      amalSummaryTitle: 'আজকের ব্যক্তিগত আমল',
      amalSummaryDesc: 'সম্পূর্ণ ব্যক্তিগতভাবে আপনার দৈনন্দিন নামাজ ও আমলের হিসাব রাখুন।',
      amalOpenAction: 'আমল ও কাজা হিসাব',
      quickToolsTitle: 'ইসলামিক টুলস ও সেবা',
      roadmapTitle: 'নূর-এর সকল সুবিধা',
      roadmapSubtitle: 'দৈনন্দিন ইবাদত ও কোরআন চর্চার প্রয়োজনীয় সকল সুবিধা এক জায়গায়।',
      integrityNoticeTitle: 'বিশুদ্ধতার অঙ্গীকার',
      integrityNoticeBody:
        'কোরআন, হাদিস, তাফসির ও দোয়ার প্রতিটি অংশ প্রামাণ্য ও নির্ভরযোগ্য উৎস থেকে সংকলিত।',
    },
    quran: {
      title: 'কোরআন রিডার',
      subtitle: 'অ্যাকাউন্ট ছাড়াই পঠনযোগ্য, শান্ত এবং আরবি RTL ও হরকত-নির্ভুল রিডিং অভিজ্ঞতা।',
      statusTitle: 'সম্পূর্ণ ১১৪ সূরা কোরআন শরীফ',
      statusBody:
        'সূরা, পারা কিংবা মুসহাফ পৃষ্ঠা অনুযায়ী শান্ত ও নির্ভুলভাবে তিলাওয়াত করুন, সাথে বাংলা ও ইংরেজি অনুবাদ।',
      settingsTitle: 'রিডিং প্রিফারেন্স',
      arabicSizeLabel: 'আরবি ফন্ট সাইজ',
      translationSizeLabel: 'অনুবাদ ফন্ট সাইজ',
      readingModeLabel: 'পড়ার ধরন',
      modeBoth: 'আরবি + অনুবাদ',
      modeArabicOnly: 'শুধু আরবি',
      modeTranslation: 'অনুবাদ ফোকাস',
      typographyPreviewTitle: 'আরবি ও বাংলা-ইংরেজি ফন্ট প্রিভিউ',
      typographyPreviewNotice:
        'ফন্টের স্পষ্টতা যাচাইয়ের জন্য একটি সাধারণ আরবি সম্ভাষণ।',
      sampleNonScriptureLabel: 'ফন্ট নমুনা',
      sampleArabicPhrase: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
      sampleTranslationMeaning: 'আপনার ওপর শান্তি, আল্লাহর রহমত ও বরকত বর্ষিত হোক।',
      plannedCapabilitiesTitle: 'উল্লেখযোগ্য সুবিধাসমূহ',
      plannedCapabilities: [
        '১১৪ সূরা, ৩০ পারা ও ৬০৪ মুসহাফ পৃষ্ঠা নেভিগেশন',
        'নূরানী হাফেজী, ইন্দো-পাক ও উসমানি স্ক্রিপ্ট এবং বাংলা ও ইংরেজি অনুবাদ',
        'দ্রুত সার্চ ও অফলাইন পাঠের সুবিধা',
        'বুকমার্ক, সর্বশেষ পাঠ ও ব্যক্তিগত নোট সংরক্ষণ',
      ],
      checkProvenanceBtn: 'তথ্যসূত্র দেখুন',
    },
    audio: {
      title: 'কোরআন অডিও ও তিলাওয়াত',
      subtitle: 'প্রখ্যাত ক্বারীদের তিলাওয়াত ও নিয়ন্ত্রিত প্লেব্যাক সেটিংস।',
      statusTitle: 'কোরআন তিলাওয়াত লাইব্রেরি',
      statusBody:
        'প্রখ্যাত ক্বারীদের কণ্ঠে সম্পূর্ণ ১১৪ সূরা শুনুন এবং প্রিয় সূরাগুলো অফলাইনে সংরক্ষণ করুন।',
      preferencesTitle: 'অডিও প্লেব্যাক সেটিংস (ডিভাইসে সংরক্ষিত)',
      repeatModeLabel: 'পুনরাবৃত্তি (Repeat)',
      repeatNone: 'বন্ধ',
      repeatAyah: 'নির্দিষ্ট আয়াত',
      repeatSurah: 'সম্পূর্ণ সূরা',
      speedLabel: 'প্লেব্যাক গতি',
      lowDataLabel: 'লো-ডেটা মোড',
      lowDataDesc: 'ধীর ইন্টারনেট ও মোবাইল ডেটা সাশ্রয়ের জন্য অগ্রাধিকার দেবে।',
      followAlongPolicyTitle: 'আয়াত ফলো-অ্যালাং নীতি',
      followAlongPolicyBody:
        'কেবলমাত্র যাচাইকৃত টাইমস্ট্যাম্প ডেটা থাকলেই চলমান আয়াত হাইলাইট হবে। কখনো অনুমানভিত্তিক হাইলাইট দেখানো হবে না।',
      rightsPolicyTitle: 'ডাউনলোড ও লাইসেন্স নীতি',
      rightsPolicyBody:
        'অফলাইন ডাউনলোড বাটন শুধুমাত্র সেই রেকর্ডিংগুলোতেই সক্রিয় হবে যেগুলোর স্পষ্ট ডাউনলোড অনুমতি রয়েছে।',
    },
    amal: {
      title: 'ব্যক্তিগত আমল ট্র্যাকার',
      subtitle: 'প্রতিদিনের ইবাদত ও ভালো অভ্যাসগুলো শান্তভাবে নিজের জন্য গুছিয়ে রাখুন।',
      privacyBanner:
        'আপনার আমলের তথ্য সম্পূর্ণ ব্যক্তিগত এবং কেবল এই ডিভাইসেই থাকে। এটি কেবল আত্ম-অনুশীলনের সহায়ক; কখনো পাবলিক করা হয় না।',
      todayProgress: 'আজকের অগ্রগতি',
      completedCount: 'সম্পন্ন',
      addHabitPlaceholder: 'নতুন ব্যক্তিগত আমল বা অভ্যাস যোগ করুন...',
      addHabitButton: 'যোগ করুন',
      emptyHabits: 'আপনার তালিকায় এখনো কোনো আমল নেই। উপরে একটি নতুন আমল যোগ করুন।',
      resetTodayButton: 'আজকের টিক রিসেট করুন',
      respectfulNote:
        'কোনো দিন বাদ পড়লে দুশ্চিন্তা করবেন না—নতুন করে শুরু করাই ইবাদতের সৌন্দর্য।',
      categories: {
        salah: 'নামাজ',
        quran: 'কোরআন',
        dhikr: 'যিকির ও দোয়া',
        custom: 'ব্যক্তিগত',
      },
    },
    more: {
      title: 'সকল ইসলামিক সেবা',
      subtitle: 'নামাজের সময়, কিবলা, মসজিদ, হাদিস, তাফসির, দোয়া, রমজান, যাকাত ও সেটিংস।',
      worshipToolsTitle: 'নামাজ, কিবলা ও দৈনন্দিন ইবাদত',
      libraryToolsTitle: 'শিক্ষা ও ইসলামিক লাইব্রেরি',
      appFoundationTitle: 'অ্যাকাউন্ট ও অ্যাপ সেটিংস',
      items: {
        mosques: {
          title: 'কাছাকাছি মসজিদ',
          desc: 'আপনার এলাকা বা বর্তমান অবস্থানের আশপাশের মসজিদ ও নামাজের স্থান খুঁজুন।',
        },
        prayer: {
          title: 'নামাজের সময়সূচি',
          desc: 'আপনার শহর অনুযায়ী ৫ ওয়াক্ত নামাজ, সেহরি, ইফতার ও তাহাজ্জুদের সময়।',
        },
        qibla: {
          title: 'কিবলা দিকনির্দেশনা',
          desc: 'কাবা শরীফের সঠিক দিক ও দূরত্ব—লাইভ কম্পাস ও ডিগ্রি নির্দেশনাসহ।',
        },
        learn: {
          title: 'নূরানী কায়দা ও তাজবিদ',
          desc: 'আরবি ২৯ হরফ, হারাকাত, মাখরাজ, তাজবিদ ও ব্যক্তিগত ভয়েস অনুশীলন।',
        },
        hadith: {
          title: 'হাদিস সংকলন',
          desc: 'দৈনন্দিন জীবনের বাছাইকৃত সহীহ হাদিস—আরবি, বাংলা ও ইংরেজি অনুবাদসহ।',
        },
        tafsir: {
          title: 'তাফসির ও ব্যাখ্যা',
          desc: 'গুরুত্বপূর্ণ সূরা ও আয়াতের প্রামাণ্য তাফসির সারসংক্ষেপ ও শিক্ষা।',
        },
        dua: {
          title: 'দোয়া ও সকাল-সন্ধ্যার যিকির',
          desc: 'মাসনুন দোয়া, রাব্বানা দোয়া, সকাল-সন্ধ্যার যিকির ও জপ কাউন্টার।',
        },
        ramadan: {
          title: 'রমজান ও রোজা',
          desc: 'সেহরি ও ইফতারের সময়সূচি, ইফতারের দোয়া এবং ব্যক্তিগত রোজা ট্র্যাকার।',
        },
        zakat: {
          title: 'যাকাত ক্যালকুলেটর',
          desc: 'স্বর্ণ ও রৌপ্য নিসাব অনুযায়ী গোপন ও সহজ যাকাত হিসাব।',
        },
        provenance: {
          title: 'তথ্যসূত্র',
          desc: 'ব্যবহৃত কুরআন ও ধর্মীয় উৎসসমূহের সংক্ষিপ্ত তালিকা।',
        },
        designSystem: {
          title: 'থিম ও টাইপোগ্রাফি',
          desc: 'অ্যাপের রঙ ও ফন্ট প্রদর্শনী।',
        },
        settings: {
          title: 'অ্যাকাউন্ট, ব্যাকআপ ও সেটিংস',
          desc: 'Google লগইন, ভাষা, থিম, কোরআন লিপি, অফলাইন ক্যাশ ও ডেটা ব্যাকআপ।',
        },
      },
    },
    mosques: {
      title: 'কাছাকাছি মসজিদ',
      subtitle:
        'শহর বা এলাকার নাম লিখে অথবা আপনার বর্তমান অবস্থান ব্যবহার করে আশপাশের মসজিদ ও নামাজের স্থান খুঁজুন।',
      inputLabel: 'শহর বা এলাকার নাম',
      inputPlaceholder: 'যেমন: ধানমন্ডি ঢাকা, চট্টগ্রাম, সিলেট, লন্ডন...',
      searchButton: 'মসজিদ খুঁজুন',
      useLocationButton: 'আমার বর্তমান অবস্থান ব্যবহার করুন',
      locating: 'অবস্থান নেওয়া হচ্ছে...',
      locationPrivacyNote:
        'আপনি বাটনে চাপ না দেওয়া পর্যন্ত আপনার অবস্থান নেওয়া হয় না এবং তা কোথাও সংরক্ষণ করা হয় না।',
      quickCitiesLabel: 'জনপ্রিয় শহর',
      resultsTitle: 'আশপাশের মসজিদের তালিকা',
      mapLinksTitle: 'সরাসরি ম্যাপ লিংক',
      openInMaps: 'ম্যাপে দেখুন',
      emptyTitle: 'এলাকা লিখে অনুসন্ধান শুরু করুন',
      emptyBody:
        'ওপরের বক্সে আপনার শহর বা এলাকার নাম লিখুন অথবা "আমার বর্তমান অবস্থান ব্যবহার করুন" বাটনে ক্লিক করুন।',
      offlineError: 'আপনি বর্তমানে অফলাইনে আছেন। কাছাকাছি মসজিদ খুঁজতে ইন্টারনেট সংযোগ প্রয়োজন।',
      locationDenied:
        'অবস্থানের অনুমতি পাওয়া যায়নি। কোনো সমস্যা নেই—ওপরে ম্যানুয়ালি আপনার শহর বা এলাকার নাম লিখে খুঁজুন।',
      locationUnsupported:
        'এই ব্রাউজারে লোকেশন সেন্সর সমর্থিত নয়। অনুগ্রহ করে ম্যানুয়ালি এলাকার নাম লিখুন।',
      sourceAttribution: 'মানচিত্রের তথ্য অনুযায়ী প্রদর্শিত',
    },
    provenance: {
      title: 'তথ্যসূত্র ও সংস্করণ',
      subtitle: 'নূর-এ ব্যবহৃত কোরআন, অনুবাদ, তিলাওয়াত ও ধর্মীয় উৎসের বিবরণ।',
      policySummary: 'সকল ধর্মীয় পাঠ প্রামাণ্য ও নির্ভরযোগ্য উৎস থেকে সংকলিত।',
      sourceLabel: 'উৎস',
      editionLabel: 'সংস্করণ',
      licenseLabel: 'অধিকার',
      commandLabel: 'ধাপ',
    },
    designSystem: {
      title: 'থিম ও টাইপোগ্রাফি',
      subtitle: 'নূর-এর রঙ ও বাংলা-ইংরেজি-আরবি ফন্ট প্রদর্শনী।',
      paletteTitle: 'রঙের প্যালেট',
      typographyTitle: 'টাইপোগ্রাফি ও আরবি লিপি',
      statesTitle: 'স্ট্যান্ডার্ড অবস্থা',
      loadingStateLabel: 'লোডিং',
      emptyStateLabel: 'খালি অবস্থা',
      errorStateLabel: 'ত্রুটি',
      offlineStateLabel: 'অফলাইন',
    },
    settings: {
      title: 'অ্যাকাউন্ট ও সেটিংস',
      subtitle: 'আপনার অ্যাকাউন্ট, ভাষা, থিম, কোরআন লিপি ও ব্যক্তিগত ডেটার পূর্ণ নিয়ন্ত্রণ।',
      appearanceTitle: 'ভাষা ও প্রদর্শন',
      languageLabel: 'অ্যাপের ভাষা',
      themeLabel: 'কালার থিম',
      savedCityLabel: 'পছন্দের শহর (নামাজের সময় ও মসজিদের জন্য)',
      savedCityPlaceholder: 'যেমন: ঢাকা, বাংলাদেশ',
      backupTitle: 'ডেটা ব্যাকআপ ও রিস্টোর',
      backupDesc:
        'আপনার সব সেটিংস, নামাজ-কাজা ও আমলের তথ্য ফাইল হিসেবে সংরক্ষণ করুন অথবা অন্য ডিভাইসে ফিরিয়ে আনুন।',
      exportButton: 'ব্যাকআপ ডাউনলোড করুন',
      importButton: 'ব্যাকআপ ইমপোর্ট করুন',
      clearDataTitle: 'সব লোকাল ডেটা মুছে ফেলুন',
      clearDataDesc: 'এই ডিভাইসে সংরক্ষিত আপনার সব ব্যক্তিগত আমল, পছন্দ ও সেটিংস স্থায়ীভাবে মুছে যাবে।',
      clearDataButton: 'সব ডেটা রিসেট করুন',
      clearConfirmTitle: 'সব লোকাল ডেটা মুছে ফেলবেন?',
      clearConfirmBody:
        'মুছে ফেলার আগে চাইলে একটি ব্যাকআপ সংরক্ষণ করে নিতে পারেন। এই কাজটি আর ফিরিয়ে আনা যাবে না।',
      exportSuccess: 'আপনার ব্যক্তিগত ডেটার ব্যাকআপ ডাউনলোড হয়েছে।',
      importSuccess: 'ব্যাকআপ ফাইল সফলভাবে রিস্টোর হয়েছে।',
      importError: 'ব্যাকআপ ফাইলটি সঠিক ফরম্যাটে নেই।',
      clearSuccess: 'সব লোকাল ডেটা নিরাপদে মুছে ফেলা হয়েছে।',
      freeTierTitle: 'সম্পূর্ণ ফ্রি ব্যবহার ও গোপনীয়তা',
      freeTierBody:
        'নূর (NOOR) বর্তমানে সবার জন্য সম্পূর্ণ ফ্রি। ভবিষ্যতে চাইলে অতিরিক্ত প্রিমিয়াম সুবিধা যুক্ত হতে পারে, তবে বর্তমানে কোনো পেইড সাবস্ক্রিপশন চালু নেই—সব সুবিধা বিনামূল্যে ব্যবহার করা যাচ্ছে। আপনার ব্যক্তিগত আমল ও নামাজের হিসাব সম্পূর্ণ গোপন থাকে।',
    },
  },
  en: {
    brand: {
      name: 'NOOR',
      arabic: 'نُور',
      bangla: 'নূর',
      descriptor: 'The Islamic Companion',
      tagline: 'Learn Quran. Live Islam.',
      introLine: 'A guest-first Quran and daily Islamic lifestyle companion for everyday Muslims.',
    },
    nav: {
      home: 'Home',
      quran: 'Quran',
      audio: 'Audio',
      amal: 'Amal',
      more: 'More',
      readQuranCta: 'Read Quran',
    },
    common: {
      guestMode: 'Guest Mode Active',
      privateLocalOnly: 'Stored privately on this device',
      offlineBanner: 'You are currently offline. Local data and saved preferences remain available.',
      back: 'Back',
      retry: 'Try again',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      confirm: 'Confirm',
      search: 'Search',
      loading: 'Loading...',
      open: 'Open',
      pendingVerification: 'Pending Verification',
      activeLive: 'Active Live',
      verified: 'Verified',
      lightTheme: 'Light Theme',
      darkTheme: 'Dark Theme',
      language: 'Language',
      settings: 'Settings',
      viewAll: 'View all',
    },
    home: {
      greeting: 'Assalamu Alaikum',
      heroTitle: 'A calm, complete companion for daily Quran and Islamic life',
      heroSubtitle:
        'Read the Quran, listen to renowned reciters, follow prayer times, and organize your daily worship privately.',
      primaryCta: 'Read Quran',
      secondaryCta: 'Nearby Mosques',
      continueReadingTitle: 'Continue Reading',
      continueReadingEmpty:
        'Your last-read surah, ayah, and page will appear here automatically.',
      continueReadingAction: 'Start Reading',
      nearbyMosquesTitle: 'Nearby Mosques & Prayer Places',
      nearbyMosquesDesc:
        'Quickly discover mosques and Islamic centers around your city or current location.',
      nearbyMosquesAction: 'Find Mosques',
      amalSummaryTitle: "Today's Personal Amal",
      amalSummaryDesc: 'Strictly private and stored safely for your personal reflection.',
      amalOpenAction: 'Amal & Qaza',
      quickToolsTitle: 'Islamic Tools & Library',
      roadmapTitle: 'Everything in NOOR',
      roadmapSubtitle: 'All everyday Quran and worship essentials in one serene app.',
      integrityNoticeTitle: 'Authenticity Commitment',
      integrityNoticeBody:
        'Quranic text, translations, recitations, hadiths, and duas are compiled from trusted, authentic sources.',
    },
    quran: {
      title: 'Quran Reader',
      subtitle: 'Serene, distraction-free reading experience with crisp Arabic calligraphy.',
      statusTitle: 'Complete 114-Surah Quran',
      statusBody: 'Read by Surah, Juz, or Mushaf page with Bengali and English translations.',
      settingsTitle: 'Reading Preferences',
      arabicSizeLabel: 'Arabic Font Size',
      translationSizeLabel: 'Translation Font Size',
      readingModeLabel: 'Reading Mode',
      modeBoth: 'Arabic + Translation',
      modeArabicOnly: 'Arabic Only',
      modeTranslation: 'Translation Focus',
      typographyPreviewTitle: 'Arabic & Bilingual Typography',
      typographyPreviewNotice: 'Standard Arabic greeting sample for font readability.',
      sampleNonScriptureLabel: 'Typography Sample',
      sampleArabicPhrase: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
      sampleTranslationMeaning: 'Peace be upon you, and the mercy of Allah and His blessings.',
      plannedCapabilitiesTitle: 'Included Features',
      plannedCapabilities: [
        'All 114 surahs, 30 juz, and 604 Mushaf pages',
        'Noorani Hafezi, Indo-Pak, and Uthmani scripts with translations',
        'Instant search and offline caching',
        'Bookmarks, notes, and last-read tracking',
      ],
      checkProvenanceBtn: 'View Sources',
    },
    audio: {
      title: 'Quran Audio & Recitation',
      subtitle: 'Renowned Qaris with ayah-by-ayah follow-along and offline listening.',
      statusTitle: 'Quran Recitation Library',
      statusBody: 'Listen to renowned reciters across all 114 Surahs with offline support.',
      preferencesTitle: 'Audio Playback Preferences',
      repeatModeLabel: 'Repeat Mode',
      repeatNone: 'Off',
      repeatAyah: 'Repeat Ayah',
      repeatSurah: 'Repeat Surah',
      speedLabel: 'Playback Speed',
      lowDataLabel: 'Low-Data Streaming Mode',
      lowDataDesc: 'Saves mobile data on slower connections.',
      followAlongPolicyTitle: 'Ayah Follow-Along',
      followAlongPolicyBody: 'Highlights each verse accurately as it is recited.',
      rightsPolicyTitle: 'Offline Listening',
      rightsPolicyBody: 'Download your favorite Surahs for offline playback anytime.',
    },
    amal: {
      title: 'Personal Amal Tracker',
      subtitle: 'Quietly organize your daily prayers, Qaza ledger, and personal habits.',
      privacyBanner:
        'Your worship records remain completely private—built purely for your personal growth.',
      todayProgress: "Today's Progress",
      completedCount: 'completed',
      addHabitPlaceholder: 'Add a personal habit or daily worship goal...',
      addHabitButton: 'Add Habit',
      emptyHabits: 'No habits in your checklist yet. Add your first habit above.',
      resetTodayButton: "Reset Today's Checks",
      respectfulNote:
        'Missing a day is never a failure—returning calmly and consistently is what matters.',
      categories: {
        salah: 'Salah',
        quran: 'Quran',
        dhikr: 'Dhikr & Dua',
        custom: 'Personal',
      },
    },
    more: {
      title: 'All Islamic Tools',
      subtitle: 'Prayer times, Qibla, nearby mosques, hadith, tafsir, duas, Ramadan, Zakat, and settings.',
      worshipToolsTitle: 'Prayer, Qibla & Everyday Worship',
      libraryToolsTitle: 'Learning & Islamic Library',
      appFoundationTitle: 'Account & App Settings',
      items: {
        mosques: {
          title: 'Nearby Mosques',
          desc: 'Find mosques and prayer spaces around your city or current location.',
        },
        prayer: {
          title: 'Prayer Times',
          desc: 'Daily 5 prayer times, Sehri, Iftar, and Tahajjud for your city.',
        },
        qibla: {
          title: 'Qibla Direction',
          desc: 'Accurate Kaaba compass direction and distance from your location.',
        },
        learn: {
          title: 'Noorani Qaida & Tajweed',
          desc: '29 Arabic letters, harakat, makharij, tajweed rules, and voice practice.',
        },
        hadith: {
          title: 'Hadith Collection',
          desc: 'Authentic Sahih hadiths with Arabic text, translations, and sources.',
        },
        tafsir: {
          title: 'Tafsir & Reflection',
          desc: 'Concise classical Tafsir summaries for key Surahs and verses.',
        },
        dua: {
          title: 'Duas & Daily Adhkar',
          desc: 'Morning/evening adhkar, Masnoon duas, Rabbana duas, and counter.',
        },
        ramadan: {
          title: 'Ramadan & Fasting',
          desc: 'Sehri & Iftar schedules, authentic duas, and personal fasting tracker.',
        },
        zakat: {
          title: 'Zakat Calculator',
          desc: 'Private Gold/Silver Nisab calculator with clear 2.5% breakdown.',
        },
        provenance: {
          title: 'Sources',
          desc: 'Attribution details for scripture and translations.',
        },
        designSystem: {
          title: 'Theme & Typography',
          desc: 'Color palette and Arabic/Bengali typography preview.',
        },
        settings: {
          title: 'Account, Backup & Settings',
          desc: 'Google sign-in, language, theme, Quran script, offline cache, and backup.',
        },
      },
    },
    mosques: {
      title: 'Nearby Mosques',
      subtitle:
        'Search mosques and Islamic centers around your city or current location.',
      inputLabel: 'City or Neighborhood',
      inputPlaceholder: 'e.g., Dhanmondi Dhaka, Chattogram, Sylhet, London...',
      searchButton: 'Find Mosques',
      useLocationButton: 'Use My Current Location',
      locating: 'Getting location...',
      locationPrivacyNote:
        'Your location is only requested when you tap the button above and is never saved.',
      quickCitiesLabel: 'Popular Cities',
      resultsTitle: 'Nearby Mosques',
      mapLinksTitle: 'Direct Map Links',
      openInMaps: 'Open in Maps',
      emptyTitle: 'Enter a location to search',
      emptyBody:
        'Type a city or neighborhood above, or tap "Use My Current Location" to find nearby mosques.',
      offlineError: 'You are currently offline. An internet connection is required to search nearby mosques.',
      locationDenied:
        'Location permission was declined. No problem—type your city or neighborhood above instead.',
      locationUnsupported:
        'Geolocation is not supported in this browser. Please enter a city or area name manually.',
      sourceAttribution: 'Map listing results',
    },
    provenance: {
      title: 'Sources & Editions',
      subtitle: 'Summary of scriptural editions and references used in NOOR.',
      policySummary: 'All religious texts are compiled from authentic, attributed sources.',
      sourceLabel: 'Source',
      editionLabel: 'Edition',
      licenseLabel: 'Rights',
      commandLabel: 'Phase',
    },
    designSystem: {
      title: 'Theme & Typography',
      subtitle: 'Color palette and typography showcase.',
      paletteTitle: 'Color Palette',
      typographyTitle: 'Typography',
      statesTitle: 'Standard States',
      loadingStateLabel: 'Loading',
      emptyStateLabel: 'Empty',
      errorStateLabel: 'Error',
      offlineStateLabel: 'Offline',
    },
    settings: {
      title: 'Account & Settings',
      subtitle: 'Full control over your account, language, theme, Quran script, and personal data.',
      appearanceTitle: 'Language & Appearance',
      languageLabel: 'Interface Language',
      themeLabel: 'Color Theme',
      savedCityLabel: 'Preferred City (for Prayer Times & Mosques)',
      savedCityPlaceholder: 'e.g., Dhaka, Bangladesh',
      backupTitle: 'Backup & Restore',
      backupDesc:
        'Export your settings, prayer logs, and personal progress to a portable file, or restore anytime.',
      exportButton: 'Download Backup',
      importButton: 'Import Backup',
      clearDataTitle: 'Clear All Local Data',
      clearDataDesc: 'Permanently removes your personal habits, logs, and saved preferences from this device.',
      clearDataButton: 'Reset Local Data',
      clearConfirmTitle: 'Reset all local NOOR data?',
      clearConfirmBody:
        'Consider downloading a backup first. This action permanently clears data stored on this device.',
      exportSuccess: 'Your personal NOOR backup has been downloaded.',
      importSuccess: 'Backup file validated and restored successfully.',
      importError: 'The selected file is not a valid NOOR backup.',
      clearSuccess: 'All local data has been safely cleared.',
      freeTierTitle: 'Free Access & Privacy',
      freeTierBody:
        'NOOR is currently 100% free for everyone. Optional premium features may be offered in the future, but no paid subscription is active at this time—every feature is completely free to use. Your worship data stays strictly private.',
    },
  },
  ar: {} as Translations,
  ur: {} as Translations,
  id: {} as Translations,
  tr: {} as Translations,
};

function mergeLocale(
  base: Translations,
  overrides: {
    brand?: Partial<Translations['brand']>;
    nav?: Partial<Translations['nav']>;
    common?: Partial<Translations['common']>;
    home?: Partial<Translations['home']>;
    quran?: Partial<Translations['quran']>;
    audio?: Partial<Translations['audio']>;
    amal?: Partial<Translations['amal']>;
    more?: Partial<Omit<Translations['more'], 'items'>> & {
      items?: Partial<Translations['more']['items']>;
    };
    mosques?: Partial<Translations['mosques']>;
    settings?: Partial<Translations['settings']>;
  }
): Translations {
  return {
    ...base,
    brand: { ...base.brand, ...overrides.brand },
    nav: { ...base.nav, ...overrides.nav },
    common: { ...base.common, ...overrides.common },
    home: { ...base.home, ...overrides.home },
    quran: { ...base.quran, ...overrides.quran },
    audio: { ...base.audio, ...overrides.audio },
    amal: { ...base.amal, ...overrides.amal },
    more: {
      ...base.more,
      ...overrides.more,
      items: { ...base.more.items, ...overrides.more?.items },
    },
    mosques: { ...base.mosques, ...overrides.mosques },
    settings: { ...base.settings, ...overrides.settings },
  };
}

TRANSLATIONS.ar = mergeLocale(TRANSLATIONS.en, {
  brand: {
    tagline: 'اقرأ القرآن، استمع وتعلم — رفيقك الإسلامي اليومي.',
    introLine: 'رفيق إسلامي شامل للقرآن الكريم، مواقيت الصلاة، الأحاديث والأذكار.',
  },
  nav: {
    home: 'الرئيسية',
    quran: 'القرآن',
    audio: 'التلاوة',
    amal: 'أعمالي',
    more: 'المزيد',
    readQuranCta: 'اقرأ القرآن',
  },
  common: {
    guestMode: 'وضع الضيف نشط',
    privateLocalOnly: 'محفوظ بخصوصية على جهازك',
    offlineBanner: 'أنت غير متصل بالإنترنت حالياً. بياناتك المحلية متاحة بشكل طبيعي.',
    back: 'رجوع',
    retry: 'إعادة المحاولة',
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    confirm: 'تأكيد',
    search: 'بحث',
    loading: 'جارٍ التحميل...',
    open: 'فتح',
    lightTheme: 'الوضع النهاري',
    darkTheme: 'الوضع الليلي',
    language: 'اللغة',
    settings: 'الإعدادات',
    viewAll: 'عرض الكل',
  },
  home: {
    greeting: 'السلام عليكم ورحمة الله',
    heroTitle: 'رفيق هادئ وشامل للقرآن الكريم والعبادات اليومية',
    primaryCta: 'اقرأ القرآن',
    secondaryCta: 'المساجد القريبة',
    continueReadingTitle: 'متابعة القراءة',
    amalSummaryTitle: 'أعمال اليوم',
    quickToolsTitle: 'الأدوات الإسلامية',
  },
  quran: {
    title: 'قارئ القرآن الكريم',
    subtitle: 'قراءة هادئة بخمسة خطوط عربية واضحة مع التفسير والترجمة.',
    statusTitle: 'القرآن الكريم كاملاً (١١٤ سورة)',
    settingsTitle: 'إعدادات القراءة',
  },
  audio: {
    title: 'تلاوة القرآن الكريم',
    subtitle: 'استمع إلى كبار القراء مع تتبع الآيات والتحميل دون إنترنت.',
  },
  amal: {
    title: 'متابعة الصلاة والأعمال اليومية',
    subtitle: 'نظم صلواتك الخمس، قضاء الفوائت، والذكر اليومي بخصوصية تامة.',
    todayProgress: 'إنجاز اليوم',
    addHabitButton: 'إضافة',
  },
  more: {
    title: 'جميع الخدمات الإسلامية',
    subtitle: 'مواقيت الصلاة، القبلة، صفة الصلاة وسجود السهو، الحديث، الأدعية والزكاة.',
    worshipToolsTitle: 'الصلاة والقبلة والعبادات اليومية',
    libraryToolsTitle: 'التعلم والمكتبة الإسلامية',
    appFoundationTitle: 'الحساب والإعدادات',
  },
  settings: {
    title: 'الحساب والإعدادات',
    subtitle: 'التحكم الكامل في اللغة، المظهر، خط المصحف والنسخ الاحتياطي.',
    appearanceTitle: 'اللغة والمظهر',
    languageLabel: 'لغة التطبيق',
    themeLabel: 'المظهر',
    freeTierTitle: 'مجاني بالكامل مع خصوصية تامة',
    freeTierBody:
      'تطبيق نُور مجاني بالكامل حالياً للجميع. جميع سجلات صلاتك وأعمالك محفوظة بخصوصية تامة.',
  },
});

TRANSLATIONS.ur = mergeLocale(TRANSLATIONS.en, {
  brand: {
    tagline: 'قرآن پڑھیں، سنیں، سیکھیں — آپ کا روزمرہ اسلامی ساتھی۔',
    introLine: 'قرآن کریم، اوقاتِ نماز، احادیث، دعاؤں اور روزانہ اعمال کا جامع ساتھی۔',
  },
  nav: {
    home: 'ہوم',
    quran: 'قرآن',
    audio: 'تلاوت',
    amal: 'اعمال',
    more: 'مزید',
    readQuranCta: 'قرآن پڑھیں',
  },
  common: {
    guestMode: 'گیسٹ موڈ فعال ہے',
    privateLocalOnly: 'آپ کے آلے پر محفوظ',
    offlineBanner: 'آپ اس وقت آف لائن ہیں۔ آپ کا مقامی ڈیٹا اور سیٹنگز دستیاب ہیں۔',
    back: 'واپس',
    retry: 'دوبارہ کوشش کریں',
    save: 'محفوظ کریں',
    cancel: 'منسوخ',
    delete: 'حذف کریں',
    confirm: 'تصدیق کریں',
    search: 'تلاش کریں',
    loading: 'لوڈ ہو رہا ہے...',
    open: 'کھولیں',
    lightTheme: 'لائٹ تھیم',
    darkTheme: 'ڈارک تھیم',
    language: 'زبان',
    settings: 'سیٹنگز',
    viewAll: 'سب دیکھیں',
  },
  home: {
    greeting: 'السلام علیکم ورحمۃ اللہ',
    heroTitle: 'قرآن کریم اور روزمرہ عبادات کا پُرسکون اور مکمل ساتھی',
    primaryCta: 'قرآن پڑھیں',
    secondaryCta: 'قریبی مساجد',
    continueReadingTitle: 'تلاوت جاری رکھیں',
    amalSummaryTitle: 'آج کے ذاتی اعمال',
    quickToolsTitle: 'اسلامی ٹولز و لائبریری',
  },
  quran: {
    title: 'قرآن ریڈر',
    subtitle: 'نورانی حافظی، انڈو پاک اور عثمانی رسم الخط میں آسان اور واضح تلاوت۔',
    statusTitle: 'مکمل ۱۱۴ سورتیں قرآنِ مجید',
    settingsTitle: 'تلاوت کی ترتیبات',
  },
  audio: {
    title: 'تلاوتِ قرآن آڈیو',
    subtitle: 'معروف قراء کی آواز میں مکمل قرآن اور آف لائن سننے کی سہولت۔',
  },
  amal: {
    title: 'ذاتی اعمال اور قضا نماز ٹریکر',
    subtitle: 'پانچ وقت کی نماز، قضا عمری حساب اور روزانہ ذکر کا نجی ریکارڈ۔',
    todayProgress: 'آج کی پیش رفت',
    addHabitButton: 'شامل کریں',
  },
  more: {
    title: 'تمام اسلامی سہولیات',
    subtitle: 'اوقاتِ نماز، قبلہ، مکمل طریقۂ نماز و سجدہ سہو، احادیث، دعائیں اور زکوٰۃ۔',
    worshipToolsTitle: 'نماز، قبلہ اور روزمرہ عبادات',
    libraryToolsTitle: 'تعلیم اور اسلامی لائبریری',
    appFoundationTitle: 'اکاؤنٹ اور سیٹنگز',
  },
  settings: {
    title: 'اکاؤنٹ اور سیٹنگز',
    subtitle: 'زبان، تھیم، قرآن کے رسم الخط اور ڈیٹا بیک اپ کا مکمل کنٹرول۔',
    appearanceTitle: 'زبان اور ظاہری شکل',
    languageLabel: 'ایپ کی زبان',
    themeLabel: 'رنگ تھیم',
    freeTierTitle: 'مکمل طور پر مفت اور نجی',
    freeTierBody:
      'نور ایپ فی الحال سب کے لیے مکمل طور پر مفت ہے۔ آپ کے عبادات کے ریکارڈ مکمل طور پر خفیہ رہتے ہیں۔',
  },
});

TRANSLATIONS.id = mergeLocale(TRANSLATIONS.en, {
  brand: {
    tagline: 'Baca Al-Quran, dengarkan tilawah, dan tata ibadah harian Anda.',
    introLine: 'Pendamping Al-Quran, jadwal sholat, hadits shahih, dan doa harian.',
  },
  nav: {
    home: 'Beranda',
    quran: 'Al-Quran',
    audio: 'Audio',
    amal: 'Amalan',
    more: 'Lainnya',
    readQuranCta: 'Baca Quran',
  },
  common: {
    guestMode: 'Mode Tamu Aktif',
    privateLocalOnly: 'Tersimpan aman di perangkat Anda',
    offlineBanner: 'Anda sedang offline. Data lokal dan pengaturan tetap tersedia.',
    back: 'Kembali',
    retry: 'Coba lagi',
    save: 'Simpan',
    cancel: 'Batal',
    delete: 'Hapus',
    confirm: 'Konfirmasi',
    search: 'Cari',
    loading: 'Memuat...',
    open: 'Buka',
    lightTheme: 'Tema Terang',
    darkTheme: 'Tema Gelap',
    language: 'Bahasa',
    settings: 'Pengaturan',
    viewAll: 'Lihat semua',
  },
  home: {
    greeting: 'Assalamu Alaikum',
    heroTitle: 'Pendamping tenang dan lengkap untuk Al-Quran dan ibadah harian',
    primaryCta: 'Baca Al-Quran',
    secondaryCta: 'Masjid Terdekat',
    continueReadingTitle: 'Lanjutkan Membaca',
    amalSummaryTitle: 'Amalan Hari Ini',
    quickToolsTitle: 'Layanan & Pustaka Islami',
  },
  quran: {
    title: 'Pembaca Al-Quran',
    subtitle: 'Tampilan mushaf tenang dengan 5 gaya kaligrafi Arab dan terjemahan.',
    statusTitle: 'Al-Quran Lengkap 114 Surah',
    settingsTitle: 'Preferensi Bacaan',
  },
  audio: {
    title: 'Audio Tilawah Al-Quran',
    subtitle: 'Dengarkan qari pilihan dengan sorotan ayat dan mode offline.',
  },
  amal: {
    title: 'Pelacak Sholat & Amalan Harian',
    subtitle: 'Catat sholat 5 waktu, kalkulator qadha, dan dzikir secara pribadi.',
    todayProgress: 'Progres Hari Ini',
    addHabitButton: 'Tambah',
  },
  more: {
    title: 'Semua Layanan Islami',
    subtitle: 'Jadwal sholat, kiblat, panduan sholat & sujud sahwi, hadits, doa, dan zakat.',
    worshipToolsTitle: 'Sholat, Kiblat & Ibadah Harian',
    libraryToolsTitle: 'Belajar & Pustaka Islami',
    appFoundationTitle: 'Akun & Pengaturan',
  },
  settings: {
    title: 'Akun & Pengaturan',
    subtitle: 'Kendali penuh atas bahasa, tema, gaya khat Al-Quran, dan cadangan data.',
    appearanceTitle: 'Bahasa & Tampilan',
    languageLabel: 'Bahasa Aplikasi',
    themeLabel: 'Tema Warna',
    freeTierTitle: 'Gratis Sepenuhnya & Pribadi',
    freeTierBody:
      'NOOR saat ini 100% gratis untuk semua umat Muslim. Catatan ibadah Anda tetap terjaga privasinya.',
  },
});

TRANSLATIONS.tr = mergeLocale(TRANSLATIONS.en, {
  brand: {
    tagline: 'Kur’an oku, dinle, öğren — günlük İslami rehberin.',
    introLine: 'Kur’an-ı Kerim, namaz vakitleri, sahih hadisler ve günlük ibadet arkadaşı.',
  },
  nav: {
    home: 'Ana Sayfa',
    quran: 'Kur’an',
    audio: 'Tilavet',
    amal: 'Amel',
    more: 'Diğer',
    readQuranCta: 'Kur’an Oku',
  },
  common: {
    guestMode: 'Misafir Modu Aktif',
    privateLocalOnly: 'Cihazınızda gizli olarak saklanır',
    offlineBanner: 'Şu anda çevrimdışısınız. Yerel verileriniz ve ayarlarınız çalışmaya devam eder.',
    back: 'Geri',
    retry: 'Tekrar dene',
    save: 'Kaydet',
    cancel: 'İptal',
    delete: 'Sil',
    confirm: 'Onayla',
    search: 'Ara',
    loading: 'Yükleniyor...',
    open: 'Aç',
    lightTheme: 'Açık Tema',
    darkTheme: 'Koyu Tema',
    language: 'Dil',
    settings: 'Ayarlar',
    viewAll: 'Tümünü gör',
  },
  home: {
    greeting: 'Selamün Aleyküm',
    heroTitle: 'Günlük Kur’an ve ibadet hayatı için sakin ve kapsamlı rehber',
    primaryCta: 'Kur’an Oku',
    secondaryCta: 'Yakındaki Camiler',
    continueReadingTitle: 'Okumaya Devam Et',
    amalSummaryTitle: 'Bugünün Amelleri',
    quickToolsTitle: 'İslami Araçlar ve Kütüphane',
  },
  quran: {
    title: 'Kur’an Okuyucu',
    subtitle: '5 farklı Arapça hat stili ve çeviri ile huzurlu okuma deneyimi.',
    statusTitle: 'Tam 114 Sure Kur’an-ı Kerim',
    settingsTitle: 'Okuma Tercihleri',
  },
  audio: {
    title: 'Kur’an Tilaveti ve Sesli Dinleme',
    subtitle: 'Seçkin hafızlardan ayet takipli ve çevrimdışı dinleme desteği.',
  },
  amal: {
    title: 'Namaz ve Kişisel Amel Takibi',
    subtitle: '5 vakit namaz, kaza namazı hesabı ve günlük zikirlerinizi gizlice takip edin.',
    todayProgress: 'Bugünkü İlerleme',
    addHabitButton: 'Ekle',
  },
  more: {
    title: 'Tüm İslami Hizmetler',
    subtitle: 'Namaz vakitleri, kıble, namaz ve sehiv secdesi rehberi, hadisler, dualar ve zekat.',
    worshipToolsTitle: 'Namaz, Kıble ve Günlük İbadet',
    libraryToolsTitle: 'Eğitim ve İslami Kütüphane',
    appFoundationTitle: 'Hesap ve Ayarlar',
  },
  settings: {
    title: 'Hesap ve Ayarlar',
    subtitle: 'Dil, tema, Kur’an hattı ve yedekleme ayarlarınız üzerinde tam kontrol.',
    appearanceTitle: 'Dil ve Görünüm',
    languageLabel: 'Uygulama Dili',
    themeLabel: 'Renk Teması',
    freeTierTitle: 'Tamamen Ücretsiz ve Gizli',
    freeTierBody:
      'NOOR şu anda herkes için tamamen ücretsizdir. İbadet kayıtlarınız tamamen gizli tutulur.',
  },
});
