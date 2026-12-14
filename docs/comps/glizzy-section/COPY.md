# Glizzy section: copy deck

Status: **copy deck, nothing built.** Content specialist, 2026-12-14.
Brief: `~/projects/glizzy/docs/design/SITE_AND_FLASHER.md`. Quality bar: the tinyfun, tinyradar and vizBot sections.
This file owns words, facts and page structure. Layout, type and motion are the designer's call. FPO captions say what each shot must show; the art director owns the shot list.

---

## 0. Read first

### 0.1 Voice

- Plain, warm, specific. Short sentences. Sentence case everywhere.
- Max 2 sentences per paragraph, 5 bullets per list.
- **Glizzy** with a capital G in prose. The device's own wordmark is lowercase `glizzy`; keep that only in screenshots and the Wi-Fi name.
- Glizzy is **it**. The person reading is **you**. The owner is **I** (first person, like the build log).
- Makers are fine with "ESP32-S3", "USB-C" and "flash". Explain anything past that the first time it appears.

### 0.2 Never on these pages

- The old name. Only "Glizzy".
- "Audio-reactive", "listens", "moves to the music" or "beat" anywhere near the **pendant**. It has no mic. Those words belong only to the medallion card.
- Pinch, two-finger swipes or the PWR button on the pendant. Its screen reads one finger, and it has one button.
- Source code, file names, repo names, build environments, frame-time numbers, memory figures, algorithm names. "How it works" is a story, not a spec.
- Six-pointed-star imagery or words for it. Don't feature the Snowflake look in hero or explainer art.
- Real Wi-Fi names, MAC addresses or LAN IPs. The pendant's own network name pattern (`glizzy-XXXX`), its default password and its own address (`192.168.4.1`) are fine: they're printed on the device's intro screen too.

### 0.3 Facts this deck relies on (pendant, Kaleido firmware 1.0.0)

| Fact | Value |
|---|---|
| Board | Waveshare ESP32-S3-Touch-LCD-1.28: 240 × 240 round touch LCD, one touch point |
| Case | Ø55 mm, 23.3 mm deep with the ring. 4 printed parts. Screw-on back ring, no screws |
| Battery | 500 mAh LiPo, 103020 size (30 × 20 × 10 mm), MX1.25 plug (confirm, §8) |
| Looks | 10 on the Looks sheet, plus a fresh random mix on every press |
| Patterns | 3 living patterns (Lava Cells, Flora, Marbling), or your own photo |
| Mirrors | 5 to 16 |
| Line plates | 5: Flower, Rosette, Metatron, Web, Spiral |
| Palettes | 13 designed, plus the picture's own colours |
| Speed | 25 frames a second |
| Phone page | On its own Wi-Fi, only when you switch it on |

---

## 1. `/glizzy`: what it is

### 1.1 Hero

**Headline options**

1. **A kaleidoscope you wear to shows.** *(recommended)*
2. **Turn it. Swipe it. Get lost.**
3. **Liquid light on a cord.**

**Why #1:** it says what the thing is and where it lives in seven words, and nobody else's product says it. #2 is the line Glizzy shows on its own screen at first boot, so it works best as the kicker under #1, where the device "answers" the page.

**Recommended set**

- Eyebrow: `wearable · round screen · home-made firmware`
- H1: **Glizzy**
- Headline: **A kaleidoscope you wear to shows.**
- Kicker: *Turn it. Swipe it. Get lost.*
- Lead: A round screen on a cord, full of liquid colour that folds into mandalas and never sits still. Play it with a fingertip. Build one yourself and put the firmware on from this page.
- Stats row: `10` looks · `13` palettes · `5–16` mirrors · `25` fps · `55` mm
- Buttons: **Build one** (→ `/glizzy/build`) · **Put Glizzy on a board** (→ `/glizzy/flash`)
- Small line under the buttons: Free for personal use. You need a Waveshare 1.28 touch board, a battery and a 3D printer.

**FPO: hero clip (loop, 8–12 s, sound off).** The pendant on its cord against a dark crowd, close enough to fill the frame. A finger drags across the glass and the colour smears and heals. True black around the disc. No faces in focus.

### 1.2 What it is

- Eyebrow: `what it is`
- Title: **A little window into a moving painting**
- Body: Glizzy paints slow, living patterns, then folds them through mirrors into a mandala. The colours drift from one palette to the next, and fine glowing lines turn behind it all.
- Body: It's a Waveshare touch board in a printed screw-back case, with a small battery inside. It hangs on a cord and runs for hours on a charge (exact battery life TODO, §8).

**FPO: product still.** The pendant face-on, centred, on true black. Screen showing a warm look (Ember or Rose Window). Even light on the case edge so the rounded front reads.

### 1.3 At a show

