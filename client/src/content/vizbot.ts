// Every vizBot fact the five pages share: boards, gestures, dock tiles,
// settings, the web panel's cards, the guide's steps and fixes. Keep it in step
// with the firmware (github kpow/vizpow, vizbot/): BOARD_TYPE tokens in config.h, the touch UI in
// touch_ui.h, the web panel in web_server.h, the OTA filename check in ota_update.h.
//
// Rich strings use a tiny inline markup rendered by <Rich> in
// components/vizbot/bits.tsx: **bold**, `code`, [text](href).

export type BoardId = "lcd169" | "lcd13" | "cores3" | "stackchan" | "vizmini";

/** The firmware version these pages describe. The live latest version comes from /api/vizbot/releases. */
export const DOC_VERSION = "3.13.1";

export const REPO_URL = "https://github.com/kpow/vizpow";
export const RELEASES_URL = "https://github.com/kpow/vizpow/releases";
export const ISSUES_URL = "https://github.com/kpow/vizpow/issues";
export const VIZBRAIN_README = "https://github.com/kpow/vizpow/blob/main/vizbrain/README.md";
export const VIZBRAIN_PRIVACY = "https://github.com/kpow/vizpow/blob/main/vizbrain/docs/privacy-and-cost.md";

export interface Board {
  id: BoardId;
  /** Full hardware name */
  name: string;
  /** Plain name on owner pages ("The 1.69") */
  short: string;
  /** Second line under the short name on cards */
  sub: string;
  /** BOARD_TYPE: the token the bot's update page looks for in the file name */
  token: string;
  /** "Is this mine?" line for the guide's chooser */
  hint: string;
  feats: string[];
  touch: boolean;
  /** Board notes: what to do, not when it shipped. Max 5. */
  notes: string[];
  /** A maker fold under the notes */
  maker?: { title: string; body: string };
}

// Decisions 2026-12-12 (docs/comps/vizbot-section/copy.md): the 1.3 hologram is off
// the pages for now (none running), so it's kept here only for release files.
// vizMini is in the guide's chooser but has no page of its own and no update picker.

export const BOARDS: Board[] = [
  {
    id: "lcd169",
    name: "Waveshare ESP32-S3-Touch-LCD-1.69",
    short: "The 1.69",
    sub: "ESP32-S3-Touch-LCD-1.69",
    token: "esp32s3-lcd169",
    hint: "Small touch screen, about the size of a watch face. Dino case or pendant.",
    feats: ["Touch", "Portrait 240×280", "Motion sensor", "Buzzer", "Battery", "LED matrix (add-on)"],
    touch: true,
    notes: [
      "**Power:** press **PWR** to start. Hold PWR 2 s, or hold **Power off** in Settings › System.",
      "**Battery:** 0 to 4 bars on the home screen. Near empty he says \"Battery empty\" and switches off.",
      "**Low power (for wearing him):** hold **Low power** in Settings › System. Wi‑Fi off, starts in a second, lasts about 12 h with the Kaleido HD background. Hold **Full power** to go back.",
      "**Shake him:** dizzy, or the weather. In low power, a reaction instead, up to 4 every 2 minutes.",
      "**Sound and glow:** a buzzer for taps and the odd chirp, never 22:00 to 08:00. An LED panel inside if yours has one. Both in Settings › Light.",
    ],
    maker: {
      title: "Adding the LED panel",
      body: "A 5×5 WS2812B panel, zig-zag wired, data on GPIO17 or GPIO3, powered from 5 V (not the 3.3 V pin). Its **Screen** mode copies the scene behind the face. The 8-LED ring from 3.7.11 still lights.",
    },
  },
  {
    id: "lcd13",
    name: "Waveshare ESP32-S3-LCD-1.3",
    short: "The 1.3",
    sub: "ESP32-S3-LCD-1.3",
    token: "esp32s3-lcd13",
    hint: "Square screen, no touch. Often over a glass cube.",
    feats: ["No touch", "Square 240×240", "Hologram", "Battery"],
    touch: false,
    notes: [],
  },
  {
    id: "cores3",
    name: "M5Stack CoreS3",
    short: "CoreS3",
    sub: "M5Stack CoreS3",
    token: "m5cores3",
    hint: "A white M5Stack cube with a touch screen.",
    feats: ["Touch", "Landscape 320×240", "Speaker + mics"],
    touch: true,
    notes: [
      "**Power:** press the power button on the side. Hold it about 6 s to switch him off.",
      "**Sideways screen:** the dock is two side rails, and settings get a category list on the left.",
      "**He hears music.** Turn on **Audio FX** in Settings › Light & sound and the scenes move to the room. **Reactivity** sets how much.",
      "**No bedtime on this one.** A plain CoreS3 stays up all night.",
    ],
  },
  {
    id: "stackchan",
    name: "StackChan (CoreS3 + robot base)",
    short: "StackChan",
    sub: "CoreS3 + robot base",
    token: "stackchan",
    hint: "A CoreS3 on a robot base. The head moves.",
    feats: ["Moving head", "12-LED ring", "Head touch", "Battery", "Voice", "Camera"],
    touch: true,
    notes: [
      "**His head:** it drifts on its own. Tap the front to talk (or nod, without voice), the back to shake, hold the top 2 s to chill.",
      "**Chill mode** parks his head for 10 min to 2 h. Head › Chill time.",
      "**Voice:** see [Talk to StackChan](/vizbot/voice).",
      "**Battery care:** charges to 4.1 V. Low, he parks his head and dims his lights until it recovers.",
      "**After any update:** switch him fully off and on (hold the bottom button about 6 s). Use the `stackchan` file, not `m5cores3`.",
    ],
  },
  {
    id: "vizmini",
    name: "vizMini (ESP32-C3 + 128×64 OLED)",
    short: "vizMini",
    sub: "ESP32-C3 · 128×64 OLED",
    token: "vizmini-c3",
    hint: "A small yeti with a black-and-white face and lights inside.",
    feats: ["One button", "128×64 OLED", "12 lights"],
    touch: false,
    notes: [
      "**The button:** press for a new face and new lights. Hold 1 s for the clock and weather; there, press flips between them and hold goes back to his face.",
      "**Online:** with no Wi‑Fi saved he starts **vizMini-XXXX**, no password. Join it and pick your Wi‑Fi on the page that pops up. Then he's at `http://vizmini-xxxx.local`.",
      "**His web page:** faces, lights, face moves, party mode, bedtime, his name.",
      "**Party mode:** the screen turns white and he becomes a black drop.",
      "**Updates:** on his page, **⬆ Firmware update**, then the `vizmini-c3-v…bin` file. Not the `-factory` one.",
    ],
  },
];

