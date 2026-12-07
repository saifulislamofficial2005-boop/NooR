# NOOR — Content Sources, Provenance & Licensing Register

Every religious dataset in NOOR must pass source, edition, license, and checksum verification before production display. AI-generated scripture, fabricated hadith grading, and unauthorized audio scraping are strictly prohibited.

| ID | Category | Phase | Status | License & Verification Details |
|---|---|---|---|---|
| `quran-arabic-canonical` | Quran Arabic (Uthmani / Tanzil) | Master Command 2 | `verified` | **Tanzil.net** (`quran-uthmani`) via AlQuran.cloud API · **CC BY 3.0** · Verified 114 Surahs, 6,236 Ayahs, 30 Juz, 604 Madani Mushaf pages · SHA-256: `0df03e1d6da4fc8138208fec1688f2b416f0dd4ebbd514179f3e5e0fbaf4195f` |
| `quran-bn-muhiuddin` | Bengali Translation (Muhiuddin Khan) | Master Command 2 | `verified` | `bn.bengali` (মাওলানা মুহিউদ্দীন খান) via Tanzil / AlQuran.cloud · Verified 6,236 1-to-1 ayah alignment · SHA-256: `1f77ff20c1b1fcbef24fbab1265257fe34dc035934a876ccd11221272333218a` |
| `quran-bn-hoque` | Bengali Translation (Zohurul Hoque) | Master Command 2 | `verified` | `bn.hoque` (ড. জহুরুল হক) via Tanzil / AlQuran.cloud · Verified 6,236 1-to-1 ayah alignment · SHA-256: `6fbe546243e48acd9e0a5517df6ec57b9a865e20c8e1cf84009bd280baed4ceb` |
| `quran-en-sahih` | English Translation (Saheeh International) | Master Command 2 | `verified` | `en.sahih` via Tanzil / AlQuran.cloud · Verified 6,236 1-to-1 ayah alignment · SHA-256: `496ff9f8f5cafa6619c6605e0f3d7a30138cabad9a71976c3f8308c082a96454` |
| `featured-regular-surahs` | Regular Surahs & Virtues (Fazilat) | Master Command 2 | `verified` | Attributed Sahih/Hasan hadith citations (`Sahih al-Bukhari`, `Sahih Muslim`, `Sunan al-Tirmidhi`, `Sunan Abi Dawud`). Narrations with scholarly grading discussion (e.g., Surah Ya-Sin, Surah Al-Waqi’ah) include explicit transparency notes rather than overstated claims. |
| `reciter-audio-catalogue` | Reciter Audio Library | Master Command 3 | `verified` | **Islamic Network CDN** (`cdn.islamic.network`) via strict server allowlist proxy (`/api/audio/ayah/:reciterId/:bitrate/:globalAyah`) · 7 verified Murattal Qaris (`ar.alafasy`, `ar.husary`, `ar.abdurrahmaansudais`, `ar.mahermuaiqly`, `ar.minshawi`, `ar.shaatree`, `ar.abdulsamad`) · 64/128/192 kbps MP3 · Zero AI voice synthesis. |
| `ayah-timing-sync` | Ayah Follow-Along Sync | Master Command 3 | `verified` | Exact canonical per-ayah audio file playback (`1..6,236`) mapped deterministically from Kufi/Hafs Surah ayah counts — zero estimated timers. |
| `self-learning-reference` | Arabic Letters, Makharij & Tajweed | Master Command 4 | `pending_verification` | Reviewed original or explicitly licensed self-study content only; no LMS/courses. |
| `hadith-tafsir-dua` | Hadith, Tafsir & Dua-Adhkar | Master Command 5 | `pending_verification` | Preserves collection, edition, number, narrator, and named grading source. |
| `nearby-mosques-maps-grounding` | Nearby Mosques & Islamic Centers | Master Command 1 | `active_live_grounding` | Live server-side `gemini-4-hydrogen` + `googleMaps` grounding displaying direct verified Google Maps place URLs. |

## Verification Pipeline (`scripts/import-quran-data.ts` & `tests/command2.test.ts`)
- Programmatically verifies sequential Surah numbering `1..114`, exact Kufi/Hafs ayah counts for all 114 surahs (total `6,236`), non-empty Arabic Unicode `[\u0600-\u06FF]` on every ayah, valid Juz (`1..30`) & Mushaf page (`1..604`), exact translation alignment, and SHA-256 manifest hashes.
- **Zero AI Generation**: Neither Quranic Arabic nor Quranic translations nor Quran search use LLM generation.
