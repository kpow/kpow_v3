# Glizzy section: copy deck

Status: **copy deck, nothing built.** Content specialist, 2026-12-14. Cut pass the same day (owner: "straight up corny", "way too hyper specific"): every page says less; the comps match this file.
Brief: `~/projects/glizzy/docs/design/SITE_AND_FLASHER.md`. Quality bar: the tinyfun, tinyradar and vizBot sections.
This file owns words, facts and page structure. Layout, type and motion are the designer's call. FPO captions say what each shot must show; the art director owns the shot list.

---

## 0. Read first

### 0.1 Voice

- **Say less.** One short line beats a headline + kicker + paragraph. Cut any sentence the visuals already show.
- **Not obvious.** Don't narrate what it is or what it looks like (no "liquid colour", "mandalas", "never sits still"). No taglines, no imperative triplets, no cute personification, no marketing adjectives.
- **Not hyper-specific on the overview.** No counts, percentages, thresholds or timings there. Specifics belong where someone is doing a task (flash, build, help), and only the ones they need to act.
- **Tasks stay exact.** Flasher, build and help steps keep every cable, port name, button, click and fix, in fewer words. Errors: cause and fix, calm, no "Oops".
- Plain, warm, short sentences. Sentence case everywhere. Max 2 sentences per paragraph, 5 bullets per list.
- **Glizzy** with a capital G in prose. The device's own wordmark is lowercase `glizzy`; keep that only in screenshots and the Wi-Fi name.
- Glizzy is **it**. The person reading is **you**. The owner is **I** (first person, like the build log).
- Makers are fine with "ESP32-S3", "USB-C" and "flash". Explain anything past that the first time it appears.

### 0.2 Never on these pages

- The old name. Only "Glizzy".
- "Audio-reactive", "listens", "moves to the music" or "beat" anywhere near the **pendant** (it has no mic). Those words belong only to the medallion card. **Never point out that the pendant doesn't listen** (owner, 2026-12-14): just don't claim it.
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

Overview rule: no counts, percentages, thresholds or timings on this page. Specifics live on build, flash and help.

### 1.1 Hero

- H1: **Glizzy**
- Headline: **Something to stare into.** *(owner-approved)*
- Lead: A round screen you wear. You build it: hardware, firmware and case, all here. *(owner-approved)*
- Buttons: **Build one** (→ `/glizzy/build`) · **Flash a board** (→ `/glizzy/flash`)
- Status pills: `1.28 pendant · available now` · `1.75 medallion · coming soon`
- Hero caption: From the pendant's own code. (After the shoot: "Real screen. Not a render.")

**FPO: hero clip (loop, 8–12 s, sound off).** The pendant on its cord against a dark crowd, close enough to fill the frame. A finger drags across the glass and the colour smears and heals. True black around the disc. No faces in focus.

### 1.2 What it is

- Eyebrow: `what it is`
- Title: **Board, battery, case**
- Lead: A Waveshare touch board and a small battery in a printed screw-back case, on a cord. Hours on a charge. (Battery life TODO, §8)

**FPO: product still.** The pendant face-on, centred, on true black. Screen showing a warm look (Ember or Rose Window). Even light on the case edge so the rounded front reads.

### 1.3 At a show

- Eyebrow: `at a show`
- Title: **Pass it around**
- Bullets:
  - **One finger plays it.** The controls stay hidden until you want them.
  - **Low battery?** It saves your looks, then switches off.

**FPO: show still.** Two people in a crowd, one holding the pendant out to the other. Stage light behind, the screen the brightest thing in frame.

### 1.4 How you play it (pendant)

- Eyebrow: `how you play it`
- Title: **One finger, one button**
- Lead: The button is under the flap on the back.

