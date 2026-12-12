# /vizmac fleet page: copy deck

Status: **copy deck, nothing built.** Content specialist, 2026-12-12.
Quality bar: the tinyfun pages (Dec 10–11). Design is the designer's call; this file owns words, facts and media picks.

**Read first (3 things that change the build):**

1. **The page undersells the fleet by two devices.** Today `/vizmac` shows the app and one controller with **four** modes. There are now **five** modes, **two** desk controllers (one with 4 mode keys) and the **vizMac mini**. [APP: `enum Mode { M_KEYS, M_MEDIA, M_CLOCK, M_WLED, M_MAC }`] [BL 10-18] [BL 12-12]
2. **The mini photos aren't on the site yet.** `client/public/buildlog/vizmac/media/` is a gitignored sync and has no `mini-*` files locally. The build log commit `54100e5` is local, not pushed. → Copy the stills you use into `client/public/images/vizmac/media/` (committed, like today's page). Videos too, or the page breaks until the build log is pushed. [kpow_v3 `.gitignore` l.24] [kpow-buildlog `git status`: ahead 1]
3. **Two photos leak personal info. Don't use them.** `hero.jpg` shows the Mac's name with the owner's first name on the controller screen. `mac-mode.jpg` shows a named speaker as the output. Use `mini-mac.jpg` ("MacBook Pro Speakers") for Mac mode.

---

## Source legend

| Code | Path |
|---|---|
| README | `~/projects/vizMac/README.md` |
| GS | `~/projects/vizMac/docs/getting-started.md` |
| MINI §n / Dn | `~/projects/vizMac/docs/mini-plan.md`, section n / Decision n |
| V2 | `~/projects/vizMac/docs/controller-v2-plan.md` |
| CFG | `~/projects/vizMac/firmware/controller/src/config.h` |
| UIGFX | `~/projects/vizMac/firmware/controller/src/ui_gfx.h` |
| APP | `~/projects/vizMac/firmware/controller/src/app.cpp` |
| SVC | `~/projects/vizMac/vizmac/service.py` |
| BUNDLE | `~/projects/vizMac/vizmac/firmware/{controller,mini}.json` |
| BUILD | `kpow-buildlog/builds/vizmac/build.md` |
| BL mm-dd | `kpow-buildlog/builds/vizmac/log/2026-mm-dd*.md` (suffix named when there are two) |
| TF2 | `kpow_v3/client/src/content/tinyfun2.ts` + `docs/comps/tinyfun-section/CONTENT-PROPOSAL.md` §4.1 |

---

## 1. Goal, audience, voice

**Goal:** in 10 seconds a visitor sees that vizMac is **a family of devices around one Mac app**, and can find the device they care about.

**Audience:** people browsing kpow.xyz projects. Makers, friends, people who saw a clip. Curious, not owners. (Owners go to `/vizmac/guide` and `/vizmac/controller`.)

**Voice:** short lines, concrete numbers, sentence case. Technical words are fine when they're the real name (ESP32-S3, WLED). No walls: max 2 sentences per paragraph, 5 bullets per list. Slackey for H1, section titles and device names.

**Never on the page:** Wi-Fi names, passwords, pairing codes, IPs, MAC addresses, hostnames, ports, GitHub links.

---

## 2. Page order and anchors

Keep the URL. Add anchors, break nothing.

| # | Section | Anchor |
|---|---|---|
| 1 | Hero (video) | — |
| 2 | The fleet: 4 device cards + WLED note | `#fleet` |
| 3 | The Mac app | `#app` |
| 4 | The keyboard | `#keyboard` |
| 5 | The desk controller (both units) | `#controller` |
| 6 | The vizMac mini + the repurposing story | `#mini` |
| 7 | Five modes, two ways to drive them | `#modes` |
| 8 | How it fits together (diagram) | `#together` |
| 9 | Go deeper: guide, controller, build log, tinyfun 2.0 | — |

Old content dropped from `/vizmac`: the 6 "small stuff" cards and the "renamed" band. Two highlights move into device sections (sleep with the Mac, Wi-Fi from a phone). The rename is old news (Sep 27).

---

## 3. Copy

### 3.0 Meta + share card

