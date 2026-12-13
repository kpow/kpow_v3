// /vizbot, the overview: one face, four bodies. Words and facts from the copy
// deck (docs/comps/vizbot-section/copy.md §3, with Kevin's decisions of
// 2026-12-12 at its top), checked against github kpow/vizpow:
//   faces 25           vizbot/README.md "Expressions (25)", release 3.7.39
//   personalities 3    vizbot/bot_mode.h BOT_NUM_BUILTIN_PERSONALITIES
//   scenes 16          vizbot/config.h NUM_AMBIENT_EFFECTS
//   palettes 23        vizbot/fx_palettes.h FX_NUM_PALETTES
//   bedtime            vizbot/config.h HAS_SLEEP_SCHEDULE: the 1.69 and StackChan
//                      only (not a plain CoreS3); vizMini has its own (vizmini/,
//                      release 3.13.0); docs/plan-sleep.md
//   voice              StackChan + vizbrain on a Mac (vizbrain/README.md)
// The 1.3 hologram is off these pages for now (none running).
//
// Rich strings use <Rich> markup (components/vizbot/bits.tsx): **bold**, `code`, [text](href).

import type { BotGlyphId, Spikes, Expr } from "@/components/vizbot/BotArt";

const M = "/images/vizbot/media/";

export const HERO = {
  eyebrow: ["tiny robots ·", "open-source firmware ·"],
  title: "Hi. I'm vizBot.",
  lead: "A little robot face with moods. He lives on a desk, around your neck, in a cube, and on a robot head that turns, listens and talks back.",
  licence: ["MIT licensed", "(the StackChan build is GPL-3.0) ·", "source on GitHub"],
  stats: [
    ["25", "faces"],
    ["3", "personalities"],
    ["16", "scenes"],
    ["23", "palettes"],
    ["4", "bodies"],
  ] as [string, string][],
  video: {
    src: M + "bots-matrix-hero.mp4",
    poster: M + "bots-matrix-hero.jpg",
    alt: "Two vizBots in clear glowing cases make faces while a long LED sign between them shows pixel sprites.",
    caption: "two vizBots and the WLED sign they share",
  },
};

// ------------------------------------------------------------------ the family

export type MoodId = "awake" | "listen" | "talk" | "party" | "sleep";
export type BodyId = "lcd169" | "cores3" | "stackchan" | "mini";

export const MOODS: { id: MoodId; name: string; glyph: BotGlyphId }[] = [
  { id: "awake", name: "Awake", glyph: "face" },
  { id: "listen", name: "Listening", glyph: "voice" },
  { id: "talk", name: "Talking", glyph: "voice" },
  { id: "party", name: "Party", glyph: "party" },
  { id: "sleep", name: "Asleep", glyph: "sleep" },
];

/** The tag on a dimmed bot: why he can't do that mood. Only true reasons. */
export const CANT: Partial<Record<MoodId, string>> = { listen: "no voice", talk: "no voice", sleep: "no bedtime" };

/** What the mood switcher's status line says (read out by screen readers). */
export const MOOD_STATUS: Record<MoodId, string> = {
  awake: "**Awake** on all four: blinking, glancing around, muttering in speech bubbles.",
  listen: "**Listening** is StackChan's: tap the front of his head. The others have no voice.",
  talk: "**Talking** takes a StackChan and a Mac on the same Wi‑Fi.",
  party: "**Party** on all four. On vizMini it's ferro mode: the screen turns white and he becomes a black drop.",
  sleep: "**Asleep** from 23:00 on the 1.69, StackChan and vizMini. A plain CoreS3 stays up: his firmware has no bedtime.",
};

export interface Body {
  id: BodyId;
  /** card colour class (board colour, dark stage only) */
  cls: string;
  n: string;
  name: string;
  hw: string;
  line: string;
  tags: string[];
  go: { label: string; href: string; down?: boolean };
  can: MoodId[];
}

