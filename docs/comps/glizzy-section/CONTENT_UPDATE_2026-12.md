# Glizzy section: content update, 2026-12

> **Corrections (QA, 2026-12-16), these win over the rows below:** O-10 is wrong: line plates sit *behind* the picture and light up only in its dark gaps; the current copy is right. O-7 / H-2: the pendant does save the looks before an empty-battery power-off (firmware README, in 1.0.0); keep "saves your looks". H-3: "five quick back-and-forth swings" is true (README, in 1.0.0); keep it. O-17: Tune changes do stay with that look (README); keep it. O-14: Smudge is **on by default**, so a drag in the middle paints; off, it slides the picture. Rolly's PWR / BOOT twice gives **a new picture** (owner's wording for the site). 1.75C: press PWR to turn on, hold PWR to turn off. Drop A shipped from `main` (branch `glizzy-copy-fixes`).

Status: **plan + final copy, nothing built.** Content design, 2026-12-16.
Facts: `~/projects/glizzy/docs/design/SITE_FACTS.md` (wins over everything, including `COPY.md` in this folder).
Branch read: `feat/glizzy-name` (kpow_v3). Line numbers are from that branch.

**Two drops.** Every change below is tagged:

- **A, now:** fixes claims that are false on today's site whatever firmware is on the flasher. Safe to ship before any release.
- **B, with the next release:** modes, launcher, new buttons, Web UI in Wavy, naming. The flasher still serves 1.0.0 (Dec 14, 1.28 only), which has none of these. Ship B in the same deploy as the release that adds them. `feat/glizzy-name` belongs to B (see audit F-2).
- **C, with the 1.75C release:** only when the flasher offers the medallion.

Severity: **wrong** = false today · **stale** = was true, now outdated or incomplete · **missing** = the site needs it and lacks it.

---

## 1. Audit

### 1.1 Overview: `client/src/content/glizzy-overview.ts` (rendered by `components/glizzy/Overview.tsx`)

