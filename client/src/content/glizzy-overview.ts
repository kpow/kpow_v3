// /glizzy, the overview. Words from the approved comp
// (docs/comps/glizzy-section/comp.html; COPY.md where the comp is unclear).
// Rich strings: **bold** only (see <Rich> in components/glizzy/Overview.tsx).
// TBC = owner question still open: shown as an orange .tbc tag until answered.

import { MEDIA } from "@/components/glizzy/art";

export const HERO = {
  wordmark: "Glizzy",
  title: "Something to stare into.",
  lead: "A round screen you wear. It folds any picture into a mandala, live on the chip. You build it yourself, free.",
  cta: { photo: "Try your photo", build: { label: "Build one", href: "#make" } },
  video: {
    webm: MEDIA + "/hero.webm",
    mp4: MEDIA + "/hero.mp4",
    poster: MEDIA + "/poster.png",
    alt: "Glizzy's round screen: mandalas in earth, acid green, neon and sunset colours glide into each other.",
  },
  caption: "Rolly, from the pendant's own code.",
  door: "Tap to play · drop a photo on it",
  drop: "Drop it",
};

/** In the wild. Photos: crop square, centred on the Glizzy (it shows round). Until
 *  `photos` has any, `fpo` slots hold the layout (the site is unlisted till then). */
export const WILD = {
  eyebrow: "in the wild",
  title: "Out there",
  photos: [] as { src: string; alt: string; who?: string; where?: string }[],
  /** what each slot should become (shown on the FPO placeholders) */
  fpo: [
    { who: "Worn", where: "at a show" },
    { who: "In a hand", where: "a friend twirling it" },
    { who: "The medallion", where: "on stage" },
    { who: "Close-up", where: "colour on a shirt" },
    { who: "Glizzys", where: "a few together" },
    { who: "Someone's own", where: "their case, their colours" },
  ],
  send: { lead: "Made one?", go: "Send a photo →" },
};

export const EXPLORE = {
  eyebrow: "try it",
  title: "Play with it here",
  cards: [
    { with: "yours", title: "Your picture", p: "Put a photo under the mirrors. On a Glizzy you send it from your phone.", go: "Fold a photo →", img: MEDIA + "/disc-rose.jpg", pick: true },
    { with: "geometry", title: "Sacred geometry", p: "Flower of Life, Metatron's Cube and more, glowing in the dark gaps.", go: "Show me →", img: MEDIA + "/disc-teal.jpg" },
    { with: "looks", title: "The looks", p: "Let it wander from look to look.", go: "Start the tour →", img: MEDIA + "/disc-ember.jpg" },
  ] as { with: "yours" | "geometry" | "looks"; title: string; p: string; go: string; img: string; pick?: boolean }[],
};

/** The /glizzy/try sheet. */
export const TRY = {
  heads: { default: "Try it", wavy: "Wavy", yours: "Your picture", geometry: "Sacred geometry", looks: "The looks", paint: "It paints", fold: "It folds", colour: "It colours", glow: "It glows" },
  note: "A web sketch of Rolly. The real looks are richer.",
  noteWavy: "The same maths as the screen.",
  modes: [["rolly", "Rolly"], ["wavy", "Wavy"]] as ["rolly" | "wavy", string][],
};

export const MODES = {
  eyebrow: "two modes",
  title: "Rolly and Wavy",
  lead: "Pick one at power-on.",
  rolly: { title: "Rolly", p: "A kaleidoscope. One finger paints, turns and twirls it.", img: MEDIA + "/disc-ember.jpg", alt: "Rolly: an orange and violet mandala" },
  wavy: { title: "Wavy", p: "Chladni figures, the patterns sand makes on a vibrating plate. They morph on their own.", img: MEDIA + "/wavy-mock.jpg", alt: "A mock-up of Wavy: the glowing lines of a Chladni figure" },
  links: [
    { label: "How it works →", href: "/glizzy/how" },
    { label: "All the controls →", href: "/glizzy/help#controls" },
  ],
};