| Do this | It does |
|---|---|
| **Press the button** | A new look. |
| **Drag in the middle** | Paint. It heals back. |
| **Flick and let go** | The view keeps drifting. |
| **Drag round the edge** | Turns the lines. |
| **Tap three times** | Controls. Tap off them to hide. |
| **Shake it hard** | New colours or a new pattern. |
| **Lay it face down** | Rests until you pick it up. |
| **Hold the button** | Off. Hold again to wake it. |

Gesture explainer note for the designer: one card per gesture, the drawing does the explaining. Keep it to these eight.

**FPO: gesture loops (one per row, 3 s each, top-down on the glass).** Finger and screen only, no case edge cropping. Press: shot from the back, thumb on the flap. Paint: one stroke across the middle. Throw: flick off the edge. Turn: a half circle at the rim. Shake: a blurred wrist. Face down: set on a table, screen glow disappears.

#### The controls (after three taps)

- Title: **The controls**

| Pill | What's in it |
|---|---|
| **Source** | The pattern under the mirrors, or a photo from your phone. |
| **Look** | Finished looks to jump to. |
| **Smudge** | Paint on or off. Off, a drag slides the picture. |
| **Tune** | One setting at a time. Changes stay with that look. |
| **Settings** | Phone page, Snap and battery. |

**FPO: controls still.** The screen with the five pills showing, art visible between them. Shot straight on.

#### Your phone

- Title: **Your phone as a remote**
- Body: **Settings → Web UI** starts Glizzy's own Wi-Fi. No app, no account.
- Steps:
  1. Join **glizzy-XXXX** on your phone.
  2. Open **http://192.168.4.1**.
- Note: Wi-Fi switches off on every restart, to save battery.
- Network card rows: `Network` glizzy-XXXX · `Password` glizzy-glow [Copy] · `Open` 192.168.4.1
- Shared-password box (approved 2026-12-14):
  - Title: **Same password on every Glizzy**
  - **glizzy-glow**, on purpose. Spot another one? Ask its owner to turn on Web UI, then join in.
  - Nothing personal on it, and nothing to break.
- Cards:
  - **Your photos** under the mirrors.
  - **A live preview** of the screen.
  - **Snap** saves the screen as a photo.

**FPO: phone + pendant.** A phone in one hand showing the round preview, the pendant in the other showing the same look. Phone screen readable, status bar cropped.

### 1.5 How it works

- Eyebrow: `how it works`
- Title: **Paint, fold, colour, glow**
- Lead: Nothing is pre-recorded. The chip behind the screen makes every frame.

| Beat | Line | Explainer / FPO |
|---|---|---|
| **It paints.** | A moving pattern on a square canvas, or your own photo. | The square canvas alone, moving, before any mirrors. 4 s loop of Lava Cells. |
| **It folds.** | A slice of the canvas is mirrored round the centre. Move the slice and everything changes. | A wedge cut from the canvas, then copied round the disc; a scrubber slides the wedge. |
| **It colours.** | Brightness maps to a palette, which slowly shifts to the next. | One frozen frame swept through Blackbody, Glacier and Oil Slick, then a 6 s morph. |
| **It glows.** | Fine geometric lines fill the dark gaps behind the picture. | Flower plate alone, then the full look with the lines peeking through. |

Each beat has a **Show me →** button that drives the try-it kaleidoscope.

- Try-it header chip: Try it here
- Picture panel line: Drag the painting under the slice.
- Captions under the toy: A web sketch. The real looks are richer. · Same tabs as the phone page.

**Smudge card**
- Eyebrow: `5 · your finger`
- Title: **Smudge**
- Body: Drag to push the colour around. It heals back on its own.
- Frame captions: before · mid-stroke · healing

### 1.6 Two sizes

- Eyebrow: `two sizes`
- Title: **Pendant or medallion**

**Card A: 1.28 pendant · available now**
- Board: Waveshare ESP32-S3-Touch-LCD-1.28
- Line: The small one, on a cord.
- Tags: `touch` · `one button` · `battery` · `phone remote`
- Buttons: **Build it** · **Flash it**
- **FPO:** the pendant on its cord, three-quarter view.