| # | Line | Current | Problem | Severity | Drop |
|---|---|---|---|---|---|
| O-1 | 140 | "The big one: an AMOLED screen and a mic." | Claims a mic. Facts: no audio reaction, no microphones. | wrong | A |
| O-2 | 141 | "Moves with the music." · "Plays itself, building and breaking like a song." · "Show-safe. No strobing." | Audio reaction and the song arc belong to the old engine (`engine/`), which doesn't ship. "No strobing" isn't in the facts. | wrong | A |
| O-3 | 137 | `medallion.screen: medallion-sim.jpg` | A frame from the old, unshipped engine's simulator. Not what a medallion shows. | wrong | A |
| O-4 | 58 | "Drag round the edge · Turns the lines." | A rim drag turns the picture. A circling drag twirls the line plate. | wrong | A |
| O-5 | 60 | "Shake it hard · New colours or a new pattern." | Shake gives a new colour, a new source or both; the look stays. "Pattern" is the symmetry, which doesn't change. | wrong | A |
| O-6 | 33–34 | "Hours on a charge." + `tbc: "battery life"` | Not in the facts, no measurement. | wrong | A |
| O-7 | 41 | "**Low battery?** It saves your looks, then switches off." | Pendant only: the 1.75C doesn't read its battery and never switches itself off. "Saves your looks" isn't in the facts. Also a rhetorical question. | wrong | A |
| O-8 | 27 | `"1.75 medallion · "` | The board is the **1.75C**. Waveshare sells a non-C 1.75 with a different pin map; the C is what a buyer needs. | stale | A |
| O-9 | 179 | "**Kaleido.** Glizzy's pendant firmware grew out of the Kaleido app…" | The firmware is now both boards and two modes; only Rolly comes from esp-mosaico. The bold label reads as a product name. | stale | A |
| O-10 | 105 | "Fine geometric lines fill the dark gaps behind the picture." | The facts say line plates are drawn over the picture. | stale | A |
| O-11 | 52 | "One finger, one button" | The 1.75C has BOOT and PWR, and Rolly pinches on it. | wrong | B |
| O-12 | 53 | "The button is under the flap on the back." | Pendant case only. | stale | B |
| O-13 | 55, 61 | "Press the button · A new look." · "Hold the button · Off. Hold again to wake it." | Matches 1.0.0 on the pendant only. After the release: BOOT = everything new, BOOT twice = a new pattern, hold 2 s = off; on the 1.75C, hold PWR = back through earlier mixes. "Hold again to wake" isn't in the facts. | stale | B |
| O-14 | 56–57 | "Drag in the middle · Paint. It heals back." · "Flick and let go · The view keeps drifting." | A drag paints only with Smudge on; off, it slides the picture. A flick throws the paint; "keeps drifting" isn't in the facts. | stale | B |
| O-15 | 68 | "The pattern under the mirrors, or a photo from your phone." | Under the mirrors is the **source**. "Pattern" is the symmetry (Rose Window, Prism…). | stale | A |
| O-16 | 72 | "Phone page, Snap and battery." | Missing **Launcher**. | stale | B |
| O-17 | 71 | "Changes stay with that look." | Not in the facts. Keep only if the owner confirms. | stale | B |
| O-18 | 79 | "**Settings → Web UI** starts Glizzy's own Wi-Fi." | Rolly's path only. Wavy has Web UI in its menu. | stale | B |
| O-19 | 80 | "Join **glizzy-XXXX** on your phone." | A named Glizzy's network has its name instead. | stale | B |
| O-20 | 90 | "Spot another one? …" · "Nothing personal on it, and nothing to break." | A rhetorical question. "Nothing personal" isn't true once your images are on it, and isn't in the facts. | stale | A |
| O-21 | 92 | Phone row: photos, live preview, Snap | Rolly's page only. Wavy's page and naming are missing. | missing | B |
| O-22 | 98, 102, 108 | "how it works" · "A moving pattern…" · toy caption | All Rolly, unlabeled. "Pattern" again means source. | stale | B |
| O-23 | 114, 118 | "Drag to push the colour around. It heals back on its own." · "healing" | Smudge is a menu switch; a flick throws the paint; the facts say it "settles". | stale | B |
| O-24 | 22 | "From the pendant's own code." | The loop is Rolly, but the site never names the mode. | stale | B |
| O-25 | n/a | | Wavy, the launcher, the buttons per board and the Wavy menu appear nowhere. | missing | B |

### 1.2 Build: `client/src/pages/GlizzyBuild.tsx`

| # | Line | Current | Problem | Severity | Drop |
|---|---|---|---|---|---|
| B-1 | 120 | "Check the button · Press the U-shaped flap on the back. The look should change." | After flashing it powers on into the launcher, where BOOT flips the lit window. No look changes. | stale | B |
| B-2 | 275 | "Tap three times for the controls" | The launcher comes first: tap a mode. | stale | B |
| B-3 | 291 | "Battery level is in **Settings**." | Rolly's Settings and both Web UI pages. | stale | B |

The rest of the page (parts, print, assembly) is 1.28-only and correct for the pendant.

### 1.3 Flash: `client/src/content/glizzy-flash.ts`, `components/glizzy/flash/FlashFrame.tsx`, `lib/`

| # | Line | Current | Problem | Severity | Drop |
|---|---|---|---|---|---|
| F-1 | flash.ts 152 (FlashFrame 468) | `tapThree: "Tap three times for the controls."` | It boots into the launcher. | stale | B |
| F-2 | FlashFrame 343–358, 459; flash.ts 118–122 | Name field always shown; success says "Its Wi-Fi is called {n}." | On this branch, the field shows for 1.0.0, which has no naming, so the success line would be false. Merge `feat/glizzy-name` only with the release. The network also takes the name only when Web UI next turns on. | wrong (if merged before B) | B |
| F-3 | `firmware/glizzy/manifest.json` `notes` | "First public release" | The next release needs its own one-line notes (shown under "What's new"). | missing | B |
| F-4 | `lib/glizzy-flasher-core.ts` 40 | `boardShort` → "1.75 medallion" | Should be 1.75C, as O-8. | stale | A |
| F-5 | flash.ts 23; FlashFrame 190 | "Windows may need a small driver." · "On Windows? You may need the CH343 driver." | Only the 1.28 has the CH343 bridge; the 1.75C is native USB. | stale | C |
| F-6 | `GlizzyShell.tsx` 25 | Version chip shows "· pendant" whenever any board is live | Wrong once both boards are live. | stale | C |

