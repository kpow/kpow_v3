// /glizzy, the overview. Words from the approved comp
// (docs/comps/glizzy-section/comp.html; COPY.md where the comp is unclear).
// Rich strings: **bold** only (see <Rich> in components/glizzy/Overview.tsx).
// TBC = owner question still open: shown as an orange .tbc tag until answered.

import { MEDIA } from "@/components/glizzy/art";

export const HERO = {
  wordmark: "Glizzy",
  title: "Something to stare into.",
  lead: "A round screen you wear. You build it: hardware, firmware and case, all here.",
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
  caption: "From the pendant's own code.",
};

export const STATUS = {
  pendant: "1.28 pendant · available now",
  medallion: ["1.75 medallion · ", "coming soon"] as const,
};

export const WHAT = {
  eyebrow: "what it is",
  title: "Board, battery, case",
  lead: "A Waveshare touch board and a small battery in a printed screw-back case, on a cord. Hours on a charge.",
  tbc: "battery life",
  pendant: { screen: MEDIA + "/disc-rose.jpg", label: "Glizzy pendant: a lime round case on a cord, its screen showing a pink and teal mandala" },
};

export const SHOW = {
  eyebrow: "at a show",
  title: "Pass it around",
  bullets: ["**One finger plays it.** The controls stay hidden until you want them.", "**Low battery?** It saves your looks, then switches off."],
  fpo: {
    big: { b: "G2 · 4:5", span: "Pendant worn on the chest at a show. The screen is the brightest thing in frame; crowd and stage light as bokeh.", small: "photo · shoot A" },
    a: { b: "G3 · 4:5", span: "Tight on the pendant, colour spilling onto shirt and chin." },
    b: { b: "G4 · 4:5", span: "A friend's hand reaching in to twirl it." },
    macro: { b: "G11 · 21:9 full width", span: "Extreme close-up of the screen: single pixels, a glowing line crossing a bold shape. Photo or a 6 s loop.", small: "shoot B · G5 over-the-shoulder wide is the alternate" },
  },
};

export const PLAY = {
  eyebrow: "how you play it",
  title: "One finger, one button",
  lead: "The button is under the flap on the back.",
  gestures: [
    ["press", "Press the button", "A new look."],
    ["paint", "Drag in the middle", "Paint. It heals back."],
    ["throw", "Flick and let go", "The view keeps drifting."],
    ["turn", "Drag round the edge", "Turns the lines."],
    ["tap3", "Tap three times", "Controls. Tap off them to hide."],
    ["shake", "Shake it hard", "New colours or a new pattern."],
    ["down", "Lay it face down", "Rests until you pick it up."],
    ["hold", "Hold the button", "Off. Hold again to wake it."],
  ] as [kind: string, title: string, text: string][],
  controls: {
    title: "The controls",
    disc: { src: MEDIA + "/disc-ember.jpg", alt: "The screen with five control pills in a smile along its bottom edge" },
    pills: ["Source", "Look", "Smudge", "Tune", "Settings"],
    list: [
      ["Source", "The pattern under the mirrors, or a photo from your phone."],
      ["Look", "Finished looks to jump to."],
      ["Smudge", "Paint on or off. Off, a drag slides the picture."],
      ["Tune", "One setting at a time. Changes stay with that look."],
      ["Settings", "Phone page, Snap and battery."],
    ] as [string, string][],
  },
};

export const PHONE = {
  title: "Your phone as a remote",
  body: "**Settings → Web UI** starts Glizzy's own Wi-Fi. No app, no account.",
  steps: ["Join **glizzy-XXXX** on your phone.", "Open **http://192.168.4.1**."],
  note: "Wi-Fi switches off on every restart, to save battery.",
  password: "glizzy-glow",
  rows: [
    ["Network", "glizzy-XXXX"],
    ["Password", "glizzy-glow"],
    ["Open", "192.168.4.1"],
  ] as [string, string][],
  share: {
    title: "Same password on every Glizzy",
    p: ["**glizzy-glow**, on purpose. Spot another one? Ask its owner to turn on Web UI, then join in.", "Nothing personal on it, and nothing to break."],
  },
  row: ["**Your photos** under the mirrors.", "**A live preview** of the screen.", "**Snap** saves the screen as a photo."],
  fpo: { b: "phone-pair · 21:9 band", span: "A phone in one hand showing the round preview, the pendant in the other showing the same look. Status bar cropped." },
};

export type Beat = "paint" | "fold" | "colour" | "glow";
export const HOW = {
  eyebrow: "how it works",
  title: "Paint, fold, colour, glow",
  lead: "Nothing is pre-recorded. The chip behind the screen makes every frame.",
  beats: [
    { n: "1 · picture", h: "It paints.", p: "A moving pattern on a square canvas, or your own photo.", beat: "paint" },
    { n: "2 · shape", h: "It folds.", p: "A slice of the canvas is mirrored round the centre. Move the slice and everything changes.", beat: "fold" },
    { n: "3 · colour", h: "It colours.", p: "Brightness maps to a palette, which slowly shifts to the next.", beat: "colour" },
    { n: "4 · lines", h: "It glows.", p: "Fine geometric lines fill the dark gaps behind the picture.", beat: "glow" },
  ] as { n: string; h: string; p: string; beat: Beat }[],
  showMe: "Show me →",
  toyCap: ["A web sketch. The real looks are richer.", "Same tabs as the phone page."],
};

export const SMUDGE = {
  eyebrow: "5 · your finger",
  title: "Smudge",
  body: "Drag to push the colour around. It heals back on its own.",
  frames: [
    { src: MEDIA + "/disc-ember.jpg", alt: "An orange and violet mandala, untouched", cap: "before" },
    { src: MEDIA + "/disc-ember-smudge.jpg", alt: "The same mandala smeared by a finger stroke, colours split", cap: "mid-stroke" },
    { src: MEDIA + "/disc-ember-heal.jpg", alt: "The mandala almost healed", cap: "healing" },
  ],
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
    screen: MEDIA + "/medallion-sim.jpg",
    title: "The medallion",
    board: "Waveshare ESP32-S3-Touch-AMOLED-1.75C",
    p: "The big one: an AMOLED screen and a mic.",
    bullets: ["**Moves with the music.**", "**Plays itself**, building and breaking like a song.", "**Show-safe.** No strobing."],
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
        text: "**Kaleido.** Glizzy's pendant firmware grew out of the Kaleido app from esp-mosaico, used under the Apache License 2.0, changed for the Waveshare round boards.",
        license: APACHE,
        tbc: "holder",
      },
      { text: "**Slackey** typeface by Sideshow, under the Apache License 2.0.", license: APACHE },
      { text: "**esptool-js** by Espressif runs the flasher, under the Apache License 2.0.", license: APACHE },
    ] as { text: string; license: string; tbc?: string }[],
  },
};
