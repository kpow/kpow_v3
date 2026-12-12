// Every vizMac fact the three pages share: the fleet (overview), the modes, the
// buttons, the menu bar app, the web UI, each controller mode, Wi-Fi setup,
// updates and the fixes.
// Keep it in step with the vizMac repo (private, kpow/vizMac): README.md, the docs/
// plans and specs, the Mac app in vizmac/ (menubar.py, web/index.html, media.py)
// and the controller firmware in firmware/controller/src/ (app*.cpp, input.h).
// All three pages checked Dec 12, 2026 against desk controller 6ea2612 and mini
// dcb1f09 (bundles in vizmac/firmware/). The guide and remotes pages: see the
// audit, docs/comps/vizmac-fleet/guide-controller-audit.md.
//
// No secrets on these pages: no Wi-Fi names, pairing codes, IP or MAC addresses.
// Examples use obvious placeholders (ABC234, vizMac-XXXX).
//
// Rich strings use the inline markup <Rich> renders (components/vizbot/bits.tsx):
// **bold**, `code`, [text](href).

import type { TocItem } from "@/content/vizbot";

/**
 * The newest firmware vizMac carries (vizmac/firmware/{controller,mini}.json):
 * desk controller 6ea2612 "Dec 04", mini dcb1f09 "Dec 12". The sub-nav chip.
 */
export const FW_LABEL = "Dec 12";

export const BUILDLOG_URL = "/builds/vizmac";

export type ModeId = "keys" | "np" | "clock" | "wled" | "mac";

/** Mode hues from the firmware (ui_gfx.h). */
export const HUE: Record<ModeId, string> = {
  keys: "#FF9A3C",
  np: "#B18CFF",
  clock: "#5EEAD4",
  wled: "#FFD166",
  mac: "#5AA9FF",
};

// ------------------------------------------------------------------ images
// Screens: 2x controller mocks (480×640) and their 16×8 LED strips (480×248),
// rendered with placeholder names and addresses. Photos: the build log, resized.

const S = "/images/vizmac/screens/";
const M = "/images/vizmac/media/";

export const shot = (id: string) => `${S}${id}.png`;

export const PHOTOS = {
  npPaused: { src: M + "now-playing-paused.jpg", w: 960, h: 720, alt: "The controller paused on a song from Music" },
} as const;

export type PhotoKey = keyof typeof PHOTOS;

export const MENUBAR_SHOT = {
  src: S + "menubar.png",
  w: 648,
  h: 946,
  alt: "The vizMac skull menu: keyboard status, effect groups, palette, brightness, reactions, start at login, Wi-Fi access and pairing code, web UI and quit",
};

// ------------------------------------------------------------------ overview (/vizmac): the fleet
// Facts cite their source in [brackets]. Codes:
//   README  vizMac/README.md              GS    vizMac/docs/getting-started.md
//   MINI    vizMac/docs/mini-plan.md (§ section, D decision)
//   V2      vizMac/docs/controller-v2-plan.md
//   CFG     firmware/controller/src/config.h   UIGFX ui_gfx.h   APP app.cpp
//   SVC     vizmac/service.py              BUNDLE vizmac/firmware/{controller,mini}.json
//   BUILD   kpow-buildlog builds/vizmac/build.md
//   BL mm-dd  kpow-buildlog builds/vizmac/log/2026-mm-dd*.md
//   TF2     content/tinyfun.ts + tinyfun2.ts (the console the mini started as)
// Copy deck: docs/comps/vizmac-fleet/copy.md. Design: docs/comps/vizmac-fleet/spec.md.
// On these pages the mini's console is "tinyfun 2.0", never "M1" (site CLAUDE.md).

/** The fleet's screens: real device captures (devtool.py shot), 480×640 desk controller, 480×480 mini. */
const F = "/images/vizmac/fleet/";
/** The 16×8 LED panel, rendered 480×248 (docs/design PNGs). */
const L = "/images/vizmac/fleet/leds/";

export type DeviceId = "mac" | "keyboard" | "controller" | "mini";

export interface FleetDevice {
  id: DeviceId;
  /** the card's eyebrow */
  num: string;
  name: string;
  role: string;
  line: string;
  tags: string[];
}

export const HERO = {
  // [BUILD] [BL 10-18] second controller [BL 12-12] the mini
  eyebrow: "a Mac app · a lit keyboard · three remotes",
  title: "The whole desk, run from one Mac.",
  lead: "vizMac lights every key of the keyboard from the menu bar. Three little remotes run it from the desk: two with a knob, one that used to be a game console.",
  // 25 effects [README Effects: 3 keys + 2 audio + 3 ambient + 17 Noodle] · 23 palettes + Live [README]
  // 5 modes [APP enum Mode, MODE_COUNT] · 3 remotes = 2 desk controllers + the mini [BL 10-18] [BL 12-12]
  stats: "25 effects · 23 palettes + Live · 5 modes · 3 remotes",
};

export const FLEET: FleetDevice[] = [
  {
    id: "mac",
    num: "01 · the brain",
    name: "vizMac",
    role: "the Mac app",
    // [README "Mac app"] [SVC fps: 30]
    line: "Lives in the menu bar. Draws every key, 30 times a second.",
    tags: ["menu bar", "web UI"],
  },
  {
    id: "keyboard",
    num: "02 · the canvas",
    name: "The keyboard",
    role: "ROCCAT Vulcan Pro TKL",
    // [README l.3-5] [BUILD "The keyboard side"]
    line: "Every key lit on its own, from the Mac.",
    tags: ["per-key RGB", "USB"],
  },
  {
    id: "controller",
    num: "03 · desk remote",
    name: "Controller",
    role: "knob + 16×8 LEDs",
    // [BUILD "The desk controller"] [BL 10-18] four key switches on the second
    line: "A knob, a screen and 128 LEDs. The second one has mode keys.",
    tags: ["two built", "5 modes"],
  },
  {
    id: "mini",
    num: "04 · pocket remote",
    name: "vizMac mini",
    role: "was a tinyfun 2.0",
    // [GS "vizMac mini"] [BL 12-12] [BL 12-12-sound]
    line: "A game console turned remote: a cross, a glow and sounds.",
    tags: ["240×240", "5 modes"],
  },
];

/** The dashed strip under the cards. [BL 09-27-wled] [BL 12-03] */
export const FLEET_WLED = {
  title: "And your WLED lights.",
  text: "Not something we build: vizMac and the remotes run the ones already on your Wi-Fi.",
};

export interface Wire {
  n: number;
  path: string;
  title: string;
  text: string;
}

export const TOGETHER = {
  title: "The Mac does the thinking.",
  lead: "Everything hangs off the vizMac app. The keyboard is on USB. The remotes and the lights are on Wi-Fi.",
};

export const WIRES: Wire[] = [
  {
    n: 1,
    path: "Mac → keyboard · USB",
    title: "Every key, 30 times a second",
    // [SVC fps: 30] [README "When vizMac quits"]
    text: "vizMac redraws each key over USB. Quit it and the keyboard's own lighting comes back.",
  },
  {
    n: 2,
    path: "Mac → remotes · Wi-Fi",
    title: "The beat, never pixels",
    // [BUILD] Bonjour + 6-character code; [BL 09-25-controller] render on the device; [CFG RENDER_MS 25] = 40 fps
    text: "They find vizMac by name and pair once with a 6-character code. vizMac sends the clock, the audio and your keypresses. Each remote draws the effect itself.",
  },
  {
    n: 3,
    path: "remotes → lights · Wi-Fi",
    title: "Straight to the lights",
    // [BL 09-27-wled] "talks to the lights directly, so it works with the Mac asleep"; Lights card picks the list
    text: "The remotes talk to your WLED lights directly, so they still work while the Mac sleeps. The web UI picks which lights they list.",
  },
];

