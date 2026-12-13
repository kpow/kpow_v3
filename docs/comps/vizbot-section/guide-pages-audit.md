# vizBot section: audit of today's pages + reference-page changes

Status: **audit + change list, nothing built.** Content specialist, 2026-12-12. Companion to `copy.md` (same folder): source codes as in its legend.
The builder reads §1 for what's wrong, then §3 (touch), §4 (web panel), §5 (updates) for the changes. §6 lists stale facts outside the section.

Checked against: firmware `main` @ c89d451 (FIRMWARE_VERSION `3.13.1` [FW config.h l.206]), vizMini `0.9.1.3` on main / `0.9.0` released [MINI config.h l.21] [REL 3.13.0], vizbrain `1.4.0` [BR], and every GitHub release from v3.4.0 to v3.13.1.

---

## 1. Stale, wrong, missing, buried or for the wrong reader

### 1.1 Whole section

| # | Where | Today | Should be | Source |
|---|---|---|---|---|
| S1 | `DOC_VERSION` | `3.12.2` | `3.13.1` (Dec 12, "Real Names") | [SITE content/vizbot.ts l.12] [REL 3.13.1] |
| S2 | Open PRs | #52 (Sleep) and #37 (GPIO3) unmerged | Merge or fold in before the redo | [`gh pr list`] |
| S3 | Boards | 4 (`BoardId`) | 4 + vizMini; its files ship in releases | [SITE content/vizbot.ts l.9] [REL 3.11.2] [REL 3.13.0] |
| S4 | Server board parser | No `vizmini-c3` token, so vizMini files get `board: null` | Add `["vizmini-c3", "vizmini"]` | [VSR `BOARD_TOKENS`] |
| S5 | Pronoun | "it" | "he" for vizBot | copy.md §1 |
| S6 | Spelling | "Stackchan" | "StackChan" | [FW web_server.h l.381] [REL 3.12.1] |
| S7 | Every device screen | Old eyes; settings shows `3.3.1` | Recapture on 3.13.1 | [REL 3.7.39] [SITE screens/169-settings.png] |
| S8 | Every web panel shot | Firmware 3.4.0 | Recapture on 3.13.1 | [SITE content/vizbot.ts l.357 comment] |
| S9 | Privacy | `169-connect.png` (Wi-Fi name + IP), `web-brain.png` (IP), 3.13.1 notes (MAC), `board-cores3.jpg` (work code) | Remove / recapture / edit | copy.md Read first 3, §6.3 |
| S10 | "Still stuck" | "Open an issue on GitHub" | "Text Kevin", GitHub as a small maker link | [BL 11-13-vizcloud] |
| S11 | IPs in copy | `192.168.4.1`, `192.168.1.42`, `192.168.1.20:4050` | None. "Open any website"; "the numbers under IP" | [SITE SETUP_STEPS, FIXES, WEB_SECTIONS brain] |

### 1.2 `/vizbot` (overview)

| # | Today | Problem | Fix |
|---|---|---|---|
| O1 | Lead "vizBot is firmware that gives a little ESP32 screen a face" | Written for makers; misses that it's a family of bots | copy.md §3.1 |
| O2 | Voice | Not on the page at all. The biggest feature | §3.5 |
| O3 | Party mode | One sentence at the end of a feature card | §3.4 |
| O4 | Sleep, pendant, new eyes, Spotify covers, code mode | Missing | §3.3, §3.5–3.7 |
| O5 | Board photos link to `/vizbot/releases?board=` | A visitor clicking a photo lands on a firmware download | Family cards link to sections or the guide |
| O6 | "pick your bot" grid repeats the photo row above it | Same 4 boards twice | One `#family` block |
| O7 | Feature card "Friends and LEDs" | Correct, but needs the "why": bots take turns on a sign | §3.8 |
| O8 | "new in 3.12.2" banner | Hand-written, behind the live release | Read the live release (copy.md §3.9) |
| O9 | Hero `hero.mp4` | Old eyes | `bots-matrix-hero.mp4` |
| O10 | "MIT licensed" | The StackChan build is GPL-3.0 | Say both [VBR "Licenses"] |
| O11 | No anchors | Nothing to link to | copy.md §2.2 |

