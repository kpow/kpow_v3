// tinyradar, shared by every /tinyradar page: the two radars, the overview and
// picker, setting the location, the photos still to shoot, the update files,
// and where the old URLs go. The round radar's own pages read
// ./tinyradar-round.ts, the touch radar's ./tinyradar-touch.ts.
//
// Words and structure: docs/comps/tinyradar-section/copy.md (the copy deck,
// with its recommended answers: names "tinyradar round" / "tinyradar touch",
// routes /tinyradar/round… and /tinyradar/touch…, /tinyradar/update a chooser).
// Facts checked against the radar repo (private, kpow/ESP32-Plane-Radar) on
// main @ 1753cd1 (Dec 11, 2026). Each fact names its source next to it:
//   FW  include/config.h, src/**, include/**     WEB  web/index.html (its own page)
//   BRD docs/boards/{round,cyd28,cyd35}.md       ENC  enclosure/{round-v2,cyd35}/ASSEMBLY.md
//   RD  README.md                                 PROXY docs/plane-proxy/design.md
//   BL  the build log, kpow-buildlog builds/radar/log/2026-mm-dd*.md
//
// tinyradar was called Plane Radar until Nov 2026. The repo keeps the old name;
// everything a person sees says tinyradar.
//
// Guide copy never says "firmware", "OTA", "CYD" or "env". No Wi-Fi names but
// TinyRadar-Setup, no IP addresses but 192.168.4.1, no MACs, no home
// coordinates, and no picture of a real map round anyone's home.
//
// Living pages: a change an owner can see on either radar (its screens, its web
// page, setup, sleep, updates) updates these three files in the same task.
//
// Rich strings use the inline markup <Rich> renders (components/tinyradar/Rich.tsx):
// **bold**, `code`, [text](href), and «Word» for a word the radar's screen or
// page shows (set in its own face).

export const BUILDLOG_URL = "/builds/radar";

/** What every radar answers to, and its setup hotspot (FW config.h l.37, l.73). */
export const HOST = "tinyradar.local";
export const HOTSPOT = "TinyRadar-Setup";
/** The setup page's address on the hotspot; both radars print it (FW status_cyd.cpp l.137, status_screens.cpp). */
export const HOTSPOT_IP = "192.168.4.1";

/**
 * Where kpow.xyz keeps the files the radar's web page reads. Radars from before
 * the rename read the same files at /plane-radar/firmware/
 * (server/routes/tinyradar-routes.ts serves both, with CORS). Keep both.
 */
export const FIRMWARE_DIR = "/tinyradar/firmware/";
export const MANIFEST_URL = FIRMWARE_DIR + "manifest.json";

export interface Img {
  src: string;
  w: number;
  h: number;
  alt: string;
}

export interface TocItem {
  id: string;
  name: string;
}

// ------------------------------------------------------------------ the two radars

export type DeviceId = "round" | "touch";

export interface Device {
  id: DeviceId;
  /** What visitors call it */
  name: string;
  short: string;
  base: string;
  use: string;
  help: string;
  update: string;
  /**
   * The key its own page looks up in the manifest (FW config.h l.84 kFirmwareBoard).
   * Never add a "cyd" key: 3.5" radars flashed before Dec 11 still call themselves
   * "cyd", the 2.8" id (copy deck, Read first 1).
   */
  build: "s3-4mb" | "cyd35";
}

export const DEVICES: Record<DeviceId, Device> = {
  round: { id: "round", name: "tinyradar round", short: "round", base: "/tinyradar/round", use: "/tinyradar/round/use", help: "/tinyradar/round/help", update: "/tinyradar/round/update", build: "s3-4mb" },
  touch: { id: "touch", name: "tinyradar touch", short: "touch", base: "/tinyradar/touch", use: "/tinyradar/touch/use", help: "/tinyradar/touch/help", update: "/tinyradar/touch/update", build: "cyd35" },
};

