# NOOR (নূর) — সম্পূর্ণ কোরআন ও ইসলামিক জীবনযাপনের সফটওয়্যার
## `নির্দেশনা.md` — Master Product, UX & Engineering Plan

**প্রোডাক্ট:** NOOR (নূর)  
**Descriptor:** The Islamic Companion  
**Tagline:** Learn Quran. Live Islam.  
**মূল লক্ষ্য:** একজন মুসলিম যেন একটি অ্যাপ্লিকেশন থেকেই কোরআন পড়তে, শুনতে, নিজে নিজে শিখতে এবং দৈনন্দিন ইসলামিক জীবন পরিচালনার প্রয়োজনীয় নির্ভরযোগ্য সুবিধা পান।  
**প্রাথমিক ভাষা:** বাংলা  
**অন্যান্য ভাষা:** আরবি ও ইংরেজি; আর্কিটেকচার বহুভাষা-সমর্থিত হবে।  
**টার্গেট:** Responsive Web App / PWA; Android ও iOS-এর জন্য ভবিষ্যৎ-প্রস্তুত architecture।  
**প্রকল্পের ধরন:** পূর্ণাঙ্গ, বাস্তব, নিরাপদ ও production-grade software। এটি কোনো demo বা static prototype নয়।

---

# 0. সবচেয়ে গুরুত্বপূর্ণ পণ্যের সীমা

এই অংশ পুরো প্রজেক্টের বাধ্যতামূলক সীমা। অন্য কোনো অংশের সঙ্গে বিরোধ হলে এই অংশই চূড়ান্ত।

## 0.1 NOOR কী

NOOR একটি সাধারণ মুসলিম ব্যবহারকারীর জন্য উন্মুক্ত Quran & Islamic Lifestyle application। ব্যবহারকারী অ্যাপ খুলেই অতিথি হিসেবেও কোরআন পড়তে ও উপলব্ধ উন্মুক্ত কনটেন্ট ব্যবহার করতে পারবেন। অ্যাকাউন্ট বাধ্যতামূলক হবে না। ব্যক্তিগত অগ্রগতি, বুকমার্ক, নোট, সেটিংস ও একাধিক ডিভাইসে Sync করতে চাইলে ঐচ্ছিক অ্যাকাউন্ট ব্যবহার করতে পারবেন।

ব্যবহারকারী নিজে নিজে শিখবেন—লেসন দেখে, অডিও শুনে, উচ্চারণ অনুসরণ করে এবং নিজের তিলাওয়াত রেকর্ড করে অনুশীলনের মাধ্যমে। কোনো শিক্ষক বা প্রতিষ্ঠানের ওপর নির্ভর করতে হবে না।

## 0.2 NOOR-এ যা একেবারেই থাকবে না

- কোনো Admin Panel বা Admin Dashboard নয়।
- কোনো Teacher, Mentor বা Instructor account/role নয়।
- কোনো Student account/role নয়।
- কোনো Admission, enrollment বা class management নয়।
- কোনো teacher assignment, teacher feedback বা student management নয়।
- কোনো course selling, subscription-based class বা LMS নয়।
- কোনো প্রতিষ্ঠান/মাদরাসা পরিচালনার ERP নয়।
- কোনো public social network, chat room বা user-to-user messaging নয়।

ব্যবহারকারীর ব্যক্তিগত প্রোফাইলকে Admin Panel হিসেবে তৈরি করা যাবে না। সাধারণ Settings ও Account Management থাকবে, কিন্তু প্রশাসনিক ভূমিকা বা প্রশাসনিক ড্যাশবোর্ড থাকবে না।

## 0.3 কনটেন্ট রক্ষণাবেক্ষণ কীভাবে হবে

কোনো Admin Panel থাকবে না। তবুও কোরআন, অনুবাদ, তাফসির, হাদিস ও অডিওর নির্ভুলতা বজায় রাখতে content ingestion হবে version-controlled development/release pipeline দিয়ে। উৎস, লাইসেন্স, সংস্করণ, checksum, validation report ও attribution repository-তে নথিভুক্ত থাকবে। এটি সাধারণ ব্যবহারকারীর অ্যাপের কোনো Admin UI নয়।

## 0.4 ধর্মীয় কনটেন্টের সর্বোচ্চ সতর্কতা

- কোরআনের আরবি টেক্সট AI দিয়ে লেখা, অনুমান, paraphrase, auto-correct বা তৈরি করা যাবে না।
- কোনো অনুবাদ, তাফসির, হাদিসের আরবি/বাংলা বক্তব্য বা grading বানিয়ে যোগ করা যাবে না।
- উৎস, প্রকাশক/সংস্করণ, ভাষা, license/permission এবং প্রয়োজনীয় reference সংরক্ষণ করতে হবে।
- ভিন্ন অনুবাদ বা ফিকহি মত থাকলে সেগুলোকে একটিমাত্র সর্বসম্মত মত হিসেবে দেখানো যাবে না।
- সন্দেহজনক কনটেন্ট যাচাই না হওয়া পর্যন্ত প্রকাশ করা যাবে না।
- অডিওর reciter, source, recording/version এবং license/usage permission যাচাই করতে হবে।
- কোনো অডিওর আয়াত/শব্দ-সময়ের metadata যাচাই করা না থাকলে word-by-word highlight দাবি করা যাবে না।
- অ্যাপ কোনো মুফতি বা আলেমের বিকল্প নয়; জটিল ফতোয়া বা মতভেদপূর্ণ বিষয়ে চূড়ান্ত সিদ্ধান্ত দেবে না।

---

# 1. Product Vision & User Experience

## 1.1 মূল ব্যবহারকারীর প্রয়োজন

একজন ব্যবহারকারী যেন:

