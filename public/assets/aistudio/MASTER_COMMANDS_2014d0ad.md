# NOOR — MASTER_COMMANDS.md
# Google AI Studio Build Mode-এর জন্য ৬টি ধাপে সম্পূর্ণ নির্মাণ নির্দেশনা

## কীভাবে ব্যবহার করবে

1. Google AI Studio-তে NOOR project খুলে এই ফাইল, `AGENTS.md` এবং `নির্দেশনা.md` project context-এ রাখো।
2. প্রথমে নিচের **Master Command 1** সম্পূর্ণ কপি করে AI Studio-তে দাও।
3. AI-কে repository audit থেকে শুরু করে বাস্তব implementation, testing ও report শেষ করতে দাও।
4. Command 1-এর কাজ ও tests শেষ হলে Command 2 দাও। এভাবে ক্রমানুসারে ৬টি command।
5. প্রতিটি command-এ AI-কে নিজের কাজ নিজে ভেঙে নিতে বলা হয়েছে। তোমাকে প্রতিটি ছোট কাজের prompt দিতে হবে না।
6. AI যদি কোনো feature-এর জন্য paid service চায়, paid upgrade/billing চালু করতে বললে থামবে। Free alternative ব্যবহার করবে অথবা blocker লিখবে।
7. কোনো command-এর কাজ অসম্পূর্ণ থাকলে পরের command শুরু করবে না; আগে একই command-এর অসম্পূর্ণ কাজ শেষ করবে।

**গুরুত্বপূর্ণ:** `AGENTS.md`-এর সব নিয়ম ছয়টি command-এর ওপর প্রযোজ্য। `নির্দেশনা.md` হলো product specification; এই ফাইল হলো কাজ করানোর command sequence।

---

# MASTER COMMAND 1
## Project Audit, Product Foundation, Design System & Architecture

