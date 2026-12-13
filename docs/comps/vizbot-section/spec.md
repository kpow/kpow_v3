# /vizbot redesign: "One face, five bodies" (design spec)

Status: **design done, nothing built.** 2026-12-12. Copy source: `copy.md` (the deck) and `guide-pages-audit.md`. Comps (open over `file://` or the `buildlog-comps` server at `/docs/comps/vizbot-section/`):

- `comp.html` · the overview. `?mood=idle|listen|talk|party|sleep` opens the family on a mood, `?still=1` freezes motion.
- `comp-guide.html` · the guide's top half. `?bot=lcd169|lcd13|cores3|stackchan|mini` opens it filtered.
- `comp-voice.html` · the new `/vizbot/voice`. `?talk=listen` opens the toy listening.
- `art.html` · every drawing, every mood, parts ringed. `og.html` · the share card.

Orange dashed **TBC** tags mark what waits on Kevin (Q1-Q5, `copy.md` §9) or on a shoot. Each one is designed for the deck's recommended answer.

---

## 1. The problem and the idea

- `/vizbot` today reads like one 1.69 with notes. vizBot is now **one face on five bodies**: the 1.69 (desk + pendant), the 1.3 hologram, the CoreS3, StackChan (who talks back) and vizMini. The pages show old eyes, a stale version, two screenshots that leak a Wi-Fi name and IPs, and voice buried as bullet 7 of 15.
- **Big idea: the drawing is the system.** One face function (the new eyes from 3.7.39: lids, brows, hearts, spirals) draws into any screen box. Five bodies call it. So one `mood` drives the hero lineup, the face picker, party, bedtime, the guide's chooser, the voice toy and the OG card.
- **The hero is a mood switcher.** Awake / Listening / Talking / Party / Asleep changes all five bots at once. A bot that can't do a mood dims and says why ("no voice", "no bedtime"). That doubles as the honest capability table: voice = StackChan; bedtime = 1.69, StackChan, vizMini; party = all five (vizMini's version is ferro mode).
- **Accent: keep yellow `#FFD23F`.** It is already his speech bubble and version chip, and it sits apart from vizMac periwinkle, tinyfun lime and buildlog purple. The 1.69's lime case would have clashed with tinyfun, so lime stays a board colour, not the accent.

## 2. Page map

### 2.1 `/vizbot` (overview) · `comp.html`

| # | Section | Id | What it does |
|---|---|---|---|
| 0 | Sub-nav (VizBotShell) | | `overview · guide · voice · touch · web · updates`, chip `v3.13.1 · latest`. Phones drop `overview` (wordmark links home) |
| 1 | **Hero** (dark stage) | `top` | Eyebrow, H1 "Hi. I'm vizBot.", lead, 2 CTAs (Meet the family / Got one? Start here), "How it got built →", licence line, one mono stats line, hero clip `bots-matrix-hero` with a Play/Pause button |
| 2 | **The family** (same stage) | `family` | H2 "One face, five bodies.", **mood tabs**, aria-live line, 5 **bot cards** (drawing, name, board, one-liner, tags, link), dashed one-offs strip (Glizzy Vizzy) |
| 3 | Jump bar (sticky) | | Family · Face · Party · Voice · Bedtime · Pendant · How it fits |
| 4 | **The face** | `face` | Faceboard (big face + 6-face picker) beside H2 "25 faces, drawn live", 4 bullets, "how" note, then `eyes-before-after` full width |
| 5 | **Light shows, then a party** (dark) | `party` | Copy + stats; the **party toy** (clear 1.69, Party mode switch, spike chips, "Tap the show"); 4 real party screens + `party-clip` slot |
| 6 | **He talks back** | `voice` | StackChan chip; `mac-speaker-reply` clip + 3 real screens; 5 bullets, chips, "in the lab" note, **Set up voice →** `/vizbot/voice` |
| 7 | **He goes to bed at 11** (night stage) | `sleep` | Copy; the **bedtime toy** (Day 14:00 / Night 23:00, three sleepers, Tap him = peek, Hold to wake = 1 s hold); `sleep-face` slot |
| 8 | **Wear him** | `pendant` | Pendant clip full width, then the 5×5 glow photo + drawn pendant tile; 4 bullets; guide link |
| 9 | **How it fits together** | `together` | Hub (SVG ≥ 900, tree on phones) + 3 numbered fact cards + dark video band "Taking turns on the sign" |
| 10 | **Latest band** (accent fill) | `latest` | `latest · v3.13.1 · Dec 12`, "Real Names", first line of the notes, Release notes → |
| 11 | Go deeper | | Guide · Talk to StackChan · Updates · Build log |

