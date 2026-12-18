// tinyradar round: /tinyradar/round (set it up), /round/use, /round/help and
// /round/update. The round radar: a 1.28" round screen, one range button and a
// ring of 8 lights, on an ESP32-S3 Super Mini (docs/boards/round.md).
//
// Checked against the radar repo (private, kpow/ESP32-Plane-Radar) main @
// 1753cd1, Dec 11, 2026: include/config.h, src/ui/status_screens.cpp (the round
// screen's words), src/ui/led_ring.cpp (the ring: components/tinyradar/kit/ring.ts
// is its port), include/services/sleep_schedule.h, src/services/clock.h,
// web/index.html (its web page) and enclosure/round-v2/ASSEMBLY.md.
// Words from docs/comps/tinyradar-section/copy.md §4 and §6.2. Source codes as
// in ./tinyradar.ts.
//
// Rich strings: **bold**, `code`, [text](href), «screen word».

import type { Fix, Img, TocItem } from "./tinyradar";

// ------------------------------------------------------------------ captures
// From a real radar's web page (GET only; Wi-Fi name, place and version
// replaced) and a still from the walkaround. Committed in client/public/images/tinyradar/.

const G = "/images/tinyradar/";

export const CAPTURES = {
  back: { src: G + "back-usb-c.jpg", w: 600, h: 600, alt: "The back of tinyradar round in a hand, a white USB-C cable plugged in at the bottom and a coloured light glowing through the case" },
  deck: { src: G + "deck.jpg", w: 800, h: 600, alt: "The deck of tinyradar round: the round range button on the left, the keyboard on the right" },
  settings: { src: G + "ui-settings.jpg", w: 600, h: 830, alt: "The radar's Settings page on a phone: Location, Radar screen, Light ring, This page, Updates, Wi-Fi, About and help. Purple dots mark the ones that change the radar." },
  tabs: { src: G + "ui-tabs.jpg", w: 560, h: 90, alt: "The radar page's four tabs: Radar, List, Settings, Key" },
  looks: { src: G + "ui-looks.jpg", w: 600, h: 662, alt: "Settings, Radar screen, Look: seven tiles, Classic picked" },
  ringTop: { src: G + "ui-ring-top.jpg", w: 600, h: 400, alt: "Light ring settings: on or off, and brightness at 65%" },
  ringEffect: { src: G + "ui-ring-effect.jpg", w: 600, h: 554, alt: "Light ring settings: Radar effects Beam, Pings, Planes; Ambient effects Solid, Breathe, Comet, Scroll, Sparkle; Speed" },
  ringColours: { src: G + "ui-ring-colours.jpg", w: 600, h: 776, alt: "Light ring settings: nine colour sets, and Your colours with plus and minus" },
  advanced: { src: G + "ui-advanced.jpg", w: 600, h: 350, alt: "Settings, About and help, Advanced: Install from a file, Restart radar, Factory reset" },
  updateReady: { src: G + "ui-update-ready.jpg", w: 600, h: 708, alt: "Settings, Updates on the radar's page: the version it has, a newer one ready, and Install update" },
} satisfies Record<string, Img>;

// ------------------------------------------------------------------ /tinyradar/round: set it up (copy deck §4.1)

export const SETUP = {
  title: "Set up tinyradar round",
  lead: "Follow these four steps, then [make it yours](/tinyradar/round/use) or [fix something](/tinyradar/round/help).",
  heroCaption: "The first time, its screen turns yellow.",
};

export const SETUP_TOC: (TocItem & { sub: string })[] = [
  { id: "plugin", name: "Plug it in", sub: "a cable and a charger" },
  { id: "wifi", name: "Wi-Fi from your phone", sub: "join TinyRadar-Setup" },
  { id: "location", name: "Tell it where it is", sub: "on tinyradar.local" },
  { id: "done", name: "You're done", sub: "planes fill the rings" },
];

export interface Card {
  title: string;
  body: string;
}

export const PLUGIN_LEAD = "You need the radar, a USB-C cable, a USB charger and your phone.";