- Title: `vizMac: one Mac app, a fleet of desk gadgets`
- Description: `A Mac menu bar app that lights a keyboard key by key, plus two desk controllers and a repurposed handheld that run it: effects, Now Playing, a focus clock, WLED lights and the Mac's volume.`
- OG card: drawn, like the tinyfun cards (commit `87276a8`): the controller and the mini side by side, `vizMac` in Slackey. Replaces `client/public/og/vizmac.jpg`.

### 3.1 Hero

- Eyebrow: `macOS app · 2 desk controllers · 1 handheld · per-key RGB`
- H1: **One Mac. A whole desk of knobs.**
  - Alt H1 (keeps the old line): **One knob for the whole desk. Now there's a fleet.**
- Lead: "vizMac is a menu bar app that lights a keyboard one key at a time. Three little devices on the desk run it: two knob controllers and a handheld that used to be a game console."
- Buttons: `Meet the fleet` (→ `#fleet`) · `Read the guide` (→ `/vizmac/guide`) · link `How it got built →` (→ `/builds/vizmac`)
- Stat strip (mono, small): `25 effects · 23 palettes + Live · 5 modes · 3 controllers`
  - 25 effects [README Effects table: 3 + 2 + 3 + 17] · 23 palettes + Live [README] · 5 modes [APP `MODE_COUNT`] · 3 controllers = 2 desk + 1 mini [BL 10-18] [BL 12-12]
- Caption under the video: `both controllers on one keyboard, then the WLED lights`

### 3.2 The fleet (`#fleet`)

- Title: **The fleet**
- Lead: "One app does the work. Everything else is a remote with a screen."

One card per device. Each card: photo, name (Slackey), one line, 3 chips, `More ↓` to its section.

| Card | One line | Chips | Sources |
|---|---|---|---|
| **vizMac** (the app) | "Lives in the menu bar. Draws every key, 30 times a second." | `menu bar` · `web UI` · `25 effects` | [README "Mac app"] [SVC l.78 `fps: 30`] [README Effects] |
| **The keyboard** | "A ROCCAT Vulcan Pro TKL, taken over key by key." | `per-key RGB` · `USB` · `own lighting restored` | [README l.3–5, "When vizMac quits"] |
| **The desk controller** | "A knob, a screen and 128 LEDs next to the keyboard." | `2.4" screen` · `16×8 LEDs` · `5 modes` | [BUILD "The desk controller"] [CFG `SCREEN_W 240 / SCREEN_H 320`] |
| **vizMac mini** | "A tinyfun 2.0 games console, turned into a controller overnight." | `240×240` · `d-pad + OK` · `it beeps` | [GS "vizMac mini"] [BL 12-12] [BL 12-12-sound] |

Note under the cards (small, with a bulb icon):
"**And your WLED lights.** vizMac finds them on the network. The controllers switch them, dim them and pick their effects." [BL 09-27-wled] [BL 12-03]

### 3.3 The Mac app (`#app`)

- Eyebrow: `the brain · macOS`
- Title: **vizMac, the app**
- Body: "A skull in the menu bar. It drives the keyboard, listens to the Mac's audio and your typing, and serves a web UI for everything else." [README "Mac app"] [BUILD "The keyboard side"]
- Bullets (max 4):
  - **Effects in four groups:** Keys, Audio, Ambient and 17 Noodle effects. [README Effects]
  - **Reacts** to your keypresses and to whatever the Mac plays. [README Effects] [BL 09-24]
  - **The hub:** pairs the controllers, sends them the beat, ships their updates. [README "Wi-Fi access"] [BL 09-25-controller] [GS "Updates"]
  - **Starts at login.** Waits for the keyboard and reconnects after sleep. [README "Mac app"]
- Stat chips: `25 effects` [README] · `23 palettes + Live` [README] · `30 fps` [SVC l.78] · `1 web UI` [README]
- Media: `MENUBAR_SHOT` (already on the site, `/images/vizmac/screens/menubar.png`).

### 3.4 The keyboard (`#keyboard`)