1. অ্যাকাউন্ট ছাড়াই সম্পূর্ণ কোরআন পড়তে পারেন।
2. আরবি, বাংলা উচ্চারণ-সহায়তা (যেখানে যথাযথ), বাংলা অর্থ ও ইংরেজি অনুবাদ দেখতে পারেন।
3. সূরা, পারা, পৃষ্ঠা, আয়াত ও বিষয়ভিত্তিকভাবে কোরআন খুঁজে পান।
4. বিশ্বস্ত কারি ও ইমামদের তিলাওয়াত শুনতে পারেন।
5. পছন্দের কারি বেছে নিয়ে সূরা/আয়াত পুনরাবৃত্তি, বিরতি, গতি ও প্লেব্যাক নিয়ন্ত্রণ করতে পারেন।
6. নির্ভরযোগ্য অডিওর সঙ্গে আয়াত ধরে অনুসরণ করতে পারেন।
7. নূরানি কায়দা, আরবি হরফ, মাখরাজ, তাজবিদ ও কোরআন পড়ার ভিত্তি নিজে নিজে অনুশীলন করতে পারেন।
8. নিজের তিলাওয়াত রেকর্ড করে নিজে শুনে তুলনা করতে পারেন; এটি স্বয়ংক্রিয়ভাবে আলেম-অনুমোদিত মূল্যায়ন বলে দাবি করা যাবে না।
9. হাদিস, তাফসির, সীরাত, দোয়া, যিকির ও ইসলামিক জ্ঞান নির্ভরযোগ্য রেফারেন্সে পড়তে পারেন।
10. নামাজের সময়, কিবলা, রমজান, রোজা ও যাকাতের হিসাব ব্যবহার করতে পারেন।
11. নিজের আমল, লক্ষ্য, পড়ার অগ্রগতি, বুকমার্ক ও ব্যক্তিগত নোট রাখতে পারেন।
12. নেটওয়ার্ক না থাকলেও অনুমোদিত/ডাউনলোড করা কনটেন্ট ব্যবহার করতে পারেন।

## 1.2 UX নীতি

- Home screen থেকে Quran Reading ও Quran Audio সর্বোচ্চ গুরুত্ব পাবে।
- প্রথমবার ব্যবহারকারীর জন্য কোনো জটিল registration বাধ্যতামূলক নয়।
- প্রতিটি প্রধান কাজ ১–৩টি সহজ interaction-এর মধ্যে পাওয়া উচিত।
- বাংলা ব্যবহারকারী যেন ইংরেজি-নির্ভর UI-তে আটকে না যান।
- আরবি টেক্সট সঠিক RTL, হরকত, লাইন-ব্রেক ও font shaping-সহ দেখাতে হবে।
- বিজ্ঞাপন থাকলে তা কোরআন/ইবাদতের পাঠে বাধা দিতে পারবে না; ধর্মীয় কনটেন্টের পাশে অনুপযুক্ত বিজ্ঞাপন নিষিদ্ধ। প্রথম release-এ বিজ্ঞাপন না রাখাই অগ্রাধিকার।
- Accessibility, low-end Android এবং ধীর ইন্টারনেটকে শুরু থেকেই বিবেচনায় রাখতে হবে।

---

# 2. Brand, Logo & Visual Design System

## 2.1 Brand

- Name: **NOOR | نُور | নূর**
- Descriptor: **The Islamic Companion**
- Tagline: **Learn Quran. Live Islam.**
- বাংলা পরিচয়: **কোরআন পড়ুন, শুনুন, শিখুন—ইসলামি জীবন গুছিয়ে নিন।**

নাম প্রকাশের আগে domain, app-store listing, social handle এবং trademark availability যাচাই করতে হবে।

## 2.2 Logo brief

একটি স্বতন্ত্র, পরিষ্কার ও scalable vector logo:
- খোলা কোরআনের বই ও কোমল আলোর বিমূর্ত সমন্বয়।
- প্রয়োজনে সূক্ষ্ম ইসলামিক geometric frame।
- ছোট app icon-এও স্পষ্ট থাকতে হবে।
- পবিত্র আয়াতকে decorative pattern হিসেবে ব্যবহার করা যাবে না।
- আরবি ক্যালিগ্রাফি ব্যবহার করলে সঠিকতা যাচাই করতে হবে।
- Deliverables: SVG master, transparent PNG, monochrome, light/dark variants, app icon 1024px, favicon।

## 2.3 Colour tokens

| Token | Hex | ব্যবহার |
|---|---|---|
| Emerald 950 | `#0D2F27` | গভীর brand background |
| Emerald 900 | `#123C32` | Header / primary |
| Emerald 700 | `#1E5B49` | Primary action |
| Emerald 100 | `#E5F0EB` | Soft surface |
| Gold 500 | `#C6A65B` | সীমিত accent |
| Ivory 50 | `#FAF8F0` | Main background |
| Surface | `#FFFFFF` | Cards |
| Ink | `#202820` | Main text |
| Muted | `#66736C` | Secondary text |
| Border | `#E5E8E1` | Divider |
| Danger | `#B42318` | Error |
| Success | `#247A50` | Completion |

Dark mode-এ contrast-tested আলাদা tokens থাকবে। Gold body text-এর একমাত্র colour হবে না।

## 2.4 Typography

- বাংলা: Noto Sans Bengali
- আরবি: Amiri / Noto Naskh Arabic (সঠিক shaping ও harakat পরীক্ষা করে)
- ইংরেজি: Inter
- Arabic text-এর জন্য font fallback ও line-height বিশেষভাবে নির্ধারণ করতে হবে।
- Arabic, Bengali ও English একই স্ক্রিনে থাকলে direction isolation সঠিকভাবে করতে হবে।

## 2.5 Design deliverables

- Design tokens ও theme architecture
- Responsive grid, spacing ও typography scale
- Button, card, input, dialog, sheet, tabs, player, list ও navigation components
- Quran reading typography ও Mushaf view
- Audio player states
- Empty/loading/error/offline states
- Light ও dark theme
- Mobile-first navigation
- Accessibility contrast ও keyboard/focus states

---

# 3. Application Information Architecture

## 3.1 প্রধান Navigation

প্রস্তাবিত bottom navigation:

1. **হোম**
2. **কোরআন**
3. **অডিও**
4. **আমল**
5. **আরও**

`আরও` অংশে থাকবে: হাদিস, তাফসির, দোয়া-যিকির, নামাজ, কিবলা, রমজান, যাকাত, ইসলামিক লাইব্রেরি, বুকমার্ক, নোট, সেটিংস ও প্রোফাইল।

Screen width ও platform অনুযায়ী navigation মানিয়ে যাবে। Desktop-এ sidebar বা top navigation ব্যবহার করা যাবে।

## 3.2 Home screen

