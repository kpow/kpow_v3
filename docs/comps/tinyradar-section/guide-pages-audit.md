# tinyradar section: audit of today's pages, the radar's own page, and the docs

Status: **audit, nothing built.** Content specialist, 2026-12-16. Companion to `copy.md` (same folder; same source codes).
Checked against: radar repo `main` @ `1753cd1`, releases v1.0.0 and v1.1.0, kpow_v3 `feat/tinyradar-redo` @ `569bc05`, build log through Dec 8. Today's content file says it was checked against `fdd62ad` (Nov 2) [SITE header comment].

§1 is the site. §2 is the radar's own web page and update path (firmware work, not site work, but the guide copy depends on it). §3 lists where repo docs and code disagree. §4 is the build log.

---

## 1. Today's five pages

### 1.1 Whole section

| # | Where | Today | Should be | Source |
|---|---|---|---|---|
| S1 | Scope | Round radar only, everywhere | Two radars as equals (copy.md §2) | [BL 11-28] [RD] |
| S2 | Hero + share card photos | `tinyradar-front.jpg`, `-three-quarter.jpg`: bench map, **KRIC** near centre | Reshoot on a demo location | copy.md §8.3 |
| S3 | `/tinyradar/update` | Offers the round `.bin` to anyone | Chooser + one page per radar | copy.md §6 |
| S4 | Content header | "Checked against main fdd62ad (v1.1.0)" | Re-check stamp `1753cd1` | [SITE l.8] |
| S5 | "Plane Radar was its old name" redirects | `/plane-radar` → `/tinyradar`, firmware at both paths | Keep as is | [SRV] |
| S6 | `META` | 5 routes | + 6 new routes, round/touch titles | [META l.190–212] |
| S7 | "Still stuck" | No close line on help | "Text Kevin a photo of the screen." | copy.md §4.3 |

### 1.2 `/tinyradar` (overview)

| # | Today | Problem | Fix |
|---|---|---|---|
| O1 | Lead "a little cabinet with a round radar screen" | Only one of two radars | copy.md §3.1 |
| O2 | "One green button." | Caps are blue, orange, red or green per radar [`tinyradar-eyes.jpg`]; the touch radar has none | "One button." on the round block |
| O3 | `RADAR_PART` "Planes: from adsb.fi's public feed, every 3 seconds" | Now through Kevin's server, direct only as fallback | [GIT `d983126`] [BL 12-03] |
| O4 | `CASE_FACTS` "4 printed parts … 4 M3 screws … about 8 minutes" | ASSEMBLY says 6 printed parts, 5 screws, about 10 minutes (board clamp and button cap added) | [ENC-R l.5] |
| O5 | `HIGHLIGHTS` "A real map … Shown in the Day and Dusk looks" | True for round only; the touch map shows in every theme | copy.md §3.8 |
| O6 | Stat strip "7 looks" | Round only | copy.md §3.1 |
| O7 | No sleep, ships, routes, self-restart | All shipped since Nov 27 | copy.md §3.4–3.7 |
| O8 | No anchors | Nothing to link to | copy.md §2.3 |

### 1.3 `/tinyradar/guide`, `/use`, `/help` (become the round pages)

| # | Today | Problem | Fix |
|---|---|---|---|
| G1 | No sleep anywhere | Round radars sleep 11 PM to 8 AM by default since Nov 27; an owner who sees a dark screen at night has no answer | `/round/use#sleep`, two help rows [FW sleep_schedule.h `kDefaults`] |
| G2 | No time zone | The round radar sleeps on US Eastern until the owner picks a zone | [FW clock.h l.14] |
| G3 | `ui-settings.jpg` + `SETTINGS_MARKS` | No **Sleep** row | Recapture [WEB l.1293–1299] |
| G4 | `ui-update-ready.jpg` | Shows "This radar 1.0.0, 1.1.0 is ready" | Recapture after v1.2.0 |
| G5 | No eye mode | A round radar can turn into an eye near Kevin's remote | Help row (Question 4) [FW eye_mode.h] |
| G6 | `LOCAL_NOTE`, help "tinyradar.local won't open" | Doesn't cover two radars on one network, all named `tinyradar` | `#two-radars` row [FW config.h l.73] |
| G7 | `DONE_CARDS` "Eight lights round the screen" | Fine | Keep |