- Eyebrow: `the canvas · ROCCAT Vulcan Pro TKL`
- Title: **Every key, its own light**
- Body: "vizMac talks to the Vulcan over USB in its direct mode and redraws every key. It saves the keyboard's own lighting first and puts it back when you quit." [BUILD "The keyboard side"] [README "When vizMac quits"]
- One hard-won fact (callout, mono label `trap`): "The keyboard only takes direct mode if the packet before it is in mode 0x09. vizMac forces it, then writes the original back on exit." [BL 09-24]
- Stat chips: `per-key RGB` · `USB HID` · `Noodle 2K effects, unchanged C++` [BUILD]
- Media: video `keyboard-vortex.mp4` (poster `keyboard-vortex.jpg`, already at `/images/vizmac/media/keyboard-vortex.jpg`).

### 3.5 The desk controller (`#controller`)

- Eyebrow: `the remote · ESP32-S3`
- Title: **The desk controller**
- Body: "A knob, a KO button, a 2.4" screen and a 16×8 LED panel, in a printed case. It finds the Mac on Wi-Fi and draws the effects itself, so the LEDs match the keyboard." [BUILD "The desk controller"] [BL 09-25-controller]
- Two units, two small cards side by side:
  - **The first:** "Knob and KO. Black shell, silver face, a skull badge." [BL 09-26-case]
  - **The second:** "Same insides, plus four mode keys down the side. Keys 3 and 4 together open Mac mode." [BL 10-18] [BL 10-28]
- Bullets:
  - **Buttons:** turn to move, push to go back, KO to choose, hold KO for the page's shortcut. [BL 09-27] [README "The controller"]
  - **Sleeps with the Mac** and wakes with it. [BL 09-27-wled]
  - **Wi-Fi from your phone:** scan the QR code on its screen. [BL 09-26-case]
  - **Updates** from the web UI, over Wi-Fi. [BL 09-26]
- Stat chips: `240×320` [CFG] · `128 LEDs` [BL 09-25] · `40 fps on the device` [CFG `RENDER_MS 25`] [BUILD] · `5 modes` [APP]
- Media: `controller-sine.jpg` (second unit, the hero shot of this section) + `desk-now-playing.jpg` (first unit beside the keyboard). Video: `key-switches-modes.mp4` (the mode keys).

### 3.6 vizMac mini (`#mini`)

- Eyebrow: `the newest · built Dec 12, 2026`
- Title: **vizMac mini**
- Body: "A tinyfun 2.0 games console, now a vizMac controller. Same five modes, on a 240×240 screen with a d-pad." [GS "vizMac mini"] [BL 12-12]

**The repurposing story** (a highlighted band, 4 steps; the designer can draw it as before → after):

1. **It started as a game console.** tinyfun 2.0: a cross, an OK button, a square screen and a speaker. [TF2]
2. **Same code as the desk controller.** One build flag switches it, so a fix lands on both. [BL 12-12] [MINI D1]
3. **A few swaps for a smaller box.** The d-pad replaces the knob. The LED panel becomes a live preview on screen. One glow LED shows the mode's colour. [BL 12-12] [MINI §4]
4. **Built overnight.** An agent team planned it, drew every screen and checked each step on the real board. [BL 12-12]

- "And it makes noise": "It borrowed tinyfun's sounds. Each mode card plays its own note on a pentatonic ladder, so you hear where you are." [BL 12-12-sound] [MINI D78]
- Small callout (`fix`): "The first morning the screen looked washed out. The fix was timing: send the panel's tune twice, about 400 ms apart, backlight last." [BL 12-12-sound] [MINI D77]
- Stat chips: `240×240` [CFG mini block] · `5 buttons` [MINI §2] · `5 modes` [BL 12-12] · `~0.5 s from press to effect` (was 1.3–1.75 s, now 0.48–0.72 s) [BL 12-12] · `its own updates` [GS "Updates"]
- Link: `More about tinyfun 2.0 →` (`/tinyfun/2`)
- Media: `mini-xorcery.jpg` (main) · `mini-modes.mp4` (video, poster `mini-modes.jpg`) · `mini-in-hand.mp4` (optional second clip).

Naming rule: on kpow.xyz the console is **tinyfun 2.0** (site CLAUDE.md, tinyfun section). Don't say "M1" or "tinyFun M1" in page copy. The vizMac repo says "tinyFun M1"; same device.

### 3.7 Five modes, two ways to drive them (`#modes`)

- Title: **Five modes**
- Lead: "Every controller has the same five. They keep running in the background and open where you left them." [BL 09-27] [BL 12-12]