export const PLUGIN_CARDS: Card[] = [
  { title: "Cable in the back.", body: "USB-C into the back, the other end into any USB charger. A light inside glows through the case." },
  // FW config.h kBootIntroEnabled
  { title: "It wakes up.", body: "A few seconds later a beam paints «tinyradar» across the screen." },
  // FW status_screens.cpp "Wi-Fi setup"
  { title: "Yellow means setup.", body: "The first time, the screen turns yellow and says «Wi-Fi setup»." },
];

export const PLUGIN_NOTE =
  "**There's no power switch.** Leave it plugged in. It remembers your Wi-Fi, location, map and settings when it's unplugged.";

export const WIFI_LEAD = "Your phone joins the radar's own Wi-Fi network for a minute to tell it your home Wi-Fi.";

/** FW wifi_setup.cpp (hotspot, portal words l.147, l.151), status_screens.cpp. */
export const WIFI_STEPS: { t: string; alt?: string }[] = [
  { t: "**On your phone, join TinyRadar-Setup** in Settings › Wi-Fi. It has no password. The yellow screen shows the name too." },
  { t: "**The setup page opens by itself.**", alt: "Or go to `192.168.4.1`." },
  { t: "**Pick your home Wi-Fi,** type its password, tap «Connect my radar». It says «Saved!»" },
  { t: "**Put your phone back on your home Wi-Fi.** The radar says «Connecting to» your network." },
  { t: "**About a minute later,** the screen shows «Set your location» and `tinyradar.local`. Then go to step 3." },
];

export const WIFI_KEY: { screen: "setup" | "connecting" | "address" | "failed"; say: string; v: string; bad?: boolean }[] = [
  { screen: "setup", say: "Wi-Fi setup", v: "Waiting for you to join **TinyRadar-Setup**." },
  { screen: "connecting", say: "Connecting to …", v: "Joining your Wi-Fi. Give it a minute." },
  { screen: "address", say: "Set your location", v: "Online. Next: open `tinyradar.local`." },
  { screen: "failed", say: "Could not connect", v: "Usually the password. Unplug, plug back in, then join **TinyRadar-Setup** again.", bad: true },
];

/** Round only: FW config.h l.110 kWifiLowTxPower = true. 2.4 GHz: FW config.h. */
export const WIFI_NOTE =
  "**Hold your phone near the radar.** Its setup network is weak on purpose, so it only reaches the room it's in. It needs a **2.4 GHz** home Wi-Fi: 5 GHz-only networks won't show up.";

export const LOCATION_LEAD = "The radar needs to know where it is. You tell it on its own web page, from any phone or laptop on your Wi-Fi.";

export const DONE_LEAD = "Give it a few seconds. The rings fill with the planes around you.";

export const DONE_CARDS: { href: string; t: string; d: string }[] = [
  { href: "/tinyradar/round/use#reading", t: "Read the screen", d: "What the shapes, colours and rings mean." },
  { href: "/tinyradar/round/use#ring", t: "Light up the ring", d: "Eight lights round the screen. Try them here." },
  { href: "/tinyradar/round/use#looks", t: "Pick a look", d: "Seven of them, two with your map." },
];

// ------------------------------------------------------------------ /tinyradar/round/use: make it yours (copy deck §4.2)

export const USE = {
  title: "Make it yours.",
  lead: "What the screen is telling you, how far it looks, its seven looks, the light ring, sleep and its web page. Not set up yet? [Start here](/tinyradar/round).",
};

export const USE_TOC: TocItem[] = [
  { id: "reading", name: "Reading the screen" },
  { id: "button", name: "The range button" },
  { id: "looks", name: "Looks" },
  { id: "ring", name: "Light ring" },
  { id: "sleep", name: "Sleep" },
  { id: "page", name: "Its web page" },
];

/** Numbered marks on the drawn screen in "reading the screen". x, y in % of the screen. */
export const READING_MARKS: { n: number; x: number; y: number; k: string; v: string }[] = [
  { n: 1, x: 58, y: 20, k: "A plane", v: "Points the way it flies. Its call sign, type and height sit beside it." },
  { n: 2, x: 13, y: 70, k: "Its colour", v: "Its height, in the map looks. The key is below." },
  { n: 3, x: 88, y: 40, k: "The third ring", v: "Its distance is written on it, 3 to 47 miles or 5 to 75 km." }, // FW radar_range.h kRangePresets
  { n: 4, x: 9, y: 24, k: "The rim", v: "Planes past the edge wait there as dots, in the direction they are." },
  { n: 5, x: 29, y: 17, k: "Runways", v: "Lines for big airports near you, with their codes. You can turn them off." },
];