Facts re-checked and still right for the round radar: hotspot `TinyRadar-Setup` [FW config.h l.37]; weak setup network [l.110]; range presets 5 to 75 km, six, default 75 km [FW radar_range.h, radar_range.cpp l.23]; hold 1 s = address for 15 s [FW config.h l.141, l.149]; ring defaults Breathe, 35 % [FW led_ring.h l.37–38]; ring and status screens unchanged since `fdd62ad` [GIT log]; power-cut retry ~4 min [FW config.h l.98]; update rollback 5 min [FW ota.cpp l.26].

### 1.4 `/tinyradar/update`

| # | Today | Problem | Fix |
|---|---|---|---|
| U1 | One page, round file | Touch owners have no page; a touch owner could download the round file (refused: different chip [FW ota.cpp `checkHeader`], but confusing) | Chooser (copy.md §6.1) |
| U2 | `UPDATE_FIXES` "Older 8 MB radars" | Probably no 8 MB radar left (six round radars on the 4 MB proxy build [BL 12-03]); UNVERIFIED | Drop if none |
| U3 | `MAKER_STEPS` `pio run -e supermini_s3` | Env renamed `round` on Dec 11 | [DOCS "Old env names"] |
| U4 | Manifest notes "Light ring support…" | 1.1.0 notes; fine until v1.2.0 | Publish v1.2.0 |

---

## 2. The radar's own web page and update path (firmware; blocks guide copy)

| # | What | Code | Effect for an owner | Suggested fix |
|---|---|---|---|---|
| W1 | Version compare treats any non-`X.Y.Z` version as older | [WEB l.1185–1188] `newer(a,b)`: `if(!y)return true` | Round radars on Kevin's in-between builds (`1.1.0-NN-g…` [NOTES]) see **Version 1.1.0 is ready** and a dot on Settings. Installing it removes sleep, eye mode, watchdog and the proxy | Tag v1.2.0 (fixes it in practice). Also: never offer a manifest version that is "older or equal by its first three numbers" |
| W2 | Missing board key reads as a network failure | [WEB l.1198–1199, l.1400] | Touch radars say **Can't reach the update site**. "This device needs internet to check." Untrue | Publish `cyd35`; and show "No updates for this radar yet" when the manifest loads but has no key |
| W3 | Release builds 3 images, manifest lists 1 | [WF] [PUB l.37–38] | No touch update possible from the site | Publish script copies `cyd35` too; manifest gets `"cyd35"` |
| W4 | 2.8" files are named `cyd28`, its board id is `cyd` | [WF `cyd28:cyd28`] [FW config.h l.86] | If ever published under `cyd28`, no 2.8" would find it | Name the key `cyd` if a 2.8" is ever published |
| W5 | 3.5" boards built before Dec 11 report `cyd` | [GIT `9244b3c` config.h l.82] | A `cyd` key would offer them the 2.8" image | Never publish `cyd` until every 3.5" reports `cyd35` |
| W6 | File install checks chip, not board | [FW ota.cpp `checkHeader`] | A 2.8" file installs on a 3.5" (outcome UNVERIFIED). The round radar is safe: different chip | Check `kFirmwareBoard` in the app description, like the tinyfun deck suggested for its two consoles |
| W7 | "Radar screen" page on a touch radar | [WEB l.1339–1342] | Says "your radar's round screen"; **Look** shows the round's 7 looks, which the touch screen never uses (it reads `ui::theme`) [FW theme.cpp] | Show Light / Dusk / Night on touch radars (approved for later in Nov [NOTES]) |
| W8 | "Sleep" card on a touch radar | [WEB l.1346–1359] vs [FW main.cpp l.853] | Shows "on, 11 PM to 8 AM" and **Sleep now**; none of it reaches the touch radar, whose screen sleep is set on the device (off by default) | Drive `ui::settings` sleep from the page on touch radars, or hide the card |
| W9 | Map banner | [WEB l.644] "The Day and Dusk looks show a map of your area" | Wrong on touch radars (map in every theme) | Board-aware wording |
| W10 | Setup "Saved!" text | [FW wifi_setup.cpp l.151] "The radar's screen still says Wi-Fi setup?" | The touch setup screen never says "Wi-Fi setup" (it shows two codes) | "Still shows the setup screen?" |
| W11 | Every radar is `tinyradar.local` | [FW config.h l.73] | Two radars on one network clash (which answers: UNVERIFIED) | Optional: a per-radar name, like vizBot 3.13.1 did |