export const FAMILY: Body[] = [
  {
    id: "lcd169",
    cls: "b169",
    n: "01 · desk",
    name: "The 1.69",
    hw: "Waveshare ESP32-S3-Touch-LCD-1.69",
    line: "A small touch screen. He sits on the desk in a dino case, or hangs on a lanyard as a pendant.",
    tags: ["touch", "battery", "buzzer + inside glow"],
    go: { label: "More", href: "#pendant", down: true },
    can: ["awake", "party", "sleep"],
  },
  {
    id: "cores3",
    cls: "bs3",
    n: "02 · cube",
    name: "CoreS3",
    hw: "M5Stack CoreS3",
    line: "The M5Stack cube. Its mics make the scenes move to music in the room.",
    tags: ["touch", "speaker + mics", "music-reactive"],
    go: { label: "Guide", href: "/vizbot/guide#boards" },
    can: ["awake", "party"],
  },
  {
    id: "stackchan",
    cls: "bsc",
    n: "03 · robot",
    name: "StackChan",
    hw: "CoreS3 on the StackChan base",
    line: "A CoreS3 on a robot base. His head turns, nods and listens. With a Mac nearby, he talks.",
    tags: ["moving head", "camera", "voice"],
    go: { label: "More", href: "#voice", down: true },
    can: ["awake", "listen", "talk", "party", "sleep"],
  },
  {
    id: "mini",
    cls: "bmini",
    n: "04 · little one",
    name: "vizMini",
    hw: "ESP32-C3 · 128×64 OLED",
    line: "A pocket yeti with a one-color face and lights glowing through his see-through body. Only three exist.",
    tags: ["one button", "12 lights", "3 made"],
    go: { label: "Build log", href: "/builds/vizbot" },
    can: ["awake", "party", "sleep"],
  },
];

export const ONE_OFF = {
  img: M + "glizzy-vizzy-dichroic.jpg",
  text: "**And one-offs.** Glizzy Vizzy is a vizMini whose face draws on transparent glass, with 37 lights behind it.",
  href: "/builds/vizbot",
};

// ------------------------------------------------------------------ the face

export const FACE = {
  eyebrow: "the face · new eyes since Oct 25",
  title: "25 faces, drawn live",
  lead: "Every face is drawn from shapes, not pictures. So the same face runs on a color touch screen and on a one-color OLED.",
  bullets: [
    "**Real eyelids.** Upper and lower lids, so he can squint, droop, glare or go soft.",
    "**Hearts and spirals.** His pupils turn to hearts when he's smitten and spirals when he's dizzy.",
    "**Three personalities:** Chill, Hyper and Grumpy. Each has its own favourite faces and sayings, and picks the scenes he cycles.",
    "**Never quite still.** Left alone he blinks, glances around and mutters in speech bubbles. Poke him and he reacts.",
  ],
  how: "The new eyes were tuned in an eye lab, old renderer beside new model, one slider at a time.",
  picker: "Six of the 25. Left alone he blinks and looks around.",
  photo: {
    src: M + "eyes-before-after.jpg",
    w: 1400,
    h: 565,
    alt: "Six faces drawn twice: the old eyes on top, the new eyes with lids below.",
    caption: "top: the old eyes · bottom: the new ones",
  },
};

export const FACES: { x: Expr; name: string }[] = [
  { x: "happy", name: "Happy" },
  { x: "wink", name: "Winking" },
  { x: "love", name: "Love" },
  { x: "shocked", name: "Shocked" },
  { x: "sad", name: "Sad" },
  { x: "dizzy", name: "Dizzy" },
];

// ------------------------------------------------------------------ party