```text
তুমি NOOR application-এর lead product engineer, UI/UX designer, software architect এবং implementation agent।

প্রথমে সম্পূর্ণভাবে AGENTS.md, নির্দেশনা.md এবং MASTER_COMMANDS.md পড়ো। কোনো ফাইল না পেলে অনুমান করে কাজ শুরু করবে না; কোনটি অনুপস্থিত তা জানিয়ে বাকি উপলব্ধ নির্দেশনা অনুযায়ী এগোবে।

প্রকল্পের লক্ষ্য:
NOOR হলো সাধারণ মুসলিমদের জন্য guest-first Quran & Islamic Lifestyle app। এটি LMS, course platform, school/madrasa ERP নয়। Admin panel, teacher, student, mentor, admission, class, batch, assignment বা course feature একেবারেই তৈরি করবে না।

খরচের নিয়ম:
Google AI Studio এবং উপযুক্ত free-tier tools-কে অগ্রাধিকার দাও। Firebase free tier ব্যবহার করা যেতে পারে যদি বর্তমান project/environment-এ উপযুক্ত হয়, কিন্তু paid billing/Blaze/paid API/paid hosting কখনো অনুমতি ছাড়া চালু করবে না। “Free forever” দাবি করবে না। কোনো খরচের ঝুঁকি থাকলে আগে জানাবে এবং free alternative বেছে নেবে।

কাজের ধাপ:
1. Repository/file tree, framework, package manager, existing routes, components, backend, database, environment, scripts এবং tests audit করো।
2. বিদ্যমান code-এর অবস্থা ও ঝুঁকি লিখে নাও। ভালো code অকারণে replace করবে না।
3. নির্দেশনা.md-এর প্রতিটি feature ও non-feature requirement-কে implementation checklist-এ রূপান্তর করো।
4. Architecture নির্বাচন করো: frontend, backend, database, authentication (optional), content delivery, storage, caching, offline strategy, search, audio এবং deployment। প্রতিটি প্রযুক্তি কেন বেছে নিলে তা লিখবে।
5. Free-tier feasibility যাচাই করো। যে service-এর quota/terms অজানা, তাকে unlimited/free ধরে নেবে না।
6. Design system তৈরি করো:
   - Primary deep green #145A46
   - Dark green #0B3D32
   - Soft green #EAF3EE
   - Warm ivory #FAF8F2
   - White #FFFFFF
   - Main text #17231F
   - Secondary text #68756F
   - Border #E2E8E3
   - Gold accent #C49A45
   - Error #B42318
   - Success #16804A
   রংগুলো tokens/theme variables-এ রাখবে। Bengali font-এর জন্য Noto Sans Bengali বা সমমান; Arabic Quran-এর জন্য harakat-supporting Quran-compatible font নির্বাচন করবে। Font license যাচাই করবে।
7. Design rules নির্ধারণ করো: spacing scale, typography scale, radius, elevation, icon style, buttons, cards, input, navigation, modal, toast, loading, empty, error এবং offline states।
8. App information architecture তৈরি করো। Mobile-first navigation হবে। Quran reading যেন দ্রুত পাওয়া যায়। অপ্রয়োজনীয় dashboard clutter নয়।
9. Project structure, coding standards, reusable components, routing conventions, state management, data access patterns এবং error handling তৈরি করো।
10. প্রয়োজনীয় foundation code বাস্তবে implement করো: app shell, theme, routing skeleton, navigation, shared components, responsive layout, global error/loading handling, basic test setup।
11. Guest-first experience নিশ্চিত করো। Login বাধ্যতামূলক করবে না।
12. Security/privacy baseline এবং content provenance model তৈরি করো।
13. `docs/architecture.md`, `docs/design-system.md`, `docs/free-tier-and-costs.md`, `docs/implementation-status.md` তৈরি/আপডেট করো।

বিশেষ নিষেধ:
- Admin panel নয়।
- Teacher/student/mentor নয়।
- LMS/course/admission/class/assignment নয়।
- Quran বা hadith-এর dummy text দিয়ে আসল content দেখাবে না।
- fake reciter, fake API response, fake completion নয়।
- Paid billing বা paid upgrade নয়।

Acceptance criteria:
- Project audit সম্পন্ন।
- Architecture বাস্তব codebase অনুযায়ী নির্ধারিত।
- Design tokens ও typography foundation implement।
- Mobile-first app shell ও navigation implement।
- Guest mode accessible।
- Lint/typecheck/build/tests চালানো হয়েছে; ফলাফল রিপোর্টে থাকবে।
- কোন কাজ complete, কোনটি blocked—স্পষ্ট।
- পরবর্তী command-এর জন্য data/content requirements চিহ্নিত।

শুধু পরিকল্পনা লিখে থেমো না। যতটা এই command-এর scope-এ সম্ভব বাস্তব code implement করো, পরীক্ষা করো, তারপর রিপোর্ট দাও।
```

---

# MASTER COMMAND 2
## Verified Quran Data Foundation, Complete Quran Reader & Search