/** Mode hue tokens (ui_gfx.h) for the five modes, keyed like FleetMode.id. */
export interface FleetMode {
  id: ModeId;
  name: string;
  body: string;
  /** one line for the hero's mode cards (same sources as body) */
  tag: string;
  ctl: { screen: string; leds: string };
  mini: { screen: string };
  /** [key, what it does] under each drawing. Keys: "turn" | "KO" | "OK" | "▲▼" */
  ck: [string, string][];
  mk: [string, string][];
  rows: [string, string][];
  /** its section on the remotes page, /vizmac/controller */
  more?: string;
}

// Screens: devtool.py captures from the second desk controller and the mini
// (Dec 12, 2026; mini review round). WLED and the Modes card are the build log's
// v2 captures (wled-peek.jpg, v2-mode-card.jpg). Bottom rows of each screen are
// the controls below. Holds: [MINI §2 table] and SHORTCUTS below.
export const FLEET_MODES: FleetMode[] = [
  {
    id: "keys",
    name: "Keys",
    body: "The keyboard's effect. Pick one, tune it, change the palette.",
    tag: "Pick, tune and colour the keyboard's effect.",
    ctl: { screen: F + "ctl-home.png", leds: L + "keys.png" },
    mini: { screen: F + "mini-home.png" },
    ck: [["turn", "effect"], ["KO", "menu"]],
    mk: [["▲▼", "effect"], ["OK", "menu"]],
    rows: [
      ["On the LEDs", "the keyboard's effect, live"],
      ["On the mini", "a live 16×8 preview on the screen"], // [BL 12-12]
      ["Hold KO / OK", "tune the effect"],
    ],
    more: "keys",
  },
  {
    id: "np",
    name: "Now Playing",
    // [BL 09-27-now-playing]
    body: "Spotify or Music: album art, the song and how far in. Skip and pause from the desk.",
    tag: "Album art, skip and pause from the desk.",
    ctl: { screen: F + "ctl-np.png", leds: L + "np.png" },
    mini: { screen: F + "mini-np.png" },
    ck: [["turn", "skip"], ["KO", "pause"]],
    mk: [["▲▼", "skip"], ["OK", "pause"]],
    rows: [
      ["On the LEDs", "an EQ of the Mac's audio, in a palette you pick"],
      ["Hold KO / OK", "back to the start of the song"],
    ],
    more: "np",
  },
  {
    id: "clock",
    name: "Clock",
    // [BL 09-27-now-playing] focus timer, keyboard flashes green (TIMER_DONE)
    body: "An analog face and a focus timer. When it ends, the keyboard flashes green.",
    tag: "An analog face and a focus timer.",
    ctl: { screen: F + "ctl-clock.png", leds: L + "clock.png" },
    mini: { screen: F + "mini-clock.png" },
    ck: [["turn", "length"], ["KO", "start"]],
    mk: [["▲▼", "length"], ["OK", "start"]],
    rows: [
      ["On the LEDs", "the time, as digits"],
      ["On the mini", "a soft chime when the timer ends"], // [BL 12-12]
      ["Hold KO / OK", "stop the timer"],
    ],
    more: "clock",
  },
  {
    id: "wled",
    name: "WLED",
    // [BL 12-03] [BL 10-28-wled] palettes, live peek [V2 step 4]
    body: "Your lights: on, off, brightness, presets, effects and palettes, with a live peek.",
    tag: "Your lights: on, off, presets, palettes.",
    ctl: { screen: F + "ctl-wled.jpg", leds: L + "wled.png" },
    mini: { screen: F + "mini-wled.png" },
    ck: [["turn", "move"], ["KO", "on/off"]],
    mk: [["▲▼", "move"], ["OK", "open"]],
    rows: [
      ["On the LEDs", "one bar per light, or the light you're on, live"], // [V2 step 4]
      ["Hold KO / OK", "that light on or off"],
    ],
    more: "wled",
  },
  {
    id: "mac",
    name: "Mac",
    // [BL 10-28] variant A: knob = volume, KO = play/pause, hold KO = six F-row keys
    body: "A remote for the Mac itself: volume, play and pause, and six F-row keys.",
    tag: "Volume, play and pause, F-row keys.",
    ctl: { screen: F + "ctl-mac.png", leds: L + "mac.png" },
    mini: { screen: F + "mini-mac.png" },
    ck: [["turn", "volume"], ["KO", "play"]],
    mk: [["▲▼", "volume"], ["OK", "play"]],
    rows: [
      ["On the LEDs", "a volume bar"], // [V2 step 2]
      ["Shortcut", "the bottom two mode keys together, on the second controller"], // [APP KEY_CHORD] [IN CHORD_MS] [CLIP]
      ["Hold KO / OK", "the F-key row"],
    ],
    more: "mac", // C24: the remotes page's #mac section
  },
];

/** The hero's mode-card callout, under the device cards. */
export const MODE_CARDS_COPY = {
  eyebrow: "five modes · on every remote",
  hint: "Tap one to see it on both remotes",
};

export const MODES_COPY = {
  eyebrow: "same five modes · every remote",
  title: "Pick a mode. Every remote has it.",
  lead: "The same code runs them all. The desk controller turns a knob, the mini presses a cross.",
  // [BL 09-27] modes keep running; the bottom row of every screen is its controls
  note: "Every mode keeps running when you switch. The bottom row of each screen says what the buttons do right now.",
};

/** One row of a device's spec list. `v` may use **bold**. */
export type Spec = [string, string];

export const SPREADS: Record<DeviceId, { chip: string; eyebrow: string; title: string; lead: string; specs: Spec[] }> = {
  mac: {
    chip: "the Mac app",
    eyebrow: "01 · the brain",
    title: "vizMac, in the menu bar",
    // [README "Mac app"] [BUILD "The keyboard side"]
    lead: "A skull in the menu bar for quick switches, a web UI for the rest. It draws the effects and keeps every remote in step.",
    specs: [
      ["Effects", "**25** in four groups: Keys, Audio, Ambient and 17 from Noodle 2K"], // [README Effects]
      ["Palettes", "**23**, plus Live: a new one rolled on demand"], // [README]
      ["Reacts to", "your typing and whatever the Mac plays"], // [README] [BL 09-24]
      ["Runs", "Spotify or Music, the Mac's volume and media keys, your WLED lights"], // [BL 09-27-*] [BL 10-28]
      ["Looks after", "pairing, sync and firmware updates for each remote"], // [README "Wi-Fi access"] [GS "Updates"]
    ],
  },
  keyboard: {
    chip: "the keyboard",
    eyebrow: "02 · the canvas",
    title: "One key at a time",
    // [README l.3-5] [BUILD]
    lead: "A ROCCAT Vulcan Pro TKL. vizMac takes over its lighting and paints every key on its own.",
    specs: [
      ["Keyboard", "ROCCAT Vulcan Pro TKL"],
      ["Link", "USB, every key redrawn **30×** a second"], // [SVC fps: 30]
      ["Keeps going", "waits for the keyboard, and comes back after an unplug or sleep"], // [README "Mac app"]
      ["On quit", "the keyboard's own lighting comes back, as it was"], // [README "When vizMac quits"]
    ],
  },
  controller: {
    chip: "desk controller",
    eyebrow: "03 · the desk remote",
    title: "A knob next to the keyboard",
    // [BUILD "The desk controller"]
    lead: "Turn to move, press KO to choose. The LEDs on top show what the mode is doing.",
    specs: [
      ["Board", "Waveshare ESP32-S3-Tiny, in a printed case"], // [BL 09-25]
      ["Screen", "2.4\", 240 × 320"], // [CFG SCREEN_W/H]
      ["Controls", "a knob with a push, and the KO button"], // [BL 09-25]
      ["LEDs", "16 × 8 from two 8 × 8 panels, drawn on the controller at 40 fps"], // [BL 09-25] [CFG RENDER_MS 25]
      ["Two built", "the second adds **four mode keys**. The bottom two together open Mac"], // [BL 10-18] [BL 10-28] [CLIP]
    ],
  },
  mini: {
    chip: "vizMac mini",
    eyebrow: "04 · the pocket remote",
    title: "It used to be a game console",
    // [GS "vizMac mini"] [BL 12-12] VIZMAC_MINI build flag
    lead: "A tinyfun 2.0 now runs the desk controller's code, switched by one build flag. All five modes made it.",
    specs: [
      ["Screen", "240 × 240, every page redrawn for the square"], // [CFG mini block] [BL 12-12]
      ["Controls", "a cross and OK. **Up means more** on any value"], // [GS "Buttons"]
      ["Light", "one LED glows the average colour of the mode's LEDs. The effect preview is on the screen"], // [BL 12-12]
      ["Sound", "tinyfun's menu sounds, a note per mode, a chime when a timer ends"], // [BL 12-12-sound] [MINI D78-81]
      ["Updates", "its own, from the web UI. It only takes firmware made for the mini"], // [GS "Updates"]
    ],
  },
};