- আজকের নামাজের সময় ও পরবর্তী নামাজ
- Continue Reading
- সর্বশেষ পড়া সূরা/আয়াত
- দ্রুত কোরআন পড়া
- দৈনিক তিলাওয়াত/শোনার shortcut
- পছন্দের reciter shortcut
- দৈনিক দোয়া/যিকির
- ব্যক্তিগত আমল checklist summary
- Hijri date (source ও calculation convention উল্লেখসহ)
- রমজান/বিশেষ দিনের প্রাসঙ্গিক তথ্য
- ব্যবহারকারীর পছন্দ অনুযায়ী widgets hide/reorder করার সুবিধা

কোনো fabricated hadith/verse বা অনির্ভরযোগ্য “আজকের ইসলামিক বাণী” দেখানো যাবে না।

---

# 4. Quran Reader — সর্বোচ্চ অগ্রাধিকার

## 4.1 Quran navigation

- 114 সূরা
- 30 পারা
- আয়াত নম্বর
- Mushaf page navigation (নির্বাচিত verified edition অনুযায়ী)
- সূরার নাম: আরবি, বাংলা, ইংরেজি
- মাক্কি/মাদানি metadata, উৎস-সহ
- সূরা ও আয়াত search
- Last read position
- Continue reading
- Juz, Hizb, Rub, Sajdah ও অন্যান্য structural markers—শুধু যাচাইকৃত edition metadata থাকলে

## 4.2 Reading modes

- Uthmani script / verified Madani Mushaf script
- প্রয়োজন হলে Indo-Pak script edition
- বাংলা অনুবাদ
- ইংরেজি অনুবাদ
- একাধিক অনুমোদিত অনুবাদের মধ্যে নির্বাচন
- Arabic only / Arabic + translation / translation focus
- Arabic font size ও translation font size আলাদা নিয়ন্ত্রণ
- line spacing ও reading theme
- আয়াত নম্বর, সিজদাহ চিহ্ন ও সূরা বিভাজন
- landscape ও portrait responsive reading
- Full-screen reading
- Screen awake option

প্রতিটি edition-এর পরিচয় ও source metadata স্পষ্টভাবে সংরক্ষণ করতে হবে। এক edition-এর page number অন্য edition-এ প্রয়োগ করা যাবে না।

## 4.3 Ayah interaction

আয়াতে tap করলে:
- Play this ayah
- Play from this ayah
- Repeat ayah
- Bookmark
- Personal note
- Copy/share (কনটেন্টের license ও platform policy অনুযায়ী)
- Translation/tafsir open
- Add to memorization/revision list

## 4.4 Quran text integrity

- canonical Arabic text trusted source থেকে import করতে হবে।
- প্রতিটি সূরা ও আয়াতের stable identifier থাকতে হবে।
- source version, edition, import date, checksum ও validation status রাখতে হবে।
- Arabic character, diacritics, ayah count, surah order এবং known reference dataset-এর সঙ্গে automated validation করতে হবে।
- Manual correction হলে change log ও source reference রাখতে হবে।
- runtime-এ AI-generated Quran text কখনো ব্যবহার করা যাবে না।
- content update হলে আগের version পুনরুদ্ধারের ব্যবস্থা থাকতে হবে।

## 4.5 Search

- সূরা নাম
- আয়াত নম্বর
- বাংলা অনুবাদের শব্দ
- ইংরেজি অনুবাদের শব্দ
- Arabic text search (normalization সতর্কতার সঙ্গে)
- topic/category search—শুধু যাচাইকৃত metadata-ভিত্তিক
- Search result-এ সূরা ও আয়াত reference দেখাতে হবে।

---

# 5. Quran Audio & Recitation

## 5.1 Reciter catalogue

ব্যবহারকারী পছন্দের কারি নির্বাচন করতে পারবেন। সম্ভাব্য catalogue-এ অন্তর্ভুক্তির জন্য বিবেচনা করা হবে:
- Sheikh Abdul Rahman Al-Sudais
- Sheikh Saud Al-Shuraim
- Sheikh Mishary Rashid Alafasy
- Sheikh Maher Al-Muaiqly
- Sheikh Abdul Basit Abdus Samad
- Sheikh Mahmoud Khalil Al-Husary
- Sheikh Muhammad Siddiq Al-Minshawi
- Sheikh Yasser Al-Dosari
- Sheikh Bandar Baleela
- অন্যান্য স্বীকৃত ক্বারি/ইমাম

এই নামগুলো candidate list; বাস্তবে অডিও যুক্ত করার আগে recording-এর provenance, সঠিক reciter identity, rights/license ও source যাচাই করতে হবে। “মক্কা/মদিনার ইমাম” পরিচয়ও নির্দিষ্ট recording-এর ক্ষেত্রে যাচাই ছাড়া দাবি করা যাবে না।

## 5.2 Player

- Play / Pause
- Previous / Next ayah
- Surah playback
- Play from selected ayah
- Repeat ayah
- Repeat range
- Repeat surah
- Playback speed (অডিও source ও ব্যবহার-উপযোগিতা অনুযায়ী)
- Seek/progress
- Background playback
- Lock-screen media controls যেখানে platform সমর্থন করে
- Queue / playlist
- Sleep timer
- Download for offline use—শুধু license অনুমতি দিলে
- Network failure recovery
- Audio quality selection, source সমর্থন করলে

## 5.3 Follow-along

- Recitation চলার সময় বর্তমান আয়াত highlight
- পরবর্তী আয়াতের indication
- Auto-scroll
- Ayah-by-ayah playback

Word-by-word highlight বা synchronized tajweed colour শুধু verified timestamp/segment data থাকলে। অনুমানভিত্তিক timing নয়।

## 5.4 Audio source registry

প্রতিটি audio asset-এর জন্য:
- reciter
- surah/ayah range
- source provider
- original URL বা asset identifier
- file format, duration, size
- license/permission
- attribution
- checksum
- timing metadata provenance
- last verified date

---

# 6. Self-Learning Quran Tools — কোনো কোর্স বা শিক্ষক ছাড়াই

এটি LMS নয়। এটি ব্যক্তিগত self-study reference ও practice library। কোনো Teacher/Student role, class, enrollment, assignment বা instructor workflow থাকবে না।