| Mode (hue) | What it does | Sources |
|---|---|---|
| **Keys** `#FF9A3C` | Pick and tune the keyboard's effect. | [BUILD] [UIGFX `KEYS_HUE`] |
| **Now Playing** `#B18CFF` | Spotify or Music: art, skip, pause. The LEDs are an EQ. | [BL 09-27-now-playing] [UIGFX `MEDIA_HUE`] |
| **Clock** `#5EEAD4` | Analog face and a focus timer. When it ends, the keyboard flashes green. | [BL 09-27-now-playing] [UIGFX `CLOCK_HUE`] |
| **WLED** `#FFD166` | Your lights: on, off, brightness, effects in shelves, palettes. | [BL 12-03] [UIGFX `WLED_HUE`] |
| **Mac** `#5AA9FF` | The Mac's volume, play/pause and six F-row keys. | [BL 10-28] [UIGFX `MAC_HUE`] |

Driving them (two columns):

| | Desk controller | vizMac mini |
|---|---|---|
| Move | turn the knob | ▲ ▼ |
| Choose | KO | OK or ▶ |
| Shortcut | hold KO | hold OK |
| Back | push the knob | ◀ |
| To the modes | push a few times, or a mode key | hold ◀ 0.6 s |
| Sleep | hold the knob 2 s | hold ◀ 2 s |

Sources: [BL 09-27] [BL 10-18] [GS "Buttons"] [MINI §2]

- Media per mode (real device screenshots, see §4): mini `mini-clock.jpg`, `mini-now-playing.jpg`, `mini-wled.jpg`, `mini-mac.jpg`; controller `v2-mode-card.jpg` (Keys card), `wled-peek.jpg`, `wled-palettes.jpg`.
- Link: `Every button and screen →` (`/vizmac/controller`)

### 3.8 How it fits together (`#together`)

- Title: **How it fits together**
- Lead: "The Mac is the hub. The controllers never get pixels. They get the beat and draw the rest." [BL 09-25-controller]

Diagram (hub and spokes). Node labels and edge labels:

- **vizMac (Mac)** at the centre.
- → **Keyboard**: `USB · every key, 30×/s` [SVC l.78] [BUILD]
- ↔ **Desk controller ×2** and **vizMac mini**: `Wi-Fi · found by Bonjour · paired with a 6-character code` [README "Wi-Fi access"] and `the beat: clock, audio, keypresses` [BUILD]
- → **WLED lights**: `found on the network` [BL 09-27-wled]
- Controllers → **WLED lights** directly: `works while the Mac sleeps` [BL 09-27-wled]
- Mac → controllers: `firmware updates, one per board` [BL 12-12] [GS "Updates"]

Three short facts under the diagram:

1. **Render on the device.** Streaming pixels over Wi-Fi looked chunky. Now each controller runs the effects itself at 40 fps. [BL 09-25-controller]
2. **One firmware source, two boards.** The mini only installs firmware built for the mini. [BL 12-12] [MINI §5]
3. **Sleeps with the Mac.** Screens off or locked: the controller goes dark too. [BL 09-27-wled]

### 3.9 Go deeper

