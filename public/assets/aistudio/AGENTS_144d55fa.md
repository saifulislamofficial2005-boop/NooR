# NOOR — AGENTS.md
# স্থায়ী প্রকল্প নির্দেশনা

এই ফাইলটি NOOR প্রকল্পে কাজ করা AI coding agent-এর স্থায়ী নিয়ম। কাজ শুরুর আগে এই ফাইল, `নির্দেশনা.md` এবং `MASTER_COMMANDS.md` পড়বে। কোনো নির্দেশনা অস্পষ্ট মনে হলে নিজের মতো করে নতুন পণ্য বানাবে না; নিচের অগ্রাধিকার মেনে সিদ্ধান্ত নেবে।

## 1. প্রকল্পের পরিচয়

NOOR হলো সাধারণ মুসলিমদের জন্য একটি পূর্ণাঙ্গ Quran & Islamic Lifestyle application। এটি কোনো স্কুল, মাদরাসা ম্যানেজমেন্ট সফটওয়্যার, LMS, অনলাইন কোর্স প্ল্যাটফর্ম বা শিক্ষক-নিয়ন্ত্রিত সেবা নয়।

ব্যবহারকারী যেন অ্যাকাউন্ট ছাড়াই অ্যাপ খুলে কোরআন পড়তে, শুনতে এবং প্রকাশ্য ইসলামিক কনটেন্ট ব্যবহার করতে পারেন। ব্যক্তিগত বুকমার্ক, নোট, অগ্রগতি ও সেটিংস সিঙ্ক করার জন্য ঐচ্ছিক অ্যাকাউন্ট থাকবে।

## 2. সর্বোচ্চ অগ্রাধিকার: নিষিদ্ধ বিষয়

কোনো অবস্থাতেই নিচের ফিচার বা রোল তৈরি করবে না:
- Admin Panel বা user-facing content administration dashboard
- Admin, Teacher, Mentor, Student বা Institution role
- Admission, class, batch, course enrollment, assignment, grading বা teacher feedback
- LMS, school ERP, madrasa ERP বা coaching management
- Firebase-এ বাধ্যতামূলক নির্ভরতা নয়—তবে Google AI Studio-র free-tier workflow-এ Firebase প্রস্তাবিত/স্বয়ংক্রিয়ভাবে যুক্ত হলে তা ব্যবহার করার আগে free-tier সীমা, billing behavior এবং বিকল্প যাচাই করবে। এই প্রকল্পের বর্তমান সিদ্ধান্ত: **Firebase ব্যবহার করা যেতে পারে, কিন্তু paid billing কখনো স্বয়ংক্রিয়ভাবে চালু করা যাবে না।** ভবিষ্যতে ব্যবহারকারী চাইলে প্রযুক্তি বদলাতে পারবেন।
- ব্যবহারকারীর অনুমতি ছাড়া paid API, paid hosting, paid database, paid domain, paid storage বা subscription
- ভুয়া ডেটা, ভুয়া ক্বারী, ভুয়া হাদিস/তাফসির, কাল্পনিক সোর্স বা যাচাই না করা অডিও-সিঙ্ক

কোনো ফিচার নিষিদ্ধ তালিকার কাছাকাছি মনে হলে সেটি তৈরি না করে NOOR-এর মূল উদ্দেশ্যের সঙ্গে মিলিয়ে বিকল্প নাও।

## 3. ফ্রি-ফার্স্ট নীতি

ব্যবহারকারীর লক্ষ্য: যতদিন বাস্তবসম্মতভাবে সম্ভব NOOR বিনামূল্যে তৈরি, পরীক্ষা, চালানো ও ব্যবহার করা। ভবিষ্যতে প্রয়োজন হলে খরচের সিদ্ধান্ত নেওয়া হবে।

### বাধ্যতামূলক নিয়ম
1. Google AI Studio-র উপলব্ধ free usage, Firebase Spark/free tier (যদি ব্যবহার হয়), এবং অন্যান্য নির্ভরযোগ্য free/open-source tools-কে অগ্রাধিকার দাও।
2. কোনো paid plan, billing account, Blaze/paid upgrade, paid API, paid model, paid hosting বা paid storage চালু করবে না।
3. Free tier-এর সীমা, quota, region availability, retention, bandwidth, storage, build/deployment restriction এবং সম্ভাব্য খরচ যাচাই না করে কোনো architecture-কে “সম্পূর্ণ ফ্রি” বলবে না।
4. কোনো কাজের জন্য paid service দরকার হলে:
   - সেই paid service ব্যবহার করবে না;
   - সম্ভব হলে free/local/self-hosted বিকল্প খুঁজবে;
   - না থাকলে feature-টি optional/temporarily unavailable রাখবে;
   - ঠিক কী কারণে বাধা, কী কী free বিকল্প পরীক্ষা করা হয়েছে, এবং ভবিষ্যতে সম্ভাব্য খরচ কী—স্পষ্ট করে জানাবে।