### 1.3 `/vizbot/guide`

| # | Today | Problem | Fix |
|---|---|---|---|
| G1 | No "which one is mine" | Gift owners don't know "Waveshare 1.69" | `#which` photo chooser |
| G2 | No power section | On/off is buried in board notes, missing for 3 boards | `#power` (Question 3) |
| G3 | Board notes: 1.69 has 11 bullets, StackChan 15 | Wall of text with release numbers | Max 5 each (copy.md §4.8) |
| G4 | Voice: 7 StackChan bullets + 3 fixes | Buried; written as a changelog ("vizbrain 1.2.0 and firmware 3.7.35…") | `/vizbot/voice` |
| G5 | Setup step 1 "four characters are unique to your bot" | Was false before 3.13.1: every bot was vizBot-1FB8 | True now; add the "same name" fix [REL 3.13.1] |
| G6 | `#update` | No mention that Kevin can push updates; no StackChan power-cycle step | copy.md §4.7 |
| G7 | No sleep | Shipped Nov 25; PR52 adds it only as board-note bullets + a fix | `#sleep` section |
| G8 | Fix "Stackchan can't find or reach its brain" | Links vizbrain on GitHub | Moves to `/vizbot/voice#help` |
| G9 | LED panel wiring (GPIO17, 5 V, zig-zag) in owner notes | Maker detail in an owner list | Maker fold (copy.md §4.8) |
| G10 | "the 1.3 shows its address when it boots" | Kept; fine | — |

Facts re-checked and still right: setup password `12345678` [FW config.h l.356]; hotspot stays on for ESP-NOW [FW wifi_provisioning.h l.297]; chirps never 22:00–08:00 [FW bot_mode.h l.63–64]; update filename check and `-factory` rule [REL 3.13.1]; 1.69 low power facts [SITE] [REL 3.12.0].

---

## 2. Overview and guide copy

In `copy.md` §3 and §4. Nothing here.

---

## 3. `/vizbot/touch`: keep, small fixes, recapture

The words are accurate against `touch_ui.h`: six dock tiles on the 1.69 (Mood, Scene, Weather, Clock, Light, More) and eight rails on CoreS3/StackChan (+ Sound, Head) [FW touch_ui.h l.624–642]; six settings categories Look, Mood, Info, Light, Connect, System [FW touch_ui.h l.894].

### 3.1 Copy changes

| Where | Today | New | Source |
|---|---|---|---|
| Hero eyebrow | `touch screen · firmware 3.12.2` | `touch screen · firmware 3.13.1` | S1 |
| `SETTINGS` Info row | "Weather, clock, time zone" | "Weather, clock, time zone. Bedtime, Wake up and Sleep now on the 1.69 and StackChan" (PR52 text) | [FW touch_ui.h `Bedtime`, `Sleep now`] [PR52] |
| `SETTINGS` System row | "Low power on the 1.69" | keep | — |
| `#landscape` heading | "CoreS3 and Stackchan" | "CoreS3 and StackChan" | S6 |
| Pronoun | "the bot's address" | "his address" | S5 |
| New line under `#gestures` | — | "Asleep? Press and hold to wake him. A tap gets a sleepy peek." | [REL 3.13.0] |

### 3.2 Hero

- H1 **Swipe, tap, hold.** (keep). Lead (keep).

### 3.3 Screens to recapture (all 13, on 3.13.1, via `/debug/screen`)

| File | Board | State to capture | Note |
|---|---|---|---|
| `169-home.png` | 1.69 | Face on a scene | new eyes |
| `169-dock.png` | 1.69 | Dock open | **pill prints the bot's address**: use a neutral bot name |
| `169-scene.png`, `169-mood.png`, `169-light.png` | 1.69 | Each sheet | — |
| `169-settings.png` | 1.69 | Settings grid | shows the version: must read 3.13.1 |
| `169-look.png` | 1.69 | Look page with **Party mode** row | party row is new since 3.8.0 |
| `169-connect.png` | 1.69 | **Offline** state (hotspot steps) | online state prints Wi-Fi name + IP |
| `s3-dock.png` | StackChan | Rails | pill prints address |
| `s3-scene.png`, `s3-mood.png`, `s3-sound.png`, `s3-head.png` | StackChan | Each | — |
| **New** `169-info-sleep.png` | 1.69 | Settings › Info with Bedtime rows | for `#settings` |

