// /glizzy, the overview. Words from the approved comp
// (docs/comps/glizzy-section/comp.html; COPY.md where the comp is unclear).
// Rich strings: **bold** only (see <Rich> in components/glizzy/Overview.tsx).
// TBC = owner question still open: shown as an orange .tbc tag until answered.

import { MEDIA } from "@/components/glizzy/art";

export const HERO = {
  wordmark: "Glizzy",
  title: "Something to stare into.",
  lead: "A round screen you wear. You build it: hardware, firmware and pendant case, all here.",
  cta: [
    { label: "Build one", href: "/glizzy/build", pri: true },
    { label: "Flash a board", href: "/glizzy/flash", pri: false },
  ],
  video: {
    webm: MEDIA + "/hero.webm",
    mp4: MEDIA + "/hero.mp4",
    poster: MEDIA + "/poster.png",
    alt: "Glizzy's round screen: mandalas in earth, acid green, neon and sunset colours glide into each other.",
  },
  caption: "Rolly, from the pendant's own code.",
};

export const STATUS = {
  pendant: "1.28 pendant · available now",
  medallion: "1.75C medallion · available now",
  /** until the manifest lists the 1.75C as flashable */
  medallionSoon: ["1.75C medallion · ", "coming soon"] as const,
};

export const WHAT = {
  eyebrow: "what it is",
  title: "Board and battery",
  lead: "The pendant: a Waveshare touch board and a small battery in a printed screw-back case, on a cord.",
  modes: "It has two modes: **Rolly**, a kaleidoscope, and **Wavy**, Chladni figures.",
  pendant: { screen: MEDIA + "/disc-rose.jpg", label: "Glizzy pendant: a lime round case on a cord, its screen showing a pink and teal mandala" },
};

export const SHOW = {
  eyebrow: "at a show",
  title: "Pass it around",
  bullets: ["**One finger plays it.** The controls stay hidden until you want them.", "**Low battery:** the pendant saves your looks, then switches itself off."],
  fpo: {
    big: { b: "G2 · 4:5", span: "Pendant worn on the chest at a show. The screen is the brightest thing in frame; crowd and stage light as bokeh.", small: "photo · shoot A" },
    a: { b: "G3 · 4:5", span: "Tight on the pendant, colour spilling onto shirt and chin." },
    b: { b: "G4 · 4:5", span: "A friend's hand reaching in to twirl it." },
    macro: { b: "G11 · 21:9 full width", span: "Extreme close-up of the screen: single pixels, a glowing line crossing a bold shape. Photo or a 6 s loop.", small: "shoot B · G5 over-the-shoulder wide is the alternate" },
  },
};