**Card B: 1.75 medallion · coming soon** (the only place audio words appear)
- Board: Waveshare ESP32-S3-Touch-AMOLED-1.75C
- Line: The big one: an AMOLED screen and a mic.
- Bullets:
  - **Moves with the music.**
  - **Plays itself**, building and breaking like a song.
  - **Show-safe.** No strobing.
- Caption: Simulator frame. More once it runs.
- Button: none. A muted chip: **Soon**
- **FPO:** a render or simulator frame of a medallion look, captioned "simulator frame".

### 1.7 Get one

- Eyebrow: `get one`
- Title: **Build your own**
- Lead: It isn't sold. Free for your own use.

| Step | Link |
|---|---|
| 1 · Get the parts | **Parts list** → `/glizzy/build#parts` |
| 2 · Print the case | **Print files** → `/glizzy/build#print` |
| 3 · Flash the board | **Open the flasher** → `/glizzy/flash` |
| 4 · Close it up | **Assembly** → `/glizzy/build#assemble` |

- Footnote: Flash before you close it up.
- Footer links: **Help** (→ `/glizzy/help`) · **Build log** (→ `/builds/glizzy`)

---

## 2. `/glizzy/build`: build one

### 2.1 Header

- Eyebrow: `build one · 1.28 pendant`
- Title: **Build a Glizzy**
- Lead: One board, one battery, four printed parts.
- Chips: `~2 h print` · `~10 min assembly` · `~5 min to flash` · `no soldering`

### 2.2 Parts (`#parts`)

- Title: **What to buy**

| Part | Qty | What to look for | Buy | Notes |
|---|---|---|---|---|
| Waveshare ESP32-S3-Touch-LCD-1.28 | 1 | The **Touch** version. 240 × 240 round screen, ESP32-S3 with 2 MB PSRAM | TODO link | The plain "ESP32-S3-LCD-1.28" has no touch and won't work. |
| LiPo battery | 1 | 3.7 V, **500 mAh**, size 103020 (30 × 20 × 10 mm), **MX1.25** 2-pin plug | TODO link | TODO: confirm capacity, plug and polarity (§8). Check the red wire goes to + before you plug it in. |
| Printed case | 1 set | Case, carrier, ring and lid. Files below. | print it | I use PETG. |
| Cord | 1 | Up to 4 mm thick | TODO link | TODO: what I use (§8). |
| USB-C cable | 1 | A **data** cable, not a charge-only one | you probably have one | |
| Screws | 0 | None needed | — | TODO: confirm (§8). The back screws on. |

- Note under the table: No screws needed. I'm not paid for these links.

**FPO: flat lay.** The bare board, the battery and the four printed parts laid out on a dark mat, labelled with small text.

### 2.3 Print files (`#print`)

- Title: **Print the case**
- Lead: One 3MF for Bambu Studio or OrcaSlicer, or four STLs for anything else.

| File | What it is |
|---|---|
| `glizzy128-pendant-v6.3mf` | All four parts on the plate, with my settings. **Download** |
| `glizzy128-case-v6.stl` | Front shell |
| `glizzy128-carrier-v6.stl` | Holds the board |
| `glizzy128-ring-v6.stl` | Threaded back ring |
| `glizzy128-lid-v6.stl` | Back lid with the button flap |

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

- Callout: **Ring binds?** Reprint it; don't force it. The lid's skull inlay is a second colour: skip it on a single-colour printer. (TODO: keep or drop, §8)

**FPO: printed parts.** The four parts fresh off the plate, arranged in assembly order, back sides up.

### 2.4 Before you close it

- Callout title: **Flash it first**
- Body: Before it goes in the case, while every button is in reach.
- Button: **Open the flasher** (→ `/glizzy/flash`, opens in a new tab)

### 2.5 Assembly (`#assemble`)

- Title: **Put it together**
- Lead: You'll need a small flat screwdriver.