---

## 4. `/vizbot/web`: keep, add 2 cards, fix 4, recapture

Card order in the firmware: Expressions, Say Something, Personality, Appearance, WLED Sprites, Device, **Sleep**, Sounds, Weather & Info, WiFi, WLED Display, Brain (voice), **LED Matrix / Faces Base**, StackChan [FW web_server.h l.122–381]. The page follows the panel's order, so `#sleep` goes after `#device` and `#leds` after `#brain`.

### 4.1 Changes per card

| Card (anchor) | Today | Change | Source |
|---|---|---|---|
| Hero eyebrow | `firmware 3.12.2` | `3.13.1` | S1 |
| Hero quick card 3 | "Got a Stackchan? Head, base LEDs, power off." | "Got a StackChan? Head, voice, power off." | S6 |
| `#open` step 2 | "Use the IP instead. It's in Settings › Connect…" | keep, minus any example IP | S11 |
| `#appearance` Background | "**Black** … **Ambient** …" | add "**Kaleido HD** (1.69 only): a slowly turning kaleidoscope, made for wearing him." | [FW web_server.h l.800–801 `Kaleido HD`] [REL 3.12.0] |
| `#sleep` (**new**) | missing | PR52's section as written: 6 controls + note | [FW web_server.h l.240–259] [PR52] |
| `#wifi` | no cloud row | add "**Cloud Server:** shows when he's linked to Kevin's VizCloud. Leave the box empty." | [FW web_server.h l.303–309 `cloudRow`, placeholder "Built-in (leave empty)"] |
| `#brain` Host | "like `192.168.1.20:4050`" | "Leave it blank. vizbrain fills it in." | S11 [SITE] |
| `#brain` lead | "Needs vizbrain…; vizbrain 1.1 and newer need firmware 3.7.31…" | "Talking to StackChan. Set-up and fixes are on [Talk to StackChan](/vizbot/voice)." | G4 |
| `#leds` (**new**, 1.69) | missing. The 1.69 board note mentions "an LED Matrix card" | Card **LED Matrix**: LED mode, Brightness (10–255), Speed (10–255), Red / Green / Blue / Off. Shows only when an LED panel is set up. | [FW web_server.h l.361–376, l.1244–1247 `fcTitle = 'LED Matrix'`] |
| `#stackchan` Head Control | "(on firmware with voice, the front tap talks instead)" | keep | — |
| `#sounds` | "37 of them" | Recount on the recapture (the 37 comes from the 3.4.0 shot) | [SITE web-full.jpg] |

Firmware nit for Kevin's list (not content): on a 1.69 the LED Matrix card's inner label still reads "Base LEDs" [FW web_server.h l.364].

### 4.2 Hero (keep)

- H1 **The web panel.** → **His web page.** Owners say "web page"; the panel name is jargon.
- Lead: "His own web page. It does everything the touch screen does, plus the things that need typing. Here's every card and what it does."
- Tab label stays `web`.

### 4.3 Shots to recapture (all, on 3.13.1, headless Chromium at 2×)

`web-full.jpg`, and one per card: `web-expressions`, `web-say`, `web-personality`, `web-appearance` (with Party mode on, so its size row shows), `web-sprites`, `web-device`, `web-sleep` (from PR52, keep), `web-sounds`, `web-weather`, `web-wifi`, `web-wled`, `web-brain` (with Speaking voice and Mac speaker rows), **new** `web-leds` (1.69), `web-stackchan`.
- Blur or avoid: the Brain card's state line (prints the brain's IP), the WiFi card's "Connected to" line, the cloud bar at the bottom (prints the VizCloud host), the WLED IP field.

---

## 5. `/vizbot/releases` → tab `updates`

### 5.1 Copy changes