/** The newest release, for when GitHub can't be reached (updates page, overview band). */
export const DOC_RELEASE = {
  version: DOC_VERSION,
  name: "Real Names",
  line: "Every bot starts with a name of his own, so two on one Wi‑Fi don't clash.",
};

/** Bots the guide's chooser and filter offer. */
// vizMini is mentioned, not walked through (Decision 1): one note card in the guide.
export const GUIDE_BOARDS: BoardId[] = ["lcd169", "cores3", "stackchan"];
/** The guide's one vizMini card (Decision 1: mentioned, not walked through). */
export const VIZMINI_NOTE: string[] = [
  "**On and off:** plug him in to turn him on, unplug him to turn him off.",
  "**Bedtime:** he has his own. Set it on his web page.",
  "**Updates:** Kevin sends them for you.",
];
/** Bots the updates page offers a file for. */
export const UPDATE_BOARDS: BoardId[] = ["lcd169", "cores3", "stackchan"];
/** Bots whose files the release tables list (release data, so the 1.3 stays). */
export const FILE_BOARDS: BoardId[] = ["lcd169", "lcd13", "cores3", "stackchan"];

export const BOARD_BY_ID: Record<BoardId, Board> = Object.fromEntries(BOARDS.map((b) => [b.id, b])) as Record<
  BoardId,
  Board
>;

export function isBoardId(v: unknown): v is BoardId {
  return typeof v === "string" && v in BOARD_BY_ID;
}

/** The file names the build publishes (vizbot/name_firmware.py). */
export const otaFileName = (b: Board, version: string) => `vizbot-${b.token}-v${version}.bin`;
export const factoryFileName = (b: Board, version: string) => `vizbot-${b.token}-v${version}-factory.bin`;

// ------------------------------------------------------------------ screens
// Real device renders at 2x. Portrait = 1.69 (240×280), landscape = CoreS3 (320×240).

export type ScreenKey =
  | "home" | "dock" | "scene" | "light" | "mood" | "settings" | "look" | "connect"
  | "s3dock" | "s3scene" | "s3mood" | "s3sound" | "s3head";

const S = "/images/vizbot/screens/";
export const SCREENS: Record<ScreenKey, string> = {
  home: S + "169-home.png",
  dock: S + "169-dock.png",
  scene: S + "169-scene.png",
  light: S + "169-light.png",
  mood: S + "169-mood.png",
  settings: S + "169-settings.png",
  look: S + "169-look.png",
  connect: S + "169-connect.png",
  s3dock: S + "s3-dock.png",
  s3scene: S + "s3-scene.png",
  s3mood: S + "s3-mood.png",
  s3sound: S + "s3-sound.png",
  s3head: S + "s3-head.png",
};

export type GestureIcon = "tap" | "long" | "up" | "down" | "side" | "wait";

// ------------------------------------------------------------------ guide

export interface TocItem {
  id: string;
  name: string;
  /** Only these boards. Hidden when the page's board filter excludes them. */
  boards?: BoardId[];
  /** The number the TOC shows, when hidden items mustn't renumber the rest */
  num?: number;
}

/** The guide. Touch, web page and voice are pointer cards to their own pages. */
export const TOC: TocItem[] = [
  { id: "which", name: "Which one is yours", num: 1 },
  { id: "power", name: "Turn on and charge", num: 2 },
  { id: "setup", name: "Get him online", num: 3 },
  { id: "touch", name: "The touch screen", num: 4, boards: ["lcd169", "cores3", "stackchan"] },
  { id: "web", name: "His web page", num: 5 },
  { id: "sleep", name: "Bedtime", num: 6, boards: ["lcd169", "stackchan"] },
  { id: "voice", name: "Talk to StackChan", num: 7, boards: ["stackchan"] },
  { id: "update", name: "Updating", num: 8 },
  { id: "boards", name: "Board notes", num: 9 },
  { id: "help", name: "Fixes", num: 10 },
];

