# SPEEDRISER · Formula 1 Analytics & Editorial Platform

**SpeedRiser** is a Formula 1 analytics, live telemetry, and original journalism platform built with **Next.js 16 (Turbopack), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Recharts, Firebase, Stripe, and Razorpay**.

Design & engineering standards are documented in [`SPEEDRISER_RULEBOOK.md`](./SPEEDRISER_RULEBOOK.md).

---

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful scripts:
- `npm run dev` — start local dev server (Turbopack)
- `npm run typecheck` — run `tsc --noEmit`
- `npm run build` — production build
- `npm run lint` — ESLint check

To activate live **Firebase Auth, Firestore, Stripe, and Razorpay**, copy `.env.local.example` to `.env.local` and fill in your own project keys.

---

## Platform Map (17 Pages · 8 API Routes)

### Core Pages
- `/` — Home Dashboard with **SpeedRiser** logo, synced `540px` Hero, `560px` interactive 3D **PaddockVortex** (in-place morph), **10-second live `TitleRaceLiveStage`** (`Trace · Pie · Columns`), **Visual Telemetry Gallery** (Concentric Rings, Polar Rose Fan, Capsule Equalizer, LED Matrix), Top 5 Drivers & scroll-rotating Constructors' Share, **Youngest Champions** pill bars, swipeable **Meet the Drivers** carousel, **Paddock Pulse** social hub, **Voices of Formula 1**, and **Mr. Prix** guide.
- `/standings` — Full 2026 Championship Atlas (all **25 drivers** + all **11 constructors** + Head-to-Head comparator).
- `/chart-studio` — Interactive customizable chart builder (6 templates, Bar/Donut/Momentum/Radar, Top 5/10/All scope, SVG/CSV export).
- `/charts-catalogue` — Pro showcase of 8 signature infographic styles with exact-format PDF printing (gated to paid plans).
- `/newsroom` & `/newsroom/[slug]` — Original F1 journalism (**The Briefing**, **6 Pitstop Shots**, **The Thin Line**, **The Crystal Lap**, **Lab Check**) backed by a guardrailed 9-feed RSS pipeline.
- `/risers-desk/top-20-2026` — Flagship **Riser's Desk Top 20 F1 Drivers of 2026** (car-adjusted index vs WDC toggle).
- `/race-calendar` — 2026 Completed Grands Prix accordion + slide-over Race Dossier + 2027 Upcoming 24-race month-by-month accordion.
- `/paddock-pulse` — Curated copyright-safe social hub + interactive fan poll.
- `/data-lab` — User-fed JSON/file ingestion console (`RawFeed → cleanse → integrate → reasoning`) plus 1-click **Auto-pull latest race**.
- `/premium` — Plan comparison (`Free`, **`Pick 1 · $4 once`**, **`Pick Any 6 · $18 once`**) + live **Firebase Auth + Stripe & Razorpay Checkout**.

### 5 Analytics Hubs (15+ Interactive Products)
- `/race-center` · `/paddock-corner` · `/drivers-lounge` · `/cars-garage` · `/season-pulse`
- `/analytics/[slug]` — 6-step animated breakdown with a **12-chart categorized customizer rail** (`Bars & Pills`, `Radial & Rings`, `Telemetry & Curves`), **70% expand view**, 6 pure solid color swatches, Print PDF, and Share on every step.

### API Routes (`src/app/api/`)
- **Live F1 Feeds:** `/api/f1/news`, `/api/f1/latest-race`, `/api/f1/season`, `/api/f1/session-pace`
- **Payments (Server-Verified):** `/api/payments/stripe/checkout`, `/api/payments/stripe/webhook`, `/api/payments/razorpay/order`, `/api/payments/razorpay/verify`

---

## Mobile Experience
- Native sticky **`MobileTabBar`** (`Home · Standings · Studio · News · Pro`) on `< 640px` screens.
- Desktop floating **`QuickDock`** hidden cleanly on phones.
- Swipeable horizontal **`Meet the Drivers`** Stories-style carousel.
- Bottom-sheet slide-up **`DriverSpotlight`** dossier drawer with clean unobstructed portraits and 4 accordions.

---

## Data Transparency & Service Boundaries
- **Official vs Modelled:** Headline 2026 standings and race venues link to official Formula 1 sources in `src/lib/dataSources.ts`. Round-by-round curves and rubric scores are clearly labeled as illustrative models derived from official season totals.
- **Data Lab:** User-supplied feeds are processed locally in the browser with full repair/imputation logs and are labeled as user-supplied rather than independently verified.
- **Auth & Payments:** Firebase Auth, Firestore entitlement sync, Stripe Checkout + webhook verification, and Razorpay order + HMAC-SHA256 verification are **installed and wired**. Without `.env.local` keys, payment endpoints safely return `503` and client state falls back cleanly to local demo mode.
- **Security:** Includes HTTP security headers in `next.config.ts`, `AntiCopyShield`, `robots.ts`, `sitemap.ts`, and strict server-side pricing in `src/lib/payments/pricing.ts`.
