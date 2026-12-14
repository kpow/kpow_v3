# Glizzy section · comp spec

Static comps for `/glizzy`, `/glizzy/flash`, `/glizzy/build`, `/glizzy/help`.
Open: `cd docs/comps && python3 -m http.server 8765`, then `http://127.0.0.1:8765/glizzy-section/` (index).
`file://` works too, but the hero video and toy are happier served.

Sources: behaviour = `FLASHER_FLOW.md`, words = `COPY.md`, look = `ART_DIRECTION.md`. Where a comp
disagrees with those, the doc wins.

## Files

| File | What |
|---|---|
| `comp.html` | `/glizzy` overview. `?still=1` freezes animation (for renders). |
| `comp-flash.html` | Flasher: live frame (detected state) + every state stacked. `?state=nosync` etc. shows one. Under 760 px the live frame becomes "Open this on a computer". |
| `comp-build.html`, `comp-help.html` | Doc pages on a shared shell (TOC left ≥ 1024, jump select below). |
| `kit.css` | Tokens, site shell, sub-nav, buttons, cards, FPO, doc-page parts, comp annotations (`.tbc`, `.compnote`). |
| `art.js` | `GZ.lace / mark / marker / pendant / medallion / gesture` SVG drawings; `GZ.hydrate()` fills `[data-draw]`. |
| `toy.js`, `toy.css` | Try-it kaleidoscope (WebGL1, ~26 KB, no deps). `window.Toy` exposes `tab / set / look` for the beat cards. |
| `img/` | Real disc frames cut from the Kaleido port's host snaps (`ko_wake_test`), skull logo, medallion sim frame. |
| `renders/` | Review screenshots; `renders/hero/` is the real pendant hero loop. |

## Components (to build in the app)

- **GlizzyShell**: sub-nav (overview / build / flash / help) + firmware chip `1.0.0 · pendant`. Card is true black (like `/admin`).
- **HeroDisc**: `<video autoplay muted loop playsinline poster>` webm then mp4, radial edge mask 94 → 100 %, counter-rotating lace behind, 44 px Pause/Play. Reduced motion: poster + Play.
- **GestureCard**, **ControlsDisc**, **PhoneRemoteCard** (network / password / address rows + Copy).
- **KaleidoToy**: phone-page structure (live disc, Pattern ‹ Capture Tour Pattern ›, tabs Picture / Pattern / Captures; desktop 3 columns). Shader written from scratch; no firmware code.
- **FlashFrame(state)**: status disc (ring arc from 12 o'clock, round caps, drift glow on the leading 15°) + 5-step stepper. Only the arc moves while writing. Status is always icon + word.
- **DocPage**: hero, chips, TOC, sections, tables (stack to label/value rows under 700 px), callouts, `<details>` Q&A with anchors.

## Toy notes

- Sources are procedural: Lava Cells (torus-periodic metaballs), Flora, Marbling (domain warp), or the visitor's own image (never uploaded).
- Mirrors slider is 5–16 and **skips 6** (no six-pointed core). No Snowflake / Prism presets for the same reason.
- Shape changes cross-fade over 1 s (0.2 s under reduced motion, which also starts paused). Line plates only show in dark gaps. Capture = soft ring glow, no flash.
- Pauses off-screen (IntersectionObserver). Falls back to a still disc without WebGL.

## Tokens and contrast (WCAG AA, measured)

| Text | On | Ratio |
|---|---|---|
| `#F4F6FA` text | raised `#12141B` | 17.0 |
| `#C4CAD6` text-2 | raised | 11.2 |
| `#959DAD` text-3 | raised / black | 6.7 / 7.7 |
| `#3DE8FF` cyan | surface `#0A0B10` | 13.3 |
| `#0A0A0A` ink | cyan / warn button | 13.4 / 13.0 |
| `#FFB340` amber, `#FFC95C` warn | surface | 11.0 / 12.9 |
| `#FF7A70` err, `#4DF5A6` ok | surface | 7.7 / 14.0 |
| `#fed7aa` comp notes | their tint | 13.6 |

`#6B7385` (faint) is used for lines and rings only, never text. Fonts: Roboto, Roboto Mono, Slackey.

## Open decisions for the owner

1. **Shared password copy** (overview, phone card): "Every Glizzy shares one password" block is new copy, tagged in the comp. Also COPY §8.10: publish `glizzy-glow` at all?
2. **Hero caption**: "Real pendant output, recorded from its own code." It is the host build of the Kaleido core, not a camera shot (G1 swap later).
3. **Toy presets and palettes** are web sketches named after the device's, not its exact looks. OK to ship as "a web sketch"?
4. COPY §8 items still marked `.tbc` in the comps: battery and links, print time and material, skull inlay, cord, contact link, port names, timings, charging indicator.
5. Photo shoot list = every dashed FPO (G2–G11, B1–B8, H1–H4, F3, F6).
