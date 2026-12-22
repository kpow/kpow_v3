// /glizzy, the overview. Words from the approved comp
// (docs/comps/glizzy-section/comp.html; COPY.md where the comp is unclear).
// Rich strings: **bold** only (see <Rich> in components/glizzy/Overview.tsx).
// TBC = owner question still open: shown as an orange .tbc tag until answered.

import { MEDIA } from "@/components/glizzy/art";
import cases from "./glizzy-cases.json";

/** Turns by itself when glizzy's tools/builds.py releases that board's case. */
const caseLine = (board: string) => (board in cases ? "The files for its case are here." : "The files for its case aren't here yet.");

export const HERO = {
  wordmark: "Glizzy",
  title: "Something to stare into.",
  lead: "A screen you wear. It folds any picture into a mandala, live on the chip. You build it yourself, free.",
  cta: { photo: "Try your photo", build: { label: "Build one", href: "#make" } },
  video: {
    webm: MEDIA + "/hero.webm",
    mp4: MEDIA + "/hero.mp4",
    poster: MEDIA + "/poster.png",
    alt: "Glizzy's round screen: mandalas in earth, acid green, neon and sunset colours glide into each other.",
  },
  caption: "Rolly, from Glizzy's own code.",
  door: "Tap to play · drop a photo on it",
  drop: "Drop it",
};

/** In the wild. Photos: crop square, centred on the Glizzy (it shows round). Until
 *  `photos` has any, `fpo` slots hold the layout (the site is unlisted till then). */