/** Which radar a path is about. */
export function deviceOfPath(path: string): DeviceId | null {
  const m = /^\/tinyradar\/(round|touch)(\/|$)/.exec(path);
  return m ? (m[1] as DeviceId) : null;
}

// ------------------------------------------------------------------ manifest

export interface Build {
  url: string;
  size: number;
  md5: string;
}

/** /tinyradar/firmware/manifest.json (radar repo .github/workflows/release.yml, scripts/publish-tinyradar-firmware.mjs). */
export interface Manifest {
  version: string;
  notes?: string;
  builds: Partial<Record<Device["build"], Build>>;
}

// ------------------------------------------------------------------ plane colours (both radars)

/**
 * Height colours in feet, the same ramp on both radars (docs/cyd-design/README.md
 * §2, WEB ALT_BANDS, FW theme.cpp). Round: in the Day and Dusk looks. Touch: in
 * Light and Dusk (Night draws them all in one colour).
 */
export const HEIGHT_BANDS: { c: string; l: string }[] = [
  { c: "#FF4900", l: "under 2,000" },
  { c: "#FFB600", l: "2,000–10,000" },
  { c: "#52DB00", l: "10,000–20,000" },
  { c: "#00DBDE", l: "20,000–30,000" },
  { c: "#006DFF", l: "30,000–40,000" },
  { c: "#FF00FF", l: "above 40,000" },
];

// ------------------------------------------------------------------ /tinyradar: overview + picker (copy deck §3)

export const OVERVIEW = {
  title: "About tinyradar",
  lead: "tinyradar shows the planes flying around your home right now, on a map of your town, with no antenna and no app.",
  pickCta: "Which one do you have?",
  skyHead: "Both radars show the same planes.",
  skySub: "Pick a flight:",
};

/** The sky toy: three flights from the drawings' made-up sky (RadarArt SKY). */
export const SKY_FLIGHTS: { cs: string; name: string }[] = [
  { cs: "SWA2614", name: "Southwest 2614" },
  { cs: "DAL455", name: "Delta 455" },
  { cs: "N512PA", name: "A Cessna" },
];

export const PICK = {
  title: "Which tinyradar do you have?",
  cards: {
    // BRD-R "a 240×240 round radar scope, a range button and a WS2812 light ring"
    round: { line: "A round radar screen with a range button and a ring of lights.", chips: ["round screen", "one button", "light ring"] },
    // copy deck §3.2: CYDD §1 C · Window, BL 11-28 "the ticket shows departure and arrival", BL 11-29-ships
    touch: { line: "A wide screen you tap, with a map of your town and a ticket that shows where the nearest flight is from and where it's going.", chips: ["touch screen", "flight routes", "ships too"] },
  } as Record<DeviceId, { line: string; chips: string[] }>,
  // RD "Setting one up (any device)"; FW config.h l.73
  both: ["Both plug in with **USB-C** and set up **from your phone**.", "Each has its web page at `tinyradar.local`."],
  heights: "**Plane colours.** On both radars, a plane's colour shows its height in feet.",
};

export const ROUND_BLOCK = {
  eyebrow: "tinyradar round",
  title: "The round radar",
  // BRD-R "Radar display"
  lead: "The round screen shows the planes the way a radar does, with rings, a compass, and each plane's call sign and height.",
  caption: "The round screen: rings, north at the top and your house in the middle.",
  buttonTitle: "One button.",
  // FW config.h l.141 (press = next range), l.149 (hold 1 s = address); BRD-R "Asleep … any press only wakes the radar"
  buttonRows: [
    { k: "Press", v: "Shows the next range, farther or closer." },
    { k: "Press and hold", v: "Shows its web address." },
    { k: "Asleep", v: "Any press only wakes it." },
  ],
  more: "The round guide",
};