/** FW config.h l.141, l.149; BRD-R "Asleep … any press only wakes the radar". */
export const BUTTON_ROWS: { k: string; v: string }[] = [
  { k: "Press", v: "The next range. Six of them, 3 to 47 miles (5 to 75 km) on the third ring, then back to the closest. The web page follows along." },
  { k: "Hold 1 second", v: "Shows the radar's web address on the screen for 15 seconds. Press again to close it." },
  { k: "While it sleeps", v: "Any press only wakes it." },
];

export const BUTTON_LEAD = "The button on the deck decides how far the radar looks.";
export const BUTTON_NOTE = "The range sticks: it's saved on the radar. The same six steps are in the radar's Settings too.";

/** The three range frames: zoom > 1 = closer in. */
export const RANGE_FRAMES: { label: string; zoom: number; ring: string }[] = [
  { label: "close", zoom: 1.9, ring: "3 mi" },
  { label: "middle", zoom: 1, ring: "9 mi" },
  { label: "far", zoom: 0.42, ring: "31 mi" },
];

/** The seven looks (WEB LOOKS, FW src/ui/radar_display.cpp themes). */
export const LOOKS: { name: string; bg: string; ring: string; plane: string; water?: string; note: string }[] = [
  { name: "Day", bg: "#E8E4D6", ring: "#5A8C6E", plane: "#0000A0", water: "#96BADC", note: "uses your map" },
  { name: "Dusk", bg: "#0A1014", ring: "#185A30", plane: "#ffffff", water: "#122C4A", note: "uses your map" },
  { name: "Classic", bg: "#040A1C", ring: "#106420", plane: "#FF2020", note: "classic radar" },
  { name: "Green", bg: "#000000", ring: "#0E5A2C", plane: "#1DFF86", note: "classic radar" },
  { name: "Amber", bg: "#0C0701", ring: "#6E4212", plane: "#FFB23C", note: "classic radar" },
  { name: "Night", bg: "#000000", ring: "#1A3E24", plane: "#49C46B", note: "classic radar" },
  { name: "Glow", bg: "#021C0D", ring: "#1C6E42", plane: "#2EFFA2", note: "classic radar" },
];

export const LOOKS_LEAD = "Seven of them. Day and Dusk put your map under the planes. The other five are classic radar screens.";
export const LOOKS_NOTE = "**Day** and **Dusk** need your map. No map yet? They say «Needs your map»: draw it under Settings › Location.";

export const RING_LEAD = "Eight lights round the screen. They can follow the sweep, point at planes, or glow. Try it here: this is the radar's own effect code.";

/** FW include/ui/led_ring.h l.37–38 (Breathe, 35 %). */
export const RING_DEFAULTS_NOTE = "Out of the box it's Breathe, Radar colours, 35%.";

export const RING_COLOURS_NOTE =
  "Pick one of 9 sets, or up to 4 colours of your own. Beam uses the first colour; Pings and Planes colour each plane by its height.";

export const EMERGENCY_CODES: { code: string; what: string }[] = [
  { code: "7500", what: "hijack" },
  { code: "7600", what: "radio lost" },
  { code: "7700", what: "emergency" },
];

export const LINEUP_STEPS: string[] = [
  "Pick «Beam».",
  "Under «Line it up», tap «Turn the ring» and «Direction» until the light follows the sweep on the screen.",
];

/** #sleep: FW sleep_schedule.h kDefaults = { true, 23 * 60, 8 * 60, 10 }; WEB l.1349–1359; FW clock.h l.14; FW main.cpp l.78 kSleepAfterBootMs. */
export const SLEEP = {
  lead: "At night it goes dark: screen, ring and lights off, and it stops asking for planes.",
  steps: [
    "«Sleep at night» is on, from **11:00 PM** to **8:00 AM**. Change «Bedtime» and «Wake up» to suit you.",
    "**Not on US Eastern time?** Pick yours under «Time zone». Until you do, it sleeps on Eastern time.",
    "**Woken at night?** Press its button. It goes dark again after **10 minutes** with no presses. Pick 5, 10, 30 minutes or «Till morning».",
    "«Sleep now» and «Wake up now» are at the bottom of the page.",
  ],
  note: "**Plugged in at night?** It stays awake for the first minute, so you can see it works.",
};