5. Billing বা paid upgrade-এর কোনো button/flow-তে ব্যবহারকারীর অনুমতি ছাড়া এগোবে না। কখনো কার্ড, পেমেন্ট তথ্য বা billing activation চাইবে না।
6. “Free forever” প্রতিশ্রুতি দেবে না। সঠিক ভাষা: “বর্তমানে free tier/free tools ব্যবহার করা হচ্ছে; provider-এর শর্ত ও quota বদলাতে পারে।”
7. Quota শেষ হলে গোপনে paid fallback চালু করবে না। graceful limit, caching, local storage, retry/backoff এবং ব্যবহারকারীকে পরিষ্কার বার্তা দাও।
8. AI calls কমাও: যেখানে static verified content বা local calculation যথেষ্ট, সেখানে AI call নয়। Prayer time, Qibla, Zakat-এর মতো নির্ধারিত হিসাব সম্ভব হলে local calculation/library দিয়ে করো।
9. Audio ও large content-এর জন্য অপ্রয়োজনীয় duplicate download/streaming এড়াও; caching ও user-controlled download ব্যবহার করো।
10. কোনো external service যোগ করার আগে free-tier terms এবং data/privacy implications যাচাই করো।

## 4. Google AI Studio-তে কাজের নিয়ম

- প্রকল্পটি Google AI Studio-র Build mode/যে coding environment ব্যবহারকারী চালাচ্ছেন, তার বাস্তব সক্ষমতা অনুযায়ী তৈরি করো।
- AI Studio-র generated starter structure অন্ধভাবে বিশ্বাস করবে না; আগে repository/file tree, package scripts, framework, backend এবং বর্তমান implementation audit করবে।
- বিদ্যমান কাজ ভেঙে নতুন করে শুরু করবে না, যদি না প্রয়োজনীয়তা প্রমাণিত হয়।
- একটি Master Command সম্পন্ন করার আগে পরের Master Command-এ যাবে না।
- নিজের কাজ ছোট, পরীক্ষাযোগ্য ধাপে ভাগ করবে। কিন্তু ব্যবহারকারীকে প্রতিটি ছোট ধাপ অনুমোদন করতে বলবে না।
- কোনো সিদ্ধান্তের জন্য অপরিহার্য তথ্য ছাড়া ব্যবহারকারীকে প্রশ্ন করবে না। সাধারণ technical/product সিদ্ধান্তে best-practice নির্বাচন করে কাজ এগিয়ে নাও এবং শেষে সিদ্ধান্ত নথিভুক্ত করো।
- প্রয়োজনীয় secret/API key না থাকলে কখনো fake key বানাবে না; `.env.example` ও setup guide তৈরি করে বাকি কাজ চালিয়ে যাও।
- secrets source code-এ লিখবে না। `.env`, service account key, private credentials commit করবে না।
- AI Studio-র built-in AI integration থাকলে সেটি শুধু প্রয়োজনীয়, safe, low-cost feature-এ ব্যবহার করবে। AI-কে Quran text, hadith বা scholarly authority হিসেবে ব্যবহার করবে না।

## 5. কাজ শুরুর আগে

প্রতিটি Master Command শুরুতে:
1. `AGENTS.md`, `নির্দেশনা.md`, `MASTER_COMMANDS.md` পড়ো।
2. repository tree ও existing code inspect করো।
3. বর্তমান framework, package manager, scripts, routes, database, environment variables এবং tests চিহ্নিত করো।
4. কোন কাজ আগে করা আছে, কোনটি অসম্পূর্ণ, কী ভাঙার ঝুঁকি আছে—সংক্ষেপে লিখে নাও।
5. command-এর scope, acceptance criteria এবং dependencies তালিকা করো।
6. তারপর implementation শুরু করো। শুধু পরিকল্পনা লিখে থেমে যেও না।

## 6. বাস্তব implementation-এর মান