export const PARTY = {
  eyebrow: "behind the face",
  title: "Light shows, then a party",
  lead: "Behind his face run 16 animated scenes in 23 palettes, with a kaleidoscope on top. On a CoreS3 or StackChan they move to the music in the room.",
  sub: "Party mode",
  body: "The show gets the whole screen. He shrinks into a ferrofluid blob in a corner that reaches in with tentacles and grows magnet-style spikes.",
  bullets: [
    "**Tap the show** and a tentacle reaches for your finger. **Tap him** and he slingshots to another corner.",
    "**Shake him** and he splashes.",
    "**Spike patterns stack:** a crown, a ring, a wave, petals, sometimes two at once.",
    "**On StackChan he still talks.** He perks up to listen, swirls while he thinks and swells as he speaks.",
  ],
  stats: [
    ["16", "scenes"],
    ["23", "palettes"],
    ["5", "kaleidoscope folds"],
    ["~30", "fps on the 1.69"],
  ] as [string, string][],
  shots: [
    { src: M + "party2-crown.jpg", alt: "Party mode on a 1.69: a black blob with a crown of spikes in a red light show", caption: "1.69 · crown" },
    { src: M + "party2-feeler.jpg", alt: "The blob reaching out with a tentacle", caption: "1.69 · tentacle" },
    { src: M + "party2-stack.jpg", alt: "Two spike patterns stacked on the blob", caption: "1.69 · two patterns" },
    { src: M + "party2-stackchan-stack.jpg", alt: "Party mode on StackChan: the blob reaching across a warm light show", caption: "StackChan" },
  ],
};

export const SPIKES: { id: Spikes; name: string }[] = [
  { id: "crown", name: "Crown" },
  { id: "ring", name: "Ring" },
  { id: "wave", name: "Wave" },
  { id: "petals", name: "Petals" },
];

// ------------------------------------------------------------------ voice

export const VOICE = {
  eyebrow: "StackChan + a Mac",
  title: "He talks back",
  lead: "Tap the front of StackChan's head and ask anything. A small app on a Mac on the same Wi‑Fi hears you, thinks with Claude and answers in his own voice, mouth moving.",
  bullets: [
    "**He sees.** Ask \"what am I holding?\" and he takes a photo with the camera in his head.",
    "**He notices you.** Walk in after a quiet spell and he says hello.",
    "**He remembers** what you tell him, and runs routines like \"every weekday at 8:30, good morning with the weather.\"",
    "**He runs the room:** WLED lights, and Spotify, with the album cover on his screen for each new song.",
    "**He explains himself.** Ask how he blinks and he reads his own code, as a big ink drop cracking jokes until he finds it.",
  ],
  stats: [
    ["~2", "s to his first word"],
    ["", "your voice stays on the Mac"],
    ["", "pick his voice"],
    ["", "louder through the Mac's speaker"],
  ] as [string, string][],
  lab: "He also wakes to \"Hey vizBot\", trained on his own mic. It's still on the bench, so other StackChans get a tap.",
  video: {
    src: M + "mac-speaker-reply.mp4",
    poster: M + "mac-speaker-reply.jpg",
    alt: "StackChan on his base says, in a speech bubble, that he's talking through the Mac now.",
    caption: "StackChan answering through the Mac",
  },
  shots: [
    { src: M + "voice-listen.jpg", alt: "His screen while he listens: Listening...", caption: "listening" },
    { src: M + "code-reading.jpg", alt: "An ink drop over scrolling code while he reads his own code", caption: "reading his code" },
    { src: M + "code-found-it.jpg", alt: "The ink drop, eyes wide: he found the answer", caption: "found it" },
  ],
};

// ------------------------------------------------------------------ bedtime

export const SLEEP = {
  eyebrow: ["new in 3.13 ·", "1.69, StackChan, vizMini"],
  title: "He goes to bed at 11",
  lead: "From 23:00 to 08:00 his eyes shut and he goes quiet. Hold him to wake him: a quick tap only gets a sleepy peek.",
  bullets: [
    "**Bedtime waits** if you're playing with him.",
    "**StackChan rests deep:** head parked, servos off, lights dark, not listening.",
    "**Woken at night,** he nods off again after 10 quiet minutes.",
    "**Your hours:** set bedtime and wake-up on his web page.",
  ],
  status: {
    day: "**14:00.** Awake and up to something.",
    asleep: "**23:00.** Eyes shut, a Zzz, no chirps. StackChan's head is parked and his lights are off.",
    peek: "**A sleepy peek.** One eye, then back to sleep. Hold to really wake him.",
    awake: "**Awake.** If nobody plays with him he nods off again after 10 quiet minutes.",
  },
};

// ------------------------------------------------------------------ pendant