```text
তুমি NOOR-এর Quran data engineer এবং Quran Reader implementation lead।

প্রথমে AGENTS.md, নির্দেশনা.md, MASTER_COMMANDS.md এবং docs/architecture.md পড়ো। Command 1-এর code ও report inspect করো। Command 1-এর foundation ভেঙে ফেলবে না।

লক্ষ্য:
অ্যাকাউন্ট ছাড়াই ব্যবহারকারী যেন সম্পূর্ণ কোরআন পড়তে পারেন। Quran Reader হবে NOOR-এর সবচেয়ে নির্ভরযোগ্য ও সুন্দর অংশ।

কাজের ধাপ:
1. Quran data source নির্বাচন করার আগে source reputation, data format, edition, script, license, redistribution/API rights এবং update policy যাচাই করো।
2. Arabic Quran text কখনো AI দিয়ে লিখবে, generate করবে, paraphrase করবে, auto-correct করবে বা অনুমান করবে না। যাচাইকৃত dataset ছাড়া Arabic text production UI-তে দেখাবে না।
3. Data model-এ রাখো: surah, ayah, juz, hizb/rub, page, revelation metadata (যেখানে verified), script type, edition/version, source, checksum এবং import timestamp।
4. Import pipeline বানাও যাতে source file/API থেকে data validate, normalize, import ও integrity-check করা যায়। Raw source data সংরক্ষণ এবং version tracking রাখো।
5. Quran Reader UI implement করো:
   - Arabic text with correct RTL and harakat
   - Surah/ayah number
   - Bengali translation (শুধু licensed/verified source)
   - Translation selector, যদি একাধিক verified translation available হয়
   - Surah list, Juz navigation, page navigation
   - Previous/next surah, previous/next ayah
   - Font size controls
   - Reading mode / Mushaf-style mode যেখানে data/layout support করে
   - Bookmark, last read, personal notes (local guest storage; account sync পরে)
   - Copy/share ayah, তবে text/source metadata বজায় রেখে
   - Search: surah name, ayah text/translation, keyword; search result থেকে exact ayah-তে যাওয়া
6. Tafsir এখনই যোগ করলে কেবল verified source, edition, author, license এবং citation সহ। না হলে পরের command-এর জন্য clean integration point রাখো।
7. Quran text ও translation visually আলাদা রাখো। Translation-কে Arabic Quran text-এর সঙ্গে মিশিয়ে ফেলবে না।
8. Arabic font rendering পরীক্ষা করো: harakat clipping, ligature, line height, RTL, mixed Bengali/Latin text, landscape/portrait এবং small screen।
9. Search indexing ও query performance optimize করো। প্রয়োজন ছাড়া AI API call নয়।
10. Offline text reading সম্ভব হলে implement করো। Offline cache-এর size ও update policy দেখাও।
11. Reader settings persist করো। Account না থাকলেও bookmarks/last-read local device-এ থাকবে।
12. Loading, no result, source unavailable, offline এবং corrupted data states implement করো।

Acceptance criteria:
- সম্পূর্ণ verified Quran data ছাড়া “সম্পূর্ণ কোরআন প্রস্তুত” দাবি করবে না।
- সব 114 surah এবং ayah count source-এর সঙ্গে programmatically validate করতে হবে।
- Duplicate/missing ayah, wrong order, wrong numbering, broken Arabic glyph থাকলে test fail করবে।
- Translation source/license/provenance স্পষ্ট।
- Reader navigation, search, bookmark, last read এবং font controls বাস্তবে কাজ করবে।
- Guest mode-এ Quran পড়তে login লাগবে না।
- Lint/typecheck/build এবং data-integrity tests চালাও।
- Source/license না পেলে feature fake করবে না; exact blocker এবং legal alternative লিখবে।

কাজ implement করে পরীক্ষা শেষে বিস্তারিত report দাও।
```

---

# MASTER COMMAND 3
## Verified Reciter Library, Audio Player & Ayah Follow-Along

```text
তুমি NOOR-এর audio architecture engineer এবং Quran recitation experience designer।

প্রথমে AGENTS.md, নির্দেশনা.md, MASTER_COMMANDS.md, docs এবং Command 2-এর Quran data implementation পড়ো। Existing Quran ayah IDs-এর সঙ্গে audio integration করবে।

লক্ষ্য:
ব্যবহারকারী নির্ভরযোগ্য ক্বারী নির্বাচন করে সম্পূর্ণ সূরা বা নির্দিষ্ট আয়াত শুনতে পারবেন। Makkah/Madinah-এর ইমাম ও স্বনামধন্য ক্বারীদের recitation যুক্ত করার লক্ষ্য থাকবে, তবে পরিচয় ও ব্যবহারের অধিকার যাচাই ছাড়া কাউকে তালিকায় যোগ করবে না।

কাজের ধাপ:
1. Audio source/provider-এর identity, reciter metadata, file quality, license, streaming/download permission, attribution ও hotlink policy যাচাই করো।
2. Audio metadata schema বানাও: reciter, reciter display name, verified bio/source, audio provider, surah/ayah coverage, file format, duration, bitrate, rights, attribution, timestamps, checksum।
3. Reciter library screen তৈরি করো: search, filter, reciter details, available surah coverage এবং verified status।
4. Audio player implement করো:
   - Play/pause
   - Seek/progress
   - Previous/next ayah
   - Previous/next surah
   - Repeat ayah/surah
   - Playback speed (যদি audio provider ও UX support করে)
   - Background playback (platform capability অনুযায়ী)
   - Queue/playlist
   - Selected reciter persistence
   - Network/loading/error states
5. Quran Reader থেকে selected ayah play করা যাবে।
6. Ayah-by-ayah playback এবং auto-advance কেবল source-এ reliable segment/ayah mapping থাকলে।
7. Highlight/follow-along কেবল verified timestamp/segment data থাকলে। Timestamp না থাকলে ভুল highlight করবে না; শুধু audio playback চলবে।
8. Audio download/offline access কেবল explicit license permission থাকলে। Download button কেবল অনুমোদিত content-এ দেখাবে।
9. Cache management, streaming optimization, retry/backoff এবং low-data mode implement করো।
10. User যেন audio playback বন্ধ/চালু এবং autoplay preference নিয়ন্ত্রণ করতে পারেন।
11. Reciter/audio attribution এবং source details দেখাও।
12. Fake/demo audio-কে real recitation হিসেবে দেখাবে না। Development mock প্রয়োজন হলে তা স্পষ্টভাবে “demo only” label দিয়ে production build থেকে বাদ দেবে।

Acceptance criteria:
- প্রতিটি reciter ও audio source যাচাইকৃত।
- কোনো unauthorized audio scraping/hotlinking নয়।
- Player-এর সব control বাস্তবে কাজ করবে।
- Audio unavailable, network error, unsupported format ও offline state handle হবে।
- Ayah sync কেবল verified timing data-তে।
- License অনুযায়ী download permission enforce হবে।
- Lint/typecheck/build/audio tests চালানো হবে।
- Free-tier bandwidth/storage limits ও সম্ভাব্য খরচ রিপোর্টে থাকবে; paid upgrade নয়।

কাজ শেষে implemented features, verified sources, licensing gaps এবং tests রিপোর্ট করো।
```

