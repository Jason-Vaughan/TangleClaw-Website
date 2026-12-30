# TangleClaw Brand Guidelines — v1.0 (Open-Source Edition)

**Human-directed. Agent-executed. Evidence-backed.**

Authoritative visual identity, dual-mode WCAG-AA design tokens, terminology locks, real-UI capture rules, and press/contributor asset kit for **TangleClaw** (`v6.9.0+`).

- **6-Page Print & Digital Master (PDF):** [`public/brand/TangleClaw_Brand_Guidelines_v1.0.pdf`](../public/brand/TangleClaw_Brand_Guidelines_v1.0.pdf)
- **Live Interactive Brand Kit:** [https://tangleclaw.com/brand](https://tangleclaw.com/brand)
- **CSS Custom Properties (Dark + WCAG-AA Light):** [`public/brand/tokens.css`](../public/brand/tokens.css)
- **Machine-Readable Token Spec (JSON):** [`public/brand/tokens.json`](../public/brand/tokens.json)
- **Reproducible PDF Generator:** [`scripts/build-brand-pdf.mjs`](../scripts/build-brand-pdf.mjs)

---

## 1. Brand Essence

TangleClaw (`v6.9.0+`) is an open-source (MIT), local-first multi-engine AI fleet orchestration operating system. It coordinates **Claude Code**, **Codex**, **Grok Build**, **Antigravity**, **Aider**, and remote **OpenClaw** sessions side-by-side under explicit human approval gates, governed continuity, and verifiable evidence trails.

### Visual Character Pillars

1. **Predatory Precision** — Coiled kinetic tension, razor-sharp geometry, and disciplined circular Ouroboros containment.
2. **Obsidian Command** — High-contrast dark-first surfaces where Venom Acid Green acts strictly as surgical signal.
3. **Evidence Over Hype** — Builder-to-builder clarity grounded in real UI proof, verifiable state receipts, and zero ornamental noise.

---

## 2. Logo, Mark, Icon & Co-Branding

### Canonical Marks

| Asset | Repo Path | Dimensions | Primary Use |
| :--- | :--- | :--- | :--- |
| **Primary Ouroboros Emblem** | [`public/tangleclaw-logo-real.png`](../public/tangleclaw-logo-real.png) | `1024×1024` RGBA | Standalone avatar, app crest, hero lockup |
| **Official Wordmark** | [`public/logo-text.png`](../public/logo-text.png) | `1668×292` PNG | Navigation headers, docs, video end-cards |
| **Apple Touch / App Icon** | [`public/apple-touch-icon.png`](../public/apple-touch-icon.png) | `180×180` opaque PNG | iOS Home Screen (`132×132` emblem with `24px` / `13.3%` safe inset clearing the ~`22.37%` iOS squircle mask, zero alpha corners) |
| **OpenGraph Social Card** | [`public/og/tangleclaw-og-v1.png`](../public/og/tangleclaw-og-v1.png) | `1200×630` opaque PNG | OpenGraph, Twitter/X (`summary_large_image`), iMessage previews |
| **Visual Works, LLC Ribbon** | [`public/visual-works-ribbon.svg`](../public/visual-works-ribbon.svg) | Pure Vector SVG (`2.95:1`) | Footer/credit co-brand lockup rendered at `42×14` CSS px, zero box/background |

### Clear-Space & Minimum Sizes

- **Emblem Clear-Space:** At least `0.25×` emblem diameter on all sides (`>= 13.3%` inset on square app icons).
- **Wordmark Clear-Space:** At least `1×` cap height on all four sides.
- **Minimum UI Sizes:** Emblem `24px` (`16px` simplified favicon); Wordmark `16px` height.

### Usage Discipline (DO / DON'T)

- **DO** mount marks on matte dark surfaces (`#070a08` / `#0e1410`) or clean WCAG-AA Light surfaces (`#f4f7f2` / `#ffffff`) while preserving clear-space and exact aspect ratio.
- **DO** pair the **Visual Works, LLC** pure-vector blue ribbon (`visual-works-ribbon.svg`, rendered `42×14` at `2.95:1` with zero backdrop) with Ivory link text `Visual Works, LLC ↗` pointing to [https://visualworksllc.com/](https://visualworksllc.com/) in footer and attribution credits.
- **DON'T** stretch, rotate, add neon strokes, recolor outside the locked palette, or mount the emblem inside an opaque white box on dark backgrounds.
- **DON'T** place white text on `#9cf732` Venom Acid Green fills, crop the Ouroboros head or fangs, or invent custom mascot variants.

---

## 3. Dual-Mode Color System (Dark + WCAG-AA Light)

All color tokens live in [`public/brand/tokens.css`](../public/brand/tokens.css) and [`public/brand/tokens.json`](../public/brand/tokens.json) (`v1.0.0`).

### Locked Core Dark Palette (`:root` / `[data-theme="dark"]`)

| Name | Hex | RGB | CSS Variable | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Obsidian Void** | `#070A08` | `7, 10, 8` | `--tc-bg-canvas` | Primary dark canvas & primary CTA ink |
| **Venom Acid Green** | `#9CF732` | `156, 247, 50` | `--tc-cta-bg` | Primary CTA fill, focus rings, active signal |
| **Viper Emerald** | `#52B818` | `82, 184, 24` | `--tc-border-hover` | Hover borders, active rim emphasis |
| **Deep Jungle Shadow** | `#184D09` | `24, 77, 9` | `--tc-active-bg` | Active pill fills & recessed green depth |
| **Fang Ivory** | `#E8F0E2` | `232, 240, 226` | `--tc-text-primary` | Primary dark-mode ink (never harsh `#FFFFFF`) |
| **Predator Eye Gold** | `#FFB800` | `255, 184, 0` | `--tc-brand-gold` | Decision gates & operator warnings (hover `#D4FF2A`) |

**Dark Neutral Surfaces:** Surface 1 `#0E1410` (`--tc-bg-surface-1`), Surface 2 `#151E18` (`--tc-bg-surface-2`), Hairline Border `#233328` (`--tc-border-hairline`), Strong Input Border `#5C7562` (`--tc-border-strong`), Muted Copy `#93A89A` (`--tc-text-muted`).

### Certified WCAG-AA Light Theme (`[data-theme="light"]`)

| Token | Hex | CSS Variable | Notes |
| :--- | :--- | :--- | :--- |
| **Canvas** | `#F4F7F2` | `--tc-bg-canvas` | Warm mineral alabaster |
| **Surface 1** | `#FFFFFF` | `--tc-bg-surface-1` | Elevated panels & cards |
| **Surface 2** | `#E9F0E6` | `--tc-bg-surface-2` | Secondary controls & tags |
| **Primary Ink** | `#0D1610` | `--tc-text-primary` | `17.1:1` AAA on canvas (`18.4:1` on surface) |
| **Muted Ink** | `#3E5245` | `--tc-text-muted` | `8.4:1` AAA on surface |
| **Forest Accent** | `#1D5C0A` | `--tc-text-accent` | `8.1:1` AAA on surface |
| **Active Fill** | `#DFF5CA` | `--tc-active-bg` | Paired with `#184D09` ink (`8.6:1` AAA) |
| **Hairline Border** | `#CDD9C9` | `--tc-border-hairline` | Strong input border `#5A7060` (`5.4:1` AA UI) |

### Semantic Status Pairs

| State | Dark Theme (`bg` / `ink` / `border`) | Light Theme (`bg` / `ink` / `border`) |
| :--- | :--- | :--- |
| **Online / Healthy** | `#184D09` / `#9CF732` / `#52B818` | `#DFF5CA` / `#184D09` / `#3D8C16` |
| **Decision / Warning** | `#221A05` / `#FFB800` / `#6B4F08` | `#FFF4D6` / `#7A4E00` / `#B87800` |
| **Danger / Blocked** | `#2A1112` / `#FF7A7A` / `#7D2A2E` | `#FDE8E9` / `#A61C24` / `#D6454D` |
| **Info / Notice** | `#0D1F2D` / `#6BC0FF` / `#235174` | `#E3F1FD` / `#0F4C81` / `#2B74B5` |

### Surface Proportion Rule: "Acid Is a Scalpel, Never a Flood"

- **`>= 80%` Quiet Canvas & Elevation:** `--tc-bg-canvas`, `--tc-bg-surface-1`, `--tc-bg-surface-2`, `--tc-border-hairline`.
- **`~15%` High-Contrast Ink:** `--tc-text-primary`, `--tc-text-muted`.
- **`<= 5%` Surgical Signal (hard cap `<= 12%`):** Primary CTA fills, active status dots, focus rings, and Gold Decision Cards.
- **Never place white text on `#9CF732`.** Primary CTA text is ALWAYS Obsidian Void (`#070A08`, `14.9:1` AAA).

---

## 4. Typography, Voice, Terminology & Ecosystem Locks

### Typography

- **`Geist Sans` (`--tc-font-sans`):** Weights `400 / 500 / 600 / 700`, display tracking `-0.025em`. Used for headings, navigation, buttons, body copy, settings descriptions, and plain-English Help.
- **`Geist Mono` (`--tc-font-mono`, `tabular-nums`):** Kicker tracking `0.14em`. Reserved strictly for section kickers, CLI verbs (`tc workload`, `tc message`), `.fleet.json` filenames, version badges, hex tokens, settings keys, and SHA-256 digests.
- **Scale (`tokens.css`):** `2xs` `11px` → `xs` `12px` → `sm` `14px` → `base` `15px` → `md` `16px` → `lg` `18px` → `xl` `22px` → `2xl` `28px` → `hero` `clamp(2.25rem, 5vw, 3.75rem)`.

### Voice & Tone (Builder-to-Builder)

1. **Direct & Concrete** — Describe exact mechanisms (approval gates, workload receipts, PortHub leases) instead of vague AI buzzwords.
2. **Calm Command Authority** — Composed, scannable, and crisp; zero hype adjectives or exclamation spam.
3. **Evidence Over Hype** — Anchor every claim in shipped release docs, real UI captures, and verifiable SHA-256 artifacts.
4. **Human-in-Command** — Agents are disciplined executors; the human operator retains final authority over architecture, merges, and releases.

### Canonical Terminology & 6-Engine Roster (`v6.9.0+`)

- **Top-Level Coordination:** Always use **`Admin Fleet`**, **`Admin Fleet Settings`**, and **`Admin-PM`** — never legacy controller terminology.
- **Core Subsystems:** Standardize on `Medusa Switchboard`, `PortHub`, `Fleet Packs (.fleet.json)`, `Privacy Mode`, and `Help KB`.
- **All 6 Shipped `v6.9.0+` Engines:** Always enumerate consistently:
  1. **Claude Code** (`CC`)
  2. **Codex** (`CX`)
  3. **Grok Build** (`GK`)
  4. **Antigravity** (`AG`)
  5. **Aider** (`AI`)
  6. **OpenClaw** (`OC`, remote transport)

### Strict Ecosystem Separation

TangleClaw (Obsidian `#070A08` + Venom Acid Green `#9CF732`, Ouroboros emblem) is strictly separate from sibling Visual Works, LLC products. Never cross-brand, mix palettes or marks, or reference sibling product names inside TangleClaw sites, docs, screenshots, or videos.

---

## 5. Real-UI Product Proof & Social Surfaces

- **Real Shipped Captures:**
  - Fleet View Hero: [`public/screenshots/v6.9.0/10-fleet-view-acme-focused.png`](../public/screenshots/v6.9.0/10-fleet-view-acme-focused.png) (`2880×1800`, 5-seat Acme Fleet Privacy-Mode capture)
  - Settings Atlas: [`public/screenshots/v6.9.0/settings-atlas/11-global-settings-general.png`](../public/screenshots/v6.9.0/settings-atlas/11-global-settings-general.png) (`2880×1800`, Privacy-Mode Global Settings)
  - OpenGraph Social Card: [`public/og/tangleclaw-og-v1.png`](../public/og/tangleclaw-og-v1.png) (`1200×630` opaque PNG, `171 KB`, `0°` straight glass frame cropped `(0, 0, 2400, 1500)`, legible down to `300×157px` iMessage bubbles, `twitter:card = summary_large_image`)

### Non-Negotiable Capture & Hygiene Contract

1. **Zero Fabricated UI:** Never invent fake terminals, fake dashboards, or hand-drawn product mockups on `tangleclaw.com` or video overlays — use real `v6.9.0+` Retina captures only.
2. **Mandatory Privacy Mode & Scrubbing:** Toggle TangleClaw Privacy Mode (`--tc-privacy-blur: 6px`) before every screen capture; scrub tailnet hostnames, local workstation home paths, LAN IPs, private emails, and internal lane/session IDs.
3. **Zero EXIF / Metadata Strip:** Shipped PNGs must contain critical/palette chunks only (`IHDR`, `PLTE`, `tRNS`, `IDAT`, `IEND`) — zero `eXIf`, `tEXt`, `iTXt`, `zTXt`, or `tIME` chunks (enforced by `npm run check:parity`).

---

## 6. Motion, Video & Open-Source Attribution

### UI Motion Choreography

- **Durations:** `150ms` (`--tc-duration-fast`) hover/blur, `180ms` (`--tc-duration-base`) button fills & pill tabs, `220ms` (`--tc-duration-slow`) panels & dialogs.
- **Easing:** `cubic-bezier(0.2, 0, 0, 1)` (`--tc-ease-standard`) — precision telemetry deceleration with zero overshoot or spring bounce.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` collapses all duration tokens to `0ms` and disables smooth scroll automatically.

### Broadcast & Video Standards

- **Delivery:** `Rec.709 (BT.709)`, `1920×1080` or `3840×2160` (`4K`), `30fps` editorial (`60fps` raw UI capture), Obsidian `#070A08` base, `64px` (`1080p`) title-safe margins.
- **Lower-Thirds:** `#0E1410` card, `1px solid #233328`, `3px` left `#9CF732` accent bar, `Geist Sans` bold Ivory headline + `Geist Mono` Muted role/step tag.

### Open-Source License & Brand Attribution

TangleClaw source code is open-source under the **MIT License**. The **TangleClaw** name, Ouroboros emblem, wordmark, and **Visual Works, LLC** ribbon mark are brand assets attributed to **Visual Works, LLC** ([https://visualworksllc.com/](https://visualworksllc.com/)). Community contributors, press, and integrations may use these assets unmodified for accurate attribution and documentation without implying official endorsement.

### Rebuilding the PDF Locally

```bash
node scripts/build-brand-pdf.mjs
```

Outputs `public/brand/TangleClaw_Brand_Guidelines_v1.0.pdf` using only committed repo-local assets in `public/` and bundled `geist` fonts.