/** The mini's buttons. [GS "Buttons"] [MINI §2] */
export const MINI_PAD: [string, string][] = [
  ["▲▼", "move"],
  ["OK", "choose"],
  ["▶", "choose"],
  ["◀", "back"],
  ["hold ◀", "modes"],
  ["hold OK", "shortcut"],
];

/** How the mini became a remote. [BL 12-12] [BL 12-12-sound] [MINI D1] */
export const MINI_STORY = {
  title: "From game console to remote",
  steps: [
    { t: "It started as tinyfun 2.0.", d: "A cross, an OK button, a square screen and a speaker." }, // [TF2]
    { t: "Same code as the desk controller.", d: "One build flag switches it, so a fix lands on both." }, // [BL 12-12]
    { t: "A few swaps for a smaller box.", d: "The cross replaces the knob. The LED panel becomes a preview on the screen." }, // [BL 12-12]
    { t: "Built overnight.", d: "An agent team planned it, drew every screen and checked each step on the real board." }, // [BL 12-12]
  ],
  // [BL 12-12-sound] trap: the ST7789 tune written twice, ~400 ms apart, backlight last
  fix: "The first morning the screen looked washed out. The fix was timing: send the panel's tune twice, about 400 ms apart, backlight last.",
  // [BL 12-12-sound] each Modes card its own note on a pentatonic ladder; level not published (MINI D80)
  sound: "It kept tinyfun's sounds. Each mode card plays its own note on a pentatonic ladder, so you hear where you are.",
};

export const BAND = {
  eyebrow: "see it run",
  title: "Two remotes, one desk.",
  // [BL 12-12-sound] media caption "Both controllers driving the keyboard, then the WLED lights."
  lead: "The desk controller and the mini drive the same keyboard and the same lights. Use whichever one is closer.",
  caption: "both remotes driving the keyboard, then the WLED lights",
};

export const UPDATES = {
  title: "Updates come from the Mac",
  // [GS "Updates"] per-board bundles; ~1 min over Wi-Fi (UPDATE_STEPS)
  text: "vizMac carries the firmware for each board. One click in the web UI, about a minute over Wi-Fi.",
};

// ------------------------------------------------------------------ media

/** Real photos and clips from the build log, resized (stills ≤ 1200 px, clips 540-960 px, no audio). */
export const MEDIA = {
  controllerSine: {
    src: M + "controller-sine.jpg",
    w: 900,
    h: 1200,
    alt: "The second desk controller: Keys mode on the screen, a rainbow on its 16 by 8 LEDs, the knob and KO below, four key switches down the right",
  },
  keySwitches: {
    src: M + "key-switches-modes.mp4",
    poster: M + "key-switches-modes.jpg",
    w: 540,
    h: 960,
    alt: "A finger pressing the controller's mode keys, switching between modes",
  },
  miniXorcery: {
    src: M + "mini-xorcery.jpg",
    w: 900,
    h: 1200,
    alt: "vizMac mini on the desk: a clear case with a purple screen frame showing Keys mode and the effect's live preview, a purple cross and OK button",
  },
  miniModes: {
    src: M + "mini-modes.mp4",
    poster: M + "mini-modes.jpg",
    w: 540,
    h: 960,
    alt: "A thumb on the mini's cross, browsing the keyboard's effects",
  },
  keyboard: {
    src: M + "keyboard-vortex.mp4",
    poster: M + "keyboard-vortex.jpg",
    w: 960,
    h: 540,
    alt: "The Vulcan Pro TKL running a Noodle effect, every key a different colour",
  },
  both: {
    src: M + "mini-and-controller.mp4",
    poster: M + "mini-and-controller.jpg",
    w: 1280,
    h: 720,
    alt: "The desk controller and the mini side by side, both on Keys, the keyboard lit behind them",
  },
} as const;

// ------------------------------------------------------------------ guide + remotes pages
// /vizmac/guide and /vizmac/controller (the remotes page). Checked Dec 12, 2026
// against desk controller 6ea2612 and mini dcb1f09. Audit, stale-fact tables and
// the copy these strings come from: docs/comps/vizmac-fleet/guide-controller-audit.md.
// More source codes, on top of the overview's:
//   IN    firmware/controller/src/input.h (both boards' buttons)
//   AMAC  app_mac.cpp   AWLED app_wled.cpp   ACLK app_clock.cpp   WS wifisetup.cpp
//   MKEYS firmware/controller/src/mini/keys.inc (the mini's Status rows)
//   MAPP  firmware/controller/src/mini/app.inc (the mini's hints)
//   WEB   vizmac/web/index.html (lines as of f4d115d)   MENU vizmac/menubar.py
//   SITEG docs/site/guide.html (WLED rows, Dec 3-4)     WPP  docs/wled-picker-plan.md
//   CAP   devtool.py captures from the mini, Dec 12 (go / preview only)
//   CLIP  media/key-switches-modes.mp4, frame by frame (the mode keys, top to bottom)

/** The firmware each board ran when the remotes page was checked. [BUNDLE controller.json 6ea2612, mini.json dcb1f09] */
export const REMOTES_PAGE_FW = { controller: "Dec 04", mini: "Dec 12" };

export type Glyph = "turn" | "push" | "ko" | "sleep";

/** A real screen or an earlier mock. `dev` picks the frame: desk 3:4, mini square. */
export interface Screen {
  src: string;
  dev: "controller" | "mini";
  caption: string;
  alt: string;
  /** a pre-v2 mock (before Oct 28): captioned "earlier look" [BL 10-28-look] */
  old?: boolean;
}

const mock = (id: string, caption: string, alt: string): Screen => ({ src: shot(id), dev: "controller", caption, alt, old: true });
const desk = (file: string, caption: string, alt: string): Screen => ({ src: F + file, dev: "controller", caption, alt });
const mini = (file: string, caption: string, alt: string): Screen => ({ src: F + file, dev: "mini", caption, alt });

// ------------------------------------------------------------------ guide (/vizmac/guide)

export const GUIDE_TOC: TocItem[] = [
  { id: "menubar", name: "the menu bar app" },
  { id: "web", name: "the web UI" },
  { id: "controller", name: "the remotes" }, // anchor kept; the remotes page has the rest
  { id: "help", name: "if something's off" },
];

export interface Row {
  k: string;
  v: string;
}

