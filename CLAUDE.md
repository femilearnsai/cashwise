# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

This is a **design handoff bundle** exported from Claude Design. The `project/` directory contains HTML prototypes. A production implementation already exists in the root as `index.html` + `styles.css` + `script.js` — a static site with no build step.

The primary design file is [project/Cashwise Homepage.dc.html](project/Cashwise%20Homepage.dc.html). Read it in full before making changes that affect visual fidelity.

## How to preview

Open `index.html` directly in a browser (file:// works), or serve locally:
```
python -m http.server 8080
```

## How to read `.dc.html` files

The prototypes use the **dc-runtime** (bundled as [project/support.js](project/support.js)), a lightweight React wrapper with its own template syntax:

- `<x-dc>` — wraps the entire component template
- `<helmet>` — injects tags into `<head>`
- `{{ expr }}` — interpolates a value from `renderVals()`
- `<sc-for list="rows" as="row">` — loops over an array
- `<sc-if value="expr">` — conditional render
- `<dc-import name="ComponentName">` — embeds another `.dc.html` component
- `style-hover="..."` — generates a `:hover` CSS rule; translate to CSS/Tailwind in production
- `<script type="text/x-dc" data-dc-script>` — component logic class:
  ```js
  class Component extends DCLogic {
    state = { corridor: 0 };
    renderVals() { return { /* data exposed to template */ }; }
  }
  ```
  `renderVals()` is the equivalent of render data / computed props. `this.setState()` works like React's.

## Production implementation architecture

### CSS (`styles.css`)

All design tokens live in `:root` as CSS custom properties. Always use these variables — never hardcode hex values:

```css
--clr-green / --clr-green-dark / --clr-green-darker / --clr-green-bg / --clr-green-shadow
--clr-bg / --clr-surface / --clr-text / --clr-text-2 through --clr-text-4 / --clr-muted / --clr-very-muted
--clr-border / --clr-border-lt / --clr-border-btn
--ff-body / --ff-mono
--max-w (1280px) / --px (40px horizontal padding)
--r-card (18px) / --r-btn (9px) / --r-btn-l (10px) / --r-logo (8px)
--ease (0.18s ease)
```

Button variants: `.btn--green`, `.btn--outline`, `.btn--white`, `.btn--glass` + size modifiers `.btn--lg`, `.btn--xl`.

### JavaScript (`script.js`)

Four vanilla JS functions initialized on `DOMContentLoaded`:
- `initMobileNav()` — hamburger toggle with Escape key + outside-click close
- `initScrollSpy()` — IntersectionObserver highlights the active nav link
- `initCardEntrance()` — staggered fade-in for `.card` and `.gov-card` on scroll
- `setFooterYear()` — populates `#footerYear` with the current year

### Responsive breakpoints

| Breakpoint | `--px` | Key changes |
|---|---|---|
| ≤ 1024px (tablet) | 28px | Products/Governance grids → 2-col; hero map shrinks |
| ≤ 768px (mobile) | 20px | Nav collapses to hamburger; hero/products/gov → 1-col; footer → 2-col |
| ≤ 480px (small mobile) | 20px | Hero CTAs stack; footer → 1-col |

`prefers-reduced-motion` disables all animations and transitions via a blanket override.

## Design system — Cashwise Inc.

### Brand identity
Cashwise Inc. is a financial holding company with three regulated businesses:
- **Cashwise Finance** — cross-border payments (NG · US · CA · UK)
- **Orbit by Cashwise** — corporate card & expense management
- **Cashwise MFB** — microfinance bank (Nigeria)

### Color tokens
| Token | Hex |
|---|---|
| Primary green | `#369856` |
| Green dark | `#1F7A45` |
| Green darkest | `#155E34` |
| Background | `#FBFBFA` |
| Text primary | `#0F1512` |
| Text secondary | `#4A534E` / `#5A645E` |
| Text muted | `#9AA39D` / `#7C857F` |
| Border | `#E4E7E5` / `#EEF1EF` / `#DADEDB` |
| Footer bg | `#0F1512` |
| Hero accent (green shadow) | `rgba(54,152,86,0.6)` |

### Typography
- **Primary font**: `Hanken Grotesk` (weights 400/500/600/700/800) — all body and heading text
- **Monospace font**: `IBM Plex Mono` (weights 400/500/600) — labels, tags, eyebrows, footer legal copy
- Font source: Google Fonts (`preconnect` to `fonts.googleapis.com` and `fonts.gstatic.com`)

### Layout
- Max content width: `1280px`, centered with `margin: 0 auto`
- Horizontal padding: `40px` on all sections (via `.container`)
- Primary grid: `1fr` to `3-column` grids with `22px` gap for cards
- Border radius language: `18px` cards, `9-10px` buttons, `24px` CTA banner, `8px` logo mark, `12px` investor CTA buttons

### Page sections (in order)
1. **Nav** — sticky, blurred backdrop, logo + nav links + "Investor relations" text link + green "Contact" CTA
2. **Hero** — two-column grid: headline/copy/CTAs left, SVG world map right
3. **Products** — three equal cards (Cashwise Finance, Orbit, Cashwise MFB)
4. **Governance** — three numbered cards (Licensed entities, Funds safeguarded, Security & compliance)
5. **Investor CTA** — full-width green gradient banner with two CTA buttons
6. **Footer** — dark bg, four-column grid (brand blurb, Products, Investors, Company), legal strip

### World map SVG (hero)

The production implementation replaces the prototype's placeholder with an inline SVG in `.hero__map`. It contains:
- Continent silhouettes (filled `#E8F2EB`, stroked `#C4D8CA`)
- Four location dots (`.map-dot`) at Lagos, New York, Toronto, London — with `dotPop` spring-in animation followed by `cwPulse` steady glow
- Expanding ring halos (`.halo`) per city — `ringPulse` animation with staggered delays
- Three dashed flow lines (`.flow-line`) with `dashFlow` stroke-dashoffset animation
- Traveling payment packet circles using SVG `<animateMotion>` along `<mpath>` paths
- City labels using `.map-lbl` (IBM Plex Mono, 9px)

### Interactive element: corridor selector (not yet implemented in production)

The prototype's `renderVals()` defines 6 NGN↔USD/GBP/CAD corridors displayed as a clickable table with row highlighting driven by `this.state.corridor`. **This feature exists only in the `.dc.html` prototype — it is not yet built into `index.html`.** When implementing, make it a stateful component with click handlers on each row.

### Assets
- Logo SVG: [project/uploads/logo_upload-1781532513345.svg](project/uploads/logo_upload-1781532513345.svg)
- The logo mark is a green rounded square (`#369856`, `border-radius:8px`) containing a white rotated square (`transform:rotate(45deg)`), paired with "Cashwise" in bold and an "INC." monospace badge.
