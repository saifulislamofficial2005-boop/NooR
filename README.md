# NOOR (নূর) — The Islamic Companion

**Learn Quran. Live Islam.**  
*কোরআন পড়ুন, শুনুন, শিখুন—ইসলামি জীবন গুছিয়ে নিন।*

NOOR is a guest-first, free-tier-first Quran & Islamic Lifestyle web application built with React, TypeScript, Tailwind CSS v4, and Express. Users can access public features immediately without creating an account, while keeping personal preferences and worship tracking strictly private on their own device with portable JSON backup export/import.

> **Product Boundary:** NOOR is strictly a personal Islamic lifestyle & self-study companion. It contains **no** Admin Panel, Teacher, Student, Mentor, Admission, Class, Batch, or LMS features.

## Quick Start

```bash
npm install
npm run dev
```

The app and API server run together on `http://localhost:3000`.

### Available Scripts
- `npm run dev` — Run Express + Vite development server on port `3000`.
- `npm run lint` — TypeScript strict type-checking (`tsc --noEmit`).
- `npm test` — Run unit and Express API integration tests (`tsx --test tests/*.test.ts`).
- `npm run build` — Build production client bundle (`dist/`).
- `npm start` — Run production Express server serving `dist/` and `/api/*`.

### Environment Variables
See `.env.example` (never commit secrets):
- `GEMINI_API_KEY` — Optional server-side key for the Nearby Mosques Google Maps Grounding endpoint (`POST /api/maps/mosques`). Core local features work without it.

## Documentation
- `docs/architecture.md` — Repository audit, architecture, and module boundaries
- `docs/design-system.md` — Brand tokens, typography licenses, RTL, and accessibility
- `docs/free-tier-and-costs.md` — Free-tier policy, quotas, and cost risks
- `docs/content-sources-and-licenses.md` — Sacred content provenance and verification register
- `docs/security-and-privacy.md` — Privacy controls and security baseline
- `docs/implementation-status.md` — Master Command 1–6 completion status