### 1.4 Help: `client/src/pages/GlizzyHelp.tsx`

| # | Line | Current | Problem | Severity | Drop |
|---|---|---|---|---|---|
| H-1 | 239 | "One tap does nothing, on purpose." | In the launcher, one tap starts a mode; when a mode starts, a tap puts away its title card. | wrong | B |
| H-2 | 230 | "The battery ran out; your looks were saved." | "Saved" isn't in the facts. Pendant only. | stale | A |
| H-3 | 254 | "five quick back-and-forth swings" | Not in the facts. Shake is listed only for Rolly. | stale | A |
| H-4 | 133 | "Got a 1.75C? Its Glizzy is coming." | "Its Glizzy" reads as a second product. It's the same Glizzy; only flashing from the site is missing. | stale | A |
| H-5 | 177–188 | First-boot figures: off · starting · "a look" | The third state is the launcher now. | stale | B |
| H-6 | 279 | "tap three times, then **Settings → Web UI**" | Rolly only. | stale | B |
| H-7 | 286 | "The password is **glizzy-glow**, on every Glizzy." | Repeats the overview's phone card. Link instead. | stale | B |
| H-8 | 167, 222 | "Hold the button about 1 s" (wake) | Not in the facts (the README says hold BOOT about 1 s on the 1.28). The 1.75C is unknown. See question 2. | stale | B |
| H-9 | n/a | | Missing: the launcher ("nothing starts"), a rename that doesn't show, Smudge on Cathedral and Acid Bloom, and "Battery --" on the 1.75C. | missing | B (last one C) |

### 1.5 Outside the pages

- `docs/comps/glizzy-section/COPY.md` §0.2 still allows "moves to the music" on the medallion card, and §0.3 describes 1.0.0. Point both at `SITE_FACTS.md` once this ships.
- `client/src/lib/page-meta.ts` 215–237 (titles, descriptions, OG alt): still true. No change.

---

## 2. Approach

