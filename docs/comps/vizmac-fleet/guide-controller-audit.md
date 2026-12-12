# /vizmac/guide + /vizmac/controller: content audit and copy

Status: **built Dec 12** (pages, `content/vizmac.ts`, `components/vizmac/Remotes.tsx`); was: copy ready. Content specialist, 2026-12-12. Builder reads §0, then §3 (guide) and §4 (remotes page), then §5 (screens).

Build notes (Dec 12):
- Mode key order, top to bottom, checked frame by frame in `key-switches-modes.mp4`: skull cap = Keys, "1" = Now Playing, "2" = Clock, "X" = WLED. So "keys 3 + 4" are the bottom two caps; the page says "the bottom two" and rings them on the Mac drawing.
- `w-phone.png` left out of the Wi-Fi strip: it prints the setup IP (§0.4).
- TOC hue dots not added: the TOC is vizBot's shared component.
- Still to shoot: §5.5 unchanged.
Same family as `/vizmac`: reuse `FleetArt`, `KeyCap`, `Specs`, `DeviceChip`, the hue tokens and `images/vizmac/fleet/`. Quality bar: the tinyfun pages.

---

## 0. Read first (5 decisions, made)

1. **One "remotes" page, not a `/vizmac/mini` route.** `/vizmac/controller` becomes **the remotes page**: desk controller and mini side by side in every section. The mini's differences fit in one column or one "On the mini" line per mode. The route and every anchor stay (`#buttons #shortcuts #modes #kbleds #sleep #keys #np #clock #wled #wifi #pair #update`). New anchors: `#modekeys #mac #mini`.
2. **Tab label `controller` → `remotes`** in `VizMacShell` TABS (href unchanged). Page title in `page-meta.ts` changes too (§4.0).
3. **The desk controller page is three months stale.** It was checked against firmware 9ce756f (Sep 27). Since then: Mac mode, the mode keys, a v2 look, a rebuilt WLED picker, the mini, per-board updates. Every section below is re-checked against desk 6ea2612 and mini dcb1f09. [BUNDLE]
4. **No IPs, even the setup one.** `192.168.4.1` comes off the page. The setup network answers every address, so "open any website" works. [WS l.215-216 `dns.start(53, "*", …)`]
5. **Mini sound levels are not published.** Say what plays, never how loud. [MINI D80] [spec.md §10]

---

## Source legend (new codes on top of copy.md's)

