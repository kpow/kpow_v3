# /vizmac redesign: "The fleet" (design spec)

Status: **design done, nothing built.** 2026-12-12. Comp: `comp.html` (open via the `buildlog-comps` server: http://localhost:4420/docs/comps/vizmac-fleet/comp.html, `?mode=np|clock|wled|mac` opens the switcher on that mode). Renders: `renders/`.

Copy in the comp is placeholder-grade. Orange dashed **TBC** tags mark copy or media the content pass must confirm. Everything else follows the vizMac repo as of today (mini firmware cee0ffe+, sounds decisions 78-81).

---

## 1. The problem and the idea

- `/vizmac` shows one device (the first controller) and says "four modes". vizMac is now **four things**: the Mac app, the keyboard, the desk controller (two builds) and **vizMac mini**, plus the WLED lights they run. Five modes.
- **Big idea: tinyfun's "player select", moved to a desk.** One dark stage with every device drawn in the same language as tinyfun's DeviceArt. Then how they connect. Then the five modes on both controllers side by side. Then one spread per device with real photos.
- **The drawing is the system** (same rule as tinyfun): one SVG per device, every part addressable, reused in the hero, the hub diagram, the mode switcher, the jump bar marks and the OG card.

## 2. Page map (top to bottom)

| # | Section | Id | What it does | Comp |
|---|---|---|---|---|
| 0 | Sub-nav (VizMacShell) | | overview · guide · controller · build log ↗, chip `firmware · Dec 12` → `#updates` | top |
| 1 | **Hero: the fleet** (dark stage) | `fleet` | Eyebrow, H1, lead, 2 CTAs, then 4 **fleet cards** + a dashed "and your WLED lights" strip | `renders/comp-desktop.png` 0-1230 px |
| 2 | Jump bar (sticky) | | How it fits · Modes · Mac app · Keyboard · Controller · mini · Updates | |
| 3 | **How it fits together** | `connects` | Hub diagram (desktop SVG / phone tree) + 3 numbered **wire cards** | |
| 4 | **Five modes, two controllers** (dark stage) | `modes` | Mode tabs → desk controller + mini drawings with the real screens, keys under each, info rows | `renders/modes-all.png` |
| 5a-d | **Device spreads** | `mac` `keyboard` `controller` `mini` | Media (real photos/clips) + device chip + eyebrow + H2 + lead + spec rows + links. Alternate sides on desktop | |
| 6 | **Video band** (dark stage) | | "Two remotes, one desk": `mini-and-controller.mp4` | |
| 7 | **Updates band** (accent fill) | `updates` | One line + "How updates work" → `/vizmac/controller#update` | |
| 8 | **Keep going** links | | User guide · The controller · Build log · tinyfun 2.0 | |

**Removed from today's page:** the 4 mode photo tiles (old v1 look), "two parts", the four-controller-frame "modes" grid, the controls band (lives on `/vizmac/controller`), "the small stuff" (its facts move into the spreads), the "vizKeys is now vizMac" banner (old news; keep one line in the guide).

**Routes:** none change. `/vizmac/guide` and `/vizmac/controller` stay as they are; new anchors only. A `/vizmac/mini` guide is a later, separate job (the mini spread links to the controller page until then; the controller page should get a short "on the mini" note per mode in that job).

## 3. Mobile first (390 × 844 first, then 768, then 1152 max)

- **Hero fleet cards:** phones: the Mac and the keyboard each take a full row, drawing left (44%) and words right; the two controllers pair up side by side (they're the pair). ≥ 900 px: 4 across, columns `1.08fr 1.46fr .9fr .9fr` so each drawing gets room for its shape, all drawings standing on one 200 px floor.
- **Hub:** phones get a **tree** from the Mac (`vizMac` root, three branches with the drawing, name and a `1 · USB` / `2 · Wi-Fi` / `3 · Wi-Fi` tag). ≥ 900 px: the SVG hub. Wire cards stack on phones, 3 across ≥ 768.
- **Mode tabs** scroll sideways on phones (44 px pills). Drawings side by side, info below. ≥ 900: drawings left, info right.
- **Spreads:** media first, then words, on phones. Two-media spreads keep both side by side (`1.5fr 1fr`).
- No hover-only information. Section `scroll-margin-top: 132px` (64 header + jump bar).

## 4. Components

### Build new (in `components/vizmac/`)

| Component | What | Notes |
|---|---|---|
| **`FleetArt.tsx`** | `MacArt`, `KeyboardArt`, `ControllerArt`, `MiniArt`, `WledArt`, `FleetGlyph` | Port of `art.js` (one function each). Same API shape as tinyfun's `DeviceArt`: `hl`, `on`, `label` ("" = decorative), `className`, plus `screen` / `leds` / `hue` / `keys`. `useUid()` for svg ids, like DeviceArt |
| **`FleetCard`** | Dark card: `01 · the brain` eyebrow in the device colour, drawing on the floor, Slackey name, mono role, 1 line, tags, "Meet it ↓" | Restyle of `.tf-pcard`. Whole card is one link to the spread anchor. `--c` per device |
| **`FleetHub`** | Desktop SVG (nested FleetArt at fixed boxes, numbered pills on the wires) + phone tree | One component, two layouts by breakpoint. SVG: `role="img"` + a full `aria-label`; the wire cards carry the same facts as text, so nothing is SVG-only |
| **`ModeSwitcher`** | Hue-dot tabs (`aria-pressed`), panel `aria-live="polite"`, both drawings with the mode's screens, `KeyCap` rows, info `<dl>` | Same pattern as tinyfun's ControllerDiagram mode switch. Default Keys. Deep link: `/vizmac#modes-np` etc. (optional) |
| **`DeviceSpread`** | Media column + text column, `flip` prop, device chip + eyebrow, `<dl>` spec rows, links | Spec rows replace bullets: mono label (92 px) + value |
| **`DeviceChip`** | Pill: line glyph + name (`desk controller`, `vizMac mini`…) | Sibling of tinyfun's DeviceChip. On dark: white/7% fill |
| **`PadMap`** | 6 cells: key cap + meaning, for the mini | Reuse tinyfun `Keys` caps (`tf-key`, `tf-pad`) if their CSS is made available under `.vizmac`, else a small `.vm-key` copy |

### Reuse as is

- `VizMacShell` (update tabs/chip only), `vizbot/bits` (`Btn`, `Eyebrow`, `VbLink`, `Lead`), tinyfun `PageBits`: **`JumpBar`** (pass items; add an optional `icon` per item for the device glyphs), **`UpdateBand`** (it reads `--vb-yellow`, which is the periwinkle under `.vizmac`; its body text colour `#1a2e05` is lime-specific: make it a prop or use `#0b1430`), **`MoreLinks`** (4 items → `md:grid-cols-2 lg:grid-cols-4`).
- The dark stage: copy `.tf-stage` / `.tf-glow` into `vizmac.css` as `.vm-stage` / `.vm-glow` (or move both into vizbot.css as shared `.vb-stage`).
- tinyfun's `Art2` for the "Meet it as a game console" story card (the mini spread), as the tinyfun pages draw it.

### Retire

`ControllerFrame` (CSS-drawn first controller) once nothing uses it; `/vizmac/controller` still does today, so keep it until that page moves to `ControllerArt`.

## 5. Tokens

All under `.vizmac` (vizmac.css). Existing `--vb-*` stay. New:

```css
/* mode hues (firmware ui_gfx.h). Dots and fills on dark only; never text on white */
--vm-keys: #FF9A3C; --vm-np: #B18CFF; --vm-clock: #5EEAD4; --vm-wled: #FFD166; --vm-mac: #5AA9FF;
/* device colours: eyebrows, card hover borders, "Meet it" on the dark stage */
--vm-dev-mac: #9AB8FF; --vm-dev-kbd: #FFB46B; --vm-dev-ctl: #D7DBE0; --vm-dev-mini: #B9A2FF;
/* the mini's purple, for its story card (same as tinyfun's grape) */
--vm-grape-ink: #4c1d95; --vm-grape-tint: #f5f3ff; --vm-grape-line: #ddd6fe;
```

`HUE` in content/vizmac.ts gains `mac: "#5AA9FF"` and `ModeId` gains `"mac"`.

### Contrast (AA, checked)

| Pair | Ratio | Use |
|---|---|---|
| ink `#0a0a0a` on accent `#7AA2FF` | 8.0:1 | buttons, updates band, KO cap |
| `#0b1430` on `#7AA2FF` | 7.3:1 | updates band body text |
| accent-ink `#3730A3` on white | 9.9:1 | eyebrows and links on white |
| `#cfd5de` on stage `#0e1014` | 12.9:1 | body text on dark |
| `#aeb6c2` on stage | 9.3:1 | mono roles, dt labels on dark |
| accent `#7AA2FF` on stage | 7.7:1 | eyebrows, links on dark |
| device colours on card (≈ `#1b1e25`) | ≥ 7.7:1 | eyebrow and "Meet it" text |
| grape-ink `#4c1d95` on `#f5f3ff` | 10.0:1 | story card subline |
| `#4b5563` on white | 7.6:1 | spec labels, secondary |

Never colour alone: mode tabs carry names, device chips carry glyph + name, wires carry numbered pills and text.

## 6. Type scale and spacing

| Role | Phone | ≥ 768/900 | Face |
|---|---|---|---|
| H1 (hero) | 36/1.02 | 58/1.02 | Slackey |
| Section H2 | 26/1.1 | 32/1.1 | Slackey |
| Spread H2 / mode name | 28/1.05 | 36/1.05 | Slackey |
| Fleet card name | 21 | 24 | Slackey |
| Wire card H3 | 17 | 17 | Slackey |
| Lead | 16/1.55 | 16-18 | Roboto 400 |
| Body / spec values | 14.5/1.45-1.5 | same | Roboto |
| Card one-liner | 13.5 | 14.5 | Roboto |
| Eyebrow / dt / chips | 11-12, tracking .08-.13em, uppercase | same | Roboto Mono 500-600 |

Never under 13 px except mono labels (11 px uppercase, ≥ 7.6:1). Slackey never for paragraphs.

Spacing: sections `mt-12` phone / `mt-16` desktop. Stage padding 26/12 phone, 44/36 desktop (hero), 18/12 and 32/40 (modes). Cards radius 18 phone / 22 desktop on dark, 12-16 on white; stage radius 20. Gaps 10 phone / 14-16 desktop. Tap targets ≥ 44 px (tabs, jump chips, links in spreads, CTAs 46 px).

## 7. Device art notes (`art.js` → `FleetArt.tsx`)

Language (same as tinyfun DeviceArt): flat fills, one ink `#0a0a0a` outline (3 px body, 1.5-2.5 px parts), floor shadow ellipse at 18%, dashed `ring` per part for `hl`, `cap` class for `on`/`press`. Real screens are `<image>` in a clip, never redrawn.

| Drawing | viewBox | Parts | Taken from |
|---|---|---|---|
| `MacArt` | 300 × 206 | `menubar` (the skull in the accent), `menu` (opens the skull menu), `webui` | A MacBook front, the web UI open. **Drawn**, not the real UI: replace the window with the web UI screenshot once shot (§9) |
| `KeyboardArt` | 426 × 177 | `keys` | Tenkeyless, US rows (key widths in the `ROWS` table), each key a dark cap on a lit rim, rainbow along x (`hue` prop = one colour). `VIZMAC` plate where the Vulcan has its logo: no ROCCAT branding in the drawing |
| `ControllerArt` | 214 × 304 (`keys`) / 160 × 304 (`keys={false}`) | `leds`, `screen`, `ko`, `knob`, `key1`-`key4` | `controller-sine.jpg`: silver shell on a dark base, LED window top-left, two embossed skulls, screen, raised block with KO + knob, four black caps (skull & crossbones, 1, 2, X). `keys={false}` = the first build: no key column, one small skull |
| `MiniArt` | 164 × 306 | `screen`, `up` `down` `left` `right`, `ok`, `glow` | `mini-xorcery.jpg`: frosted clear case (diagonal print lines), dark bumper, ridged purple screen frame, purple pentagon d-pad + round OK top right, two round marks low on the case, USB-C cable at the bottom. `hue` tints the glow (the WS2812 shows the mode's average colour). **Not** tinyfun's Art2: same board, different case |
| `WledArt` | 180 × 64 | none | A 32 × 8 matrix. Generic on purpose: the lights aren't ours |
| `FleetGlyph` | 20 × 16 | | Line marks `mac kbd ctl mini wled` for chips, jump bar and links |

Each drawing gets a default `aria-label` (in `art.js`) and `label=""` makes it decorative. Fleet cards, hub and switcher use decorative drawings (the text next to them says it all).

## 8. Media

Rule: real photos and device captures; drawings where there's no photo; mockups only with a label. Copy what the page uses into `client/public/images/vizmac/` (the existing pattern; a build-log rename can't break the page). Photos ≤ 1200 px long side, JPEG q≈80. Clips: re-encode to 720p H.264, no audio, ≤ 2 MB, poster = the build log's jpg.

| Use | File (build log `builds/vizmac/media/`) | Note |
|---|---|---|
| Controller spread | `controller-sine.jpg`, `key-switches-modes.mp4` (+ jpg) | |
| mini spread | `mini-xorcery.jpg` (or `-2`), `mini-in-hand.mp4` (+ jpg) | today's photos |
| Video band | `mini-and-controller.mp4` (+ jpg) | today's demo clip |
| Keyboard spread | `keyboard-vortex.mp4` (+ jpg, already in `images/vizmac/media`) | |
| Mac spread | `images/vizmac/screens/menubar.png` (code already blurred) | |
| Controller screens (real) | `v2-mode-card.jpg` (Keys), `wled-peek.jpg` (WLED), `mac-mode.jpg` (Mac) | 480 × 640 device captures |
| mini screens (real) | comp `img/scr/mini-*.png` (480 × 480 devtool captures from the mini's review round) | Safe ones only (below) |
| LED strips | `docs/design/controller-v2-png/*-leds.png`, `controller-modes-png/f-instrument-run-leds.png`, `images/vizmac/screens/np-eq-leds.png` | Renders of the 16 × 8; fine as the LED window |

**Capture before building** (desk controller on USB, `firmware/controller/tools/devtool.py`): Now Playing main and Clock (focus timer running), 480 × 640, to replace the two `*-MOCK.png` in the comp. Optional: a fresh mini Keys Home with its live preview (the review-round capture has an empty preview, so the comp uses the Modes card).

**Never use** these mini captures: Status (shows the Wi-Fi network name), Menu / Status header (shows the Mac's name). Checked: none of the comp's images shows a Wi-Fi name, password, pairing code, IP or MAC address. The NP screens show a real song (already public in the build log). Output name "MIDDLETON" / "MacBook Pro Speakers" on Mac screens is already in the build log.

**Still to shoot:** the web UI (Controllers card showing both boards would be ideal; blur the pairing code and addresses). Until then the Mac spread shows the menu screenshot alone (drop the placeholder).

## 9. OG card

`renders/og-card.png` (from `og.html`): the four drawings on the dark dot field, kpow logo, chip `KPOW.XYZ/VIZMAC` on the periwinkle, "vizMac", "A Mac app, a lit keyboard and two desk remotes." Port: a `kind: "drawn"` entry in `scripts/og-cards/cards.html` (extend the drawn layout to 4 SVGs at set boxes) with SVGs exported by a `scripts/og-cards/vizmac-svgs.tsx` (copy of `tinyfun-svgs.tsx`). **Accent changes from rose `#f43f5e` to `#7AA2FF`.** `page-meta.ts`: new `/vizmac` description and card alt; guide and controller pages keep pointing at the same card.

## 10. Copy notes for the content pass

- Headline: today's "One knob for the whole desk." is no longer true (the mini has no knob). Comp proposal: "The whole desk, run from one Mac." **TBC.**
- Name the mini's origin as **tinyfun 2.0** (the site's name for that console) and link `/tinyfun/2`. Never "M1" on visitor pages.
- Sounds: say "tinyfun's menu sounds" and the timer chime. Don't print levels or caps; they changed four times today and will change with the new case.
- Facts to re-check against the repo: 25 effects / 23 palettes + Live; keyboard 30 fps over USB; controllers render at 40 fps; mini glow = mode's average colour; "Up means more"; keys 3 + 4 open Mac (keyed controller only); mini only installs mini firmware; WLED works while the Mac sleeps; Mac ↔ WLED wire (vizMac finds the lights and can send the LED preview to one).
- `FW_LABEL` "Sep 27" is stale: controller 6ea2612 and mini bundles are both newer. The chip becomes `firmware · <date>` and links to `#updates`.
- Each mode row says what the hold does on both (`Hold KO / OK`). Keep the switcher's rows ≤ 3.
- Keep sentences ≤ 20 words, one idea each (ADHD-friendly: skimmable, strong hierarchy).

## 11. Build order (for the builder)

1. `FleetArt.tsx` from `art.js` + `FleetGlyph`. Check it against `renders/art-sheet.png`.
2. Content: `content/vizmac.ts` gains `FLEET`, `WIRES`, `MODES` (5, with `ctlScreen`, `miniScreen`, `leds`, keys, rows), `SPREADS`; drop `HIGHLIGHTS`, `APP_PART`, `CONTROLLER_PART`, `PHOTOS` entries no page uses.
3. Media copy + the two controller captures (§8).
4. `VizMac.tsx`: hero + fleet cards → jump bar → hub → switcher → spreads → video band → updates → links.
5. `VizMacShell` chip; home `VizSection.tsx` vizMac copy ("four modes" → five, mention the mini).
6. OG card + `page-meta.ts`.
7. Browser pass at 390 / 768 / 1280 (keyboard-only, reduced motion, VoiceOver labels), then a fact-check pass, as tinyfun had.

## 12. Files here

- `comp.html` · the page (desktop + phone, one responsive file). `?mode=` opens a mode.
- `art.js` · the drawings. `art.html` · all of them, parts ringed.
- `og.html` · the share card.
- `img/` · copies of the real media and device captures the comp uses (`*-MOCK.png` = design mocks, to replace).
- `renders/` · `comp-desktop.png` (1280), `comp-mobile.png` (390 @2x), `modes-all.png` (all five switcher states), `art-sheet.png`, `og-card.png`.