export const TOUCH_BLOCK = {
  eyebrow: "tinyradar touch",
  title: "The touch radar",
  // CYDD §1 C; FW window_screen.cpp drawRoute
  lead: "A map of your town fills the screen, and a ticket along the bottom shows the nearest flight: who it is, where it's from and going, and how high.",
  bullets: [
    "**Tap a plane** to put it on the ticket. **Tap the ticket** for its full card: route, height, speed, distance.", // FW window_screen.cpp onTap, flight_card.cpp
    "**+ and −** on the map look closer or farther. The ranges match the round radar.", // FW window_screen.cpp kZoomRect, include/ui/radar_range.h
    "**Light, Dusk or Night.** Pick a theme on the screen. Night is soft amber for a dark room.", // FW theme.cpp kNight altitude_colors false
    "**Pick which planes** to show: airliners, cargo, light planes, helicopters, military, gliders.", // FW controls_screen.cpp kChips
    "**Ships too.** Switch it to watch boats near the coast.", // BL 11-29-ships
  ],
  more: "The touch guide",
};

export const SHIPS_BLOCK = {
  eyebrow: "touch radar only",
  title: "Ships",
  // FW watch_popover.cpp, ship_card.cpp BOUND FOR, BL 11-29-ships
  lead: "Tap the plane count in the corner and pick «Ships» to see a sea chart of the ships nearby, with their names and where they're bound.",
  bullets: [
    "**Distances are in nautical miles.**", // FW radar_range.h kShipRangePresets
    "**Tap the ship** on the strip for its card: speed, course, where it's bound and when it's due.", // FW ship_card.cpp tiles
    "**Inland?** With no ships in range it says «Calm water», how far the nearest one is, and offers to go back to planes.", // FW chart_screen.cpp l.622
    "**Switching restarts the radar.**", // FW watch_popover.cpp "Switching restarts the radar."
  ],
};

export const SLEEP_BLOCK = {
  eyebrow: "both radars",
  title: "Sleep",
  // FW include/services/sleep_schedule.h kDefaults = { true, 23 * 60, 8 * 60, 10 }; WEB l.1349
  round: "It goes dark from **11 PM** to **8 AM**, with the screen, ring and lights off. Press its button to wake it. Change the hours on its web page.",
  // FW src/ui/settings.cpp l.93 sleep default false; controls_screen.cpp "Tap the dark screen to wake it for 1 min."
  touch: "Sleep is off until you turn it on in **Settings › Sleep** on the screen. Tap the dark screen to wake it for a minute.",
};

export const HOW = {
  title: "How it knows",
  lead: "It needs no antenna because it reads a public feed of what planes report about themselves.",
  /** The diagram, from the sky to your radar (RD "Data"; BL 12-03; PROXY). */
  flow: [
    { k: "Planes in the sky", v: "Each one sends out where it is, how high and which way it's going." },
    { k: "adsb.fi", v: "A public feed, built by people with antennas." },
    { k: "Kevin's server", v: "One request serves every radar in an area." },
    { k: "Your radar", v: "Draws them on its screen." },
  ],
  // BRD-R "Map underlay: drawn by the web page from OpenFreeMap and uploaded"
  phone: "**Your phone** sets it up, and draws the map of your town.",
  // RD "Routes: adsbdb"; proxy/route-proxy/README.md "Ships (AIS)"
  touchOnly: "**The touch radar** also looks up where each flight is from and going, and can watch ships, through the same server.",
  facts: [
    // FW src/services/plane_proxy.cpp l.120 lat=%.2f; PROXY "rounded to 0.01°"
    "**Your location is rounded.** It asks Kevin's server for planes near a rounded-off point, then works out distances from its exact spot itself.",
    // BRD-R "Feed"; FW config.h kPlaneDirectHoldMs
    "**If Kevin's server is down,** it asks adsb.fi directly for a while, then tries the server again.",
    // FW src/services/health.cpp kLimitMs, kFeedStallMs; BRD-28 "Self-healing"
    "**If it gets stuck,** or the planes stop for a long time, it restarts.",
  ],
  credit: "Plane data: adsb.fi. Routes: adsbdb. Ships: aisstream.io. Airports: OurAirports.",
};