### 2.2 `/vizbot/guide` · `comp-guide.html` (top half comped)

| # | Section | Id | Notes |
|---|---|---|---|
| 0 | DocHero | | Eyebrow `user guide · firmware 3.13.1`, H1 "Getting along with vizBot.", 3 quick cards (→ `#which`, `#update`, `#help`) |
| 1 | **Which one is yours?** | `which` | 5 drawn **pick cards** (`aria-pressed`). Picking one = today's board filter: filter bar, TOC side note, hides sections and rows that don't apply. vizMini card carries TBC Q1 |
| 2 | Turn on and charge | `power` | Table ≥ 900, stacked cards on phones. 1.3 / CoreS3 / vizMini cells are TBC Q3 |
| 3 | Get him online | `setup` | Gift callout, 5 steps (no IPs: "open any website"), 2.4 GHz + Name him callouts, a drawn 1.69 saying `vizBot-XXXX`, slot for the recaptured **offline** Connect screen |
| 4-5 | Touch, web | `touch` `web` | Today's pointer cards, recaptured screens (not comped) |
| 6 | Bedtime | `sleep` | "Applies to" chips; hidden unless the pick has a bedtime |
| 7 | Talk to StackChan | `voice` | Pointer card → `/vizbot/voice`; StackChan only |
| 8-10 | Updating, board notes, fixes | `update` `boards` `help` | Today's components, copy per `copy.md` §4.7-4.9 |

TOC numbers match the section numbers (1-10). Phones get the sticky **Jump to** select instead of the sidebar.

### 2.3 `/vizbot/voice` (new) · `comp-voice.html`

DocHero (`voice · StackChan · vizbrain 1.4.0`, "Talk to StackChan.", 3 quick cards) → `#need` (5 icon cards) → `#start` (5 steps, "starts by itself" callout, README link; **never print the install link or its shape**) → `#talk` (**talk toy**: drawn StackChan + three zone buttons: tap front = listen → answer, tap back = shake, hold top 2 s = chill; then the real listen → answer screens) → `#say` (7-row list + "More" fold + 3 "if you have" cards) → `#sound` (Brain card slot) → `#privacy` → `#limits` → `#help` (5 disclosures, yellow "Still stuck? Text Kevin what he said.").

### 2.4 Touch, web, updates (no comp: copy changes on today's layout)

- **Touch:** eyebrow 3.13.1; Info row gains Bedtime; "CoreS3 and StackChan"; new `#gestures` line "Asleep? Press and hold to wake him. A tap gets a sleepy peek."; recapture 13 screens + new `169-info-sleep.png` (audit §3).
- **Web:** H1 "His web page."; new cards `#sleep` (after `#device`) and `#leds` (after `#brain`); Kaleido HD; Cloud Server row; Brain host "Leave it blank. vizbrain fills it in."; Brain lead points to `/vizbot/voice`; recapture all shots, IPs blurred (audit §4).
- **Updates** (`/vizbot/releases`, tab label `updates`): eyebrow `updates · firmware`; new lead (first sentence TBC Q2); vizMini in the board picker (`?board=vizmini`); StackChan 6 s power-cycle line; vizMini install line (audit §5).

### 2.5 Routes

| URL | Change |
|---|---|
| `/vizbot`, `/vizbot/guide`, `/vizbot/touch`, `/vizbot/web`, `/vizbot/releases` | Same URLs. Every old anchor still lands (`copy.md` §2.2) |
| `/vizbot/voice` | **New** route + page-meta. Add before `/vizbot` in `App.tsx` (wouter first match) |
| `/vizbot/mini` | Only if Q1 = yes (`copy.md` §7). Same DocHero shell; a chooser card, not a tab |

