export type ContentCategory =
  | 'quran_arabic'
  | 'quran_translation'
  | 'reciter_audio'
  | 'audio_timing'
  | 'self_learning'
  | 'hadith'
  | 'tafsir'
  | 'dua_adhkar'
  | 'maps_grounding';

export type VerificationStatus =
  | 'pending_verification'
  | 'verified'
  | 'active_live_grounding';

export interface ProvenanceRecord {
  id: string;
  category: ContentCategory;
  titleBn: string;
  titleEn: string;
  plannedCommand: number;
  status: VerificationStatus;
  sourceName: string;
  editionOrVersion: string;
  licenseStatus: string;
  checksum: string | null;
  lastVerifiedAt: string | null;
  notesBn: string;
  notesEn: string;
}

export interface RoadmapStep {
  commandNumber: number;
  titleBn: string;
  titleEn: string;
  status: 'in_progress' | 'completed' | 'upcoming';
  summaryBn: string;
  summaryEn: string;
}

/**
 * Product boundary guardrail: these concepts are permanently prohibited in NOOR.
 */
export const PROHIBITED_PRODUCT_SCOPES = [
  'admin-panel',
  'teacher-portal',
  'student-portal',
  'mentor-workflow',
  'lms',
  'course-enrollment',
  'admission-management',
  'classroom-batch',
  'teacher-assignment',
] as const;