/** Numbered marks on the Settings capture: y in % of the image height (WEB l.1294–1299 SECS). */
export const SETTINGS_MARKS: { n: number; y: number; k: string; v: string; dot?: boolean }[] = [
  { n: 1, y: 15, k: "Location", v: "Where it is, and its map.", dot: true },
  { n: 2, y: 26.7, k: "Radar screen", v: "Look, range, miles or km, runways.", dot: true },
  { n: 3, y: 38, k: "Light ring", v: "Effect, colours, brightness, alerts.", dot: true },
  { n: 4, y: 49.4, k: "This page", v: "How this page looks. This browser only." },
  { n: 5, y: 60.8, k: "Updates", v: "Its version. A dot means a new one is ready.", dot: true },
];

/** The Sleep row sits between Light ring and This page (WEB SECS); the capture predates it. */
export const SETTINGS_SLEEP = "**Sleep** (between Light ring and This page): its bedtime, wake-up time and time zone. [More](#sleep)";

export const SETTINGS_MORE =
  "Below those: **Wi-Fi** (its network, its number address, «Change Wi-Fi…») and **About and help** (the colour key, credits, restart and factory reset).";

export const TAB_ROWS: { k: string; v: string }[] = [
  { k: "Radar", v: "The planes, live. Tap one for its route and photo." },
  { k: "List", v: "Every plane nearby. Sort by distance, height or flight." },
  { k: "Settings", v: "Everything else, below." },
  { k: "Key", v: "What the colours mean." },
];

// ------------------------------------------------------------------ /tinyradar/round/help: fix it (copy deck §4.3)

export const HELP = {
  title: "Something's off?",
  lead: "Most problems fix themselves, and update trouble is on [the updates page](/tinyradar/round/update#safe).",
};

export const HELP_TOC: TocItem[] = [
  { id: "setting-up", name: "Setting up" },
  { id: "screen", name: "On the screen" },
  { id: "moved", name: "Moved or new router" },
  { id: "reset", name: "Start over" },
  { id: "itself", name: "Things that fix themselves" },
];

export const HELP_SETUP: Fix[] = [
  { q: "TinyRadar-Setup isn't on my phone", a: "It's only there while the screen is yellow. Unplug, plug back in, and hold your phone near the radar. [Wi-Fi setup](/tinyradar/round#wifi)" },
  { q: "My home Wi-Fi isn't on the setup page", a: "It needs 2.4 GHz: pick the one without 5G in its name. «Look for networks again» refreshes the list." },
  { q: "tinyradar.local won't open", a: "Same Wi-Fi as the radar? Hold the range button 1 second to see its number address, and type that. [More](/tinyradar/round#location)" },
];

/** Shown with the shared "two radars" row: hold the button to see the number (FW config.h l.149). */
export const TWO_RADARS_HOW = "Press and hold its button to see it.";

export const HELP_SCREEN: Fix[] = [
  { q: "No planes", a: "A «Set your location» card means it doesn't know where it is yet: [tell it](/tinyradar/round#location). Otherwise none are near right now: press the range button to look farther." },
  { q: "Day and Dusk show no map", a: "It isn't drawn yet, or it's for your old spot. Settings › Location › «Draw the map». Your phone needs internet for it. [Looks](/tinyradar/round/use#looks)" },
  // WEB l.1349
  { q: "The screen went dark", a: "It's probably asleep. Press its button. To change its hours or turn sleep off: Settings › Sleep. [Sleep](/tinyradar/round/use#sleep)" },
  // FW clock.h l.14 kDefaultTz = "EST5EDT…"
  { q: "It went dark at the wrong time", a: "Its time zone is US Eastern until you change it: Settings › Sleep › «Time zone»." },
];

/** #eye: one line (include/eye/eye_mode.h kIdleExitMs = 20000; BRD-R "secret eye mode"). */
export const HELP_EYE: Fix = {
  q: "It turned into a big eye",
  a: "That's a secret. Kevin can switch it on from a remote. It goes back to planes by itself soon after the remote stops.",
};

export const MOVED_LEAD = "«Change Wi-Fi…» puts the radar back into setup for a new network. No cable, no button inside.";

