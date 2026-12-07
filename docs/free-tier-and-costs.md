# NOOR — Free-Tier Policy & Cost Risk Assessment

## 1. Current Cost Posture (Master Command 1)
- **Paid Billing Enabled**: **None ($0)**. No Firebase Blaze upgrade, no paid database, no paid hosting, no paid Google Maps JS SDK billing key, and no paid Gemini models are used.
- **Core App & Personal Data**: Runs 100% locally in the browser (`localStorage` + portable JSON backup export/import). Costs **$0** regardless of personal Amal entries, theme switches, or reader setting updates.
- **Local Calculations Priority**: Upcoming Prayer Times, Qibla bearing, and Zakat calculations (Command 5) are designed to run purely client-side with zero API cost.

## 2. External Service Quotas & Limits
| Service | Usage in NOOR | Free-Tier Policy & Safeguards | Risk / Fallback |
|---|---|---|---|
| Google AI Studio (`gemini-4-hydrogen` + `googleMaps`) | On-demand Nearby Mosques lookup (`/api/maps/mosques`) | Only invoked when the user explicitly submits a search. Protected by server-side rate limit (15 req / 5 min per IP). No automatic background calls. | Provider free-tier quotas and policies can change over time. If quota is exceeded (`429 RESOURCE_EXHAUSTED`), the app displays a clear graceful notice and never triggers paid upgrades automatically. |
| Google Fonts CDN | Loads `Noto Sans Bengali`, `Plus Jakarta Sans`, `Amiri Quran` | Free public CDN serving SIL OFL fonts. | System font fallbacks remain readable offline. Self-hosting font subsets can be added in Command 6 if desired. |

## 3. Important Disclaimer
NOOR does **not** claim external cloud services are "free forever." Provider quotas and terms may change. All core local features remain functional without external APIs, and any future paid infrastructure decision requires explicit owner approval.