## 6.1 Arabic foundation

- Arabic alphabet
- Letter names ও forms
- Isolated, initial, medial, final shapes
- Harakat: Fatha, Kasra, Damma
- Tanween
- Sukoon
- Shaddah
- Madd basics
- Joining letters
- Common reading examples
- Audio pronunciation reference

প্রতিটি শেখার item-এ text, audio, visual example ও self-practice থাকবে।

## 6.2 Noorani Qaida / basic reading reference

- অনুমতিপ্রাপ্ত ও যাচাইকৃত কায়দা content
- lesson-like sequence কেবল self-study navigation হিসেবে; কোনো enrollment বা course administration নয়
- letter recognition
- joined letters
- harakat practice
- words and short combinations
- reading exercises
- audio playback
- practice completion locally/user account-এ সংরক্ষণ

Noorani Qaida নামে নির্দিষ্ট বই/প্রকাশকের কনটেন্ট ব্যবহার করলে copyright/permission যাচাই করতে হবে। অনুমতি না থাকলে নিজস্ব original explanatory material তৈরি করা যাবে, কিন্তু সেটিকে মূল বইয়ের হুবহু কপি বলা যাবে না।

## 6.3 Makhraj & Tajweed reference

- articulation points (makharij)
- letter characteristics (sifat)
- Noon Sakinah ও Tanween rules
- Meem Sakinah rules
- Madd rules
- Qalqalah
- Ghunnah
- Waqf & Ibtida basics
- Tajweed colour legend—নির্দিষ্ট verified Mushaf convention অনুযায়ী
- উদাহরণ ও audio
- beginner-friendly Bangla explanation

প্রতিটি নিয়মের source/reference থাকবে। মতভেদ বা পাঠভেদ থাকলে edition/riwayah স্পষ্ট করতে হবে।

## 6.4 Personal recitation practice

- device microphone দিয়ে নিজের recitation record
- playback ও re-record
- recording delete/export controls
- নিজের recitation reference audio-র সঙ্গে শুনে তুলনা
- ব্যক্তিগত practice history
- optional local-only storage
- upload হলে explicit consent, secure storage ও delete control

AI speech analysis ভবিষ্যতে optional হতে পারে, কিন্তু:
- AI-কে qualified Qari/teacher হিসেবে উপস্থাপন করা যাবে না।
- উচ্চারণ বা tajweed correctness-এর নিশ্চিত রায় দেওয়া যাবে না।
- confidence/limitations স্পষ্ট করতে হবে।
- raw voice data sensitive personal data হিসেবে বিবেচনা করতে হবে।

---

# 7. Personal Amal & Ibadah Tracker

## 7.1 Daily checklist

ব্যবহারকারী নিজের জন্য enable/disable ও configure করতে পারবেন:
- পাঁচ ওয়াক্ত নামাজ
- জামাতে নামাজ (ব্যক্তিগত self-report)
- কোরআন পড়া
- কোরআন শোনা
- হিফজ/মুখস্থ revision
- সকাল/সন্ধ্যার যিকির
- দৈনিক দোয়া
- দরুদ
- ইস্তিগফার
- নফল নামাজ
- রোজা
- সদকা/দান
- ইসলামিক বই/হাদিস পড়া
- ব্যবহারকারীর custom habit

## 7.2 Tracking

- daily checklist
- weekly/monthly summary
- personal goals
- streak (ঐচ্ছিক; guilt/shame-based UI নয়)
- completion history
- calendar view
- reminder schedule
- custom habit
- private notes

## 7.3 Religious sensitivity

- tracker-এর তথ্য self-reported; এটি ইবাদতের প্রমাণ বা আল্লাহর কাছে কবুল হওয়ার মাপকাঠি নয়।
- streak হারালে shame message নয়।
- missed prayer বা personal worship data কাউকে public দেখানো যাবে না।
- ডিফল্টভাবে private।
- ব্যবহারকারী যেকোনো সময় data export/delete করতে পারবেন।

---

# 8. Hadith, Tafsir & Islamic Library

## 8.1 Library categories

