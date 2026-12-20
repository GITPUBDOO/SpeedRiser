# SPEEDRISER Design & Engineering Rulebook

These are the **permanent, non-negotiable standards** for every page, container, chart, and feature in **SPEEDRISER**.

---

## 1. Strict 6-Color Palette ONLY
No pink, no gold, no purple/violet anywhere in UI chrome, headings, frames, or controls.
Apply **one pure solid color per item/heading** — never mix gradients on text or buttons.

| Name | Hex | Typical Use |
|---|---|---|
| **Red** | `#FF3B30` (`#E10600` brand fill) | Race Center, Season Archive, losses/alerts |
| **Green** | `#22C55E` | Driver's Lounge, Newsroom, Meet the Drivers, gains |
| **Yellow** | `#FACC15` | Paddock Corner, Riser's Desk, Explore the Platform |
| **Orange** | `#F97316` | Season Pulse, Youngest Champions, CTAs |
| **Blue** | `#3B82F6` | Car's Garage, Data Lab, Visual Telemetry Gallery |
| **White** | `#FFFFFF` | Race Calendar, clean body/label contrast |

---

## 2. Typography Standard (SpeedersLane Match)
- **Headings (`h1`, `h2`, `h3`, `.font-display`):** `Fraunces` (editorial title-case, weight `700`, `font-optical-sizing: auto`, `"SOFT" 40, "WONK" 1`). Never force heavy all-caps `900` on Fraunces.
- **Body & UI (`.font-head`, `body`):** `Josefin Sans` (**`17px` global body default**, minimum `12px` floor across metadata labels).
- **Live Numbers (`.font-num`):** `Space Grotesk` (`tabular-nums`).
- **Telemetry / Metadata (`.font-mono`):** `JetBrains Mono`.

---

## 3. Image / Chart & Text Pane Balance Rule
- **Image / Chart Pane:** Standard **`3:2` aspect ratio (`aspect-[3/2]`)** — crisp, balanced, gorgeous, zero distortion.
- **Text Pane:** **Matches the Image / Chart Pane height by default** inside the same **single unified `.sr-frame` container** (zero gap between panes, divided by a crisp `1px` line), with **clean internal scrolling (`nice-scroll overflow-y-auto`)** and **relevant color-coded takeaway/stat boxes filling the bottom** — never leave unattended blank space.
- **Catalogue Rail (Analytics Products):** Compact `56px` vertical rail placed **between** the chart pane and text pane:
  1. Lock / Unlock indicator
  2. Chart Style switch icons (`Columns`, `Trace`, `Donut`, `Radar`)
  3. 6 pure solid color dots
  4. **`Print / PDF`** button
  5. **`Share`** button

---

## 4. Chart & Animation Standard
- **Inside-the-Chart Animation Only:** Containers stay **100% rock-solid** — never fake movement by sliding/bouncing the outer chart box.
- Use `useChartReplay()` (`useInView` → `animKey`) so **every** time a chart enters the screen (scrolling down **or** up):
  - Bars grow live from `0` (positive up, negative down).
  - Trend / Telemetry lines draw live left-to-right.
  - Radar polygons expand outward from center.
  - Scatter points animate into place.
  - Donuts & `SectionDial` radial tick gauges spin smoothly in **both** scroll directions via `useScroll` + `useTransform` + `useSpring`.
- **Axes Safety:** Never use negative left margins that clip Y-axis figures (`margin.left >= 6`, `YAxis width >= 50`).
- **No static sidebar charts** (`HBars` renders as animated vertical columns) and **no legacy wave-blob charts** (`Waves` renders as crisp pit-wall telemetry traces).

---

## 5. Framing & Scrolling Standard
- **Hero containers:** `lg:h-[calc(100svh-84px)] lg:min-h-[540px] lg:max-h-[780px]`.
- **`PaddockVortex` & major showcase containers:** `560px` height standard.
- **Free-flow scrolling ONLY:** No scroll-snap hijacking, no auto-repositioning timers. Users control navigation freely via scrolling or the floating `QuickDock`.

---

## 6. Branding & Plan Gating
- **Brand Names:** `SPEEDRISER`, `Riser's Analytics`, `Riser's Desk`, `The Briefing`, `Pitstop Shots`, `The Thin Line`, `The Crystal Lap`, `Lab Check`, **`Mr. Prix`** *(always with period after `Mr.`)*, `Voices of Formula 1`, `Paddock Pulse`.
- **Driver Portraits:** 100% local verified solo headshots under `public/images/drivers/` — never crop faces with overlaid badges or bottom stat bars.
- **Chart Customization, Catalogue PDF Print & Share:**
  - Unlocked for **`$4` Single Product** (`owned.length > 0`) **and** **`$18/month` Pro** (`premium`).
  - **Locked for free users** — always show a warm, polite upgrade prompt inviting them to choose the `$4` or `$18/month` plan.