export const WILD = {
  eyebrow: "in the wild",
  title: "Out there",
  photos: [] as { src: string; alt: string; who?: string; where?: string }[],
  /** stand-in pictures (they say so) until the photos are in: glizzy-media/build/<img>.jpg */
  fpo: [
    { img: "wild-worn", who: "Worn", where: "at a show" },
    { img: "wild-hand", who: "In a hand", where: "a friend twirling it" },
    { img: "wild-stage", who: "The medallion", where: "on stage" },
    { img: "wild-closeup", who: "Close-up", where: "colour on a shirt" },
    { img: "wild-together", who: "Glizzys", where: "a few together" },
    { img: "wild-theirs", who: "Someone's own", where: "their case, their colours" },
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
  wavy: { title: "Wavy", p: "Chladni figures, the patterns sand makes on a vibrating plate. They morph on their own.", img: MEDIA + "/screen-wavy.jpg", alt: "Wavy: curved bands of colour with bright edges, a Chladni figure" },
  links: [
    { label: "How it works →", href: "/glizzy/how" },
    { label: "All the controls →", href: "/glizzy/help#controls" },
  ],
};

/** Said by the manifest's status, never in the copy. The card supplies the board's name. */
export const STATUS = { live: "available now", soon: "coming soon" };

export const PLAY = {
  eyebrow: "how you play it",
  title: "Touch and buttons",
  modes: {
    title: "Rolly or Wavy",
    p: [
      "Every power-on opens the launcher, with the last mode you used lit. Tap a window to start that mode. Nothing starts on its own.",
      "The gear opens Settings.",
      "A mode opens with its name and one tip, for about 3 s.",
      "To get back to the launcher: **Settings → Modes**, in either mode.",
    ],
    img: { src: MEDIA + "/screen-launcher.png", alt: "The launcher: the glizzy wordmark over two overlapping round windows, Rolly lit in front and Wavy dim behind, with a gear for Settings below" },
  },
  gestures: {
    rolly: [
      ["paint", "Drag in the middle", "Paints. With Smudge off, it slides the picture."],
      ["turn", "Drag round the edge", "Turns the picture."],
      ["circle", "Circle your finger", "Twirls the sacred geometry."],
      ["pinch", "Pinch", "Zooms. 1.75C only."],
      ["two", "Two fingers up or down", "Speed. 1.75C only."],
      ["shake", "Shake it hard", "A new colour, a new picture, or both. The look stays."],
    ],
    wavy: [
      ["stretch", "Drag in the middle", "Stretches the figure. It springs back."],
      ["spin", "Drag round the edge", "Spins it. Let go and it coasts."],
      ["tap", "Tap", "A soft swell."],
      ["pinch-wavy", "Pinch", "Zooms. 1.75C only."],
      ["two-wavy", "Two fingers up or down", "How fast it changes, with Auto on. 1.75C only."],
      ["shake", "Shake it hard", "Another style."],
    ],
    both: [["tap3", "Tap 3x", "The menu. Three quick taps on one spot."]],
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
        board: "1.28 and 1.69 (on the 1.69, PWR does the same)",
        rows: [
          ["BOOT", "A new look", "A new look"],
          ["BOOT twice", "A new picture", "A new figure"],
          ["Hold BOOT 2 s", "Off", "Off"],
        ],
      },
      {
        board: "1.75C",
        rows: [
          ["BOOT", "A new look", "A new look"],
          ["PWR", "A new picture", "A new figure"],
          ["Hold PWR", "Back to the last mix", "Back to the last mix"],
          ["Hold BOOT 2 s", "Off", "Off"],
        ],
      },
    ] as { board: string; rows: [string, string, string][] }[],
    notes: [
      "**To turn it on:** hold **BOOT** about 1 s on the 1.28. On the 1.69, hold **PWR** until the screen lights. On the 1.75C, hold **PWR** 2 s.",
      "In the 1.28's case, **BOOT** is the flap on the back.",
      "**Low battery:** it warns you at 20 % and 15 %. When it's empty it saves your looks and switches itself off.",
    ],
  },
  /** Names exactly as on the glass (glizzy ports/glizzy/ui/gz_menus.c). */
  menu: {
    title: "The menu",
    p: [
      "Tap three times, quickly, on one spot. Six buttons open.",
      "Tap the top of the screen to go back one. Any button on the board closes the menu, and so do 15 s without a touch.",
    ],
    tabs: [
      {
        key: "rolly",
        label: "Rolly",
        list: [
          ["Looks", "Ten to jump to, from Rose Window to Acid Bloom."],
          ["Colour", "Palette, hue, contrast and more. Cycle fades from palette to palette."],
          ["Shape", "The picture under the mirrors, the sacred geometry, the symmetry and the zoom."],
          ["Motion", "Speed and spin. Auto changes the look or the picture every 9 s. Last mix goes back one."],
          ["Smudge", "Painting on or off."],
          ["Settings", "The same list in both modes."],
        ],
      },
      {
        key: "wavy",
        label: "Wavy",
        list: [
          ["Figure", "All 42, as small pictures."],
          ["Colour", "The style, and how fast the hue drifts."],
          ["Shape", "Zoom, Stretch, Line for sharper or softer edges, and Lace for finer detail over the figure."],
          ["Motion", "Auto changes the figure by itself. Change every is how long one stays; Blend time is how long the change takes."],
          ["Breath", "The slow swell, on or off."],
          ["Settings", "The same list in both modes."],
        ],
      },
      {
        key: "settings",
        label: "Settings",
        list: [
          ["Modes", "Back to the launcher."],
          ["Phone page", "Turns on Glizzy's Wi-Fi and shows a code to join it. While it's on, Join code and Turn off are here, and Snap in Rolly."],
          ["Brightness", "10 to 100 %."],
          ["LEDs", "For an LED strip, if you've added one. Not on the 1.69."],
          ["Touch lock", "Ignores touch and shaking. To unlock, press the button twice, or PWR on the 1.75C."],
          ["Buttons", "What each button does on your board."],
          ["About", "Network name, battery and version."],
          ["Reset all", "Every look and setting back to new. The name stays."],
          ["Power off", "The same as holding BOOT for 2 s."],
        ],
      },
    ] as { key: "rolly" | "wavy" | "settings"; label: string; list: [name: string, what: string][] }[],
    notes: [
      "A grey row doesn't work with the look you're on. It says why.",
      "Changes to one of the ten looks stay with it. A mix the button made isn't saved.",
      "**Reset** puts one list back. For 5 s it reads **Undo**.",
      "With a battery connected, its level is beside the Settings title.",
    ],
  },
};

