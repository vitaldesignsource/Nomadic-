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
| `intro.html` | Animated tactical intro — the brand title sequence, links through to the landing page |
| `styleguide.html` | Living design-language reference — palette, type, components, usage rules |

## Intro sequence

`intro.html` is a self-contained ~7-second title sequence. It shares the site's
tokens and fonts, and adds `assets/css/intro.css` + `assets/js/intro.js`.

**Timeline**

| Time | Beat |
| --- | --- |
| 0.0s | Boot log types in; perspective grid and corner brackets come up |
| 0.9s | Crosshair hairlines sweep in from the frame edges |
| 1.3s | Reticle draws and spins up; targeting box closes from `ACQUIRING` to `LOCK` |
| 2.1s | Globe ring draws — steel half, then ember half with the dot-matrix overlay |
| 2.7s | The diagonal slash cuts through |
| 3.05s | **Impact** — flash, shockwave, radar sweep starts, the N slams in |
| 3.4s | `NOMADIC` letters land one at a time with chromatic glitch ghosts |
| 4.4s | `OPERATOR` resolves, rules extend outward |
| 4.9s | Coordinates type out; the bit strip decodes |
| 5.7s | Tagline and `ENTER SITE` resolve; HUD chrome settles |

**Controls** — `SKIP` (or <kbd>Esc</kbd>/<kbd>S</kbd>) jumps to the settled end
frame; `REPLAY` (or <kbd>R</kbd>) re-arms it. `AUDIO` toggles a Web Audio sting
that is synthesized in-browser, so there is no sound file to load and nothing
plays until the visitor opts in.

**Notes**

- Choreography lives entirely in CSS, gated on `.intro.is-armed`. JS only arms
  the timeline, paints what CSS can't (typed text, ember particles, audio), and
  swaps to `.intro.is-done` — a settled state that pins the entrance animations
  at their final values while the ambient loops keep running. That one class is
  what makes skip and replay exact rather than approximate.
- Under `prefers-reduced-motion` the whole timeline is skipped and the final
  frame renders immediately, with the loops disabled.
- The `ENTER SITE` destination is set by `data-next` on `.intro`.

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
- **Atmosphere** — canvas rain + rising embers on the hero, drifting fog,
  silhouette skyline with blinking mast beacons. All motion respects
  `prefers-reduced-motion`.
- **Dark only** — the brand does not have a light theme.

All tokens live in [`assets/css/tokens.css`](assets/css/tokens.css); the
styleguide page renders them live.

## Structure

```
├── index.html              # landing page
├── intro.html              # animated tactical intro
├── styleguide.html         # design-language reference
├── favicon.svg             # N-hex emblem
└── assets/
    ├── css/
    │   ├── tokens.css      # design tokens (colors, type, space, clips, motion)
    │   ├── base.css        # reset, typography, shared utilities
    │   ├── components.css  # nav, hero, cards, ticker, footer, styleguide helpers
    │   └── intro.css       # intro stage, monogram build, HUD chrome, timeline
    └── js/
        ├── main.js         # rain/ember canvas, nav state, scroll reveals
        └── intro.js        # intro timeline driver, typed text, embers, audio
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