- Eyebrow: `at a show`
- Title: **Made to be looked at from across the room**
- Lead: Bold shapes read from across the room. Fine lace rewards the person standing next to you.
- Bullets:
  - **It moves on its own.** Patterns flow, mirrors turn and palettes morph. Nothing sits still.
  - **It doesn't listen.** The pendant has no mic, so a quiet set and a loud drop look the same. You're the one who plays it.
  - **Hand it over.** One finger drives everything. People get it in about two seconds.
  - **No menus in the way.** The controls stay hidden until you tap three times.
  - **It tells you when it's tired.** A note at 20 % battery and at 15 %. When it's empty it saves your looks and switches off.

**FPO: show still.** Two people in a crowd, one holding the pendant out to the other. Stage light behind, the screen the brightest thing in frame.

### 1.4 How you play it (pendant)

- Eyebrow: `how you play it`
- Title: **One finger, one button**
- Lead: Everything below works with the case closed. The button is on the back, under the little flap in the lid.

| Do this | It does |
|---|---|
| **Press the button** | A new look. Pattern, mirrors, colours, spin and lines all change, and glide in over about a second. |
| **Drag in the middle** | Paint. Your finger pushes the colour around and splits it into red, green and blue. It heals in about six seconds. |
| **Flick and let go** | Throw it. Lift while you're moving and the whole view drifts under the paint. |
| **Drag round the edge** | Turn it. The glowing lines twirl after your finger. |
| **Tap three times** | Controls. Tap anywhere off them to hide them again. |
| **Shake it hard** | New colours, a new pattern, or both. The look stays. |
| **Lay it face down** | The screen goes dark. Pick it up and it says hello again. |
| **Hold the button 2 s** | Off. Hold about 1 s to switch it back on. |

Gesture explainer note for the designer: one interactive disc, one row per gesture. A finger dot shows the motion; the disc answers. Keep it to these eight.

**FPO: gesture loops (one per row, 3 s each, top-down on the glass).** Finger and screen only, no case edge cropping. Press: shot from the back, thumb on the flap. Paint: one stroke across the middle. Throw: flick off the edge. Turn: a half circle at the rim. Shake: a blurred wrist. Face down: set on a table, screen glow disappears.

#### The controls (after three taps)

- Title: **Five pills round the bottom edge**
- Body: The controls sit in a smile along the bottom of the disc, so the art keeps showing above them.

| Pill | What's in it |
|---|---|
| **Source** | The pattern under the mirrors: Lava Cells, Flora, Marbling, or a photo you've added from your phone. |
| **Look** | Ten finished looks to jump to, from Rose Window and Ember to Tidepool, Tunnel, Cathedral and Acid Bloom. |
| **Smudge** | Painting on or off. Off, a drag slides the picture instead. |
| **Tune** | One setting at a time: mirrors, zoom, spin, speed, colour, palette, how fast palettes morph, and which lines glow. Glizzy keeps your changes for that look. |
| **Settings** | The phone page, Snap (save the screen as a photo) and the battery level. |

**FPO: controls still.** The screen with the five pills showing, art visible between them. Shot straight on.

#### Your phone

- Title: **A remote on your phone, when you want one**
- Body: Open **Settings → Web UI** and Glizzy starts its own little Wi-Fi network. No router, no app, no account.
- Steps:
  1. On your phone, join **glizzy-XXXX** (the last four characters are different on every Glizzy). Password: `glizzy-glow`.
  2. Open **http://192.168.4.1** in the browser.
  3. Pick patterns, colours and shapes, add a photo, or flip on Auto-tour.
- Note: Wi-Fi costs battery, so it's off every time Glizzy starts. Two phones at a time, max.
- Bullets:
  - **Your photos, folded.** Upload a JPEG from your camera roll and it becomes the painting under the mirrors.
  - **A live round preview** of what's on the glass.
  - **Snap** saves the screen as a photo you can download from the page.

**FPO: phone + pendant.** A phone in one hand showing the round preview, the pendant in the other showing the same look. Phone screen readable, status bar cropped.

### 1.5 How it works

- Eyebrow: `how it works`
- Title: **Paint, fold, colour, glow**
- Lead: No video, no pictures stored for the looks. Every frame is made on the spot, 25 times a second, by the little chip on the back of the screen.

**Beat 1: It paints.**
A slow, living pattern fills a square canvas: glowing cells drifting like lava, petals opening, ink marbling on water. Or your own photo.
*Explainer:* the square canvas alone, moving, before any mirrors.
**FPO: the raw canvas.** A square of Lava Cells moving, no fold. 4 s loop.

**Beat 2: It folds.**
Glizzy takes a thin slice of that canvas and mirrors it round the centre, 5 to 16 times, like the mirrors in a real kaleidoscope tube. Move the slice and the whole mandala changes.
*Explainer:* a wedge cut from the canvas, then copied round the disc. A scrubber lets the reader slide the wedge across the canvas and watch the mandala change.
**FPO: wedge to disc.** Animation: one wedge highlighted on the canvas, then repeated round the circle until it's a mandala.