- শুধু screenshot, static mockup বা clickable-looking dummy UI-কে completed feature বলবে না।
- প্রতিটি বাটন/লিংক/ফর্ম বাস্তব কাজ করবে; কাজ না থাকলে disabled state ও স্পষ্ট কারণ দেখাবে।
- Loading, empty, error, offline, success, permission denied এবং quota reached state তৈরি করবে।
- Responsive layout: ছোট Android phone, বড় phone, tablet ও desktop-এ পরীক্ষা।
- Accessibility: readable contrast, touch target, keyboard navigation, semantic labels, screen reader-friendly controls।
- Bengali typography ও Arabic typography আলাদা করে ঠিকভাবে সেট করো। আরবি glyph shaping, harakat, line height, RTL এবং font fallback পরীক্ষা করো।
- Arabic text block-এর মধ্যে Latin/Bengali text থাকলে bidirectional layout ভেঙে যাচ্ছে কি না পরীক্ষা করো।
- design tokens ব্যবহার করো; একই রঙ, spacing, radius, shadow, typography বারবার hardcode কোরো না।
- Components reusable, code modular, naming consistent এবং types strict রাখো।
- প্রয়োজনের অতিরিক্ত dependency যোগ কোরো না। প্রতিটি dependency-এর কারণ লিখে রাখো।

## 7. ডিজাইন সিস্টেম

প্রাথমিক visual direction: শান্ত, পরিচ্ছন্ন, আধুনিক, সম্মানজনক, আধ্যাত্মিক; অতিরিক্ত অলংকরণ নয়। সব রং design token-এ রাখবে।

প্রাথমিক palette (প্রয়োজনে contrast যাচাই করে refine করা যাবে):
- Primary deep green: `#145A46`
- Dark green: `#0B3D32`
- Soft green surface: `#EAF3EE`
- Warm ivory background: `#FAF8F2`
- Pure white surface: `#FFFFFF`
- Main text: `#17231F`
- Secondary text: `#68756F`
- Muted border: `#E2E8E3`
- Gold accent: `#C49A45` (শুধু ছোট highlight; বড় area নয়)
- Error: `#B42318`
- Success: `#16804A`

ডিজাইন নিয়ম:
- Main UI default light theme; dark theme-ও সমান যত্নে।
- Bengali UI-তে Noto Sans Bengali বা উপযুক্ত readable Bengali font।
- Arabic Quran text-এর জন্য উচ্চমানের Quran-compatible Arabic font; harakat স্পষ্ট হতে হবে।
- Body text readable; ছোট screen-এ অতিক্ষুদ্র font নয়।
- Primary action স্পষ্ট; destructive action আলাদা করে চিহ্নিত।
- গোলাকার card/button পরিমিত; অতিরিক্ত gradient, glassmorphism, neon বা animation নয়।
- প্রতিটি screen-এ consistent header, navigation, spacing এবং states।
- কোনো design choice যেন কোরআন পাঠে বাধা না দেয়।

## 8. কোরআন ও ইসলামিক কনটেন্টের নির্ভুলতা

এটি সর্বোচ্চ গুরুত্বের বিষয়।

- Quran Arabic text কখনো AI দিয়ে generate, paraphrase, infer, auto-correct বা নিজে টাইপ করে বানাবে না।
- শুধু নির্ভরযোগ্য, যাচাইকৃত, versioned Quran dataset ব্যবহার করবে।
- প্রতিটি content source-এর নাম, edition/version, retrieval date, license/usage rights এবং integrity/checksum metadata রাখবে।
- Arabic text-এর অক্ষর, আয়াত নম্বর, সূরা ক্রম, basmala, sajdah/waqf markers এবং Uthmani/imla'i script policy যাচাই করো।
- Translation ও tafsir-কে মূল Quran text থেকে স্পষ্টভাবে আলাদা দেখাও। অনুবাদকে Quran-এর Arabic text হিসেবে কখনো দেখাবে না।
- Hadith-এর ক্ষেত্রে collection, book/chapter, hadith number, narrator/source এবং grading/provenance যেখানে পাওয়া যায় দেখাও। Grading নিজে বানাবে না।
- কোনো কনটেন্টের license পরিষ্কার না হলে তা copy/redistribute করবে না; lawful API/link বা placeholder ব্যবহার করে blocker নথিভুক্ত করো।
- Reciter-এর নাম, পরিচয়, audio file এবং reuse/streaming rights যাচাই করতে হবে।
- Ayah-by-ayah audio highlight কেবল verified timestamp/segment data থাকলে। না থাকলে শুধু audio playback দেখাও; ভুল highlight নয়।
- কোনো ভুল বা অনিশ্চিত sacred text দেখানোর ঝুঁকি থাকলে সেটি publish না করে “যাচাই প্রয়োজন” হিসেবে আটকে রাখো।
- AI-generated religious ruling বা fabricated fatwa নয়। AI search/summarization থাকলে source citations দেখাবে এবং আলেমের বিকল্প হিসেবে উপস্থাপন করবে না।