/** How each bot turns on, off and charges (guide #power). Decisions 2026-12-12. */
export const POWER: { id: BoardId; on: string; off: string; charge: string }[] = [
  {
    id: "lcd169",
    on: "Press **PWR**",
    off: "Hold **PWR** 2 s, or hold **Power off** in Settings › System. On USB he restarts instead",
    charge: "USB-C. Battery bars on the home screen, a bolt on USB",
  },
  {
    id: "cores3",
    on: "Press the power button on the side",
    off: "Hold the power button about 6 s",
    charge: "Plug USB-C into the port on the side",
  },
  {
    id: "stackchan",
    on: "Press the bottom button",
    off: "Hold the bottom button about 6 s, or **Power off** on his web page",
    charge: "USB-C. The base charges to 4.1 V",
  },
];

/** Guide #sleep: bots with a bedtime (vizbot/config.h HAS_SLEEP_SCHEDULE). vizMini has his own, in his note. */
export const SLEEP_BOARDS: BoardId[] = ["lcd169", "stackchan"];
export const SLEEP_NOTES: string[] = [
  "**Wake him:** press and hold the screen, or the top of StackChan's head. A tap gets a sleepy peek.",
  "**Change the hours** on his web page, [Sleep card](/vizbot/web#sleep), or in Settings › Info on the 1.69 and StackChan.",
  "**Woken at night** he nods off after 10 quiet minutes. Set **Never** to keep him up.",
  "**No clock, no bedtime.** In low power, or before he's on Wi‑Fi, he doesn't know the time and won't sleep on his own.",
];

/** /vizbot/touch */
export const TOUCH_TOC: TocItem[] = [
  { id: "gestures", name: "gestures" },
  { id: "dock", name: "the quick dock" },
  { id: "sheets", name: "scene, mood, light" },
  { id: "settings", name: "settings" },
  { id: "landscape", name: "CoreS3 and StackChan", boards: ["cores3", "stackchan"] },
];

// {net} is the network name, kept on one line by the guide
export const SETUP_STEPS: string[] = [
  "**Plug him in.** He runs a self-check and shows his face. With no Wi‑Fi saved he starts his own network, {net}. The four characters are his alone.",
  "On your phone, join {net}. Password `12345678`. His setup page should pop up. If it doesn't, open any website.",
  "Tap **Scan Networks**, pick your Wi‑Fi, type the password, tap **Connect**.",
  "Put your phone back on your home Wi‑Fi. His own network stays on so he can talk to other bots. Ignore it.",
  "Open `http://vizbot-xxxx.local` (same four characters). That's his [web page](/vizbot/web). Bookmark it.",
];

export const GESTURES: { icon: GestureIcon; k: string; v: string }[] = [
  { icon: "tap", k: "Tap the face", v: "Poke him." },
  { icon: "up", k: "Swipe up or long-press", v: "Open the dock." },
  { icon: "side", k: "Swipe left or right", v: "Previous or next scene." },
  { icon: "down", k: "Swipe down", v: "Close. Tapping the face works too." },
  { icon: "wait", k: "Leave it", v: "Sheets close after 10 seconds. Settings pages after 30." },
];

/** Category hues from touch_ui.h. Only used where the page mirrors the bot's own UI. */
export const CAT = {
  mood: "#FFD23F",
  look: "#FF5FD2",
  info: "#3FD8FF",
  light: "#FF9A3C",
  connect: "#3DDC84",
  system: "#C3CEDB",
} as const;
export type Cat = keyof typeof CAT;

export const DOCK_TILES: { name: string; cat: Cat; desc: string }[] = [
  { name: "Mood", cat: "mood", desc: "personality and expressions" },
  { name: "Scene", cat: "look", desc: "the scene switcher" },
  { name: "Weather", cat: "info", desc: "the weather view" },
  { name: "Clock", cat: "info", desc: "clock on or off" },
  { name: "Light", cat: "light", desc: "screen brightness" },
  { name: "More", cat: "system", desc: "all settings" },
];

export const SHEETS: { screen: ScreenKey; name: string; body: string }[] = [
  {
    screen: "scene",
    name: "Scene",
    body: "Arrows step through 16 scenes plus plain black. Set the palette, Pixel or Hi-res, and Auto. Picking a scene by hand turns Auto off so it sticks.",
  },
  { screen: "mood", name: "Mood", body: "Pick Chill, Hyper or Grumpy. Tap any of the 25 faces to wear it." },
  {
    screen: "light",
    name: "Light",
    body: "Drag the slider or tap − and +. Night, Day and Max are presets.",
  },
];

export const SETTINGS: { name: string; cat: Cat; desc: string }[] = [
  { name: "Look", cat: "look", desc: "Scene, party mode and its size, palette, hi-res, kaleidoscope, face color, auto-cycle" },
  { name: "Mood", cat: "mood", desc: "Personality, rotation, expression" },
  { name: "Info", cat: "info", desc: "Weather, clock, time zone. Bedtime, Wake up and Sleep now on the 1.69 and StackChan" },
  { name: "Light", cat: "light", desc: "Screen brightness. Sound, Volume, LEDs and LED mode on the 1.69. Volume and Audio FX on CoreS3. Base LEDs on StackChan" },
  { name: "Connect", cat: "connect", desc: "Network, .local address, IP, signal, nearby bots. Hotspot steps when offline" },
  { name: "System", cat: "system", desc: "Version, name, uptime, memory, battery. Hold 1.5 s to Restart or Power off. Low power on the 1.69" },
];