- Kutub al-Sittah: Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami` at-Tirmidhi, Sunan al-Nasa'i, Sunan Ibn Majah
- অন্যান্য যাচাইকৃত হাদিস সংকলন
- Tafsir
- Seerah
- Aqidah
- Fiqh
- Islamic history
- Dua & Adhkar
- Quran learning references
- নির্বাচিত ইসলামিক বই

সব বই বা অনুবাদ একসঙ্গে পাওয়া যাবে এমন দাবি করা যাবে না। প্রতিটি resource-এর source, edition, language ও license যাচাই করে যোগ করতে হবে।

## 8.2 Hadith record fields

- collection
- book/chapter
- hadith number (edition-specific হলে edition উল্লেখ)
- Arabic text
- translation
- narrator
- grading
- grader/source
- reference
- edition/version
- copyright/license
- content verification status

একই হাদিসের নম্বর edition অনুযায়ী আলাদা হতে পারে। তাই stable internal ID এবং edition-specific reference দুটোই রাখতে হবে।

## 8.3 Tafsir

- Quran verse reference
- tafsir author
- book/edition
- original language
- translation language
- volume/page
- source
- license
- citation
- মতভেদ থাকলে attribution

## 8.4 Reader features

- book/chapter navigation
- search
- font size
- bookmark
- note
- reading history
- reference copy
- offline download where permitted

---

# 9. Dua, Dhikr & Daily Islamic Reference

- সকাল ও সন্ধ্যার যিকির
- ঘুমানোর আগে ও ঘুম থেকে ওঠার দোয়া
- খাবার, সফর, মসজিদ, ঘর ও দৈনন্দিন জীবনের দোয়া
- নামাজ-পরবর্তী যিকির
- রুকইয়াহর নির্ভরযোগ্য দোয়া/আয়াত
- তাসবিহ counter
- favourite dua
- daily reminder
- Arabic, Bangla transliteration (সতর্কভাবে), Bengali meaning
- hadith/source reference
- grading/provenance যেখানে প্রযোজ্য

Transliteration-কে আরবি উচ্চারণের বিকল্প হিসেবে দাবি করা যাবে না। আরবি text ও source-কে অগ্রাধিকার দিতে হবে।

---

# 10. Prayer, Qibla, Ramadan & Zakat Tools

## 10.1 Prayer times

- location permission optional
- manual city/location selection
- calculation method selection
- Asr madhhab option
- high-latitude adjustment
- Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha
- next prayer countdown
- adhan/notification preferences
- travel/location change support
- calculation method ও timezone প্রদর্শন

নামাজের সময়ের জন্য নির্ভরযোগ্য calculation library/source ব্যবহার করতে হবে। সব এলাকার সময় একরকম নয়; method ও user setting দৃশ্যমান হবে।

## 10.2 Qibla

- compass-based direction
- device sensor support check
- calibration guidance
- location permission explanation
- sensor unavailable fallback
- magnetic interference warning
- map/location fallback where available

## 10.3 Ramadan

- Ramadan calendar
- Sehri/Iftar times based on selected prayer calculation settings
- fasting tracker (self-reported)
- Ramadan goals
- Eid date as estimated until authoritative confirmation
- moon-sighting differences disclaimer

## 10.4 Zakat calculator

- cash
- bank balance
- gold/silver
- trade inventory
- receivables (where applicable)
- liabilities/deductible debts (method-dependent)
- nisab basis selection
- currency selection
- calculation breakdown
- calculation date
- configurable methodology/reference

Zakat calculation is a tool, not a binding fatwa. Gold/silver nisab, debt treatment and business assets may involve scholarly differences. Assumptions must be visible and source-backed.

---

# 11. Personal Account, Bookmarks, Notes & Sync

Account optional. Core Quran reading and public content must work without registration.

## 11.1 Optional account

- email/password or supported secure sign-in
- password reset
- session management
- sign out from devices
- account deletion
- optional profile name and preferences
- privacy controls

No admin/teacher/student roles. A single ordinary user account model is enough.

## 11.2 Personal data

- bookmarks
- last read position
- notes
- favourites
- reciter preference
- translation preference
- font/theme settings
- amal tracker
- practice recordings metadata
- reading/listening history
- reminders

## 11.3 Sync & privacy

- guest/local-first mode
- optional account sync
- encryption in transit
- sensitive fields minimized
- user export/delete
- private-by-default
- no public profile or public worship score

---

# 12. Search, Notifications & Offline

## 12.1 Global search

Search across:
- Quran
- translations
- hadith
- tafsir
- dua
- Islamic library
- self-learning reference

Search results must show exact source/reference. Unsupported AI-generated religious answers are prohibited.

## 12.2 Notifications

- prayer reminders
- user-selected Quran reminder
- user-selected dhikr reminder
- personal goal reminder
- Ramadan reminder

All reminders opt-in, configurable and easy to disable. No guilt-inducing or manipulative language.

## 12.3 Offline

- cached Quran text and translations where permitted
- bookmarks and last read
- downloaded audio where license permits
- selected dua and reference content
- offline queue and sync conflict handling
- storage usage management
- clear download/delete controls

Do not cache copyrighted books/audio for offline use without permission.

---

# 13. Technology Architecture

The implementation must be maintainable, secure and deployable on infrastructure controlled by the project owner. **Firebase ব্যবহার করা যাবে না।**

## 13.1 Suggested stack

Final choices must be confirmed after repository audit and documented in `DECISIONS.md`.

- Frontend: Next.js + React + TypeScript
- UI: Tailwind CSS + accessible component primitives
- Backend: Node.js + TypeScript (Next.js server routes or a separately structured API; choose one coherent architecture)
- Database: PostgreSQL
- ORM/query layer: Prisma or Drizzle (select one; do not mix without strong reason)
- Validation: Zod or equivalent
- Authentication: secure session-based solution compatible with self-hosting
- Cache/queue: optional Redis only when justified
- File/object storage: S3-compatible self-controlled storage or a clearly documented provider
- Deployment: Docker, reverse proxy, VPS/managed server under owner control
- Monitoring: structured logs, health checks, error reporting with privacy safeguards
- Testing: unit, integration, end-to-end, accessibility and security checks

Do not add services merely for fashion. Every dependency must have a purpose.

## 13.2 Architecture modules

- app shell and navigation
- Quran content and edition service
- Quran reader
- audio catalogue and playback
- self-learning reference library
- personal practice/recording
- hadith and tafsir library
- dua and adhkar
- prayer and Qibla
- Ramadan and zakat tools
- personal tracker
- account and sync
- search
- notifications
- offline/cache
- content ingestion and validation pipeline (internal development/release tooling only; no Admin Panel)

## 13.3 Data boundaries

Separate:
- canonical public religious content
- source/license/provenance metadata
- public audio metadata
- user account data
- private user notes/bookmarks
- personal worship tracking
- personal audio recordings
- app preferences and device tokens

User-specific data must never leak into public content APIs or logs.

---

# 14. Database Domain Model

Initial domain model; refine after architecture audit.

## Public content
- `quran_editions`
- `quran_surahs`
- `quran_ayahs`
- `quran_juz`
- `quran_page_mappings`
- `quran_translations`
- `quran_translation_ayahs`
- `tafsir_sources`
- `tafsir_entries`
- `hadith_collections`
- `hadith_books`
- `hadith_entries`
- `hadith_gradings`
- `dua_categories`
- `dua_entries`
- `islamic_library_items`
- `content_sources`
- `content_licenses`
- `content_versions`
- `content_validation_runs`

## Audio
- `reciters`
- `audio_assets`
- `audio_segments`
- `audio_rights`
- `audio_download_metadata`

## Self-learning reference
- `arabic_letters`
- `arabic_letter_forms`
- `harakat_items`
- `reading_examples`
- `tajweed_rules`
- `tajweed_examples`
- `learning_audio_assets`
- `self_practice_items`

এই টেবিলগুলো কোনো course enrollment বা teacher workflow তৈরি করবে না।

## User and personal data
- `users`
- `user_sessions`
- `user_preferences`
- `user_bookmarks`
- `user_notes`
- `user_reading_progress`
- `user_audio_preferences`
- `user_practice_recordings`
- `user_amal_items`
- `user_amal_logs`
- `user_goals`
- `user_reminders`
- `user_downloads`
- `user_sync_state`

## Prayer/calculation
- `prayer_calculation_preferences`
- `user_locations` (শুধু প্রয়োজন ও সম্মতি অনুযায়ী; location retention সীমিত)
- `prayer_time_cache` (যদি প্রয়োজন হয়)

## Database rules
- foreign keys
- unique constraints
- appropriate indexes
- created/updated timestamps
- soft delete only where justified
- migrations
- backup/restore strategy
- privacy retention policy
- no role tables for Admin/Teacher/Student
- no course, enrollment, classroom, teacher assignment or admission tables

---

# 15. API & Application Contracts

API names implementation অনুযায়ী বদলাতে পারে; behaviour ও security requirements বজায় রাখতে হবে।

## Public Quran
- `GET /api/quran/editions`
- `GET /api/quran/surahs`
- `GET /api/quran/surahs/:surahId`
- `GET /api/quran/ayahs/:ayahId`
- `GET /api/quran/juz/:juzNumber`
- `GET /api/quran/search`
- `GET /api/quran/translations`

## Audio
- `GET /api/reciters`
- `GET /api/reciters/:id/audio`
- `GET /api/audio/:assetId`
- audio streaming/range support where applicable

## Self-learning reference
- `GET /api/learn/arabic`
- `GET /api/learn/qaida`
- `GET /api/learn/tajweed`
- `GET /api/learn/practice`

এগুলো self-study content endpoints; কোনো class বা teacher system নয়।

## Islamic library
- `GET /api/hadith`
- `GET /api/hadith/:id`
- `GET /api/tafsir`
- `GET /api/dua`
- `GET /api/library`

## Prayer and tools
- `GET /api/prayer-times`
- `GET /api/qibla`
- `POST /api/zakat/calculate`
- `GET /api/ramadan`

## Optional account and personal data
- `POST /api/auth/...`
- `GET /api/me`
- `GET/POST/DELETE /api/me/bookmarks`
- `GET/POST/DELETE /api/me/notes`
- `GET/POST /api/me/amal`
- `GET/POST /api/me/goals`
- `GET/POST /api/me/preferences`
- `POST /api/me/export`
- `DELETE /api/me/account`

Public Quran content should not require login. Every private endpoint must enforce ownership and authorization.

---

# 16. Content Sources, Licensing & Verification

## 16.1 Content source registry

Every dataset must include:
- source name
- source URL or publication reference
- author/publisher/reciter
- language
- edition/version
- license/permission terms
- attribution requirements
- import date
- checksum
- validation status
- notes and known limitations

## 16.2 Quran text

- use a trusted, established Quran text dataset or licensed publisher source.
- preserve the selected script and riwayah/edition.
- compare counts and checksums against trusted reference data.
- ensure all 114 surahs and 6236 ayahs only where the chosen counting convention/source uses that count; document numbering convention.
- do not assume all Mushaf page mappings are identical.
- do not silently normalize away meaningful Arabic characters or diacritics.

## 16.3 Translation and tafsir

- translations are copyrighted works unless explicitly public domain or licensed for use.
- obtain permission or use a license that permits the intended distribution.
- display translator, title, edition and source.
- distinguish translation from Quran's original Arabic.
- tafsir excerpts must preserve citations and context.

## 16.4 Hadith

- record collection, edition, hadith number, narrator and grading source.
- do not invent or automatically assign grading.
- preserve differences among scholars/editions.
- copyright applies to modern translations and edited databases.

## 16.5 Audio

- use official/licensed audio sources.
- verify reciter identity and surah/ayah mapping.
- do not rehost if terms prohibit it.
- external streaming integration must respect provider terms and availability.
- offline downloads only with explicit rights.

## 16.6 Release gate

A content item cannot be marked verified unless required source, edition and license/provenance fields are complete and validation passes. Missing permission is a blocker, not a reason to scrape or copy.

---

# 17. AI Features & Guardrails

AI may assist with:
- natural-language navigation/search across verified content
- explaining app features
- summarizing non-sacred product help documentation
- optional personal study organization

AI must not:
- generate Quran text, hadith wording, citations, grading or tafsir and present them as authentic
- fabricate religious rulings
- claim to replace scholars
- make unsupported claims about recitation correctness
- use private voice recordings for model training without explicit informed consent

If AI is added, responses about religion must retrieve from approved sources, show references and communicate uncertainty. When reliable source material is unavailable, the assistant must say so.

---

# 18. Security, Privacy & Safety

- secure password hashing using a current proven algorithm
- secure, HttpOnly, SameSite cookies where session auth is used
- CSRF protection where applicable
- rate limiting
- input validation and output encoding
- SQL injection protection
- XSS protection
- secure headers and CSP
- least-privilege database credentials
- secrets outside source control
- encrypted transport
- secure file upload validation
- malware scanning where appropriate
- private user data authorization tests
- account export and deletion
- backup encryption and restore drills
- dependency and container vulnerability scanning
- audit logs for security-relevant system events without logging private religious notes or sensitive content unnecessarily

No admin dashboard or admin role is to be introduced as a shortcut for content management.

---

# 19. Accessibility, Performance & Reliability

## Accessibility
- WCAG-aligned contrast
- keyboard navigation
- screen reader labels
- scalable text
- reduced motion
- focus states
- semantic landmarks
- Arabic RTL correctness
- Bengali screen reader and font checks

## Performance
- fast first render
- route-level code splitting
- lazy-load large libraries
- cache public immutable content
- stream audio efficiently
- optimize images/fonts
- support low-end Android devices
- monitor Core Web Vitals

## Reliability
- graceful offline state
- retry with backoff
- database backup
- migration rollback strategy where feasible
- health/readiness checks
- error boundaries
- no silent data loss
- sync conflict resolution for personal data

---

# 20. Testing & Quality Gates

## Automated tests
- unit tests for domain logic
- integration tests for APIs/database
- end-to-end user journeys
- accessibility tests
- security tests
- responsive visual checks
- audio player tests
- offline/cache tests
- migration and backup/restore tests

## Critical user journeys
1. Guest opens app and reads a Quran surah.
2. User changes Arabic font size and translation.
3. User searches a surah/ayah and opens exact reference.
4. User selects a reciter and plays a surah.
5. User repeats a selected ayah.
6. User follows ayah highlighting where verified timing exists.
7. User opens Arabic letters and practices independently.
8. User reads a tajweed rule with verified examples.
9. User records and deletes personal recitation.
10. User saves a bookmark and note.
11. User tracks daily amal and views private history.
12. User checks prayer times and changes calculation method.
13. User uses Qibla with sensor unavailable fallback.
14. User calculates zakat and sees assumptions.
15. User reads hadith and sees source/grading provenance.
16. User uses permitted offline content.
17. Optional account syncs personal data across devices.
18. User exports and deletes account data.

## Religious content QA
- Quran text integrity test
- surah/ayah numbering validation
- Arabic shaping/RTL visual test
- translation-to-ayah mapping validation
- audio-to-surah mapping validation
- source/license completeness check
- no placeholder sacred text in production build

---

# 21. Deployment & Operations

- production Docker images
- production environment configuration
- PostgreSQL deployment and migration procedure
- HTTPS
- domain and DNS instructions
- reverse proxy configuration
- backup schedule and restore procedure
- logs and monitoring
- uptime/health checks
- PWA manifest and service worker
- Android/iOS packaging strategy if included in chosen delivery scope
- release notes
- rollback procedure
- security checklist
- content provenance and license register

Do not claim production deployment is complete unless the actual target server, domain, credentials and external dependencies are available and deployment has been verified. If access is unavailable, produce tested deployment artifacts and exact deployment instructions, and mark external deployment as blocked.

---

# 22. Exactly Six Master Commands — Full Implementation Roadmap

The coding agent must complete the entire product within these six major commands. Each command is a self-contained execution phase with internal subtasks. Do not create a seventh command or ask the user to run extra prompts. The agent must autonomously break each phase into smaller tasks, implement code, run tests, fix failures and report evidence.

**Important:** Six commands are six large phases, not six small coding tasks. Each command must do real implementation. Do not stop after producing a plan, mockup or placeholder.

## MASTER COMMAND 1 — Repository Audit, Product Foundation, UX & Architecture

### Scope
- Read this entire `নির্দেশনা.md`.
- Audit the full repository and existing work.
- Remove/replace any mistaken LMS, course administration, teacher, student, admission or admin-panel assumptions from the product plan/code, without destroying unrelated valid work.
- Confirm coherent stack and document decisions.
- Create the complete information architecture and navigation.
- Implement NOOR brand tokens, typography, responsive design system and application shell.
- Implement home screen and all major route/screen skeletons with real navigation and states.
- Establish backend, PostgreSQL, migrations, environment configuration and API foundation.
- Establish content source registry and validation pipeline foundation.
- Establish tests, lint, typecheck, CI and developer documentation.

### Required implementation
- working app shell
- responsive home screen
- Quran/Audio/Amal/More navigation
- reusable UI components
- real database connection and first migrations
- health endpoint
- `.env.example`
- Docker/local development setup
- `ARCHITECTURE.md`, `PROJECT_STATUS.md`, `TASKS.md`, `DECISIONS.md`, `SECURITY.md`, `CONTENT_SOURCES.md`, `README.md`

### Acceptance
- app boots locally
- production build succeeds
- lint and typecheck pass
- database connects and migrations run
- responsive navigation works
- no Admin Panel, Teacher, Student, LMS or admission features exist
- no Firebase
- all blockers documented

## MASTER COMMAND 2 — Quran Data Foundation, Complete Quran Reader & Search

### Scope
Implement a real Quran content pipeline and complete Quran reader.

### Required implementation
- select and document trusted Quran Arabic source/edition
- import all available verified Quran data
- implement source/version/checksum validation
- store all 114 surahs and ayahs for selected edition
- import only licensed/permission-cleared translations
- implement surah/juz/ayah navigation
- implement Arabic reading modes and translation display
- implement Arabic RTL typography and adjustable reading settings
- implement search by surah, ayah and available translation
- implement last-read progress
- implement ayah actions: bookmark, note, copy/share where permitted
- implement responsive reader for mobile/tablet/desktop
- add Quran integrity tests and visual tests

### Acceptance
- complete Quran navigation works for the selected verified edition
- every displayed verse has stable surah/ayah reference
- Arabic text passes integrity validation
- translations show translator/source/edition
- search opens the correct reference
- no fabricated or placeholder ayah/translation
- offline/cache foundations work for permitted public text
- all tests pass

If a translation license is unavailable, do not copy it. Complete the architecture and reader with a clearly disclosed, legally usable source or mark that specific translation as a blocker.

## MASTER COMMAND 3 — Reciter Library, Audio Player & Follow-Along

### Scope
Implement real Quran audio catalogue, player and verified synchronization.

### Required implementation
- reciter catalogue and metadata
- verified source/provider integration
- surah audio playback
- play from selected ayah where source supports it
- play/pause, seek, next/previous, repeat ayah/range/surah
- background playback and media controls where platform supports
- playback speed where appropriate
- queue/playlist
- sleep timer
- audio caching/download only when rights permit
- current ayah highlighting using verified segment/timing data
- auto-scroll and playback recovery
- clear unavailable-source/error states
- source/license registry and tests

### Acceptance
- at least one legally usable, verified recitation source is actually integrated and playable
- reciter and recording identity are accurately displayed
- playback controls work on supported devices
- ayah synchronization only appears where timing is verified
- no fake reciter entries or fake audio URLs
- no unauthorized audio rehosting
- audio tests pass

The desired catalogue includes renowned qaris and Makkah/Madinah imams, but each recording must be verified individually. If rights or API access prevents a specific recording, disclose it and provide a compliant source integration path rather than pretending it is available.

## MASTER COMMAND 4 — Self-Learning Quran Reference & Personal Practice

### Scope
Build the self-study experience. This is not a course platform and must not introduce teachers, students, enrollments, assignments or classroom management.

### Required implementation
- Arabic alphabet and letter forms
- harakat, tanween, sukoon, shaddah and joining examples
- Noorani Qaida-style self-study reference using permitted content
- makharij and sifat reference
- tajweed rules with verified examples and audio
- beginner-friendly Bangla explanations
- practice screens and self-guided progress
- personal voice recording, playback, re-record and delete
- local-first storage and optional secure sync
- clear privacy controls and limitations of any speech analysis
- accessibility and Arabic rendering tests

### Acceptance
- user can independently browse and practice the complete implemented learning reference
- audio examples play from verified sources
- user can record, replay and delete their own recitation
- no teacher review or teacher/student workflow
- no copyrighted Qaida content copied without permission
- no unsupported AI tajweed correctness claims
- tests pass

## MASTER COMMAND 5 — Amal, Hadith, Tafsir, Dua, Prayer & Islamic Tools

### Scope
Implement the rest of the user's daily Islamic lifestyle toolkit.

### Required implementation
- personal daily amal checklist
- custom habits, goals, history and reports
- private bookmarks and notes
- hadith library with collection, edition, references and grading provenance
- tafsir reader with author/edition/source citations
- dua and adhkar library with references
- tasbih counter
- prayer times with calculation method settings
- Qibla direction with sensor fallback
- Ramadan and fasting tracker
- zakat calculator with visible assumptions and methodology
- optional user account, settings and private sync
- global search across available verified library content
- opt-in reminders and notifications
- offline support for permitted content
- export/delete personal data

### Acceptance
- every module is functional and uses real data or clearly identified unavailable source states
- hadith grading and references are not invented
- prayer time calculation method is visible
- zakat assumptions are visible
- user tracking is private and explicitly self-reported
- guest access remains available for public content
- optional account sync and deletion work
- no admin/teacher/student/LMS functionality
- tests pass

## MASTER COMMAND 6 — Full Integration, Security, QA, Optimization & Production Release

### Scope
Integrate the complete NOOR product and finish production engineering.

### Required implementation
- integrate all six navigation areas and all feature modules
- resolve broken routes, inconsistent design and duplicate code
- verify database schema, migrations and indexes
- verify source/license/provenance for every religious content item
- complete responsive UI and accessibility
- complete authentication/session security for optional accounts
- complete privacy controls, export and deletion
- test audio, background playback, offline and sync
- test Arabic RTL, Bengali typography and multilingual layout
- run full unit, integration, end-to-end, accessibility and security suites
- dependency/container vulnerability audit
- performance optimization
- backup/restore validation
- production Docker build
- production environment template
- deployment guide and rollback plan
- final README and release notes
- remove demo placeholders and unused scaffolding

### Acceptance
- all required user journeys pass
- production build succeeds
- all critical tests pass
- no critical/high security vulnerability remains unexplained
- no fabricated Quran/hadith/reciter/source/license information
- no unauthorized content distribution
- no Admin Panel, Teacher, Student, course administration or admission feature
- no Firebase
- deployment is actually verified if credentials/hosting are available; otherwise exact deployment artifacts and clearly documented external blocker are provided
- final implementation report lists completed features, tests, known limitations and deployment status

**Command 6 must finish integration and release readiness. Do not ask the user to run a seventh command.**

---

# 23. Definition of Done

NOOR can be called complete only when:

1. The application is a working software product, not just a design.
2. Quran reader supports the complete verified selected Quran edition.
3. Audio playback works with real, permitted recordings.
4. Self-learning reference works without teacher/course infrastructure.
5. Personal practice recording works with privacy controls.
6. Hadith, tafsir, dua and library modules have real source-backed content.
7. Prayer, Qibla, Ramadan and zakat tools work with visible assumptions.
8. Personal amal, bookmarks, notes and optional sync work.
9. Guest use remains possible.
10. Arabic, Bengali and English layouts are tested.
11. Offline features respect licenses.
12. Security, backup, accessibility and performance checks are complete.
13. Exactly six Master Commands have been used.
14. No Admin Panel, teacher/student, LMS or admission system exists.
15. No Firebase is used.
16. Deployment status is truthful and evidenced.

---

# 24. Risks & Non-Negotiable Rules

| Risk | Required mitigation |
|---|---|
| Incorrect Quran text | Trusted source, checksums, reference validation |
| Wrong ayah mapping | Stable IDs and edition-aware mapping tests |
| Unlicensed translation | License check before import |
| Unauthorized recitation audio | Source permission and attribution |
| Fake audio synchronization | Verified timing data only |
| Incorrect hadith grading | Preserve named grading source |
| Fiqh differences | Show methodology and attribution |
| Prayer time variation | User-selectable calculation settings |
| Zakat methodology differences | Explain assumptions and references |
| Voice privacy | Explicit consent, private storage, delete/export |
| User data leakage | Ownership checks, encryption, security tests |
| Scope drift into LMS/admin | Explicitly prohibited throughout the project |
| Incomplete deployment | Honest blocker and reproducible deployment artifacts |

---

# 25. Required Project Documentation

Maintain these files throughout all six commands:

- `README.md` — setup, features and usage
- `ARCHITECTURE.md` — system architecture and module boundaries
- `PROJECT_STATUS.md` — actual completion status
- `TASKS.md` — task checklist and blockers
- `DECISIONS.md` — technology and product decisions
- `SECURITY.md` — security controls and operational guidance
- `CONTENT_SOURCES.md` — Quran, translation, hadith, tafsir, audio source/license register
- `CHANGELOG.md` — release changes
- `DEPLOYMENT.md` — production deployment and rollback instructions
- `TESTING.md` — test commands and results

Never mark a feature complete unless it has been implemented and tested.

---

# 26. First Run Instructions for the Coding Agent

1. Read this entire document before making changes.
2. Audit the existing repository.
3. Treat Section 0 as the strict product boundary.
4. Do not add Admin Panel, Teacher, Student, LMS, course administration or admission.
5. Do not use Firebase.
6. Work through exactly six Master Commands in order.
7. Within each command, create internal subtasks and execute them autonomously.
8. Implement real code, database, APIs, content pipelines and tests; do not stop at planning or mockups.
9. Never fabricate sacred text, religious sources, audio, licenses, test results or deployment status.
10. At the end of each command, provide a concise evidence-based implementation report and proceed only after its acceptance criteria pass.
11. Do not ask the user to create extra prompts or a seventh command.
12. Command 6 must integrate, harden, test and prepare the complete application for production release.

**Final product definition:** NOOR is one unified, public-facing Quran and Islamic lifestyle application for ordinary Muslims: read the Quran, listen to renowned verified reciters, learn independently, practice recitation, read trusted Islamic sources, manage daily worship tools and keep private personal progress. It is not a school, course platform, LMS, teacher portal or admin-managed institution.