export const MOVED_STEPS: string[] = [
  "Open `tinyradar.local`, then Settings › «Wi-Fi» › «Change Wi-Fi…».",
  "The radar restarts into setup. Its screen turns yellow.",
  "On your phone, join **TinyRadar-Setup** and pick the new network, as in [Wi-Fi setup](/tinyradar/round#wifi).",
];

export const MOVED_NOTE = "It keeps its location, units and map. Moved house too? Change the location after: Settings › Location.";

/** WEB l.1409; FW status_screens.cpp "Factory reset". */
export const RESET_STEPS: string[] = [
  "Settings › «About and help» › «Advanced».",
  "Try «Restart radar» first. It's back in about 30 seconds and loses nothing.",
  "Still wrong? «Factory reset…» asks «Erase everything?»: Wi-Fi, location and map, look, range and units.",
  "Tap «Erase and restart». The screen says «Factory reset», then starts like new, at [Wi-Fi setup](/tinyradar/round#wifi).",
];

export const HELP_ITSELF: Fix[] = [
  { q: "The power went out", a: "Nothing to do. It keeps trying your Wi-Fi until the router is back, and picks up a slow one within about 4 minutes." }, // FW config.h l.98
  { q: "An update didn't work", a: "The radar stays on, or goes back to, the version it had. Nothing is broken. [Updates](/tinyradar/round/update#safe)" }, // FW ota.cpp l.26
  { q: "It restarted by itself", a: "If something hangs, or the planes stop for a long time, it restarts. Nothing to do." }, // FW health.cpp
];

// ------------------------------------------------------------------ /tinyradar/round/update (copy deck §6.2)

export const UPDATE = {
  title: "Keep it up to date.",
  lead: "The newest version for tinyradar round and how to put it on your radar. It installs from the radar's own web page in about 2 minutes and keeps your settings.",
  forThis: "For **tinyradar round** only.",
  // WEB l.1398 "keeps its settings"
  keeps: "An update keeps your sleep hours, ring, look, range, map and Wi-Fi.",
};

/** WEB l.1179–1258, l.1386–1401; FW status_screens.cpp "Updating", "Don't unplug". */
export const INSTALL_STEPS: string[] = [
  "On a phone or laptop on the radar's Wi-Fi, open `tinyradar.local`.",
  "A dot on «Settings» means this version is ready. Tap «Settings» › «Updates».",
  "Tap «Install update» {version}. Keep the page open and the radar plugged in. About 2 minutes.",
  "The page goes through four steps: downloading, sending it to your radar, restarting, checking it works. The round screen says «Updating» and «Don't unplug».",
  "It restarts once and checks the new version works, up to 5 minutes. Then «Updated to» {version}. Your location, map and settings are kept.",
];

export const UPDATE_FIXES: Fix[] = [
  { q: "An update didn't install", a: "The radar is still on its old version, and nothing is broken. Try again later. No dot on Settings? It's up to date." },
  { q: "It says Can't reach the update site", a: "The phone or laptop you're using needs internet to check. The radar is fine." },
];

/** Shown while the manifest is older than STEP_BACK_FIXED_IN (copy deck, Read first 1). */
export const STEP_BACK_FIX: Fix = {
  q: "It offers a version lower than the one it has",
  a: "Don't install it. Your radar is newer than the site. Text Kevin.",
};

export const FILE_NOTE =
  "For when the radar's page can't reach kpow.xyz. Only use the file from this page: anything else is refused, and nothing changes.";

/** For the maker, folded away. Env renamed `round` on Dec 11 (radar repo PR #33). */
export const MAKER_STEPS: string[] = [
  "Every board must be the ESP32-S3 Super Mini with an S3FH4R2 (4 MB flash, 2 MB PSRAM). Check with `esptool.py flash_id`: it must say **4MB**. Several boards may share your USB ports, so check which one you have.",
  "From the radar repo: `pio run -e round -t upload`. Or write the release's `tinyradar-s3-4mb-<tag>-full.bin` at `0x0`.",
  "If the port won't open: hold BOOT, tap RESET, release BOOT.",
  "Saved Wi-Fi and a stored map survive this. Check «Settings › Updates» shows the version, then do one test update over Wi-Fi.",
];
