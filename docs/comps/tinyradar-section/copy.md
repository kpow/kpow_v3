# tinyradar section: copy deck (two radars, every /tinyradar page)

Status: **copy deck, nothing built.** Content specialist, 2026-12-16.
Quality bar: the vizBot deck (`docs/comps/vizbot-section/copy.md`) and the tinyfun two-device proposal (`docs/comps/tinyfun-section/CONTENT-PROPOSAL.md`). This file owns words, facts, page structure and media picks. Design is the designer's call.
Companion file: `guide-pages-audit.md` (what is stale or wrong on today's five pages, on the radar's own web page, and in the build log).

Checked against: radar repo `main` @ `1753cd1` (PR #33, Dec 11), GitHub releases v1.0.0 and v1.1.0, the build log (17 entries, last Dec 8), and kpow_v3 `feat/tinyradar-redo` @ `569bc05`.

**Read first (3 things that change the build):**

1. **Updates are unsafe today, on both radars. Fix them before (or with) the redo.**
   - **Round radars are offered a step back.** The gift round radars run Kevin's in-between builds, whose version reads like `1.1.0-60-g…` [NOTES, UNVERIFIED on each radar]. The radar's page only understands `1.2.3`-style versions. Anything else counts as "older than the site's", so it offers **1.1.0** (Nov 2) as an update [WEB l.1185–1188 `semver`, `newer`: `if(!y)return true`]. Installing it would remove sleep, eye mode, the self-restart watchdog and the plane proxy, all added after 1.1.0 [GIT `544c6b1` `6ece338` `75840dc` `d983126`].
   - **Touch radars show a false error.** The site's manifest only lists the round file (`s3-4mb`) [MAN]. A 3.5" touch radar looks up `builds["cyd35"]` [FW config.h l.84], finds nothing, and its page says **Can't reach the update site** [WEB l.1199, l.1400]. Its file is built on every release but never copied to the site [WF "Package release files"] [PUB l.37–38].
   - **A 2.8" file installs on a 3.5" (and back).** "Install from a file" only checks the chip type, and both touch boards use the same chip [FW ota.cpp `checkHeader`]. Result on the wrong panel: UNVERIFIED (likely a broken picture, page still reachable).
   - **And a trap for the fix:** 3.5" radars flashed before Dec 11 call themselves `cyd`, the 2.8" id [GIT `9244b3c` config.h l.82 vs `f5b9371`]. Kate's radar was flashed from that era [NOTES]. Never add a `cyd` key to the manifest while one of those is out there.
   → Tag **v1.2.0** from `main`, extend the publish script to copy `cyd35`, and split `/tinyradar/update` into a chooser plus one page per radar (§6). Question 2.
2. **The touch radar is a different thing to use, and its own web page still describes the round one.** No button, no light ring, no looks. It has a map window, a ticket for one flight, a flight card, settings sheets on the screen, three themes and a ship mode [CYDD] [BRD-28]. Its web page says "your radar's round screen" [WEB l.1339]. Its **Look** list sets the round radar's seven looks, which the touch screen doesn't use [WEB l.1340] [FW theme.cpp]. Its **Sleep** card shows a schedule (on, 11 PM to 8 AM) that the touch radar never runs: its screen sleep lives in Settings › Sleep on the screen, off by default [FW main.cpp l.853 `#ifndef CYD_UI_CORE tickSleep()`] [FW settings.cpp l.93–95]. → The touch guide sends owners to the screen for look and sleep (§5). Firmware fix: Question 3.
3. **Two equal radars need names, a picker and safe redirects, and the photos need redoing.**
   - Every page and link out there today means the round radar: the section was built Nov 1, the touch app arrived Nov 28 [BL 11-28]. So old guide URLs redirect to the round pages, and `/tinyradar/update` becomes a chooser (§2.3).
   - Both photos of a finished round radar show the bench radar's map with **KRIC** near the centre, so the home area [SITE `PHOTOS.front`, `PHOTOS.threeQuarter`]. They are today's hero and share card. The only finished-case photo of a touch radar with a map (`cyd-case.jpg`) prints **Richmond** and **Hopewell** around the house icon. Don't use either for the redo (§8.3).
   - The round Settings capture predates Sleep (no Sleep row) [SITE `ui-settings.jpg`] [GIT `544c6b1`]. No photo or capture of a finished touch radar showing planes exists.

---

## Source legend

| Code | Path |
|---|---|
| FW `file` | `~/projects/ESP32-Plane-Radar-main/` on `main` @ `1753cd1`: `include/config.h`, `src/main.cpp`, `src/services/*`, `src/ui/*`, `src/ui/screens/*` (window_screen, flight_card, controls_screen, status_cyd, watch_popover, chart_screen, ship_card, ship_style), `include/services/sleep_schedule.h`, `include/ui/radar_range.h`, `include/ui/led_ring.h`, `include/eye/eye_mode.h` |
| WEB | `web/index.html` (the radar's own web page, embedded in every build) |
| RD | `README.md` ("Which build do I use?") |
| BRD-R / BRD-28 / BRD-35 | `docs/boards/round.md`, `cyd28.md`, `cyd35.md` |
| CYDD | `docs/cyd-design/README.md` (C · Window picked 2026-11-28) |
| PROXY / PRX | `docs/plane-proxy/design.md` / `proxy/route-proxy/README.md` |
| ENC-R / ENC-35 | `enclosure/round-v2/ASSEMBLY.md` / `enclosure/cyd35/ASSEMBLY.md` |
| WF | `.github/workflows/release.yml` |
| REL x.y.z | `gh release view vX.Y.Z -R kpow/ESP32-Plane-Radar` (only v1.0.0 and v1.1.0 exist, both Nov 2) |
| GIT `hash` | a commit on the radar repo's `main` |
| BUILD / BL mm-dd | `kpow-buildlog/builds/radar/build.md` / `log/2026-mm-dd*.md` |
| SITE `name` | `kpow_v3/client/src/content/tinyradar.ts` (constant names) or `client/public/images/tinyradar/` |
| SRV / MAN / PUB / META | `server/routes/tinyradar-routes.ts` / `firmware/tinyradar/manifest.json` / `scripts/publish-tinyradar-firmware.mjs` / `client/src/lib/page-meta.ts` |
| NOTES | Kevin's session notes. Context only: every fact resting on NOTES alone is marked UNVERIFIED |

Where docs and code disagree, code wins. Each case is noted in the audit file §3.

---

## 1. Goal, audiences, voice

| | Curious visitor | Owner (mostly a gift recipient) |
|---|---|---|
| Who | Friends, makers, people from the home page or the build log | Family and friends handed a radar. Not technical. Often on a phone |
| Lands on | `/tinyradar` | A link or card from Kevin, `/tinyradar/update`, or a search for "tinyradar.local" |
| Wants in 10 s | What is it, what are the two kinds, how does it know about planes | Which one do I have, how do I set it up, what is this screen telling me, why is it acting odd |
| Pages | `/tinyradar` | `/tinyradar` picker → `/tinyradar/round…` or `/tinyradar/touch…`, `/tinyradar/update` |

**Voice:** short lines, concrete numbers, sentence case, second person. Max 2 sentences per paragraph, 5 bullets per list. Slackey for H1 and section titles (today's kit). Name things the way the screen does (**Settings**, **Done**, **Quiet skies**).
- Owner pages never say "firmware", "OTA", "CYD", "ESP32", "env", "AIS" or "ADS-B". Use "update", "its web page", "the plane feed", "ships".
- The overview may use real names in a small "how it works" block (adsb.fi, OpenStreetMap).
- The radar is **it** (today's copy does this; keep it).
- "Still stuck?" = "Text Kevin a photo of the screen." Nothing points owners to GitHub (the repo is private [RD]).

**Never on the page:** Wi-Fi names, IPs (except the made-up `192.168.1.40` today's copy uses and the setup address `192.168.4.1`, which the radar itself prints [FW status_cyd.cpp l.137]), MAC addresses, the droplet's address, the status page or its password, home coordinates, and any map of the bench radars' home area (CLAUDE.md "tinyradar").
- `192.168.4.1` stays: unlike vizBot's setup network, the touch radar shows it as a QR card and the round setup page names it as the fallback [FW status_cyd.cpp l.137] [SITE `WIFI_CARDS`].

---

## 2. Information architecture

### 2.1 Names (Question 1)

**Recommended: "tinyradar round" and "tinyradar touch".** URLs `/tinyradar/round` and `/tinyradar/touch`.
- Named for what an owner sees and does first: a round screen with a button, or a screen you touch [FW config.h l.124–126 "CYD: no range button … the touchscreen and BOOT change range"].
- **"touch" covers both touch boards.** The 2.8" and the 3.5" run the same app, scaled [BRD-35 "Same touch UI as the 2.8″"]. So no visitor page needs a size, except one line on the touch update page (§6.3).
- **The 2.8" gets no visitor-facing mention.** It's Kevin's bench board with no case in the repo [BRD-28 "Case: not in this repo"] [RD]. The fact sheet names it once, in a maker footnote.
- Rejected: **"1.0 / 2.0"** (the tinyfun pattern). The touch radar isn't a newer round radar; both are current and both get updates. It would also clash with real version numbers on the update pages ("tinyradar 2.0, version 1.2.0").
- Rejected: **by size** ("1.28-inch", "3.5-inch"). Gift owners don't know the size, and it would split the touch guide in two for one bench board.
- Rejected: **"tinyradar screen"**. Both have screens.
- In running copy: "the round radar" and "the touch radar". In the picker and page heroes: "tinyradar round", "tinyradar touch".

### 2.2 Page map

| URL | Page | Reader | Status |
|---|---|---|---|
| `/tinyradar` | **Overview + picker:** what it is, "Which one is yours?", each radar, ships, sleep, how it works, the cases | Both | **Rewrite** (same URL) |
| `/tinyradar/round` | Round: **set it up** | Owner | **Moved** from `/tinyradar/guide`, small edits |
| `/tinyradar/round/use` | Round: **make it yours** (screen, button, looks, ring, sleep, web page) | Owner | **Moved** from `/tinyradar/use`, + `#sleep` |
| `/tinyradar/round/help` | Round: **fix it** | Owner | **Moved** from `/tinyradar/help`, + 4 fixes |
| `/tinyradar/touch` | Touch: **set it up** | Owner | **New** |
| `/tinyradar/touch/use` | Touch: **make it yours** (map, ticket, flight card, settings, themes, sleep, ships, web page) | Owner | **New** |
| `/tinyradar/touch/help` | Touch: **fix it** | Owner | **New** |
| `/tinyradar/update` | **Which one are you updating?** two cards | Owner | **Rewrite** (same URL), now a chooser |
| `/tinyradar/round/update` | Round updates | Owner | **Moved** from `/tinyradar/update` |
| `/tinyradar/touch/update` | Touch updates | Owner | **New** (two states, §6.3) |

**Sub-nav (labels; the designer owns the look).** Device pages: `overview` · `set up` · `use` · `help` · `updates`, all scoped to that device, plus a small device switch ("round ⇄ touch") next to the wordmark. On `/tinyradar` and `/tinyradar/update`: `overview` · `round` · `touch` · `updates`.
- The `firmware · latest` chip (today's shell) points at the current device's update page, or at the chooser when no device is known.
- Optional: remember the last device viewed (localStorage) to pre-highlight it on both choosers. Still show both (tinyfun's rule).

**Why three pages per device, not one (tinyfun) or one shared guide (vizBot):**
- Shared guide with a filter (vizBot): rejected. Only plug-in, Wi-Fi and location are shared; everything owners touch after that differs. Mixed pages make every fact conditional, and a link or QR can't carry the filter (the tinyfun deck's reason).
- One long page per device (tinyfun): rejected. The round guide already works as three pages Kevin approved in November; the touch content is the same size.
- Shared setup pieces are components, not a shared page: Wi-Fi steps, the location steps (`LOCATION_STEPS`), the `.local` note.

### 2.3 Redirects, anchors, inbound links

Every old URL and anchor must still land. All of them meant the round radar.

| Old | New | How |
|---|---|---|
| `/tinyradar/guide` (`#plugin #wifi #location #done`) | `/tinyradar/round` (same anchors) | Redirect, hash kept |
| `/tinyradar/use` (`#reading #button #looks #ring #line-it-up #page`) | `/tinyradar/round/use` (same anchors) | Redirect, hash kept |
| `/tinyradar/help` (`#setting-up #screen #moved #reset #itself`) | `/tinyradar/round/help` (same anchors) | Redirect, hash kept |
| `/tinyradar/update` (`#latest #updating #safe #usb`) | Chooser stays at this URL; each card carries the hash to `/tinyradar/{round,touch}/update#…` | Chooser, not a redirect: a touch owner must never land on the round file |
| `MOVED_ANCHORS` on `/tinyradar/guide` (`page button looks help reset update`) | Rewrite targets: `page`→`/tinyradar/round/use#page`, `button`→`…/use#button`, `looks`→`…/use#looks`, `help`→`/tinyradar/round/help`, `reset`→`…/help#reset`, `update`→`/tinyradar/update` | Two hops become one |
| `/plane-radar` | `/tinyradar` | Keep (SRV) |
| `/tinyradar/firmware/*`, `/plane-radar/firmware/*` | **Unchanged.** Gift radars read these | Keep both paths and CORS (SRV) |

New anchors:
- `/tinyradar`: `#which #round #touch #ships #sleep #how #gift #cases`
- `/tinyradar/round/use`: `#sleep` (new section)
- `/tinyradar/round/help`: `#eye` `#two-radars` `#update-offered` (new rows)
- `/tinyradar/touch`: `#plugin #wifi #location #done` (same ids as round, so the shared components link the same way)
- `/tinyradar/touch/use`: `#map #ticket #card #settings #themes #sleep #ships #page`
- `/tinyradar/touch/help`: `#setting-up #screen #ships #moved #reset #itself`
- Update pages: `#latest #updating #safe #file` (round keeps `#usb`)

Inbound links that must keep working:
- The build log's `build.md` links "guide: `https://kpow.xyz/tinyradar/guide`" [BUILD front matter]. The redirect covers it.
- The radar's own page reads `https://kpow.xyz/tinyradar/firmware/manifest.json` [WEB l.1182]. It links nothing else on kpow.xyz.
- Server-side meta: add the six new routes to `META` (today it knows five [META l.190–212]).
- Question 1 asks whether any printed card or QR went out with another URL.

### 2.4 Rejected alternatives

- **Keep the round guide at today's URLs and add `/tinyradar/touch…` beside it.** Rejected: one device gets bare URLs and the other a prefix, so the round looks like "the real one".
- **`/tinyradar/guide` as a chooser.** Rejected: a touch owner on a round setup page is harmless (no file to install). Each round page carries "Got the touch one? →" instead.
- **Ships as their own page.** Rejected: it's one switch and one screen on the touch radar. A `#ships` section on the overview and on `/tinyradar/touch/use` is enough.
- **Eye mode as an overview section.** Rejected for now (Question 4): it needs Kevin's remote, so owners can't use it.

---

## 3. Copy: `/tinyradar` (overview + picker)

### 3.0 Meta + share card

- Title: `tinyradar`
- Description: `tinyradar shows the planes flying around your home, live, on a map of your town. Two kinds: a round radar with a light ring, and a touch radar that shows where each flight is going and can watch ships.`
- Share card: **SLOT `og-pair`**, both radars side by side on a demo location (§8.2). Today's `og/tinyradar.jpg` alt describes the round photo with the bench map [META l.60]; replace once shot.

### 3.1 Hero

- H1: **About tinyradar**
- Lead: "tinyradar shows the planes flying around your home right now, on a map of your town, with no antenna and no app."
- Buttons: `Which one do you have?` (→ `#which`) · `Updates` (→ `/tinyradar/update`) · link `How it got built →` (→ `/builds/radar`)
- Under the hero toy: "Both radars show the same planes. Pick a flight:"
- Media: **SLOT `hero-pair`** (both radars, demo location, ring lit). Fallback until shot: `cyd35-case.jpg` is the only clean finished-touch photo, and it shows the start-up wordmark, not planes. Don't fall back to `tinyradar-front.jpg` (bench map, §8.3).

### 3.2 Which one is yours? (`#which`)

- Title: **Which tinyradar do you have?**
- Two photo cards, each linking to its setup page:

| Card | One line | Chips | Button |
|---|---|---|---|
| **tinyradar round** | "A round radar screen with a range button and a ring of lights." | `round screen` · `one button` · `light ring` | `Set it up` → `/tinyradar/round` |
| **tinyradar touch** | "A wide screen you tap, with a map of your town and a ticket that shows where the nearest flight is from and where it's going." | `touch screen` · `flight routes` · `ships too` | `Set it up` → `/tinyradar/touch` |

- Sources: round [BRD-R "a 240×240 round radar scope, a range button and a WS2812 light ring"]; touch [CYDD §1 C · Window] [BL 11-28 "the ticket shows departure and arrival"] [BL 11-29-ships].
- Lines under the cards (true for both): "Both plug in with USB-C and set up from your phone." "Each has its web page at `tinyradar.local`." [RD "Setting one up (any device)"] [FW config.h l.73]
- Button colours: the round's range button cap differs per radar (blue, orange, red, green) [`tinyradar-eyes.jpg`]. Say "range button", not "green button", in owner copy. Today's overview says "One green button." [SITE TinyRadar.tsx l.152]
- Colour key under it: "**Plane colours.** On both radars, a plane's colour shows its height in feet." Then the six bands from `HEIGHT_BANDS`.

### 3.3 The round radar (`#round`)

Mostly today's `SCREEN`, `RADAR_PART`, `HEIGHT_BANDS` and the "One green button" block, re-checked. Edits only:
- Eyebrow: `tinyradar round`
- Title: **The round radar**
- Body: "The round screen shows the planes the way a radar does, with rings, a compass, and each plane's call sign and height." [BRD-R "Radar display"]
- `RADAR_PART` fix: "Brain: an ESP32-S3 Super Mini (4 MB flash, 2 MB PSRAM)" (keep) [BRD-R]. **Not** a Waveshare board: the brief said so, the code says Super Mini + GC9A01 [FW config.h l.238–244].
- `RADAR_PART` "Planes: from adsb.fi's public feed, every 3 seconds" → "Planes: from adsb.fi's public feed, through Kevin's server, every 3 seconds." [GIT `d983126`] [BL 12-03]
- Button block title: **One button.** (was "One green button.")
- Button rows: **Press**: "Shows the next range, farther or closer." **Press and hold**: "Shows its web address." **Asleep**: "Any press only wakes it." [FW config.h l.141, l.149] [BRD-R]
- Link: `The round guide →` (`/tinyradar/round`)
- Media: **SLOT `round-hero`** (§8.2). The drawn `RoundScreen` from the kit works meanwhile.

### 3.4 The touch radar (`#touch`)

- Eyebrow: `tinyradar touch`
- Title: **The touch radar**
- Body: "A map of your town fills the screen, and a ticket along the bottom shows the nearest flight: who it is, where it's from and going, and how high." [CYDD §1 C] [FW window_screen.cpp `drawRoute` "Richmond -> Atlanta"]
- Bullets:
  - **Tap a plane** to put it on the ticket. **Tap the ticket** for its full card: route, height, speed, distance. [FW window_screen.cpp `onTap`] [FW flight_card.cpp]
  - **+ and −** on the map look closer or farther. The ranges match the round radar. [FW window_screen.cpp `kZoomRect`] [FW radar_range.h]
  - **Light, Dusk or Night.** Pick a theme on the screen. Night is soft amber for a dark room. [FW theme.cpp `kNight` `altitude_colors false`] [NOTES "Night (amber)"]
  - **Pick which planes** to show: airliners, cargo, light planes, helicopters, military, gliders. [FW controls_screen.cpp `kChips`]
  - **Ships too.** Switch it to watch boats near the coast. [BL 11-29-ships]
- Link: `The touch guide →` (`/tinyradar/touch`)
- Media: **SLOT `touch-hero`** (finished 3.5" case, Light theme, planes on a demo location). Plus a strip of 3 real screen captures from `/api/screenshot` (480×320 BMP [FW web_server.cpp `handleScreenshot`]): the map with ticket, the flight card, Settings. All on a demo location (§8.2).

### 3.5 Ships (`#ships`)

- Eyebrow: `touch radar only`
- Title: **Ships**
- Body: "Tap the plane count in the corner and pick **Ships** to see a sea chart of the ships nearby, with their names and where they're bound." [FW watch_popover.cpp] [FW ship_card.cpp `BOUND FOR`] [BL 11-29-ships]
- Bullets:
  - **Distances are in nautical miles.** [FW radar_range.h `kShipRangePresets`]
  - **Tap the ship** on the strip for its card: speed, course, where it's bound and when it's due. [FW ship_card.cpp tiles]
  - **Inland?** With no ships in range it says **Calm water**, how far the nearest one is, and offers to go back to planes. [BL 11-29-ships] [FW chart_screen.cpp l.622]
  - **Switching restarts the radar.** [FW watch_popover.cpp "Switching restarts the radar."]
- Media: **SLOT `ships-chart`**, a `/api/screenshot` of ship mode on a demo harbour location. **Not** `ships-strip.jpg` (home-centred, pre-coastline, §8.3).

### 3.6 Sleep (`#sleep`)

- Eyebrow: `both radars`
- Title: **Sleep**
- Two short columns:
  - **Round:** "It goes dark from 11 PM to 8 AM, with the screen, ring and lights off. Press its button to wake it. Change the hours on its web page." [FW sleep_schedule.h `kDefaults = { true, 23 * 60, 8 * 60, 10 }`] [WEB l.1349]
  - **Touch:** "Sleep is off until you turn it on in Settings › Sleep on the screen. Tap the dark screen to wake it for a minute." [FW settings.cpp l.93 `sleep` default false] [FW controls_screen.cpp "Tap the dark screen to wake it for 1 min."]
- No media needed.

### 3.7 How it works (`#how`)

- Title: **How it knows**
- Lead: "It needs no antenna because it reads a public feed of what planes report about themselves."
- Diagram, radar in the middle. Node and edge labels:
  - **Planes in the sky** → **adsb.fi**: `a public feed, built by people with antennas` [RD "Data"]
  - **adsb.fi** → **Kevin's server** → **your radar**: `one request serves every radar in an area` [BL 12-03] [PROXY]
  - **Your phone** → **your radar**: `setup, and the map of your town` [BRD-R "Map underlay: drawn by the web page from OpenFreeMap and uploaded"]
  - Touch only: **route lookup** (`where each flight is from and going`) [RD "Routes: adsbdb"] and **ships** (`aisstream`, through the same server) [RD] [PRX "Ships (AIS)"]
- Facts under it:
  1. **Your location is rounded.** It asks Kevin's server for planes near a rounded-off point, then works out distances from its exact spot itself. [FW plane_proxy.cpp l.120 `lat=%.2f`] [PROXY "rounded to 0.01°"]
  2. **If Kevin's server is down,** it asks adsb.fi directly for a while, then tries the server again. [BRD-R "Feed"] [FW config.h `kPlaneDirectHoldMs`]
  3. **If it gets stuck,** or the planes stop for a long time, it restarts. [FW health.cpp `kLimitMs`, `kFeedStallMs`] [BRD-28 "Self-healing"]
- Small credit line (keep `MAP_CREDIT`), plus "Plane data: adsb.fi. Routes: adsbdb. Ships: aisstream.io. Airports: OurAirports." [RD "Data"]
- Never in this block: the server's address, the status page, the AIS key.

### 3.8 Features (`#gift`)

Title: **Features**. Keep today's `HIGHLIGHTS` 6 cards with these edits [SITE `HIGHLIGHTS`]:
- "A real map of your town": body → "Lakes, rivers and roads, drawn from OpenStreetMap by your phone and saved on the radar." Chips `round: Day, Dusk` · `touch: always`. (The touch map shows in every theme [FW window_screen.cpp `drawMap`].)
- "Set up from a phone": keep. Add: "The touch radar shows a code to scan." [FW status_cyd.cpp `PortalScreen` QR cards]
- "Updates that can't brick it": keep text. Fact holds for both [FW ota.cpp `kProbationUs`].
- "Survives a power cut": keep (both) [FW config.h `kWifiPortalTimeoutSec = 180`].
- "A little cabinet": move to §3.9.
- New 6th card **"Fixes itself"**, icon `power`: "A watchdog restarts it if anything hangs, so it keeps running on its own." [FW health.cpp]. Don't promise months. (12 h soak is the longest logged test [NOTES], UNVERIFIED beyond.)

### 3.9 The cases (`#cases`)

Two columns, one per case. Today's `CASE_FACTS` are stale (audit §1).

| | Round | Touch (3.5") |
|---|---|---|
| Printed parts | 6: body, faceplate, display clip, keyboard, board clamp, button cap [ENC-R l.5, l.39–43] | 3 + the round's keyboard: body, faceplate, wordmark [ENC-35] |
| Screws | 5 [ENC-R l.5] | 6 [ENC-35] |
| Glue | 1 joint (keyboard) [ENC-R] | 2 (keyboard, wordmark) [ENC-35 steps 1–2] |
| Build time | about 10 minutes [ENC-R l.5] | UNVERIFIED |
| Face | round screen, ring, rivets, heading scale [ENC-R] | the same look, widened, with the screen tilted back [ENC-35] [BL 12-08] |
| Cable | USB-C at the back [SITE `CAPTURES.back`] | USB-C on the left side [ENC-35 step 3–4] |

- Lead: "Both cases are printed and screwed together, so they open again." [ENC-R l.7]
- Media: `case-v2-exploded.jpg` (round, on site already as build log media) and `cyd35-case.jpg` (touch, boot screen only, clean).

### 3.10 Guides and updates

- **The round guide** → `/tinyradar/round`: "How to set it up, read the screen and use the light ring."
- **The touch guide** → `/tinyradar/touch`: "How to set it up, read the ticket and switch to ships."
- **Updates** → `/tinyradar/update`: "The newest version for each radar and how to install it."
- **Build log** → `/builds/radar`: "How Kevin built it, from a breadboard to two radars and a ship chart." [BUILD]

**Latest band:** built from the live manifest: `latest · v1.2.0` + its notes + `What's new →` (round or touch update page). Hand-written banners drift (vizBot lesson).

---

## 4. Copy: the round radar's three pages

Today's copy in `content/tinyradar.ts` is accurate for the round radar except where listed here [checked against FW, WEB, `led_ring.cpp` and `status_screens.cpp`, none changed since the site's check except as noted, GIT log `fdd62ad..1753cd1`]. **Kept** = today's copy stays with the edits listed.

### 4.1 `/tinyradar/round`: set it up (was `/tinyradar/guide`)

- Meta: `Set up tinyradar round` · "Plug it in, join it to your Wi-Fi from your phone, then tell it where it is on tinyradar.local."
- Hero: no eyebrow. H1 **Set up tinyradar round**. Lead: "Follow these four steps, then [make it yours](/tinyradar/round/use) or [fix something](/tinyradar/round/help)."
- New small link under the lead: "Got the one with a touch screen? → `/tinyradar/touch`"
- `#plugin` (kept). `PLUGIN_NOTE` keep.
- `#wifi` (kept). `WIFI_NOTE` keep: "Its setup network is weak on purpose" is round-only and true [FW config.h l.110 `kWifiLowTxPower = true`]. Mark it round-only in the shared component.
- `#location` (kept). `LOCATION_STEPS`, `LOCAL_NOTE`, `PASTE_NOTE` keep.
  - `PASTE_NOTE` example `43.0731, -89.4012` is Madison, WI: fine, not a home.
- `#done` (kept). `DONE_CARDS` hrefs change to `/tinyradar/round/use#…`.

### 4.2 `/tinyradar/round/use`: make it yours (was `/tinyradar/use`)

- Hero: no eyebrow. H1 **Make it yours.** (keep)
- `#reading`, `#button`, `#looks`, `#ring`, `#line-it-up` (kept).
  - `BUTTON_ROWS` add a third row: **"While it sleeps"**: "Any press only wakes it." [BRD-R "Asleep (bedtime schedule), any press only wakes the radar."]
- **New `#sleep`** (between `#ring` and `#page`):
  - Title: **Sleep**
  - Lead: "At night it goes dark: screen, ring and lights off, and it stops asking for planes." [WEB l.1349] [FW main.cpp `applySleepChange`]
  - Steps (Crumb: Settings › **Sleep**):
    1. "**Sleep at night** is on, from **11:00 PM** to **8:00 AM**. Change **Bedtime** and **Wake up** to suit you." [FW sleep_schedule.h `kDefaults`] [WEB l.1350–1352]
    2. "**Not on US Eastern time?** Pick yours under **Time zone**. Until you do, it sleeps on Eastern time." [FW clock.h l.14 `kDefaultTz = "EST5EDT…"`] [WEB l.1356] (The round radar doesn't read the time zone from your phone; only the touch one does [FW web_server.cpp l.1167 `#ifdef CYD_UI_CORE /api/tz`].)
    3. "**Woken at night?** Press its button. It goes dark again after **10 minutes** with no presses. Pick 5, 10, 30 minutes or **Till morning**." [WEB l.1353] [FW sleep_schedule.h]
    4. "**Sleep now** and **Wake up now** are at the bottom of the page." [WEB l.1359]
  - Callout: "**Plugged in at night?** It stays awake for the first minute, so you can see it works." [FW main.cpp l.78 `kSleepAfterBootMs = 60000`]
  - Media: **SLOT `round-asleep`** (optional): web page Sleep card capture, real, Wi-Fi name replaced.
- `#page` (kept), with `SETTINGS_MARKS` re-done on a new capture that includes the **Sleep** row (between Light ring and This page) [WEB l.1294–1299 `SECS`]. `SETTINGS_MORE` keep.

### 4.3 `/tinyradar/round/help`: fix it (was `/tinyradar/help`)

- Hero: no eyebrow. H1 **Something's off?** (keep)
- All of today's `HELP_SETUP`, `HELP_SCREEN`, `MOVED_STEPS`, `RESET_STEPS`, `HELP_ITSELF` kept, links re-pointed to `/tinyradar/round…`.
- New rows:
  - `#screen` **"The screen went dark"**: "It's probably asleep. Press its button. To change its hours or turn sleep off: Settings › Sleep. [Sleep](/tinyradar/round/use#sleep)" [WEB l.1349]
  - `#screen` **"It went dark at the wrong time"**: "Its time zone is US Eastern until you change it: Settings › Sleep › **Time zone**." [FW clock.h l.14]
  - `#eye` **"It turned into a big eye"**: "That's a secret. Kevin can switch it on from a remote. It goes back to planes by itself soon after the remote stops." [FW eye_mode.h `kIdleExitMs = 20000`] [BRD-R "secret eye mode"]. A press of the button while the eye is up shows a number: that's its place in the row of eyes, nothing to fix [FW eye_mode.h "a short range-button press steps this radar's slot"]. Wording depends on Question 4.
  - `#two-radars` **"Two radars at home, and tinyradar.local opens the wrong one"**: "Every radar answers to `tinyradar.local`. Use each one's number address instead. Press and hold its button to see it." [FW config.h l.73 `kPortalHostname = "tinyradar"`] (Which one answers is UNVERIFIED; the name clash is in code.)
  - `#update-offered` (on `/tinyradar/round/update`, linked from here) **"It offers an update to an older version"**: only needed until v1.2.0 is published (Read first 1). Copy: "Don't install a version lower than the one it shows under **This radar**. Text Kevin." Drop when v1.2.0 is live.
- Close (new): "**Still stuck?** Text Kevin a photo of the screen." (today's page has no close line).

---

## 5. Copy: the touch radar's three pages

Same kit and section shapes as the round pages. Screens are named the way the radar draws them.

### 5.1 `/tinyradar/touch`: set it up

**Meta:** `Set up tinyradar touch` · "Plug it in, scan the code on its screen, pick your Wi-Fi, then tell it where it is."

**Hero**
- H1: **Set up tinyradar touch**
- Lead: "Follow these four steps, then [make it yours](/tinyradar/touch/use) or [fix something](/tinyradar/touch/help)."
- Small link: "Got the round one? → `/tinyradar/round`"

**`#plugin` plug it in.** Lead: "You need the radar, a USB-C cable, a USB charger and your phone."
- Cards:
  - **Cable in the side.** "USB-C goes into the left side, the other end into any USB charger." [ENC-35 step 3–4]
  - **It wakes up.** "A beam paints **tinyradar** across the screen." [FW config.h `kBootIntroEnabled`] [`cyd35-case.jpg`]
  - **Two codes mean setup.** "The first time, it shows two square codes: **Join Wi-Fi** and **Open setup**." [FW status_cyd.cpp l.136–137]
- Note: "There's no power switch and no button. Leave it plugged in. It remembers your Wi-Fi, location, map and settings when it's unplugged." [ENC-35 "this case has none"] [SITE `PLUGIN_NOTE`]

**`#wifi` Wi-Fi from your phone.** Lead: "Your phone joins the radar's own Wi-Fi network for a minute to tell it your home Wi-Fi."
1. "**Scan code 1, Join Wi-Fi,** with your phone's camera. It joins **TinyRadar-Setup**. It has no password. Or use Settings › Wi-Fi on your phone." [FW status_cyd.cpp l.128 `WIFI:T:nopass`]
2. "**Scan code 2, Open setup.** The setup page opens. Or go to `192.168.4.1`." [FW status_cyd.cpp l.137]
3. "**Pick your home Wi-Fi,** type its password, tap **Connect my radar**. It says **Saved!**" [FW wifi_setup.cpp l.147, l.151]
4. "**Put your phone back on your home Wi-Fi.** The radar says **Connecting to** your network, with three ticks: Wi-Fi, Location, Planes." [FW status_cyd.cpp l.162, l.203]
5. "**About a minute later,** the screen shows **Set your location**, `tinyradar.local` and a code to scan." [FW status_cyd.cpp `AddressScreen`]

Screen key (replaces the round's yellow-screen key; same component):

| Screen | Means |
|---|---|
| Two codes, **Join Wi-Fi** and **Open setup** | Waiting for you to join **TinyRadar-Setup**. |
| **Connecting to …** with a plane circling | Joining your Wi-Fi. [FW status_cyd.cpp l.216] |
| **Set your location** with a code | Online. Next: open `tinyradar.local`, or scan the code. |
| **Couldn't connect** (bad) | "Usually the password. Unplug, plug back in, then join **TinyRadar-Setup** again." [FW status_cyd.cpp l.353–354] |

Note: "It needs a **2.4 GHz** home Wi-Fi: 5 GHz-only networks won't show up." [FW config.h "2.4 GHz only"]. (No "hold your phone near" line: the touch radar's setup network runs at full power [FW config.h l.108 `kWifiLowTxPower = false`].)

**`#location` tell it where it is.** Shared component: today's `LOCATION_STEPS`, `LOCAL_NOTE`, `PASTE_NOTE`, unchanged. Two touch edits:
- Step 1 add: "Or scan the code on the radar's screen."
- `LOCAL_NOTE` "type the number the radar shows under it" holds: the touch screen prints it under "or type" [FW status_cyd.cpp l.256–257].

**`#done` you're done.** Lead: "Give it a few seconds. Planes fill the map, and the ticket shows the nearest one."
- Cards: `Read the ticket` → `/tinyradar/touch/use#ticket` ("Who, from where, to where, how high.") · `Pick a theme` → `#themes` ("Light, Dusk or Night.") · `Watch ships` → `#ships` ("Tap the plane count.")

### 5.2 `/tinyradar/touch/use`: make it yours

**Meta:** `Make tinyradar touch yours` · "Reading the map and the ticket, the flight card, settings on the screen, themes, sleep, ships and its web page."
**Hero:** no eyebrow. H1 **Make it yours.** Lead: "You change most things on the screen, and the map and the rest on its web page."

**`#map` the map.** Lead: "Your home is the house in the middle." [FW window_screen.cpp `drawHouse`]
Numbered marks on a capture (designer places them):
1. **The count.** Top left: how many planes are shown. It also says **Looking…**, **No planes**, **Not set up** or **Offline**. Tap it to switch to ships. [FW window_screen.cpp l.435–453, `kPillTap`]
2. **A plane.** Points the way it flies. Its colour shows its height. In Night they're all one colour. [FW theme.cpp `altitude_colors`] [CYDD §2 altitude ramp]
3. **The picked plane.** Tap a plane: it gets a yellow ring and its call sign, and goes on the ticket. Tap it again to let go. [FW window_screen.cpp `onTap`, `drawBubble`]
4. **The ring label.** The dashed ring's distance, like **16 mi**. [`cyd-case.jpg` shows "16mi"; FW Settings › Map details › Range rings]
5. **+ and −.** Closer or farther. [FW window_screen.cpp `kZoomRect`]
6. **The gear.** Settings. [FW window_screen.cpp `kGearRect`]
- Height key: reuse `HEIGHT_BANDS` (same ramp on both radars [CYDD §2 "shared by all directions, the web page and the S3"]). One fix: `#55db00` → `#52DB00` for the touch screen value; negligible, designer's call.
- Callout: "**Grey planes?** It lost the plane feed for a moment. They turn back to colour when it's back." [FW window_screen.cpp `isStale` → `t.stale`]

**`#ticket` the ticket.** Lead: "The strip along the bottom is a boarding pass for one plane: the nearest, or the one you tapped."
- Left: the airline and flight (**Southwest 2614**), or the call sign when the airline isn't known [FW flight_names.cpp `flightTitle`].
- Under it: **where it's from → where it's going** when the route is known, else the plane type (**Gulfstream G650**) [FW window_screen.cpp `ticketText`, `drawRoute`] [`cyd-case.jpg`].
- Right: its **height in feet**, or **Ground** when it's landed, with an arrow when it's climbing or coming down, and **how far, which way** (**5.2 mi NE**) [FW window_screen.cpp l.470–485, `trend`].
- When there's nothing to show, the ticket says why:

| Ticket says | Means |
|---|---|
| **Quiet skies** · "Last plane 4 min ago" | No planes in range right now. Tap − to look farther. [l.517–525] |
| **Looking for planes** | Just started, or you changed the range. [l.513] |
| **Set your location** | Open `tinyradar.local`. [l.509] |
| **Can't reach plane data** · "Wi-Fi is fine. Trying again in 20 s." | The feed is down. It keeps trying. [l.499–504] |
| **Wi-Fi lost** · "Reconnecting to …" | Your router is off or out of reach. [l.494] |

**`#card` the flight card.** Lead: "Tap the ticket for the whole story." [FW window_screen.cpp l.208–213]
- **Top:** the flight, the plane type, and a **Military** tag when it is one. [FW flight_card.cpp `header`]
- **The route:** airport codes and cities, and a plane on a line showing how far along it is: "**320 mi to go**". [FW flight_card.cpp `routeBlock`]
- **No route?** It says **No flight plan shared**. "Military and private flights often fly without one." [FW flight_card.cpp l.234–236]
- **Six tiles:** Altitude, Climb (or Descent) in ft/min, Speed, Distance, Heading, Squawk. [FW flight_card.cpp l.309–314]
- **Next plane** steps out from the nearest. **X** closes it. It also closes by itself if you leave it. [FW flight_card.cpp `kNext`, `kIdleCloseMs = 30000`]
- Fold "What's a squawk?": "The four-digit code air traffic control gives the plane. 7700 means an emergency." (General knowledge; the touch radar doesn't highlight it [FW: no squawk check in screens]. Keep or cut.)

**`#settings` settings.** Lead: "Tap the gear. Changes show at once, and **Done** saves them." [FW controls_screen.cpp header comment]
Main sheet, top to bottom [FW controls_screen.cpp `drawMain`]:

| Row | What | Default |
|---|---|---|
| **Range** | Closer or farther. The dashed ring shows the distance | 47 mi / 75 km [FW radar_range.cpp l.23] |
| **☀ Low · Mid · High** | Screen brightness | High [FW theme.cpp `getUChar("bright", 2)`] |
| **mi · km** | Distances | set during setup [SITE `LOCATION_STEPS` 3] |
| **☾ Light · Dusk · Night** | The theme (`#themes`) | Light [FW theme.cpp `kLight`] |
| **Map** · **Planes** · **Sleep** | Three more pages | |
| **Phone** (top) | Shows its web address and a code to scan | [FW controls_screen.cpp `phoneButton`] [FW config.h l.149] |

- **Map details:** City names, Airport runways, Planes on the ground and Range rings. All are on except Planes on the ground. [FW controls_screen.cpp l.243–248] [FW settings.cpp l.89–91] [FW radar_range.cpp l.30]
- **Show planes:** "Tap to show or hide each kind of plane." Airliners, Cargo, Light planes, Helicopters, Military, and Gliders, other. All are on. [FW controls_screen.cpp `kChips`] [FW settings.cpp `kAllKinds`]
- **Sleep:** `#sleep`.
- Back arrow returns to the main sheet. In ship mode **Planes** becomes **Watch** and units show **nm** [FW controls_screen.cpp l.170, l.208].
- Known layout bug: on Map details the 4th row (Range rings) runs off the bottom on both boards [BRD-35 "Known bug"]. Don't photograph that sheet until it's fixed, or crop.

**`#themes` themes.** Lead: "Pick a theme on the screen to change the whole screen, map included." [FW theme.cpp] [BL 11-28 "a theme change is a palette swap"]
- **Light:** a daylight map, planes coloured by height. [FW theme.cpp `kLight`]
- **Dusk:** dark blue, planes still coloured by height. [FW theme.cpp `kDusk`]
- **Night:** almost black, everything soft amber. Good for a bedroom. [FW theme.cpp `kNight` `altitude_colors false`]
- Callout (needed until Question 3 is fixed): "**Use the screen, not the web page.** The web page's **Radar screen › Look** list is for the round radar and doesn't change this one."
- Media: three captures side by side, same moment, demo location (`/api/screenshot`).

**`#sleep` screen sleep.** Lead: "It can turn its screen off at night." Crumb: gear › **Sleep**.
1. "Turn on **Sleep at night**. It's off until you do." [FW settings.cpp l.93]
2. "Set **Off at** and **On at** with − and +, in half-hour steps. Out of the box: 11:00 PM and 7:00 AM." [FW controls_screen.cpp `step = ±30`] [FW settings.cpp l.94–95]
3. "**Tap the dark screen** to wake it for a minute." [FW main.cpp `g_wake_until = millis() + 60000`]
- Note: "It needs the time from your phone: if the sheet says **Clock not set yet**, open `tinyradar.local` once." [FW controls_screen.cpp l.329] [WEB l.1574 posts the phone's time zone]
- Note: "It only sleeps on the map. A card or Settings left open keeps the screen on." [FW main.cpp `updateSleep`: `g_home_screen == g_window_screen`]
- Callout (until Question 3): "The web page's **Sleep** card is for the round radar. Set this one on the screen."
- Differs from the round radar: off by default, wakes by tap for 1 minute, no nap setting. Keep both pages separate so nobody reads the wrong one.

**`#ships` ships.** Lead: "Near the coast or a big river, it can watch boats instead of planes." [BL 11-29-ships]
1. "Tap the **plane count** at the top left, or gear › **Watch**." [FW watch_popover.cpp] [FW controls_screen.cpp l.170]
2. "Pick **Ships**. The radar restarts, then shows a sea chart." [FW watch_popover.cpp "Switching restarts the radar."]
3. "Back to planes: the same way, pick **Planes**." 
- What's different in ship mode:
  - **Ranges are in nautical miles.** [FW radar_range.h] [FW radar_range.cpp l.24]
  - **The strip** names the nearest ship, its type, speed and distance. **Tap it** for its card. [BL 11-29-ships]
  - **The ship card:** speed in knots, course, ETA, distance, status such as under way or moored, and where it's bound. **Next ship** steps out. [FW ship_card.cpp l.68–76, l.310–315]
  - **Calm water:** no ships in range. It says how far the nearest is, and offers **Planes**. [BL 11-29-ships]
  - New ships appear more slowly than planes. [FW config.h l.57]
- Callout: "**Map drawn before December?** The web page asks you to **Redraw map** so the chart gets its coastline." [WEB l.643–644]
- Callout: "The web page shows planes only. In ship mode it says **Your radar is watching ships**." [WEB l.640]

**`#page` its web page.** Same as the round's `#page` with these swaps:
- "Open `tinyradar.local`. Or on the radar: gear › **Phone**, and scan the code." [FW controls_screen.cpp `phoneButton`]
- Tabs (`TAB_ROWS`): keep.
- Settings list: **Location**, **Updates**, **Wi-Fi**, **About and help** work the same as on the round radar [WEB `SECS`]. **Radar screen**: Range and units work; Look doesn't (see `#themes`). **Light ring**: not shown, it has none [WEB l.1302 `filter(s=>s[0]!=='ring'||(cfg&&cfg.ring))`]. **Sleep**: see `#sleep`.
- Media: one phone capture of Settings from a touch radar, Wi-Fi name and place replaced (today's capture method [SITE comment "GET only; Wi-Fi name, place, IP and version replaced"]).

### 5.3 `/tinyradar/touch/help`: fix it

**Meta:** `tinyradar touch help` · "Short fixes for tinyradar touch: the setup network, tinyradar.local, no planes, ships, the screen, a new router, restart and factory reset."
**Hero:** no eyebrow. H1 **Something's off?** Lead: "Most problems fix themselves, and update trouble is on [the updates page](/tinyradar/touch/update#safe)."

`#setting-up`
- **"TinyRadar-Setup isn't on my phone"**: "It's only there while the screen shows the two codes. Unplug, plug back in, and scan code 1." [FW status_cyd.cpp `PortalScreen`]
- **"My home Wi-Fi isn't on the setup page"**: keep the round text (2.4 GHz, **Look for networks again**) [FW wifi_setup.cpp l.147].
- **"tinyradar.local won't open"**: "Same Wi-Fi as the radar? Tap the gear, then **Phone**: scan the code or type the number it shows." [FW controls_screen.cpp `phoneButton`] [FW status_cyd.cpp l.256–257]
- **"Two radars at home"**: same row as the round's `#two-radars`.

`#screen`
- **"No planes"**: "**Set your location** on the ticket means it doesn't know where it is yet: [tell it](/tinyradar/touch#location). **Quiet skies** means none are near right now: tap − to look farther." [FW window_screen.cpp l.509, l.517]
- **"The screen went dark"**: "Screen sleep, probably. Tap it: it wakes for a minute. Turn sleep off or change its hours: gear › **Sleep**." [FW main.cpp `onTouchTap`]
- **"It goes dark at the wrong time"**: "It takes the time from your phone. Open `tinyradar.local` once from a phone in your own time zone." [WEB l.1574] [FW web_server.cpp `handleTzPost`]
- **"Taps land in the wrong place, or it acts like it's always being pressed"**: "Unplug it and plug it back in. If it keeps happening, the case may be pressing on the screen: text Kevin." [BRD-35 "Phantom press in the case"] [ENC-35 "Touch gap"]. Keep this owner-safe; no "open the case".
- **"Planes are grey"**: "It lost the plane feed. Nothing to do: they turn back to colour when it's back." [FW window_screen.cpp `isStale`]
- **"Changing the look on the web page does nothing"**: "Pick the theme on the radar: gear, then Light, Dusk or Night." (until Question 3)
- **"No route on the ticket"**: "It's still looking it up, or the flight didn't share one. Military and private flights often don't." [FW flight_card.cpp l.234–236]

`#ships`
- **"It shows ships, I want planes"**: "Tap the ship count, then **Planes**. It restarts." [WEB l.640]
- **"Calm water, no ships"**: "None in range. Tap + for a wider circle, or go back to planes. Inland there may be none at all." [BL 11-29-ships]
- **"The chart has no coastline"**: "Open `tinyradar.local` and tap **Redraw map**." [WEB l.644]
- **"The web page shows no ships"**: "It only shows planes. The radar's screen shows the ships." [WEB l.640]

`#moved`: today's `MOVED_STEPS` + `MOVED_NOTE`, with step 2 → "The radar restarts into setup and shows the two codes." [WEB l.1402 `wifi()` "Restarting into setup…"] [FW status_cyd.cpp l.359 "Wi-Fi reset"]

`#reset`: today's `RESET_STEPS` (same web page [WEB l.1409]), with step 4 → "The screen says **Factory reset**, then starts like new, at [Wi-Fi setup](/tinyradar/touch#wifi)." [FW status_cyd.cpp l.364]

`#itself`: today's `HELP_ITSELF` (both true here [FW config.h l.98] [FW ota.cpp]) + "**It restarted by itself**: if something hangs, or the planes stop for a long time, it restarts. Nothing to do." [FW health.cpp]

Close: "**Still stuck?** Text Kevin a photo of the screen."

---

## 6. Copy: updates

### 6.1 `/tinyradar/update`: chooser

- Meta: `tinyradar updates` · "Which tinyradar are you updating? Each one has its own update."
- H1: **Which one are you updating?**
- Lead: "Each radar has its own update. The other one's won't work on yours."
- Two photo cards (the picker's photos): **tinyradar round** → `/tinyradar/round/update` · **tinyradar touch** → `/tinyradar/touch/update`. Each card shows that radar's latest version from the manifest.
- Line: "Most of the time you don't need this page: your radar's own page offers updates when you open it." [WEB `fw.check()` on Settings › Updates]

### 6.2 `/tinyradar/round/update` (was `/tinyradar/update`)

Today's page and copy, re-checked [WEB l.1179–1258, l.1386–1401]. Changes:
- No eyebrow. H1 **Keep it up to date.** (keep). Lead (keep).
- `#latest` reads `builds["s3-4mb"]` (today's code). Line under the download: "For **tinyradar round** only."
- `INSTALL_STEPS`, `UPDATE_SAFE` keep. `FILE_STEPS`, `FILE_NOTE` keep. `MAKER_STEPS`: update the env name `supermini_s3` → `round` [DOCS "Old env names"]. Keep it folded; it's for makers.
- `UPDATE_FIXES`:
  - Keep the first two.
  - "Older 8 MB radars": keep only if an 8 MB round radar is still out there (UNVERIFIED; build log says six round radars run the proxy build [BL 12-03], which is 4 MB only [BRD-R]). Recommendation: drop it.
  - Add, until v1.2.0 ships: "**It offers a version lower than the one it has.** Don't install it. Your radar is newer than the site. Text Kevin." (Read first 1)
- New `#safe` line (true, matters for the round): "An update keeps your sleep hours, ring, look, range, map and Wi-Fi." [WEB l.1398 "keeps its settings"]

### 6.3 `/tinyradar/touch/update` (new)

Two states, picked from the manifest at render time.

**A. A touch file is published** (`builds["cyd35"]` exists):
- No eyebrow. H1 **Keep it up to date.** Lead: "Updates install from the radar's own web page and keep your settings."
- Steps: today's `INSTALL_STEPS` with step 4 → "The page goes through four steps. The radar's screen says **Updating** and **Please don't unplug the radar.**" [FW status_cyd.cpp l.374] and step 5 → "It restarts once, shows **Update installed**, and checks the new version works, up to 5 minutes." [FW status_cyd.cpp l.387] [FW ota.cpp `kProbationUs`]
- `UPDATE_SAFE`: keep both bullets (same code) [FW ota.cpp]. On the screen a failed one says **Update failed** · "The radar keeps its current version." [FW status_cyd.cpp l.389–390]
- Download file: `tinyradar-cyd35-vX.Y.Z.bin` [WF]. Line under it: "For **tinyradar touch** with the 3.5-inch screen only."
- Small print under the file, for the one 2.8-inch board: "Got the smaller 2.8-inch screen? Text Kevin first." (Only if Question 6 says one exists outside Kevin's bench; otherwise omit.)
- `#file` callout: "Only use the file from this page. A file for another radar can install and leave the screen garbled." [FW ota.cpp `checkHeader` checks the chip only] (outcome UNVERIFIED)

**B. Nothing published yet** (no `cyd35` key):
- H1: **Your radar is up to date.**
- Lead: "There's nothing to download for tinyradar touch yet. When there is, its own web page offers it, and it shows up here."
- Callout: "**Its page says Can't reach the update site?** That's expected for now. Your radar and its internet are fine." [WEB l.1199, l.1400] (Drop once A is live or the firmware says "no update for this radar".)
- No file. Show "Which version do I have? Settings › Updates › **This radar**." [WEB l.1387]

---

## 7. Verified fact sheet

### 7.1 At a glance

| | Round | Touch (3.5") | Source |
|---|---|---|---|
| Screen | 1.28" round, 240×240 | 3.5", 480×320, touch | [BRD-R] [BRD-35] |
| Board | ESP32-S3 Super Mini, 4 MB flash, 2 MB PSRAM | ESP32 (classic), 4 MB flash, no PSRAM | [BRD-R] [BRD-35] |
| Board id (updates) | `s3-4mb` | `cyd35` (built before Dec 11: `cyd`) | [FW config.h l.84–88] [GIT `9244b3c`] |
| Controls | Range button: press = next range, hold 1 s = address for 15 s | Touch: tap, + / −, gear. No button in the case | [FW config.h l.141, l.149] [ENC-35] |
| Lights | Ring of 8 lights + a status light inside | None on the front | [FW config.h `kLedRingCount = 8`, `kStatusLedPin`] |
| Looks / themes | 7 looks (Day, Dusk use the map) | 3 themes: Light, Dusk, Night (map always) | [SITE `LOOKS`] [FW theme.cpp] |
| Map | Drawn by the phone, Day and Dusk only | Drawn by the phone, 480×240, every theme | [BRD-R] [BRD-35] |
| Ranges | 6: 5, 10, 15, 25, 50, 75 km on ring 3 (3, 6, 9, 16, 31, 47 mi). Default 75 km | Same. Ships: 0.5 to 16 nm, default 4 | [FW radar_range.h] [FW radar_range.cpp l.23–24] |
| Plane details on screen | call sign, type, height tag | ticket (airline, route, height, distance) + flight card (6 tiles) | [BRD-R "Aircraft"] [FW flight_card.cpp] |
| Routes | No | Yes, via Kevin's server | [FW config.h `kRouteLookup`] [BL 11-28] |
| Plane filter | No (web page filters the page only) | 6 kinds, on the screen | [FW controls_screen.cpp `kChips`] |
| Ships | No | Yes (Watch switch, restarts) | [BL 11-29-ships] |
| Sleep | On by default, 11 PM to 8 AM, button wakes, back to sleep after 10 min (5/10/30/till morning) | Off by default, 11 PM to 7 AM, tap wakes for 1 min | [FW sleep_schedule.h] [FW settings.cpp] [FW main.cpp] |
| Sleep set where | Web page, Settings › Sleep | On the screen, gear › Sleep | [WEB l.1349] [FW controls_screen.cpp] |
| Time zone | US Eastern until set on the web page | From the phone when the web page opens | [FW clock.h l.14] [WEB l.1574] |
| Setup network | TinyRadar-Setup, no password, weak on purpose | TinyRadar-Setup, no password, full power, 2 QR codes | [FW config.h l.37, l.108–110] [FW status_cyd.cpp] |
| Address | `tinyradar.local` (every radar) | same | [FW config.h l.73] |
| Secret eye mode | Yes (Kevin's remote) | No (stubbed out) | [BRD-R] [BL 11-27] |
| Self-restart | loop 90 s, feed 120 s, web 90 s, no planes 20 min | same | [FW health.cpp l.28–33] |
| Update check | `builds["s3-4mb"]` in the site manifest | `builds["cyd35"]`, not published yet | [WEB l.1198] [MAN] |
| Case | 6 parts, 5 screws, USB-C at the back | 3 parts + keyboard, 6 screws, USB-C left side, face tilted 15° | [ENC-R] [ENC-35] |
| Units out there | 6 [BL 12-03] | Kevin's bench + Kate's + ? (UNVERIFIED, Question 6) | |

Maker footnote (fact sheet only): "The touch app also runs on a 2.8-inch CYD (320×240) on Kevin's bench. Same app, smaller." [BRD-28] [RD]

### 7.2 Shared by both

| Fact | Source |
|---|---|
| Plane feed: adsb.fi through Kevin's server, every 3 s, up to 64 planes; direct to adsb.fi for 10 min after 3 failures | [FW config.h l.66–70, l.275] [FW adsb_client.h l.32] |
| Position sent to the server rounded to 0.01° (~1 km); distances from the exact spot | [FW plane_proxy.cpp l.120] [PROXY] |
| Setup hotspot stays until configured; with a saved network it closes after 3 min and retries the saved one forever (router after a power cut: within ~4 min) | [FW config.h l.89–98] |
| After setup, the address screen stays up to 3 min, until the page opens or a press/tap | [FW config.h `kAddressScreenBootMs = 180000`] |
| Update: new version must be online and running 30 s to confirm; else it rolls back within 5 min | [FW main.cpp l.74] [FW ota.cpp l.26] |
| Update file check: rejects non-firmware, other chips and the USB "full" image; does **not** check the board | [FW ota.cpp `checkHeader`] |
| The radar's page offers any manifest version to a radar whose version isn't `X.Y.Z` | [WEB l.1185–1188] |
| Factory reset erases Wi-Fi, location and map, look, range, units | [WEB l.1409] [SITE `RESET_STEPS`] |
| Web page settings: Overview, Location, Radar screen, Light ring (round only), Sleep, This page, Updates, Wi-Fi, About and help | [WEB l.1294–1299] |

### 7.3 Touch radar screens (exact words)

| Where | Words | Source |
|---|---|---|
| Setup | Join Wi-Fi · TinyRadar-Setup · Open setup · 192.168.4.1 | status_cyd.cpp l.136–137 |
| Connecting | Connecting to {network} · Wi-Fi · Location · Planes (Ships) · Usually under 20 seconds | l.162, l.203, l.216 |
| Address | Set your location / Radar is online · On a phone or laptop on the same Wi-Fi, open tinyradar.local or type {IP} · Scan with your phone · Tap to close | l.246–258 |
| Messages | Couldn't connect · Wi-Fi reset · Factory reset · Updating · Please don't unplug the radar. · Update installed · Update failed · The radar keeps its current version. | l.353–390 |
| Count pill | {n} planes · Updated {t} ago · Offline · No data yet · Not set up · Looking… · No planes | window_screen.cpp l.435–453 |
| Ticket states | Wi-Fi lost · Can't reach plane data · Set your location · Looking for planes · Quiet skies | l.494–525 |
| Flight card | Military · Looking up the route… · No flight plan shared · ALTITUDE · CLIMB/DESCENT · SPEED · DISTANCE · HEADING · SQUAWK · Next plane · Plane out of range | flight_card.cpp |
| Settings | Settings · Phone · Done · Range · Low/Mid/High · mi/km (nm) · Light/Dusk/Night · Map/Planes (Watch)/Sleep | controls_screen.cpp l.180–349 |
| Sub-sheets | Map details · Show planes · Screen sleep · Sleep at night · Off at · On at · Tap the dark screen to wake it for 1 min. · Clock not set yet: open the web page once. | l.243–329 |
| Watch | WATCH · Planes (Aircraft, ADS-B) · Ships (Vessels, AIS, nm) · Switching restarts the radar. | watch_popover.cpp l.136–163 |
| Ships | {n} ships · Looking for ships · Listening for ships · Calm water · Watching for ships nearby · SPEED · COURSE/HEADING · ETA · DISTANCE · STATUS · BOUND FOR · Next ship | chart_screen.cpp, ship_card.cpp |

Note: the Watch card prints "ADS-B" and "AIS" on the screen. Guide copy still says "planes" and "ships".

---

## 8. Media

**Rule:** copy every still you use into `client/public/images/tinyradar/` (committed). The build log's site copy (`client/public/buildlog/`) is a gitignored sync (vizBot deck §6). Source: `~/projects/kpow-music-makes-content/kpow-buildlog/builds/radar/media/`. Every file below was looked at for this deck.

**Demo location rule (new):** every screen capture and every photo of a lit screen is taken with the radar's location set to a **demo spot that isn't anyone's home** (a busy airport city, and a harbour for ships), map redrawn there. Never the bench location. Capture screens with `GET /api/screenshot` (full-panel BMP: 480×320 on the 3.5", 240×240 round [FW web_server.cpp l.849–856]; the API doc still says 240×240 only). It holds the display ~2 s per shot [NOTES], so space them out.

### 8.1 What exists

| File | Size | Shows | Use |
|---|---|---|---|
| `tinyradar-front.jpg`, `tinyradar-three-quarter.jpg` (on site: hero, share card) | 1200×1600 | Round radar, finished, **bench map with KRIC near centre** | **Retire** (§8.3) |
| `tinyradar-walkaround.mp4` + `.jpg` (on site) | 1280×720 | Round radar walkaround | Check the screen frames for the map before reuse; UNVERIFIED |
| `faceplate.jpg`, `case-v2-wiring.jpg`, `case-v2-test-bodies.jpg` (on site) | 1600×1200 / 1200×1600 | Round case parts | Keep for `#cases` |
| `case-v2-exploded.jpg`, `case-v2-hero.jpg`, `case-v2-section.jpg`, `case-v2-back.jpg`, `case-v2-button-recess.jpg` | various | Round v2 CAD renders | `#cases` |
| `cyd35-case.jpg` + `.mp4` (60 s) | 1280×720 | 3.5" in its case, start-up wordmark on screen | `#touch` fallback, `#cases`, touch setup "It wakes up". Check the clip's later frames for a map before use (UNVERIFIED) |
| `tinyradar-eyes.jpg` + `.mp4` (40 s) | 1600×900 | Six round radars in a row as one set of eyes; four case colourways | Build log only, unless Question 4 says show it |
| `droplet-status.jpg` | 1600×1247 | The server's status page | Build log only. Never on product pages |
| Site captures `ui-*.jpg`, `back-usb-c.jpg`, `deck.jpg` | various | Round web page (version 1.1.0), back, deck | Keep `back-usb-c`, `deck`, ring and looks captures. **Recapture `ui-settings.jpg`** (no Sleep row) and `ui-update-ready.jpg` (shows 1.0.0 → 1.1.0) |
| `docs/comps/tinyradar-guide/captures/*` | | Round web page, Nov 1 | Superseded by the above |

### 8.2 What Kevin must shoot (ranked)

| # | Shot | Why |
|---|---|---|
| 1 | **Both radars side by side**, front, same light, lit, demo location | Hero, picker, share card, update chooser |
| 2 | **Touch radar, finished 3.5" case**, Light theme, planes and a full ticket | `#touch`, touch guide heroes |
| 3 | **Round radar, finished**, demo location, ring lit | `#round`, round guide hero (replaces the KRIC photos) |
| 4 | **Screen captures (touch), `/api/screenshot`:** map + ticket, flight card with a route, Settings main, Show planes, Screen sleep, the Watch card, ship chart, ship card, the three themes at one moment, setup codes, Connecting, Couldn't connect | Every touch guide section. Blur nothing: no Wi-Fi name if the radar is online (avoid the **Wi-Fi lost** and **Connecting to** screens, which print the network name [FW window_screen.cpp l.495] [FW status_cyd.cpp l.162], or capture them on a network named for the shoot) |
| 5 | **Phone captures of the web page** from a touch radar (Settings list, Updates) and a round one (Settings list with Sleep, Sleep card) | `#page`, `#sleep`, update pages. Same replace rule as today |
| 6 | **Touch radar, left side** with the USB-C cable in | Touch `#plugin` |
| 7 | Clip, 5 s: tap the ticket → flight card | `#card` (optional) |

FPO slots (add to `SLOTS` in the content file, `src: null` until shot): `heroPair`, `ogPair`, `touchHero`, `roundHero`, `touchSide`, `cardClip`, `shipsChart`, plus today's five (`bootClip`, `ringBeam`, `ringRadarFx`, `ringAmbient`, `updating`; still unshot).

Drawn instead of photographed (designer): a **TouchScreen** kit piece like `RoundScreen`, built from the exact words in §7.3, for the ticket key and the screen key. Same idea as `PhoneMock`.

### 8.3 Don't use

| File | Why |
|---|---|
| `tinyradar-front.jpg`, `tinyradar-three-quarter.jpg` | The round screen shows the bench radar's map with **KRIC** near the centre: the home area. Today's `/tinyradar` hero and `og/tinyradar.jpg`. Replace in the redo (Question 5) |
| `cyd-case.jpg` + `cyd-case.mp4` | 2.8" bench radar: map labelled **Richmond** and **Hopewell** round the house icon. Build log only |
| `ships-strip.jpg` | Home-centred ship chart from the bench, a named tug nearby, pre-coastline. Build log only |
| `docs/cyd-design/*` mockups and `device/*.png` | Mockups use "realistic traffic around downtown Richmond, VA" [CYDD intro]. Not product shots |
| `docs/ship-mode/mockups.html` | Round-radar ship mockups that never shipped (uncommitted) |
| `droplet-status.jpg` | Server internals; the page is password-protected |
| Any web page capture showing **This radar** with a `1.1.0-NN-g…` version | Looks broken to an owner; capture after v1.2.0 |

---

## 9. Decisions made (no questions asked)

1. **Owner-first guides, one set per radar.** Gift recipients are the readers [NOTES "radars go out fresh-flashed to family and friends; they will read the support pages if something looks odd"].
2. **Old URLs go to the round pages; `/update` is a chooser.** Everything published before Nov 28 meant the round radar. A wrong setup page is harmless; a wrong update file isn't.
3. **"Kevin's server", never its address.** The overview explains the proxy in one line; no IPs, hostnames or status page.
4. **The 2.8" is a maker footnote.** Same app; no owner has one (Question 6 confirms).
5. **Range button, not "green button".** The cap colour varies by radar.
6. **No version history on owner pages.** Release numbers appear only on update pages.
7. **Look and Sleep on the touch radar are taught on the screen,** with a callout about the web page, until the firmware fix (Question 3).
8. **No time estimates beyond what the radar says** ("about 2 minutes", "about 30 seconds", "usually under 20 seconds"), all quoted from the firmware or its page.

---

## 10. Open questions for Kevin (ranked)

1. **Names:** "tinyradar round" and "tinyradar touch", at `/tinyradar/round…` and `/tinyradar/touch…`? And did any printed card or QR go out with a URL other than `/tinyradar/guide`? *Recommend: yes to both names; the redirects cover `/tinyradar/guide`.*
2. **Updates:** tag **v1.2.0** from `main`, change `publish-tinyradar-firmware.mjs` to copy `cyd35` too, and publish before the redo ships? Until then gift round radars are offered 1.1.0, a step back. *Recommend: yes, this week. Never add a `cyd` key; first check every 3.5" reports `cyd35` (open its page, Settings › Updates, or `/api/version`), and re-flash Kate's if it says `cyd`.*
3. **Touch radar's web page:** make **Radar screen › Look** and **Sleep** drive the touch screen (or hide them on it), drop "round screen", and say "no update for this radar yet" instead of "Can't reach the update site" when its board isn't in the manifest? *Recommend: yes, in v1.2.0. The guide's callouts come off when it lands.*
4. **Eye mode on the site:** owners can't trigger it, but a gift radar can turn into an eye if Kevin's remote is nearby. *Recommend: one help row on the round help page, no overview section, and the six-eyes photo stays in the build log.*
5. **Photos:** the current hero and share card show the bench map around KRIC. Reshoot shots 1–3 (§8.2) on a demo location, and replace them on the live site even before the redo? *Recommend: yes; swap the hero to a case render or `faceplate.jpg` now.*
6. **How many touch radars are out there, and is any a 2.8"?** *Recommend answer: 3.5" only (Kate's + gifts); the 2.8" stays on the bench, so the touch update page offers one file and no size question.*