export const MENU_GROUPS: { label: string; rows: Row[] }[] = [
  {
    label: "effects",
    rows: [
      { k: "First line", v: "Keyboard connected, or what it's waiting for. A **?** next to the skull means no keyboard yet." },
      { k: "Keys, Audio, Ambient, Noodle", v: "Pick an effect. The one playing has a tick." },
      // [MENU l.65-74] [README Noodle] [BL 10-08]
      {
        k: "Palette (Noodle effects)",
        v: "23 palettes, then **Live**: one vizMac makes up. **Roll a new Live palette** makes new colours. **Random palette** picks another, or rolls.",
      },
      { k: "Brightness", v: "25, 50, 75 or 100%. Finer steps in the web UI." },
    ],
  },
  {
    label: "behaviour",
    rows: [
      { k: "React to keypresses", v: "Effects get your keypresses. The Keys effects need it." },
      { k: "React to Mac audio", v: "Effects get the Mac's audio. The Audio effects need it, and most Noodle effects use it." },
      { k: "Start at login", v: "Opens vizMac when you log in." },
    ],
  },
  {
    label: "wi-fi",
    rows: [
      { k: "Allow controller on Wi-Fi", v: "Lets the remotes and your phone in. Off by default." }, // [MENU l.85] [README "Wi-Fi access"]
      { k: "Pairing code", v: "Click to copy it. The Wi-Fi address sits next to it." },
      { k: "New pairing code", v: "Makes a new one. Every remote needs the new code." }, // [WEB l.424]
    ],
  },
  {
    label: "app",
    rows: [
      { k: "Open Web UI…", v: "Opens the web UI in your browser." },
      { k: "Quit (restore onboard lighting)", v: "The keyboard goes back to its own lighting." },
    ],
  },
];

export const WEB_EFFECTS: string[] = [
  "**Left:** every effect, in four groups. Click one to play it.",
  "**Top:** a live copy of the keyboard.",
  "**The effect's card:** its settings as sliders. **Reset to defaults** puts them back.",
  // [WEB l.343-356]
  "**Noodle effects** get a palette grid: 23 palettes plus Live. **🎲 Roll Live** makes a new Live one. **Random** picks for you.",
];

export const EFFECT_GROUPS: Row[] = [
  { k: "Keys", v: "reactive (flash and fade), ripple (rings from each key), heatmap (keys warm up as you type)" },
  { k: "Audio", v: "spectrum (16-band EQ, bass on the left), pulse (breathes with the bass, new color per beat)" },
  { k: "Ambient", v: "rainbow, noise, solid" },
  { k: "Noodle", v: "17 effects from Noodle 2K, like plasma, soap and vortex. Each has a palette." },
];

export const WEB_KEYBOARD: string[] = [
  "**Brightness**, 1 to 100%. For every effect.",
  "**React to keypresses** and **React to Mac audio**, as in the menu.",
  "**The meter** shows bass, mid, treble and beat while audio is on.",
  "**Send LED preview to** {maconly} streams a small live copy of the keyboard to a WLED device. Type its name or address and a size. 16 × 8 is the default.",
];

export const PAIRING_STEPS: string[] = [
  "On the Mac, tick **Allow controller / phone on Wi-Fi** in the Keyboard card. Or use the skull menu.",
  "Note the 6-character pairing code, like `ABC234`. Letters and the digits 2 to 9. Never 0, O, 1 or I.",
  "On a phone, open the address shown next to the code. Type the code once. The browser remembers it.",
];

/** The Mac card. [WEB l.203-221, l.615-640] [BL 10-28-look] */
export const WEB_MAC = {
  lead: "The Mac's volume and media keys, the same ones Mac mode has on the remotes.", // [WEB l.203-205]
  items: [
    "**Volume:** a gauge and a slider. **Mute** next to it.", // [WEB l.206-213]
    "**Six keys:** dimmer, brighter, previous, play/pause, next, mute.", // [AMAC CAPS[6]] [BL 10-28-look]
    "**The output:** the card names the speaker or headphones playing.", // [WEB showMac() "Output: …"]
    "**The bottom two mode keys** on the second controller open the same thing on the desk.", // [WEB l.204] [BL 10-28] [CLIP]
  ],
  // [WEB l.217-220, l.636]
  warn: "Volume and mute work without it. For the other keys: System Settings › Privacy & Security › Accessibility › vizMac. On the Mac, the card has an **Open settings** button.",
};

/** The Controllers card: one row per remote. [WEB l.531-570] [MINI D67-69] */
export const WEB_CONTROLLERS: string[] = [
  "The firmware this copy of vizMac carries for each board, and its date.", // [WEB l.566-567]
  "Each remote that's online: **Controller** or **vizMac mini**, and the firmware it runs.", // [WEB l.533, l.556-557]
  "**Update to …** when vizMac has newer firmware for that board. See [updates](/vizmac/controller#update).", // [WEB l.552]
  "**Can't send to it:** vizMac can't reach that remote. Turn on Local Network for vizMac, then restart vizMac.", // [WEB l.555] [BL 10-22]
  "\"No controller online\": it shows up a few seconds after it connects.", // [WEB l.570]
];

export const WEB_LIGHTS_LEAD =
  "vizMac finds the WLED lights on your Wi-Fi by itself. This card picks which ones the remotes' WLED mode lists, and in which order."; // [WEB l.224]

export const WEB_LIGHTS: Row[] = [
  { k: "Each row", v: "Its color, name, address and LED count. Then its brightness, Off, or Offline." },
  { k: "Show", v: "Tick the lights the remotes should list." },
  { k: "▲ ▼", v: "Move a light up or down the list." },
  { k: "Open", v: "The light's own WLED page, for presets, segments and settings." },
  // [SITEG cb64f09] [WPP step 3 "max 16"] [WEB l.226-231, l.498]
  {
    k: "Favourite effects",
    v: "Up to 16, for every light. They're the top shelf of Effect on the remotes. Add one from the list, remove one with ×. Stars set on a remote show up here too.",
  },
];

/** macOS permissions. [GS Permissions] [WEB l.217, l.555] [BL 10-22] [BL 10-28] */
export const PERMISSIONS = {
  lead: "macOS asks once for each. All in System Settings › Privacy & Security.",
  rows: [
    { k: "Input Monitoring", v: "The keyboard's lighting and your keypresses." },
    { k: "System Audio Recording", v: "Audio effects, and the Now Playing EQ on the remotes." },
    { k: "Automation › Spotify, Music", v: "Now Playing: reading and controlling them." },
    { k: "Accessibility", v: "Mac mode's play, skip and brightness keys. Volume and mute work without it." },
    { k: "Local Network", v: "Sending the beat to the remotes." },
  ] as Row[],
  note: "Rebuilt the app? macOS may ask again.",
};

export interface Fix {
  title: string;
  body: string;
}

/** Fixes on the Mac. [README] [GS] re-checked Dec 12 */
export const FIXES_MAC: Fix[] = [
  {
    title: "The skull has a ? next to it",
    body: "No keyboard yet. Plug it in. The first line of the skull menu says what vizMac is waiting for. It reconnects by itself after unplugging or sleep.",
  },
  {
    title: "It says there's a permission problem",
    body: "Input Monitoring is off for vizMac. System Settings › Privacy & Security › Input Monitoring › vizMac. After a rebuild, macOS may ask again.",
  },
  {
    title: "Audio effects don't move",
    body: "Turn on **React to Mac audio**. Allow System Audio Recording for vizMac. Check it with `.venv/bin/vizmac audio-test`.",
  },
  {
    title: "Now Playing says Spotify is closed",
    body: "Open Spotify or Music. If one is open, check Privacy & Security › Automation › vizMac. Browser tabs never show up.",
  },
  {
    title: "The keyboard kept vizMac's colors after a crash",
    body: "Run `.venv/bin/vizmac restore`. Its own lighting comes back.",
  },
  {
    title: "It says another vizMac process is already controlling the keyboard",
    body: "Only one copy can drive it. The message names the other process (its pid). Stop that one first.",
  },
];