No redirects needed. Inbound links from vizbrain and release notes (`kpow.xyz/vizbot`) keep working.

**Removed:** today's hero video (old eyes), the DinoFrame/LandscapeFrame screen frames on the overview, the "four boards" table, version history inside board notes, `169-connect.png` and `web-brain.png` (take down in the next deploy, even before the redo).

## 3. Mobile first (390 → 768 → 1152 max)

- **Sub-nav:** 5 tabs fit 390 without `overview`. ≥ 768 shows all 6. Version chip stays on the brand row; its hit area is padded to 44 px.
- **Hero:** text, CTAs full width, then the clip. ≥ 900: text left, clip right.
- **Mood tabs:** scroll sideways on phones with a fade on the right edge; 44 px pills. The status line under them says what changed in words.
- **Family:** phones 2 columns, vizMini a full-width row (drawing left). ≥ 1000: 5 across, drawings on one floor.
- **Face:** phones put the words first and the picker after. Face buttons 3 × 2.
- **Party toy:** spike chips become a 4-column grid on phones.
- **Bedtime toy:** three sleepers in one row at 390; two 44 px action buttons side by side.
- **Hub:** phones get a tree (drawing, name, sub, transport pill). ≥ 900 the SVG.
- **Guide chooser:** 2 columns, vizMini a full-width row. ≥ 760: 5 across. Power table becomes stacked cards (`dt` labels shown).
- No hover-only information anywhere. `scroll-margin-top: 132px` on every section.

## 4. Components

### Build new (`components/vizbot/`)

| Component | From | Notes |
|---|---|---|
| `BotArt.tsx` | `art.js` | `<Lcd169 case plates glow>`, `<Lcd13>`, `<CoreS3>`, `<StackChan tilt pan leds>`, `<VizMini lights>`, `<BotFace>`, `<WledSign>`, plus `BotGlyph`. Shared props: `mood`, `expr`, `scene`, `say`, `hl[]`, `still`, `label` |
| `FamilyCards` + `MoodSwitcher` | §2.1 #2 | One `mood` state; data `FAMILY` with `can[]` |
| `FacePicker` | §2.1 #4 | 6 `aria-pressed` buttons → `BotFace expr` |
| `PartyToy` | §2.1 #5 | `role="switch"` + spike chips + tentacle tap |
| `BedtimeToy` | §2.1 #7 | Segmented Day/Night, tap = peek 1.8 s, hold 1 s (pointer + Space/Enter keydown/keyup), aria-live |
| `BotHub` | §2.1 #9 | SVG ≥ 900 / tree below; reuses `MacArt` from vizmac `FleetArt.tsx` |
| `WhichBot` | §2.2 #1 | Drives today's `FilterBox` state; replaces its select on the guide |
| `PowerTable` | §2.2 #2 | Table/cards from one data list |
| `TalkZones` | §2.3 | StackChan + 3 zone buttons; highlights the part on focus/hover |
| `LatestBand` | §2.1 #10 | Reads the live release like `VersionChip` |

### Reuse

`DocHero`, `Toc`, `JumpBar` (select), `FilterBox`/`FilterBanner`/`Applies` (docs.tsx); tinyfun `PageBits` (`JumpBar` chips, `MoreLinks`, update band pattern); vizmac `FleetArt` `MacArt`; the vizMac spread pattern (`spread`/`flip`).

### Retire (later)

`DinoFrame`, `LandscapeFrame` (frames.tsx) once touch/web use plain screenshots; today's overview sections.

## 5. Tokens

Under `.vizbot` (vizbot.css). `--vb-yellow #FFD23F` and `--vb-yellow-ink #854D0E` stay. New:

```css
--vb-stage: #0e1014;  --vb-night: #0a0f2a;            /* dark stage, bedtime stage */
--vb-tint: #FEFCE8;   --vb-line: #FEF08A;              /* note + chip fills on white */
/* board colours: eyebrows and links on the dark stage only, never text on white */
--vb-169: #B5E853; --vb-13: #B9A2FF; --vb-s3: #D7DBE0; --vb-sc: #7CC8FF; --vb-mini: #F5A8E0;
--vb-tbc: #9a3412;    --vb-tbc-tint: #fff7ed;          /* comp only: TBC tags */
```