export const LANDSCAPE_SHOTS: { screen: ScreenKey; caption: string; boards: BoardId[] }[] = [
  { screen: "s3dock", caption: "dock: two side rails", boards: ["cores3", "stackchan"] },
  { screen: "s3scene", caption: "scene", boards: ["cores3", "stackchan"] },
  { screen: "s3mood", caption: "mood", boards: ["cores3", "stackchan"] },
  { screen: "s3sound", caption: "settings › light & sound", boards: ["cores3", "stackchan"] },
  { screen: "s3head", caption: "settings › head (StackChan)", boards: ["stackchan"] },
];

/** Update steps; `{ota}` becomes the example OTA file name. */
export const UPDATE_STEPS: string[] = [
  "Grab your bot's file from [Updates](/vizbot/releases). It looks like {ota}: board name in the middle, **no** `-factory` on the end.",
  "Open `http://vizbot-xxxx.local/update`, or hit **Update** next to Firmware on his web page.",
  "Choose the `.bin` and tap **Upload**. Leave the page open until it's done.",
  "He restarts on his own. The new version shows in **Settings › System** and on his web page.",
  "**StackChan:** hold the bottom button about 6 s to switch him fully off, then on, or his head won't move.",
];

export const FIXES: { title: string; body: string; boards?: BoardId[] }[] = [
  {
    title: "I can't open vizbot-xxxx.local",
    body: "Swipe up. The address is at the top of the dock. Or type the numbers shown under **IP** in **Settings › Connect** instead. Some Android phones and older Windows PCs can't do .local names.",
  },
  {
    title: "He started his own network again",
    body: "He couldn't join your Wi‑Fi. Usually a changed password, a 5 GHz-only network, or he's too far from the router. Join **vizBot-XXXX** and set him up again. If your Wi‑Fi was only down for a while, wait: he keeps retrying and rejoins on his own.",
  },
  {
    title: "Two of my bots have the same name",
    body: "Bots on firmware before 3.13.1 all called themselves vizBot-1FB8. Update each one and they get their own names. Names you picked stay.",
  },
  {
    title: "The update says “Wrong board type”",
    body: "Wrong file for this bot. The name has to contain his board, like `esp32s3-lcd169`, and use the file without `-factory` in its name. The update page tells you which one it wants. StackChan takes `stackchan`, not `m5cores3`.",
  },
  {
    title: "The update stopped partway",
    body: "Nothing changes until the whole file lands, so he keeps the old version. Reload and try again.",
  },
  {
    title: "His face looks different from the photos",
    body: "Update him. The eyes changed in October.",
  },
  {
    title: "He's asleep and a tap won't wake him",
    body: "That's on purpose: a tap only gets a sleepy peek. Press and hold the screen or the top of StackChan's head. Or hit **Wake up** on the [Sleep card](/vizbot/web#sleep). Woken at night, he nods off again after 10 quiet minutes. Set **Nods off after** to **Never** to keep him up until morning, or turn **Sleep schedule** off.",
    boards: ["lcd169", "stackchan"],
  },
  {
    title: "My 1.69 stopped reacting when I shake him",
    body: "In **Low power** he only gives you four reactions every two minutes, then ignores shakes for three minutes. Wait a few minutes and shake him again. That cap is on purpose: on a lanyard he gets shaken all day.",
    boards: ["lcd169"],
  },
  {
    title: "I can't update a 1.69 that's in low power",
    body: "Low power keeps Wi‑Fi off, so there's no `/update` page to open. Turn on **Hotspot** in **Settings › Connect**: that brings his web page up for one session without leaving low power. Then join **vizBot-XXXX** and update as usual. Or hold **Full power** in Settings › System, update, and put him back.",
    boards: ["lcd169"],
  },
  {
    title: "He's too bright at night",
    body: "Swipe up, **Light**, **Night**. Or let him sleep: see [Bedtime](#sleep).",
    boards: ["lcd169", "cores3", "stackchan"],
  },
  {
    title: "StackChan's head stopped moving after an update",
    body: "Switch him fully off. Hold the bottom button about 6 seconds, or hold **Power off** in Settings › System. Then turn him back on. A plain restart isn't enough for the servos.",
    boards: ["stackchan"],
  },
];

// ------------------------------------------------------------------ web panel
// /vizbot/web. One section per card, in the panel's own order. Facts come from
// the firmware's web_server.h (the page and its handlers) plus the headers the
// handlers call. Screenshots: a StackChan on 3.4.0, captured at 2x (recapture on
// 3.13.1 is on the shot list; the Sleep card is from 3.13.0). The 1.3 is off the
// pages for now, so its notes are gone from here too.

const W = "/images/vizbot/web/";

export const WEB_FULL = { src: W + "web-full.jpg", w: 1400, h: 1842 };

