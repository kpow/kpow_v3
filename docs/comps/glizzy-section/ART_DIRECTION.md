# Glizzy section: art direction

Status: **direction, nothing built.** 2026-12-14, visual director. Drives the web comp in this folder and the shoot.
Pages: `/glizzy`, `/glizzy/build`, `/glizzy/flash`, `/glizzy/help`. Brief: `glizzy/docs/design/SITE_AND_FLASHER.md` (firmware repo).

**Decide (owner):**

1. **Accent = Glizzy Cyan `#3DE8FF`** (recommended). Lime is the case colour but it is already tinyfun's accent (`#c8f02c`), so lime stays a device colour only, the way vizBot kept the dino lime off its accent.
2. **Black card inside the site chrome** (recommended: hex background, header and footer stay, the white card turns true black like `/admin`'s exception in `Layout.tsx`) vs full-bleed black.
3. **Interim hero source:** a host render of the real Kaleido output (needs a small capture tool in the firmware repo's host tests, no firmware change) vs a crop of the phone clip `hero.mp4`. Recommend the host render.
4. **One generic web kaleidoscope on the page** (the "fold" toy, §4 beat 1). It is our own simplified web code, not the pendant's. Recommend yes.
5. **Shoot:** who, where, when, and model releases for any face in a crowd shot.

---

## 1. Concept

**"The page is the screen."** The Glizzy section is a slab of true black, the same black as an off AMOLED pixel, and every bright thing on it behaves like the device: neon with a white core and a short coloured halo, round, centred, drifting slowly and never popping. The hero is not a product photo in a box but a living disc that melts into the page, so the whole browser window reads as the medallion's glass. Around the bold disc runs fine lace (hairline sacred-geometry plates at low opacity), the same "big bold structure plus fine lace" rule the looks follow. Type and UI stay calm and plain (Slackey headlines, Roboto body), so the light does the talking, and the flasher drops the lace almost entirely because trust beats trippy there.

**Three adjectives:** luminous, hypnotic, calm.

---

## 2. Palette, type, texture, motion

### 2.1 Palette (all on `#000000`)

Contrast is WCAG 2.x against true black (and the two surfaces).

| Token | Hex | Use | on `#000` | on surface `#0A0B10` | on raised `#12141B` |
|---|---|---|---|---|---|
| `--gz-black` | `#000000` | Page. Never lifted, never grain | | | |
| `--gz-surface` | `#0A0B10` | Cards, flasher panel | | | |
| `--gz-raised` | `#12141B` | Inputs, chips, log box | | | |
| `--gz-line` | `rgba(255,255,255,.08)` | Card borders, hairlines | | | |
| `--gz-text` | `#F4F6FA` | Headlines, body | 19.4 | 18.2 | 17.0 |
| `--gz-text-2` | `#C4CAD6` | Lead, secondary body | 12.8 | 12.0 | 11.2 |
| `--gz-text-3` | `#959DAD` | Captions, meta, eyebrows on cards | 7.7 | 7.2 | 6.8 |
| `--gz-faint` | `#6B7385` | **Non-text only** (icons, disabled rings) | 4.4 | 4.1 | 3.9 |
| `--gz-cyan` (accent) | `#3DE8FF` | Links, focus, primary fill (ink text on it: 13.4), progress ring | 14.2 | 13.3 | 12.4 |
| `--gz-cyan-hi` | `#7AF0FF` | Primary button hover | | | |
| `--gz-violet` | `#A77BFF` | Decoration, large text only | 6.9 | 6.5 | 6.1 |
| `--gz-magenta` | `#FF4FD8` | Decoration, large text only | 7.4 | 6.9 | 6.5 |
| `--gz-amber` | `#FFB340` | Decoration; "coming soon" pill text | 11.8 | 11.0 | 10.3 |
| `--gz-ok` | `#4DF5A6` | Flash done, checks | 14.9 | 14.0 | 13.1 |
| `--gz-warn` | `#FFC95C` | Wrong board, install erases | 13.8 | 12.9 | 12.1 |
| `--gz-err` | `#FF7A70` | Flash failed (coral, never pure red) | 8.3 | 7.7 | 7.2 |
| `--gz-case` | `#C9EE1F` | **Device drawing only** (the pendant's lime case) | | | |

Rules:
- Text is `--gz-text`, `-2` or `-3`. Neon colours are for light, not paragraphs. Cyan is the only neon allowed for small text (links).
- Status is never colour alone: every state has an icon and a word.
- No grey backgrounds bigger than a card. The black between things is the design.

**Glizzy Drift**, the one signature gradient (cosine palette, `t` in 0..1, run ping-pong so it never loops back through green):

```
a = (0.58, 0.73, 0.55)   b = (0.50, 0.35, 0.53)
c = (0.42, 0.50, 0.44)   d = (0.61, 0.21, 0.89)
col(t) = a + b * cos(2*pi*(c*t + d))
```

Stops for CSS: `#32D0F4 0%, #51AEFF 12.5%, #788DFF 25%, #A273FF 37.5%, #CA64F4 50%, #ED62D1 62.5%, #FF6DA6 75%, #FF8577 87.5%, #FFA44B 100%` (cyan, blue, violet, magenta, pink, coral, amber). Every stop is at least 6.4:1 on black, so it is safe as large display text.
Use it for: lace strokes, the hero wordmark, the progress ring's trailing glow, the gesture finger trail. Never as a fill behind text, never on body copy.

Why this palette works for Glizzy: it is the device's own range (the pendant's Synthwave, Neon and Gold Leaf ramps live here), it sits opposite the lime case on the wheel so product photos pop against it, and no other kpow.xyz section owns cyan (vizBot yellow, tinyfun lime, labz pink, vizMac periwinkle, tinyRadar green, build log purple).

### 2.2 Type (only what the site already loads)

`client/index.html` loads **Roboto 400/500/700, Roboto Mono 400/500/700, Slackey**. Nothing new.

| Role | Face | Desktop | Phone (390) | Notes |
|---|---|---|---|---|
| H1 | Slackey 400 | 64/1.0 | 40/1.02 | Max 2 lines. White core + one short cyan halo (below) |
| H2 | Slackey 400 | 36/1.05 | 28/1.08 | Plain white, no glow |
| H3 | Slackey 400 | 22/1.15 | 20/1.15 | |
| Eyebrow | Roboto Mono 500 | 12, `.14em`, uppercase | 11 | Cyan on black, `--gz-text-3` on cards |
| Lead | Roboto 400 | 19/1.55 | 17/1.55 | `--gz-text-2` |
| Body | Roboto 400 | 17/1.6 | 16/1.6 | `--gz-text` or `-2`, measure 62ch max |
| Numbers, versions, progress, log | Roboto Mono 500 | 14-15 | 14 | `font-variant-numeric: tabular-nums` |

- H1 neon (the lookbook's neon rule on type): `text-shadow: 0 0 1px rgba(255,255,255,.6), 0 0 18px rgba(61,232,255,.28)`. Finite halo, no blur stack.
- The wordmark "Glizzy" in the hero H1 may fill with Glizzy Drift (`background-clip: text`, `background-size: 300% 100%`, position ping-pongs over 40 s). It is the only gradient text in the section. Reduced motion: frozen at the cyan end.
- Slackey is never all-caps, never under 18 px, never for paragraphs or buttons (buttons are Roboto 500/700, as site-wide `vb-btn`).

### 2.3 Texture and shape

- **Round first.** Screens, media of the screen, progress, avatars of the devices, section markers: circles. Photos of people and places stay rectangular (4:5, 3:2) with 20 px radius.
- **Bold plus lace.** Every major section has one bold round thing (disc, device drawing, big photo) and may have one lace plate behind it: hairline SVG plates (Flower of Life, 12-fold Rosette, 8-fold Web, Spiral), 1 px stroke in Glizzy Drift at **8-14 %** opacity, extending past the bold thing toward the card edge so the round canvas feels filled. No six-pointed star as a core figure (it may appear only inside a full Metatron's Cube, and we do not need Metatron on the web).
- **Section marker** instead of `<hr>`: a 28 px ring of 12 dots in `--gz-faint`, centred. Not 6 dots.
- **Cards:** `--gz-surface`, 1 px `--gz-line` border, 20 px radius, no drop shadows (shadows are invisible on black and look muddy where they show). Hover brightens the border to `rgba(61,232,255,.35)` over 400 ms. No lift, no scale.
- **Buttons:** primary = cyan fill, ink `#0A0A0A` text, 1.5 px cyan border (the site's `vb-btn-ondark` pattern, re-tinted). Secondary = transparent, 1 px `rgba(255,255,255,.28)` border, white text. Keep the site's 2 px press-in (tactile, not page motion).
- **Focus:** 2 px cyan outline, 3 px offset, plus `0 0 0 6px rgba(61,232,255,.22)`.
- **Icons:** 1.5 px stroke, round caps and joins, `--gz-text-2`. Circles over squares.
- **No:** grain, noise, scanlines, glitch, chromatic aberration, gradient mesh backgrounds, the site's hex pattern inside the card, shadows, white rings.

### 2.4 Motion (the owner's rules, made concrete)

| Rule | Spec |
|---|---|
| Everything fades in | Opacity 0 to 1 over **1.0-1.6 s**, `cubic-bezier(.22,.61,.36,1)`. Optional rise of at most 8 px. Never scale, never blur-in, never slide from the side |
| Stagger | 120-180 ms between siblings, a section finishes within 2.4 s |
| Rotation | Lace plates at most **1 turn per 90 s**, the hero lace counter-rotates at 1 turn / 120 s |
| Hue | Drift periods of 30 s or longer. No hue cycling faster than that |
| Swell, not hit | Any pulse (listening beat, breathing ring): attack 250 ms or more, decay 600 ms or more, at most 2 per second |
| Flashes | **None on the page.** Clips must pass a photosensitive check (PEAT or Harding): at most 3 flashes/s, no saturated red flash |
| Crossfades | Media and states crossfade over 600 ms to 1 s. Never a hard cut |
| Forbidden | The site's `shake` and `gentle-bounce` keyframes, spinners, parallax, scroll-jacking, anything that pops |
| Off-screen | Every loop and canvas pauses when out of view (IntersectionObserver) and when the tab is hidden |
| Pause | Any motion longer than 5 s has a visible Pause control (WCAG 2.2.2). One 44 px round button, bottom-right of the disc |
| `prefers-reduced-motion` | All loops show a poster still, lace is static, fades become instant (opacity only, 200 ms). User-started playback still works |
| `Save-Data` / slow network | Posters only, clips load on tap |

---

## 3. Hero treatment (`/glizzy`)

**What the visitor sees:** black, then a round screen slowly wakes in the middle of the page, with fine lace turning behind it, and plain white words beside it.

### 3.1 The disc: looped video, not a live canvas

| Option | Verdict |
|---|---|
| **Looped video of the real screen output** | **Yes.** Honest (it is the device), cheap on phones, identical everywhere |
| Live canvas re-creating the looks | No. It would be a web imitation of the product (not honest), a faithful one would publish the look logic (closed source), and it costs battery on the phones people will read this on |
| Stills | Reduced-motion and Save-Data fallback only |

- **Content:** 12-16 s of real Kaleido output, 4-5 mixes gliding into each other (the device's own 1 s glide, no cuts). Pick looks with a bold round centre and full-disc fill: Radial and Tunnel mirrors, Cathedral and Acid Bloom drums, warm then cool palettes. **Avoid** Snowflake looks whose centre reads as a six-pointed star, and Triangle / Square mirrors (they do not fill the circle).
- **Seamless loop:** the last 1 s crossfades into the first.
- **Edge:** the disc has no bezel, ring or shadow. A radial alpha mask feathers r 0.94 to 1.00 so the picture melts into the page, exactly as the AMOLED's rim does.
- **Size:** `clamp(300px, 42vw, 560px)` on desktop, right column (7/12). Phones: full width minus 32 px, **above** the headline.
- **Caption** (mono, `--gz-text-3`, under the disc): "Real screen. Not a render." Only while the clip is a real capture or host render of the real code.
- **Files:** master 1440 x 1440. Deliver 720 and 1080 square, AV1 / VP9 WebM plus H.264 MP4, poster JPG. Budget at most 2.5 MB for the 720 version. `autoplay muted loop playsinline`, `preload="metadata"` on phones.
- **Pendant pixels are 240 px.** Upscale host renders 3x with Lanczos to 720 (the 1.28 is 240 x 240; do not sharpen, do not invent detail).

### 3.2 Around the disc

- **Lace:** a 12-fold Rosette plate at 1.6x the disc diameter, 1 px Glizzy Drift stroke at 12 %, counter-rotating 1 turn / 120 s, clipped by the card edge. It fills the round canvas without competing with the disc.
- **Spill (optional):** one static radial gradient behind the disc, the drift's violet at 6 % fading to 0 at 1.3x the radius. If it reads as a grey haze on any screen, drop it.
- **Text column (5/12):** cyan mono eyebrow, H1 with the wordmark, lead, two buttons (primary "Get one" to `/glizzy/build`, secondary "Flash it" to `/glizzy/flash`), then a status line with two pills: `1.28 pendant · available now` (cyan dot) and `1.75 medallion · coming soon` (amber dot). Copy comes from the copy deck.

### 3.3 Wake sequence (first load only, then never again on that visit)

1. 0-300 ms: black.
2. 300 ms: the disc fades in over 1.6 s.
3. 900 ms: the lace fades in over 2 s.
4. 1.2 s: text fades in over 1 s, 150 ms stagger.

### 3.4 Degradation

| Condition | Hero shows |
|---|---|
| `prefers-reduced-motion` | Poster (a frame with a bold centre and visible lines), static lace, Play button available |
| Save-Data or slow 3G | Poster, the clip loads on Play |
| Out of view / tab hidden | Paused |
| No video support | Poster |

---

## 4. "How it works" explainers

Four beats, one per row: bold diagram on one side, two or three sentences on the other, alternating sides on desktop, stacked on phones (diagram first). Each diagram is a disc 320-420 px. They show **what you see**, never how it is built: no sources, no parameters, no code, no chip names, no frame budgets.

### Beat 1: "It folds." (both sizes)

- **Shows:** a square of slowly moving colour (a painting that never dries). A thin cyan wedge outline lifts a slice from it, and the slice mirrors around the circle until a mandala forms.
- **Motion:** wedge outline fades in (1 s), copies fade in one by one around the circle (400 ms each, 150 ms apart, about 2.5 s total), then the mandala turns slowly.
- **Interaction (the one live canvas on the site):** drag inside the square, the painting slides under the wedge and the mandala changes live. Mirror chips: 5, 8, 12 (no 6). This is the "you play it" feeling in one gesture.
- **Build:** generic Canvas2D or a one-pass WebGL polar fold over a stock image. Deliberately simple: no line plates, no palettes, no smear, nothing that mirrors the firmware. DPR capped at 2. Stops drawing after 8 s without input and when out of view.
- **Reduced motion:** three static discs in a row: painting, wedge, mandala, joined by thin arrows.

### Beat 2: "It glows." (both sizes)

- **Shows:** an exploded view. Two discs tilted in 3/4 perspective: the picture in front (bold colour, dark gaps), the line lace behind it (hairline Flower of Life with short halos). On scroll-in they slide together over 1.6 s and the lace shows only through the gaps.
- **Message:** big bold shapes in front, fine lines glowing in the dark between them. Close up, there is always more.
- **Build:** SVG + CSS transforms, plays once. Reduced motion: the merged state with a small "front / behind" legend.

### Beat 3: "It flies itself." (both sizes)

- **Shows:** a ribbon of five discs along a soft arc, the same mandala in five palettes, joined by a Glizzy Drift line. One disc in the middle is live: its colours morph slowly from one palette to the next (compressed for the web: 6 s hold, 3 s morph).
- **Second line:** "Tap the button: a whole new mix glides in over a second." Shown as one disc crossfading (1 s) to a different look, on a 10 s loop.
- **Reduced motion:** the static ribbon.

### Beat 4: "It listens." (medallion only, tagged `1.75 medallion · coming soon`)

- **Shows:** a disc with a soft ring around it that swells with a slow beat (120 bpm, 250 ms attack, 700 ms decay, so nothing flashes), and coverage that grows from a sparse centre to a full disc over 8 s (the build) then thins again (the break).
- **Honesty:** the pendant card and this beat both say it plainly: the pendant has no microphone, you play it with your hands.
- **Reduced motion:** two stills, "quiet" and "loud".

### Gesture strip (look only; flow and wording belong to the interaction designer)

- One drawing system for every gesture: a top-down pendant (lime `--gz-case` ring, dark bezel `#1A1C20`, black screen, cord loop at 12 o'clock), the screen showing a still.
- The finger is a soft white dot (28 px, 70 % opacity) with a comet trail in Glizzy Drift that fades over 0.8 s.
- Tiles: tap the back button (shown from the back, the skull lid), swipe, twirl, triple-tap, Smudge (paint, then throw). Pinch is tagged medallion only.
- Each drawing is replaced by a 4-6 s real clip (G6) after the shoot; the drawing stays as the reduced-motion version.

---

## 5. Flasher look (`/glizzy/flash`)

**Feeling:** a calm instrument, not a rave. The same black and the same round screen, but the lace drops to 5 % or off, and nothing moves unless it means something.

### 5.1 Layout

- **Desktop:** left, the **status disc** (360 px), the one round thing on the page. Right, the **stepper**: five numbered steps in a vertical list (Plug in, Connect, Check board, Install or Update, Replug). Done steps get an ok tick and dim to `--gz-text-3`; the current step is white with a cyan number badge; future steps are `--gz-text-3`.
- **Phones (and any browser without Web Serial):** no stepper. One panel: a still in the disc and "Open this page in Chrome or Edge on a computer", with a Copy link button. Never a broken button.
- **Board picker:** two round cards side by side: the pendant drawing (selectable) and the medallion as a dashed silhouette with an amber `coming soon` pill (not selectable, `aria-disabled`).
- **Install vs Update:** two large cards as one choice (radio group). Update: "Keeps your saved looks" with an ok tick, preselected for a known board. Install: "Fresh start. Erases saved looks", with a warn icon and one line in `--gz-warn`. If the release is `install_only`, the Update card is disabled with the reason written on it.
- **Trust line** under the button, mono, `--gz-text-3`: version, date, size, "Runs in your browser. Nothing is uploaded." A **Details** disclosure holds the full checksum and the live log (mono, `--gz-raised`, 12 lines, scrolls).

### 5.2 The status disc, per state

| State | Disc | Ring (2 px track `rgba(255,255,255,.1)`, 4 px value, round caps) | Words |
|---|---|---|---|
| Idle | Black, faint lace plate at 6 %, still | Track only | "Plug in your Glizzy" |
| Choosing port | Port-picker picture (F3) fades into the disc's right side; the correct row ringed in cyan | Track | "Pick the one that says…" (from copy) |
| Connecting | Black | The whole track breathes 40 to 80 % over 2.4 s. **No spinner** | "Saying hello…" |
| Board found | Pendant drawing fades in over 1 s | Track turns `--gz-ok` for 1 s, then back | Board name chip with a tick |
| Wrong board | Pendant drawing beside a dashed medallion silhouette | `--gz-warn` | Plain reason and what to do. No shake |
| Erasing | Black | Slow breathing (no fake percentages): "Erasing, about 20 s" | |
| Writing | A mandala still fades in from 0 to 100 % opacity with the progress and turns at 1 turn / 120 s | Cyan arc fills clockwise from 12 o'clock; its leading 15° carries a short drift-gradient glow. The shown value lerps toward the reported value over 300 ms, never jumps | Mono `42 %` centred under the disc, plus "Writing, 1.4 of 3.3 MB" |
| Verifying | Same, still | Full ring breathes once per 2 s | "Checking…" |
| Done | The first-boot clip (F6) plays once in the disc | Ring turns `--gz-ok` over 1 s | "Unplug it and plug it back in. It's alive." No confetti, no burst |
| Failed | Whatever was there dims to 30 % | The arc stops where it was and turns `--gz-err` over 600 ms | One cause, one fix, Try again, link to the matching `/glizzy/help` answer |

- While writing, the rest of the page holds still (no lace rotation, no hover glows). The progress ring is the only motion.
- Errors are never red flashes, never shakes, never modal stacks. One panel, plain words.
- The finished clip and every picture in the disc follow §2.4 (fade, no pop).

---

## 6. FPO slot plan

**FPO style (dark):** dashed 1.5 px `rgba(61,232,255,.40)` border, diagonal stripes `rgba(61,232,255,.05)` / transparent at 12 px, label in mono: slot ID, aspect, one line of what it shows. Round slots use a dashed circle. Same component idea as `vb-fpo.dk`, re-tinted. Dev builds show the label; production shows the stand-in from §8 or hides the slot.

### `/glizzy`

| ID | Slot | Aspect | Type | Must show |
|---|---|---|---|---|
| G1 | Hero disc | 1:1 round | Video loop 12-16 s + poster | Screen only, real output, 4-5 mixes gliding, bold centre, full fill (§3.1) |
| G2 | At a show, lead | 4:5 | Photo | Pendant worn on the chest at a show, the screen the brightest thing in frame, crowd and stage light as bokeh |
| G3 | At a show, close | 4:5 | Photo | Tight on the pendant on a shirt, the screen spilling colour onto fabric and chin |
| G4 | At a show, shared | 4:5 | Photo | A friend's hand reaching in to twirl it |
| G5 | At a show, wide | 4:5 | Photo | Over the wearer's shoulder toward the stage, the disc glowing in the foreground |
| G6a-e | Gestures | 1:1 | Video 4-6 s each, loop | Top-down on black, hands playing it: back button tap, swipe, twirl, triple-tap, Smudge |
| G6f | Pinch (medallion) | 1:1 | Video | After the 1.75C lands |
| G7a-c | Beat 1 painting | 1:1 | Still | Three unfolded "paintings" for the fold toy (web stock or our own art, see beat 1) |
| G8 | Two sizes: pendant | 1:1 | Photo | Pendant on black, 3/4 front, screen lit, cord loop visible |
| G9 | Two sizes: medallion | 1:1 | Drawing, then photo | Dashed silhouette until the board lands, then a product shot matching G8 |
| G10 | Case details | 3:2 | Photo (or pair of 1:1) | The back (skull lid), the cord loop, the side profile showing its thickness |
| G11 | Macro band | 21:9 full width | Photo or 6 s loop | Extreme close-up of the screen: individual pixels, a glowing line crossing a bold shape |
| G12 | Share card | 1200 x 630 | Still | One disc on black, wordmark, no small text |

### `/glizzy/build`

| ID | Slot | Aspect | Type | Must show |
|---|---|---|---|---|
| B1 | Header flat-lay | 3:2 | Photo | Every part on black velvet, top-down, evenly spaced: board, battery, five printed parts, screws, push-pin, cord |
| B2 | Case, exploded | 16:9 | Render | The five printed parts exploded along one axis, labelled (CAD render on black is fine) |
| B3-B9 | Assembly steps | 4:3 each | Photo | One action per photo, same top-down framing and light every time. Step list comes from the copy deck once the parts list is settled |
| B10 | Done | 1:1 pair | Photo | Finished pendant, front lit and back |
| B11 | Part thumbnails | 1:1, 240 px | Photo | Each bought part alone on black, for the parts list rows |

### `/glizzy/flash`

| ID | Slot | Aspect | Type | Must show |
|---|---|---|---|---|
| F1 | Page header | 16:10 | Photo | Pendant cabled to a laptop with this flasher on screen, dark desk, both screens glowing |
| F2 | Plug in | 3:2 | Photo | The USB-C cable going into the pendant, where the port is |
| F3a-b | Port picker | 16:10 | Screenshot | Chrome on macOS and Edge on Windows, the browser's port list with the right row ringed. Verify the exact device name on each OS |
| F4 | Board card: pendant | 1:1, 160 px | Drawing or G8 crop | The pendant |
| F5 | Board card: medallion | 1:1, 160 px | Drawing | Dashed silhouette, amber "coming soon" |
| F6 | It's alive | 1:1 round | Video 5 s | Screen only: first boot, the intro, the first look fading in |
| F7 | No Web Serial | 1:1 round | Still | One frame from G1 |

### `/glizzy/help`

| ID | Slot | Aspect | Type | Must show |
|---|---|---|---|---|
| H1 | Cable | 3:2 | Photo | A data cable beside a charge-only cable, and how to tell them apart |
| H2 | Button + plug | 1:1 | Video 4 s | The back of the pendant: holding the button while plugging in |
| H3a-b | Windows driver | 16:10 | Screenshot | Device Manager before (unknown device) and after (the serial port listed) |
| H4 | Which one is yours | 3:2 | Photo (drawings until then) | Pendant and medallion side by side, same light |
| H5 | Is it on? | 1:1 x 3 | Stills | Three screen states side by side: off (black), starting, a look |

---

## 7. Shot list (the shoot)

### 7.1 Lighting a glowing screen in the dark (read first)

1. **Expose for the screen.** Spot-meter the display, then go -0.7 to -1.3 EV so the neon keeps its colour. A clipped screen turns white and the palette is lost. Zebras at 95 %, watch the RGB parade.
2. **The screen is the key light.** Never front-light the glass. Add at most one small RGB tube or practical at 5-10 % as a rim from behind or the side, in cyan or magenta, so the case silhouette reads against black. A very low warm practical keeps skin from going corpse-blue.
3. **Shutter vs refresh.** The pendant draws 25 frames a second; the medallion 30. Video: 25p at 1/50 for the pendant, 30p (or 60p) at 1/60 for the medallion. Stills: 1/25 to 1/50. If a band rolls through the screen, nudge the shutter in small steps (synchro / flicker-free scan).
4. **AMOLED (medallion):** it dims by pulsing at low brightness. Run the panel bright and stop down or lower ISO instead.
5. **Polarisers:** LCD and AMOLED light is polarised. A CPL can black the screen out at some angles. Test it, or leave it off.
6. **Moire:** on macro, either resolve the pixel grid fully (1:1 macro, f/8, focus stack) or stay well back. The in-between magnifications moire. Check at 100 % on set.
7. **Reflections:** the cover glass is a mirror. Dark room, black flags around the lens, black velvet under the product, camera slightly off-axis.
8. **Grade:** blacks sit at 0 (they must match the page's `#000`). Lift nothing. Vignette the frame edge into black so photos melt into the page.
9. **Phones are fine** for the show: main 1x lens, lock AE/AF on the screen, exposure -1 to -1.7, night mode off for video (it smears motion), 4K at 25 or 30.
10. **Before publishing any clip:** photosensitive check (at most 3 flashes/s). Trim any mix that strobes.

### 7.2 Setups

| # | Setup | Shots (slot IDs) | Lens / settings | Notes |
|---|---|---|---|---|
| A | **At a show** (real venue or a hazed room with stage-like backlight) | G2 lead, G3 close, G4 friend's twirl, G5 over-shoulder. Extra: 10 s video of the wearer moving, screen in focus | 35 / 50 / 85 mm, f/1.4-2, ISO 3200-6400, 1/50 | No flash ever (kills the glow, annoys the room). Light haze behind, never between lens and screen. Model releases for any recognisable face. Bonus test: a UV blacklight may make the lime case fluoresce |
| B | **Macro of the screen** | G11 macro band, G1 / F6 if no host render, H5 | 100 mm macro, tripod, f/5.6-8, focus stack for stills | Screen only, room black. Shoot the same look wide, then 1:1 into the lines. 10 s locked-off clips of 4-5 mixes for the hero |
| C | **The case, product on black** | G8, G9 (later), G10, B10, B11 | 50-100 mm, f/8-11, tripod | Two bracketed exposures on a tripod (screen, then case lit by a strip box) blended in post. Both frames must be real. **No screen replacement** |
| D | **Hands playing it** | G6a-e, H2 | Top-down rig, 35-50 mm, 25p at 1/50 | Black velvet, hands lit only by the screen plus a dim warm fill. Same framing for every gesture, 6 s each, clean start and end so each loops |
| E | **Flashing on a laptop** | F1, F2, F3a-b, H3a-b, B1-B9 | 35 mm for F1; top-down rig for B-series | Laptop brightness about 40 % in dark mode. Clean browser profile, no bookmarks bar, no user name in paths or window titles. Screenshots are captured natively, not photographed |

Deliver stills as RAW + graded 3000 px JPG; video as ProRes or 10-bit HEVC masters, graded.

---

## 8. Stand-ins available now

Use these until the shoot. Re-matte any grey background to `#000`.

| Slot | Stand-in | Path | Notes |
|---|---|---|---|
| G1 hero, F7, beat stills | **Host render of the real Kaleido code** | `cd ~/projects/glizzy && build/ko_wake_test --snap <dir>` writes `wake_sheet.bmp` (5 looks x 6 frames, 240 px discs) | Real pendant pixels. Use row 2 (orange / violet, 5-fold) and row 4 (red / teal, many-fold) for posters. Skip row 3 (blue, six-pointed centre) and row 5 (square mirrors). The sheet's background is `#141414`: re-matte. For a moving hero, a short host capture tool would turn this into a 240 px PNG sequence (decision 3) |
| G1 interim, G2 interim | Pendant in hand, warm Kaleido mixes with Flower lines | `~/projects/kpow-music-makes-content/kpow-buildlog/builds/glizzy/media/hero.mp4` (13 s, 1080 x 1920, 30 fps), poster `hero.jpg` | Crop round to the screen (about 560 px across, good to about 280 CSS px at 2x), or 4:5 for G2. Busy bench background: crop tight |
| G6a-e, G10, G8 interim | Pendant played in a dim room, many mixes, finger swipes around 10-20 s, the skull back at 0-3 s and 66-71 s | `.../builds/glizzy/media/pendant-demo.mp4` (71 s, 1080 x 1920), `pendant-demo.jpg` | Cut 4-6 s gesture loops. The back frames cover G10 |
| Beat 3 ribbon, sizes card | Kaleido drum looks the pendant carries (Cathedral, Acid Bloom) | `~/projects/esp-mosaico/esp-mosaico-vibe/projects/cymatics/docs/img/kaleido_cathedral.jpg`, `kaleido_acid_bloom.jpg` (480 x 480) | Square frames from the original Kaleido: crop round |
| G9, Beat 4 (medallion) | Medallion engine frames, 466 x 466 | `~/projects/glizzy/docs/status/snap2.jpg` (cyan lace), `snap3.jpg` (amber), `snap5.jpg` (Flower of Life) | Simulator renders: caption "Simulator render" until real photos exist |
| Beat 4 build, medallion card | Engine looks, bold set | `.../builds/glizzy/media/bold-sheet.jpg`, `~/projects/glizzy/docs/bench/deck_jewel_2026-12-08.png` (120-look contact sheet) | The deck works as a dim "endless looks" mosaic behind the medallion card at 20 % |
| Beat 2 lace | Line plates on black | `.../builds/glizzy/media/sacred-plates.jpg` | Use the Flower of Life (purple) and the pink star-polygon plate (check its point count is not 6). Leave out Metatron (it carries the six-pointed star inside) |
| B2 | Case CAD | `~/projects/3d/glizzy/glizzy128-*-v6.*`, `glizzy128-pendant-v6.3mf` | A SolidCraft render on black stands in for the exploded view |

**Do not use:** `kpow_v3/docs/comps/vizbot-section/img/pendant-striped-case.jpg` and `glizzy-vizzy-dichroic.jpg` (those are vizBot devices), and anything showing source code, the serial log, IDE windows or partition maps (closed source).