/** Fixes on a remote. Sources per row. */
export const FIXES_REMOTE: Fix[] = [
  {
    // [CAP mini-find] [PAIR_SCREENS]
    title: "A remote says Finding vizMac",
    body: "Open vizMac and turn on **Allow controller on Wi-Fi**. Put the remote on the same Wi-Fi as the Mac. KO or OK searches again.",
  },
  {
    // [MINI D24] [MAPP l.61] [CAP mini-code]
    title: "A remote says Code rejected",
    body: "Enter the code from the skull menu. Desk: turn picks a letter, KO goes on. Mini: ▲▼ picks, OK goes on, ◀ goes back a letter.",
  },
  { title: "It's stuck on Joining Wi-Fi", body: "KO (or OK) opens [Wi-Fi setup](/vizmac/controller#wifi). Use a 2.4 GHz network." }, // [MINI §2]
  {
    // [AMAC draw] [WEB l.217]
    title: "Mac mode says Keys need Accessibility",
    body: "Turn on vizMac in Privacy & Security › Accessibility. Volume and mute already work.",
  },
  {
    // [AMAC drawNoMac]
    title: "Mac mode says Mac not found",
    body: "vizMac isn't answering: is the Mac asleep? If it says **Update vizMac on the Mac**, that copy is too old for Mac mode. KO searches again.",
  },
  {
    // [WEB l.555]
    title: "The Controllers card says Can't send to it",
    body: "Turn on vizMac in Privacy & Security › Local Network, then restart vizMac.",
  },
  {
    // [GS "Updates"]
    title: "The mini shows up as Controller, with no update",
    body: "vizMac was started before it knew the mini. Quit it and open it again.",
  },
  {
    // [KEYS callout] the mini has no LED panel [MINI D41]
    title: "The LEDs are upside down or swapped",
    body: "Desk controller: Keys › Menu › Status › LED panels. Turn each panel until the test pattern is the right way up.",
  },
];

/** The pointer card to the remotes page. [APP MODES[]] [BL 12-12] */
export const GUIDE_POINTER = {
  title: "The remotes have their own page.",
  body: "Desk controller and mini: every button, the five modes, Wi-Fi setup and updates.",
  cta: "Open the remotes page",
};

// ------------------------------------------------------------------ the remotes page (/vizmac/controller)

export const REMOTES_TOC: TocItem[] = [
  { id: "buttons", name: "buttons" },
  { id: "modes", name: "Modes" }, // what every hint and back pill says [APP hints {"push","Modes"}] [BL 10-14]
  { id: "kbleds", name: "Keyboard LEDs" },
  { id: "sleep", name: "sleep" },
  { id: "keys", name: "Keys" },
  { id: "np", name: "Now Playing" },
  { id: "clock", name: "Clock and focus timer" },
  { id: "wled", name: "WLED" },
  { id: "mac", name: "Mac" },
  { id: "mini", name: "only on the mini" },
  { id: "wifi", name: "Wi-Fi setup" },
  { id: "update", name: "updates" },
];

export const REMOTES_HERO = {
  // C2 [BUNDLE]
  // non-breaking spaces inside each item, so a date never splits across lines on phones
  eyebrow: `the remotes · desk\u00a0${REMOTES_PAGE_FW.controller.replace(" ", "\u00a0")} · mini\u00a0${REMOTES_PAGE_FW.mini.replace(" ", "\u00a0")}`,
  title: "A knob or a cross. Same five modes.", // C1 [APP enum Mode … M_MAC, MODE_COUNT] [BL 12-12]
  // [BL 10-18] [BL 12-12 "switched by a VIZMAC_MINI build flag"]
  lead: "Two desk controllers and vizMac mini run the same code. Every button, every mode, Wi-Fi setup and updates. The Mac side is in the user guide.",
};

/** The TOC cheat sheet: one row per meaning, desk caps then mini caps. Caps: KeyCap names. [IN] */
export const CHEAT: { v: string; hold?: boolean; desk: string[]; mini: string[] }[] = [
  { v: "move", desk: ["turn"], mini: ["▲", "▼"] },
  { v: "choose", desk: ["KO"], mini: ["OK"] }, // ▶ chooses too [IN]
  { v: "back", desk: ["push"], mini: ["◀"] },
  { v: "shortcut", hold: true, desk: ["KO"], mini: ["OK"] }, // [IN KO_HOLD_MS / OK_HOLD_MS 800]
  { v: "sleep", hold: true, desk: ["sleep"], mini: ["◀"] }, // [IN KNOB_SLEEP_MS, LEFT_SLEEP_MS 2000]
];

export const BUTTONS_LEAD = "Three remotes, two kinds. Same meanings on both: move, choose, back, shortcut."; // [IN header] [BL 12-12]

/** The two device cards. */
export const REMOTE_SPECS: Record<"controller" | "mini", Spec[]> = {
  controller: [
    ["Screen", "2.4\", 240 × 320"], // [CFG SCREEN_W/H]
    ["Controls", "a knob you can push, and KO"], // [BL 09-25]
    ["Lights", "16 × 8 LEDs on top"], // [BL 09-25]
    ["Two built", "the second has **four mode keys**"], // [BL 10-18]
  ],
  mini: [
    ["Screen", "240 × 240"], // [CFG mini block]
    ["Controls", "a cross and OK"], // [MINI §2]
    ["Lights", "one glow LED, and a speaker"], // [MINI §4] [BL 12-12-sound]
    ["Was", "a tinyfun 2.0 game console"], // [BL 12-12] [TF2]
  ],
};

/**
 * The buttons side by side. Cells: text with {key} caps ({turn} {push} {KO} {OK}
 * {▲} {▼} {◀} {▶}), then **bold** etc. as Rich.
 */
export const BUTTON_TABLE: { k: string; desk: string; mini: string }[] = [
  { k: "Move, change", desk: "{turn} Turn", mini: "{▲} {▼}" }, // [IN] [MINI §2]
  { k: "Choose", desk: "{KO}", mini: "{OK} or {▶}" }, // [IN]
  { k: "Shortcut", desk: "Hold {KO}", mini: "Hold {OK}" }, // [IN KO_HOLD_MS / OK_HOLD_MS 800]
  { k: "Back one level", desk: "{push} Push the knob", mini: "{◀}" }, // [IN]
  { k: "Straight to Modes", desk: "Push a few times, or a mode key", mini: "Hold {◀}" }, // [IN LEFT_TOP_MS 600]
  { k: "Sleep", desk: "Hold the knob 2 s", mini: "Keep holding {◀}, 2 s" }, // [IN KNOB_SLEEP_MS, LEFT_SLEEP_MS 2000]
];

export const BUTTON_NOTES: string[] = [
  "**On the mini, up means more.** Volume, minutes, brightness, any value you edit. In lists, ▼ is the next row.", // [MINI §2, D7] [GS "Buttons"]
  "**Hold ▲ or ▼** to repeat. It speeds up after 1.5 s, except volume, which never jumps.", // [IN mini repeat] [MINI D10]
];

/** "Read the bottom line." [MINI D23] */
export const BOTTOM_LINE =
  "Every screen ends with what the buttons do right now. The mini draws its cross with the arm you need lit.";

/**
 * The mode keys on the second controller, top to bottom. The pins are PIN_KEY1..4
 * [CFG]; the order down the strip is from the clip [CLIP]: X opens WLED, 2 Clock,
 * 1 Now Playing, the skull Keys. `cap` is the keycap's legend.
 */
export const MODE_KEYS: { n: number; cap: string; mode: ModeId; name: string }[] = [
  { n: 1, cap: "skull", mode: "keys", name: "Keys" },
  { n: 2, cap: "1", mode: "np", name: "Now Playing" },
  { n: 3, cap: "2", mode: "clock", name: "Clock" },
  { n: 4, cap: "X", mode: "wled", name: "WLED" },
];

export const MODE_KEYS_COPY = {
  line: "The second desk controller has four keys down its side.", // [BL 10-18]
  items: [
    "**One key, one mode,** top to bottom: Keys, Now Playing, Clock, WLED.", // [BL 10-18] [CFG PIN_KEY1..4] [CLIP]
    "**Any screen, even asleep.** One press wakes it and opens the mode.", // [APP handle() "wakes and acts in one press"]
    "**Already there?** The key takes you to that mode's main page. A quick way out of any screen.", // [BL 10-18]
    "**The bottom two together: Mac mode.** (Keys 3 and 4 in the firmware.) A lone press on either waits 80 ms for its partner, too short to notice.", // [IN CHORD_MS 80] [BL 10-28] [CLIP]
  ],
  small: "The first controller has no keys. Mac is the fifth card in Modes.", // [BL 10-28] [MEM 10-18 "bare pins float high"]
};