1. **Keep the 4 pages.** Wavy is a mode, not a product. A `/glizzy/wavy` page would read as a second product and repeat the play and phone content.
2. **Overview order:** Hero → What it is → At a show → **How you play it** → How Rolly works → **How Wavy works (new, small)** → Two sizes → Get one → Fine print.
3. **One line names both modes** in "What it is". Everything you do with your hands lives in one place, "How you play it": the launcher first (`#modes`), then gestures grouped Rolly / Wavy / both, one buttons table (board × mode), both menus, the phone card.
4. **Wavy stays short:** one section with a loop, 2 sentences and the style names. No Wavy toy. Its gestures sit with Rolly's, so nothing is said twice.
5. **The hero stays Rolly.** It's real pixels and it works. The caption names the mode.
6. **The 1.75C:** the sizes card states only true things (AMOLED, a second button, pinch) as tags instead of promises, and keeps "coming soon". Board differences live in the buttons table. Build stays 1.28-only. The flasher keeps "soon". Medallion help ships with its release (drop C).
7. **Help only troubleshoots.** Where the overview already says it, help links to `/glizzy#modes` or `/glizzy#phone`.
8. **Copy size:** the overview grows by about 150 words (a second mode, a second board and a buttons table can't take less). Cuts on the medallion card, the gesture cards, the share card and help take back about 60.

---

## 3. Drafted copy

Ready to paste. `// NEW` marks new keys or sections. Code shape is a suggestion: the developer owns rendering. Strings not listed don't change.

### 3.1 `client/src/content/glizzy-overview.ts`

**HERO.caption** (B, O-24)
```ts
caption: "Rolly, from the pendant's own code.",
```

**STATUS.medallion** (A, O-8)
```ts
medallion: ["1.75C medallion · ", "coming soon"] as const,
```

**WHAT** (A: cut O-6 · B: `modes`)
```ts
export const WHAT = {
  eyebrow: "what it is",
  title: "Board, battery, case",
  lead: "A Waveshare touch board and a small battery in a printed screw-back case, on a cord.",
  // tbc removed
  modes: "It has 2 modes: **Rolly**, a kaleidoscope, and **Wavy**, Chladni figures.", // NEW (B): a <p className="lead"><Rich/></p> under lead
  pendant: { /* unchanged */ },
};
```
For drop A alone, ship `lead` without "Hours on a charge." and remove `tbc`.

**SHOW.bullets** (A, O-7)
```ts
bullets: ["**One finger plays it.** The controls stay hidden until you want them.", "**Low battery:** the pendant warns you, then switches itself off."],
```

**PLAY** (B, O-11 to O-17). Replaces the whole object. The section keeps `id="play"`.
```ts
export const PLAY = {
  eyebrow: "how you play it",
  title: "Touch and buttons",
  // lead removed: BOOT's place moves to buttons.note

  // NEW: first block in the section, id="modes" (help links here)
  modes: {
    title: "Rolly or Wavy",
    p: [
      "Every power-on opens the launcher. The last mode you used is lit: tap a window to start it, or press **BOOT** to light the other.",
      "To get back to it: **Settings → Launcher** in Rolly, **Launcher** in Wavy's menu.",
    ],
    img: { src: MEDIA + "/launcher.jpg", alt: "The launcher: the glizzy wordmark over 2 overlapping round windows, Rolly and Wavy" },
  },

  // was one list of 7; now grouped. Render each group with a small label: "Rolly", "Wavy", "Both".
  gestures: {
    rolly: [
      ["paint", "Drag in the middle", "Slides the picture. With Smudge on, it paints."],
      ["turn", "Drag round the edge", "Turns the picture."],
      ["circle", "Circle your finger", "Twirls the line plate."], // NEW art kind (stand-in: "turn")
      ["pinch", "Pinch", "Zooms. Medallion only."], // NEW art kind (stand-in: "paint")
      ["shake", "Shake it hard", "A new colour, a new source, or both. The look stays."],
    ],
    wavy: [
      ["stretch", "Drag in the middle", "Stretches the figure. It springs back."], // NEW art kind (stand-in: "paint")
      ["spin", "Drag round the edge", "Spins it. Let go and it coasts."], // NEW art kind (stand-in: "turn")
    ],
    both: [["tap3", "Tap 3x", "The menu, in either mode."]],
  } as Record<"rolly" | "wavy" | "both", [kind: string, title: string, text: string][]>,

  // NEW: one table, rows grouped by board. An empty cell renders blank.
  buttons: {
    title: "Buttons",
    note: "On the pendant, BOOT is the flap on the back.",
    head: ["", "Rolly", "Wavy"],
    boards: [
      {
        board: "1.28 pendant",
        rows: [
          ["BOOT", "Everything new", "Next look"],
          ["BOOT twice", "A new pattern", "A new figure"],
          ["Hold BOOT 2 s", "Off", "Off"],
        ],
      },
      {
        board: "1.75C medallion",
        rows: [
          ["BOOT", "Everything new", "Next look"],
          ["PWR", "A new pattern", "A new figure"],
          ["Hold PWR", "Back through earlier mixes", ""],
        ],
      },
    ],
  },

  controls: {
    title: "Rolly's menu",
    disc: { /* unchanged */ },
    pills: ["Source", "Look", "Smudge", "Tune", "Settings"],
    list: [
      ["Source", "The moving picture under the mirrors, or one of your images."],
      ["Look", "Finished looks to jump to."],
      ["Smudge", "Painting on or off."],
      ["Tune", "One setting at a time."], // "Changes stay with that look." returns only if the owner confirms it (O-17)
      ["Settings", "Web UI, Snap (the screen, saved to your phone), Battery, Launcher."],
    ] as [string, string][],
    wavy: "**Wavy's menu:** Tune (Style, Figure, Breath and more), Web UI, Launcher, Reset all.", // NEW: one line under the list
  },
};
```
"A new pattern" is the device's own card wording; see question 3 before shipping.

**PHONE** (A: `share` · B: the rest)
```ts
body: "**Web UI** starts Glizzy's own Wi-Fi. It's in Rolly's Settings and in Wavy's menu. No app, no account.",
steps: ["Join **glizzy-XXXX**, or the name you gave it.", "Open **http://192.168.4.1**."],
// note, password, rows: unchanged
share: {
  title: "Same password on every Glizzy",
  p: ["**glizzy-glow**, on purpose: if you see another Glizzy, ask its owner to turn on Web UI and join in."],
},
row: [
  "**Rolly's page:** a live view, plus your own images under the mirrors.",
  "**Wavy's page:** every Tune setting, live.",
  "**A name** for its network, set on either page.",
],
```

**HOW** (A: beat 4 · B: the rest)
```ts
eyebrow: "how Rolly works",
// title, lead: unchanged
beats[0].p: "A moving picture on a square canvas, or one of your images.",
beats[3].p: "A fine line plate is laid over the picture.",
toyCap: ["A web sketch of Rolly. The real looks are richer.", "Same tabs as the phone page."],
```

**SMUDGE** (B, O-23)
```ts
body: "A switch in Rolly's menu. On, a drag paints through the picture and a flick throws the paint. It settles back on its own.",
frames[2].cap: "settling",
```

**WAVY**: NEW section (B, O-25). Renders after `<HowItWorks />` with a `<Marker />` before it, `id="wavy"`. Layout like the Smudge card: a round loop on one side, text and style chips (`.tag`) on the other.
```ts
export const WAVY = {
  eyebrow: "how Wavy works",
  title: "Wavy",
  lead: "Chladni figures: the patterns sand makes on a vibrating plate. Each figure is a pair of whole numbers, shown like 4 · 5.",
  body: "It moves on its own: one figure morphs into the next, and Breath swells it slowly. In Tune, Hold sets how long a figure stays and Morph how long the change takes.",
  styles: { label: "Styles", items: ["Sand", "Neon", "Aurora", "Ember", "Jewel", "Duo", "Triad", "Prism"] },
  loop: {
    webm: MEDIA + "/wavy.webm",
    mp4: MEDIA + "/wavy.mp4",
    poster: MEDIA + "/wavy.jpg",
    alt: "Wavy: the glowing lines of a Chladni figure, morphing slowly into the next",
  },
};
```

**SIZES.medallion** (A, O-1 to O-3). `bullets` goes; render `tags` like the pendant card.
```ts
medallion: {
  screen: MEDIA + "/medallion-screen.jpg", // was medallion-sim.jpg; stand-in in §4
  title: "The medallion",
  board: "Waveshare ESP32-S3-Touch-AMOLED-1.75C",
  p: "The big one, with an AMOLED screen and a second button.",
  tags: ["touch", "pinch to zoom", "2 buttons", "phone remote"],
  soon: "Soon",
},
```
The pendant card doesn't change.

**FINE.credits.items[0]** (A, O-9). The upstream app's name stays: attribution needs it.
```ts
{
  text: "**esp-mosaico.** Rolly grew out of esp-mosaico's Kaleido app, used under the Apache License 2.0 and changed for the Waveshare round boards.",
  license: APACHE,
  tbc: "holder",
},
```

### 3.2 `client/src/pages/GlizzyBuild.tsx` (B)

**ASM, "Check the button"** (line 120, B-1)
```ts
["Check the button", "Press the U-shaped flap on the back. The screen should change.", "B8", "back view, finger on the flap, the screen changing in a mirror"],
```

**Done line** (lines 275–279, B-2)
```tsx
Tap Rolly or Wavy to start, or see{" "}
<Link href="/glizzy#play" className="link">how you play it</Link>.
```

**Charging** (line 291, B-3)
```tsx
Battery level is in Rolly's <b>Settings</b> and on the Web UI page. <Tbc>does the screen show charging?</Tbc>
```

### 3.3 `client/src/content/glizzy-flash.ts`, FlashFrame, manifest

**T.tapThree** (B, F-1). The key could become `startMode`.
```ts
tapThree: "It opens the launcher: tap Rolly or Wavy.",
```

**T.nameDone** (B, F-2)
```ts
nameDone: (n: string) => `Its Wi-Fi network will be called ${n}.`,
```
Also: merge `feat/glizzy-name` only with the release that adds naming. If it has to merge earlier, hide the field when the version on the board is 1.0.0.

**Release notes** (B, F-3: `release_kaleido.py --notes`, one line)
```
Adds Wavy, a second mode, and a launcher to pick a mode at power-on. Web UI in both modes; name a Glizzy from its page.
```
If the release includes the 1.75C, put this first: `First release for the 1.75C medallion.`

**boardShort** (A, F-4, `lib/glizzy-flasher-core.ts:40`)
```ts
if (/1\.75/.test(b.board)) return "1.75C medallion";
```

**T.lead** (C, F-5)
```ts
lead: "Plug the board in and press Connect. On Windows, the 1.28 may need a small driver.",
```
**FlashFrame.tsx:190** (C, F-5)
```tsx
<b>On Windows with a 1.28?</b> You may need the CH343 driver. <Link className="link" href={HELP.driver}>Get the driver</Link> (2 minutes). Mac, Linux and the 1.75C: nothing to install.
```
**GlizzyShell VersionChip** (C, F-6): show only `{version}` once more than one board is live.

### 3.4 `client/src/pages/GlizzyHelp.tsx`

**Flashing › wrong-board**, second paragraph (A, H-4, line 133)
```tsx
<p>A 1.75C runs Glizzy too, but this site can't flash it yet. Nothing was changed on your board.</p>
```

**After flashing › dark-after-flash**, third figure (B, H-5, lines 183–188): caption `launcher`, image `${MEDIA}/launcher.jpg`. Step 3 doesn't change until question 2 is answered.

**Using it**: NEW first question (B, H-9)
```tsx
{
  id: "launcher",
  q: "It shows 2 circles and nothing starts",
  a: (
    <p>
      That's the launcher: tap Rolly or Wavy. <Link href="/glizzy#modes" className="link">How the 2 modes work</Link>
    </p>
  ),
},
```

**Using it › switched-off** (A, H-2)
```tsx
a: <p>The battery ran out. Charge it, then <a className="link" href="#wont-turn-on">turn it on</a>.</p>,
```

**Using it › touch**, second paragraph (B, H-1)
```tsx
<p>
  The menu needs <b>3 quick taps</b>. When a mode starts, the first tap only puts its title card away.
</p>
```

**Using it**: NEW after `smudge` (B, H-9)
```tsx
{ id: "smudge-none", q: "Smudge does nothing on some looks", a: <p>Cathedral and Acid Bloom don't take it.</p> },
```

**Using it › shake** (A, H-3)
```tsx
{ id: "shake", q: "Shaking doesn't do anything", a: <p>It takes a hard shake, in Rolly.</p> },
```

**Phone page › no-network** (B, H-6, H-7). The password paragraph goes; the overview has it.
```tsx
<Steps
  items={[
    <>
      Turn on <b>Web UI</b> in the menu and wait for the network name.{" "}
      <Link href="/glizzy#phone" className="link">Where it is</Link>
    </>,
    "If you named it, look for that name instead of glizzy-XXXX.",
    "After a restart, turn Web UI on again.",
    "2 phones at most. Disconnect one.",
  ]}
/>
```

**Phone page**: NEW after `no-network` (B, H-9)
```tsx
{
  id: "rename",
  q: "I named it, but the network has the old name",
  a: <p>The name is used the next time Web UI turns on. Turn Web UI off, then on.</p>,
},
```

**Using it**: NEW, drop C only (H-9)
```tsx
{
  id: "battery-dashes",
  q: 'The medallion says "Battery --"',
  a: <p>The 1.75C doesn't read its battery yet, so it won't warn you or switch itself off.</p>,
},
```

---

## 4. Visual needs

| Asset | Used in | When | Stand-in from the repos |
|---|---|---|---|
| **Wavy loop**, round, 6–10 s, webm + mp4 + poster, 480 px | How Wavy works | **needed now** (B) | Crop the Wavy window from `~/projects/glizzy/docs/design/launcher/mock_wavy_lit.png`. It's a Python mock, not device pixels: replace with a capture of the panel. Pick figures with no six-pointed star. |
| **Launcher still**, 466 px round | Play `#modes`; help dark-after-flash | **needed now** (B) | `~/projects/glizzy/docs/design/launcher/mock_wavy_lit.png` / `mock_rolly_lit.png` (Vesica mocks). Check them against the device before shipping. |
| **Medallion screen** for the sizes card | Two sizes | **needed now** (A): the current `medallion-sim.jpg` is the old engine | `client/public/glizzy-media/disc-teal.jpg` (Rolly's real pixels) until a 1.75C capture exists. |
| Gesture art: circle, pinch, stretch, spin | Play | can wait | Reuse `turn` for circle and spin, `paint` for stretch and pinch (`components/glizzy/art.tsx` gesture kinds). |
| 1.75C button diagram (BOOT, PWR) | Play | can wait | The buttons table covers it in text. |
| 1.75C board or medallion photo | Sizes; help H4 FPO | can wait (the shoot) | The dashed medallion silhouette in `art.tsx`. |
| Phone pair with Wavy's page | Phone card FPO | can wait | The existing phone-pair FPO. |

The hero loop, smudge frames, controls disc and build assets don't change.

---

## 5. Open questions

1. Does the next release include the 1.75C, and does drop B wait for it? **Recommend:** ship B with the next release either way; switch the 1.75C to live only if that release has its binary.
2. How do you turn each board on, and the 1.75C off? **Recommend:** pendant "hold BOOT about 1 s" (as the README says); say nothing for the medallion until it's known.
3. Rolly's "a new pattern" (BOOT twice, PWR): is it a new source with the look kept? **Recommend:** if so, say "A new source" on the device card and the site, to match Shake and the Source pill.
4. Will the 1.75C get a case and build files? **Recommend:** no case wording anywhere until files exist; build stays 1.28-only.
5. Is there a measured battery life for the pendant? **Recommend:** keep it off the site until a full-discharge log exists.

---

## Self-review (done before handing over)

- **Banned words and forms:** checked every drafted string. Fixed: the "Low battery?" and "Spot another one?" questions (rewritten as statements), "Got a 1.75C?" (now a statement), and 3-item feature lists in the phone row (now 2 items). No em dashes, exclamation marks or taglines. The new section title is the mode's name.
- **Facts:** every new claim maps to a `SITE_FACTS.md` line. Dropped as unsupported: "saves your looks", "five swings", "Hours on a charge", "nothing to break", "No strobing", "keeps drifting", "tap off them to hide". Kept, waiting on the owner: the wake hold (question 2), "Changes stay with that look" (O-17).
- **Names:** Rolly, Wavy, BOOT, PWR, Tap 3x, Launcher, Web UI, Smudge, Snap, Tune settings and style names all appear as the device shows them. "Kaleido" appears only as the upstream app in the license credit.
- **Said once:** the password and the Web UI path live on the overview; help links to `#phone` and `#modes`.
- **Numbers:** new copy uses digits ("2 modes", "3 quick taps", "Tap 3x"). Unchanged existing strings keep their wording.