export const WEB_OPEN_STEPS: string[] = [
  "On anything on the same Wi‑Fi, open `http://vizbot-xxxx.local`. The four characters are his alone. Named him? Use the name, like `http://vizbot-desk.local`.",
  "No luck? Use the numbers under **IP** in **Settings › Connect** instead. The pill at the top of the dock shows his address too.",
  "Bookmark it. It works the same on a phone or a desktop.",
];

/** What's on the page before the cards. */
export const WEB_LAYOUT: string[] = [
  "**The yellow bar** shows the firmware version and his name. Two dots on the right: **Connected** and **WLED**.",
  "**The cards** sit in two columns on a wide screen and stack in one on a phone. This page follows their order.",
  "**Fold a card** by tapping its title. The ▾ turns sideways. Expressions and Say Something don't fold. The panel remembers what you folded, in that browser.",
  "**The bar at the bottom** names the bot you're talking to and his .local address.",
];

export interface WebControl {
  /** The label as the panel shows it */
  k: string;
  v: string;
  boards?: BoardId[];
}

export interface WebSection {
  id: string;
  /** Heading on this page */
  name: string;
  /** The card's title in the panel */
  card: string;
  shot: string;
  /** A shot still to take: the SLOTS key shown instead of `shot` */
  slot?: SlotId;
  /** Screenshot size in pixels (2x) */
  w: number;
  h: number;
  boards?: BoardId[];
  lead: string;
  controls: WebControl[];
  note?: string;
}

const MIC_BOARDS: BoardId[] = ["cores3", "stackchan"];
const SOUND_BOARDS: BoardId[] = ["lcd169", "cores3", "stackchan"];

