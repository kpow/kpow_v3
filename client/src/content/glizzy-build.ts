// /glizzy/build, one entry per board. Source: glizzy builds/content/<board>.md, checked
// with the owner 2026-12-22. Pictures: glizzy builds/placeholders/<slot>.jpg, copied to
// public/glizzy-media/build/. The assembly drawings are final; the rest are stand-ins
// (they say so on the picture): replace the file when its photo is in.
// Inline marks: **bold**, `code`, [text](url).

export interface BuildPart {
  name: string;
  img: string;
  qty: string;
  look: string;
  note?: string;
}

export interface BuildStep {
  title: string;
  text: string;
  img: string;
  alt: string;
}

export interface BuildBoard {
  /** the installer's id: /glizzy/build?board=<id> */
  id: string;
  /** the board's key in glizzy-cases.json */
  key: "128" | "169" | "175";
  tab: string;
  eyebrow: string;
  lead: string;
  tags: string[];
  hero: { img: string; alt: string; ratio: string };
  parts: BuildPart[];
  polarity: string;
  /** missing = the case is still being tested: no print files and no steps yet */
  build?: {
    print: string;
    exploded: { img: string; alt: string };
    /** shown when glizzy-cases.json has no files for this board yet */
    noFiles: string;
    settings: [string, string][];
    tips: [string, string][];
    printed: { img: string; alt: string };
    tools: string;
    steps: BuildStep[];
    fixes: [string, string][];
  };
  install: string;
  power: [string, string][];
}

const B = "/glizzy-media/build";
const WAVESHARE = "https://www.waveshare.com";

const usb = (extra = ""): BuildPart => ({
  name: "USB-C cable",
  img: `${B}/all-part-usb.jpg`,
  qty: "1",
  look: `A **data** cable, not a charge-only one.${extra}`,
  note: "A charge-only cable can't install Glizzy.",
});

const CELL = "3.7 V, **500 mAh**, size **902030** (30 × 20 × 9 mm), **MX1.25** 2-pin plug, with a protection circuit.";
const PETG = "**PETG** lasts longer and takes more heat. PLA works too.";
const polarity = (socket: string) =>
  `**Check the battery plug first.** Red has to meet + on the board's ${socket}. Mine matched as sold, but some sellers wire the plug the other way round, and that can ruin the board and the cell. Wrong way round? Don't plug it in.`;

const CHARGE: [string, string][] = [
  ["Battery level", "Beside the **Settings** title in the menu, and on the phone page. There's no charging sign. The number just rises."],
  ["Low", "It warns you at 20 % and 15 %. Empty, it saves your looks and switches off."],
];