### Contrast (checked)

| Pair | Ratio | Use |
|---|---|---|
| ink `#0a0a0a` on `#FFD23F` | 13.7:1 | buttons, active tabs, latest band |
| `#854D0E` on white / on `#FEFCE8` | 6.9 / 6.6:1 | eyebrows, links, chip text |
| `#FFD23F` on stage / night | 13.2 / 13.0:1 | eyebrows, links on dark |
| `#cfd5de` on stage / night | 12.9 / 12.8:1 | body on dark |
| `#aeb6c2` on stage | 9.3:1 | mono labels on dark |
| board colours on card `#1b1e25` | ≥ 7.7:1 | card eyebrows, links |
| `#4b5563` on white | 7.6:1 | secondary text |

Colour is never the only signal: moods have names + icons, dimmed bots carry a text tag, picks carry a check and `aria-pressed`.

## 6. Type scale

| Role | Phone | ≥ 768/900 | Face |
|---|---|---|---|
| H1 hero | 42/1.0 | 64/1.0 | Slackey |
| Doc H1 | 34/1.08 | 46 | Slackey |
| Section H2 | 26/1.1 | 34 | Slackey |
| Card name | 21 | 23 | Slackey |
| Lead | 17/1.55 | 18 | Roboto 400 |
| Body | 15/1.5 | 15.5 | Roboto |
| Eyebrow, tags, captions | 11-12.5 mono, uppercase eyebrows | same | Roboto Mono 500-600 |

Never under 13 px except mono labels (≥ 9:1 on dark, ≥ 6.6:1 on white). Long eyebrows break at a `·` (nowrap groups), never mid-phrase.

## 7. Drawing notes (`art.js` → `BotArt.tsx`)

Same language as tinyfun `DeviceArt` and vizMac `FleetArt`: flat fills, ink `#0a0a0a` outline (3 px body, 1.5-2.5 px parts), 18% floor shadow, dashed `ring` per part for `hl`. Real screens are photos; drawn screens use the face function.

| Drawing | viewBox | Parts | Notes |
|---|---|---|---|
| `lcd169` | 200 × 250 | `screen`, `leds`/`glow`, `base`, `bail`, `pwr` | `case`: `desk` (lime dino, `plates`), `clear` (glow colour), `pendant` (bumper, striped bail, lanyard) |
| `lcd13` | 200 × 250 | `screen`, `stand`, `board`, `cube` | Purple stand, beamsplitter cube |
| `cores3` | 220 × 214 | `screen`, `front`, `top`, `back`, `cam` | The cube head alone |
| `stackchan` | 236 × 290 | as cores3 + `base`, `leds` | `tilt` = nod, `pan` = turn; 12 base LEDs (`rainbow`, colour, `off`) |
| `mini` | 200 × 236 | `screen` (mono OLED), `lights`, `button` | Yeti, horns, 3 glow stripes |
| `face` | any box | | `mood` idle/listen/talk/party/sleep/chill → `EXPR`; `expr` picks one of 14 directly; `scene` plasma/fire/lime/ocean/night |
| `sign`, `phone`, `cloud`, `glyph` | | | Hub nodes and chips |

Moods: `listen` = perked lids + "Listening..." bubble; `talk` = open mouth + bubble; `party` = the ferrofluid blob with spikes (crown/ring/wave/petals, optional tentacle); `sleep` = shut lids, Zzz, dimmed screen, StackChan lights off and head parked. `label=""` = decorative. All motion is CSS classes, removed under `prefers-reduced-motion`.

## 8. Media

Copy every still to `client/public/images/vizbot/media/` (stills ≤ 1400 px, q80; clips 960-1280 w, no audio). Comp copies live in `img/`. Full map: `copy.md` §6.

