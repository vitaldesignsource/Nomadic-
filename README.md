# NOMADIC OPERATOR

<p align="center">
  <img src="assets/img/logo.svg" alt="NOMADIC OPERATOR — blade-cut N over the world ring" width="420">
</p>

**AIR • LAND • SEA — The Mission Is You**

Website foundation for the Nomadic Operator brand. Dependency-free static site:
semantic HTML, hand-rolled CSS on a token system, and a small vanilla-JS
atmosphere layer. No build step required.

## Run it

Open `index.html` directly, or serve the folder (recommended, so fonts and
relative assets behave):

```bash
python3 -m http.server 8080
# → http://localhost:8080
```

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Landing page — hero, SITREP ticker, briefing, domains, missions, creed, intel signup |
| `styleguide.html` | Living design-language reference — palette, type, components, usage rules |

## Design language (v1.0)

Derived from the key art: a storm-dark tactical world with a single ember signal color.

- **Mark** — the N/O monogram: a blade-cut N over the world ring (ember arc
  carrying the map, gunmetal arc closing the O) on a blueprint reticle. Full
  lockup in `assets/img/logo.svg`, emblem alone in `assets/img/logo-emblem.svg`,
  plus an inline `#emblem` SVG symbol used by nav/footer and the favicon.
- **Ground** — blue-black surfaces (`#05070A` → `#0B1119`), never pure black.
- **Steel** — cool mist neutrals for text and chrome (`#2E3F50` → `#CDD9E4`).
- **Ember** — the only accent: `#FFA54D → #FF7A1F → #E0480F → #9C2A08` as a
  gradient. Used for CTAs, live data, and glow. Keep it under ~10% of any view.
- **Type** — Orbitron (engineered display caps) / Rajdhani (tactical UI + body) /
  Share Tech Mono (coordinates, HUD readouts). Uppercase + wide tracking on
  headings and labels.
- **Geometry** — corners are cut (`clip-path` chamfers), never rounded.
- **Motifs** — two-corner tactical brackets, `01 // SECTION` kickers, grid
  coordinates, Zulu timestamps, redaction blocks, film grain.
- **Atmosphere** — canvas rain + rising embers on the hero, drifting fog,
  silhouette skyline with blinking mast beacons. All motion respects
  `prefers-reduced-motion`.
- **Dark only** — the brand does not have a light theme.

All tokens live in [`assets/css/tokens.css`](assets/css/tokens.css); the
styleguide page renders them live.

## Structure

```
├── index.html              # landing page
├── styleguide.html         # design-language reference
├── favicon.svg             # N/O emblem (simplified for tab sizes)
└── assets/
    ├── css/
    │   ├── tokens.css      # design tokens (colors, type, space, clips, motion)
    │   ├── base.css        # reset, typography, shared utilities
    │   └── components.css  # nav, hero, cards, ticker, footer, styleguide helpers
    ├── img/
    │   ├── logo.svg        # full lockup — emblem + NOMADIC / OPERATOR wordmark
    │   ├── logo-emblem.svg # N/O emblem alone (square)
    │   ├── logo.png        # raster export of the lockup (transparent, 1600px)
    │   └── logo-emblem.png # raster export of the emblem (transparent, 1024px)
    └── js/
        └── main.js         # rain/ember canvas, nav state, scroll reveals
```

## Notes for the build-out

- **Key art** — the hero currently composites its scene procedurally (gradients,
  SVG skyline, canvas rain). The final rendered key art can drop in as a
  background layer behind `.hero__content` without touching the lockup.
- **Fonts** — self-hosted woff2 (latin subsets) in `assets/fonts/`, declared in
  `assets/css/fonts.css`. No external requests; the site works fully offline.
- **Forms** — the intel signup posts nowhere yet (`action="#"`); wire it to your
  email provider when ready.
- **Copy** — all mission/section copy is placeholder, written to demonstrate the
  brand voice: clipped, imperative, military-grade.