---

## 3. Repo docs that disagree with the code (code wins)

| Doc | Says | Code | Source |
|---|---|---|---|
| `docs/boards/round.md` "Ranges" | 4 presets: 5, 10 (default), 15, 25 km | 6 presets: 5, 10, 15, 25, 50, 75 km; default 75 km (both radars) | [FW radar_range.h `kRangePresets`] [FW radar_range.cpp l.23] |
| `docs/boards/round.md` "Board" | (correct) S3 Super Mini | The brief for this deck said "Waveshare 1.28" round ESP32-S3"; the code is Super Mini + GC9A01 | [FW config.h l.238–244] |
| `docs/web-ui/api.md` l.49 | `/api/screenshot`: 240×240 BMP | Full panel on touch radars (480×320 on the 3.5") | [FW web_server.cpp l.849–856] |
| `docs/boards/round.md` "Controls" | BOOT hold 3 s forgets Wi-Fi | True, but BOOT is inside the case on both radars (the 3.5" case has no button [ENC-35]) | Owner copy uses **Change Wi-Fi…** on the page instead |
| `docs/plane-proxy/design.md` | "Firmware client written … not yet run on a device" | Live on all seven radars since Dec 3 | [BL 12-03] |
| `docs/boards/cyd28.md` "Updates" | OTA from the page "works once kpow.xyz's manifest lists a `cyd` build" | Correct for the 2.8"; the 3.5" needs `cyd35` | [FW config.h l.84] |

---

## 4. Build log (kpow-buildlog, `builds/radar/`)

Not site copy, but the overview links to it and visitors read it next. Flag for the next dev log.

| Where | Says | Now | Source |
|---|---|---|---|
| `build.md` summary | "A desktop ADS-B aircraft scope on a round LCD"; `facts.screen: 1.28in round` | Two radars (round and touch) | [BL 11-28] |
| `build.md` body | "ESP32-S3 Super Mini (8 MB flash)" | 4 MB S3FH4R2 since v1.1.0 | [REL 1.1.0] [BRD-R] |
| `build.md` body | "Data comes from the public adsb.fi opendata API over HTTPS" | Through the plane proxy over plain HTTP; HTTPS direct only as fallback | [BL 12-03] |
| `build.md` body | "a four-print case" | 6 printed parts | [ENC-R l.5] |
| `build.md` links | guide → `kpow.xyz/tinyradar/guide` | Redirects to `/tinyradar/round`; consider linking `/tinyradar` | copy.md §2.3 |
| `log/2026-11-11.md` | "The gift firmware doesn't have it" (eye mode) | In every round build since Nov 27 | [BL 11-27] |
| `media/cyd-case.jpg`, `ships-strip.jpg` | Bench map with town names around home / home-centred chart | Fine in the log by Kevin's call; never on product pages | copy.md §8.3 |