export const WEB_SECTIONS: WebSection[] = [
  {
    id: "expressions",
    name: "expressions",
    card: "Expressions",
    shot: W + "web-expressions.png",
    w: 1100,
    h: 382,
    lead: "All 25 faces, Neutral to Sassy. Tap one and he wears it. The last one you tapped turns yellow.",
    controls: [],
  },
  {
    id: "say",
    name: "say something",
    card: "Say Something",
    shot: W + "web-say.png",
    w: 1100,
    h: 146,
    lead: "Type up to 60 characters and hit **Send**. It shows up in his speech bubble for about 4 seconds.",
    controls: [],
    note: "With **Forward Speech** on in [WLED display](#wled), the words go to the matrix too, one word at a time.",
  },
  {
    id: "personality",
    name: "personality",
    card: "Personality",
    shot: W + "web-personality.png",
    w: 1100,
    h: 202,
    lead: "Chill, Hyper or Grumpy. The personality also picks which scenes and palettes Auto cycles through.",
    controls: [
      { k: "Personality", v: "Pick one. Picking one by hand stops the rotation." },
      {
        k: "Rotate · every N min",
        v: "Tick it and every N minutes it switches to a random personality from the list. 1 to 60, default 5. Set the minutes first, then tick the box. Untick it to stay on the one showing.",
      },
    ],
  },
  {
    id: "appearance",
    name: "appearance",
    card: "Appearance",
    shot: W + "web-appearance.png",
    w: 1100,
    h: 1132,
    lead: "The face color and everything behind the face. Pick **Ambient** to see the rest of the card.",
    controls: [
      { k: "Face Color", v: "White, Cyan, Green, Pink or Yellow." },
      {
        k: "Background",
        v: "**Black** is a plain black screen behind the face. **Ambient** runs a scene back there and opens the controls below. **Kaleido HD** (1.69 only) is a slowly turning kaleidoscope, made for wearing him.",
      },
      {
        k: "Ambient Effect",
        v: "16 scenes, Plasma to Hiphotic. Tap one and it stays: picking a scene turns Auto off.",
      },
      {
        k: "Stop Auto / Auto",
        v: "Auto moves to a new scene every 20 seconds and a new palette every 5. The button reads **Stop Auto** while it cycles and **Auto** when it's stopped.",
      },
      {
        k: "Party mode",
        v: "Gives the scene the whole screen and shrinks the face into a black ferrofluid blob in a corner. He reaches into the show with tentacles, flicks droplets that flow back, and grows magnet-style spike patterns, sometimes two at once. Tap the show and a tentacle reaches for your finger; tap the blob and he slingshots to another corner. Speech bubbles stay hidden while it's on, except on a StackChan talking to his brain: his listening, thinking and reply bubbles show beside the blob, and the blob perks up to listen, swirls while he thinks and swells as he talks. **Small**, **Medium** and **Large** show under the switch while it's on.",
      },
      {
        k: "Audio FX",
        v: "The scenes react to the mic. The row only shows on boards with a mic.",
        boards: MIC_BOARDS,
      },
      {
        k: "Reactivity",
        v: "How hard they react. 0 to 200, default 100. 0 is off and 200 doubles it. The marks under it read Off, Tasteful, Dramatic.",
        boards: MIC_BOARDS,
      },
      {
        k: "Kaleidoscope",
        v: "Folds the scene into a mirror pattern. Six stops: Off, Vertical, Horizontal, H+V, 6-Slice, 8-Slice.",
      },
      {
        k: "Spin",
        v: "Turns the pattern on 6-Slice and 8-Slice. 128 is about one turn every 5 seconds. 0 holds it still. The mirror modes ignore it.",
      },
      { k: "Blend", v: "Mixes the pattern with the plain scene. 255 is all kaleidoscope. 0 is the plain scene." },
      { k: "Slice Offset", v: "Pans the mirror modes. On 6-Slice and 8-Slice it turns the wedge instead." },
    ],
  },
  {
    id: "sprites",
    name: "WLED sprites",
    card: "WLED Sprites",
    shot: W + "web-sprites.png",
    w: 1100,
    h: 632,
    lead: "A slideshow of 8×8 sprites on a 32×8 WLED matrix, three at a time. Set up the matrix in [WLED display](#wled) first.",
    controls: [
      {
        k: "Sprite grid",
        v: "28 sprites: Heart, Skull, Pacman, Invader, Dragon and the rest. Tap one to add it to the queue. It turns yellow.",
      },
      { k: "Queue", v: "The yellow tags under the grid, in play order. Tap one to take it out." },
      { k: "Start / Stop", v: "Plays the queue on the matrix and fades between groups of three. An empty queue won't start." },
      { k: "Clear", v: "Empties the queue and stops the show." },
      { k: "Cycle Time", v: "How long each group stays up. 1 to 10 seconds, default 4." },
    ],
    note: "When the show stops, the matrix goes back to whatever WLED was playing before.",
  },
  {
    id: "device",
    name: "device",
    card: "Device",
    shot: W + "web-device.png",
    w: 1070,
    h: 722,
    lead: "Brightness, the clock and the firmware.",
    controls: [
      { k: "Brightness", v: "Screen brightness, 1 to 255. Default 15." },
      { k: "Volume", v: "Sound volume, 0 to 255. The speaker on a CoreS3 or StackChan, the buzzer on the 1.69.", boards: SOUND_BOARDS },
      { k: "Time Overlay", v: "Puts the clock on the face. Same as **Clock** in the dock." },
      {
        k: "Time Zone",
        v: "Ten presets: the four US zones, Arizona, Alaska, Hawaii, UTC, UK and Central Europe. Daylight saving is built in. Default Eastern.",
      },
      {
        k: "Hi-Res Background",
        v: "Draws the scene at the screen's full resolution. Off, it's chunky pixels. Same as Pixel / Hi-res in the Scene sheet.",
      },
      {
        k: "Firmware · Update",
        v: "The version he's running. **Update** opens the update page at `/update`. The steps are in [Updating](/vizbot/guide#update).",
      },
    ],
  },
  {
    id: "sleep",
    name: "sleep",
    card: "Sleep",
    shot: W + "web-sleep.png",
    w: 1070,
    h: 697,
    boards: ["lcd169", "stackchan"],
    lead: "When he goes to bed and gets up. Asleep, his eyes shut with a Zzz and he stays quiet: no sayings, chirps, random faces or party visits. The card shows on a 1.69 or a StackChan.",
    controls: [
      { k: "Sleep schedule", v: "On by default. Off, he never falls asleep on his own. **Sleep now** still works." },
      { k: "Bedtime", v: "When he falls asleep. Default 23:00. If you're playing with him at bedtime, he waits until you stop." },
      { k: "Wake up", v: "When he gets up. Default 08:00." },
      {
        k: "Nods off after",
        v: "Woken by hand at night, he falls back asleep after this many quiet minutes: 5, 10 (default), 20, 30 or 60. **Never** keeps him up until the wake time.",
      },
      {
        k: "Status line",
        v: "**Awake**, or **Asleep (schedule)**, or **Asleep (manual)** when you put him to bed. **No clock** means he doesn't know the time yet, so the schedule waits.",
      },
      { k: "Sleep now · Wake up", v: "Puts him to bed or gets him up right away, whatever the schedule says." },
    ],
    note: "On the bot himself, a tap only gets a sleepy peek. Press and hold the screen, or the top of StackChan's head, to wake him. StackChan sleeps in deep rest: head parked, servos and base LEDs off, screen dimmed, not listening.",
  },
  {
    id: "sounds",
    name: "sounds",
    card: "Sounds",
    shot: W + "web-sounds.png",
    w: 1070,
    h: 1108,
    boards: SOUND_BOARDS,
    lead: "Every sound he makes, on buttons. The card fills in on a CoreS3, StackChan or 1.69.",
    controls: [
      {
        k: "MIDI Synth",
        v: "Where sound goes. **MIDI Active**: a SAM2695 MIDI synth unit on a Grove port plays it. **Speaker**: the built-in speaker. **Buzzer**: the 1.69's buzzer, one note at a time. **Off**: no sound.",
      },
      {
        k: "Synth Port",
        boards: MIC_BOARDS,
        v: "Which Grove port the synth is on: **Port C** (default) or **Port A**. It switches live, no restart. Port A is the I2C port too, so the synth and an I2C unit can't share it.",
      },
      {
        k: "Sound buttons",
        v: "Dozens of them: Boot Chime, Tap Boop, Level Up, Funky Bot, Retro Quest and the rest. These are the sounds he plays on his own. Tap one to hear it.",
      },
    ],
  },
  {
    id: "weather",
    name: "weather & info",
    card: "Weather & Info",
    shot: W + "web-weather.png",
    w: 1070,
    h: 544,
    lead: "Weather on his screen, and a timed weather and sprite show for the WLED matrix.",
    controls: [
      {
        k: "Show Weather",
        v: "Swaps the face for the weather view: now plus 3 days. Toggle it off to get the face back.",
      },
      {
        k: "Location",
        v: "Type a zip code or a city and hit **Set**. It looks it up on Open-Meteo and saves the spot. **Location not found** means the lookup came back empty.",
      },
      {
        k: "Scheduled Content",
        v: "Every N minutes it takes over the WLED matrix: 2 minutes of weather, then 4 minutes of 20 random sprites. Speech pauses it. The first run starts about a minute after you turn it on.",
      },
      { k: "Cycle every · min", v: "Minutes between runs. 1 to 120, default 30." },
      {
        k: "Status line",
        v: "Only one bot per matrix runs the show. That one reads **Owner** and the current phase. The others read **Deferred to another bot**.",
      },
    ],
  },
  {
    id: "wifi",
    name: "WiFi",
    card: "WiFi",
    shot: W + "web-wifi.png",
    w: 1070,
    h: 528,
    lead: "His name and the network he's on.",
    controls: [
      {
        k: "Device Name",
        v: "Becomes his address and his network's name, as typed. Enter `vizbot-desk`, hit **Set**, restart him, and he's at `vizbot-desk.local`. Spaces turn into hyphens. Up to 23 characters.",
      },
      { k: "Connected to", v: "The network he's on and his IP." },
      {
        k: "Scan Networks",
        v: "Lists the networks he can hear, with signal bars. Open ones say OPEN. Tap one, type the password, hit **Connect**. The new IP shows once he's on.",
      },
      {
        k: "Forget Network",
        v: "Clears the saved Wi‑Fi. He goes back to his own network, like a new one. Start over at [Get him online](/vizbot/guide#setup).",
      },
      {
        k: "Cloud Server",
        v: "Shows when he's linked to Kevin's VizCloud. Leave the box empty.",
      },
    ],
  },
  {
    id: "wled",
    name: "WLED display",
    card: "WLED Display",
    shot: W + "web-wled.png",
    w: 1070,
    h: 604,
    lead: "Point him at a WLED matrix and he sends his speech there. It's built for a 32×8 matrix.",
    controls: [
      {
        k: "Status line",
        v: "Shows once there's an IP and Forward Speech is on. **Reachable** in green or **Unreachable** in red. The WLED dot in the header matches. Grey means it's off.",
      },
      {
        k: "Forward Speech",
        v: "Every speech bubble goes to the matrix too. Off, speech stays on the bot and Test Connection sends nothing.",
      },
      {
        k: "Hologram Mode",
        v: "Flips his screen top to bottom, for showing him through a mirror or glass.",
      },
      { k: "Flip Text (H)", v: "For a matrix wired the other way. Text on the matrix reads backwards? Turn this on." },
      { k: "WLED IP · Set", v: "The matrix's IP address. Type it and hit **Set**." },
      { k: "Test Connection", v: "Sends **Hello** to the matrix for 5 seconds." },
    ],
    note: "When a message ends, WLED goes back to whatever it was playing. Two bots on one matrix find each other over ESP-NOW and take turns.",
  },
  {
    id: "stackchan",
    name: "StackChan",
    card: "StackChan",
    shot: W + "web-stackchan.png",
    w: 1070,
    h: 1474,
    boards: ["stackchan"],
    lead: "Head, base LEDs, chill and power. The card only shows up on a StackChan.",
    controls: [
      {
        k: "Head Control",
        v: "**Left** and **Right** turn the head. **Up** and **Down** tilt it. **Center** brings it home. **Nod** and **Shake** are the moves he makes when you tap the front or back of his head (on firmware with voice, the front tap talks instead).",
      },
      { k: "Yaw", v: "Turn, −90° to 90°. The head moves when you let go of the slider." },
      { k: "Pitch", v: "Tilt, 25° to 85°. The 25° floor keeps the head off the base." },
      {
        k: "Base LEDs",
        v: "The 12-LED ring. Eleven modes: Off, Breathing, Rainbow, Chase, Fire, Twinkle, Pulse, Aurora, Mood, Audio and Screen. **Mood** takes its color from his face. **Audio** reacts to the mic. **Screen** copies the colors and motion of the scene behind the face.",
      },
      { k: "Brightness · Speed", v: "For the ring. 10 to 255 each, defaults 80 and 128." },
      {
        k: "Chill Mode",
        v: "His head goes home and stops moving for the time set below. The face goes Chill, he says Zzz and the ring breathes slowly. Tap it again to wake him up. Holding the top of his head for 2 seconds does the same.",
      },
      {
        k: "Chill for",
        v: "10 min, 30 min, 1 hour or 2 hours. He remembers your pick, and the head-hold uses it too. Change it mid-chill and the timer restarts at the new length. While chilling, it shows the minutes left.",
      },
      { k: "Battery", v: "Battery voltage and current draw." },
      {
        k: "Power Off",
        v: "Asks first. Then he turns off the servos, the ring and the screen and shuts down. It's the full power-off a stuck head needs after an update.",
      },
    ],
  },
  {
    id: "brain",
    name: "Brain (voice)",
    card: "Brain (voice)",
    shot: W + "web-brain.png",
    w: 1070,
    h: 516,
    boards: ["stackchan"],
    lead: "Talking to StackChan. Set-up and fixes are on [Talk to StackChan](/vizbot/voice). The card only shows up on firmware with voice.",
    controls: [
      {
        k: "State line",
        v: "What he's doing right now (**idle**, **listening**, **thinking**, **speaking**), where he found his brain, and how many conversations worked or failed. The last error shows here too.",
      },
      {
        k: "Voice (front head tap)",
        v: "On: tapping the front of his head starts listening. Off: the front tap nods like before.",
      },
      {
        k: "Speaking voice",
        v: "His voice, from a list: every English Kokoro voice, American and British, plus a few mixes. Pick one and he says a sample line in it, then keeps it. Shows \"brain offline\" when vizbrain can't be reached.",
      },
      {
        k: "Talk through the Mac's speaker",
        v: "On: his voice plays on the Mac's sound output (pick the speaker in the Mac's Sound settings, such as a paired Bluetooth speaker), and he moves his mouth with his own speaker muted. A front head tap stops the Mac too. Off: his own speaker. If something is too old, the card says what's missing.",
      },
      {
        k: "Host · Set",
        v: "Where vizbrain runs. Leave it blank. vizbrain fills it in and keeps it current, and if the Mac's address changes he looks for his brain again.",
      },
      { k: "Listen now", v: "Same as tapping the front of his head. Handy from across the room." },
      { k: "Heard", v: "The last thing he heard you say and the start of his answer." },
    ],
    note: "He stops listening about a second after you stop talking. Answers start a second or two later and play while the rest is still being written.",
  },
  {
    id: "leds",
    name: "LED matrix",
    card: "LED Matrix",
    shot: "",
    slot: "webLeds",
    w: 1070,
    h: 520,
    boards: ["lcd169"],
    lead: "The glow inside a 1.69. The card shows only when an LED panel is set up.",
    controls: [
      { k: "LED mode", v: "What the panel does. **Screen** copies the colours of the scene behind his face." },
      { k: "Brightness", v: "10 to 255." },
      { k: "Speed", v: "10 to 255." },
      { k: "Red · Green · Blue · Off", v: "A solid colour, or off." },
    ],
  },
];