| Use | File |
|---|---|
| Hero | `bots-matrix-hero.mp4` + `.jpg` |
| Face | `eyes-before-after.jpg` |
| Party | `party2-crown`, `party2-feeler`, `party2-stack`, `party2-stackchan-stack` |
| Voice | `mac-speaker-reply.mp4` + `.jpg`; `voice-listen`, `voice-speak`, `code-reading`, `code-found-it` |
| Pendant | `pendant-striped-case.mp4` + `.jpg`, `lcd169-matrix-5x5.jpg` |
| Together | `vizbot-fleet.mp4` + `.jpg` |
| One-offs | `glizzy-vizzy-dichroic.jpg` |

**Slots to shoot (TBC Q5):** `party-clip` (10-15 s party mode), `sleep-face` (sleeping 1.69 beside a parked StackChan), `169-dino-new-eyes`, `cores3-spaceman`; screen recaptures on 3.13.1: offline Connect, `169-info-sleep`, Brain card with the host blank. The family cards use drawings, so they don't wait on the reshoots.

**Never use:** `169-connect.png`, `web-brain.png`, `board-cores3.jpg`, `spaceman-faces.jpg`, `stackchan-hero.jpg`, `stackchan-turn.mp4`, `board-stackchan.jpg`, `cover-face-corner.jpg`, old `hero.mp4`, `pendant-in-hand.mp4`. No MAC, IP or Wi-Fi name anywhere: the comps use `vizBot-XXXX` and `vizbot-xxxx.local`.

## 9. OG card

`renders/og-card.png` (from `og.html`): the five drawings on the dark dot field, kpow logo, yellow chip `KPOW.XYZ/VIZBOT`, "vizBot", "One robot face, five bodies." Port as a `kind: "drawn"` entry in `scripts/og-cards/cards.html` with a `vizbot-svgs.tsx`. Replaces `client/public/og/vizbot.jpg` (old eyes). Fallback per the deck: a 1200 × 630 crop of `bots-matrix-hero.jpg`. Also the page-meta and home `VizSection` fixes in audit §6.

## 10. Open for Kevin (TBC tags)

| Q | Designed for | Where it shows |
|---|---|---|
| Q1 minis are gifts? | Yes → `/vizbot/mini` + updates picker | family card, guide chooser |
| Q2 VizCloud updates | "Kevin can send updates for you" | updates lead, guide `#update` |
| Q3 power facts 1.3 / CoreS3 / vizMini | ASK cells | guide `#power` |
| Q4 edit the MAC out of the 3.13.1 notes | Yes | latest band, updates `#latest` |
| Q5 three reshoots | Shoot; drawings meanwhile | slots above |

Copy TBC: the "Taking turns on the sign" band text (content pass).

## 11. Build order

1. `BotArt.tsx` + `BotGlyph` from `art.js`; check against `renders/art-sheet.png`.
2. Media copy (§8) and take down `169-connect.png` + `web-brain.png`.
3. `content/vizbot.ts`: `FAMILY` (with `can[]`), `FACES`, `PARTY`, `SLEEP`, `HUB`, `POWER`, `VOICE` lists.
4. `VizBot.tsx` overview, top to bottom (§2.1).
5. `VizBotShell`: tabs (`updates` label, `voice` added, `overview` hidden < 768).
6. `VizBotVoice.tsx` + route + page-meta.
7. Guide: `WhichBot` + `PowerTable` + new sections; then touch / web / updates copy edits.
8. OG card, page-meta, home `VizSection`.
9. Browser pass at 390 / 768 / 1280: keyboard only, reduced motion, VoiceOver labels; then a fact check against the firmware.

## 12. Files here

- `copy.md`, `guide-pages-audit.md` · the content deck (already committed).
- `comp.html`, `comp-guide.html`, `comp-voice.html` · the comps. `kit.css` · their shared site shell + vizBot atoms.
- `art.js` · the drawings. `art.html` · the gallery. `og.html` · share card.
- `img/` · copies of the real media used.
- `renders/` · `comp-desktop.png`, `comp-mobile.png`, `comp-mood-sleep.png`, `guide-desktop.png`, `guide-mobile.png`, `guide-picked-stackchan.png`, `voice-desktop.png`, `voice-mobile.png`, `art-sheet.png`, `og-card.png`.