/** Hold KO or OK. The hold does the same on both. Per-row sources. */
export const SHORTCUTS: Row[] = [
  { k: "Keys, main page", v: "Tune: this effect's settings." }, // [IN] [GS Buttons]
  { k: "Now Playing", v: "Restart the song, and the EQ palette." }, // [GS Buttons]
  { k: "Clock, timer running or paused", v: "Stop the timer." }, // [GS Buttons]
  { k: "WLED list", v: "That light on or off. On **All lights**: all of them." }, // [AWLED onInput LIST Hold]
  { k: "A WLED light's page", v: "That light on or off." }, // [AWLED onLight Hold]
  { k: "WLED effect shelf", v: "Star the effect for Favourites." }, // [SITEG] [BL 12-03]
  { k: "WLED palette wall", v: "Jump to the next group." }, // [SITEG] [AWLED onWall Hold]
  { k: "Mac", v: "The F-row keys." }, // [AMAC Hold] [GS Buttons]
  { k: "Anywhere else", v: "Nothing." },
];

export const MODES_LEAD = "The top level. Five modes, and they keep running while you're elsewhere."; // [APP] [BL 09-27]

export const MODES_TOP: string[] = [
  "**Five cards:** Keys, Now Playing, Clock, WLED, Mac.", // [APP MODES[]]
  "**Desk:** turn to flip, the LEDs flip with it. KO opens. Push opens too, once you've been there half a second.", // [BL 10-01] [BL 10-14] [APP TOP_PUSH_GUARD_MS 500]
  "**Each card is live:** the effect, the song, the time and timer, the lights, the volume.", // [APP glances] [CAP]
  "**Opens on the page you left.** After a restart it starts in the mode you used last.", // [APP enterMode, uiPrefs "mode"]
  "**Left alone 30 s,** Modes opens the card you're on. Inside a mode, 30 s goes back to its main page.", // [CFG IDLE_HOME_MS] [APP l.1669-1673]
];

export const MODES_MINI = "▲▼ slide the cards. Each card plays its own note. OK or ▶ opens."; // [MINI §3 Modes] [BL 12-12-sound] [APP onTop]

export const MODES_SHOTS: Screen[] = [
  desk("ctl-modes-keys.jpg", "desk · Keys card", "Modes on the desk controller: the Keys card, Xorcry with the Sunset palette"),
  mini("mini-top-keys.png", "mini · Keys card", "Modes on the mini: the Keys card, Reactive, 1 of 3"),
  mini("mini-top-np.png", "mini · Now Playing card", "Modes on the mini: the Now Playing card, paused at 1:30 of 2:13"),
];

export const KBLED_LEAD = "Each mode draws its own thing on the 16 × 8 LEDs. To show the keyboard's effect there in every mode instead:";

export const KBLED_STEPS: string[] = [
  "In Keys, KO for the Menu, then open **Keyboard**.",
  "Turn down to **Keyboard LEDs**.",
  "KO switches it: **Each mode's own** or **In every mode**. Saved on the controller.",
];

// [MINI §4 "the Keyboard LEDs setting still works"] [CAP mini-keyboard]
export const KBLED_MINI = "Keys › OK › Keyboard › ▼ to Keyboard LEDs › OK. The glow LED follows the same setting.";

export const KBLED_SHOTS: Screen[] = [
  mock("m-keys-leds", "desk · each mode's own", "Keyboard page, Keyboard LEDs off: Each mode's own"),
  mock("m-keys-leds-always", "desk · in every mode", "Keyboard page, Keyboard LEDs on: In every mode"),
  mini("mini-keyboard.png", "mini · Keyboard", "The mini's Keyboard page: Brightness 98%, React to keys, React to audio, Keyboard LEDs: Each mode's own"),
];

/** Sleep, side by side. [IN] [MINI D25, D33] [APP handle()] */
export const SLEEP_TABLE: { k: string; desk: string; mini: string }[] = [
  {
    k: "Sleep",
    desk: "Hold the knob 2 s. The push goes back one level first.",
    mini: "Hold {◀}. At 0.6 s you're on Modes and the bottom bar fills: **Hold to sleep**. At 2 s it says Sleeping, then goes dark.",
  },
  { k: "Wake", desk: "Any turn or press. A mode key wakes and opens its mode.", mini: "Any button." },
  { k: "The first press", desk: "Only wakes it.", mini: "Only wakes it." },
  { k: "Wakes on", desk: "The mode's main page.", mini: "The screen it left." },
];

export const SLEEP_NOTES: string[] = [
  "**With the Mac:** sleeps when the Mac's screens sleep, lock or start the screen saver. Wakes with the Mac.", // [APP l.1643-1655]
  "**Woken by hand** while the Mac sleeps, it stays awake until the Mac changes again.", // [APP]
  "**Other wake-ups:** an update, or the focus timer ending.", // [APP l.1642]
];

export type GlyphRow = { glyph: Glyph; k: string; v: string };

export const KEYS_LEAD = "The keyboard's effect. The LEDs show the keyboard, live.";

// [CAP ctl-home]
export const KEYS_MAIN =
  "The main page: the effect, its group, where it sits in that group (like **16 of 17**), its palette, and three chips: keyboard, brightness, audio.";

export const KEYS_CONTROLS: GlyphRow[] = [
  { glyph: "turn", k: "Turn", v: "Next or previous effect. It switches when the knob rests." },
  { glyph: "ko", k: "KO", v: "The Menu." },
  { glyph: "ko", k: "Hold KO", v: "Tune, the effect's settings." },
  { glyph: "push", k: "Push", v: "Back to Modes." },
];

// [BL 12-12] [MINI §3] [CAP mini-keys-live]
export const KEYS_MINI = "No LEDs, so the main page draws a live 16 × 8 preview of the effect. ▲▼ change the effect, OK opens the Menu.";

export const KEYS_MENU_LINE = "KO (mini: OK) on the main page. Desk: four tiles. Mini: a list of four."; // [MINI D21]

export const KEYS_MENU: Row[] = [
  { k: "Effects", v: "All 25. Turn to browse, KO plays one." },
  {
    k: "Tune",
    v: "The effect's settings. KO edits a row, turn changes it, KO is done, push undoes. The palette row opens Palette.",
  },
  // [README Noodle] [BL 10-08]
  {
    k: "Tune › Palette",
    v: "Turn to try each one live. KO chooses. Push goes back to the old one. **Live** is last: open Palette while on Live and KO rolls new colours.",
  },
  { k: "Keyboard", v: "Brightness, React to keys, React to audio, and [Keyboard LEDs](#kbleds)." },
  // [MKEYS l.291-304] [MINI D41]
  {
    k: "Status",
    v: "Wi-Fi and signal, the Mac, keyboard, firmware date, audio, the remote's address, LED panels. On the mini, Wi-Fi, Glow and Sound come first.",
  },
];

export const KEYS_SHOTS: Screen[] = [
  mini("mini-effects.png", "mini · Effects", "The mini's Effects list: the Keys group, Reactive, Ripple, Heatmap, then Spectrum"),
  mini("mini-tune.png", "mini · Tune", "Tune for Impact on the mini: Palette Tertiary, Speed 17, Hue 0"),
  mini("mini-palette.png", "mini · Palette", "The Palette list on the mini: Red Tide, Ember, Tertiary ticked, Garnet, Retro. Try, Choose, Revert"),
];

export const NP_LEAD = "Spotify or Music, whichever is playing. vizMac never opens them for you.";