// ------------------------------------------------------------------ releases

export const INSTALL_STEPS: string[] = [
  "On the same Wi‑Fi, open `http://your-bot.local/update`.",
  "Choose {ota} and tap **Upload**. Not the `-factory.bin`.",
  "He restarts in about a minute.",
];

/** Shown under the install steps when StackChan is picked. */
export const STACKCHAN_AFTER = "Then hold the bottom button about 6 s to switch him fully off and on, or his head won't move.";

export const USB_STEPS: string[] = [
  "**Download mode.** CoreS3 and StackChan: hold the bottom button about 2 seconds until the green light comes on. The 1.69: hold **BOOT** while you plug in USB.",
  "In Chrome or Edge, open [Espressif's web flasher](https://espressif.github.io/esptool-js/). Connect, set the address to `0x0`, pick your board's `-factory.bin`, hit **Program**.",
  "Unplug him and plug him back in. He starts his own network, **vizBot-XXXX**. Carry on from [Get him online](/vizbot/guide#setup).",
];

// ------------------------------------------------------------------ media still to shoot
// Photos, clips and screens only Kevin's camera or a bot on 3.13.1 can make.
// `src: null` shows a marked FPO box, on the live site too (Kevin's call: a
// nudge to shoot it). Set `src` (and `poster` for a clip) to swap one in.