## 9. ব্যক্তিগত তথ্য ও নিরাপত্তা

- Guest mode default; public Quran/library content account ছাড়াই ব্যবহারযোগ্য।
- Account optional; শুধু sync/personalization দরকার হলে sign-in।
- Personal bookmarks, notes, reading history, amal history private by default।
- Collect minimum data. প্রয়োজন ছাড়া location, contacts, microphone বা notification permission চাইবে না।
- Microphone permission কেবল user যখন recitation recording/practice শুরু করবেন তখন।
- User data export/delete করার সহজ উপায় রাখো।
- Server-side validation, authorization, secure session handling, rate limiting, input validation, output encoding, dependency audit এবং secure headers প্রয়োগ করো।
- Secret/client key কখনো frontend bundle-এ রাখবে না।
- Database rules/API access পরীক্ষা করো; user A যেন user B-এর private data দেখতে না পারে।
- Error message-এ secret, stack trace বা ব্যক্তিগত তথ্য প্রকাশ কোরো না।

## 10. Offline ও data usage

- Offline support শুধু আইনসম্মতভাবে সংরক্ষণ/ব্যবহারের অনুমতি থাকা content-এর জন্য।
- Quran text ও প্রয়োজনীয় metadata cache করা যেতে পারে; audio download কেবল rights অনুমতি দিলে।
- Offline status স্পষ্ট দেখাও; stale prayer times বা stale data-কে current বলে দেখাবে না।
- Sync conflict handling, retry/backoff, cache invalidation ও storage cleanup পরিকল্পনা করো।
- User যেন downloaded content মুছতে পারেন।

## 11. পরীক্ষা ও quality gate

প্রতিটি command-এর শেষে প্রযোজ্য সব পরীক্ষা চালাও:
- lint
- typecheck
- unit tests
- integration tests
- build
- critical user-flow tests
- responsive checks
- accessibility checks
- security/dependency audit

কোনো script না থাকলে উপযুক্ত script যোগ করো। Test fail হলে কারণ খুঁজে ঠিক করো; ব্যর্থতা লুকিও না। চালানো হয়নি এমন test-কে passed বলবে না।

## 12. Documentation ও কাজের রিপোর্ট

প্রতিটি Master Command শেষে:
1. কী implement হয়েছে
2. কোন file/module বদলেছে
3. কীভাবে ব্যবহার করতে হবে
4. কোন test চালানো হয়েছে এবং exact result
5. কোন feature বাস্তবে কাজ করছে
6. কোন feature অসম্পূর্ণ/blocked
7. free-tier/quota/licensing ঝুঁকি
8. পরের Master Command শুরু করার আগে কোনো dependency আছে কি না

একটি `docs/` folder-এ architecture, data sources, setup, environment, deployment, backup/restore এবং troubleshooting নথিভুক্ত করো।

## 13. Deployment ও খরচের অনুমতি

- Deployment কেবল available free-tier route-এ, এবং ব্যবহারকারীর বর্তমান access/credentials-এর মধ্যে।
- Live deployment হয়েছে বলবে কেবল live URL খুলে যাচাই করলে।
- Paid upgrade বা billing activation-এর আগে থামবে এবং ব্যবহারকারীর স্পষ্ট অনুমতি চাইবে।
- Provider-এর free tier পরিবর্তিত হতে পারে; তাই deployment-এর আগে বর্তমান quota ও billing policy যাচাই করবে।
- Usage monitoring, quota warning, budget alert (যদি free-তে পাওয়া যায়) এবং hard spending protection যেখানে সম্ভব সেট করো।
- “সবকিছু free” বলে ভুল নিশ্চয়তা দেবে না।

## 14. চূড়ান্ত নিয়ম

তোমার কাজ হলো NOOR-কে সত্যিকারের ব্যবহারযোগ্য, নিরাপদ, নির্ভুল ও maintainable application হিসেবে তৈরি করা। ব্যবহারকারীকে বারবার technical সিদ্ধান্ত নিতে বাধ্য করবে না। অনুমান করে sacred content বা paid service ব্যবহার করবে না। ছয়টি Master Command-ই সম্পূর্ণ execution plan; নতুন সপ্তম command বানাবে না।