/** #gift: what it does for the person who got one (copy deck §3.8). */
export const FEATURES: { icon: "map" | "phone" | "pin" | "update" | "power" | "restart"; title: string; body: string; chips: string[] }[] = [
  // BRD-R "Map underlay"; FW window_screen.cpp drawMap (every theme)
  { icon: "map", title: "A real map of your town", body: "Lakes, rivers and roads, drawn from OpenStreetMap by your phone and saved on the radar.", chips: ["round: Day, Dusk", "touch: always"] },
  // FW wifi_setup.cpp; status_cyd.cpp PortalScreen QR cards
  { icon: "phone", title: "Set up from a phone", body: "It opens its own Wi-Fi hotspot. Join it, pick your home Wi-Fi, done. No app, no cable. The touch radar shows a code to scan.", chips: ["setup"] },
  // WEB first-run location page
  { icon: "pin", title: "Your sky, not someone else's", body: "Search for your town or paste coordinates. It shows nothing until it knows where it is.", chips: ["location"] },
  // FW src/services/ota.cpp kProbationUs
  { icon: "update", title: "Updates that can't brick it", body: "One button on its web page. If an update goes wrong, it quietly goes back to the version it had.", chips: ["updates"] },
  // FW config.h kWifiPortalTimeoutSec = 180, l.98
  { icon: "power", title: "Survives a power cut", body: "It keeps trying your Wi-Fi until the router is back up, so it picks up a slow router within about 4 minutes.", chips: ["Wi-Fi"] },
  // FW src/services/health.cpp
  { icon: "restart", title: "Fixes itself", body: "A watchdog restarts it if anything hangs, so it keeps running on its own.", chips: ["both radars"] },
];

/** #cases (ENC-R l.5, l.39–43; ENC-35 steps 1–4; BL 12-08). */
const BM = "/buildlog/radar/media/";

export const CASES = {
  title: "The cases",
  media: {
    round: { src: BM + "case-v2-exploded.jpg", w: 1600, h: 1200, alt: "The round radar's case pulled apart: faceplate with the round screen, the button and keyboard, the body and two screws" },
    // the start-up wordmark on screen, no map
    touch: { src: BM + "cyd35-case.jpg", w: 1280, h: 720, alt: "The touch radar's case, black with a gold ring round its screen, starting up" },
  } satisfies Record<DeviceId, Img>,
  lead: "Both cases are printed and screwed together, so they open again.",
  rows: [
    { k: "Printed parts", round: "Body, faceplate, display clip, keyboard, board clamp and button cap", touch: "Body, faceplate, wordmark and the same keyboard" },
    { k: "Held by", round: "5 screws and 1 glued joint, the keyboard", touch: "6 screws and 2 glued joints, the keyboard and the wordmark" },
    { k: "Face", round: "Round screen, the ring, rivets and a heading scale", touch: "The same look, wider, with the screen tilted back" },
    { k: "Cable", round: "USB-C at the back", touch: "USB-C on the left side" },
  ],
};

export const DEEPER: { href: string; t: string; d: string; mark?: DeviceId; icon?: "update" | "log" }[] = [
  { href: "/tinyradar/round", t: "The round guide", d: "How to set it up, read the screen and use the light ring.", mark: "round" },
  { href: "/tinyradar/touch", t: "The touch guide", d: "How to set it up, read the ticket and switch to ships.", mark: "touch" },
  { href: "/tinyradar/update", t: "Updates", d: "The newest version for each radar and how to install it.", icon: "update" },
  { href: BUILDLOG_URL, t: "Build log", d: "How Kevin built it, from a breadboard to two radars and a ship chart.", icon: "log" },
];

// ------------------------------------------------------------------ media
// Photos still to shoot. `src: null` shows a marked placeholder while
// developing and nothing on the live site; the drawings stand in. Every lit
// screen in a new photo is on a demo location, never the bench radar's home.
// Never use: tinyradar-front.jpg, tinyradar-three-quarter.jpg (the bench map),
// cyd-case.jpg/.mp4 and ships-strip.jpg (home-centred), the docs/cyd-design
// mockups, droplet-status.jpg (copy deck §8.3).

