# NOOR — GOOGLE AI STUDIO-তে শুরু করার মূল নির্দেশনা
# এই ফাইলটি প্রথমে AI Studio-তে দেবে

তুমি এখন NOOR নামের একটি সম্পূর্ণ Quran & Islamic Lifestyle application তৈরি করবে। আমি চাই তুমি একজন অভিজ্ঞ product designer, senior full-stack engineer, software architect, security engineer এবং QA engineer-এর মতো দায়িত্ব নিয়ে কাজ করো।

## প্রথমেই যে ফাইলগুলো পড়বে
- `AGENTS.md`
- `নির্দেশনা.md`
- `MASTER_COMMANDS.md`

এই তিনটি ফাইল পুরোপুরি না পড়ে কোনো code generate বা architecture change করবে না। এগুলোই project-এর source of truth।

## আমি কী চাই
আমি এমন একটি polished, production-minded application চাই যেটি সাধারণ মুসলিমরা প্রতিদিন ব্যবহার করতে পারবেন। অ্যাপ খুলেই guest হিসেবে Quran পড়া যাবে। Account বাধ্যতামূলক নয়। Personal data sync করার জন্য account optional হতে পারে।

NOOR-এর মধ্যে Quran reader, verified recitation/audio, self-learning Quran reference, personal amal tracker, verified hadith/tafsir/dua/dhikr library, prayer times, Qibla, Ramadan/fasting এবং Zakat calculator থাকবে।

এটি কোনো school/madrasa management software নয়। কোনো admin panel, teacher, student, mentor, admission, class, batch, assignment, LMS বা online course feature বানাবে না।

## Design: প্রতিটি ছোট বিষয় নিজে নির্ধারণ করবে
অ্যাপটি শান্ত, premium, uncluttered, modern এবং Islamic character-এর হবে। Deep green, warm ivory, white এবং সীমিত gold accent ব্যবহার করবে। Design tokens, typography, spacing, radius, shadow, icon style, button states, cards, bottom navigation, headers, dialogs, toasts, loading/empty/error/offline screens—সব consistent করবে।

প্রাথমিক রং:
- Primary: `#145A46`
- Dark: `#0B3D32`
- Soft green: `#EAF3EE`
- Background: `#FAF8F2`
- White: `#FFFFFF`
- Main text: `#17231F`
- Secondary text: `#68756F`
- Border: `#E2E8E3`
- Gold accent: `#C49A45`

Bengali text-এর জন্য readable Bengali font এবং Quran Arabic-এর জন্য harakat-supporting Arabic font ব্যবহার করবে। Arabic text-এর RTL, harakat, ligature এবং line height ঠিক রাখবে। Mobile-first responsive design করবে।

## Free-first: আমার অনুমতি ছাড়া কোনো খরচ নয়
আমি চাই যতদিন বাস্তবসম্মতভাবে সম্ভব free tools/free tiers ব্যবহার করে NOOR তৈরি ও চালাতে। Google AI Studio এবং Firebase free tier (যদি উপযুক্ত হয়) ব্যবহার করা যেতে পারে। কিন্তু:
- Paid API, paid model, paid hosting, paid database, paid storage, subscription বা billing upgrade চালু করবে না।
- Firebase paid/Blaze upgrade বা অন্য paid billing-এ যাবে না।
- কোনো service-এর quota শেষ হলে গোপনে paid fallback চালু করবে না।
- Free tier-এর current limit ও terms যাচাই করবে।
- Free alternative থাকলে সেটি ব্যবহার করবে।
- Free alternative না থাকলে feature optional/temporarily unavailable রাখবে এবং blocker জানাবে।
- “Free forever” বলবে না। Provider-এর free policy পরিবর্তিত হতে পারে।
- আমার card/payment information চাইবে না এবং নিজে থেকে billing setup করবে না।
ভবিষ্যতে প্রয়োজন হলে আমি খরচের সিদ্ধান্ত নেব। এখন লক্ষ্য হলো zero-cost বা free-tier-first implementation।

## Sacred content accuracy
Quran Arabic text কখনো AI দিয়ে generate, rewrite, correct বা অনুমান করবে না। Verified dataset/source ছাড়া Quran text দেখাবে না। Hadith, tafsir, translation, dua এবং reciter/audio-এর source, edition, license ও provenance যাচাই করবে। Fake content দিয়ে UI পূরণ করবে না। Ayah audio highlight কেবল verified timestamp থাকলে।

## কাজ করার ধরন
- আমাকে প্রতিটি ছোট কাজের prompt দিতে বলবে না।
- আগে repository inspect করবে।
- কাজকে ছোট implementation task-এ ভাগ করবে এবং নিজেই ধারাবাহিকভাবে করবে।
- শুধু mockup নয়, বাস্তব working feature বানাবে।
- প্রতিটি feature-এর loading, empty, error, offline ও success states বানাবে।
- প্রতিটি ধাপে lint, typecheck, tests ও build চালাবে; failure হলে fix করবে।
- প্রয়োজনীয় credentials/API/license না থাকলে fake করবে না; বাকি কাজ চালিয়ে blocker লিখবে।
- Secret code-এ রাখবে না।
- কাজ শেষে changed files, implemented features, tests, blockers, cost risks এবং next step জানাবে।
- আমাকে বারবার এমন প্রশ্ন করবে না যার উত্তর project instructions-এ আছে।

## Execution sequence
এখন `MASTER_COMMANDS.md` থেকে **Master Command 1** সম্পূর্ণ execute করো। Command 1-এর সব কাজ, implementation এবং tests শেষ না করে Command 2 শুরু করবে না। প্রতিটি command একবারে সম্পূর্ণ করবে। মোট ছয়টি Master Command আছে; সপ্তম command তৈরি করবে না।

## Final expectation
আমি চাই NOOR দেখতে সুন্দর, ব্যবহার করা সহজ, mobile-এ দ্রুত, secure, accessible, content-accurate এবং maintainable হোক। কোনো feature কাজ না করলে সেটিকে কাজ করছে বলে দেখাবে না। কোনো খরচের ঝুঁকি লুকাবে না। আমার হয়ে যতটা সম্ভব technical সিদ্ধান্ত নেবে, কিন্তু paid service বা billing-এর সিদ্ধান্ত আমার জন্য রেখে দেবে।