export const CONTENT_PROVENANCE_REGISTRY: readonly ProvenanceRecord[] = [
  {
    id: 'quran-arabic-canonical',
    category: 'quran_arabic',
    titleBn: 'কোরআন মূল আরবি টেক্সট (উসমানি / তানযিল)',
    titleEn: 'Canonical Quran Arabic Text (Uthmani / Tanzil)',
    plannedCommand: 2,
    status: 'verified',
    sourceName: 'Tanzil.net Uthmani Text via AlQuran.cloud Canonical Edition',
    editionOrVersion: 'quran-uthmani · 114 Surahs · 6,236 Ayahs · 30 Juz · 604 Pages',
    licenseStatus: 'Creative Commons Attribution 3.0 (CC BY 3.0 — Tanzil Project)',
    checksum: '0df03e1d6da4fc8138208fec1688f2b416f0dd4ebbd514179f3e5e0fbaf4195f',
    lastVerifiedAt: '2026-12-05',
    notesBn:
      'সম্পূর্ণ ১১৪ সূরা ও ৬,২৩৬ আয়াতের সংখ্যা, ক্রম, আরবি ইউনিকোড এবং SHA-256 চেকসাম প্রোগ্রাম্যাটিক্যালি যাচাইকৃত। কোনো AI টেক্সট নেই।',
    notesEn:
      'All 114 surahs, 6,236 ayahs, Hafs numbering, Arabic Unicode integrity, and SHA-256 checksum programmatically verified. Zero AI text.',
  },
  {
    id: 'quran-translations-bn-en',
    category: 'quran_translation',
    titleBn: 'বাংলা ও ইংরেজি কোরআন অনুবাদ (৩টি সংস্করণ)',
    titleEn: 'Bengali & English Quran Translations (3 Editions)',
    plannedCommand: 2,
    status: 'verified',
    sourceName: 'Muhiuddin Khan (bn.bengali), Zohurul Hoque (bn.hoque), Saheeh International (en.sahih)',
    editionOrVersion: 'Verified 1-to-1 alignment across all 6,236 ayahs',
    licenseStatus: 'Attributed reference editions via Tanzil & AlQuran.cloud',
    checksum: '1f77ff20c1b1fcbef24fbab1265257fe34dc035934a876ccd11221272333218a',
    lastVerifiedAt: '2026-12-05',
    notesBn:
      'অনুবাদ সবসময় মূল আরবি টেক্সট থেকে দৃশ্যত আলাদা দেখানো হয় এবং প্রতিটি সংস্করণের অনুবাদকের নাম ও SHA-256 চেকসাম সংরক্ষিত আছে।',
    notesEn:
      'Translations are visually separated from Arabic scripture with clear translator attribution and verified SHA-256 checksums.',
  },
  {
    id: 'reciter-audio-catalogue',
    category: 'reciter_audio',
    titleBn: 'যাচাইকৃত ক্বারী ও তিলাওয়াত অডিও লাইব্রেরি (৭ জন ক্বারী)',
    titleEn: 'Verified Reciter & Audio Library (7 Qaris)',
    plannedCommand: 3,
    status: 'verified',
    sourceName: 'Islamic Network CDN (AlQuran.cloud) — Allowlisted Public Reciter Streams',
    editionOrVersion: '7 Verified Murattal Reciters · 64/128/192 kbps · 6,236 Canonical Ayahs',
    licenseStatus: 'Public non-commercial Quran audio distribution via cdn.islamic.network',
    checksum: null,
    lastVerifiedAt: '2026-12-06',
    notesBn:
      'মিশারী আল-আফাসী, আল-হুসারী, আস-সুদাইস, আল-মুআইকলী, আল-মিনশাভী, আশ-শাতরী ও আব্দুল বাসিত—প্রতিটি ক্বারী ও বিটরেট সার্ভার Allowlist-এ যাচাইকৃত। কোনো AI ভয়েস নেই।',
    notesEn:
      'Alafasy, Al-Husary, As-Sudais, Al-Muaiqly, Al-Minshawi, Al-Shatri & Abdul Basit — every reciter and bitrate is allowlist-verified on the server. Zero AI voices.',
  },
  {
    id: 'ayah-timing-sync',
    category: 'audio_timing',
    titleBn: 'আয়াত-ভিত্তিক অডিও ফলো-অ্যালাং সিঙ্ক (প্রতি আয়াত আলাদা ফাইল)',
    titleEn: 'Ayah-by-Ayah Follow-Along Sync (Exact Per-Ayah Audio Files)',
    plannedCommand: 3,
    status: 'verified',
    sourceName: 'Canonical Per-Ayah MP3 Mapping (Global Ayahs 1–6,236)',
    editionOrVersion: 'Exact 1-to-1 per-ayah audio playback — zero estimated timers',
    licenseStatus: 'Verified via canonical Kufi/Hafs ayah counts',
    checksum: null,
    lastVerifiedAt: '2026-12-06',
    notesBn:
      'প্রতিটি আয়াতের জন্য পৃথক প্রকৃত অডিও ফাইল (১–৬,২৩৬) বাজানো হয়, ফলে রিডারে হাইলাইট ও অটো-স্ক্রল শতভাগ নির্ভুল—কোনো অনুমানভিত্তিক টাইমার ব্যবহার করা হয় না।',
    notesEn:
      'Each ayah plays its exact canonical audio recording (1–6,236), ensuring 100% genuine reader highlighting and auto-scroll without estimated timers.',
  },
  {
    id: 'self-learning-reference',
    category: 'self_learning',
    titleBn: 'স্ব-শিক্ষা নূরানী কায়দা, আরবি হরফ, মাখরাজ ও তাজবিদ রেফারেন্স',
    titleEn: 'Self-Learning Noorani Qaida, Arabic Letters, Makharij & Tajweed Reference',
    plannedCommand: 4,
    status: 'verified',
    sourceName: 'Original NOOR Self-Study Phonetic & Tajweed Reference (29 Letters, Harakat, Waqf)',
    editionOrVersion: '29 Arabic Letters · 4 Connected Forms · 5 Makharij Zones · 7 Tajweed & 7 Waqf Rules',
    licenseStatus: 'Original self-study reference authored for NOOR (no LMS/courses)',
    checksum: null,
    lastVerifiedAt: '2026-12-06',
    notesBn:
      'সম্পূর্ণ ব্যক্তিগত স্ব-শিক্ষা রেফারেন্স (২৯টি আরবি হরফ, যুক্তরূপ, হারাকাত, মাখরাজ, তাজবিদ, ওয়াকফ চিহ্ন ও ১০০% লোকাল ব্রাউজার ভয়েস প্র্যাকটিস)। কোনো শিক্ষক, ছাত্র, কোর্স বা AI স্কোরিং নেই।',
    notesEn:
      'Self-guided phonetic reference (29 Arabic letters, 4 connected forms, harakat, makharij, tajweed, waqf signs, and 100% local browser voice practice). Strictly no teachers, LMS, or AI scoring.',
  },
  {
    id: 'hadith-tafsir-dua',
    category: 'hadith',
    titleBn: 'হাদিস, তাফসির ও দোয়া-যিকির লাইব্রেরি',
    titleEn: 'Hadith, Tafsir & Dua-Adhkar Library',
    plannedCommand: 5,
    status: 'verified',
    sourceName: 'Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Tirmidhi & Classical Tafsir Summaries',
    editionOrVersion: 'Curated Authentic Sahih Hadiths, Masnoon Duas & Classical Tafsir Reflections',
    licenseStatus: 'Attributed classical Islamic scholarship references',
    checksum: null,
    lastVerifiedAt: '2026-12-06',
    notesBn:
      'সহীহ হাদিস, মাসনুন দোয়া-যিকির এবং প্রামাণ্য তাফসির সারসংক্ষেপ মূল আরবি, অনুবাদ ও গ্রন্থসূত্রসহ যুক্ত হয়েছে।',
    notesEn:
      'Authentic Sahih hadiths, Masnoon duas, and classical Tafsir summaries with Arabic text, translations, and explicit book citations.',
  },
  {
    id: 'nearby-mosques-maps-grounding',
    category: 'maps_grounding',
    titleBn: 'কাছাকাছি মসজিদ ও ইসলামিক সেন্টার',
    titleEn: 'Nearby Mosques & Islamic Centers',
    plannedCommand: 1,
    status: 'active_live_grounding',
    sourceName: 'Live Map Directory Search',
    editionOrVersion: 'Live query-time search',
    licenseStatus: 'Standard public map lookup',
    checksum: null,
    lastVerifiedAt: '2026-12-06',
    notesBn:
      'ব্যবহারকারী নিজে সার্চ করলেই কেবল আশপাশের মসজিদ ও সরাসরি ম্যাপ লিংক দেখানো হয়।',
    notesEn:
      'Runs on-demand only when requested by the user, displaying nearby mosques and direct map links.',
  },
] as const;