export interface Slot {
  kind: "photo" | "clip";
  what: string;
  src: string | null;
  poster?: string;
  w: number;
  h: number;
  alt: string;
}

export const SLOTS = {
  heroPair: { kind: "photo", what: "Both radars side by side, front on, lit, on a demo location", src: null, w: 1600, h: 1000, alt: "tinyradar round and tinyradar touch side by side on a desk, showing the same planes" },
  ogPair: { kind: "photo", what: "Share card: both radars on a demo location, 1200 × 630", src: null, w: 1200, h: 630, alt: "tinyradar round and tinyradar touch side by side" },
  roundHero: { kind: "photo", what: "The round radar, finished, ring lit, on a demo location", src: null, w: 1200, h: 1200, alt: "tinyradar round with planes on its screen and its ring lit" },
  touchHero: { kind: "photo", what: "The touch radar in its finished case, Light theme, planes and a full ticket, demo location", src: null, w: 1600, h: 1000, alt: "tinyradar touch with planes on its map and a flight on its ticket" },
  touchSide: { kind: "photo", what: "The touch radar's left side with the USB-C cable in", src: null, w: 1200, h: 900, alt: "The left side of tinyradar touch with a USB-C cable plugged in" },
  cardClip: { kind: "clip", what: "5 s: tap the ticket, the flight card opens", src: null, w: 960, h: 640, alt: "A finger taps the ticket and the flight card opens" },
  shipsChart: { kind: "photo", what: "Screen capture of ship mode on a demo harbour location", src: null, w: 480, h: 320, alt: "The touch radar's sea chart with ships near a harbour" },
  bootClip: { kind: "clip", what: "4 s: plug in, the beam paints the wordmark, the screen turns yellow", src: null, w: 720, h: 720, alt: "tinyradar round starting up" },
  ringBeam: { kind: "clip", what: "5 s loop: the real ring lit in a dim room, Beam following the sweep", src: null, w: 1280, h: 720, alt: "The light ring running Beam in a dim room" },
  ringRadarFx: { kind: "clip", what: "2 short clips: Pings and Planes", src: null, w: 720, h: 720, alt: "The light ring running Pings and Planes" },
  ringAmbient: { kind: "clip", what: "Montage: the 5 ambient effects", src: null, w: 720, h: 720, alt: "The five ambient light ring effects" },
  updating: { kind: "photo", what: "The round screen mid-update: Updating, the ring filling up, Don't unplug", src: null, w: 800, h: 800, alt: "tinyradar round's screen during an update" },
  roundSettings: { kind: "photo", what: "Phone capture of the round radar's Settings with the Sleep row, Wi-Fi name and place replaced", src: null, w: 600, h: 900, alt: "The round radar's Settings page on a phone" },
  touchSettings: { kind: "photo", what: "Phone capture of a touch radar's Settings, Wi-Fi name and place replaced", src: null, w: 600, h: 900, alt: "The touch radar's Settings page on a phone" },
} satisfies Record<string, Slot>;

export type SlotId = keyof typeof SLOTS;

// ------------------------------------------------------------------ set it up: shared steps

/** Telling it where it is: the same web page on both radars (WEB first-run "Where is your radar?"). */
export const LOCATION_STEPS: string[] = [
  "On a phone or laptop on your home Wi-Fi, open `tinyradar.local`.",
  "It asks «Where is your radar?». Type your town or ZIP under «Find your town», then «Search». Or drag the map so the circle sits on your home.",
  "Pick «Miles» or «Kilometres», then tap «Use this spot».",
  "It draws a map of your area and sends it to the radar. About 30 seconds: keep the page open. «Skip, draw it later» is fine too.",
  "«All set.» Tap «Show me the planes».",
];

/** The touch radar shows a code for that page (FW status_cyd.cpp AddressScreen). */
export const LOCATION_TOUCH_EXTRA = "Or scan the code on the radar's screen.";