export const PENDANT = {
  eyebrow: "the 1.69, out and about",
  title: "Wear him",
  lead: "The 1.69 runs on a battery and hangs on a lanyard. In low power mode Wi‑Fi stays off, and he ran about 12 hours with the Kaleido HD background.",
  bullets: [
    "**Shake him** for a reaction: dizzy, a fortune or a new palette.",
    "**Starts in about a second** in low power.",
    "**Battery bars,** and he switches off before the cell runs flat.",
    "**A glow inside:** a 5×5 LED panel copies the screen's colours.",
  ],
  video: {
    src: M + "pendant-striped-case.mp4",
    poster: M + "pendant-striped-case.jpg",
    alt: "The 1.69 pendant held in a hand: his face, the low power pill and the six-tile dock",
    caption: "in hand · low power",
  },
  glow: { src: M + "lcd169-matrix-5x5.jpg", alt: "A clear dome glowing pink from the LED panel inside", caption: "the glow inside" },
};

// ------------------------------------------------------------------ how it fits

export const TOGETHER = {
  eyebrow: "optional extras",
  title: "How it fits together",
  lead: "Each bot works on his own. Everything else is optional, and he finds it on your Wi‑Fi.",
  /** the phone tree; the desktop hub draws the same five */
  nodes: [
    { id: "phone", t: "Your phone or laptop", s: "his own web page, no app", via: "Wi‑Fi" },
    { id: "bots", t: "Other vizBots", s: "ESP‑NOW: they take turns on a shared sign", via: "ESP‑NOW" },
    { id: "sign", t: "WLED sign", s: "his words and the weather, drawn pixel by pixel", via: "Wi‑Fi" },
    { id: "mac", t: "A Mac (StackChan)", s: "vizbrain: listening, Claude, his voice, Spotify", via: "Wi‑Fi" },
    { id: "cloud", t: "VizCloud", s: "Kevin's server: faces, sayings and updates for the bots he gives away", via: "internet" },
  ],
  facts: [
    { t: "One face engine", d: "vizMini uses the face files unchanged, so a new face lands on every bot." },
    { t: "Bots with manners", d: "Two bots near one sign agree over ESP‑NOW who speaks first." },
    { t: "Rebuilt for calm", d: "StackChan's parts each got one owner, and a 17-check suite passes from a cold boot." },
  ],
  band: {
    eyebrow: "see it run",
    title: "Taking turns on the sign",
    lead: "A desk of vizBots. Each says his piece on the one shared sign, then hands it over.",
    video: {
      src: "/images/home-viz/vizbot-fleet.mp4",
      poster: "/images/home-viz/vizbot-fleet.jpg",
      alt: "A desk of vizBots; their words scroll across the shared LED sign in turn",
      caption: "a desk of vizBots and one sign",
    },
  },
};

// ------------------------------------------------------------------ go deeper

export const DEEPER: { href: string; glyph: BotGlyphId | "build"; t: string; d: string }[] = [
  { href: "/vizbot/guide", glyph: "lcd169", t: "Got a vizBot?", d: "Turn him on, get him on Wi‑Fi, and fix what's off." },
  { href: "/vizbot/voice", glyph: "voice", t: "Talk to StackChan", d: "What you need on the Mac, how to talk to him, and what he can do." },
  { href: "/vizbot/releases", glyph: "up", t: "Updates", d: "Kevin sends them for you. Or grab the newest file and put it on yourself." },
  { href: "/builds/vizbot", glyph: "build", t: "Build log", d: "63 entries since January, from an LED matrix to a talking head." },
];

export const JUMP: { id: string; label: string; glyph: BotGlyphId }[] = [
  { id: "family", label: "Family", glyph: "family" },
  { id: "face", label: "Face", glyph: "face" },
  { id: "party", label: "Party", glyph: "party" },
  { id: "voice", label: "Voice", glyph: "voice" },
  { id: "sleep", label: "Bedtime", glyph: "sleep" },
  { id: "pendant", label: "Pendant", glyph: "pendant" },
  { id: "together", label: "How it fits", glyph: "hub" },
];