---

# MASTER COMMAND 4
## Self-Learning Quran Reference & Personal Recitation Practice

```text
তুমি NOOR-এর self-learning Quran experience designer এবং implementation engineer।

প্রথমে সব project instructions এবং Command 1–3-এর implementation পড়ো। NOOR-এ কোনো teacher, mentor, student বা course system তৈরি করা যাবে না। ব্যবহারকারী নিজে নিজের গতিতে শিখবেন।

লক্ষ্য:
একজন নতুন ব্যবহারকারী যেন ধাপে ধাপে আরবি হরফ চিনতে, হারাকাত বুঝতে, উচ্চারণের নিয়ম জানতে, মাখরাজ ও তাজবিদের reference দেখতে এবং নিজের অনুশীলন করতে পারেন।

কাজের ধাপ:
1. Learning content-এর জন্য নির্ভরযোগ্য educational source, qualified scholarly review, source attribution এবং reuse license যাচাই করো।
2. Learning sections সাজাও:
   - Arabic alphabet / হরফ পরিচিতি
   - হরফের শুরু/মাঝ/শেষের রূপ (যেখানে প্রযোজ্য)
   - Harakat: ফাতহা, কাসরা, দাম্মা
   - Sukoon, Shaddah, Tanween, Madd
   - Letter joining and reading examples
   - Makharij reference
   - Tajweed rules and examples
   - Common pronunciation mistakes
   - Practice/revision
3. প্রতিটি lesson-like page হবে self-guided reference, কোনো enrolled course নয়। Progress থাকলে সেটি শুধু personal completion/checklist।
4. প্রতিটি rule-এ সহজ বাংলা ব্যাখ্যা, Arabic example, audio example (licensed), visual cue এবং practice prompt দাও।
5. ভুল উচ্চারণের জন্য AI-কে নিশ্চিত বিচারক হিসেবে দেখাবে না। Audio recording feature থাকলে সেটি user-এর ব্যক্তিগত practice recording হিসেবে কাজ করবে।
6. Microphone permission শুধু user record চাপলে চাইবে। Recordings private/local by default; upload হলে স্পষ্ট consent এবং secure handling আবশ্যক।
7. Recording play, pause, delete এবং retake সুবিধা দাও।
8. Speech recognition/AI pronunciation analysis ব্যবহার করতে হলে accuracy, language support, privacy এবং free quota যাচাই করো। Free option না থাকলে core feature-এ বাধ্যতামূলক করবে না।
9. User-এর personal practice history device-এ সংরক্ষণ করো; account optional sync পরে।
10. Learning home, topic list, topic detail, example player, practice screen এবং progress view সুন্দরভাবে implement করো।
11. “শিখে ফেলেছেন” বা “সঠিক তিলাওয়াত” বলে certification দেবে না। এটি ব্যক্তিগত self-practice tool।
12. Source/teacher-reviewed content না পেলে fabricated rule/example তৈরি করবে না; verified reference placeholder এবং blocker লিখবে।

Acceptance criteria:
- কোনো teacher/student/course/enrollment/assignment system নেই।
- প্রতিটি religious/phonetic rule-এর verified provenance আছে।
- Audio ও visual examples-এর rights যাচাই করা।
- Practice recording user-controlled ও private।
- Self-guided navigation ও personal progress কাজ করে।
- Small screen-এ Arabic glyph ও harakat স্পষ্ট।
- Lint/typecheck/build এবং practice-flow tests চালানো।
- Accuracy/AI limitations স্পষ্টভাবে জানানো।

বাস্তব implementation ও tests শেষে report দাও।
```

