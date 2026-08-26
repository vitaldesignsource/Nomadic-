# NOMADIC OPERATOR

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
- **Atmosphere** — the hero is a depth-layered scene built from the brand's
  key art: storm backdrop, fortress on the left, tiltrotor squadron in the
  sky, and an operator in the foreground with a wet-ground reflection.
  Canvas rain + rising embers, drifting fog, and pointer parallax composite
  on top. All motion respects `prefers-reduced-motion`.
- **Dark only** — the brand does not have a light theme.

All tokens live in [`assets/css/tokens.css`](assets/css/tokens.css); the
styleguide page renders them live.

## Structure

```
├── index.html              # landing page
├── styleguide.html         # design-language reference
├── favicon.png             # badge logo, 256px
├── scripts/
│   └── process_logo.py     # raw render → transparent web-ready brand assets
└── assets/
    ├── css/
    │   ├── fonts.css       # self-hosted @font-face declarations
    │   ├── tokens.css      # design tokens (colors, type, space, clips, motion)
    │   ├── base.css        # reset, typography, shared utilities
    │   └── components.css  # nav, hero, cards, ticker, footer, styleguide helpers
    ├── img/
    │   ├── logo-badge.webp        # circular badge, 1024px, transparent
    │   ├── logo-badge-sm.webp     # badge at 256px for nav/footer
    │   ├── hero-storm.webp        # hero backdrop photo
    │   ├── layer-fortress.webp    # hero scene layer, transparent
    │   ├── layer-aircraft.webp    # hero scene layer, transparent
    │   └── layer-operator.webp    # hero scene layer, transparent
    ├── fonts/              # Orbitron / Rajdhani / Share Tech Mono woff2
    └── js/
        └── main.js         # rain/ember canvas, parallax, nav state, reveals
```

The `layer-*` and logo assets were cut from the raw key-art renders (baked
white/checkerboard backgrounds removed to true alpha) with
`scripts/process_logo.py`-style border flood fill.

## Notes for the build-out

- **Key art** — the hero scene layers live in `assets/img/`. To swap any
  element, replace its file (same name) — sizing and parallax are handled
  by CSS/JS. New raw renders go through `scripts/process_logo.py` (or the
  same flood-fill approach) to strip baked backgrounds first.
- **Fonts** — self-hosted woff2 (latin subsets) in `assets/fonts/`, declared in
  `assets/css/fonts.css`. No external requests; the site works fully offline.
- **Forms** — the intel signup posts nowhere yet (`action="#"`); wire it to your
  email provider when ready.
- **Copy** — all mission/section copy is placeholder, written to demonstrate the
  brand voice: clipped, imperative, military-grade.