export const PLAY = {
  eyebrow: "how you play it",
  title: "Touch and buttons",
  modes: {
    title: "Rolly or Wavy",
    p: [
      "Every power-on opens the launcher, with the last mode you used lit. Tap a window to start that mode. **BOOT** (or **PWR** on the 1.75C) lights the other one. Nothing starts on its own.",
      "Each mode opens with a 5 s title card: its name and what your hands do. A tap or a button press puts it away.",
      "To get back to the launcher: **Settings → Launcher** in Rolly, **Launcher** in Wavy's menu.",
    ],
    // TODO(asset): launcher-mock.jpg is the Python mock (glizzy docs/design/launcher/mock_rolly_lit.png); replace with a capture of the real launcher.
    img: { src: MEDIA + "/launcher-mock.jpg", alt: "A mock-up of the launcher: the Glizzy wordmark over two overlapping round windows, Rolly lit and Wavy dim", cap: "Mock-up" },
  },
  gestures: {
    rolly: [
      ["paint", "Drag in the middle", "Paints. With Smudge off, it slides the picture."],
      ["turn", "Drag round the edge", "Turns the picture."],
      ["circle", "Circle your finger", "Twirls the sacred geometry."],
      ["pinch", "Pinch", "Zooms. Medallion only."],
      ["shake", "Shake it hard", "A new colour, a new picture, or both. The look stays."],
    ],
    wavy: [
      ["stretch", "Drag in the middle", "Stretches the figure. It springs back."],
      ["spin", "Drag round the edge", "Spins it. Let go and it coasts."],
      ["pinch-wavy", "Pinch", "More or fewer lines. Medallion only."],
    ],
    both: [["tap3", "Tap 3x", "The menu."]],
  } as Record<"rolly" | "wavy" | "both", [kind: string, title: string, text: string][]>,
  groups: [
    ["rolly", "Rolly"],
    ["wavy", "Wavy"],
    ["both", "Both"],
  ] as ["rolly" | "wavy" | "both", string][],
  buttons: {
    title: "Buttons",
    head: ["", "Rolly", "Wavy"],
    boards: [
      {
        board: "1.28 pendant",
        rows: [
          ["BOOT", "Everything new", "Next look"],
          ["BOOT twice", "A new picture", "A new figure"],
          ["Hold BOOT 2 s", "Off", "Off"],
        ],
      },
      {
        board: "1.75C medallion",
        rows: [
          ["BOOT", "Everything new", "Next look"],
          ["Hold BOOT", "The next picture", "Next look"],
          ["PWR", "A new picture", "A new figure"],
          ["Hold PWR briefly", "Back through earlier mixes", "A new figure"],
          ["Keep holding PWR", "Off", "Off"],
        ],
      },
    ] as { board: string; rows: [string, string, string][] }[],
    notes: [
      "**To turn it on:** hold **BOOT** about 1 s on the pendant, press **PWR** on the medallion.",
      "On the pendant, BOOT is the flap on the back.",
    ],
  },
  controls: {
    title: "Rolly's menu",
    disc: { src: MEDIA + "/disc-ember.jpg", alt: "The screen with five control pills in a smile along its bottom edge" },
    pills: ["Source", "Look", "Smudge", "Tune", "Settings"],
    list: [
      ["Source", "The moving picture under the mirrors, or one of your images."],
      ["Look", "Finished looks to jump to."],
      ["Smudge", "Painting on or off."],
      ["Tune", "One setting at a time. Changes stay with that look."],
      ["Settings", "Web UI, Snap, Battery and Launcher. Snap sends the screen to the phone page."],
    ] as [string, string][],
    wavy: "**Wavy's menu:** Tune (Style, Figure, Breath and more), Web UI, Launcher, Reset all.",
  },
};

export const PHONE = {
  title: "Your phone as a remote",
  body: "**Web UI** starts Glizzy's own Wi-Fi. It's in Rolly's Settings and in Wavy's menu. No app, no account.",
  steps: ["Join **glizzy-XXXX**, or the name you gave it.", "Open **http://192.168.4.1**."],
  note: "Wi-Fi switches off on every restart, to save battery.",
  password: "glizzy-glow",
  rows: [
    ["Network", "glizzy-XXXX"],
    ["Password", "glizzy-glow"],
    ["Open", "192.168.4.1"],
  ] as [string, string][],
  share: {
    title: "Same password on every Glizzy",
    p: ["**glizzy-glow**, on purpose: if you see another Glizzy, ask its owner to turn on Web UI and join in."],
  },
  row: [
    "**Rolly's page:** a live view, plus your own images under the mirrors.",
    "**Wavy's page:** every Tune setting, live.",
    "**A name** for its network, set on either page.",
  ],
  fpo: { b: "phone-pair · 21:9 band", span: "A phone in one hand showing the round preview, the pendant in the other showing the same look. Status bar cropped." },
};

export type Beat = "paint" | "fold" | "colour" | "glow";
export const HOW = {
  eyebrow: "how Rolly works",
  title: "Paint, fold, colour, glow",
  lead: "Nothing is pre-recorded. The chip behind the screen makes every frame.",
  beats: [
    { n: "1 · picture", h: "It paints.", p: "A moving picture on a square canvas, or one of your images.", beat: "paint" },
    { n: "2 · shape", h: "It folds.", p: "A slice of the canvas is mirrored round the centre. Move the slice and everything changes.", beat: "fold" },
    { n: "3 · colour", h: "It colours.", p: "Brightness maps to a palette, which slowly shifts to the next.", beat: "colour" },
    { n: "4 · geometry", h: "It glows.", p: "Sacred geometry glows in the dark gaps: Flower of Life, Metatron's Cube and more.", beat: "glow" },
  ] as { n: string; h: string; p: string; beat: Beat }[],
  showMe: "Show me →",
  toyCap: ["A web sketch of Rolly. The real looks are richer.", "Same tabs as Rolly's phone page."],
};