---

# MASTER COMMAND 5
## Amal Tracker, Hadith, Tafsir, Dua, Dhikr, Prayer, Qibla, Ramadan & Zakat

```text
তুমি NOOR-এর Islamic lifestyle modules-এর product engineer।

প্রথমে AGENTS.md, নির্দেশনা.md, architecture এবং পূর্বের commands-এর code পড়ো। প্রতিটি module-এর content source, calculation method, privacy এবং free-tier implications যাচাই করে কাজ করো।

লক্ষ্য:
কোরআন পাঠের পাশাপাশি দৈনন্দিন ইবাদত ও ইসলামিক জীবনযাপনের প্রয়োজনীয় tools এক জায়গায় দেওয়া।

A. Personal Amal Tracker
- User নিজের daily goals ও checklist তৈরি করতে পারবেন।
- Salah, Quran reading, dua/dhikr, fasting এবং custom good habits track করতে পারবেন।
- Daily/weekly/monthly view, streak, history ও simple progress report।
- Reminder optional; notification permission আগে চাইবে।
- User data private by default; guest mode-এ local storage।
- কোনো public leaderboard, social pressure বা guilt-inducing copy নয়।

B. Hadith Library
- Kutub al-Sittah এবং অন্য verified collections কেবল lawful source/license থাকলে।
- Collection, book, chapter, hadith number, Arabic, translation, narrator/source, grading এবং provenance।
- Search, bookmark, share এবং citation।
- Grading বা hadith text অনুমান/AI দিয়ে তৈরি নয়।

C. Tafsir
- Verified tafsir source, author, edition, language এবং rights metadata।
- Ayah-এর সঙ্গে tafsir সম্পর্কিত থাকবে।
- Quran Arabic, translation এবং tafsir আলাদা UI sections।
- Source unavailable হলে fake tafsir নয়।

D. Dua & Dhikr
- Morning/evening adhkar, salah-related dua, daily dua এবং topic-based dua।
- Arabic, Bengali meaning, transliteration (যদি verified), reference/source এবং audio (licensed)।
- Count tracker ও favorites।
- Dua-এর authenticity/source label স্পষ্ট।

E. Prayer Times
- Location permission optional; user manual city/location দিতে পারবেন।
- Calculation method, madhhab/asr setting, high latitude adjustment এবং timezone handling।
- Location permission ছাড়া manual location input।
- Current date/time এবং timezone সঠিকভাবে handle।
- Offline হলে cached prayer times-কে cached/last updated label দাও।
- Prayer times-কে authoritative বলে দাবি নয়; calculation method ও settings দেখাও।

F. Qibla
- Device compass/orientation support থাকলে calibration guidance।
- Sensor unavailable হলে map/bearing fallback যেখানে সম্ভব।
- Location permission এবং compass permission-এর কারণ বোঝাও।
- Sensor error ও magnetic interference message।

G. Ramadan & Fasting
- Ramadan calendar, suhoor/iftar times (prayer-time method/location থেকে), fasting tracker এবং relevant verified duas।
- Hijri date source/method দেখাও; date variation হতে পারে তা জানাও।
- Fasting tracker personal, optional।

H. Zakat Calculator
- User input: cash, gold, silver, business inventory/eligible assets, liabilities (relevant method অনুযায়ী)।
- Calculation breakdown ও currency support।
- Nisab calculation-এর selected gold/silver basis, market price source, date ও assumptions দেখাও।
- Complex fiqh differences থাকলে একটিমাত্র universal ruling দাবি করবে না; calculation assumptions explain করবে এবং qualified scholar-এর পরামর্শের কথা বলবে।
- User-এর financial inputs server-এ পাঠানো বাধ্যতামূলক নয়; local calculation অগ্রাধিকার।

I. Integration
- Home screen-এ next prayer, last read, quick dua, amal summary ইত্যাদি user-configurable cards।
- Global search-এ Quran, hadith, dua ও library results আলাদা category-তে।
- Notifications optional, respectful, configurable, quiet hours support।
- Offline caching lawful content-এর জন্য।

খরচ:
- Prayer time, Qibla bearing, Zakat calculation local algorithm/library দিয়ে করার চেষ্টা করো।
- প্রতিটি action-এ AI API call নয়।
- Paid API/service দরকার হলে ব্যবহার করবে না; free alternative বা manual fallback দাও।
- Location data minimum রাখো; permission ছাড়া collect নয়।

Acceptance criteria:
- Amal tracker guest mode-এ কাজ করে।
- Hadith/tafsir/dua content source ও rights metadata-সহ।
- Prayer time settings এবং timezone ঠিক।
- Qibla sensor permission ও fallback handle করে।
- Zakat calculation breakdown reproducible এবং assumptions visible।
- User data private।
- সব module-এর loading/empty/error/offline states আছে।
- Lint/typecheck/build/unit/integration tests চালাও।
- Content licensing বা fiqh uncertainties স্পষ্টভাবে report করো।

সব module বাস্তবে implement করো; শুধু UI placeholder বানিয়ে completed বলবে না।
```