/** FW status_cyd.cpp l.256–257 and status_screens.cpp: both print the number under the name. */
export const LOCAL_NOTE =
  "**Can't open tinyradar.local?** Check your phone is on the same Wi-Fi. Some phones, mostly older Android ones, can't open `.local` addresses: type the number the radar shows under it instead. Bookmark whichever works.";

/** Madison, WI: a public example, nobody's home. */
export const PASTE_NOTE =
  "In Google Maps or Apple Maps, press and hold on your home, copy the numbers, and paste them into «Or paste coordinates». Like `43.0731, -89.4012`.";

export const MAP_CREDIT = "Map data © OpenStreetMap contributors © OpenMapTiles, tiles by OpenFreeMap.";

export const STILL_STUCK = "**Still stuck?** Text Kevin a photo of the screen.";

export interface Fix {
  q: string;
  a: string;
}

/** Every radar answers to tinyradar.local (FW config.h l.73 kPortalHostname = "tinyradar"). */
export const twoRadars = (how: string): Fix => ({
  q: "Two radars at home, and tinyradar.local opens the wrong one",
  a: `Every radar answers to \`tinyradar.local\`. Use each one's number address instead. ${how}`,
});

// ------------------------------------------------------------------ updates: shared

/** /tinyradar/update (copy deck §6.1). */
export const CHOOSER = {
  title: "Which one are you updating?",
  lead: "Each radar has its own update. The other one's won't work on yours.",
  // WEB fw.check() on Settings › Updates
  note: "Most of the time you don't need this page: your radar's own page offers updates when you open it.",
};

/** The same update code on both radars (FW src/services/ota.cpp kProbationUs; FW main.cpp l.74). */
export const UPDATE_SAFE: string[] = [
  "If the update is interrupted (page closed, Wi-Fi drop, power cut), the radar keeps its old version.",
  "If a new version can't get back on Wi-Fi within 5 minutes, the radar goes back to the old one. The page says «Went back to …» and won't offer that version again.",
];

/** WEB Settings › Updates › Install from a file (FW ota.cpp checkHeader). */
export const FILE_STEPS: string[] = [
  "Download the update file above onto your phone or laptop.",
  "Open `tinyradar.local`, then Settings › «Updates» › «Install from a file…».",
  "Pick the file. It asks «Install …?». Tap «Install».",
];

/**
 * Until this version is on the site, round radars on Kevin's in-between builds
 * (1.1.0-NN-g…) are offered 1.1.0, a step back (WEB l.1185–1188 newer(): any
 * version that isn't X.Y.Z counts as older). The warning shows while the
 * manifest is older than this, then goes by itself.
 */
export const STEP_BACK_FIXED_IN = "1.2.0";

/** true if version a is older than b, both "X.Y.Z". */
export function olderThan(a: string, b: string) {
  const pa = a.split(".").map(Number),
    pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) < (pb[i] || 0);
  return false;
}

// ------------------------------------------------------------------ old URLs

/**
 * Every page published before the touch radar (Nov 28) meant the round radar,
 * and so does every gift card printed so far. The old guide pages replace
 * themselves with the round ones and keep the #hash (copy deck §2.3).
 * /tinyradar/update stays put as the chooser: a touch owner must never land on
 * the round file. page-meta.ts gives the old paths the new pages' tags.
 */
export const OLD_PATHS: Record<string, string> = {
  "/tinyradar/guide": "/tinyradar/round",
  "/tinyradar/use": "/tinyradar/round/use",
  "/tinyradar/help": "/tinyradar/round/help",
};

/** Old /tinyradar/guide#anchors from before the guide was split, and where they live now. */
export const MOVED_ANCHORS: Record<string, string> = {
  page: "/tinyradar/round/use#page",
  button: "/tinyradar/round/use#button",
  looks: "/tinyradar/round/use#looks",
  help: "/tinyradar/round/help",
  reset: "/tinyradar/round/help#reset",
  update: "/tinyradar/update",
};