export const SMUDGE = {
  eyebrow: "5 · your finger",
  title: "Smudge",
  body: "A drag paints through the picture; a flick throws the paint. It settles back in about 6 s.",
  frames: [
    { src: MEDIA + "/disc-ember.jpg", alt: "An orange and violet mandala, untouched", cap: "before" },
    { src: MEDIA + "/disc-ember-smudge.jpg", alt: "The same mandala smeared by a finger stroke, colours split", cap: "mid-stroke" },
    { src: MEDIA + "/disc-ember-heal.jpg", alt: "The mandala almost settled", cap: "settling" },
  ],
};

export const WAVY = {
  eyebrow: "how Wavy works",
  title: "Wavy",
  lead: "Chladni figures: the patterns sand makes on a vibrating plate. Each figure is a pair of whole numbers, shown like 4 · 5.",
  body: "It moves on its own: one figure morphs into the next, and Breath swells it slowly. In Tune, Hold sets how long a figure stays and Morph how long the change takes.",
  styles: { label: "Styles", items: ["Sand", "Neon", "Aurora", "Ember", "Jewel", "Duo", "Triad", "Prism"] },
  // TODO(asset): a still cropped from the launcher mock (glizzy docs/design/launcher/mock_wavy_lit.png). Replace with a
  // round Wavy loop captured from the panel (webm + mp4 + poster, 480 px; figures with no six-pointed star).
  still: { src: MEDIA + "/wavy-mock.jpg", alt: "A mock-up of Wavy: the glowing lines of a Chladni figure", cap: "Mock-up, not the screen." },
};

export const SIZES = {
  eyebrow: "two sizes",
  title: "Pendant or medallion",
  pendant: {
    screen: MEDIA + "/disc-ember.jpg",
    title: "The pendant",
    board: "Waveshare ESP32-S3-Touch-LCD-1.28",
    p: "The small one, on a cord.",
    tags: ["touch", "one button", "battery", "phone remote"],
    cta: [
      { label: "Build it", href: "/glizzy/build", pri: true },
      { label: "Flash it", href: "/glizzy/flash", pri: false },
    ],
  },
  medallion: {
    // TODO(asset): disc-teal.jpg is Rolly on the pendant; replace with a capture of the 1.75C's screen.
    screen: MEDIA + "/disc-teal.jpg",
    title: "The medallion",
    board: "Waveshare ESP32-S3-Touch-AMOLED-1.75C",
    p: "The big one, with an AMOLED screen. No case yet: it's the bare board.",
    tags: ["touch", "pinch to zoom", "two buttons", "phone remote"],
    cta: [{ label: "Flash it", href: "/glizzy/flash?board=glizzy175", pri: true }],
    soon: "Soon",
  },
};

export const GET = {
  eyebrow: "get one",
  title: "Build your own",
  lead: "It isn't sold. Free for your own use.",
  steps: [
    { title: "Get the parts", go: "Parts list →", href: "/glizzy/build#parts" },
    { title: "Print the case", go: "Print files →", href: "/glizzy/build#print" },
    { title: "Flash the board", go: "Open the flasher →", href: "/glizzy/flash", hot: true },
    { title: "Close it up", go: "Assembly →", href: "/glizzy/build#assemble" },
  ],
  note: "Flash before you close it up.",
  links: [
    { label: "Help →", href: "/glizzy/help" },
    { label: "Build log →", href: "/builds/glizzy" },
  ],
};

const APACHE = "https://www.apache.org/licenses/LICENSE-2.0";
export const FINE = {
  terms: {
    title: "The fine print",
    items: [
      { text: "**Free for personal use.** Build one, wear it, make one for a friend.", tbc: "gifts?" },
      { text: "**No resale.** Don't sell the firmware, boards with it on, or the case files, printed or not." },
      { text: "**No warranty.** A hobby project, provided as is. Flashing is at your own risk." },
      { text: "**LiPo care.** Use a cell with protection, don't puncture or squash it, and don't leave it charging unattended." },
      { text: "**Not affiliated** with Waveshare or Espressif. Product names belong to their owners." },
    ] as { text: string; tbc?: string }[],
  },
  credits: {
    title: "Credits",
    items: [
      {
        text: "**esp-mosaico.** Rolly grew out of esp-mosaico's Kaleido app, used under the Apache License 2.0 and changed for the Waveshare round boards.",
        license: APACHE,
        tbc: "holder",
      },
      { text: "**Slackey** typeface by Sideshow, under the Apache License 2.0.", license: APACHE },
      { text: "**esptool-js** by Espressif runs the flasher, under the Apache License 2.0.", license: APACHE },
    ] as { text: string; license: string; tbc?: string }[],
  },
};