export const NP_CONTROLS: GlyphRow[] = [
  {
    glyph: "turn",
    k: "Turn",
    v: "Right: next song. Left: the song before. Turns add up (\"Next x3\") and go when the knob rests.",
  },
  { glyph: "ko", k: "KO", v: "Play or pause." },
  { glyph: "ko", k: "Hold KO", v: "Restart song, and the EQ palette." },
  { glyph: "push", k: "Push", v: "Back to Modes. While a skip is counting: cancel it." },
];

export const NP_NOTES: string[] = [
  "\"The song before\" is the previous song, even mid-song.",
  "Volume is in [Mac mode](#mac).", // [BL 10-28]
  "**The LEDs:** a 16-band EQ of the Mac's audio, bass on the left. Rainbow unless you pick a palette.",
];

export const NP_MINI = "▼ next song, ▲ the one before. The skip goes once you stop pressing."; // [MINI D54] [CFG KNOB_APPLY_MS 350]

export const NP_PALETTE_STEPS: string[] = [
  "Hold KO.",
  "Turn through Rainbow and the 23 palettes. The LEDs preview each one.",
  "KO chooses. Push goes back without changing it. The top row, **Restart song**, starts the song over.",
];

export const NP_SHOTS: Screen[] = [
  mock("m-np-skip", "desk · next x2", "Skipping: Next x2, skips when the knob rests"),
  mock("m-np-idle", "desk · nothing playing", "Nothing playing: KO resumes the last song"),
];

/** Dot colours are the clock hands'. */
export const CLOCK_FACE: { dot: string; text: string }[] = [
  { dot: "#9B59F6", text: "Hour hand: purple. On the LEDs, the hours are purple too." },
  { dot: "#2EE08A", text: "Minute hand: green. The minutes on the LEDs are green." },
  { dot: "#FF7A59", text: "Second hand: coral. It ticks once a second." },
  { dot: "", text: "The window at 6 shows the day and date. While a timer runs, it shows the countdown." },
  { dot: "", text: "The time comes from the Mac, in its time zone. Until it has it, the window says **Needs Wi-Fi**." },
];

export const CLOCK_LEAD = "An analog face on the screen, the time as digits on the LEDs. The focus timer lives on the dial.";

export const TIMER_STEPS: string[] = [
  "**Turn** to set the length. 1-minute steps up to 10, then 5-minute steps. 1 to 120 min. It starts at 25 and remembers your last one.",
  "**KO** starts it. A ring on the dial shows the time left. The bottom row shows when it ends and how many you've done today.",
  "While it runs: **turn** adds or takes a minute. **KO** pauses. KO again resumes.",
  "**Hold KO** to stop it. The length stays for next time.",
];

export const CLOCK_MINI = "▲ makes it longer, ▼ shorter. While it runs, ▲ adds a minute. The dial shows the time as digits too."; // [MINI D52, D54]

export const CLOCK_SHOTS: Screen[] = [
  mock("f-instrument-set", "desk · setting 30 min", "Setting the length: 30 min"),
  mock("f-instrument-run", "desk · running", "Running: the time left in the window, a ring on the dial"),
  mock("f-instrument-paused", "desk · paused", "The timer paused"),
  mock("m-clock-done", "desk · focus done", "Focus done: 25 min, 3 done today"),
];

export const TIMER_DONE: string[] = [
  "**Focus done** shows over whatever mode you're in, and wakes the screen.",
  "**Desk:** the LEDs flash green for 10 s, then glow dim. **Mini:** a soft chime. The keyboard flashes green on both.", // [ACLK l.126] [BL 12-12-sound]
  "**KO or push:** done. The flashing stops.",
  "**Turn right / ▲:** +5 min per click. It starts again when you stop.", // [MINI D54] [ACLK extendBy]
  "**Today** counts finished timers and minutes. It starts over at midnight.",
];

export const WLED_LEAD =
  "Your WLED lights, the ones you pick on the Mac. The remotes talk to them directly, so this works with the Mac asleep."; // [BL 09-27-wled]

export const WLED_STEPS: string[] = [
  "On the Mac, open the web UI's [Lights card](/vizmac/guide#lights).",
  "Tick **Show** on the lights you want, and order them with ▲ ▼.",
  "On a remote, open WLED. The list follows your picks.",
];

export const WLED_LIST: Row[] = [
  { k: "All lights", v: "KO opens a page for every light at once. **Hold KO**: all on, or all off." }, // [AWLED LIST] [BL 10-28-wled]
  { k: "A light", v: "KO opens it. **Hold KO** turns it on or off." }, // [AWLED LIST]
  { k: "Each row shows", v: "Its brightness, Off, or Offline." }, // [AWLED draw]
  { k: "The LEDs", v: "One bar per light, as tall as it is bright." },
];

export const WLED_LIGHT: Row[] = [
  { k: "Light", v: "KO switches it on or off. Hold KO does that from any row." }, // [AWLED onLight]
  { k: "Brightness", v: "KO, turn to set it, KO when done. Push undoes." }, // [AWLED] [SITEG]
  { k: "Preset ›", v: "KO opens the list. Turn, then KO applies. You stay on the list to try another." }, // [SITEG]
  // [SITEG cb64f09] [WPP] [AWLED shName]
  {
    k: "Effect ›",
    v: "Shelves: Favourites, Recent, Fire & sparks, Waves & noise, Movers, Simple, 2D, Sound, Particles. Opens on the shelf of the effect playing. A to Z inside.",
  },
  { k: "Palette ›", v: "A wall of swatches, grouped by tone: Your colours, Warm, Pink & purple, Cool, Multi, Soft." }, // [SITEG] [BL 12-03]
  // [SITEG 4214a13]
  {
    k: "The effect's own controls",
    v: "Below Palette, named the way WLED names them, like Cooling or Spark rate. A slider works like Brightness. KO flips a switch. Solid has none.",
  },
  { k: "The LEDs", v: "That light's live pixels, folded to 16 × 8." }, // [BL 12-03] [WPP]
  { k: "Push", v: "Back to the list." }, // [AWLED]
];

/** Try before you keep: the Dec 3 picker. */
export const WLED_TRY: string[] = [
  "**In a shelf:** turning plays each effect on the light. KO keeps it. Push puts the old one back.", // [BL 12-03] [AWLED hints "Try / Keep / Revert"]
  "**On the wall:** same idea for palettes. A fast spin moves a whole row. Hold KO jumps to the next group.", // [SITEG] [AWLED onWall]
  "**Stars:** hold KO on an effect to add it to Favourites. Recent keeps your last 4.", // [BL 12-03] [WPP step 3]
];

// [AWLED onAll] [BL 10-28-wled]
export const WLED_ALL =
  "The same rows for every light at once: on/off, brightness, preset, palette, effect. Push on Brightness puts each light back to its own level.";

export const WLED_MINI = "The palette wall is one list, grouped the same way. A light's page shows its live pixels on the screen."; // [MINI D21, D57, D59]

export const MAC_LEAD =
  "A remote for the Mac itself: volume, play and pause, and six F-row keys. It works for whatever is playing, browsers too."; // [BL 10-28] [AMAC]

export const MAC_OPEN = "Open it from Modes. On the second controller: press the bottom two mode keys together."; // [BL 10-28] [IN] [CLIP]

export const MAC_CONTROLS: GlyphRow[] = [
  { glyph: "turn", k: "Turn", v: "Volume. Turn faster for bigger steps." }, // [AMAC Turn step = dt<50?4:dt<120?2:1]
  { glyph: "ko", k: "KO", v: "Play or pause." }, // [AMAC Select press(3)]
  { glyph: "ko", k: "Hold KO", v: "The F-row keys." }, // [AMAC Hold]
  { glyph: "push", k: "Push", v: "Back to Modes." }, // [AMAC Back]
];