**Beat 3: It colours.**
The painting's brightness runs through one of 13 palettes: Neon, Synthwave, Blackbody, Glacier, Aurora, Oil Slick, Gold Leaf and more. Every so often it melts into the next one, round the colour wheel, so fire turns to ice through yellow and green, never grey.
*Explainer:* one frozen mandala, its palette swept slowly through three ramps. The ramp strip shown under it.
**FPO: palette sweep.** The same frame in Blackbody, Glacier and Oil Slick side by side, then as a 6 s morph.

**Beat 4: It glows, and keeps itself full.**
Fine lines in sacred-geometry shapes glow in the dark gaps behind the picture and turn the other way. When the slice drifts into empty space, Glizzy finds the shapes again, so the screen stays full.
*Explainer:* the line plate alone on black, then the picture laid over it so the lines only show through the gaps.
**FPO: lines behind.** Split frame: Flower plate alone, then the full look with the lines peeking through.

Optional fifth beat if the layout wants it:

**Beat 5: Your finger is in the paint.**
With Smudge on, a drag pushes the colour along like a finger through wet paint, splits it into red, green and blue, then lets it heal back over about six seconds.
**FPO: smudge.** One stroke across a busy look, then the heal, at real speed.

### 1.6 Two sizes

- Eyebrow: `two sizes`
- Title: **One Glizzy, two sizes**

**Card A: 1.28 pendant · available now**
- Board: Waveshare ESP32-S3-Touch-LCD-1.28
- Line: The small one. A 240 × 240 round touch screen in a 55 mm printed case, on a cord. Kaleidoscope looks you play by hand, and a phone remote.
- Tags: `touch` · `one button` · `battery` · `phone remote`
- Buttons: **Build it** · **Put Glizzy on it**
- **FPO:** the pendant on its cord, three-quarter view.

**Card B: 1.75 medallion · coming soon**
- Board: Waveshare ESP32-S3-Touch-AMOLED-1.75C
- Line: The big one. A 466 × 466 AMOLED on true black and a mic that hears the room.
- What it's built to do:
  - **Move with the music.** Kicks, tempo and drops drive the looks.
  - **Fly itself.** An autopilot plays looks like a song: it starts simple, builds, peaks, breaks down, then grows a new one.
  - **Stay show-safe.** At most 3 full-screen flashes a second.
- Status line: The boards land the week of December 21. This card fills in once it runs.
- Tags: `AMOLED` · `mic` · `autopilot`
- Button: none. A muted chip: **Soon**
- **FPO:** a render or simulator frame of a medallion look, captioned "simulator frame".

### 1.7 Get one

- Eyebrow: `get one`
- Title: **Build it, then put Glizzy on it**
- Lead: Glizzy isn't sold. You buy the board, print the case and put the firmware on from your browser. Free for your own use.

| Step | Time | Link |
|---|---|---|
| 1 · Get the parts | a few days of shipping | **Parts list** → `/glizzy/build#parts` |
| 2 · Print the case | about 2 hours (TODO, §8) | **Print files** → `/glizzy/build#print` |
| 3 · Put Glizzy on the board | about 5 minutes | **Open the flasher** → `/glizzy/flash` |
| 4 · Close it up | about 10 minutes | **Assembly** → `/glizzy/build#assemble` |

- Footnote: Do step 3 before step 4. It's easier to fix anything on a bare board.
- Footer links: **Help** (→ `/glizzy/help`) · **Build log** (→ `/builds/glizzy`)

---

## 2. `/glizzy/build`: build one

### 2.1 Header

- Eyebrow: `build one · 1.28 pendant`
- Title: **Build a Glizzy**
- Lead: One board, one battery, four printed parts and no screws. About two hours of printing and ten minutes with your hands.
- Chips: `~2 h print` · `~10 min assembly` · `~5 min to flash` · `no soldering`

### 2.2 Parts (`#parts`)

- Title: **What to buy**

| Part | Qty | What to look for | Buy | Notes |
|---|---|---|---|---|
| Waveshare ESP32-S3-Touch-LCD-1.28 | 1 | The **Touch** version. 240 × 240 round screen, ESP32-S3 with 2 MB PSRAM | TODO link | The plain "ESP32-S3-LCD-1.28" has no touch and won't work. |
| LiPo battery | 1 | 3.7 V, **500 mAh**, size 103020 (30 × 20 × 10 mm), **MX1.25** 2-pin plug | TODO link | TODO: confirm capacity, plug and polarity (§8). Check the red wire goes to + before you plug it in. |
| Printed case | 1 set | Case, carrier, ring and lid. Files below. | print it | PETG works (what I use). |
| Cord | 1 | Up to 4 mm thick, to pass the 4.5 mm loop | TODO link | TODO: what I use (§8). |
| USB-C cable | 1 | A **data** cable, not a charge-only one | you probably have one | The one that came with a phone usually works. |
| Screws | 0 | None needed | — | TODO: confirm (§8). The back screws on. |

- Note under the table: Prices and stock change. I'm not paid for any of these links.

**FPO: flat lay.** The bare board, the battery and the four printed parts laid out on a dark mat, labelled with small text.

### 2.3 Print files (`#print`)