export const BUILDS: BuildBoard[] = [
  {
    id: "glizzy128",
    key: "128",
    tab: "1.28 pendant",
    eyebrow: "build one · 1.28 pendant",
    lead: "One board, one battery, four printed parts.",
    tags: ["~1 h 45 min print", "~10 min assembly", "no screws", "no soldering"],
    hero: { img: `${B}/128-flatlay.jpg`, alt: "Everything for the 1.28: case, carrier, lid, ring, board, battery, cord and cable", ratio: "3 / 2" },
    parts: [
      {
        name: "Waveshare ESP32-S3-Touch-LCD-1.28",
        img: `${B}/128-part-board.jpg`,
        qty: "1",
        look: `The **Touch** version. 240 × 240 round screen, 2 MB PSRAM. [Waveshare's page](${WAVESHARE}/esp32-s3-touch-lcd-1.28.htm)`,
        note: "The plain ESP32-S3-LCD-1.28 has no touch and won't work.",
      },
      { name: "LiPo battery", img: `${B}/128-part-battery.jpg`, qty: "1", look: CELL, note: "The lid holds one up to 30 × 20 × 10 mm. A bigger one won't close." },
      { name: "Printed case", img: `${B}/128-part-case.jpg`, qty: "1 set", look: "Case, carrier, ring and lid. [Files below](#print)" },
      usb(),
    ],
    polarity: polarity("**BAT** socket"),
    build: {
      print: "One 3MF for Bambu Studio or OrcaSlicer, or four STLs for anything else.",
      exploded: { img: `${B}/128-exploded.jpg`, alt: "The 1.28 taken apart in a line: case, board, carrier, battery, lid, ring" },
      noFiles: "",
      settings: [
        ["Material", PETG],
        ["Nozzle · layer", "**0.4 mm · 0.2 mm**"],
        ["Walls · infill", "**2 · 40 %, gyroid.** It gives the case some weight in the hand."],
        ["Supports", "**On, tree.**"],
        ["Brim", "**5 mm, outside only.** The case stands on a thin edge and needs it."],
        ["Which way up", "As exported. Case back face down, carrier floor down, ring lip down, lid flat with its posts up."],
        ["Print time", "About **1 h 45 min** and 33 g, by the slicer, on a Bambu P2S."],
      ],
      tips: [
        [
          "Clean out the case.",
          "The supports take some work to get off, but they're all inside and at the back, where nobody looks. You're done when two flat ledges show all the way round and the ring screws into the empty case until its flange meets the edge.",
        ],
        ["The skull is a second colour.", "Only in the 3MF. One colour? Set the skull to the same filament as the lid."],
      ],
      printed: { img: `${B}/128-printed.jpg`, alt: "The four printed parts in a row: case, carrier, lid, ring" },
      tools: "You'll need a small flat screwdriver.",
      steps: [
        { title: "Board in, glass first", text: "From the back, screen facing out. The flat tab goes in the pocket by the USB-C slot.", img: `${B}/128-step1.jpg`, alt: "The board going into the back of the case, glass down" },
        {
          title: "Plug in the battery",
          text: "Pass the plug through the slot in the carrier first: the battery won't fit through later. Then push it into the **BAT** socket. Red to +.",
          img: `${B}/128-step2.jpg`,
          alt: "The battery wires through the carrier's slot, and the plug going into the board's battery socket",
        },
        { title: "Carrier in", text: "Legs toward the board, key tab over the USB side.", img: `${B}/128-step3.jpg`, alt: "The carrier lowered onto the board, wires through its slot" },
        {
          title: "Battery into the lid",
          text: "Sit the battery in the lid's fence. Lower the lid in, pin first. The pin goes in the bigger hole, by the button.",
          img: `${B}/128-step4.jpg`,
          alt: "The lid with the battery under it going in, its pin over the bigger hole",
        },
        { title: "Screw on the ring", text: "Turn it until the flange meets the case. The notches take a screwdriver tip.", img: `${B}/128-step5.jpg`, alt: "A thumb turning the ring on the back of the case" },
        {
          title: "Check the button",
          text: "Screen dark? Hold the U-shaped flap on the back for about 1 s. Tap Rolly, then press the flap once. The picture should change.",
          img: `${B}/128-step6.jpg`,
          alt: "A finger on the flap on the back, the screen lit in a mirror",
        },
      ],
      fixes: [
        ["The ring binds", "Look for support left in the thread. Back it off and start again, level. Still tight? Reprint it; don't force it."],
        ["The lid sits crooked", "The pin is in the wrong hole. It goes in the bigger one, by the button."],
        ["The button feels stuck", "Loosen the ring, reseat the lid, screw it back on."],
        ["The board won't drop in", "Look for support left on the two ledges and by the USB-C slot. Then check the flat tab: it goes in the pocket by the slot."],
        ["The battery won't sit flat", "Check its size: 30 × 20 mm, up to 10 mm thick. It lies diagonally in the fence."],
      ],
    },
    install: "Before the board goes in the case, while the button is in reach, and before you plug in the battery.",
    power: [
      ["On", "Hold **BOOT**, the flap on the back, for about 1 s. A quick press won't wake it."],
      ["Off", "Hold **BOOT** for 2 s, or Settings, then Power off."],
      ["Charge", "Any USB-C charger, into the slot on the bottom. It keeps running while it charges."],
      ...CHARGE,
    ],
  },
  {
    id: "glizzy169",
    key: "169",
    tab: "1.69",
    eyebrow: "build one · 1.69",
    lead: "One board, one battery, five printed parts, one screw.",
    tags: ["~1 h 10 min print", "one screw", "no soldering"],
    hero: { img: `${B}/169-flatlay.jpg`, alt: "Everything for the 1.69: body, retainer, battery frame, power button, lid, screw, board, battery, cord and cable", ratio: "3 / 2" },
    parts: [
      {
        name: "Waveshare ESP32-S3-Touch-LCD-1.69",
        img: `${B}/169-part-board.jpg`,
        qty: "1",
        look: `The **Touch** version. 240 × 280 screen, 8 MB PSRAM. [Waveshare's page](${WAVESHARE}/esp32-s3-touch-lcd-1.69.htm)`,
        note: "The plain ESP32-S3-LCD-1.69 has no touch and won't work.",
      },
      { name: "LiPo battery", img: `${B}/169-part-battery.jpg`, qty: "1", look: CELL, note: "The battery frame is made for this size." },
      { name: "Printed case", img: `${B}/169-part-case.jpg`, qty: "1 set", look: "Body, power button, retainer, battery frame and lid, and one **M3 × 8** screw for the lid. [More below](#print)" },
      usb(),
    ],
    polarity: polarity("battery socket"),
    build: {
      print: "One 3MF for Bambu Studio or OrcaSlicer, or the STLs for anything else.",
      exploded: { img: `${B}/169-exploded.jpg`, alt: "The 1.69 taken apart in a line: body, power button, board, retainer, battery, battery frame, lid" },
      noFiles: "The print files aren't up yet. The settings and the steps are ready.",
      settings: [
        ["Material", PETG],
        ["Scale", "**PETG 100.4 %**, or the board won't go in. **PLA 100 %.** The 3MF is already set for PETG. The STLs are at 100 %."],
        ["Nozzle · layer", "**0.4 mm · 0.16 mm.** Fine layers show on something this small, and the lid slides better."],
        ["Walls · infill", "**2 · 15 %, grid**"],
        ["Supports", "**On, tree.** Only the cord loop needs them."],
        ["Which way up", "As exported. Body glass side down, retainer floor down, lid with the skull up."],
        ["Print time", "About **1 h 10 min** and 21 g, by the slicer, on a Bambu P2S."],
      ],
      tips: [
        ["Which retainer?", "The 1.69 comes with two sizes of screen mount. Smaller: the 10.1 mm retainer. Larger: the 7.6 mm. Not sure? Print both."],
        ["Which battery frame?", "The right one sits level with the edge the lid slides on. Your board and the wires decide, so there are three. Start with the 9.2 mm."],
        ["Try it empty.", "It's a tight fit. Slide the retainer, the frame and the lid in before the board goes near it. If one sticks, file its edges a little at a time."],
      ],
      printed: { img: `${B}/169-printed.jpg`, alt: "The five printed parts in a row: body, power button, retainer, battery frame, lid" },
      tools: "You'll need a small screwdriver and a small file.",
      steps: [
        {
          title: "Plug in the battery",
          text: "Pass the plug through the small window in the corner of the retainer, then push it into the board's battery socket. Red to +.",
          img: `${B}/169-step1.jpg`,
          alt: "The battery wires through the retainer's corner window, and the plug going into the board",
        },
        { title: "Board into the retainer", text: "Glass up. USB-C goes to the wide gap in the retainer's side.", img: `${B}/169-step2.jpg`, alt: "The board pressed into the retainer, glass up" },
        {
          title: "Power button into its slot",
          text: "From inside the body, into the short slot above the two pinholes. The wide side stays inside.",
          img: `${B}/169-step3.jpg`,
          alt: "The power button going into the side of the body from the inside",
        },
        {
          title: "Retainer into the body",
          text: "From the back, glass first. USB-C lines up with its slot, across from the power button. Keep the button in place as the retainer goes past.",
          img: `${B}/169-step4.jpg`,
          alt: "The retainer with the board going into the back of the body",
        },
        {
          title: "Battery frame, then battery",
          text: "Set the battery frame on the retainer. Lay the battery across, between the two ribs. Tuck the wires in beside it. No glue: the lid holds it all in.",
          img: `${B}/169-step5.jpg`,
          alt: "The battery going in between the ribs of the battery frame",
        },
        {
          title: "Slide on the lid",
          text: "It slides in from the loop end, between the rails. Then the screw goes through the tab into the loop.",
          img: `${B}/169-step6.jpg`,
          alt: "The lid sliding on from the loop end, one screw beside it",
        },
      ],
      fixes: [
        ["The board won't go into the retainer", "Printed in PETG at 100 %? Print it again at 100.4 %."],
        ["The lid won't slide", "Clear the rails on both sides, then file the lid's edges a little. Check the battery isn't standing proud of its frame."],
        ["It rattles, or the lid bows", "The battery frame is the wrong height. Try the next one."],
        ["The retainer stops short", "The power button has slipped. Take the retainer out and push the button flush."],
        ["The power button does nothing", "It's in backwards. The wide side goes on the inside."],
      ],
    },
    install: "Before the board goes in the case, while every button is in reach, and before you plug in the battery. No driver needed.",
    power: [
      ["On", "Hold **PWR** until the screen lights."],
      ["Off", "Hold **PWR** or **BOOT** for 2 s, or Settings, then Power off."],
      ["Charge", "Any USB-C charger, into the slot on the side. It keeps running while it charges."],
      ...CHARGE,
    ],
  },
  {
    id: "glizzy175",
    key: "175",
    tab: "1.75C medallion",
    eyebrow: "build one · 1.75C medallion",
    lead: "The board comes in its own metal body. The case is still being tested.",
    tags: ["case coming", "no soldering"],
    hero: { img: `${B}/175-front.jpg`, alt: "The 1.75C medallion on a cord, a green mandala on its screen", ratio: "1 / 1" },
    parts: [
      {
        name: "Waveshare ESP32-S3-Touch-AMOLED-1.75C",
        img: `${B}/175-part-board.jpg`,
        qty: "1",
        look: `With the **C**: it comes in a round metal body. 466 × 466 screen. [Waveshare's page](${WAVESHARE}/esp32-s3-touch-amoled-1.75c.htm)`,
        note: "The 1.75 without the C isn't supported.",
      },
      {
        name: "LiPo battery",
        img: `${B}/175-part-battery.jpg`,
        qty: "1",
        look: "The one Waveshare sells with the board: choose the version with the battery.",
        note: "There's little room behind the board. Your own cell has to be 2.7 mm thick or less.",
      },
      usb(),
    ],
    polarity: polarity("battery socket").replace("Mine matched as sold, but some", "Using your own battery? Some"),
    install: "It works without a case. No driver needed.",
    power: [
      ["On", "Hold **PWR** for 2 s. The first time after fitting a battery, a tap may be enough."],
      ["Off", "Hold **BOOT** for 2 s, or Settings, then Power off."],
      ["Charge", "Any USB-C charger. It keeps running while it charges."],
      ...CHARGE,
    ],
  },
];