1. **Board in, glass first.** From the back, screen facing out. The flat tab goes in the pocket by the USB-C slot.
   *FPO: the board sliding into the case, USB-C lined up with the slot.*
2. **Plug in the battery.** Into the **BAT** socket. Red wire to +.
   *FPO: close-up of the plug going in, polarity mark visible.*
3. **Carrier in.** Legs toward the board, key tab over the USB side. Battery wires through the slot in its floor.
   *FPO: carrier going in, wires through the slot.*
4. **Battery into the lid.** Sit the battery in the lid's fence. Lower the lid in, pin first: it goes in the bigger hole, by the button.
   *FPO: lid lowered in, pin lined up with its hole.*
5. **Screw on the ring.** Turn until the flange meets the case. The notches take a screwdriver tip.
   *FPO: thumb turning the ring.*
6. **Check the button.** Press the U-shaped flap on the back. The look should change.
   *FPO: back view, finger on the flap, screen changing in a mirror or second camera.*

- Done line: **That's a Glizzy.** Tap three times for the controls, or see [how you play it](/glizzy#play).

### 2.6 Charging

- Title: **Charging**
- Body: Any USB-C charger, into the slot on the bottom. It keeps running while it charges.
- Body: Battery level is in **Settings**. TODO: does anything show that it's charging? (§8)

---

## 3. `/glizzy/flash`: the flasher

### 3.0 How this section is organised

Every screen has an ID (F-xx). Error states are E-xx. Buttons are in `[brackets]`. "Board" in user-facing copy means the circuit board; "Glizzy" means the firmware once it's on.

### 3.1 Page header (always visible)

- Eyebrow: `put Glizzy on a board`
- Title: **Flash Glizzy from your browser**
- Lead: Plug the board in and press Connect. Windows may need a small driver.
- Release line: `Glizzy 1.0.0 · for the 1.28 pendant · released Dec TODO · 1.x MB` · link **What's new**

### 3.2 F-01 · Board picker

- Title: **Which board?**

| Card | State | Copy |
|---|---|---|
| **1.28 pendant** | live, selected | Waveshare ESP32-S3-Touch-LCD-1.28 |
| **1.75 medallion** | disabled | Waveshare ESP32-S3-Touch-AMOLED-1.75C. Chip: **Soon**. Line: Not out yet. |

### 3.3 F-02 · Browser not supported

Shown instead of the Connect button. Never a dead button.

**Variant A: on a phone or tablet**
- Title: **Open this on a computer**
- Body: Flashing needs a USB cable and a computer.
- Body: Open the link in Chrome or Edge on a Mac, PC, Linux or Chromebook.
- Button: `[Copy link]` → toast: **Link copied**

**Variant B: on a computer, wrong browser (Safari, Firefox, others)**
- Title: **This needs Chrome or Edge**
- Body: Safari and Firefox can't reach USB devices. Use Chrome, Edge or Opera.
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
- Body: Choose this one in your browser's list, then press **Connect**.

| Your computer | Look for |
|---|---|
| Mac | **USB Single Serial** or a name with **usbmodem** in it (TODO: confirm from a screenshot, §8) |
| Windows | **USB-Enhanced-SERIAL CH343 (COM…)** (TODO: confirm, §8) |
| Linux / Chromebook | **USB Single Serial** or **ttyACM** (TODO: confirm, §8) |