Three big cards (keep today's `BigCard` pattern) + one small link:

- **User guide** → `/vizmac/guide`: "The menu bar app, the web UI, and fixes for when something's off."
- **The controller** → `/vizmac/controller`: "Every button and mode, Wi-Fi setup from your phone, and updates."
- **Build log** → `/builds/vizmac`: "Day by day, with photos and video: the USB protocol, two controllers and the mini."
- Small link: `The mini started life as tinyfun 2.0 →` (`/tinyfun/2`)

---

## 4. Media map

**Rule:** copy every file below into `client/public/images/vizmac/media/` (stills resized to 1400 px or 960 px wide, like today). Source folder for all: `~/projects/kpow-music-makes-content/kpow-buildlog/builds/vizmac/media/`.

### Photos and video

| Section | File | Size | What it shows | Use |
|---|---|---|---|---|
| Hero | `mini-and-controller.mp4` + poster `mini-and-controller.jpg` | 1280×720, 34 s, 4.1 MB | Second controller and the mini side by side on Keys/Sine, a hand on the mini's d-pad, the keyboard lit. Then the WLED lights | **Hero.** Muted autoplay loop, poster first |
| Fleet: app | `menubar.png` (already at `/images/vizmac/screens/`) | 648×946 | Skull menu | Card |
| Fleet: keyboard | `keyboard-vortex.jpg` (already on site) | 1280×720 | Keyboard on a Noodle effect | Card |
| Fleet: controller | `controller-sine.jpg` | 1200×1600 | Second unit: Keys on Sine, LED panel lit, 4 mode keys, knob, KO | Card + §3.5 main |
| Fleet: mini | `mini-xorcery.jpg` | 1200×1600 | Mini on Keys, Xorcry, live preview on screen, purple case | Card + §3.6 main |
| §3.5 | `desk-now-playing.jpg` (already on site) | 1600×1200 | First unit beside the lit keyboard, Now Playing | Second photo |
| §3.5 | `key-switches-modes.mp4` + poster `.jpg` | 1080×1920, 20 s | Mode keys switching modes | Optional clip |
| §3.6 | `mini-modes.mp4` + poster `.jpg` | 1080×1920, 35 s | Mini browsing effects | Clip |
| §3.6 | `mini-in-hand.mp4` + poster `.jpg` | 1080×1920, 13 s | Mini in hand | Optional |
| §3.6 | `mini-xorcery-2.jpg` | 1200×1600 | Same shot, other frame | Spare. Don't use both |

### Real device screens (serial screenshots, not mocks)

| Mode | Mini (480×480) | Controller (480×640) |
|---|---|---|
| Keys | (in `mini-xorcery.jpg`) | `v2-mode-card.jpg` (Modes card, Keys) |
| Now Playing | `mini-now-playing.jpg` | `now-playing-eq.jpg` photo (already on site) |
| Clock | `mini-clock.jpg` | `clock-face.jpg` photo (already on site) |
| WLED | `mini-wled.jpg` | `wled-peek.jpg`, `wled-palettes.jpg` |
| Mac | `mini-mac.jpg` | **not `mac-mode.jpg`** (named speaker on screen) |

- The mocks in `/images/vizmac/screens/` are the **pre-v2 look** (before Oct 28). Fine for the guide pages. On the fleet page, prefer the real screens above. [BL 10-28-look]
- Want more real screens? `firmware/controller/tools/devtool.py` grabs them over USB (`go <screen>` then `shot`). The mini needs `--port` and `--expect-mac`. Check every shot for network names before publishing.

### Don't use

- `hero.jpg`: the Mac's name, with the owner's first name, is on the controller screen.
- `mac-mode.jpg`: a named speaker as the output device.
- `final-case.jpg`: the poster frame is the back of the case, blurred.
- `wled-picker-mocks.jpg`: design mocks, not the device.

---

## 5. Stale facts elsewhere (not this page; fix in the same release)

| Where | Says | Should say | Source |
|---|---|---|---|
| `components/home/VizSection.tsx` facts | `4 modes` | `5 modes` | [APP] |
| `lib/page-meta.ts` `/vizmac/controller` | "…the Clock and focus timer, WLED, Wi-Fi…" | add Mac mode and the mini | [BL 10-28] [BL 12-12] |
| `content/vizmac.ts` `CONTROLLER_PART` | "Four modes" | five, plus the mode keys | [APP] [BL 10-18] |
| `content/vizmac.ts` `FW_LABEL` | `Sep 27` | controller `Dec 04` (6ea2612), mini `Dec 12` (dcb1f09) | [BUNDLE] |
| `vizMac/README.md` "The controller" | "Four modes" | five | [APP] |
| `vizMac/docs/getting-started.md` "Sound and light" | speaker only plays the timer chime | UI sounds too, from tinyfun; Status › Sound turns them off | [MINI D78–81] [BL 12-12-sound] |

---

## 6. Decisions made (no questions asked)

1. **One overview page, not a picker.** Unlike tinyfun, visitors here aren't owners looking for "their" device. They want the whole picture. Owners still have `/vizmac/guide` and `/vizmac/controller`.
2. **No `/vizmac/mini` route yet.** The mini's buttons fit in one table (§3.7). Add a guide route later if the mini goes to someone else.
3. **"tinyfun 2.0", never "M1",** to match the tinyfun pages.
4. **Mini sound level not published.** It's 3× tinyfun's default for now and will come down in a new case. [MINI D80]
5. **Hero = the side-by-side video.** It's the only shot with every device working at once.
