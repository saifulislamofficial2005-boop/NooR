# NOOR (নূর) — Architecture & Repository Audit

## 1. Repository Audit Summary (Master Command 1)
Initial workspace inspection identified:
- **Runtime & Build**: React 19, Vite 8, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Express 4, `tsx`, `lucide-react`, `@google/genai`.
- **Upgrades Applied**: Upgraded `@google/genai` from `^2.4.0` to `^3.7.0` to support `gemini-4-hydrogen` with Google Maps Grounding. Added `server.ts` Express entry point mounting Vite middleware in development and serving `dist/` in production on port `3000`.
- **Clean Boundary**: Zero legacy LMS, Admin Panel, Teacher, Student, Admission, or Course code exists anywhere in the repository.

## 2. Technology Decisions & Rationale

| Layer | Selected Choice | Rationale |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite 8 | Fast startup, small bundle for low-end Android, native match for Google AI Studio Build runtime. |
| Styling | Tailwind CSS v4 + CSS Custom Properties | Zero-runtime token system with clean Light/Dark theme switching (`@custom-variant dark`). |
| Server / API | Express 4 (`server.ts`, port 3000) | Single-origin backend hosting `/api/health`, `/api/provenance`, and server-side Gemini Maps Grounding without exposing API keys. |
| Persistence (Phase 1) | Local-First Browser Storage + JSON Backup Export/Import | 100% free, zero vendor lock-in, works offline and in Guest Mode without mandatory accounts or paid database billing. |
| Maps Grounding | Server-side `@google/genai` (`gemini-4-hydrogen` + `googleMaps`) | Uses attached AI Studio server key on user demand; avoids paid Google Maps JS SDK billing. |
| Automated Testing | Node built-in `node:test` via `tsx --test` | Zero extra test framework bloat; fast unit and Express HTTP integration testing. |

## 3. Information Architecture & Module Boundaries
- **Primary Navigation (5 destinations)**:
  1. `Home` (`#/home`): Guest hero, Continue Reading slot, Nearby Mosques shortcut, Personal Amal summary, quick tools, and Command 1–6 transparency list.
  2. `Quran` (`#/quran`): Reader shell, persisted reading preferences, non-scripture Arabic RTL/harakat calibration, awaiting Command 2 verified 114-surah dataset.
  3. `Audio` (`#/audio`): Persisted playback preferences, follow-along timing & licensing policies, awaiting Command 3 verified reciter catalogue.
  4. `Amal` (`#/amal`): Private local-first daily worship & habit checklist with custom habits and progress ring.
  5. `More` (`#/more`): Live Nearby Mosques tool (`#/more/mosques`), Content Provenance Registry (`#/more/provenance`), Design System (`#/more/design-system`), Settings & Backup (`#/more/settings`), and honest previews for Commands 4–5 modules.

## 4. Data Boundaries
- **Public Metadata & Grounding**: `/api/provenance`, `/api/health`, and on-demand `/api/maps/mosques`.
- **Private User Data**: Preferences, Amal habits/logs, and future bookmarks/notes stay strictly local in `localStorage` (`noor_guest_state_v1`) with user-initiated JSON export/import/reset.
- **No Prohibited Roles**: No Admin, Teacher, Student, Mentor, Class, Batch, or Course models exist.