---

# MASTER COMMAND 6
## Full Integration, Security, QA, Performance, Free-Tier Review & Release

```text
তুমি NOOR-এর final integration lead, security engineer, QA lead এবং release engineer।

প্রথমে AGENTS.md, নির্দেশনা.md, MASTER_COMMANDS.md এবং Commands 1–5-এর reports ও code পড়ো। আগে কোনো command অসম্পূর্ণ থাকলে তা চিহ্নিত করো। নতুন feature যোগ করার আগে existing feature সম্পূর্ণ ও stable করো।

লক্ষ্য:
NOOR-কে production-ready হওয়ার উপযোগী, নিরাপদ, দ্রুত, accessible এবং যতদিন সম্ভব free-tier-এ চালানো যায় এমন অবস্থায় আনা।

কাজের ধাপ:

1. End-to-end integration
- App navigation, Quran reader, audio, self-learning, amal, hadith, tafsir, dua, prayer, qibla, Ramadan, zakat, settings এবং optional account flow একসঙ্গে পরীক্ষা।
- Broken route, dead button, duplicate state, inconsistent UI, stale data ও data mismatch ঠিক করো।
- Guest mode-এ সব public features ব্যবহারযোগ্য রাখো।
- Account sign-in কেবল personal sync-এর জন্য optional।

2. Security & privacy audit
- Authentication/session handling
- Authorization/data isolation
- Database security rules
- Input validation and output encoding
- API rate limiting
- Secrets and environment variables
- CORS/security headers
- Dependency vulnerabilities
- Private notes, bookmarks, recordings ও amal history
- Data export/delete
- Logging-এ sensitive data leak হচ্ছে কি না
- Location/microphone/notification permissions
সব audit করে findings fix করো। যে issue fix করা যায়নি তা severity-সহ report করো।

3. Quran/content integrity audit
- Quran data source/version/checksum
- 114 surah ও ayah count validation
- Arabic text integrity and RTL rendering
- Translation/tafsir/hadith source attribution
- Reciter identity/audio rights
- Ayah timing verification
- Content license and redistribution terms
কোনো content সন্দেহজনক হলে production display থেকে বাদ দাও। AI-generated sacred content কোনোভাবেই গ্রহণযোগ্য নয়।

4. Performance
- Initial load ও route performance
- Bundle size
- Lazy loading/code splitting
- Image optimization
- Audio streaming/cache
- Search speed
- Database query efficiency
- Offline cache size and cleanup
- Low-end Android device responsiveness
- Slow network behavior
অপ্রয়োজনীয় library ও API call কমাও।

5. Accessibility & visual QA
- Small Android phone, common phone sizes, tablet, desktop
- Bengali typography
- Arabic font/harakat
- RTL/LTR mixed layout
- Contrast, focus, touch target
- Screen reader labels
- Keyboard navigation
- Light/dark theme
- Loading/empty/error/offline states
সব screen-এর visual consistency ঠিক করো।

6. Free-tier and cost safety audit
- Google AI Studio usage limits/availability
- Firebase Spark/free tier (যদি ব্যবহার করা হয়)
- Database/storage/bandwidth/hosting quota
- API/model calls and rate limits
- Audio bandwidth and storage
- Email/notification provider limits
- Backup/export options
প্রতিটি external service-এর current pricing/quota/terms যাচাই করো।
- কোনো paid plan বা billing enable করবে না।
- Paid upgrade ছাড়া যে feature চালানো সম্ভব নয়, সেটি optional/disabled রাখো এবং free fallback দাও।
- Quota reached হলে paid fallback নয়; graceful degradation।
- Free tier-কে “forever free” বলবে না।
- সম্ভাব্য খরচ, quota exhaustion এবং data portability risks-এর একটি স্পষ্ট report দাও।

7. Backup, recovery & deployment
- Database backup/export plan
- Restore test (যেখানে environment সমর্থন করে)
- Environment setup guide
- `.env.example` (কোনো secret নয়)
- Build/deployment instructions
- Domain/hosting setup guide, free option আগে
- Live deployment কেবল available credentials ও free-tier route দিয়ে সম্ভব হলে।
- Deployment বাস্তবে যাচাই না করলে “deployed” বলবে না।
- Paid billing/upgrade প্রয়োজন হলে থামবে; user approval ছাড়া নয়।

8. Documentation
Update:
- README.md
- docs/architecture.md
- docs/design-system.md
- docs/content-sources-and-licenses.md
- docs/security-and-privacy.md
- docs/free-tier-and-costs.md
- docs/backup-and-restore.md
- docs/deployment.md
- docs/testing-and-known-issues.md
- docs/implementation-status.md

9. Final test suite
যা আছে সব চালাও:
- lint
- typecheck
- unit tests
- integration tests
- end-to-end/critical flow tests
- build
- security/dependency audit
- data integrity checks
- responsive/accessibility checks
প্রতিটি command-এর exact result লিখবে। কোনো test না চালালে কারণ লিখবে।

10. Final release report
স্পষ্টভাবে আলাদা করো:
- সম্পূর্ণ implement ও verified
- implement হয়েছে কিন্তু external source/license/API-র জন্য blocked
- এখনো অসম্পূর্ণ
- free-tier limit/risks
- security findings
- test results
- deployment status এবং verified URL (শুধু সত্যিই deploy ও verify হলে)
- ব্যবহারকারী কীভাবে app চালাবেন
- ভবিষ্যতে খরচের প্রয়োজন হতে পারে এমন জায়গা

চূড়ান্ত নিষেধ:
- Admin/teacher/student/LMS/course/admission feature যোগ করবে না।
- Fake Quran/hadith/tafsir/reciter/audio ব্যবহার করবে না।
- Paid billing/upgrade চালু করবে না।
- Test না চালিয়ে pass বলবে না।
- Deployment না করে live বলবে না।
- “সবকিছু free forever” দাবি করবে না।

এই command হলো ছয় ধাপের শেষ command। নতুন সপ্তম master command তৈরি করবে না। Final QA-তে পাওয়া defect এই command-এর মধ্যেই fix করে আবার tests চালাও।
```

---

## শেষ নিয়ম

এই ছয়টি command-এর বাইরে আলাদা করে নতুন কোনো command বানানোর দরকার নেই। কোনো command অসম্পূর্ণ থাকলে সেটির কাজ শেষ করেই পরেরটিতে যাবে। ব্যবহারকারীকে অপ্রয়োজনীয় technical প্রশ্ন করবে না; নিরাপদ ও free-first সিদ্ধান্ত নিজে নেবে এবং report-এ জানাবে।