| Where | Today | New | Source |
|---|---|---|---|
| Eyebrow | `downloads · firmware` | `updates · firmware` | copy.md §2.1 |
| H1 | **Fresh firmware.** | keep | — |
| Lead | "Pick your board, grab one file, send it to your bot over WiFi. Settings stay put." | "Got your vizBot from Kevin? He can send updates for you. To do it yourself: pick your bot, grab one file, send it over Wi-Fi. Settings stay put." (first sentence depends on Question 2) | [REL 3.11.2] |
| Board picker | 4 boards | + **vizMini** (token `vizmini-c3`). If the latest release has no vizMini file, show the newest one from any release: "vizMini · 0.9.0 · from v3.13.0" | [REL 3.13.1 "vizMini is unchanged (still 0.9.0)"] [REL 3.13.0] |
| Install steps | 3 steps | + StackChan line: "Then hold the bottom button about 6 s to switch him fully off and on." | [REL 3.13.1] |
| Install steps, vizMini | — | "On his page, **⬆ Firmware update**." | [MINI] |
| USB disclosure | "Waveshare: hold **BOOT** while you plug in USB" | keep; add vizMini row only if Question 1 is yes | — |
| Release notes (`#latest`) | Rendered raw from GitHub | Keep, after the 3.13.1 MAC edit (Question 4) | [SITE VizBotReleases.tsx `<Markdown>`] |
| Footer | "New versions show up here as soon as they're on GitHub." | keep | [VSR 15-min cache] |

### 5.2 Notes for the builder

- `.plog1` file names (3.11.2) parse fine: the version regex reads the leading `x.y.z` [SITE lib/vizbot.ts `parseVersion`].
- VizCloud imports releases by the same `vizbot-<board>-v<ver>.bin` pattern, so don't change file names [vizpow memory `vizbot-release-process`].
- 3.13.1's notes say "Every vizBot (1.69, 1.3, CoreS3, Stackchan)". vizMini's name clash is still open [REL 3.13.1] [MINI device_name.h].

---

## 6. Stale facts outside the section (fix in the same release)

| Where | Says | Should say | Source |
|---|---|---|---|
| `lib/page-meta.ts` `/vizbot` | "Moods, speech bubbles, clock, weather and light shows on four boards." | copy.md §3.0 description | [REL 3.13.0] |
| `lib/page-meta.ts` `/vizbot/releases` | "…Waveshare 1.69, Waveshare 1.3, M5Stack CoreS3 and Stackchan…" | add vizMini (Question 1), "StackChan" | S3 S6 |
| `lib/page-meta.ts` `/vizbot/web` | "…WLED display and Stackchan head control." | add bedtime, voice; "StackChan" | §4 |
| `lib/page-meta.ts` new | — | `/vizbot/voice` (copy.md §5.0), `/vizbot/mini` (if built) | — |
| `lib/page-meta.ts` CARDS.vizbot alt | "vizBot: a tiny desk robot with a face" | match the new OG card | copy.md §3.0 |
| `components/home/VizSection.tsx` vizBot tile | facts `25 expressions · 16 scenes · talks to WLED`; pitch "Firmware that gives a little ESP32 screen a face." | facts `25 faces · 5 bodies · talks back`; pitch "A little robot face with moods, on five kinds of bot. The robot one talks back." | [REL 3.13.0] [BR] |
| `components/home/VizSection.tsx` image | `vizbot-desk.jpg`: lime case + hologram | Check for old eyes; swap to a `bots-matrix-hero` crop if so | [REL 3.7.39] |
| vizbrain `docs/things-to-say.md` | "30 seconds per answer"; "One voice." | 3.10.0 says a reply can run to a minute; there's a voice picker | [REL 3.10.0] [REL 3.7.35] |
| vizbrain `docs/things-to-say.md` | "Needs bot firmware 3.7.33" (answer back) | README versions table says 3.7.35 | [BR "Versions"] |
| vizpow `README.md` | "Supported boards: … ESP32-S3-Matrix …"; no vizMini | Matrix has no env any more; add vizMini | [FW platformio.ini envs: lcd-169, lcd-13, m5cores3, stackchan, faces] |
| vizpow `vizbot/README.md` | StackChan "alpha.1 … stubbed, DEFER" table | Long shipped | [REL 3.12.1] |
| vizpow `vizmini/README.md` | "8-LED WS2812B strip" (top) vs "The 12 LEDs are his body" (later) | 12 | [BL 11-04-vizzy] |
| GitHub release v3.13.1 | Real MAC in the example | `AA:BB:CC:DD:73:B8` | Question 4 |