| Code | Path (vizMac repo unless noted) |
|---|---|
| README, GS, MINI §n/Dn, V2, CFG, APP, UIGFX, BUNDLE, BUILD, BL mm-dd, TF2 | as in `copy.md` |
| IN | `firmware/controller/src/input.h` (both boards' button model) |
| AMAC | `firmware/controller/src/app_mac.cpp` |
| AWLED | `firmware/controller/src/app_wled.cpp` |
| ACLK | `firmware/controller/src/app_clock.cpp` |
| MKEYS | `firmware/controller/src/mini/keys.inc` (mini Status rows) |
| WS | `firmware/controller/src/wifisetup.cpp` |
| WEB | `vizmac/web/index.html` (line numbers as of f4d115d) |
| MENU | `vizmac/menubar.py` |
| SITEG | `docs/site/guide.html` (WLED rows added Dec 3-4, commits cb64f09, 4214a13) |
| WPP | `docs/wled-picker-plan.md` |
| MEM | `~/.claude/projects/-Users-kpow-projects-vizMac/memory/vulcan-layered-build.md` |
| CAP | devtool captures from the mini, this pass (§5) |

---

## 1. Stale, wrong or missing facts

### 1.1 `/vizmac/controller` (+ its `vizmac.ts` blocks)

| # | Where | Says now | Should say | Source |
|---|---|---|---|---|
| C1 | Hero H1 | "One knob, four modes." | "A knob or a cross. Same five modes." | [APP `enum Mode` … `M_MAC, MODE_COUNT`] [BL 12-12] |
| C2 | Hero eyebrow / `CONTROLLER_PAGE_FW` | `firmware Sep 27` | `desk controller Dec 04 · mini Dec 12` | [BUNDLE controller.json `6ea2612` "Dec 04", mini.json `dcb1f09` "Dec 12"] |
| C3 | Whole page | Only the first desk controller | Two desk controllers (second has 4 mode keys) and vizMac mini | [BL 10-18] [BL 12-12] |
| C4 | `#buttons` | No mode keys, no chord | Keys 1-4 = Keys / Now Playing / Clock / WLED, on the press, from anywhere and from sleep; 3 + 4 together = Mac | [BL 10-18] [IN l.7-10] [APP `handle()` Key branch] [BL 10-28] |
| C5 | `MODE_PICKER` | "Four cards: Keys, Now Playing, Clock, WLED" | Five cards, + Mac | [APP `MODES[]`] |
| C6 | `MODE_PICKER` | "KO opens the mode" only | Push opens it too, after 0.5 s on Modes or any turn | [BL 10-01] [APP `onTop`, `TOP_PUSH_GUARD_MS 500`] |
| C7 | Section name | "the mode picker" | "Modes" (what every hint and back pill says) | [APP hints `{"push","Modes"}`] [BL 10-14] |
| C8 | No section | Mac mode missing | New `#mac` section | [BL 10-28] [AMAC] [V2 Decisions] |
| C9 | `NP_NOTES` | "No volume here. The keyboard has its own volume knob." | "Volume is in Mac mode." | [BL 10-28] |
| C10 | `WLED_LIST` "All lights" | "KO turns them all off" | KO opens the All lights page; **hold KO** = all on/off | [AWLED `onInput` LIST] [BL 10-28-wled] |
| C11 | `WLED_LIGHT` | Brightness, Light, "Preset › and Effect ›" | Light, Brightness, Preset ›, Effect › (shelves), Palette › (wall), then the effect's own controls. Hold KO anywhere = light on/off | [AWLED `enum Row`, `onLight`] [SITEG Dec 3-4] |
| C12 | WLED, no mention | Shelves, live-try, Favourites/Recent, palette wall, effect controls | Add all five | [BL 12-03] [WPP] [SITEG] |
| C13 | WLED LEDs | "One bar per light" only | List: one bar per light. Light pages: that light's live pixels, folded to 16 × 8. Palette wall: the palette | [BL 12-03] [AWLED `LedPage`] |
| C14 | `WIFI_STEPS` 2 | "go to `192.168.4.1`" | "open any website" (no IPs on the page) | [WS l.215-216] |
| C15 | `WIFI_STEPS` 1 | `vizMac-XXXX` only | Desk `vizMac-XXXX`, mini `vizMac-mini-XXXX` | [CFG `SETUP_AP_PREFIX`] [GS mini step 4] |
| C16 | `UPDATE_STEPS` | "the **Controller** card", one controller | "the **Controllers** card", one row per remote, each against its own board's firmware | [WEB l.531-569] [MINI D67-69] |
| C17 | `BUILDER_NOTES` | Desk only | + mini OTA env, never `-e ota` for the mini, `bundle.py --board mini` | [GS "Updates"] |
| C18 | `KEYS_MENU` Tune › Palette | 23 palettes | 23 palettes + Live; KO on Live rolls a new one when Palette opened on Live | [README Noodle row] [BL 10-08] |
| C19 | `SLEEP` | No mode keys, no mini | A mode key wakes and acts in one press. Desk wakes on the mode's main page, mini on the screen it left | [APP `handle()`] [MINI D33] |
| C20 | `PAIR_SCREENS` "Code rejected" | Knob only | + mini: ▲▼ letter, OK/▶ next slot, ◀ previous slot | [MINI §2, D24, D34] [CAP mini-code] |
| C21 | `ButtonCard` (TOC) | Knob only | Two mini cheat sheets: knob, cross | [IN] |
| C22 | Screens | Pre-v2 mocks everywhere (before Oct 28) | Real v2 desk captures + real mini captures where they exist (§5) | [BL 10-28-look] |
| C23 | `ctl-wled.jpg` on the overview | Shows the on-screen peek | The desk on-screen peek is gone since Dec 3. Don't use this shot on the WLED light-page block | [BL 12-03] [WPP "Preview (changed)"] |
| C24 | `FleetMode` Mac `more` | none ("no Mac section there yet") | `more: "mac"` | this plan |

### 1.2 `/vizmac/guide` (+ its `vizmac.ts` blocks)

| # | Where | Says now | Should say | Source |
|---|---|---|---|---|
| G1 | Hero lead | "The controller has its own page." | "The remotes have their own page." | this plan |
| G2 | `MENU_GROUPS` Palette | "23 palettes. Only for Noodle effects." | 23 palettes, then Live, + "Roll a new Live palette" and "Random palette" | [MENU l.65-74] [README Noodle] |
| G3 | `MENU_GROUPS` Allow… | "Lets the controller and your phone in." | "Lets the remotes and your phone in." | [MENU l.85] |
| G4 | `WEB_EFFECTS` | "23 palettes. Click to switch." | 23 + Live, 🎲 Roll Live, Random | [WEB l.343-356] |
| G5 | `#web` | No Mac card | New "The Mac card" block | [WEB l.203-221, l.615-640] [BL 10-28-look] |
| G6 | `WEB_LIGHTS` | No favourites | + "Favourite effects" row | [SITEG cb64f09] [WEB l.226-231] |
| G7 | `WEB_CONTROLLER` | "The Controller card", one board | "The Controllers card": per-board rows, Controller / vizMac mini | [WEB l.531-569] [MINI D69] |
| G8 | `WEB_CONTROLLER` | No send error | "Can't send to it" → Local Network | [WEB l.555] [BL 10-22] |
| G9 | `#web` | `ShotPlaceholder` "screenshot coming" | Drop it (spec.md §8: no placeholders). Shoot the web UI later (§5.3) | [spec.md §8] |
| G10 | `#controller` pointer | "the four modes" + CSS `ControllerFrame` | "the five modes", art = `ControllerArt` + `MiniArt` | [APP] [spec.md §4 Retire] |
| G11 | `#help` | No permissions list; 3 permissions in the repo docs | 5 permissions incl. Accessibility and Local Network | [GS Permissions] [WEB l.219] [WEB l.555] |
| G12 | `FIXES` | No Mac mode, mini or Local Network fixes | 4 new fixes (§3.5) | [AMAC `drawNoMac`] [WEB] [GS "Updates"] |
| G13 | `FIXES` "controller says…" | Desk only | "A remote says…", both input methods | [MINI §2] |
| G14 | `page-meta.ts` `/vizmac/guide` | "…controller updates…" | + the Mac card, updates for every remote | [WEB] |

---

## 2. Section plans

### 2.1 `/vizmac/guide` (4 sections, same order)

| # | Section | Anchor | Change |
|---|---|---|---|
| 1 | the menu bar app | `#menubar` | Palette row rewrite (G2, G3) |
| 2 | the web UI | `#web` | Drop placeholder. Order: Effects and palettes · The Keyboard card · Wi-Fi access (`#pairing`) · **The Mac card (`#mac-card`, new)** · The Lights card (`#lights`) · **The Controllers card (`#controllers`, renamed)** |
| 3 | the remotes | `#controller` (keep) | Pointer card to the remotes page, two drawings |
| 4 | if something's off | `#help` | **Permissions table (`#permissions`, new)** + fixes in two groups: "On the Mac" (6), "On a remote" (8) |

### 2.2 `/vizmac/controller` → the remotes page (13 sections)

Every section: desk controller first, mini second. The mini part is either a second column (buttons, shortcuts) or one **On the mini** line/callout (mint `--vm-dev-mini` dot + `MiniArt` glyph via `DeviceChip`).

| # | Section | Anchor | New / changed |
|---|---|---|---|
| 1 | buttons | `#buttons` | Two device cards + one side-by-side button table. Sub: **The mode keys** `#modekeys` (new), Shortcuts `#shortcuts` (two columns) |
| 2 | Modes | `#modes` | Renamed, 5 cards, push-opens, mini vertical carousel |
| 3 | Keyboard LEDs | `#kbleds` | + mini steps, glow follows it |
| 4 | sleep | `#sleep` | Two columns + mode keys + mini sleep bar |
| 5 | Keys | `#keys` | Mini main page (live preview), Live palette |
| 6 | Now Playing | `#np` | Volume → Mac mode, mini skip direction |
| 7 | Clock and focus timer | `#clock` | Mini "up = longer", chime |
| 8 | WLED | `#wled` | **Rewrite**: list, All lights page, light page, shelves, palette wall, effect controls |
| 9 | **Mac** | `#mac` | **New** |
| 10 | **Only on the mini** | `#mini` | **New**: glow, sounds, its settings |
| 11 | Wi-Fi setup | `#wifi` (+ `#pair`) | Two network-name patterns, no IP, mini code entry |
| 12 | updates | `#update` | Per board |

TOC = 12 rows. Hue dots on 5-9 (`HUE`), mini glyph on 10.

---

## 3. Final copy: `/vizmac/guide`

### 3.1 Hero

- Eyebrow: `user guide · the Mac side` (keep)
- H1: **Getting going with vizMac.** (keep)
- Lead: "The menu bar app, the web UI and fixes. The remotes have their own page." [this plan]
  Drop the `docs/getting-started.md` line: visitors can't open a private repo. [site rule: no GitHub links]
- Quick cards: keep (skull menu · web UI · Stuck?).

### 3.2 `#menubar`: `MENU_GROUPS` rows that change

| k | v | Source |
|---|---|---|
| Palette (Noodle effects) | "23 palettes, then **Live**: one vizMac makes up. **Roll a new Live palette** makes new colours. **Random palette** picks another, or rolls." | [MENU l.65-74] [README Noodle] [BL 10-08] |
| Allow controller on Wi-Fi | "Lets the remotes and your phone in. Off by default." | [MENU l.85] [README "Wi-Fi access"] |
| New pairing code | "Makes a new one. Every remote needs the new code." | [WEB l.424 "Controllers using the old one will need the new code"] |

Everything else in `MENU_GROUPS` checks out. [MENU l.53-102]

### 3.3 `#web`

Lead (keep), minus the placeholder.

**`WEB_EFFECTS`** (replace bullet 4):
- "**Noodle effects** get a palette grid: 23 palettes plus Live. **🎲 Roll Live** makes a new Live one. **Random** picks for you." [WEB l.343-356]

**The Mac card** `#mac-card` (new SubHead, no Mac-only chip: it shows on phones too [WEB `showMac()` has no local check])

Lead line: "The Mac's volume and media keys, the same ones Mac mode has on the remotes." [WEB l.203-205] [BL 10-28-look]
- "**Volume:** a gauge and a slider. **Mute** next to it." [WEB l.206-213]
- "**Six keys:** dimmer, brighter, previous, play/pause, next, mute." [AMAC `CAPS[6]`] [BL 10-28-look]
- "**The output:** the card names the speaker or headphones playing." [WEB `showMac()` "Output: …"]
- "**3 + 4 on the controller** opens the same thing on the desk." [WEB l.204]

Callout (warn): "**Keys need Accessibility.** Volume and mute work without it. For the other keys: System Settings › Privacy & Security › Accessibility › vizMac. On the Mac, the card has an **Open settings** button." [WEB l.217-220, l.636]

**The Lights card** `#lights` (keep lead and rows; add one row to `WEB_LIGHTS`):
- `{ k: "Favourite effects", v: "Up to 16, for every light. They're the top shelf of Effect on the remotes. Add one from the list, remove one with ×. Stars set on a remote show up here too." }` [SITEG cb64f09] [WPP step 3 "max 16"]
- Lead tweak: "…This card picks which ones the remotes' WLED mode lists, and in which order." [WEB l.224]

**The Controllers card** `#controllers` (renamed SubHead, Mac-only chip stays [WEB l.564]) → `WEB_CONTROLLER`:
- "The firmware this copy of vizMac carries for each board, and its date." [WEB l.566-567]
- "Each remote that's online: **Controller** or **vizMac mini**, and the firmware it runs." [WEB l.533, l.556-557]
- "**Update to …** when vizMac has newer firmware for that board. See [updates](/vizmac/controller#update)." [WEB l.552]
- "**Can't send to it:** vizMac can't reach that remote. Turn on Local Network for vizMac, then restart vizMac." [WEB l.555] [BL 10-22]
- "\"No controller online\": it shows up a few seconds after it connects." [WEB l.570] (keep)

### 3.4 `#controller` pointer

- Section title: **the remotes**
- Pointer title: "The remotes have their own page."
- Body: "Desk controller and mini: every button, the five modes, Wi-Fi setup and updates." [APP] [BL 12-12]
- CTA: "Open the remotes page"
- Art: `ControllerArt keys screen=fleet/ctl-modes-keys.jpg` + `MiniArt screen=fleet/mini-top-np.png`, decorative (`label=""`). Retire `ControllerFrame` here. [spec.md §4]

### 3.5 `#help`

Lead (keep): Logs: `~/Library/Logs/vizMac/vizmac.log` [README]

**Permissions** `#permissions` (new, a `Rows` table, before the fixes). Line above: "macOS asks once for each. All in System Settings › Privacy & Security." [GS Permissions]

| k | v | Source |
|---|---|---|
| Input Monitoring | The keyboard's lighting and your keypresses. | [GS] |
| System Audio Recording | Audio effects, and the Now Playing EQ on the remotes. | [GS] |
| Automation › Spotify, Music | Now Playing: reading and controlling them. | [GS] |
| Accessibility | Mac mode's play, skip and brightness keys. Volume and mute work without it. | [WEB l.217] [BL 10-28] |
| Local Network | Sending the beat to the remotes. | [WEB l.555] [BL 10-22] |

Note under it: "Rebuilt the app? macOS may ask again." [GS]

**Fixes: on the Mac** (keep these 6 as they are): skull ?, permission problem, audio effects don't move, Spotify is closed, kept colours after a crash, another process. [current FIXES, re-checked against README / GS]

**Fixes: on a remote** (8; new or changed marked ✱):

| Title | Body | Source |
|---|---|---|
| ✱ A remote says Finding vizMac | "Open vizMac and turn on **Allow controller on Wi-Fi**. Put the remote on the same Wi-Fi as the Mac. KO or OK searches again." | [CAP mini-find] [PAIR_SCREENS] |
| ✱ A remote says Code rejected | "Enter the code from the skull menu. Desk: turn picks a letter, KO goes on. Mini: ▲▼ picks, OK goes on, ◀ goes back a letter." | [MINI D24] [CAP mini-code] |
| ✱ It's stuck on Joining Wi-Fi | "KO (or OK) opens [Wi-Fi setup](/vizmac/controller#wifi). Use a 2.4 GHz network." | [MINI §2] |
| ✱ Mac mode says Keys need Accessibility | "Turn on vizMac in Privacy & Security › Accessibility. Volume and mute already work." | [AMAC `draw`] [WEB l.217] |
| ✱ Mac mode says Mac not found | "vizMac isn't answering: is the Mac asleep? If it says **Update vizMac on the Mac**, that copy is too old for Mac mode. KO searches again." | [AMAC `drawNoMac`] |
| ✱ The Controllers card says Can't send to it | "Turn on vizMac in Privacy & Security › Local Network, then restart vizMac." | [WEB l.555] |
| ✱ The mini shows up as Controller, with no update | "vizMac was started before it knew the mini. Quit it and open it again." | [GS "Updates"] |
| The LEDs are upside down or swapped | "Desk controller: Keys › Menu › Status › LED panels. Turn each panel until the test pattern is the right way up." | [KEYS callout] (mini has none [MINI D41]) |

### 3.6 Guide meta

`page-meta.ts` `/vizmac/guide` description: "The vizMac menu bar app and web UI: effects and palettes, Wi-Fi access and pairing, the Mac card, WLED lights, updates for every remote, and fixes for common problems." [WEB] [MENU]

---

## 4. Final copy: the remotes page (`/vizmac/controller`)

### 4.0 Meta, shell, hero

- `page-meta.ts` title: `vizMac remotes: desk controller and mini`
- Description: "Every button on the vizMac desk controller and vizMac mini, the five modes (Keys, Now Playing, Clock, WLED, Mac), Wi-Fi setup from your phone, and updates." [APP] [BL 12-12]
- `VizMacShell` tab: `remotes` (href `/vizmac/controller`).
- `vizmac.ts`: replace `CONTROLLER_PAGE_FW` with `REMOTES_PAGE_FW = { controller: "Dec 04", mini: "Dec 12" }` // [BUNDLE controller.json 6ea2612, mini.json dcb1f09]. Header comment l.7-9: "Guide and remotes pages checked Dec 12, 2026 against desk 6ea2612 and mini dcb1f09."
- Hero eyebrow: `the remotes · desk Dec 04 · mini Dec 12`
- H1: **A knob or a cross. Same five modes.**
- Lead: "Two desk controllers and vizMac mini run the same code. Every button, every mode, Wi-Fi setup and updates. The Mac side is in the user guide." [BL 12-12 "switched by a VIZMAC_MINI build flag"]
- Quick cards: "Which button?" → `#buttons` · "New remote?" → `#wifi` "Wi-Fi setup from your phone." · "Updating?" → `#update` "One click in the web UI."
- TOC `ButtonCard` → two small cards, titled with `DeviceChip`:
  - **desk controller:** Turn move · Push back · KO choose · Hold KO shortcut · Hold knob 2 s sleep [IN]
  - **vizMac mini:** ▲▼ move · ◀ back · OK or ▶ choose · Hold OK shortcut · Hold ◀ modes, then sleep [IN mini block]

### 4.1 `#buttons`

Lead: "Three remotes, two kinds. Same meanings on both: move, choose, back, shortcut." [IN header] [BL 12-12]

Two device cards (drawing + `Specs`):

| desk controller | vizMac mini |
|---|---|
| `ControllerArt keys` | `MiniArt` |
| Screen: 2.4", 240 × 320 [CFG] | Screen: 240 × 240 [CFG mini] |
| Controls: a knob you can push, and KO [BL 09-25] | Controls: a cross and OK [MINI §2] |
| Lights: 16 × 8 LEDs on top [BL 09-25] | Lights: one glow LED, and a speaker [MINI §4] [BL 12-12-sound] |
| Two built: the second has four mode keys [BL 10-18] | Was a tinyfun 2.0 game console [BL 12-12] [TF2] |

**The buttons, side by side** (`KeyCap` cells; replaces `CONTROLS` on this page):

| | desk controller | vizMac mini | Source |
|---|---|---|---|
| Move, change | Turn | ▲ ▼ | [IN] [MINI §2] |
| Choose | KO | OK or ▶ | [IN] |
| Shortcut | Hold KO | Hold OK | [IN `KO_HOLD_MS`/`OK_HOLD_MS` 800] |
| Back one level | Push the knob | ◀ | [IN] |
| Straight to Modes | Push a few times, or a mode key | Hold ◀ | [IN `LEFT_TOP_MS 600`] |
| Sleep | Hold the knob 2 s | Keep holding ◀, 2 s | [IN `KNOB_SLEEP_MS`, `LEFT_SLEEP_MS` 2000] |

Under it, two short notes:
- "**On the mini, up means more.** Volume, minutes, brightness, any value you edit. In lists, ▼ is the next row." [MINI §2, D7] [GS "Buttons"]
- "**Hold ▲ or ▼** to repeat. It speeds up after 1.5 s, except volume, which never jumps." [IN mini repeat] [MINI D10]

Callout (keep, widened): "**Read the bottom line.** Every screen ends with what the buttons do right now. The mini draws its cross with the arm you need lit." [MINI D23]

**The mode keys** `#modekeys` (SubHead, + `key-switches-modes.mp4` clip beside it)

Line: "The second desk controller has four keys down its side." [BL 10-18]
- "**One key, one mode:** Keys, Now Playing, Clock, WLED." [BL 10-18] [CFG `PIN_KEY1..4`]
- "**Any screen, even asleep.** One press wakes it and opens the mode." [APP `handle()` "wakes and acts in one press"]
- "**Already there?** The key takes you to that mode's main page. A quick way out of any screen." [BL 10-18]
- "**Keys 3 + 4 together: Mac mode.** A lone 3 or 4 waits 80 ms for its partner, too short to notice." [IN `CHORD_MS 80`] [BL 10-28]

Small print: "The first controller has no keys. Mac is the fifth card in Modes." [BL 10-28] [MEM 10-18 "bare pins float high"]
Builder TBC: the physical top-to-bottom order of the four keys is not written down anywhere. Check it against `controller-sine.jpg` / the clip before drawing numbers on `ControllerArt` keys.

**Shortcuts: hold KO or OK** `#shortcuts` (`SHORTCUTS`, two columns become one: the hold does the same on both)

| k | v | Source |
|---|---|---|
| Keys, main page | Tune: this effect's settings. | [IN] [GS Buttons] |
| Now Playing | Restart the song, and the EQ palette. | [GS Buttons] [current] |
| Clock, timer running or paused | Stop the timer. | [GS Buttons] |
| WLED list | That light on or off. On **All lights**: all of them. | [AWLED `onInput` LIST Hold] |
| A WLED light's page | That light on or off. | [AWLED `onLight` Hold] |
| WLED effect shelf | Star the effect for Favourites. | [SITEG] [BL 12-03] |
| WLED palette wall | Jump to the next group. | [SITEG] [AWLED `onWall` Hold] |
| Mac | The F-row keys. | [AMAC Hold] [GS Buttons] |
| Anywhere else | Nothing. | [current] |

### 4.2 `#modes` (heading **Modes**)

Lead: "The top level. Five modes, and they keep running while you're elsewhere." [APP] [BL 09-27]

`MODE_PICKER` → `MODES_TOP`:
- "Five cards: Keys, Now Playing, Clock, WLED, Mac." [APP `MODES[]`]
- "**Desk:** turn to flip, the LEDs flip with it. KO opens. Push opens too, once you've been there half a second." [BL 10-01] [BL 10-14]
- "**Mini:** ▲▼ slide the cards. Each card plays its own note. OK or ▶ opens." [MINI §3 Modes] [BL 12-12-sound] [APP `onTop` mini note]
- "Each card is live: the effect, the song, the time and timer, the lights, the volume." [APP glances] [CAP]
- "Opens on the page you left. After a restart it starts in the mode you used last." [APP `enterMode`, `uiPrefs "mode"`]
- "Left alone 30 s, Modes opens the card you're on. Inside a mode, 30 s goes back to its main page." [CFG `IDLE_HOME_MS`] [APP l.1669-1673]

Screens: `fleet/ctl-modes-keys.jpg` + `fleet/mini-top-np.png` (+ `comp img/scr/mini-top-keys.png`).

### 4.3 `#kbleds`

Lead (keep): "Each mode draws its own thing on the 16 × 8 LEDs. To show the keyboard's effect there in every mode instead:"
`KBLED_STEPS` (keep, desk) + one line: "**On the mini:** Keys › OK › Keyboard › ▼ to Keyboard LEDs › OK. The glow LED follows the same setting." [MINI §4 "the Keyboard LEDs setting still works"] [CAP mini-keyboard]
Keep: "The focus-timer alert still flashes either way."
Screens: `m-keys-leds*.png` (mocks, desk) + new `mini-keyboard.png` (real).

### 4.4 `#sleep`

Lead: "By hand, or with the Mac."

| | desk controller | vizMac mini | Source |
|---|---|---|---|
| Sleep | Hold the knob 2 s. The push goes back one level first. | Hold ◀. At 0.6 s you're on Modes and the bottom bar fills: **Hold to sleep**. At 2 s it says Sleeping, then goes dark. | [IN] [MINI D25] |
| Wake | Any turn or press. A mode key wakes and opens its mode. | Any button. | [APP `handle()`] [IN] |
| The first press | Only wakes it. | Only wakes it. | [current SLEEP] [IN mini] |
| Wakes on | The mode's main page. | The screen it left. | [MINI D33] |

Bullets under the table (both):
- "**With the Mac:** sleeps when the Mac's screens sleep, lock or start the screen saver. Wakes with the Mac." [APP l.1643-1655]
- "**Woken by hand** while the Mac sleeps, it stays awake until the Mac changes again." [APP]
- "**Other wake-ups:** an update, or the focus timer ending." [APP l.1642]

### 4.5 `#keys`

Lead (keep): "The keyboard's effect. The LEDs show the keyboard, live."
Main page text: "The main page: the effect, its group, where it sits in that group (like **16 of 17**), its palette, and three chips: keyboard, brightness, audio." [CAP ctl-home]
`KEYS_CONTROLS` (keep). One line: "**On the mini:** no LEDs, so the main page draws a live 16 × 8 preview of the effect. ▲▼ change the effect, OK opens the Menu." [BL 12-12] [MINI §3] [CAP mini-keys-live]

The Menu, change the line: "KO (mini: OK) on the main page. Desk: four tiles. Mini: a list of four." [MINI D21]
`KEYS_MENU` rows that change:
- Tune › Palette: "Turn to try each one live. KO chooses. Push goes back to the old one. **Live** is last: open Palette while on Live and KO rolls new colours." [README Noodle] [BL 10-08]
- Status: "Wi-Fi and signal, the Mac, keyboard, firmware date, audio, the remote's address, LED panels. On the mini, Wi-Fi, Glow and Sound come first." [MKEYS l.291-304] [MINI D41]
Callout "LEDs upside down?": prefix "**Desk only.**" [MINI D41]
Screens: `fleet/ctl-home.png` (desk, real) + `mini-keys-live.png` (real, new) · sub-row: `mini-effects.png`, `mini-tune.png`, `mini-palette.png`.

### 4.6 `#np`

Lead, `NP_CONTROLS`, palette steps: keep. [BL 09-27-now-playing]
`NP_NOTES` changes:
- bullet 2 → "Volume is in [Mac mode](#mac)." [BL 10-28]
- add: "**On the mini:** ▼ next song, ▲ the one before. The skip goes once you stop pressing." [MINI D54 "DOWN = next"] [CFG `KNOB_APPLY_MS 350`]
Screens: `fleet/ctl-np.png` (desk, real, paused) + `fleet/mini-np.png`. Keep the `m-np-skip` / `m-np-idle` mocks in the "Other screens" row; drop `m-np-paused` (the real `ctl-np.png` is paused).

### 4.7 `#clock`

Lead, `CLOCK_FACE`, `TIMER_STEPS`: keep. [ACLK]
Add after the steps: "**On the mini:** ▲ makes it longer, ▼ shorter. While it runs, ▲ adds a minute. The dial shows the time as digits too." [MINI D52, D54]
`TIMER_DONE` changes:
- bullet 2 → "Desk: the LEDs flash green for 10 s, then glow dim. Mini: a soft chime. The keyboard flashes green on both." [current] [ACLK l.126] [BL 12-12-sound]
- bullet 4 → "**Turn right / ▲:** +5 min per click. It starts again when you stop." [MINI D54] [ACLK `extendBy`]
Screens: `fleet/ctl-clock.png` (real, timer set to 9 min) + `fleet/mini-clock.png`; keep the run/paused/done mocks.

### 4.8 `#wled` (rewrite)

Lead (keep): "Your WLED lights, the ones you pick on the Mac. The remotes talk to them directly, so this works with the Mac asleep." [BL 09-27-wled]
`WLED_STEPS`: keep, step 3 "On a remote, open WLED. The list follows your picks."

**The list** → `WLED_LIST`:
| k | v | Source |
|---|---|---|
| All lights | KO opens a page for every light at once. **Hold KO**: all on, or all off. | [AWLED LIST] [BL 10-28-wled] |
| A light | KO opens it. **Hold KO** turns it on or off. | [AWLED LIST] |
| Each row shows | Its brightness, Off, or Offline. | [AWLED draw] |
| The LEDs | One bar per light, as tall as it is bright. | [current] |

**A light's page** → `WLED_LIGHT`:
| k | v | Source |
|---|---|---|
| Light | KO switches it on or off. Hold KO does that from any row. | [AWLED `onLight`] |
| Brightness | KO, turn to set it, KO when done. Push undoes. | [AWLED] [SITEG] |
| Preset › | KO opens the list. Turn, then KO applies. You stay on the list to try another. | [SITEG] |
| Effect › | Shelves: Favourites, Recent, Fire & sparks, Waves & noise, Movers, Simple, 2D, Sound, Particles. Opens on the shelf of the effect playing. A to Z inside. | [SITEG cb64f09] [WPP] |
| Palette › | A wall of swatches, grouped by tone: Your colours, Warm, Pink & purple, Cool, Multi, Soft. | [SITEG] [BL 12-03] |
| The effect's own controls | Below Palette, named the way WLED names them, like Cooling or Spark rate. A slider works like Brightness. KO flips a switch. Solid has none. | [SITEG 4214a13] |
| The LEDs | That light's live pixels, folded to 16 × 8. | [BL 12-03] [WPP] |
| Push | Back to the list. | [AWLED] |

**Try before you keep** (SubHead, 3 bullets; this is the big Dec 3 change):
- "**In a shelf:** turning plays each effect on the light. KO keeps it. Push puts the old one back." [BL 12-03] [AWLED hints "Try / Keep / Revert"]
- "**On the wall:** same idea for palettes. A fast spin moves a whole row. Hold KO jumps to the next group." [SITEG] [AWLED `onWall`]
- "**Stars:** hold KO on an effect to add it to Favourites. Recent keeps your last 4." [BL 12-03] [WPP step 3]

**All lights** (one line): "The same rows for every light at once: on/off, brightness, preset, palette, effect. Push on Brightness puts each light back to its own level." [AWLED `onAll`] [BL 10-28-wled]

**On the mini** (callout): "The palette wall is one list, grouped the same way. A light's page shows its live pixels on the screen." [MINI D21, D57, D59]

Callout (keep): "Segments, playlists and settings stay in WLED. Use **Open** in the Lights card." [WEB l.224]
Screens: `fleet/mini-wled.png` (real list). Desk: see §5.2 (the real desk light page is out of date; keep `m-wled-list` mock for the list until recaptured, drop `m-wled-device`/`m-wled-presets` mocks: they show the pre-Dec 3 page).

### 4.9 `#mac` (new, hue `--vm-mac`)

Heading: **Mac** (+ `HueDot` `#5AA9FF`)
Lead: "A remote for the Mac itself: volume, play and pause, and six F-row keys. It works for whatever is playing, browsers too." [BL 10-28] [AMAC]
Line: "Open it from Modes. On the second controller: keys 3 + 4 together." [BL 10-28] [IN]

`MAC_CONTROLS` (GlyphRows, desk):
| glyph | k | v | Source |
|---|---|---|---|
| turn | Turn | Volume. Turn faster for bigger steps. | [AMAC Turn `step = dt<50?4:dt<120?2:1`] |
| ko | KO | Play or pause. | [AMAC Select `press(3)`] |
| ko | Hold KO | The F-row keys. | [AMAC Hold] |
| push | Push | Back to Modes. | [AMAC Back] |

**The F-row** (SubHead) → `MAC_KEYS`:
- "Six keys, as on the Mac: F1 dimmer, F2 brighter, F7 previous, F8 play/pause, F9 next, F10 mute." [AMAC `CAPS`]
- "It opens on Mute, so mute is hold KO, then KO." [AMAC `MUTE_KEY` comment]
- "Turn picks a key, KO presses it, push goes back to volume. It closes by itself after 5 s." [AMAC `KEYROW_IDLE_MS 5000`]
- "Brightness works on the Mac's built-in screen." [V2 Decisions]

Screen line: "Under the gauge: the speaker or headphones playing. The LEDs: a volume bar." [AMAC `draw` `m.output`] [V2 step 2]

**On the mini** (callout): "▲▼ set the volume, 2 points a press. Holding never jumps. Hold OK: the six keys as a list, with their full names." [MINI D10, D57, D62] [BL 12-12 caption]

Callout (warn): "**Keys need Accessibility.** Volume and mute work straight away. Play, skip and brightness need vizMac turned on in Privacy & Security › Accessibility. Until then the screen says so." [AMAC `press()` "mute doesn't"] [WEB l.217]

Small `Rows` "If it says…":
| k | v | Source |
|---|---|---|
| Mac not found | vizMac isn't answering. Is the Mac asleep? KO searches again. | [AMAC `drawNoMac`] |
| Update vizMac on the Mac | That copy of vizMac is too old for Mac mode. | [AMAC `drawNoMac` `old`] |

Screens: `fleet/ctl-mac.png` (desk, real) + `fleet/mini-mac.png`. F-row open: capture later (§5.2).

### 4.10 `#mini` (new: "Only on the mini")

Heading: **Only on the mini** (`DeviceChip id="mini"`)
Lead: "It has no LED panel, but it has a glow and a speaker." [BL 12-12]
- "**The glow:** one LED shows the average colour of the mode's LEDs. Kept dim on purpose. It breathes blue while joining Wi-Fi, and goes off when it sleeps." [MINI §4, D13, D31] [APP `setPulse`]
- "**The sounds:** tinyfun 2.0's menu sounds. A tick as you move, a note for each Modes card, a soft climb when a mode opens, and a chime when a focus timer ends." [MINI D78, D81] [BL 12-12-sound]
- "**Its settings:** Keys › Menu › Status. Wi-Fi, **Glow** and **Sound** sit at the top. OK opens Wi-Fi setup, or switches Glow and Sound." [MKEYS l.291-333]
- "**Power:** USB only." [GS "vizMac mini"]
- Link: "Its first life, as a game console → /tinyfun/2" [TF2]

Never print the sound level or the glow cap number. [MINI D80] [spec.md §10]
Media: `media/mini-modes.mp4` (poster `mini-modes.jpg`) beside the bullets.

### 4.11 `#wifi`

Lead: "A remote joins your Wi-Fi with help from your phone. The first time it starts, it goes straight to this." [WS]
`WIFI_STEPS`:
1. "The screen shows a QR code, a network name and its password. Desk: `vizMac-XXXX`. Mini: `vizMac-mini-XXXX`. XXXX is different on every remote." [CFG `SETUP_AP_PREFIX`] [WS l.196]
2. "Point your phone's camera at it and join. A setup page opens. If it doesn't, open any website." [WS l.174-216]
3. "Pick your Wi-Fi and type its password." (keep)
4. "Optional: type the pairing code from the skull menu. Leave it blank to keep the one it has." (keep)
5. "Tap **Connect**. The screen shows Joining Wi-Fi (up to 15 s), then Connected. KO or OK continues." [CFG `WIFI_RETRY_MS`] [MINI §2]

2.4 GHz callout: "The ESP32-S3 has no 5 GHz radio." (keep; both boards are ESP32-S3 [MINI header])
`WIFI_ERRORS`: keep. Line under it: "KO / OK shows the QR again. Push / ◀ cancels and goes back to the saved network." [MINI §2 mapping]
`WIFI_AGAIN`:
- "Keys › Menu › **Status**, the Wi-Fi row. Desk: turn to it, KO. Mini: it's the first row, OK." [KEYS_MENU] [MKEYS]
- "Or, on the Joining Wi-Fi screen, KO or OK." (keep, widened)

`#pair` Pairing with the Mac: lead keep ("…it looks for vizMac by name. vizMac needs Wi-Fi access on.").
`PAIR_SCREENS` changes:
- Code rejected: "Enter the code from the skull menu. Desk: turn picks a letter, KO goes to the next, KO on the last sends it. Mini: ▲▼ pick, OK or ▶ goes on, ◀ goes back a letter." [current] [MINI D24, D34] [CAP mini-code hint "Letter · Next · Modes"]
- No keyboard: "…KO / OK goes on to Keys anyway. Push / ◀ goes to Modes." [current]
Screens: desk `w-*` mocks (placeholder names, keep, caption "desk controller") + `mini-find.png`, `mini-code.png` (real, new). **Never** a real mini setup QR (§5.4).

### 4.12 `#update`

Lead: "vizMac carries firmware for each board. Updating is one click and about a minute, over Wi-Fi. The remote keeps its Wi-Fi and pairing code." [WEB l.567] [GS "Updates"]
`UPDATE_STEPS`:
1. "On the Mac, open the web UI and find the **Controllers** card." [WEB l.235]
2. "Each remote has a row: **Controller** or **vizMac mini**, with the firmware it runs." [WEB l.556-557]
3. "Click **Update to …** in its row. It only shows when vizMac has newer firmware for that board." [WEB l.552]
4. "Wait: Starting, Sending, then Installing and restarting. The remote shows **Updating**. The desk controller adds a blue bar across its LEDs." [WEB l.545] [current]
5. "**✓ Updated.** The firmware date is in Keys › Menu › Status." [WEB l.548] [current]

Callouts:
- keep "It fails safe." [current]
- keep "Update it once over USB" (text matches the card) [WEB l.550]
- new: "**The mini only takes mini firmware.** vizMac sends each remote its own board's firmware, and the mini refuses anything else." [MINI D16, D68] [GS "Updates"]
- new: "**Mini listed as Controller, no Update button?** That vizMac started before it knew the mini. Quit it and open it again." [GS "Updates"]

`BUILDER_NOTES` (details disclosure), replace with:
- "All from `firmware/controller`, with PlatformIO."
- "**USB:** desk `pio run -t upload`, mini `pio run -e mini -t upload`." [GS mini step 3]
- "**Over Wi-Fi:** desk `pio run -e ota -t upload`, mini `pio run -e mini_ota -t upload`. Never `-e ota` for the mini: that's desk firmware." [GS "Updates"]
- "**Ship it in vizMac:** commit, then `python firmware/controller/tools/bundle.py` (desk) or `… --board mini`, then commit the bundle." [GS "Updates"] [MINI §5]
(Drop "About 30 s" and "uses the pairing code": true, but builders know; keeps the box short.)

### 4.13 Overview hook (`vizmac.ts`)

- `FLEET_MODES` mac: `more: "mac"`; fix its comment ("anchor on /vizmac/controller"). [this plan]
- `Fleet.tsx` link text `Every button and mode →` can stay.

---

## 5. Screens and photos

### 5.1 Rule

Real device captures and real photos first. Pre-v2 mocks (`/images/vizmac/screens/`, before Oct 28) only where no real capture exists, captioned `desk controller · earlier look`. No `ShotPlaceholder` anywhere. [spec.md §8] [BL 10-28-look]

### 5.2 Where each goes

| Section | Desk controller | vizMac mini | Status |
|---|---|---|---|
| Guide `#menubar` | `screens/menubar.png` | | keep |
| Guide `#controller` pointer | `fleet/ctl-modes-keys.jpg` in `ControllerArt` | `fleet/mini-top-np.png` in `MiniArt` | on site |
| `#buttons` | `media/controller-sine.jpg` (photo) | `media/mini-xorcery.jpg` (photo) | on site |
| `#modekeys` | `media/key-switches-modes.mp4` + jpg | | on site |
| `#modes` | `fleet/ctl-modes-keys.jpg` | `fleet/mini-top-np.png`, `comp img/scr/mini-top-keys.png` | copy mini-top-keys to `fleet/` |
| `#kbleds` | `screens/m-keys-leds*.png` (mock) | `comp img/scr/mini-keyboard.png` | **new capture** |
| `#keys` | `fleet/ctl-home.png` | `comp img/scr/mini-keys-live.png`, `mini-tune.png`, `mini-palette.png`, `fleet/mini-effects.png` | **new captures** |
| `#np` | `fleet/ctl-np.png`, mocks `m-np-skip`, `m-np-idle` | `fleet/mini-np.png` | on site |
| `#clock` | `fleet/ctl-clock.png`, mocks set/run/paused/done | `fleet/mini-clock.png` | on site |
| `#wled` | `screens/m-wled-list.png` (mock, list only) | `fleet/mini-wled.png` | desk light page: recapture |
| `#mac` | `fleet/ctl-mac.png` | `fleet/mini-mac.png` | on site |
| `#mini` | | `media/mini-modes.mp4` + jpg | on site |
| `#wifi` / `#pair` | mocks `w-qr`, `w-phone`, `w-join`, `w-done`, `w-fail` | `comp img/scr/mini-find.png`, `mini-code.png` | **new captures** |
| `#update` | none | none | text only |

New captures copy to `client/public/images/vizmac/fleet/` (480 × 480 PNG, no resize).

### 5.3 Captured this pass (mini, Dec 12, devtool `go` / `preview` only, no presses, no settings)

In `docs/comps/vizmac-fleet/img/scr/`, all checked by eye: no Wi-Fi name, password, pairing code, IP, MAC or Mac name.
`mini-keys-live.png` (Keys main page with a live preview), `mini-tune.png`, `mini-palette.png`, `mini-keyboard.png`, `mini-code.png` (placeholder AAAAAA), `mini-find.png`.

### 5.4 Never use

- **The mini's real setup QR** (`preview setup`): its network name ends in the last 4 hex digits of the board's MAC address. Use the desk mock `w-qr.png` (placeholder name). [WS l.196]
- Mini **Status** and **Menu** captures: Wi-Fi name and the Mac's name. [spec.md §8]
- `hero.jpg`, `mac-mode.jpg` (build log): owner's name / a named speaker. [copy.md §4]
- `ctl-wled.jpg` on the WLED light-page block: shows the on-screen peek removed Dec 3. Fine on the overview as "a light". [BL 12-03]

### 5.5 Still to shoot (next time the desk controller is on USB; `devtool.py go …`, check each for network names)

1. WLED light page, Effect shelves, a shelf, the palette wall (all post-Dec 3).
2. Mac mode with the F-row open (needs `in kohold`; it presses nothing until KO).
3. Keyboard page, Clock with a timer running (needs a timer started: ask the user first; it chimes on the mini, flashes on the desk).
4. The web UI on the Mac (Controllers card with both boards, Mac card). Blur the pairing code and every address.
5. The phone's setup page.

---

## 6. Checks for the builder

1. Every new `vizmac.ts` string keeps its `[source]` comment from this file.
2. Search both pages for `four`, `Sep 27`, `mode picker`, `Controller card`, `192.168`: none left.
3. Anchors still resolve: `/vizmac/controller#keys #np #clock #wled #wifi #update`, `/vizmac/guide#lights #pairing #web`; new `#mac #modekeys #mini #controllers #mac-card #permissions`.
4. Lists ≤ 5 bullets except the WLED light table and the two fixes groups (cards, scannable).
5. `npm run build` passes; `npm run check` stays at 23 errors.