- Title: **Print the case**
- Lead: Four parts, already the right way up. One file for Bambu Studio or OrcaSlicer, or four STLs for anything else.

| File | What it is |
|---|---|
| `glizzy128-pendant-v6.3mf` | All four parts on the plate, with my settings. **Download** |
| `glizzy128-case-v6.stl` | The front shell with the cord loop and the USB-C slot |
| `glizzy128-carrier-v6.stl` | Sits behind the board and holds it in place |
| `glizzy128-ring-v6.stl` | The threaded back ring |
| `glizzy128-lid-v6.stl` | The back lid, with the battery fence and the button flap |

- Button: **Download all (.zip)** · version chip `case v6`

**Settings** (from my print; confirm before publishing, §8)

| Setting | Value |
|---|---|
| Material | PETG (TODO: confirm, or say PLA is fine) |
| Nozzle | 0.4 mm |
| Layer height | 0.2 mm |
| Walls | 2 |
| Infill | 15 %, grid |
| Supports | Case only, from the build plate, under the cord loop. Nothing else. |
| Orientation | As exported. Case back face down, carrier floor down, ring lip down, lid flat with its posts up |
| Print time | TODO (§8) |

- Tip: The ring is a big thread. If it binds, print it again rather than forcing it.
- Optional: The 3MF has a small skull inlay on the lid in a second colour. Skip it on a single-colour printer. (TODO: keep or drop, §8)

**FPO: printed parts.** The four parts fresh off the plate, arranged in assembly order, back sides up.

### 2.4 Before you close it

- Callout title: **Put Glizzy on the board first**
- Body: Flash the bare board before it goes in the case. If anything's off, every button is still in reach.
- Button: **Open the flasher** (→ `/glizzy/flash`, opens in a new tab)

### 2.5 Assembly (`#assemble`)

- Title: **Put it together**
- Lead: About ten minutes. You need the parts and a small flat screwdriver.

1. **Board in, glass first.** Drop the board into the case from the back, screen facing out. The flat tab at the bottom of the board goes into the pocket by the USB-C slot.
   *FPO: the board sliding into the case, USB-C lined up with the slot.*
2. **Plug in the battery.** It goes in the BAT socket. Check the red wire lines up with + first.
   *FPO: close-up of the plug going in, polarity mark visible.*
3. **Carrier in.** Legs toward the board, the key tab over the USB side. Feed the battery wires through the slot in its floor.
   *FPO: carrier going in, wires through the slot.*
4. **Battery into the lid.** Sit the battery in the lid's fence, then lower the lid in, pin and fence first. The pin goes in the bigger hole, by the button.
   *FPO: lid lowered in, pin lined up with its hole.*
5. **Screw on the ring.** Turn it until the flange meets the case. Tighter does no harm. The two notches take a screwdriver tip.
   *FPO: thumb turning the ring.*
6. **Check the button.** Press the U-shaped flap on the back. Glizzy should change look.
   *FPO: back view, finger on the flap, screen changing in a mirror or second camera.*

- Done line: **That's a Glizzy.** Tap three times on the glass to see the controls, or go to [how you play it](/glizzy#play).

### 2.6 Charging

- Title: **Charging**
- Body: Plug any USB-C charger into the slot on the bottom. Glizzy keeps running while it charges.
- Body: The battery level is in **Settings**. TODO: does anything show that it's charging? (§8)

---

## 3. `/glizzy/flash`: the flasher

### 3.0 How this section is organised

Every screen has an ID (F-xx). Error states are E-xx. Buttons are in `[brackets]`. "Board" in user-facing copy means the circuit board; "Glizzy" means the firmware once it's on.

### 3.1 Page header (always visible)

- Eyebrow: `put Glizzy on a board`
- Title: **Flash Glizzy from your browser**
- Lead: Plug the board into your computer, press one button, wait a couple of minutes. Nothing to install on a Mac. Windows may need one small driver.
- Release line: `Glizzy 1.0.0 · for the 1.28 pendant · released Dec TODO · 1.x MB` · link **What's new**

### 3.2 F-01 · Board picker

- Title: **Which board?**

| Card | State | Copy |
|---|---|---|
| **1.28 pendant** | live, selected | Waveshare ESP32-S3-Touch-LCD-1.28. Round 240 × 240 touch screen. |
| **1.75 medallion** | disabled | Waveshare ESP32-S3-Touch-AMOLED-1.75C. Chip: **Soon**. Line: Coming once the boards land. |

### 3.3 F-02 · Browser not supported

Shown instead of the Connect button. Never a dead button.

**Variant A: on a phone or tablet**
- Title: **Open this on a computer**
- Body: Flashing needs a USB cable and a desktop browser. Phones can't talk to the board this way.
- Body: Send yourself the link and open it in Chrome or Edge on a Mac, Windows PC, Linux or Chromebook.
- Button: `[Copy link]` → toast: **Link copied**

**Variant B: on a computer, wrong browser (Safari, Firefox, others)**
- Title: **This needs Chrome or Edge**
- Body: The flasher talks to the board over USB through a browser feature only Chrome, Edge and Opera have. Safari and Firefox don't.
- Buttons: `[Get Chrome]` (→ google.com/chrome) · `[Copy link]`

