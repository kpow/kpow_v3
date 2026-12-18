# /tinyradar redo: "Same sky" (design spec)

Designer's spec for the tinyradar section on kpow.xyz, two radars as equals. Words and facts: `copy.md` (the deck owns them). Look, layout, components, interaction: this file.

**Status:** three directions comped. **Kevin picks one before anything else is comped or built.** Recommended: **A · Same sky**.

**Open the comps:** `index.html` (hub + side-by-side). No build step; open over `file://`. Add `?still=1` to stop motion.

**Assumes the deck's recommended answers** (all tagged TBC in the comps): names *tinyradar round* / *tinyradar touch*, routes `/tinyradar/round…` and `/tinyradar/touch…`, `/tinyradar/update` as a chooser.

---

## 1. The problem and the idea

- **Problem.** The section was built for one radar. There are now two: the round one with a button, and the touch one with a map and a ticket. Today's hero and share card also show the bench radar's home map (KRIC). Owners are gift recipients on phones, and the first thing they need is "which one do I have?"
- **The idea, "Same sky".** Both radars stand side by side at the same height and show the **same made-up planes** over the **same made-up town**. One sky, two ways to see it. That makes them equals and answers the picker question visually: round screen with a button, or wide screen you touch.
- **Drawings, not photos.** Every radar and screen is a faithful vector drawing (`art.js`) built from the firmware's own geometry, colours and words. They need no reshoot, can never leak a home, and are reused in the hero, picker, guides and share card. Photos slot in later where the deck asks for them (§8).

---

## 2. Page map (Direction A)

Shell on every page: today's `TinyRadarShell` sub-nav, restyled.
- **Overview and `/update`:** `overview · round · touch · updates` + `build log ↗`, chip `latest · vX.Y.Z` (never "firmware").
- **Device pages:** `set up · use · help · updates`, plus a **round ⇄ touch** device switch that keeps the section (`/round/use#ring` ⇄ `/touch/use`).

### 2.1 `/tinyradar` (overview + picker) · `a-overview.html`

| # | Section | id | What it does |
|---|---|---|---|
| 1 | Hero (dark night-sky stage) | `#top` | Eyebrow, H1, lead, CTAs `Which one is yours?` + `Updates`, `How it got built →`. The **desk**: round + touch at equal height. The **sky toy**: a 3-flight radiogroup (SWA2614 / DAL455 / N512PA). Pick one: the touch ticket shows it, the round scope rings it, one line says what each does (aria-live). Stats strip. |
| 2 | Which one is yours? | `#which` | Two equal cards (drawing, name, one line, chips, `Set it up`). Choice saved in `localStorage tr-device`; `?pick=round` greets and marks "yours". "Both…" panel. Height colour key (shared by both). |
| 3 | Jump bar (sticky) | n/a | Round · Touch · Ships · Bedtime · How it knows · The cases |
| 4 | The round radar | `#round` | Big scope drawing + copy, chips (7 looks · 8 lights · bed at 11), "One button" press table. |
| 5 | The touch radar | `#touch` | Mirrored spread: big window drawing, three theme thumbnails, bullets, chips. |
| 6 | Ships | `#ships` | Copy + FPO `shipsChart`. |
| 7 | Bedtime | `#sleep` | Night band: round asleep + touch in Night. |
| 8 | How it knows · gift · cases | `#how` `#gift` `#cases` | **Not comped.** Copy §3.7–3.9. Cases = a two-column table (Round / Touch). |
| 9 | Go deeper + latest band | n/a | 4 links; the latest version line read live from the manifest (TBC Q2). |

### 2.2 `/tinyradar/touch` (set it up) · `a-guide.html` (top half comped)

| # | Section | id | What it does |
|---|---|---|---|
| 1 | DocHero | n/a | Eyebrow `set it up · tinyradar touch`, H1, lead, "Got the round one?", 4-step rail, the touch drawing on its setup screen. |
| 2 | TOC / phone jump select | n/a | Sticky TOC on wide; a `<select>` on phones. IntersectionObserver marks the current step. |
| 3 | Plug it in | `#plugin` | 3 cards (cable in the side · it wakes up · two codes) + "no switch" callout. |
| 4 | Wi-Fi from your phone | `#wifi` | 5 **StepBoard** rows: words left, the radar's screen + the phone right; the code being scanned is ringed. **ScreenKey** (4 rows). 2.4 GHz callout. |
| 5 | Location · Done | `#location` `#done` | **Not comped.** Shared component with the round page (deck §5.1). |