export const PHONE = {
  title: "Your phone as a remote",
  body: "The **phone page** runs on Glizzy's own Wi-Fi. No app, no account.",
  steps: ["On Glizzy, open **Settings → Phone page** and wait for the code.", "Scan the code to join its Wi-Fi.", "Open **http://192.168.4.1** in your phone's browser."],
  note: "It's off after every restart. Going into or out of Rolly is a restart too.",
  password: "glizzy-glow",
  rows: [
    ["Network", "glizzy-XXXX"],
    ["Password", "glizzy-glow"],
    ["Open", "192.168.4.1"],
  ] as [string, string][],
  share: {
    title: "Same password on every Glizzy",
    p: ["**glizzy-glow**, on purpose: if you see another Glizzy, ask its owner to turn on the phone page and join in."],
  },
  row: [
    "**Rolly's page:** a live view, your own pictures under the mirrors, and captures to save.",
    "**Wavy's page:** a live view and its settings.",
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
  lead: "Chladni figures: the patterns sand makes on a vibrating plate. There are 42.",
  body: "It moves on its own: one figure morphs into the next, and Breath swells it slowly. In its menu, under Motion, **Change every** sets how long a figure stays and **Blend time** how long the change takes.",
  styles: { label: "Styles", items: ["Sand", "Neon", "Aurora", "Ember", "Jewel", "Duo", "Triad", "Prism"] },
  showMe: "Play with it →",
  still: { src: MEDIA + "/screen-wavy.jpg", alt: "Wavy: curved bands of colour with bright edges, a Chladni figure" },
};

export type SizeCard = {
  id: "glizzy128" | "glizzy169" | "glizzy175";
  kind: "pendant" | "slab" | "medallion";
  title: string;
  board: string;
  p: string;
  tags: string[];
  cta: { label: string; href: string; pri: boolean }[];
};
export const SIZES = {
  eyebrow: "pick a board",
  title: "Three sizes",
  lead: "Rolly and Wavy are the same on each. The screen, the buttons and the case differ.",
  boards: [
    {
      id: "glizzy128",
      kind: "pendant",
      title: "1.28 pendant",
      board: "Waveshare ESP32-S3-Touch-LCD-1.28",
      p: "Small and round, on a cord. The files for its case are here.",
      tags: ["240 × 240 LCD", "one-finger touch", "one button"],
      cta: [
        { label: "Build it", href: "/glizzy/build?board=glizzy128", pri: true },
        { label: "Install it", href: "/glizzy/install?board=glizzy128", pri: false },
      ],
    },
    {
      id: "glizzy169",
      kind: "slab",
      title: "1.69",
      board: "Waveshare ESP32-S3-Touch-LCD-1.69",
      p: `A tall screen with rounded corners, filled edge to edge. ${caseLine("169")}`,
      tags: ["240 × 280 LCD", "one-finger touch", "no driver"],
      cta: [
        { label: "Build it", href: "/glizzy/build?board=glizzy169", pri: true },
        { label: "Install it", href: "/glizzy/install?board=glizzy169", pri: false },
      ],
    },
    {
      id: "glizzy175",
      kind: "medallion",
      title: "1.75C medallion",
      board: "Waveshare ESP32-S3-Touch-AMOLED-1.75C",
      p: `The big round one, with the sharpest screen. ${caseLine("175")}`,
      tags: ["466 × 466 AMOLED", "pinch to zoom", "two buttons", "no driver"],
      cta: [
        { label: "Install it", href: "/glizzy/install?board=glizzy175", pri: true },
        { label: "Parts", href: "/glizzy/build?board=glizzy175", pri: false },
      ],
    },
  ] as SizeCard[],
};

export const GET = {
  eyebrow: "make your own",
  title: "Build one",
  lead: "The software and the case files are free for personal use. You buy the parts.",
  which: "The 1.28 and the 1.69 are complete. The 1.75C has its parts listed; its case files come later.",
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

export type AskAbout = "order" | "project" | "photo" | "hi" | "question" | "comment" | "praise";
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
  message: {
    order: "What you have in mind",
    project: "What you have in mind",
    photo: "Who's in it, and where",
    hi: "Message",
    question: "Your question",
    comment: "Your comment",
    praise: "Go on",
  } as Record<AskAbout, string>,
  hint: { question: "Something not working? Say which board, and what the screen or the installer said." } as Partial<Record<AskAbout, string>>,
  link: "Link to the photo",
  linkHint: "Google Photos, Instagram, Dropbox: anything I can open.",
  ok: "OK to show it on the Glizzy page",
  send: "Send",
  sending: "Sending…",
  sent: "Got it. I'll write back.",
  error: "That didn't send. Try again in a minute.",
};

/** /glizzy/contact: the same form, with these topics. */
export const CONTACT = {
  eyebrow: "contact",
  title: "Say something",
  lead: "Questions, comments, kind words. It comes straight to me.",
  about: [
    ["question", "Question"],
    ["comment", "Comment"],
    ["praise", "Kind words"],
    ["order", "Custom order"],
    ["photo", "A photo of mine"],
  ] as [AskAbout, string][],
  fixes: "Stuck? The fix may be here already.",
  fixesGo: "How to Glizzy →",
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
        text: "**esp-mosaico.** Rolly grew out of esp-mosaico's Kaleido app, used under the Apache License 2.0 and changed for these Waveshare boards.",
        license: APACHE,
        tbc: "holder",
      },
      { text: "**Slackey** typeface by Sideshow, under the Apache License 2.0.", license: APACHE },
      { text: "**Figtree** typeface by the Figtree Project Authors, under the SIL Open Font License 1.1.", license: "https://openfontlicense.org" },
      { text: "**Lucide** icons, under the ISC License.", license: "https://lucide.dev/license" },
      { text: "**esptool-js** by Espressif runs the installer, under the Apache License 2.0.", license: APACHE },
    ] as { text: string; license: string; tbc?: string }[],
  },
};