export const MASTER_ROADMAP: readonly RoadmapStep[] = [
  {
    commandNumber: 1,
    titleBn: 'অডিট, ফাউন্ডেশন, ডিজাইন সিস্টেম ও আর্কিটেকচার',
    titleEn: 'Audit, Product Foundation, Design System & Architecture',
    status: 'completed',
    summaryBn: 'গেস্ট-ফার্স্ট অ্যাপ শেল, বাংলা-ইংরেজি ও লাইট-ডার্ক থিম, লোকাল ব্যাকআপ, প্রোভেন্যান্স রেজিস্ট্রি ও মসজিদ ফাইন্ডার।',
    summaryEn: 'Guest-first app shell, BN/EN & Light/Dark design system, local backup, provenance registry, and mosque finder.',
  },
  {
    commandNumber: 2,
    titleBn: 'যাচাইকৃত কোরআন ডেটা, সম্পূর্ণ রিডার ও সার্চ',
    titleEn: 'Verified Quran Data, Complete Reader & Search',
    status: 'completed',
    summaryBn: '১১৪ সূরা, ৬,২৩৬ আয়াত, ৩০ পারা, ৬০৪ মুসহাফ পৃষ্ঠা, নিয়মিত ও ফজিলতপূর্ণ সূরা, সার্চ, বুকমার্ক ও অফলাইন ক্যাশ।',
    summaryEn: 'All 114 surahs, 6,236 ayahs, 30 juz, 604 Mushaf pages, regular/virtue surahs, search, bookmarks, and offline cache.',
  },
  {
    commandNumber: 3,
    titleBn: 'যাচাইকৃত ক্বারী লাইব্রেরি ও অডিও প্লেয়ার',
    titleEn: 'Verified Reciter Library & Audio Player',
    status: 'completed',
    summaryBn: '৭ জন যাচাইকৃত ক্বারী, পার্সিস্ট্যান্ট মিনি-প্লেয়ার, স্লিপ টাইমার, অফলাইন অডিও ক্যাশ এবং নিখুঁত আয়াত-ভিত্তিক ফলো-অ্যালাং।',
    summaryEn: '7 verified reciters, persistent mini-player, sleep timer, offline audio downloads, and exact per-ayah follow-along.',
  },
  {
    commandNumber: 4,
    titleBn: 'স্ব-শিক্ষা নূরানী কায়দা, নূরানী হাফিজি মুসহাফ, নামাজ-কাজা ও ক্লাউড সিঙ্ক',
    titleEn: 'Self-Learning Quran Reference, Noorani Hafezi Mode, Salat-Qaza & Cloud Sync',
    status: 'completed',
    summaryBn: '২৯ আরবি হরফ, হারাকাত, মাখরাজ, তাজবিদ, ওয়াকফ, প্রাইভেট ভয়েস প্র্যাকটিস, নূরানী হাফিজি পৃষ্ঠা, দৈনিক ৫ ওয়াক্ত নামাজ-কাজা হিসাব ও Google ক্লাউড ব্যাকআপ।',
    summaryEn: '29 Arabic letters, harakat, makharij, tajweed, waqf, private local voice studio, Noorani Hafezi Mushaf, 5-waqt Salat & Qaza ledger, and Google Cloud sync.',
  },
  {
    commandNumber: 5,
    titleBn: 'নামাজের সময়, কিবলা, হাদিস, তাফসির, দোয়া, রমজান ও যাকাত',
    titleEn: 'Prayer Times, Qibla, Hadith, Tafsir, Dua, Ramadan & Zakat',
    status: 'completed',
    summaryBn: 'অফলাইন নামাজের সময়সূচি, কিবলা কম্পাস, সহীহ হাদিস, তাফসির, সকাল-সন্ধ্যার যিকির, রমজান সেহরি-ইফতার ও যাকাত ক্যালকুলেটর।',
    summaryEn: 'Offline prayer times, Qibla compass, Sahih hadiths, Tafsir, daily adhkar, Ramadan schedule, and local Zakat calculator.',
  },
  {
    commandNumber: 6,
    titleBn: 'পূর্ণ ইন্টিগ্রেশন, মোবাইল PWA ইনস্টল, নিরাপত্তা ও রিলিজ',
    titleEn: 'Full Integration, Mobile PWA Install, Security & Release',
    status: 'completed',
    summaryBn: 'মোবাইল PWA ইনস্টলেশন, কাস্টম লোগো, আল্লাহর ৯৯ নাম, ডিজিটাল তাসবীহ, এপিআই নিরাপত্তা অডিট ও সম্পূর্ণ লাইভ যাচাই।',
    summaryEn: 'Installable mobile PWA, bespoke logo, 99 Names of Allah, Digital Tasbih, security audit, and full live verification.',
  },
] as const;
