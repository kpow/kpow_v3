# vizBot section: copy deck (every /vizbot page)

Status: **copy deck, nothing built.** Content specialist, 2026-12-12.
Quality bar: the tinyfun pages (Dec 10–11) and the vizMac fleet deck (`docs/comps/vizmac-fleet/copy.md`). This file owns words, facts, page structure and media picks. Design is the designer's call.
Companion file: `guide-pages-audit.md` (what's stale or wrong on all five pages today, plus the touch, web panel and updates page changes).

## Decisions (2026-12-12)

Kevin answered §9. These override the deck and `spec.md` wherever they differ.

1. **vizMini (Q1): no.** Mention him as a small member of the family. Only 3 exist and Kevin keeps one. No `/vizbot/mini` page, and never present him as a gift. His family card links to the build log.
2. **Updates (Q2): yes.** The copy can say "Kevin sends updates for you" (VizCloud).
3. **Power and boards (Q3).** Drop the Waveshare 1.3 from the pages for now (none running): out of the family, the drawings, the guide's chooser and the guide. Old links that pointed at 1.3 content land on the guide or the family. The releases file table may still list the 1.3 file (release data). CoreS3: a power button and a USB port. vizMini: plug in to turn on, unplug to turn off. Sleep: no dimmed mood or line may say a bot "has no bedtime" unless the firmware agrees (checked against vizpow `vizbot/config.h` `HAS_SLEEP_SCHEDULE` and `docs/plan-sleep.md`).
4. **3.13.1 notes MAC (Q4):** already fixed on GitHub. Nothing to do.
5. **Media (Q5).** `169-connect.png` and `web-brain.png` may stay (Wi-Fi details are fine). Every photo or clip still to shoot gets a marked **FPO** placeholder, listed in `SLOTS` in the content file (tinyradar's pattern). Never use `board-cores3.jpg`.

**Read first (3 things that change the build):**

1. **The owners changed. The pages didn't.** Today's section is written for makers who flash a board ("Get the firmware", "Open an issue on GitHub"). The bots are now going out as gifts: VizCloud runs "under 25 bots, gifts for close friends this Christmas. Recipients never log in." [BL 11-13-vizcloud] Gift bots can also get updates from VizCloud [REL 3.11.2]. So the guide leads with "you got a vizBot", and "still stuck" means "ask Kevin". GitHub moves to a small maker link.
2. **The two newest members of the family have no page.** Voice (StackChan + vizbrain on a Mac) is the biggest feature. Today it's 7 bullets inside StackChan's board note, one fix, one web card and a GitHub link [SITE `content/vizbot.ts` BOARDS stackchan notes]. vizMini ships in releases (`vizmini-c3-v0.9.0.bin` [REL 3.13.0]) but the site doesn't know it exists. The server's board parser drops its files, so the downloads page can't offer them [VSR `BOARD_TOKENS`]. → New `/vizbot/voice`, vizMini on the overview and the updates page, and a `/vizbot/mini` guide if minis are gifts (Question 1).
3. **Four published things leak, and every screen is out of date.**
   - `169-connect.png` prints the home Wi-Fi name and a LAN IP.
   - `web-brain.png` prints a LAN IP.
   - The 3.13.1 release notes print a real MAC address, and `/vizbot/releases#latest` renders them on kpow.xyz [REL 3.13.1] [SITE `VizBotReleases.tsx` `<Markdown>` of `release.body`].
   - `board-cores3.jpg` (and `spaceman-faces.jpg`) shows a work code editor on the monitor behind the bot.

   Separately, every device screen and photo on the site shows the **old eyes** (replaced Oct 25 [REL 3.7.39]). The web panel shots are from **3.4.0** [SITE `content/vizbot.ts` comment "a Stackchan on 3.4.0"]. Recapture list in §6.

Also before building: two vizBot docs PRs are still open on kpow_v3. **#52** (3.13.0 Sleep) and **#37** (1.69 LED panel on GPIO3). Merge them or fold them in; this deck assumes their content. `DOC_VERSION` is `3.12.2`; latest is **3.13.1 "Real Names"** (Dec 12) [SITE `content/vizbot.ts`] [`gh release list`].

---

## Source legend

| Code | Path |
|---|---|
| FW `file` | `~/projects/vizpow/vizbot/<file>` (config.h, web_server.h, touch_ui.h, device_id.h, sleep_schedule.h, bot_mode.h, fx_palettes.h, emoji_sprites.h, wifi_provisioning.h) |
| VBR | `~/projects/vizpow/vizbot/README.md` |
| ROOT | `~/projects/vizpow/README.md` |
| MINI | `~/projects/vizpow/vizmini/README.md` (+ `vizmini/touch_input.h`, `web_ui.h`, `device_name.h`, `config.h`) |
| BR | `~/projects/vizpow/vizbrain/README.md` (`__version__ = "1.4.0"`) |
| BR-SAY / BR-TS / BR-PRIV / BR-SET / BR-CON | `vizbrain/docs/things-to-say.md`, `troubleshooting.md`, `privacy-and-cost.md`, `settings.md`, `connectors.md` |
| P-WAKE / P-SLEEP / P-MULTI | `~/projects/vizpow/docs/plan-wake-word.md`, `plan-sleep.md`, `plan-multibot-brain.md` |
| REL x.y.z | GitHub release notes, `gh release view vX.Y.Z -R kpow/vizpow` |
| BUILD | `kpow-buildlog/builds/vizbot/build.md` |
| BL mm-dd(-suffix) | `kpow-buildlog/builds/vizbot/log/2026-mm-dd*.md` |
| SITE `file` | `kpow_v3/client/src/<file>` |
| VSR | `kpow_v3/server/routes/vizbot-routes.ts` |
| PR52 / PR37 | open kpow_v3 PRs "vizbot: 3.13.0, Sleep" / "vizbot: 1.69 LED matrix on GPIO17 or GPIO3" |

---

## 1. Goal, audiences, voice

**Two audiences, two jobs.**

| | Curious visitor | Owner (mostly a gift recipient) |
|---|---|---|
| Who | Makers, friends, people who saw a clip | A friend handed a vizBot. Not technical. Often on a phone |
| Lands on | `/vizbot` from home, the build log, a share | `/vizbot/guide` from a card in the box, Kevin's text, or the bot's own release-note link |
| Wants in 10 s | What is it, what kinds are there, what does it do | Which one do I have, how do I turn him on, get him online, make him talk |
| Pages | `/vizbot` | `/vizbot/guide` → `/voice`, `/touch`, `/web`, `/releases` |

**Voice:** short lines, concrete numbers, sentence case. Max 2 sentences per paragraph, 5 bullets per list. Slackey for H1, section titles and bot names.
- Overview: real names are fine (ESP32-S3, CoreS3, ESP-NOW, WLED, Claude).
- Owner pages: plain. "Update", not "OTA" or "flash". "His web page", not "web UI". Board tokens only where a file name needs them.

**Pronoun (decided):** vizBot is **he**. A board is **it**. Release notes since 3.8 and all vizbrain docs say "he" [REL 3.8.0] [BR]. Today's site says "it" for both; change it everywhere.

**Spelling (decided):** **StackChan**, as M5 sells it, as the web panel card says, and as the release notes say since 3.12 [FW web_server.h l.381 `StackChan`] [REL 3.12.1]. Today's site says "Stackchan".

**Never on the page:** Wi-Fi names, passwords other than the bot's own setup one, IPs (not even the setup one), MAC addresses, the vizbrain install link or its format (`kpow.xyz/vb/…`), API keys, workspace IDs, home locations.
- The setup network answers every address, so "open any website" replaces `192.168.4.1` [ROOT "DNS server responds to ALL queries"] [FW wifi_provisioning.h]. Same call the vizMac deck made.

---

## 2. Information architecture

### 2.1 Recommended: one overview, one owner guide, four reference pages

| URL | Page | Reader | Status |
|---|---|---|---|
| `/vizbot` | **Overview:** the family, the face, party mode, voice, sleep, the pendant, how it fits | Visitor | **Rewrite** (same URL) |
| `/vizbot/guide` | **Owner guide:** which one, power, get online, sleep, updates, board notes, fixes | Owner | **Rewrite** (same URL, every anchor kept) |
| `/vizbot/voice` | **Talk to StackChan:** what you need, set up, how to talk, things to say, privacy, fixes | Owner (StackChan) | **New** |
| `/vizbot/touch` | Touch screen reference | Owner | **Keep**, recapture screens (audit §3) |
| `/vizbot/web` | Web panel reference | Owner | **Keep**, add 2 cards, recapture shots (audit §4) |
| `/vizbot/releases` | **Updates:** latest file per board, USB first install, older releases | Owner + maker | **Keep URL**, rewrite hero, add vizMini (audit §5) |
| `/vizbot/mini` | vizMini guide: button, web page, sleep, update | Owner (vizMini) | **New, only if minis are gifts** (Question 1) |

**Sub-nav (labels; the designer owns the look):** `overview` · `guide` · `voice` · `touch` · `web` · `updates`.
- Six tabs don't fit 360 px. On phones drop `overview`: the vizBot wordmark already links to `/vizbot` [SITE `components/vizbot/VizBotShell.tsx` `Brand`].
- `downloads` becomes `updates`: owners think "update", like the tinyfun tabs. The URL stays `/vizbot/releases`.
- The version chip stays and reads the live release [SITE VizBotShell `VersionChip`].
- If `/vizbot/mini` ships, it's a 7th entry only inside the guide's chooser, not a tab.

### 2.2 Anchors: keep every old one, add new ones

| Page | Keep (must still land) | New |
|---|---|---|
| `/vizbot` | none today (sections have no ids) | `#family #face #party #voice #sleep #pendant #together` |
| `/vizbot/guide` | `#setup #touch #web #update #boards #help` | `#which #power #sleep #voice` |
| `/vizbot/touch` | `#gestures #dock #sheets #settings #landscape` | none |
| `/vizbot/web` | `#open #expressions #say #personality #appearance #sprites #device #sounds #weather #wifi #wled #stackchan #brain` | `#sleep` (PR52), `#leds` |
| `/vizbot/releases` | `#latest #usb #dl`, `?board=lcd169|lcd13|cores3|stackchan` | `?board=vizmini` |
| `/vizbot/voice` | none | `#need #start #talk #say #sound #privacy #limits #help` |

Inbound links that must keep working:
- vizbrain README Step 1 sends owners to "kpow.xyz/vizbot" for the StackChan file [BR].
- Release notes end with "Guide and downloads: https://kpow.xyz/vizbot" [REL 3.7.39] [REL 3.10.2].
- `/vizbot/web#brain`, `/vizbot/guide#setup` and `/vizbot/web#wled` are linked from content strings [SITE content/vizbot.ts].

### 2.3 Rejected alternatives

- **Per-board guide pages** (`/vizbot/169`, `/vizbot/stackchan`), like tinyfun's `/3` and `/5`: rejected. Setup, touch, web panel and updates are shared, so five pages would repeat 80% of their text. The board filter already handles the rest [SITE `components/vizbot/docs.tsx` `FilterBox`].
- **Voice kept inside the guide's StackChan note:** rejected. It has its own setup (a Mac, an install link, a key), its own fixes and its own privacy story. Today it's bullet 7 of 15.
- **Voice sent straight to the GitHub vizbrain README:** rejected as the only path. Gift owners aren't GitHub readers. The site page links to the README for the full install steps.
- **One long overview + guide page:** rejected. Owners arrive with a job and a bookmark. Visitors don't need fixes.
- **A vizMini tab in the sub-nav:** rejected for now. Too few minis to earn a seventh tab.

---

## 3. Copy: `/vizbot` (overview)

### 3.0 Meta + share card

- Title: `vizBot: one robot face, five bodies`
- Description: `vizBot is open-source firmware that gives small screens a face with moods. It runs on a pendant, a hologram cube, an M5Stack CoreS3, a StackChan robot head that talks back, and the tiny vizMini.` [REL 3.13.0 board table] [MINI]
- Share card: a 1200×630 crop of `bots-matrix-hero.jpg` (two 1.69s in clear cases, new eyes, the WLED sign between them). Replaces `client/public/og/vizbot.jpg`, which shows the old eyes. A drawn card like vizMac's is optional later.

### 3.1 Hero

- Eyebrow: `tiny robots · open-source firmware · v3.13.1` (version from the live release)
- H1: **Hi. I'm vizBot.**
  - Alt H1 (keeps today's line): **Hi. I live on your desk.** It undersells the pendant, so second choice.
- Lead: "A little robot face with moods. He lives on a desk, around your neck, in a hologram cube, and on a robot head that turns, listens and talks back."
- Buttons: `Meet the family` (→ `#family`) · `Got one? Start here` (→ `/vizbot/guide`) · link `How it got built →` (→ `/builds/vizbot`)
- Stat strip (mono, small): `25 faces · 3 personalities · 16 scenes · 23 palettes · 5 bodies`
  - 25 [VBR "Expressions (25)"] [REL 3.7.39 "all 25 faces"] · 3 [FW bot_mode.h `BOT_NUM_BUILTIN_PERSONALITIES 3`] · 16 [FW config.h `NUM_AMBIENT_EFFECTS 16`] · 23 [FW fx_palettes.h `FX_NUM_PALETTES 23`] · 5 = 1.69, 1.3, CoreS3, StackChan, vizMini [REL 3.13.0 "Which file?"]
- Small line under the buttons: `MIT licensed (the StackChan build is GPL-3.0) · source on GitHub` [vizpow `LICENSE`] [VBR "Licenses"]. Today's line says "MIT licensed" only.
- Media: `bots-matrix-hero.mp4` (8.7 s, 1280×720), poster `bots-matrix-hero.jpg`. Muted autoplay loop.
  - Caption: `two vizBots and the WLED sign they share`
  - Alt: "Two vizBots in clear glowing cases make faces while a long LED sign between them shows pixel sprites."

### 3.2 The family (`#family`)

- Title: **The family**
- Lead: "One face, five bodies. What changes is the screen, the sensors and what's bolted on."

One card per body. Each: photo, name (Slackey), one line, 3 chips, link.

| Card | One line | Chips | Link | Sources |
|---|---|---|---|---|
| **The 1.69** | "A small touch screen. He sits on the desk in a dino case, or hangs on a lanyard as a pendant." | `touch` · `battery` · `buzzer + inside glow` | `More ↓` (`#pendant`) | [FW config.h 240×280] [BL 10-12-battery] [BL 10-09] [BL 10-10] |
| **The 1.3 hologram** | "A square screen over a beamsplitter cube, so his face floats in the glass." | `no touch` · `hologram` · `battery` | `Guide →` (`/vizbot/guide#boards`; the guide's filter is page state, not a query param, so it can't pre-pick the board) | [SITE BOARDS lcd13] [BL 03-04] [BL 05-12] |
| **CoreS3** | "The M5Stack cube. Its mics make the scenes move to music in the room." | `touch` · `speaker + mics` · `music-reactive` | `Guide →` | [VBR Hardware Targets] [ROOT "Audio-Reactive Effects"] |
| **StackChan** | "A CoreS3 on a robot base. His head turns, nods and listens. With a Mac nearby, he talks." | `moving head` · `camera` · `voice` | `More ↓` (`#voice`) | [VBR StackChan target] [BR] [BR-SAY "See"] |
| **vizMini** | "A pocket yeti with a one-color face and lights glowing through his see-through body." | `ESP32-C3` · `128×64 OLED` · `12 lights` | `Guide →` (`/vizbot/mini` or `/builds/vizbot`) | [MINI] [BL 11-04-vizzy "grew from 8 to 12 LEDs"] |

- Small line under the cards: "**And one-offs.** Glizzy Vizzy is a vizMini whose face draws on transparent glass, with 37 lights behind it." → `/builds/vizbot` [BL 12-02] [BL 12-02-dichroic]
- Board names on cards: plain ("The 1.69"). The full hardware name goes in a small sub line: `Waveshare ESP32-S3-Touch-LCD-1.69` etc. [SITE BOARDS].

### 3.3 The face (`#face`)

- Eyebrow: `the face · new eyes since Oct 25`
- Title: **25 faces, drawn live**
- Body: "Every face is drawn from shapes, not pictures. So the same face runs on a color touch screen and on a one-color OLED." [BUILD para 2] [MINI "How the port works"]
- Bullets:
  - **Real eyelids.** Upper and lower lids, so he can squint, droop, glare or go soft. [REL 3.7.39]
  - **Hearts and spirals.** His pupils turn to hearts when he's smitten and spirals when he's dizzy. [REL 3.7.39]
  - **Three personalities:** Chill, Hyper and Grumpy. Each has its own favourite faces and sayings, and picks the scenes he cycles. [ROOT "3 Built-in Personalities"] [SITE WEB_SECTIONS personality]
  - **Never quite still.** Left alone he blinks, glances around and mutters in speech bubbles. Poke him and he reacts. [REL 3.7.39] [SITE FEATURES]
- Callout (mono label `how`): "The new eyes were tuned in an eye lab, old renderer beside new model, one slider at a time." [BL 10-25]
- Media: `eyes-before-after.jpg` (1600×646). Caption: `top: the old eyes · bottom: the new ones`. Alt: "Six faces drawn twice: the old eyes on top, the new eyes with lids below."

### 3.4 Light shows and party mode (`#party`)

- Eyebrow: `behind the face`
- Title: **Light shows, then a party**
- Body: "Behind his face run 16 animated scenes in 23 palettes, with a kaleidoscope on top. On a CoreS3 or StackChan they move to the music in the room." [FW config.h] [FW fx_palettes.h] [ROOT "Audio-Reactive Effects"]
- Sub-head: **Party mode**
- Body: "The show gets the whole screen. He shrinks into a ferrofluid blob in a corner that reaches in with tentacles and grows magnet-style spikes." [REL 3.8.0] [REL 3.9.0]
- Bullets:
  - **Tap the show** and a tentacle reaches for your finger. **Tap him** and he slingshots to another corner. [REL 3.9.0]
  - **Shake him** and he splashes. [REL 3.9.0]
  - **Spike patterns stack:** a crown, a ring, a wave, petals, sometimes two at once. [REL 3.9.0]
  - **On StackChan he still talks.** He perks up to listen, swirls while he thinks and swells as he speaks. [REL 3.9.1]
- Stat chips: `16 scenes` · `23 palettes` · `5 kaleidoscope folds` [SITE WEB_SECTIONS appearance "Six stops: Off, …"] · `~30 fps on the 1.69` [REL 3.9.0]
- Media: strip of 4 real screens, `party2-crown.jpg`, `party2-feeler.jpg`, `party2-stack.jpg` (1.69, 480×560), `party2-stackchan-stack.jpg` (640×480). **SLOT `party-clip`**: 10–15 s of party mode on a real 1.69 or StackChan (none exists).

### 3.5 He talks back (`#voice`)

- Eyebrow: `StackChan + a Mac`
- Title: **He talks back**
- Body: "Tap the front of StackChan's head and ask anything. A small app on a Mac on the same Wi-Fi hears you, thinks with Claude and answers in his own voice, mouth moving." [BR intro] [ROOT "Voice"]
- Bullets:
  - **He sees.** Ask "what am I holding?" and he takes a photo with the camera in his head. [BR-SAY "See"]
  - **He notices you.** Walk in after a quiet spell and he says hello. [BR-SAY "He notices you"]
  - **He remembers** what you tell him, and runs routines like "every weekday at 8:30, good morning with the weather." [BR-SAY]
  - **He runs the room:** WLED lights, and Spotify, with the album cover on his screen for each new song. [BR-SAY] [REL 3.7.36]
  - **He explains himself.** Ask how he blinks and he reads his own code, as a big ink drop cracking jokes until he finds it. [REL 3.10.0]
- Small line (mono label `in the lab`): "In the lab he also wakes to "Hey vizBot", trained on his own mic. It's still on the bench, so other StackChans get a tap." [BL 10-09-wake] [P-WAKE step 5 pending] [BR-SAY "not included in this version"]
- Stat chips: `~2 s to his first word` [BR Step 5 "a second or two"] · `your voice stays on the Mac` [BR-PRIV] · `pick his voice` [REL 3.7.35] · `louder through the Mac's speaker` [REL 3.7.37]
- Link: `Set up voice →` (`/vizbot/voice`)
- Media: `mac-speaker-reply.mp4` (16 s, 1280×720), poster `mac-speaker-reply.jpg`. Alt: "StackChan on his base says, in a speech bubble, that he's talking through the Mac now." Plus a strip of 3 real screens: `voice-listen.jpg`, `code-reading.jpg`, `code-found-it.jpg` (320×240).

### 3.6 Bedtime (`#sleep`)

- Eyebrow: `new in 3.13 · 1.69, StackChan, vizMini`
- Title: **He goes to bed at 11**
- Body: "From 23:00 to 08:00 his eyes shut and he goes quiet. Hold him to wake him: a quick tap only gets a sleepy peek." [REL 3.13.0] [FW sleep_schedule.h `kDefaults = { true, 23 * 60, 8 * 60, 10 }`]
- Bullets:
  - **Bedtime waits** if you're playing with him. [REL 3.13.0]
  - **StackChan rests deep:** head parked, servos off, lights dark, not listening. [REL 3.13.0]
  - **Woken at night,** he nods off again after 10 quiet minutes. [REL 3.13.0]
  - **Your hours:** set bedtime and wake-up on his web page. [REL 3.13.0] [PR52]
- Accuracy note: CoreS3 and the 1.3 have no bedtime [REL 3.13.0 "CoreS3 and 1.3: No changes"]. Hence the eyebrow.
- Media: **SLOT `sleep-face`**: a 1.69 asleep (eyes shut, Zzz, dimmed) beside a StackChan with his head parked. Nothing like it exists. Until then, text only.

### 3.7 The pendant (`#pendant`)

- Eyebrow: `the 1.69, out and about`
- Title: **Wear him**
- Body: "The 1.69 runs on a battery and hangs on a lanyard. In low power mode Wi-Fi stays off, and he ran about 12 hours with the Kaleido HD background." [REL 3.12.0] [SITE BOARDS lcd169 notes]
- Bullets:
  - **Shake him** for a reaction: dizzy, a fortune or a new palette. [REL 3.7.38]
  - **Starts in about a second** in low power. [SITE BOARDS lcd169 "boots in about a second"]
  - **Battery bars**, and he switches off before the cell runs flat. [BL 10-12-battery]
  - **A glow inside:** a 5×5 LED panel copies the screen's colours. [BL 10-10] [PR37]
- Media: `pendant-striped-case.mp4` (1280×720), poster `pendant-striped-case.jpg` (the 1.69 in hand, new eyes, dock open). Second: `lcd169-matrix-5x5.jpg` (the glow through a clear shell).
- Naming: keep "low power mode" on the page. The rename to "pendant mode" is on hold. [vizpow memory `low-power-is-pendant-mode`: "dont change the name yet"]

### 3.8 How it fits together (`#together`)

- Title: **How it fits together**
- Lead: "Each bot works on his own. Everything else is optional, and he finds it on your Wi-Fi."

Diagram (bot in the middle, spokes). Node and edge labels:
- **vizBot** at the centre.
- ↔ **Your phone or laptop**: `his own web page, no app` [FW web_server.h]
- ↔ **Other vizBots**: `ESP-NOW: they take turns on a shared sign` [BUILD "The fleet part"]
- → **WLED sign**: `his words and the weather, drawn pixel by pixel` [BUILD] [ROOT "WLED Integration … DDP"]
- ↔ **A Mac** (StackChan): `vizbrain: listening, Claude, his voice, Spotify` [BR] [BR-SAY]
- ↔ **VizCloud**: `Kevin's server: faces, sayings and updates for the bots he gives away` [BL 11-13-vizcloud] [REL 3.11.2]

Three facts under the diagram:
1. **One face engine.** vizMini uses the face files unchanged, so a new face lands on every bot. [MINI "How the port works"]
2. **Bots with manners.** Two bots near one sign agree over ESP-NOW who speaks first. [BUILD]
3. **Rebuilt for calm.** StackChan's parts each got one owner, and a 17-check suite passes from a cold boot. [BL 11-23-active-objects]

- Media: `fleet-wled-sign.mp4` (15.7 s), already on the home page as `vizbot-fleet.mp4` [SITE `components/home/VizSection.tsx`]. Reuse that copy.

### 3.9 Go deeper

Four cards (keep today's `BigCard` pattern):
- **Got a vizBot?** → `/vizbot/guide`: "Turn him on, get him on Wi-Fi, and fix what's off."
- **Talk to StackChan** → `/vizbot/voice`: "What you need on the Mac, how to talk to him, and what he can do."
- **Updates** → `/vizbot/releases`: "The newest firmware for every bot, and how to put it on."
- **Build log** → `/builds/vizbot`: "63 entries since January, from an LED matrix to a talking head." [`ls builds/vizbot/log` = 63] [BUILD `started: 2026-01-24`]

**Latest band** (replaces today's hand-written "new in" banner):
- Built from the live release: `latest · v3.13.1 · Real Names` + its first sentence + `Release notes →`. [SITE lib/vizbot.ts `releaseTitle`]
- Why: the banner text drifted. It still says the 3.12.2 line while 3.13.1 is out [SITE `pages/VizBot.tsx` l.271].

---

## 4. Copy: `/vizbot/guide` (owner guide)

Order on the page. Anchors in brackets. **Kept** = today's copy stays, with the edits listed.

### 4.0 Meta + hero

- Title: `vizBot guide: turn him on, get him online, fix what's off`
- Description: `For anyone who got a vizBot. Which one you have, turning him on, Wi-Fi, bedtime, updates and fixes for every board.`
- Eyebrow: `user guide · firmware 3.13.1`
- H1: **Getting along with vizBot.** (keep)
- Lead: "You got a vizBot. Here's how to turn him on, get him online and fix what's off."
- Quick cards: `New here?` "Find yours, then get him online." (→ `#which`) · `Updating?` "One file, two minutes." (→ `#update`) · `Stuck?` "Common problems, plain fixes." (→ `#help`)

### 4.1 Which vizBot do you have? (`#which`, new)

- Title: **Which one is yours?**
- Lead: "Pick yours and the guide hides what doesn't apply."
- Five photo cards. Tapping one sets the board filter (today's `FilterBox`, same state):
  - **The 1.69:** "Small touch screen, about the size of a watch face. Dino case or pendant."
  - **The 1.3:** "Square screen, no touch. Often over a glass cube."
  - **CoreS3:** "A white M5Stack cube with a touch screen."
  - **StackChan:** "A CoreS3 on a robot base. The head moves."
  - **vizMini:** "A small yeti with a black-and-white face and lights inside." (→ `/vizbot/mini` if Question 1 is yes, else stays in the filter)
- Sources: [SITE BOARDS `hint`] [MINI]

### 4.2 Turn him on and charge him (`#power`, new)

One row per board. Cells marked **ASK** need Kevin (Question 3).

| Board | On | Off | Charge |
|---|---|---|---|
| 1.69 | Press **PWR** | Hold **PWR** 2 s, or hold **Power off** in Settings › System. On USB it restarts instead | USB-C. Battery bars on the home screen, a bolt on USB [SITE lcd169 notes] |
| 1.3 | Plug in, or **ASK** (switch?) | **ASK** | USB-C [SITE lcd13 notes "charges over USB-C"] |
| CoreS3 | **ASK** (power button on the side) | **ASK** | USB-C, **ASK** battery? |
| StackChan | Press the bottom button | Hold the bottom button about 6 s, or **Power off** on his web page | USB-C. The base charges to 4.1 V [REL 3.12.0] [SITE stackchan notes] |
| vizMini | Plug in USB-C | Unplug | **ASK** (battery or USB only?) [MINI: no battery in the wiring table] |

Line under the table: "First time? He shows a short self-check, then his face." [ROOT "Visual Boot Sequence"]

### 4.3 Get him online (`#setup`, kept with edits)

Lead (keep): "You need the bot, a phone and your Wi-Fi. Takes about 5 minutes."

1. "**Plug him in.** He runs a self-check and shows his face. With no Wi-Fi saved he starts his own network, **vizBot-XXXX**. The four characters are his alone." (unchanged fact; true for every bot from 3.13.1 [REL 3.13.1] [FW device_id.h l.33])
2. "On your phone, join **vizBot-XXXX**. Password `12345678`. His setup page should pop up. If it doesn't, open any website." [FW config.h `WIFI_PASSWORD "12345678"`] [ROOT DNS wildcard]. **Edit:** drops `192.168.4.1`.
3. "Tap **Scan Networks**, pick your Wi-Fi, type the password, tap **Connect**." (keep)
4. "Put your phone back on your home Wi-Fi. His own network stays on so he can talk to other bots. Ignore it." (keep) [FW wifi_provisioning.h l.297 "keep AP alive for ESP-NOW"]
5. "Open `http://vizbot-xxxx.local` (same four characters). That's his [web page](/vizbot/web). Bookmark it." (keep)

Callouts (keep both): **2.4 GHz only** · **Name him** (→ `/vizbot/web#wifi`).
New callout (`gift`): "**Got him from Kevin?** He was on Kevin's Wi-Fi, so at your place he starts his own network again. That's expected: do the steps above." [SITE FIXES "It started its own hotspot again"]

Side image: **not `169-connect.png`** (prints a Wi-Fi name and IP). Recapture `Settings › Connect` in the offline state, which shows the hotspot steps and no home network [SITE Setup caption "Offline it shows the hotspot steps"].

### 4.4 Touch screen (`#touch`) and web page (`#web`): pointer cards, kept

- Touch card body: "Gestures, the quick dock, the scene, mood and light sheets, the settings pages, and the sideways layout on CoreS3 and StackChan." (keep)
- Web card body, new: "Every card on his web page: faces, personality, the light show, bedtime, sounds, weather, Wi-Fi, a WLED sign, and StackChan's head and voice."
- Card art: recaptured screens (new eyes), see §6.

### 4.5 Bedtime (`#sleep`, new; from PR52)

Board filter: 1.69, StackChan, vizMini.
- Title: **Bedtime**
- Lead: "He sleeps from 23:00 to 08:00. Eyes shut, a Zzz, no chirps or sayings." [REL 3.13.0]
- Bullets:
  - **Wake him:** press and hold the screen, the top of StackChan's head, or the mini's button. A tap gets a sleepy peek. [REL 3.13.0] [MINI vizmini.ino `TOUCH_LONG_PRESS` "hold to wake"]
  - **Change the hours** on his web page, **Sleep** card, or in Settings › Info on the 1.69 and StackChan. [PR52] [FW touch_ui.h `Bedtime`, `Sleep now`]
  - **Woken at night** he nods off after 10 quiet minutes. Set **Never** to keep him up. [REL 3.13.0] [PR52]
  - **No clock, no bedtime.** In low power, or before he's on Wi-Fi, he doesn't know the time and won't sleep on his own. [REL 3.13.0]

### 4.6 Talk to StackChan (`#voice`, new pointer)

Board filter: StackChan. Pointer card like `#touch`:
- Title: "He can talk. It takes a Mac."
- Body: "Tap the front of his head and ask anything. You need a Mac on the same Wi-Fi and an install link from Kevin."
- CTA: `Set up voice` → `/vizbot/voice`
- Art: `voice-listen.jpg` (recaptured, see §6)

### 4.7 Updating (`#update`, kept, new top)

- Lead, new: "Kevin can send updates to the bots he gave away. To do it yourself, it's one file and about two minutes. Wi-Fi and settings survive it." [REL 3.11.2 "Cloud updates"] [SITE `#update` lead]. Wording depends on Question 2.
- Steps: today's `UPDATE_STEPS` (accurate) [REL 3.13.1 "Which file?"]. Add step 5 for StackChan: "**StackChan:** hold the bottom button about 6 s to switch him fully off, then on, or his head won't move." [every release since 3.7.39 "After updating a Stackchan…"]
- Callouts:
  - keep "First time on this board?" (→ `/vizbot/releases#usb`)
  - new: "**After 3.13.1 his address changes** to his own name, like `vizbot-73b8.local`. Look it up in Settings › Connect." [REL 3.13.1]. Example suffix only; never a full MAC.

### 4.8 Board notes (`#boards`, rewritten: max 5 bullets each, no version history)

Today's notes run to 11 bullets (1.69) and 15 (StackChan), with release numbers inline [SITE BOARDS notes]. Owners need what to do, not when it shipped. History moves to the updates page's release notes.

**The 1.69**
- **Power:** press **PWR** to start. Hold PWR 2 s, or **Power off** in Settings › System. [SITE]
- **Battery:** 0–4 bars on the home screen. Near empty he says "Battery empty" and switches off. [SITE] [BL 10-12-battery]
- **Low power (for wearing him):** hold **Low power** in Settings › System. Wi-Fi off, starts in a second, lasts about 12 h with Kaleido HD. Hold **Full power** to go back. [SITE] [REL 3.12.0]
- **Shake him:** dizzy, or the weather. In low power, a reaction, up to 4 every 2 minutes. [SITE] [REL 3.7.38]
- **Sound and glow:** a buzzer for taps and the odd chirp, never 22:00–08:00. An LED panel inside if yours has one. Both in Settings › Light. [FW bot_mode.h `IDLE_CHIRP_QUIET_FROM 22`, `_TO 8`] [SITE]
- Maker fold ("Adding the LED panel"): 5×5 WS2812B, zig-zag, data on GPIO17 or GPIO3, 5 V. The 8-LED ring from 3.7.11 still lights. [SITE] [PR37] [REL 3.10.1]

**The 1.3** (keep today's 4; replace "Shake for half a second" with plain "Shake him to flip to the weather, and again to flip back.") [SITE]

**CoreS3** (keep today's 2) + "No bedtime on this one." [REL 3.13.0]

**StackChan**
- **His head:** it drifts on its own. Tap the front to talk (or nod, without voice), the back to shake, hold the top 2 s to chill. [SITE] [BR-SAY "How to talk to him"]
- **Chill mode** parks his head for 10 min to 2 h. Head › Chill time. [SITE]
- **Voice:** see [Talk to StackChan](/vizbot/voice).
- **Battery care:** charges to 4.1 V. Low, he parks his head and dims his lights until it recovers. [REL 3.12.0]
- **After any update:** switch him fully off and on (hold the bottom button about 6 s). [REL 3.13.0]

Moved off this page: the 3.12.1 "holds still while your hand is on his head" and 3.12.2 "quiet start" notes. They're release history and need nothing from the owner.

**vizMini** (only if no `/vizbot/mini`): the 5 bullets from §7.

### 4.9 Fixes (`#help`, kept + 4 new + new close)

Keep all of today's `FIXES` with these edits:
- "I can't open vizbot-xxxx.local": drop "like `http://192.168.1.42`". New: "Type the numbers shown under **IP** in Settings › Connect instead." [SITE]
- Move the 3 StackChan brain fixes to `/vizbot/voice#help`. Keep only "head stopped moving after an update" here.

New fixes:
- **"Two of my bots have the same name."** "Bots on firmware before 3.13.1 all called themselves vizBot-1FB8. Update each one and they get their own names. Names you picked stay." [REL 3.13.1]
- **"He's asleep and a tap won't wake him."** (PR52 text, keep) [PR52]
- **"His face looks different from the photos."** "Update him. The eyes changed in October." [REL 3.7.39]
- **"The update page won't take the file."** Merge into today's "Wrong board type" row: "Use the file without `-factory` in its name." [REL 3.13.1 "Which file?"]

New close, replaces "Open an issue on GitHub":
- "**Still stuck?** Text Kevin a photo of the screen." Button: none.
- Small link under it: `Found a bug in the code? GitHub issues →` [SITE `ISSUES_URL`]

---

## 5. Copy: `/vizbot/voice` (new)

**Purpose:** a StackChan owner goes from "he can talk?" to a first answer, and knows what to do when he doesn't.
Same shell as the other reference pages: `DocHero`, TOC, `JumpBar`. No board filter (StackChan only).

### 5.0 Meta + hero

- Title: `Talk to StackChan: vizBot's voice`
- Description: `How to set up vizBot's voice on a StackChan: what you need on the Mac, how to talk to him, things to say, privacy, and fixes.`
- Eyebrow: `voice · StackChan · vizbrain 1.4.0` [BR `__version__`]
- H1: **Talk to StackChan.**
- Lead: "Tap the front of his head and ask. The thinking happens on a Mac on your Wi-Fi."
- Quick cards: `Setting up?` (→ `#start`) · `What can I say?` (→ `#say`) · `He didn't answer` (→ `#help`)

### 5.1 What you need (`#need`)

All five [BR "Before you start"]:
1. **A Mac with Apple silicon** (M1 or newer), macOS 14 or newer, about 4 GB free.
2. **Your StackChan on your Wi-Fi**, on firmware 3.7.31 or newer. Anything current is fine.
3. **The same Wi-Fi for both.** Not a guest network.
4. **Your install link** from Kevin. It's yours, so don't pass it on.
5. **A Claude key** from Kevin. Sometimes with a workspace ID.

### 5.2 Set it up (`#start`)

Lead: "About 20 minutes, mostly downloads (about 1.2 GB)." [BR intro] [BR Step 2]
1. "**Update him** if his web page shows a firmware older than 3.7.31. [How](/vizbot/guide#update)." [BR Step 1]
2. "**Open Terminal** on the Mac and paste the one line from Kevin's email. Press Return." [BR Step 2]. **Never print the link or its format.**
3. "**Answer three questions:** what he should call you, your city, and the key. Nothing shows as you paste the key; that's normal." [BR Step 3]
4. "**Click Allow** when macOS asks if vizbrain may find devices on your network. Without it he can't reach the bot." [BR Step 3]
5. "**Read the checkup.** Every line should start with `[ OK ]`. A `[FAIL]` line says how to fix it." [BR Step 4]

- Line: "It starts by itself every time you log in. Nothing to launch." [BR Step 5]
- Link: `Every step, in detail →` (vizbrain README on GitHub)

### 5.3 How to talk (`#talk`)

[BR-SAY "How to talk to him"]
- **Tap the front of his head**, wait for "Listening...", then talk. Up to 12 seconds. [BR-SAY Limits]
- **He answers** a second or two after you stop. [BR Step 5]
- **When he asks you something**, he beeps and listens. Just answer, up to 3 times in a row.
- **Tap the front again** to stop him mid-answer.
- **The back of his head** makes him shake it. **Holding the top** 2 s is chill mode, which also stops him greeting you.

Media: strip `voice-listen.jpg` → `voice-speak.jpg` (320×240, real screens).

### 5.4 Things to say (`#say`)

Lead: "Say it your own way. These are starters." [BR-SAY]

| What | Try |
|---|---|
| Questions | "Why is the sky blue?" |
| Look something up | "Who won the game last night?" |
| Weather | "Do I need a jacket tomorrow?" |
| See | "What am I holding?" |
| Remember | "Remember that my dog's name is Biscuit." |
| Routines | "Every weekday at 8:30, say good morning with the weather." |
| His head and lights | "Look up at me." "Make your ring purple." |

(7 rows; BR-SAY has 11. Forget, remove a routine and sounds go to a "More" fold.)

If you have… (3 small cards):
- **WLED lights:** "Turn the desk lamp blue." He uses the names from your WLED app. [BR-SAY]
- **Spotify:** "Play some ska." "Like this one." Each new song's cover shows on his screen for 8 seconds, his face small in a corner. Needs the Spotify connector Kevin sets up. [BR-SAY] [REL 3.7.36] [BR-CON]
- **Code questions:** "How do you blink?" He reads his own code and explains. Needs the vizself connector. [REL 3.10.0] [SITE stackchan notes]

Don't list: "Hey vizBot" (not in the owner build [BR-SAY]), anything under "Kevin's lab only" (vizMac) [BR-SAY].

### 5.5 His voice and a bigger speaker (`#sound`)

From the **Brain (voice)** card on his web page [SITE WEB_SECTIONS brain] [REL 3.7.35] [REL 3.7.37]:
- **Speaking voice:** pick from a list, American, British or a mix. He says a sample line in it.
- **Talk through the Mac's speaker:** his voice plays on the Mac's sound output, such as a Bluetooth speaker paired to the Mac. His mouth still moves.
- Why not Bluetooth on him? "His chip only has Bluetooth Low Energy, which can't play audio to a speaker." [SITE stackchan notes]
- Link: `The Brain card →` (`/vizbot/web#brain`)

### 5.6 What leaves your house (`#privacy`)

[BR-PRIV "The short version"]
- **Your voice stays home.** The Mac turns it into text and drops the audio.
- **The text goes to Claude**, with what he remembers about you, so he can answer.
- **His camera** takes a photo when you ask him to look, and when someone walks in. Those go to Claude too. Chill mode stops the walk-in photos. [BR-SAY "He notices you"]
- **Kevin pays,** about 1 to 3 cents an answer, with a daily cap.
- Link: `The full privacy page →` (vizbrain docs, GitHub)

### 5.7 Limits (`#limits`)

[BR-SAY "Limits worth knowing"]
- 12 seconds per question.
- He forgets the conversation after 5 quiet minutes. Things you asked him to remember stay.
- The Mac must be awake.
- A daily spending limit. He says so when he hits it, and is back the next day.
- Don't publish "30 seconds per answer": 3.10.0 says a reply can now run to a minute [REL 3.10.0]. Flagged for the vizbrain docs (audit §6).

### 5.8 If he doesn't answer (`#help`)

Moved from the guide and checked against [BR-TS] [SITE FIXES]:
- **"Can't find my brain."** vizbrain isn't running on the Mac. Log out and in, or run `vizbrain doctor` in Terminal.
- **"Can't reach my brain."** The Mac is asleep, off, or on other Wi-Fi. Wake it. He finds it again within a minute. [BR-TS]
- **"I didn't hear anything."** Tap, wait for **Listening...**, then talk at a normal volume from arm's length. [SITE FIXES]
- **"Hey vizBot" does nothing.** It isn't in your version. Tap his head. [BR-TS]
- **Anything else** he says comes from vizbrain and says what to do. `vizbrain doctor` checks everything. [SITE FIXES]
- Close: "**Still stuck?** Text Kevin what he said."

---

## 6. Media map

**Rule:** copy every still you use into `client/public/images/vizbot/media/` (committed). Stills at 1400 px or 960 px wide; videos as they are. The build log's site copy (`client/public/buildlog/`) is a gitignored sync [kpow_v3 `.gitignore` l.24]. Source for all: `~/projects/kpow-music-makes-content/kpow-buildlog/builds/vizbot/media/`. Every file below was looked at for this deck.

### 6.1 Photos and video

| Where | File | Size | Shows | Use |
|---|---|---|---|---|
| Overview hero + OG | `bots-matrix-hero.mp4` + `.jpg` | 1280×720, 8.7 s / 1600×900 | Two 1.69s in clear cases, new eyes, WLED sign with sprites | **Hero** |
| Family: 1.69 | **SLOT `169-dino-new-eyes`** | — | The lime dino case on the new eyes | Card. Fallback: `board-lcd169.jpg` (old eyes, already on site) |
| Family: 1.3 | `board-lcd13.jpg` (on site) | 720×900 | Two 1.3s as holograms | Card. Old eyes: reshoot when convenient |
| Family: CoreS3 | **SLOT `cores3-spaceman`** | — | The spaceman body, clean background | Card. **No fallback** (see 6.3) |
| Family: StackChan | `mac-speaker-reply.jpg` | 1280×720 | StackChan, new eyes, a speech bubble | Card + §3.5 poster |
| Family: vizMini | `vizzy-demo.jpg` | 1600×900 | Vizzy, the striped yeti, face lit | Card. Caption `Vizzy, a vizMini` |
| §3.3 face | `eyes-before-after.jpg` | 1600×646 | Six faces, old vs new | Main |
| §3.3 face | `eye-lab.jpg` | 1600×1333 | The eye lab | Optional |
| §3.4 party | `party2-crown/feeler/stack.jpg`, `party2-stackchan-stack.jpg` | 480×560, 640×480 | Real party screens | Strip |
| §3.5 voice | `mac-speaker-reply.mp4` | 1280×720, 16 s | StackChan answering through the Mac | Clip |
| §3.5 voice | `voice-listen.jpg`, `code-reading.jpg`, `code-found-it.jpg` | 320×240 | Listening, code mode | Strip (upscale 2× nearest-neighbour) |
| §3.7 pendant | `pendant-striped-case.mp4` + `.jpg` | 1280×720 | 1.69 pendant in hand, new eyes, dock in low power | Clip |
| §3.7 pendant | `lcd169-matrix-5x5.jpg` | 1080×1920 | The inside glow through a clear dome | Second photo |
| §3.8 together | `vizbot-fleet.mp4` (home's copy of `fleet-wled-sign.mp4`) | 1280×720, 15.7 s | Desk of bots, words scroll on the sign | Clip |
| `/vizbot/voice` | `voice-listen.jpg`, `voice-speak.jpg` | 320×240 | Real screens | §5.3 strip |
| Family one-off line | `glizzy-vizzy-dichroic.jpg` | 1080×1920 | Glizzy Vizzy | Optional thumb |

### 6.2 Device screens: recapture all of them on 3.13.1

- Today's 13 touch screens (`/images/vizbot/screens/`) show the old eyes. `169-settings.png` reads `3.3.1`. The 13 web panel shots and `web-full.jpg` are from **3.4.0**: no Party mode, Brain, Sleep or LED Matrix cards.
- **How:** over Wi-Fi, no USB (opening serial resets a 1.69). `GET /debug/screen` returns the last frame as raw RGB565; `GET /debug/touch?g=tap|long|up|down|left|right` drives the UI [FW web_server.h l.2591–2599]. Web panel: headless Chromium at 2×, like PR52's `web-sleep.png`.
- **Capture on a bot named like `vizBot-desk`** and on a guest-free network, or blur. The Connect page, dock pill, WiFi card and Brain card all print a name, address or IP.
- Full list per page: audit §3.3 (touch) and §4.3 (web).

### 6.3 Don't use

| File | Why |
|---|---|
| `screens/169-connect.png` (on site, guide `#setup`) | Prints the home Wi-Fi name and a LAN IP. **Take it down in the next deploy, even before the redo** |
| `web/web-brain.png` (on site, `/vizbot/web#brain`) | Prints a LAN IP and port. **Same** |
| `media/board-cores3.jpg` (on site) and `spaceman-faces.jpg` | A work code editor on the monitor behind the bot |
| `stackchan-hero.jpg`, `stackchan-turn.mp4`, `media/board-stackchan.jpg` (on site) | A state slogan sticker beside the bot hints at the home location. Old eyes too. Use `mac-speaker-reply` instead |
| `cover-face-corner.jpg` | A commercial album cover fills the frame. Fine in the build log; on a product page, use a re-capture with a cover Kevin owns or SLOT it |
| `media/hero.mp4` + `hero-poster.jpg` (today's hero) | Old eyes. Retire |
| `pendant-in-hand.mp4` | Blurry, home interior, old dock look. `pendant-striped-case` replaces it |

---

## 7. vizMini guide (`/vizbot/mini`, only if Question 1 is yes)

**Hero:** eyebrow `vizMini · firmware 0.9.0`; H1 **Meet vizMini.**; lead "A pocket yeti with a black-and-white face and lights inside. One button, and a web page for the rest." [REL 3.13.0] [MINI]

| Section | Copy | Source |
|---|---|---|
| The button | "**Press:** a new face, and the lights change. **Hold 1 second:** the clock and weather. There, **press** flips between them and **hold** goes back to his face." | [MINI "Button"] [MINI touch_input.h `LONG_MS = 1200`] |
| Get him online | "With no Wi-Fi saved he starts **vizMini-XXXX**, no password. Join it, pick your Wi-Fi on the page that pops up. Then he's at `http://vizmini-xxxx.local`." | [MINI "Build & flash"] [MINI web_ui.h `WiFi.softAP(apName)` (no password)] |
| His web page | "Faces, lights, face moves, ferro mode, bedtime, his name." | [MINI "What it does"] |
| Bedtime | "23:00 to 08:00. Eyes shut, screen dim, lights off. **Hold the button** to wake him." | [REL 3.13.0] [MINI vizmini.ino l.670] |
| Updates | "On his page, **⬆ Firmware update**, then the file named `vizmini-c3-v…bin`. Not the `-factory` one." | [MINI "Updating over the air"] [REL 3.13.0] |
| Fix: same name | "Two minis with the same name? Give each a name on his page (System card)." The 3.13.1 unique-name fix didn't reach vizMini | [REL 3.13.1 "vizMini is unchanged"] [MINI device_name.h] |

Ferro mode line for the page: "Now and then the screen turns white and he becomes a black ferrofluid drop for a minute." [MINI "Ferro mode … a 60 s visit every 8–15 min"]

---

## 8. Decisions made (no questions asked)

1. **Owner-first guide.** The gift recipients are the real readers [BL 11-13-vizcloud]. "Ask Kevin" replaces the GitHub CTA, which stays as a small maker link.
2. **`/vizbot/voice` is a page, not a section.** Biggest feature, own setup, own privacy story.
3. **"He" and "StackChan"** everywhere (§1).
4. **No IPs, no install-link format** on any page (§1). Same rule as vizMac.
5. **Board notes lose their version history.** Release numbers stay only where the owner must act ("after 3.13.1 his address changes").
6. **The "new in" banner reads the live release.** Hand-written banners drifted.
7. **"Hey vizBot" is a lab note, not a feature.** Owners don't get it: the wake model isn't shipped, and only the last tapped bot answers today [BR-SAY] [P-MULTI].
8. **"Low power mode" keeps its name** until Kevin renames it to pendant mode.
9. **Hero = `bots-matrix-hero`.** The only clip with new eyes, two bots and the sign together.

---

## 9. Open questions for Kevin

1. **Do vizMinis go out as gifts?** Yes → build `/vizbot/mini` (§7) and add vizMini to the updates page. No → vizMini stays a family card linking to the build log. *(yes / no)*
2. **Do gift bots get updates from VizCloud,** so the guide can say "Kevin sends updates; you don't need to do anything"? *(yes, all / some / no)*
3. **Power facts for §4.2:** how do the 1.3, CoreS3 and vizMini turn on and off, and do the CoreS3 and vizMini have batteries? *(one line each)*
4. **The 3.13.1 release notes print a real MAC address,** and the site renders them. OK to edit the GitHub release to an example like `AA:BB:CC:DD:73:B8`? *(yes / I'll do it)*
5. **Three reshoots** for the family cards: the lime dino and the CoreS3 spaceman on the new eyes, plus a sleeping 1.69 next to a parked StackChan. *(shoot / use fallbacks)*