### 2.3 The other routes (same kit; not comped)

| Route | Sections (ids from the deck) | Notes |
|---|---|---|
| `/tinyradar/round` | `#plugin #wifi #location #done` | Same layout as 2.2 with the round drawing. Round-only Wi-Fi note. |
| `/tinyradar/round/use` | `#reading #button #looks #ring #line-it-up #sleep #page` | `#sleep` new. Looks + ring use `scope()` + `round()` states. |
| `/tinyradar/round/help` | `#setting-up #screen #moved #reset #itself` + `#eye`, `#two-radars` | Rows as today; new rows per deck §4.3 (`#eye` waits on Q4). |
| `/tinyradar/touch/use` | `#map #ticket #card #settings #themes #sleep #ships #page` | `#map` = big window with numbered `hl` marks (pill, plane, ring, house, zoom, gear). |
| `/tinyradar/touch/help` | `#setting-up #two-radars #screen #ships #moved #reset #itself` | Same row pattern as round help. |
| `/tinyradar/update` | chooser | Two equal cards (picker cards), each with its latest version. |
| `/tinyradar/round/update` | `#latest #updating #safe #usb` | Today's page, re-pointed. |
| `/tinyradar/touch/update` | `#latest #updating #safe #file` | Two states from the manifest (deck §6.3): A published, B "up to date". |

Redirects and old anchors: deck §2.3, unchanged. `/tinyradar/firmware/*` paths untouched.

---

## 3. Mobile first (375 → 768 → 1100 → 1152 max)

