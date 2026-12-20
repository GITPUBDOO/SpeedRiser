# SPEEDRISE · Formula 1 Analytics

An interactive Formula 1 season companion built with Next.js, React, TypeScript, Framer Motion and Recharts. The app combines source-linked season standings and race results with clearly labeled analytical models and a user-fed race data pipeline.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Use `npm run build` for a production build and `npm run lint` for ESLint.

## App map

- `src/app/` contains the home page, analytics hubs, product detail route, race calendar and Data Lab.
- `src/lib/f1data.ts` contains the season standings and chooser data used across analytics products.
- `src/lib/dataSources.ts` centralizes source links, the data-method note and the official 2026 calendar/results shown in the UI.
- `src/lib/analytics/` contains the product registry and scenario calculations; product definitions return chart steps, explanatory copy and a rubric-style verdict.
- `src/lib/engine/` cleanses an imported race feed, integrates lap and pit data, derives insights and builds product outputs.
- `src/components/` contains shared visualizations, calendar cards, navigation and UI panels.

## Data and interpretation

The 2026 driver and constructor standings and official race results link to Formula 1's results archive. The calendar also links to the FIA schedule announcement. Source links and check dates are maintained in `src/lib/dataSources.ts`.

Round-by-round curves and many product scores are illustrative models derived from season totals. They are not official points by round, timing data, telemetry or calibrated probabilities. The interface identifies this wherever those visualizations appear. Data Lab results come from the JSON feed supplied by the user; the cleanse log records repairs, warnings and dropped rows. A feed can include `source: { "label": "...", "url": "https://..." }`; the app displays that source as user-supplied rather than independently verified.

The Data Lab starts empty and accepts a pasted feed or a JSON file. Feed input is processed in the browser and is not saved to a server.

## Service integration boundary

Firebase, accounts, cloud storage, server-side entitlements and payment processing are not connected. Premium unlocks are a local demonstration flow. The registry, source metadata and feed pipeline remain separated so a later backend can be added without changing the chart component contract.