export interface Slot {
  kind: "photo" | "clip" | "screen";
  what: string;
  src: string | null;
  poster?: string;
  w: number;
  h: number;
  alt: string;
}

export const SLOTS = {
  partyClip: {
    kind: "clip",
    what: "10 to 15 s of party mode on a real 1.69 or StackChan: the blob, a tentacle, spikes",
    src: null,
    w: 1280,
    h: 720,
    alt: "Party mode on a vizBot",
  },
  sleepFace: {
    kind: "photo",
    what: "A 1.69 asleep (eyes shut, Zzz, dimmed) beside a StackChan with his head parked",
    src: null,
    w: 1600,
    h: 900,
    alt: "A sleeping 1.69 beside a StackChan resting with his head parked",
  },
  info169Sleep: {
    kind: "screen",
    what: "Settings › Info on a 1.69 on 3.13.1, with the Bedtime, Wake up and Sleep now rows",
    src: null,
    w: 480,
    h: 560,
    alt: "Settings › Info on the 1.69 with the bedtime rows",
  },
  webBrainVoice: {
    kind: "screen",
    what: "The Brain (voice) card on 3.13.1 with the brain host blank and the voice list open",
    src: null,
    w: 1070,
    h: 640,
    alt: "The Brain (voice) card on his web page, with the voice list open",
  },
  webLeds: {
    kind: "screen",
    what: "The LED Matrix card on a 1.69's web page, on 3.13.1",
    src: null,
    w: 1070,
    h: 520,
    alt: "The LED Matrix card on his web page",
  },
  touchScreens: {
    kind: "screen",
    what: "All 13 touch screens recaptured on 3.13.1 via /debug/screen (the touch page's set, new eyes)",
    src: null,
    w: 480,
    h: 560,
    alt: "vizBot's touch screens on 3.13.1",
  },
} satisfies Record<string, Slot>;

export type SlotId = keyof typeof SLOTS;