**Variant C: Chrome or Edge, but the feature is off** (e.g. a managed work laptop, or an insecure page)
- Title: **Your browser has USB access turned off**
- Body: This is Chrome or Edge, but it isn't letting the page see USB devices. A work or school computer may block it. Try a personal computer.

### 3.4 F-03 · Before you connect

- Title: **Three things first**
1. **A data cable.** Some USB-C cables only charge. If nothing shows up later, the cable is the first suspect.
2. **Plug the board straight into the computer.** Skip hubs and keyboard ports for now.
3. **On Windows?** You may need the CH343 driver. [Get the driver](/glizzy/help#windows-driver) (2 minutes). Mac and Linux: nothing to install.
- Button: `[Connect]`
- Small print under the button: Your browser will ask which device to use. Nothing is changed on the board until you press Install or Update.

**FPO: plugged in.** The bare board (or the pendant) on a desk with a USB-C cable to a laptop. The board's screen on.

### 3.5 F-04 · Port picker help

Shown beside the browser's own picker the moment `[Connect]` is pressed.

- Title: **Pick the board in the list**
- Body: Your browser now shows a small list of devices. Choose the one that looks like this, then press **Connect**.

| Your computer | Look for |
|---|---|
| Mac | **USB Single Serial** or a name with **usbmodem** in it (TODO: confirm from a screenshot, §8) |
| Windows | **USB-Enhanced-SERIAL CH343 (COM…)** (TODO: confirm, §8) |
| Linux / Chromebook | **USB Single Serial** or **ttyACM** (TODO: confirm, §8) |

- Not there? Line: **The list is empty, or nothing looks right.** Unplug the board, plug it back in and press Connect again. Still nothing? [Fix an empty list](/glizzy/help#empty-list)
- **FPO: picker screenshot.** Chrome's port picker on a Mac with the board's entry highlighted. Second screenshot: Windows.

### 3.6 F-05 · Connecting

- Status: **Talking to the board…**
- Sub: This takes a few seconds. The screen may go dark. That's normal.
- Button: `[Cancel]`

### 3.7 F-06 · Board detected (right board)

- Title: **Found it: a 1.28 pendant**
- Detail line: `ESP32-S3 · 2 MB PSRAM · 16 MB flash`
- Body: Now choose what to do.

### 3.8 F-07 · Install or update

Two big choices, side by side. Install is the default for a first visit; Update is the default when the page remembers this board was installed before (if the build can tell; otherwise Install).

**Install** · *first time on this board*
- Line: Wipes the board and puts Glizzy on fresh.
- Sub: Your saved looks and settings are erased.
- Time chip: `about 2 min` (TODO: measure, §8)

**Update** · *already has Glizzy*
- Line: Puts the new version on and keeps everything you've saved.
- Sub: Your tuned looks, Smudge and other settings stay.
- Time chip: `about 1 min` (TODO: measure)

- Button: `[Install]` / `[Update]` (label follows the choice)
- Small print: Not sure? If Glizzy has never been on this board, choose Install.

**F-07b · This release needs Install** (manifest marks it `install_only`)
- Update card disabled, with chip: **Install only**
- Line: This version changes how the board's storage is laid out, so it can't keep your saved looks. Install it fresh.

**F-07c · Install confirm** (modal, only when Install is chosen)
- Title: **Erase this board?**
- Body: Install wipes everything on it, including saved looks and settings. This can't be undone.
- Buttons: `[Erase and install]` · `[Back]`

### 3.9 F-08 · Progress

One bar, with a label that changes per stage. Percent on the right.

| Stage | Label | Sub |
|---|---|---|
| Fetching | **Getting Glizzy 1.0.0…** | Downloading the file from kpow.xyz. |
| Erasing (Install only) | **Erasing the board…** | This part looks stuck. It isn't. About 30 s. (TODO: measure) |
| Writing | **Writing Glizzy… 42 %** | |
| Checking | **Checking it landed right…** | |
| Restarting | **Restarting the board…** | |

- Warning line under the bar, the whole time: **Don't unplug it, and keep this tab open.**
- No cancel button once writing starts. (If the designer wants one: `[Stop]`, with a confirm "Stop now? The board won't start until you flash it again.")

### 3.10 F-09 · Success

- Title: **It's alive.**
- Body: Glizzy restarts by itself. You should see the intro within a few seconds: **Turn it. Swipe it. Get lost.**
- Body: Screen still dark after 5 s? Unplug the cable. It wakes on its battery, or plug it back in.
- **FPO: first boot clip (5 s).** Straight on: black, then the glizzy wordmark and intro, then the first look blooming in.
- Next steps:
  1. Tap three times on the glass to see the controls.
  2. [Close up the case](/glizzy/build#assemble) if it's a bare board.
  3. [How you play it](/glizzy#play)
- Buttons: `[Flash another board]` · `[Done]`
- Update variant title: **Updated to 1.0.0.** Body: Your saved looks are still there.

### 3.11 Wrong board

**E-01 · A 1.75C** (S3 with 8 MB PSRAM)
- Title: **That's a 1.75C**
- Body: Glizzy for the 1.75 medallion isn't out yet. It's coming once the boards land. Nothing was changed on your board.
- Button: `[Disconnect]`

**E-02 · An ESP32-S3, but not the 1.28** (PSRAM missing or a different size)
- Title: **This isn't a 1.28 pendant board**
- Body: It's an ESP32-S3, but not the one Glizzy is made for. Glizzy needs the Waveshare ESP32-S3-Touch-LCD-1.28. Nothing was changed.
- Buttons: `[Try another board]` · link **What to buy** (→ `/glizzy/build#parts`)

**E-03 · Wrong chip** (ESP32, S2, C3, C6 and so on)
- Title: **Wrong chip: this is an {chip}**
- Body: Glizzy runs on an ESP32-S3. This board has a different chip, so I stopped before writing anything.
- Buttons: `[Try another board]` · link **What to buy**

### 3.12 Errors

Every error: what happened, the fix in one or two steps, one button that does the next thing. Nothing was written unless it says so.

**E-10 · No port chosen** (the picker was closed or cancelled)
- Title: **No board picked**
- Body: The list closed without a choice. Press Connect and pick the board this time.
- Buttons: `[Connect]` · link **I don't see it in the list** (→ `/glizzy/help#empty-list`)

**E-11 · Port busy**
- Title: **Something else is using the board**
- Body: Another app has the connection open. Close any serial monitor, Arduino IDE, PlatformIO, or another tab with this page, then try again.
- Button: `[Try again]`

**E-12 · No answer from the chip** (can't enter the loader, or it's held in reset)
- Title: **The board isn't answering**
- Body: Let's start it in flashing mode by hand.
  1. Unplug the cable.
  2. Hold the **BOOT** button. On a bare board it's on the back; in the case, press the flap on the lid.
  3. Plug the cable back in, then let go.
- Buttons: `[Connect again]` · link **More help** (→ `/glizzy/help#no-answer`)

**E-13 · Write failed** (lost the connection or a block failed partway)
- Title: **The write stopped partway**
- Body: Usually a loose cable, a hub or a sleepy USB port. Your board is fine: the chip's own loader can't be overwritten, so you can always try again.
- Fix: Plug straight into the computer, use another cable if you have one, then run **Install**.
- Button: `[Install again]`

**E-14 · Check failed** (the verify after writing didn't match)
- Title: **That didn't land cleanly**
- Body: The board read back something different from what was sent. Try once more, with a different cable or port.
- Button: `[Try again]`

**E-15 · Couldn't download the firmware**
- Title: **Couldn't get the file**
- Body: The page couldn't download Glizzy from kpow.xyz. Check you're online and try again in a minute.
- Button: `[Try again]`

**E-16 · Board unplugged mid-flash**
- Title: **The board went away**
- Body: It was unplugged or the USB port slept. Plug it back in and run **Install**. It won't start until you do.
- Button: `[Connect]`

**E-17 · Dark screen after success** (help link on F-09, not a modal)
- Link text: **Screen stayed dark?** → `/glizzy/help#dark-after-flash`

### 3.13 Button and label inventory

| Where | Label |
|---|---|
| Board picker | `1.28 pendant` · `1.75 medallion` · chip `Soon` |
| Before connect | `Connect` |
| Connecting | `Cancel` |
| Choice | `Install` · `Update` · chip `Install only` |
| Install confirm | `Erase and install` · `Back` |
| Progress | (no buttons) · optional `Stop` |
| Success | `Flash another board` · `Done` |
| Errors | `Connect` · `Connect again` · `Try again` · `Install again` · `Try another board` · `Disconnect` |
| Unsupported | `Copy link` · `Get Chrome` |
| Toasts | `Link copied` · `Disconnected` |
| Release | `What's new` |

### 3.14 Release notes block (`What's new`)

- Title: **Glizzy 1.0.0**
- Line: The first public release for the 1.28 pendant.
- Bullets: TODO from the release (§8). Keep each one to what a person sees: "Smudge: paint with your finger, then throw it."

---

## 4. `/glizzy/help`: help

### 4.1 Header

- Eyebrow: `help`
- Title: **Fix it**
- Lead: Find what you're seeing, then do the fix. Most problems are the cable.
- Jump chips: `Flashing` · `After flashing` · `Using it` · `Phone page` · `Still stuck`

### 4.2 Flashing

**The list of devices is empty** (`#empty-list`)
1. Try another USB-C cable. Charge-only cables are the number one cause.
2. Plug straight into the computer, not a hub or a monitor.
3. Windows: install the CH343 driver (below), then restart Chrome.
4. Unplug, wait 3 s, plug back in, press Connect again.

**Windows: no COM port, or "Unknown device"** (`#windows-driver`)
1. Download the CH343 driver from WCH, the chip's maker: [CH343 driver](TODO official WCH link).
2. Run it, then unplug and replug the board.
3. Close every Chrome or Edge window and open the flasher again.
- Note: Macs and Linux don't need it.

**Linux: "Permission denied" or the board won't open**
1. Add yourself to the `dialout` group: `sudo usermod -aG dialout $USER`.
2. Log out and back in.

**"Something else is using the board"**
- Close any serial monitor, Arduino IDE, PlatformIO, Thonny, or another tab with the flasher open. Then press Connect again.

**"The board isn't answering"** (`#no-answer`)
- Start it in flashing mode by hand:
  1. Unplug the cable.
  2. Hold **BOOT**. Bare board: the button on the back marked BOOT. In the case: press the U-shaped flap on the lid.
  3. Plug in, then let go. Press Connect.
- Tip: If you're flashing a bare board, that's easier than in the case. Flash first, close it up after.

**It says the board is wrong**
- Glizzy needs the **Waveshare ESP32-S3-Touch-LCD-1.28**. The non-touch 1.28, other round boards and other ESP32s won't work.
- Got a 1.75C? Its Glizzy is coming. Nothing was changed on your board.

**Flashing stopped partway**
- Nothing is broken. The chip's own loader can't be overwritten, so you can always flash again.
- Plug straight into the computer, swap the cable if you can, and run **Install**.

### 4.3 After flashing

**The screen stays dark** (`#dark-after-flash`)
1. Wait 5 s. The first start takes a moment.
2. Unplug the cable. A board held in reset by the computer wakes up when the cable comes out.
3. Still dark? Hold the button about 1 s. It may be switched off.
4. Still dark? Charge it for 10 minutes and try again.
5. Still dark? Run **Install** once more.

**I chose Update and it won't start**
- Update only works on a board that already has Glizzy. Run **Install** instead.

**Update erased my looks**
- Update keeps them. Install erases them. If this release said **Install only**, it had to start fresh. Sorry about that.

### 4.4 Using it

**It won't turn on**
- Hold the button for about 1 s. A quick bump doesn't wake it, on purpose, so it won't switch on in a bag.
- Nothing? Charge it with USB-C for 10 minutes.

**It switched itself off**
- The battery ran out. When it gets low it shows a countdown, saves your looks and switches off. Charge it, then hold the button 1 s.

**It went dark but it's still on**
- It's face down, so it's resting. Pick it up or tap it and it says hello again.

**Touch does nothing**
- Peel off the screen's protective film, if it's still on.
- The controls need **three quick taps**. One tap does nothing on purpose, so swipes never pop them open.

**My finger smears the picture; I want to slide it**
- Turn **Smudge** off: tap three times, then the Smudge pill at the bottom. Off, a drag slides the picture.

**The screen goes almost empty for a second**
- Normal between some looks, especially when leaving Cathedral or Acid Bloom. It fills back in within a couple of seconds.

**Shaking doesn't do anything**
- It wants a real shake: five quick back-and-forth swings. That way dancing and jumping don't set it off.

**The button feels stuck, or does nothing**
- The flap on the lid presses the button for you. Unscrew the ring a little and screw it back on. If the lid sits crooked, take it out and drop it back in with the pin in the bigger hole.

### 4.5 Phone page

**I can't find the glizzy network**
1. Turn it on first: tap three times, **Settings → Web UI**. Wait until it shows the network name.
2. It's off every time Glizzy starts, to save battery. Turn it on again after a restart.
3. Two phones max. Disconnect another phone.

**My phone says "no internet" and wants to leave**
- That's expected: Glizzy's network isn't on the internet. Choose **stay connected** or **use without internet**, then open **http://192.168.4.1**.

**The page won't open**
- Type the whole address, with `http://`: **http://192.168.4.1**. Turn off a VPN if you use one.

**My photo won't load**
- Use a JPEG. PNG isn't supported, and some "progressive" JPEGs aren't either. A screenshot saved as JPEG works.
- **Add by link** needs the internet, and Glizzy's network doesn't have it. Upload from your phone instead.

**Snap doesn't do anything**
- Snap needs the phone page switched on. Turn on **Web UI** first. Your snaps show up on the phone page.

### 4.6 Still stuck

- Title: **Still stuck?**
- Body: Write to me and I'll help. Tell me your computer and browser, which board you have, and what the flasher said (a screenshot is perfect).
- Button: `[Get in touch]` → TODO link (§8)

---

## 5. Terms and credits

Shown as a compact block at the foot of `/glizzy`, `/glizzy/build` and `/glizzy/flash`, with the full text at `/glizzy#terms` (or a `/glizzy/terms` page, designer's call).

### 5.1 Terms

- Title: **The fine print**
- **Free for personal use.** Build one, wear it, make one for a friend. (TODO: confirm gifts are fine, §8)
- **No resale.** Don't sell the firmware, boards with it on, or the case files, printed or not.
- **No warranty.** It's a hobby project, provided as is. Flashing is at your own risk, though the chip's loader can't be overwritten.
- **LiPo care.** Use a cell with protection, don't puncture or squash it, and don't leave it charging unattended.
- **Not affiliated** with Waveshare or Espressif. Product names belong to their owners.

### 5.2 Credits

- Title: **Credits**
- **Kaleido.** Glizzy's pendant firmware grew out of the Kaleido app from esp-mosaico, used under the Apache License 2.0. It has been changed for the Waveshare round boards. [License](TODO link to hosted Apache-2.0 text + NOTICE)
- **Slackey** typeface by Sideshow, under the Apache License 2.0. [License](TODO link)
- **esptool-js** by Espressif runs this flasher, under the Apache License 2.0. [License](TODO link)
- **Inspired by** the work of [@trashgirl_art](https://www.instagram.com/trashgirl_art/) and [@strangedreamupstream](https://www.instagram.com/strangedreamupstream/).
- TODO: other open-source parts in the firmware (§8).

**NOTICE line** (ship with the firmware download and on the licenses page):
> Glizzy firmware for the 1.28 pendant includes software from the Kaleido app of esp-mosaico, licensed under the Apache License, Version 2.0, and modified for the Waveshare ESP32-S3 round boards. It uses the Slackey typeface, licensed under the Apache License, Version 2.0. You may obtain a copy of the License at http://www.apache.org/licenses/LICENSE-2.0.

---

## 6. Page titles and meta descriptions

Format follows `client/src/lib/page-meta.ts` (title without the site name; `fullTitle()` adds it).

| Path | Title | Description |
|---|---|---|
| `/glizzy` | Glizzy: a kaleidoscope you wear to shows | A round touch screen on a cord, full of liquid colour folding into mandalas. Play it with a fingertip, build one yourself and flash it from your browser. |
| `/glizzy/build` | Build a Glizzy | Parts list, case print files and assembly for the 1.28 pendant: one Waveshare board, a small battery, four printed parts and no screws. |
| `/glizzy/flash` | Flash Glizzy from your browser | Put Glizzy on a Waveshare 1.28 touch board with a USB cable and Chrome or Edge. Install fresh, or update and keep your saved looks. |
| `/glizzy/help` | Glizzy help | Short fixes for flashing and wearing Glizzy: cables, the Windows driver, the port list, a dark screen, the button, battery and the phone page. |

Share card line (OG image text, if the designer wants one): **Glizzy** · a kaleidoscope you wear to shows.

---

## 7. FPO slot list (one place for the shoot)

| Slot | Page | Shows |
|---|---|---|
| hero-clip | /glizzy hero | Pendant on its cord in a crowd, a finger smudge and heal, 8–12 s loop |
| product-still | /glizzy what it is | Face-on on true black, warm look |
| show-still | /glizzy at a show | Handing it to someone in a crowd |
| gestures ×8 | /glizzy play | 3 s top-down loops, one per gesture |
| controls-still | /glizzy play | Five pills showing |
| phone-pair | /glizzy phone | Phone preview + pendant, same look |
| explainer ×4–5 | /glizzy how it works | Raw canvas, wedge to disc, palette sweep, lines behind, smudge |
| size-cards ×2 | /glizzy sizes | Pendant three-quarter; medallion simulator frame |
| flat-lay | /build parts | Board, battery, four parts |
| printed-parts | /build print | Four parts off the plate |
| assembly ×6 | /build assemble | One per step |
| plugged-in | /flash F-03 | Board on a desk, cable to a laptop |
| picker ×2 | /flash F-04 | Chrome port picker, Mac and Windows |
| first-boot | /flash F-09 | 5 s: black, intro, first look |

---

## 8. Open questions for the owner

1. **Battery:** confirm 500 mAh, 103020, MX1.25, and the polarity on the board's BAT socket. Which seller to link? Runtime on a full charge?
2. **Contact link:** which address or form?
3. **Print:** PETG only, or is PLA fine? Print time for the 3MF? Keep the skull inlay on the lid, or ship a plain lid?
4. **Cord and screws:** which cord do you use? Confirm no screws or magnets.
5. **Terms:** is giving one away as a gift fine, or strictly for yourself?
6. **Credits:** who's the copyright holder for esp-mosaico's Kaleido? And the full list of other open-source parts in the binary (ESP-IDF, Arduino-ESP32, LovyanGFX, the JPEG decoder, esp32-camera's encoder) for a licenses page. Arduino-ESP32 is LGPL, which may add obligations.
7. **Port names:** screenshots of Chrome's picker on Mac and Windows to confirm what the 1.28 shows as.
8. **Timing:** real Install and Update times, and the image size, for the progress copy.
9. **Charging:** does anything on screen show it's charging?
10. **Password on the page:** OK to publish the default phone-page password (`glizzy-glow`)? Anyone who reads the site can join a pendant whose Web UI is on.
11. **Two copy conflicts outside this deck:** the device's intro says "Hold button: new source", but holding it 2 s switches the pendant off. The build log says "pinch to zoom" on the pendant, which its one-finger screen can't do.