/** The F-row, as on the Mac. [AMAC CAPS] */
export const MAC_FROW: { k: string; v: string }[] = [
  { k: "F1", v: "dimmer" },
  { k: "F2", v: "brighter" },
  { k: "F7", v: "previous" },
  { k: "F8", v: "play/pause" },
  { k: "F9", v: "next" },
  { k: "F10", v: "mute" },
];

export const MAC_KEYS: string[] = [
  "**It opens on Mute,** so mute is hold KO, then KO.", // [AMAC MUTE_KEY]
  "**Turn picks a key,** KO presses it, push goes back to volume. It closes by itself after 5 s.", // [AMAC KEYROW_IDLE_MS 5000]
  "**Brightness** works on the Mac's built-in screen.", // [V2 Decisions]
  "**The screen:** under the gauge, the speaker or headphones playing. **The LEDs:** a volume bar.", // [AMAC draw m.output] [V2 step 2]
];

// [MINI D10, D57, D62] [BL 12-12]
export const MAC_MINI = "▲▼ set the volume, 2 points a press. Holding never jumps. Hold OK: the six keys as a list, with their full names.";

// [AMAC press() "mute doesn't"] [WEB l.217]
export const MAC_WARN =
  "Volume and mute work straight away. Play, skip and brightness need vizMac turned on in Privacy & Security › Accessibility. Until then the screen says so.";

export const MAC_SAYS: Row[] = [
  { k: "Mac not found", v: "vizMac isn't answering. Is the Mac asleep? KO searches again." }, // [AMAC drawNoMac]
  { k: "Update vizMac on the Mac", v: "That copy of vizMac is too old for Mac mode." }, // [AMAC drawNoMac old]
];

/** Only on the mini. Never print the sound level or the glow cap. [MINI D80] [spec.md §10] */
export const MINI_ONLY = {
  lead: "It has no LED panel, but it has a glow and a speaker.", // [BL 12-12]
  items: [
    // [MINI §4, D13, D31] [APP setPulse]
    "**The glow:** one LED shows the average colour of the mode's LEDs. Kept dim on purpose. It breathes blue while joining Wi-Fi, and goes off when it sleeps.",
    // [MINI D78, D81] [BL 12-12-sound]
    "**The sounds:** tinyfun 2.0's menu sounds. A tick as you move, a note for each Modes card, a soft climb when a mode opens, and a chime when a focus timer ends.",
    // [MKEYS l.291-333]
    "**Its settings:** Keys › Menu › Status. Wi-Fi, **Glow** and **Sound** sit at the top. OK opens Wi-Fi setup, or switches Glow and Sound.",
    "**Power:** USB only.", // [GS "vizMac mini"]
  ],
};

export const WIFI_LEAD = "A remote joins your Wi-Fi with help from your phone. The first time it starts, it goes straight to this."; // [WS]

export const WIFI_STEPS: string[] = [
  // [CFG SETUP_AP_PREFIX] [WS l.196] [GS mini step 4]
  "The screen shows a QR code, a network name and its password. Desk: `vizMac-XXXX`. Mini: `vizMac-mini-XXXX`. XXXX is different on every remote.",
  "Point your phone's camera at it and join. A setup page opens. If it doesn't, open any website.", // [WS l.174-216]
  "Pick your Wi-Fi and type its password.",
  "Optional: type the pairing code from the skull menu. Leave it blank to keep the one it has.",
  "Tap **Connect**. The screen shows Joining Wi-Fi (up to 15 s), then Connected. KO or OK continues.", // [CFG WIFI_RETRY_MS] [MINI §2]
];

/**
 * Desk mocks only: the mini's real setup QR carries part of its MAC address
 * (audit §5.4). w-phone is left out: it prints the setup page's IP (audit §0.4).
 */
export const WIFI_SHOTS: Screen[] = [
  mock("w-qr", "1 · scan", "Set up Wi-Fi: a QR code, the setup network and its password"),
  mock("w-join", "5 · joining", "Joining Wi-Fi, up to 15 s"),
  mock("w-done", "connected", "Connected, continuing in 3 s"),
];

export const WIFI_FAIL_SHOT = mock("w-fail", "couldn't join", "Couldn't join: Wrong password");

export const WIFI_ERRORS: Row[] = [
  { k: "Wrong password", v: "Type it again. Passwords are case-sensitive." },
  { k: "Network not found", v: "Out of range, or a 5 GHz network." },
  { k: "No IP address", v: "It joined, but the router gave it no address." },
  { k: "Timed out", v: "No answer in 15 s. Try again." },
];

export const WIFI_RETRY = "KO / OK shows the QR again, for when the phone dropped off. Push / ◀ cancels and goes back to the saved network, if there is one."; // [MINI §2]

export const WIFI_AGAIN: string[] = [
  "Keys › Menu › **Status**, the Wi-Fi row. Desk: turn to it, KO. Mini: it's the first row, OK.", // [KEYS_MENU] [MKEYS]
  "Or, on the Joining Wi-Fi screen, KO or OK.",
];

export const PAIR_SCREENS: Row[] = [
  { k: "Finding vizMac", v: "Open vizMac and turn on **Allow controller on Wi-Fi**. KO or OK searches again." }, // [CAP mini-find]
  // [MINI D24, D34] [MAPP l.61] [CAP mini-code]
  {
    k: "Code rejected",
    v: "Enter the code from the skull menu. **Desk:** turn picks a letter, KO goes to the next, KO on the last sends it. **Mini:** ▲▼ pick, OK or ▶ goes on, ◀ goes back a letter (on the first, to Modes).",
  },
  { k: "No keyboard", v: "The Mac has no keyboard plugged in. KO / OK goes on to Keys anyway. Push / ◀ goes to Modes." },
];

export const PAIR_SHOTS: Screen[] = [
  mini("mini-find.png", "mini · finding vizMac", "Finding vizMac: Wi-Fi ticked, the Mac step searching. Open vizMac, then turn on Allow controller on Wi-Fi"),
  mini("mini-code.png", "mini · code rejected", "Code rejected: six letter slots, all A, the first one picked. Letter, Next, Modes"),
];

export const UPDATE_LEAD =
  "vizMac carries firmware for each board. Updating is one click and about a minute, over Wi-Fi. The remote keeps its Wi-Fi and pairing code."; // [WEB l.567] [GS "Updates"]

export const UPDATE_STEPS: string[] = [
  "On the Mac, open the web UI and find the **Controllers** card.", // [WEB l.234]
  "Each remote has a row: **Controller** or **vizMac mini**, with the firmware it runs.", // [WEB l.533, l.556-557]
  "Click **Update to …** in its row. It only shows when vizMac has newer firmware for that board.", // [WEB l.552]
  "Wait: Starting, Sending, then Installing and restarting. The remote shows **Updating**. The desk controller adds a blue bar across its LEDs.", // [WEB l.545]
  "**✓ Updated.** The firmware date is in Keys › Menu › Status.", // [WEB l.548]
];

export const UPDATE_CALLOUTS = {
  safe: "A bad or cut-off download shows **Update failed** and why. The old firmware keeps running.",
  usb: "That remote's firmware is older than web updates. Flash it once with a cable (below). After that, the button works.", // [WEB l.550]
  // [MINI D16, D68] [GS "Updates"]
  miniOnly: "vizMac sends each remote its own board's firmware, and the mini refuses anything else.",
  // [GS "Updates"]
  stale: "That vizMac started before it knew the mini. Quit it and open it again.",
};

/** For builders. [GS mini step 3, "Updates"] [MINI §5] */
export const BUILDER_NOTES: string[] = [
  "All from `firmware/controller`, with PlatformIO.",
  "**USB:** desk `pio run -t upload`, mini `pio run -e mini -t upload`.",
  "**Over Wi-Fi:** desk `pio run -e ota -t upload`, mini `pio run -e mini_ota -t upload`. Never `-e ota` for the mini: that's desk firmware.",
  "**Ship it in vizMac:** commit, then `python firmware/controller/tools/bundle.py` (desk) or `… --board mini`, then commit the bundle.",
];