1. **Phone is the default.** Owners arrive on phones from a card. Everything stacks; drawings stay big.
2. **Equality on every width.** The two radar drawings are always the **same height** (grid `200fr 320fr`, the drawings' viewBox widths at equal 252 height). On phones the picker cards stay 2-up with fixed equal drawing heights; chips hide below 600 px.
3. **Hero** goes two-column only at ≥1100 px (the 54 px H1 needs the room).
4. **Sub-nav:** tabs scroll in one row; the version chip drops its label below 420 px; the device switch wraps to its own row on phones.
5. **Guide steps:** words above visuals on phones; side by side ≥820 px. TOC becomes a jump `<select>` on phones.

## 4. Accessibility

- **Targets** ≥44 px: tabs, chips that act, flight buttons, step links, checkboxes (C).
- **Focus:** 3 px outline, ink on white, accent on dark. Never removed.
- **Sky toy:** `role="radiogroup"`, roving tabindex, arrow keys, result in `aria-live="polite"`.
- **Drawings:** each `svg` has `role="img"` + a label that says what the screen shows; decorative copies use `aria-hidden`. Step visuals are `aria-hidden` (the words carry the step).
- **Motion:** sweep, LED beam and blips are SMIL, off under `prefers-reduced-motion` and `?still=1`. Nothing auto-advances.
- **Contrast:** AA or better in every theme (§5). Text green is `#166534`, never `#1DFF86` on white.

---

## 5. Tokens (A)

| Token | Value | Use |
|---|---|---|
| `--tr` | `#1DFF86` | The accent. The radar's own page, setup network and boot sweep green. Fills, dots, stage text. |
| `--g7` / `--g6` | `#166534` / `#15803d` | Green text and links on white |
| `--stage` / `--stage-2` | `#0b1018` / `#121a26` | Hero and night band |
| `--dk-body` / `--dk-mute` | `#cfd5de` / `#9aa6b5` | Text on the stage |
| `--paper` / `--paper-edge` | `#FFF7EF` / `#D6CBB5` | Touch ticket colour: `.say` chips |
| TBC | `#9a3412` on `#fff7ed`, dashed `#fdba74` | Comp-only tag |
| Altitude ramp | `#FF4900 #FFB600 #52DB00 #00DBDE #006DFF #FF00FF`, ground `#ADB6B5` | Both radars' own height colours |

**Accent kept green.** Hue ≈148°. Clear of tinyfun lime `#c8f02c` (~72°), vizBot yellow `#FFD23F` (~49°), vizMac periwinkle (~230°), build log purple (~265°). And it is the radar's own colour.

### Contrast (checked, WCAG)

| Pair | Ratio |
|---|---|
| `#1DFF86` on stage `#0b1018` | 14.25 |
| `#cfd5de` / `#9aa6b5` on stage | 12.91 / 7.71 |
| `#166534` / `#15803d` on white | 7.13 / 5.0+ |
| ink on `#1DFF86` | 14.8 |
| TBC `#9a3412` on `#fff7ed` | 6.88 |
| Touch Night text on ticket / Dusk text2 on ticket | 11.2 / 6.9 |
| B: label `#6B5B45` on paper · white on `#0A6E3F` · text2 `#636D7B` on paper | 6.17 · 6.33 · 4.95 |
| C: dim `#8FAA9B` on panel · body `#c6d9ce` on bg · bg on green | 7.70 · 13.78 · 15.21 |
| Not text: B `#109E5A` on paper is 3.27, so fills only | n/a |

## 6. Type (A) · full specimens for A, B, C in `type.html`

| Role | Face · weight | Size (phone → ≥900) | Track · case |
|---|---|---|---|
| H1 | Slackey 400 | 40 → 54 | −.01em · sentence |
| H2 | Slackey 400 | 28 → 38 | −.01em · sentence |
| H3 / card name | Slackey 400 | 20 → 22 | −.01em |
| Lead | Roboto 400 | 16.5 → 18 | 0 |
| Body | Roboto 400 / 700 | 16 | 0 |
| Button | Roboto 700 | 15 | 0 |
| Eyebrow | Roboto Mono 600 | 11.5 | +.13em · CAPS |
| Chip / caption / address | Roboto Mono 500 | 12.5 | 0 |
| Screen word (`.say`) | **Nunito 800** on ticket paper | .95em | as on screen |

- **Three voices:** Slackey = the brand; Roboto = Kevin talking (same as vizBot/tinyfun); Roboto Mono = labels. **Nunito is the radar talking:** the touch screen's own face, used only to quote words a screen shows (`Join Wi-Fi`, `Saved!`).
- **Tabular figures:** numbers that change are Roboto Mono or Nunito. Nunito's digits are all 600 units wide by default (checked in `Nunito[wght].ttf`; it has no `tnum`), so never enable `onum`. Slackey never sets a changing number.

---

## 7. Components (build in `components/tinyradar/`)

| Component | From | Notes |
|---|---|---|
| `RadarArt.tsx` | `art.js` | Port the pure functions: `round()`, `touch()`, `win()`, `scope()`, `phone()`, `mark()`. Same option objects. SSR-safe (strings → `dangerouslySetInnerHTML`, or JSX port). |
| `TouchScreen` / `RoundScreen` | `win()` / `scope()` | States: map, setup, connecting, address, boot, asleep; ticket: plane, quiet, looking, setloc, feed, wifi. Replace today's `kit/RoundScreen.tsx` drawing with `scope()`. |
| `SameSkyDesk` + `SkyToy` | a-overview hero | Radiogroup drives `sel` on both drawings. |
| `DevicePicker` | `#which` | Two equal cards, `localStorage tr-device`, `?pick=`. Reused by `/tinyradar/update`. |
| `DeviceSwitch` | sub-nav | round ⇄ touch, keeps the section. |
| `StepBoard` + `ScreenKey` | a-guide `#wifi` | Step words + screen + phone; screen key rows = drawing · words · meaning. |
| `HeightKey`, `LatestBand`, `NightBand` | overview | Small. |
| Reuse | `TinyRadarShell`, `PhoneMock` idea, slots | Shell restyled; "firmware · latest" chip → `latest · vX.Y.Z`. |

**Add to `art.js` later:** flight card, settings sheets, ships chart and ship card, watch popover, update screens ("Updating", "Update failed").

## 8. Drawing rules

1. **Faithful.** Touch geometry from `window_screen.cpp` / `status_cyd.cpp` (3.5" = 2.8" × 4/3), themes from `theme.cpp`, plane shapes and house from `marks.cpp`, round looks from the site's `LOOKS`. Cases from `enclosure/round-v2` and `enclosure/cyd35` ASSEMBLY + renders.
2. **Never a real place.** Town = invented river, lake, two highways, streets, one strip; unlabelled. Sky = `TR.SKY` (SWA2614 Chicago → Denver 34,000 ft, etc.). Both radars project the same miles, so they agree.
3. **Never shown:** Wi-Fi names other than `TinyRadar-Setup`, IPs other than `192.168.1.40` and `192.168.4.1`, MACs, the server's address or status page, coordinates, any bench map. The fake QR codes are decorative.
4. **Colourways:** case white/grey/black, trim grey/lime/blue, caps red/orange/blue/green (from the eyes photo). Copy says "range button", never "green button" (deck decision 5).

## 9. Media

- **FPO slots** (green dashed `.slot`, `src: null` until shot): `heroPair`, `ogPair`, `touchHero`, `roundHero`, `touchSide`, `cardClip`, `shipsChart`, plus `bootClip`, `ringBeam`, `ringRadarFx`, `ringAmbient`, `updating`.
- **Drawings stand in** for heroPair/touchHero/roundHero/ogPair until the reshoot (Q5); A works fully without photos.
- **Never use** (deck §8.3): `tinyradar-front.jpg`, `tinyradar-three-quarter.jpg` (KRIC), `cyd-case.jpg`/`.mp4` (Richmond/Hopewell), `ships-strip.jpg`, `docs/cyd-design` mockups, `droplet-status.jpg`, captures showing `1.1.0-NN-g…`.

## 10. Share cards · `og.html`

1200 × 630, dark stage, built from the drawings: `/tinyradar` (pair + ticket chip), `/tinyradar/round/*`, `/tinyradar/touch/*`. Render to PNG at build time; replaces today's KRIC `og/tinyradar.jpg`.

---

## 11. The three directions

| | A · Same sky | B · Boarding pass | C · Radar room |
|---|---|---|---|
| Idea | Both radars on one desk, one made-up sky | The touch ticket as the whole language | The radar's own web page; hero is a scope |
| Equal? | **Literally** (same height, same planes) | Round is a guest in a touch metaphor | Yes (two contacts) |
| Fits kpow.xyz | **Closest** (white card, Slackey) | Drifts (Nunito H2s, paper) | Breaks (dark section) |
| Type | Slackey · Roboto · Roboto Mono · Nunito quotes | Nunito everywhere, Slackey H1 | Slackey · B612 · B612 Mono |
| Guide | Steps with screen + phone | Itinerary + legs | Tickable pre-flight checklist |
| Build | Lowest | Medium | Medium |

**Recommendation: A.** It makes "two equals" literal, sits in the white-card family with vizBot and tinyfun, reads calmly for non-technical owners on phones, and works with no photos. Steal from the others if Kevin likes them: B's **departures board** for `/tinyradar/update`; C's **tickable checklist** for the set-up pages.

## 12. Open for Kevin (TBC tags)

| Q | Question (deck §10) | Where it shows |
|---|---|---|
| Q1 | Names *round / touch* and their URLs | Sub-nav, picker, every heading |
| Q2 | Tag v1.2.0 + publish the touch file | Version chip, latest band, touch update page |
| Q3 | Touch web page Look/Sleep fix | Touch use `#themes` `#sleep` callouts |
| Q4 | Eye mode on the site | Round help `#eye` only |
| Q5 | Reshoot photos on a demo location | Every hero/picker/og drawing marked "photo" |
| Q6 | How many touch radars; any 2.8" | Touch update page small print |

**Deck conflict to settle:** deck §3.2 card line says "a green range button"; deck decision 5 says "range button, not green button". The comps follow decision 5.

## 13. Build order (after Kevin picks)

1. `RadarArt.tsx` from `art.js` + tokens/type into `tinyradar.css`.
2. Shell: sub-nav, version chip, device switch.
3. `/tinyradar` overview + picker.
4. Touch set-up page, then round pages moved + redirects.
5. Use/help/update pages, chooser, share cards.

## 14. Files here

| File | What |
|---|---|
| `index.html` | Hub, side-by-side, links |
| `art.js` · `art.html` | Shared drawings (`window.TR`) and their gallery |
| `kit.css` | Site shell, TBC tags, drawing rules, font vars |
| `a.css` · `a-overview.html` · `a-guide.html` | Direction A |
| `b.css` · `b-overview.html` · `b-guide.html` | Direction B |
| `c.css` · `c-overview.html` · `c-guide.html` | Direction C |
| `type.html` | Type specimen + scale for A, B, C |
| `og.html` | Share cards |
| `copy.md` · `guide-pages-audit.md` | The content specialist's deck and audit (inputs) |