export const STATUS = {
  pendant: "1.28 pendant · available now",
  medallion: "1.75C medallion · available now",
  /** until the manifest lists the 1.75C as flashable */
  medallionSoon: ["1.75C medallion · ", "coming soon"] as const,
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
      "**Low battery:** it saves your looks, then switches itself off.",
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

/** /glizzy/how */
export const HOWPAGE = { eyebrow: "how it works", title: "Inside the two modes", lead: "Nothing is pre-recorded. The chip behind the screen makes every frame." };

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
  title: "Figures that breathe",
  lead: "Chladni figures: the patterns sand makes on a vibrating plate. Each figure is a pair of whole numbers, shown like 4 · 5.",
  body: "It moves on its own: one figure morphs into the next, and Breath swells it slowly. In Tune, Hold sets how long a figure stays and Morph how long the change takes.",
  styles: { label: "Styles", items: ["Sand", "Neon", "Aurora", "Ember", "Jewel", "Duo", "Triad", "Prism"] },
  showMe: "Play with it →",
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
    fpo: { b: "FPO · 1:1", span: "The pendant on its cord, screen lit." },
    board: "Waveshare ESP32-S3-Touch-LCD-1.28",
    p: "The small one, on a cord.",
    tags: ["touch", "one button", "battery", "phone remote"],
    cta: [
      { label: "Build it", href: "/glizzy/build", pri: true },
      { label: "Install it", href: "/glizzy/install", pri: false },
    ],
  },
  medallion: {
    // TODO(asset): disc-teal.jpg is Rolly on the pendant; replace with a capture of the 1.75C's screen.
    screen: MEDIA + "/disc-teal.jpg",
    title: "The medallion",
    fpo: { b: "FPO · 1:1", span: "The medallion in a hand, screen lit." },
    board: "Waveshare ESP32-S3-Touch-AMOLED-1.75C",
    p: "The big one, with an AMOLED screen. No case yet: it's the bare board.",
    tags: ["touch", "pinch to zoom", "two buttons", "phone remote"],
    cta: [{ label: "Install it", href: "/glizzy/install?board=glizzy175", pri: true }],
    soon: "Soon",
  },
};

export const GET = {
  eyebrow: "make your own",
  title: "Build one",
  lead: "That's what this site is for. It isn't sold, and it's free for personal use.",
  steps: [
    { title: "Get the parts", go: "Parts list →", href: "/glizzy/build#parts" },
    { title: "Print the case", go: "Print files →", href: "/glizzy/build#print" },
    { title: "Install Glizzy", go: "Open the installer →", href: "/glizzy/install", hot: true },
    { title: "Close it up", go: "Assembly →", href: "/glizzy/build#assemble" },
  ],
  note: "Install before you close it up.",
  links: [
    { label: "How to Glizzy →", href: "/glizzy/help" },
    { label: "Build log →", href: "/builds/glizzy" },
  ],
};

export type AskAbout = "order" | "project" | "photo" | "hi";
export const ASK = {
  title: "Or ask me",
  body: "I'm starting to take custom orders and special projects: a Glizzy made for you, or something bigger for a show or a space.",
  about: [
    ["order", "Custom order"],
    ["project", "Special project"],
    ["photo", "A photo of mine"],
    ["hi", "Just hi"],
  ] as [AskAbout, string][],
  name: "Name",
  email: "Email",
  message: { order: "What you have in mind", project: "What you have in mind", photo: "Who's in it, and where", hi: "Message" } as Record<AskAbout, string>,
  link: "Link to the photo",
  linkHint: "Google Photos, Instagram, Dropbox: anything I can open.",
  ok: "OK to show it on this page",
  send: "Send",
  sending: "Sending…",
  sent: "Got it. I'll write back.",
  error: "That didn't send. Try again in a minute.",
};

const APACHE = "https://www.apache.org/licenses/LICENSE-2.0";
export const FINE = {
  terms: {
    title: "The fine print",
    items: [
      { text: "**Free for personal use.** Build one, wear it, make one for a friend.", tbc: "gifts?" },
      { text: "**No resale.** Don't sell the firmware, boards with it on, or the case files, printed or not. Custom orders come from me." },
      { text: "**No warranty.** A hobby project, provided as is. Installing is at your own risk." },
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
      { text: "**esptool-js** by Espressif runs the installer, under the Apache License 2.0.", license: APACHE },
    ] as { text: string; license: string; tbc?: string }[],
  },
};