- Not there? Line: **Empty list?** Unplug the board, plug it back in, press Connect again. Still empty? [Fix an empty list](/glizzy/help#empty-list)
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
- Line: A fresh start.
- Sub: Erases saved looks and settings.
- Time chip: `about 2 min` (TODO: measure, §8)

**Update** · *already has Glizzy*
- Line: Keeps your saved looks. (Disabled on a board with no Glizzy: "No Glizzy on this board yet.")
- Time chip: `about 1 min` (TODO: measure)

- Button: `[Install]` / `[Update]` (label follows the choice)
- Small print: First time on this board? Choose Install.

**F-07b · This release needs Install** (manifest marks it `install_only`)
- Update card disabled, with chip: **Install only**
- Line: This version changes how the board's storage is laid out, so it can't keep your saved looks. Install it fresh.

**F-07c · Install confirm** (modal, only when Install is chosen)
- Title: **Erase this board?**
- Body: This erases saved looks and settings. It can't be undone.
- Buttons: `[Erase and install]` · `[Back]`

### 3.9 F-08 · Progress

One bar, with a label that changes per stage. Percent on the right.

| Stage | Label | Sub |
|---|---|---|
| Fetching | **Getting Glizzy 1.0.0…** | Downloading the file from kpow.xyz. |
| Erasing (Install only) | **Erasing the board…** | This part looks stuck. It isn't. About 30 s. (TODO: measure) |
| Writing | **Writing Glizzy… 42 %** | |
| Checking | **Checking the write…** | |
| Restarting | **Restarting the board…** | |

- Warning line under the bar, the whole time: **Don't unplug it or close this tab.**
- No cancel button once writing starts. (If the designer wants one: `[Stop]`, with a confirm "Stop now? The board won't start until you flash it again.")

### 3.10 F-09 · Success

- Stepper label: **Done**
- Title: **Glizzy is on.**
- Body: It restarts by itself.
- Body: Still dark after 5 s? Unplug the cable. It starts on its battery, or when you plug it back in.
- **FPO: first boot clip (5 s).** Straight on: black, then the glizzy wordmark and intro, then the first look blooming in.
- Next steps:
  1. Tap three times for the controls.
  2. [Close up the case](/glizzy/build#assemble) if it's a bare board.
  3. [How you play it](/glizzy#play)
- Buttons: `[Flash another board]` · `[Done]`
- Update variant title: **Updated to 1.0.0.** Body: Your saved looks are still there.

### 3.11 Wrong board

**E-01 · A 1.75C** (S3 with 8 MB PSRAM)
- Title: **That's a 1.75C**
- Body: Glizzy for the 1.75 medallion isn't out yet. Nothing was changed on your board.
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
- Body: Start it in flashing mode by hand:
  1. Unplug the cable.
  2. Hold **BOOT**: the button on the back of a bare board, or the flap on the lid.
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
- Lead: Most problems are the cable.
- Jump chips: `Flashing` · `After flashing` · `Using it` · `Phone page` · `Still stuck`

### 4.2 Flashing

**The list of devices is empty** (`#empty-list`)
1. Try another USB-C cable. Charge-only cables are the usual cause.
2. Plug straight into the computer, not a hub or a monitor.
3. Windows: install the CH343 driver (below), then restart Chrome.
4. Unplug, wait 3 s, plug back in, press Connect again.

**Windows: no COM port, or "Unknown device"** (`#windows-driver`)
1. Get the CH343 driver from WCH, the chip's maker: [CH343 driver](TODO official WCH link).
2. Run it, then unplug and replug the board.
3. Close every Chrome or Edge window, then reopen the flasher.
- Note: Macs and Linux don't need it.

**Linux: "Permission denied" or the board won't open**
1. Add yourself to the `dialout` group: `sudo usermod -aG dialout $USER`.
2. Log out and back in.

**"Something else is using the board"**
- Close any serial monitor, Arduino IDE, PlatformIO, Thonny or other flasher tab, then press Connect.

**"The board isn't answering"** (`#no-answer`)
- Start it in flashing mode by hand:
  1. Unplug the cable.
  2. Hold **BOOT**: the button on the back of a bare board, or the U-shaped flap on the lid.
  3. Plug in, then let go. Press Connect.
- Tip: Easier on a bare board: flash first, close it up after.

**It says the board is wrong**
- Glizzy needs the **Waveshare ESP32-S3-Touch-LCD-1.28**. The non-touch 1.28, other round boards and other ESP32s won't work.
- Got a 1.75C? Its Glizzy is coming. Nothing was changed on your board.

**Flashing stopped partway**
- Nothing is broken. The chip's loader can't be overwritten, so you can always flash again.
- Plug straight into the computer, swap the cable if you can, and run **Install**.

### 4.3 After flashing

**The screen stays dark** (`#dark-after-flash`)
1. Wait 5 s.
2. Unplug the cable. The computer can hold it in reset.
3. Still dark? Hold the button about 1 s. It may be off.
4. Still dark? Charge it for 10 minutes and try again.
5. Still dark? Run **Install** once more.

**I chose Update and it won't start**
- Update only works on a board that already has Glizzy. Run **Install** instead.

**Update erased my looks**
- Update keeps them; Install erases them. A release marked **Install only** has to start fresh.

### 4.4 Using it

**It won't turn on**
- Hold the button about 1 s. A quick press won't wake it.
- Nothing? Charge it with USB-C for 10 minutes.

**It switched itself off**
- The battery ran out; your looks were saved. Charge it, then hold the button 1 s.

**It went dark but it's still on**
- It was face down. Pick it up or tap it.

**Touch does nothing**
- Peel off the screen's protective film, if it's still on.
- The controls need **three quick taps**. One tap does nothing, on purpose.

**My finger smears the picture; I want to slide it**
- Turn **Smudge** off: tap three times, then the Smudge pill. Off, a drag slides the picture.

**The screen goes almost empty for a second**
- Normal between some looks. It fills back in.

**Shaking doesn't do anything**
- It needs a hard shake: five quick back-and-forth swings.

**The button feels stuck, or does nothing**
- The flap on the lid presses the button. Loosen the ring and screw it back on. Lid crooked? Reseat it with the pin in the bigger hole.

### 4.5 Phone page

**I can't find the glizzy network**
1. Turn it on: tap three times, then **Settings → Web UI**. Wait for the network name.
2. It switches off on every restart. Turn it on again.
3. Two phones max. Disconnect one.
- The password is **glizzy-glow**, on every Glizzy.

**My phone says "no internet" and wants to leave**
- Expected: Glizzy's network has no internet. Choose **stay connected** or **use without internet**, then open **http://192.168.4.1**.

**The page won't open**
- Type the whole address, with `http://`: **http://192.168.4.1**. Turn off a VPN if you use one.

**My photo won't load**
- Use a JPEG. PNG and some "progressive" JPEGs won't load. A screenshot saved as JPEG works.
- **Add by link** needs the internet, which Glizzy's network doesn't have. Upload from your phone instead.

**Snap doesn't do anything**
- Snap needs the phone page. Turn on **Web UI** first; snaps show up there.

### 4.6 Still stuck

- Title: **Still stuck?**
- Body: Write to me with your computer, browser, board and what the flasher said. A screenshot helps.
- Button: `[Get in touch]` → TODO link (§8)

---

## 5. Terms and credits

Shown as a compact block at the foot of `/glizzy`, `/glizzy/build` and `/glizzy/flash`, with the full text at `/glizzy#terms` (or a `/glizzy/terms` page, designer's call).

### 5.1 Terms

- Title: **The fine print**
- **Free for personal use.** Build one, wear it, make one for a friend. (TODO: confirm gifts are fine, §8)
- **No resale.** Don't sell the firmware, boards with it on, or the case files, printed or not.
- **No warranty.** A hobby project, provided as is. Flashing is at your own risk.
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
| `/glizzy` | Glizzy: something to stare into | A round screen you wear. Build one yourself and flash it from your browser. |
| `/glizzy/build` | Build a Glizzy | Parts, print files and assembly for the 1.28 pendant. |
| `/glizzy/flash` | Flash Glizzy from your browser | Put Glizzy on a Waveshare 1.28 touch board with a USB cable and Chrome or Edge. |
| `/glizzy/help` | Glizzy help | Fixes for flashing and wearing Glizzy. |

Share card line (OG image text, if the designer wants one): **Glizzy** · something to stare into.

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
