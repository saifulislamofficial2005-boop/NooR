# NOOR (নূর) — Design System Specification

## 1. Brand Identity
- **Name**: NOOR | نُور | নূর
- **Descriptor**: The Islamic Companion
- **Tagline**: Learn Quran. Live Islam. (`কোরআন পড়ুন, শুনুন, শিখুন—ইসলামি জীবন গুছিয়ে নিন।`)
- **Logo**: Minimal geometric SVG (`public/favicon.svg` & `NoorLogo`) combining an open book silhouette and soft light star in `#145A46`, `#C49A45`, and `#FAF8F2`. Sacred verses are never used as decoration.

## 2. Color Tokens (60-30-10 Discipline)

| Token | Light Mode | Dark Mode | Role |
|---|---|---|---|
| `--brand-primary` | `#145A46` | `#2B8A6B` | Primary actions, active nav, focus rings |
| `--brand-dark` | `#0B3D32` | `#0B3D32` | Hero band & deep brand surface |
| `--brand-soft` | `#EAF3EE` | `#132A23` | Soft informational surface & active toggles |
| `--bg-canvas` | `#FAF8F2` | `#0B1512` | Primary page canvas (60%) |
| `--bg-surface` | `#FFFFFF` | `#12201C` | Card & header surface (30%) |
| `--text-main` | `#17231F` | `#ECF3F0` | Primary high-contrast body & heading text |
| `--text-secondary` | `#5A6862` | `#B4C6BF` | Secondary copy |
| `--text-muted` | `#68756F` | `#8FA49C` | Quiet unboxed metadata |
| `--border-subtle` | `#E2E8E3` | `#1F352E` | Hairline dividers & single-level card borders |
| `--accent-gold` | `#C49A45` | `#D4AE5E` | Sparing accent highlights (never body text) |
| `--status-error` | `#B42318` | `#F97066` | Validation & error states (paired with text/icon) |
| `--status-success` | `#16804A` | `#4ADE80` | Completion & verified live indicators |

## 3. Typography & Font Licenses
- **Bengali UI**: `Noto Sans Bengali` — License: SIL Open Font License (OFL) 1.1.
- **English / Latin UI & Display**: `Plus Jakarta Sans` — License: SIL Open Font License (OFL) 1.1.
- **Quranic Arabic**: `Amiri Quran` & `Amiri` — License: SIL Open Font License (OFL) 1.1. Configured with `direction: rtl`, `unicode-bidi: isolate`, `line-height: 2.25`, and OpenType `kern`/`liga`/`calt` features.
- **Numeric Alignment**: `font-variant-numeric: tabular-nums` applied to all counters, sliders, progress readouts, and timestamps.

## 4. Layout, Accessibility & States
- **Mobile-First Ergonomics**: `52px` compact top bar + `58px` 5-tab fixed bottom bar (combined sticky chrome safely below 15% mobile viewport height). All interactive touch targets enforce `>= 44px` height/width.
- **Desktop Expansion**: Full `max-w-6xl` multi-column workspace with strict 3-zone Top Header (`Brand — 5 Nav Links — 1 Primary CTA`) and contextual workspace utility bar (`BN | EN`, `Light | Dark`).
- **Standard UI States**: Reusable `StateCard` implements Loading, Empty, Error, Offline, and Pending Verification states uniformly across every module.
- **Reduced Motion**: Global `@media (prefers-reduced-motion: reduce)` rule disables animations/transitions when requested by the OS.
