// What the two tinyfuns share: the devices themselves, links, photos, the
// types the guides use, and the update plumbing. Each device's own facts live
// next to this file: tinyfun3.ts (three buttons) and tinyfun5.ts (five).
//
// The readers are kids and friends who got one as a gift, so: few words, no
// jargon. Never "firmware", "OTA" or "M1" in visitor copy: say "update" and
// "five-button tinyfun".
//
// Sources: the kFun repo (private, kpow/kfun).
//   three buttons: branch tinyfun-v2 @ 7d1dd78 = tag tinyfun-v1.0.0, the release
//                  kpow.xyz serves (firmware/tinyfun/manifest.json).
//   five buttons:  branch tinyfun-proto @ cd68d30, env m1. Its games are still
//                  in revision rounds, so check tinyfun5.ts against proto HEAD
//                  before the next change.
// Full fact sheet with file-by-file citations:
// docs/comps/tinyfun-section/CONTENT-PROPOSAL.md (in the main checkout).
// Checked Dec 11, 2026.
//
// Rich strings use the inline markup <Rich> renders (components/vizbot/bits.tsx):
// **bold**, `code`, [text](href).
//
// Key strings (Move.keys) are read by <Keys> (components/tinyfun/Keys.tsx):
// space-separated tokens. L, R, OK = key caps; up, down, left, right, lr, ud,
// cross = a cap of the five-button cross with those arms lit; hold = the hold
// mark; + and / are separators; anything else is plain words.

export const BUILDLOG_URL = "/builds/kfun";
/** The bench build guide for the five-button board (pages/TinyFunBuild.tsx). */
export const BUILD_URL = "/tinyfun/build";
/** The static 3D model of the five-button board (client/public/tinyfun-m1/, not a React page). The
 * server serves no directory index, so the link names index.html. */
export const INSIDE_URL = "/tinyfun-m1/index.html";

/** Where kpow.xyz keeps the three-button update file (server/routes/tinyfun-routes.ts). */
export const FIRMWARE_DIR = "/tinyfun/firmware/";
export const MANIFEST_URL = FIRMWARE_DIR + "manifest.json";

/** The console's own update hotspot and page (tinyfun/OtaMode.cpp, the same on both). */
export const HOTSPOT = "tinyfun-XXXX";
export const HOTSPOT_IP = "192.168.4.1";

// ------------------------------------------------------------------ the two devices

export type DeviceId = "3" | "5";

export interface Device {
  id: DeviceId;
  /** "tinyfun · three buttons" */
  title: string;
  /** "three buttons" */
  name: string;
  /** "3-button", for tabs and chips */
  short: string;
  path: string;
  updatePath: string;
  /** One line for the picker cards */
  blurb: string;
  /** The keys, for the picker's chip */
  keysLine: string;
}

export const DEVICES: Record<DeviceId, Device> = {
  "3": {
    id: "3",
    title: "tinyfun · three buttons",
    name: "three buttons",
    short: "3-button",
    path: "/tinyfun/3",
    updatePath: "/tinyfun/3/update",
    blurb: "L, OK and R in a row. Six games.",
    keysLine: "L · OK · R",
  },
  "5": {
    id: "5",
    title: "tinyfun · five buttons",
    name: "five buttons",
    short: "5-button",
    path: "/tinyfun/5",
    updatePath: "/tinyfun/5/update",
    blurb: "A cross and an OK button. Nine games, and it plays sound.",
    keysLine: "cross + OK",
  },
};

/** /tinyfun: true on both, no device needed. `d3`/`d5` are Rich text with <Keys> strings in {keys}. */
export const TRUE_FOR_BOTH: { title: string; part: "switch" | "usb" | "quit"; d3: string; d5: string; k3?: string; k5?: string }[] = [
  { title: "The switch is on the right side", part: "switch", d3: "Flip it to switch on.", d5: "Slide it up, toward the screen." },
  { title: "Charge it with USB-C, at the bottom", part: "usb", d3: "The port at the bottom.", d5: "The port between the two feet." },
  {
    title: "Hold left + right to get back to the games",
    part: "quit",
    d3: "{keys} until the ring fills.",
    d5: "{keys} until the ring fills.",
    k3: "hold L + R",
    k5: "hold left + right",
  },
];

// ------------------------------------------------------------------ photos
// From the build log (client/public/buildlog/kfun/media, synced from kpow-buildlog).
// Three-button only: there is no finished photo of the five-button yet, so its
// pages use the drawing (components/tinyfun/DeviceArt.tsx).

const M = "/buildlog/kfun/media/";

export const PHOTOS = {
  boot: { src: M + "tinyfun-v2-boot.jpg", w: 1280, h: 720, alt: "Three tinyfuns on a cutting mat, each showing the TinyFun title screen" },
  three: { src: M + "tinyfun-v2-three.jpg", w: 1600, h: 1200, alt: "Three tinyfun cases from the front: a screen, three buttons under it and a switch on the right side" },
};

// ------------------------------------------------------------------ shared types

/** One line of the controls: which keys (see the header), then what it does. */
export interface Move {
  keys: string;
  does: string;
}

export interface Fix {
  q: string;
  a: string;
}

/** Icon names for the game art (components/tinyfun/GameIcon.tsx). */
export type GameIconName =
  | "tetris"
  | "breakout"
  | "snake"
  | "invaders"
  | "swarmfall"
  | "skygrid"
  | "backgammon"
  | "splitcourt"
  | "prismworks"
  | "tumblekeep";

export interface GameCard {
  /** As on the card on tinyfun, in title case */
  name: string;
  /** Anchor on the device page: /tinyfun/5#swarmfall */
  slug: string;
  icon: GameIconName;
  /** The card's colour on the device */
  tint: string;
  /** A few words under the name: what kind of game */
  kind: string;
  moves: Move[];
  how: string;
  /** Only on the five-button */
  only?: boolean;
}

/** One answer from the controller diagram: what a part does, then a little more. */
export type Does = [string, string?];

// ------------------------------------------------------------------ updates

/** What /tinyfun/firmware/manifest.json holds (kfun repo, the tinyfun release workflow). Three-button only. */
export interface Manifest {
  version: string;
  notes?: string;
  builds: { s3?: { url: string; size: number; md5: string } };
}
