// tinyradar touch: /tinyradar/touch (set it up), /touch/use, /touch/help and
// /touch/update. The touch radar: a 3.5" touch screen (480 × 320) with a map
// window and a ticket for one flight, no button and no light ring, on an ESP32
// (docs/boards/cyd35.md). The same app also runs on a 2.8" board on Kevin's
// bench (docs/boards/cyd28.md); no owner has one, so no page mentions a size
// except the update file's line.
//
// Checked against the radar repo (private, kpow/ESP32-Plane-Radar) main @
// 1753cd1, Dec 11, 2026: include/config.h, src/ui/screens/ (window_screen,
// flight_card, controls_screen, status_cyd, watch_popover, chart_screen,
// ship_card), src/ui/settings.cpp, src/ui/theme.cpp, src/main.cpp,
// src/services/wifi_setup.cpp, web/index.html and enclosure/cyd35/ASSEMBLY.md.
// Words from docs/comps/tinyradar-section/copy.md §5 and §6.3. Screen words in
// «» are exactly what the screen draws (copy deck §7.3). Source codes as in
// ./tinyradar.ts.
//
// Two things on its web page are the round radar's and don't reach this one
// yet (copy deck Question 3): Radar screen › Look and the Sleep card. The
// callouts that say so (THEMES_PAGE_NOTE, SLEEP_PAGE_NOTE, HELP_SCREEN's last
// rows) come off when the radar's page is fixed.

import type { Fix, TocItem } from "./tinyradar";

// ------------------------------------------------------------------ /tinyradar/touch: set it up (copy deck §5.1)

export const SETUP = {
  title: "Set up tinyradar touch",
  lead: "Follow these four steps, then [make it yours](/tinyradar/touch/use) or [fix something](/tinyradar/touch/help).",
  heroCaption: "The first time, it shows two codes.",
};

export const SETUP_TOC: (TocItem & { sub: string })[] = [
  { id: "plugin", name: "Plug it in", sub: "a cable and a charger" },
  { id: "wifi", name: "Wi-Fi from your phone", sub: "scan two codes" },
  { id: "location", name: "Tell it where it is", sub: "on tinyradar.local" },
  { id: "done", name: "You're done", sub: "planes fill the map" },
];

export const PLUGIN_LEAD = "You need the radar, a USB-C cable, a USB charger and your phone.";

export const PLUGIN_CARDS: { title: string; body: string }[] = [
  { title: "Cable in the side.", body: "USB-C goes into the left side, the other end into any USB charger." }, // ENC-35 steps 3–4
  { title: "It wakes up.", body: "A beam paints «tinyradar» across the screen." }, // FW config.h kBootIntroEnabled
  { title: "Two codes mean setup.", body: "The first time, it shows two square codes: «Join Wi-Fi» and «Open setup»." }, // FW status_cyd.cpp l.136–137
];

/** ENC-35: "this case has none" (no button). */
export const PLUGIN_NOTE =
  "**There's no power switch and no button.** Leave it plugged in. It remembers your Wi-Fi, location, map and settings when it's unplugged.";

export const WIFI_LEAD = "Your phone joins the radar's own Wi-Fi network for a minute to tell it your home Wi-Fi.";

/** FW status_cyd.cpp l.128 WIFI:T:nopass, l.137, l.162, l.203, AddressScreen; FW wifi_setup.cpp l.147, l.151. */
export const WIFI_STEPS: { t: string; alt?: string }[] = [
  { t: "**Scan code 1, Join Wi-Fi,** with your phone's camera. It joins «TinyRadar-Setup». It has no password.", alt: "Or use Settings › Wi-Fi on your phone." },
  { t: "**Scan code 2, Open setup.** The setup page opens.", alt: "Or go to `192.168.4.1`." },
  { t: "**Pick your home Wi-Fi,** type its password, tap «Connect my radar». It says «Saved!»" },
  { t: "**Put your phone back on your home Wi-Fi.** The radar says «Connecting to» your network, with three ticks: «Wi-Fi» «Location» «Planes»." },
  { t: "**About a minute later,** the screen shows «Set your location», `tinyradar.local` and a code to scan. Then go to step 3." },
];

export const WIFI_KEY: { screen: "setup" | "connecting" | "address" | "failed"; say: string[]; v: string; bad?: boolean }[] = [
  { screen: "setup", say: ["Join Wi-Fi", "Open setup"], v: "Waiting for you to join **TinyRadar-Setup**." },
  { screen: "connecting", say: ["Connecting to …"], v: "Joining your Wi-Fi." }, // l.216
  { screen: "address", say: ["Set your location"], v: "Online. Next: open `tinyradar.local`, or scan the code." },
  { screen: "failed", say: ["Couldn't connect"], v: "Usually the password. Unplug, plug back in, then join **TinyRadar-Setup** again.", bad: true }, // l.353–354
];

/** FW config.h "2.4 GHz only". Its setup network runs at full power (l.108 kWifiLowTxPower = false), so no "hold it near". */
export const WIFI_NOTE = "It needs a **2.4 GHz** home Wi-Fi: 5 GHz-only networks won't show up.";

export const LOCATION_LEAD = "The radar needs to know where it is. You tell it on its own web page, from any phone or laptop on your Wi-Fi.";

export const DONE_LEAD = "Give it a few seconds. Planes fill the map, and the ticket shows the nearest one.";

export const DONE_CARDS: { href: string; t: string; d: string }[] = [
  { href: "/tinyradar/touch/use#ticket", t: "Read the ticket", d: "Who, from where, to where, how high." },
  { href: "/tinyradar/touch/use#themes", t: "Pick a theme", d: "Light, Dusk or Night." },
  { href: "/tinyradar/touch/use#ships", t: "Watch ships", d: "Tap the plane count." },
];

// ------------------------------------------------------------------ /tinyradar/touch/use: make it yours (copy deck §5.2)

export const USE = {
  title: "Make it yours.",
  lead: "You change most things on the screen, and the map and the rest on its web page. Not set up yet? [Start here](/tinyradar/touch).",
};

export const USE_TOC: TocItem[] = [
  { id: "map", name: "The map" },
  { id: "ticket", name: "The ticket" },
  { id: "card", name: "The flight card" },
  { id: "settings", name: "Settings" },
  { id: "themes", name: "Themes" },
  { id: "sleep", name: "Screen sleep" },
  { id: "ships", name: "Ships" },
  { id: "page", name: "Its web page" },
];

/** FW window_screen.cpp drawHouse. */
export const MAP_LEAD = "Your home is the house in the middle.";

/** Numbered marks on the drawn map. `at` = what the mark points at on the drawing. */
export const MAP_MARKS: { n: number; at: "pill" | "plane" | "sel" | "ring" | "zoom" | "gear"; k: string; v: string }[] = [
  // FW window_screen.cpp l.435–453, kPillTap
  { n: 1, at: "pill", k: "The count", v: "How many planes are shown. It also says «Looking…», «No planes», «Not set up» or «Offline». Tap it to switch to ships." },
  // FW theme.cpp altitude_colors
  { n: 2, at: "plane", k: "A plane", v: "Points the way it flies. Its colour shows its height. In Night they're all one colour." },
  // FW window_screen.cpp onTap, drawBubble
  { n: 3, at: "sel", k: "The picked plane", v: "Tap a plane: it gets a yellow ring and its call sign, and goes on the ticket. Tap it again to let go." },
  // Settings › Map details › Range rings
  { n: 4, at: "ring", k: "The ring label", v: "The dashed ring's distance, like «16 mi»." },
  { n: 5, at: "zoom", k: "+ and −", v: "Closer or farther." }, // kZoomRect
  { n: 6, at: "gear", k: "The gear", v: "Settings." }, // kGearRect
];

/** FW window_screen.cpp isStale -> t.stale. */
export const GREY_NOTE = "**Grey planes?** It lost the plane feed for a moment. They turn back to colour when it's back.";

export const TICKET = {
  lead: "The strip along the bottom is a boarding pass for one plane: the nearest, or the one you tapped.",
  parts: [
    "**Left:** the airline and flight, like «Southwest 2614», or the call sign when the airline isn't known.", // FW flight_names.cpp flightTitle
    "**Under it:** where it's from and where it's going when the route is known, else the plane type, like «Gulfstream G650».", // FW window_screen.cpp ticketText, drawRoute
    "**Right:** its height in feet, or «Ground» when it's landed, with an arrow when it's climbing or coming down, and how far away and which way, like «5.2 mi NE».", // l.470–485, trend
  ],
  emptyLead: "When there's nothing to show, the ticket says why:",
};

/** FW window_screen.cpp l.494–525. */
export const TICKET_KEY: { ticket: "quiet" | "looking" | "setloc" | "feed" | "wifi"; say: string; v: string; bad?: boolean }[] = [
  { ticket: "quiet", say: "Quiet skies", v: "No planes in range right now. Tap − to look farther." },
  { ticket: "looking", say: "Looking for planes", v: "It started a moment ago, or you changed the range." },
  { ticket: "setloc", say: "Set your location", v: "Open `tinyradar.local`." },
  { ticket: "feed", say: "Can't reach plane data", v: "The plane feed is down. Your Wi-Fi is fine, and it keeps trying.", bad: true },
  { ticket: "wifi", say: "Wi-Fi lost", v: "Your router is off or out of reach.", bad: true },
];

/** FW flight_card.cpp (header, routeBlock, l.234–236, l.309–314, kNext, kIdleCloseMs = 30000). */
export const CARD = {
  lead: "Tap the ticket for the whole story.",
  parts: [
    "**Top:** the flight, the plane type, and a «Military» tag when it is one.",
    "**The route:** airport codes and cities, and a plane on a line showing how far along it is, like «320 mi to go».",
    "**No route?** It says «No flight plan shared». Military and private flights often fly without one.",
    "**Six tiles:** «Altitude», «Climb» (or «Descent») in ft/min, «Speed», «Distance», «Heading» and «Squawk».",
    "«Next plane» steps out from the nearest. **X** closes it. It also closes by itself if you leave it.",
  ],
  squawk: "The four-digit code air traffic control gives the plane. 7700 means an emergency.",
};

/** FW controls_screen.cpp drawMain, header comment ("Changes show at once, Done saves"). */
export const SETTINGS = {
  lead: "Tap the gear. Changes show at once, and «Done» saves them.",
  rows: [
    { k: "Phone", v: "At the top. Shows its web address and a code to scan." }, // phoneButton, FW config.h l.149
    { k: "Range", v: "Closer or farther. The dashed ring shows the distance. It starts at 47 mi (75 km)." }, // FW radar_range.cpp l.23
    { k: "☀ Low · Mid · High", v: "Screen brightness. It starts on High." }, // FW theme.cpp getUChar("bright", 2)
    { k: "mi · km", v: "Distances, picked when you set the location." },
    { k: "☾ Light · Dusk · Night", v: "The theme." },
    { k: "Map · Planes · Sleep", v: "Three more pages, below." },
  ],
  more: [
    // FW controls_screen.cpp l.243–248, settings.cpp l.89–91, radar_range.cpp l.30
    "**Map:** city names, airport runways, planes on the ground and range rings. All are on except planes on the ground.",
    // FW controls_screen.cpp kChips, settings.cpp kAllKinds
    "**Planes:** tap to show or hide each kind: airliners, cargo, light planes, helicopters, military, and gliders and others. All start on.",
    "**Sleep:** [screen sleep](#sleep).",
    "The back arrow returns to the main page. When it's watching ships, «Planes» becomes «Watch» and distances are in «nm».", // l.170, l.208
  ],
};

/** FW theme.cpp kLight, kDusk, kNight (altitude_colors false); BL 11-28. */
export const THEMES = {
  lead: "Pick a theme on the screen to change the whole screen, map included.",
  rows: [
    { id: "light" as const, k: "Light", v: "A daylight map, planes coloured by height." },
    { id: "dusk" as const, k: "Dusk", v: "Dark blue, planes still coloured by height." },
    { id: "night" as const, k: "Night", v: "Almost black, everything soft amber. Good for a bedroom." },
  ],
};

/** Until the radar's page is fixed (copy deck Question 3): WEB l.1340. */
export const THEMES_PAGE_NOTE = "**Use the screen, not the web page.** The web page's «Radar screen › Look» list is for the round radar and doesn't change this one.";

/** FW settings.cpp l.93–95, controls_screen.cpp (step ±30, l.329), main.cpp (g_wake_until, updateSleep), WEB l.1574. */
export const SLEEP = {
  lead: "It can turn its screen off at night. Tap the gear, then «Sleep».",
  steps: [
    "Turn on «Sleep at night». It's off until you do.",
    "Set «Off at» and «On at» with − and +, in half-hour steps. Out of the box: 11:00 PM and 7:00 AM.",
    "**Tap the dark screen** to wake it for a minute.",
  ],
  notes: [
    "It needs the time from your phone: if the page says «Clock not set yet», open `tinyradar.local` once.",
    "It only sleeps on the map. A card or Settings left open keeps the screen on.",
  ],
};

/** Until the radar's page is fixed (copy deck Question 3): WEB l.1346–1359 vs FW main.cpp l.853. */
export const SLEEP_PAGE_NOTE = "The web page's «Sleep» card is for the round radar. Set this one on the screen.";

/** FW watch_popover.cpp, controls_screen.cpp l.170, radar_range.cpp l.24, ship_card.cpp, chart_screen.cpp, config.h l.57; WEB l.640–644; BL 11-29-ships. */
export const SHIPS = {
  lead: "Near the coast or a big river, it can watch boats instead of planes.",
  steps: [
    "Tap the **plane count** at the top left, or the gear, then «Watch».",
    "Pick «Ships». The radar restarts, then shows a sea chart.",
    "Back to planes: the same way, pick «Planes».",
  ],
  differs: [
    "**Ranges are in nautical miles.**",
    "**The strip** names the nearest ship, its type, speed and distance. **Tap it** for its card.",
    "**The ship card:** speed in knots, course, when it's due, distance, whether it's under way or moored, and where it's bound. «Next ship» steps out.",
    "«Calm water» means no ships in range. It says how far the nearest is, and offers «Planes».",
    "New ships show up more slowly than planes.",
  ],
  notes: [
    "**Map drawn before December?** The web page asks you to «Redraw map» so the chart gets its coastline.",
    "The web page shows planes only. When the radar watches ships it says «Your radar is watching ships».",
  ],
};

/** Same page as the round radar's (WEB SECS, l.1302 hides Light ring without one). */
export const PAGE = {
  lead: "`tinyradar.local` is the radar's own page. It runs on the radar, so it opens on the same Wi-Fi only.",
  open: "Open `tinyradar.local`. Or on the radar: tap the gear, then «Phone», and scan the code.",
  tabs: [
    { k: "Radar", v: "The planes, live. Tap one for its route and photo." },
    { k: "List", v: "Every plane nearby. Sort by distance, height or flight." },
    { k: "Settings", v: "Everything else, below." },
    { k: "Key", v: "What the colours mean." },
  ],
  settings: [
    "**Location**, **Updates**, **Wi-Fi** and **About and help** work as they do on the round radar.",
    "**Radar screen:** range and units work here. Look doesn't: [pick a theme on the screen](#themes).",
    "**Light ring:** not shown. This radar has none.",
    "**Sleep:** set it on the screen. [Screen sleep](#sleep)",
  ],
};

// ------------------------------------------------------------------ /tinyradar/touch/help: fix it (copy deck §5.3)

export const HELP = {
  title: "Something's off?",
  lead: "Most problems fix themselves, and update trouble is on [the updates page](/tinyradar/touch/update#safe).",
};

export const HELP_TOC: TocItem[] = [
  { id: "setting-up", name: "Setting up" },
  { id: "screen", name: "On the screen" },
  { id: "ships", name: "Ships" },
  { id: "moved", name: "Moved or new router" },
  { id: "reset", name: "Start over" },
  { id: "itself", name: "Things that fix themselves" },
];

export const HELP_SETUP: Fix[] = [
  { q: "TinyRadar-Setup isn't on my phone", a: "It's only there while the screen shows the two codes. Unplug, plug back in, and scan code 1. [Wi-Fi setup](/tinyradar/touch#wifi)" }, // status_cyd.cpp PortalScreen
  { q: "My home Wi-Fi isn't on the setup page", a: "It needs 2.4 GHz: pick the one without 5G in its name. «Look for networks again» refreshes the list." }, // wifi_setup.cpp l.147
  { q: "tinyradar.local won't open", a: "Same Wi-Fi as the radar? Tap the gear, then «Phone»: scan the code or type the number it shows. [More](/tinyradar/touch#location)" }, // controls_screen.cpp phoneButton; status_cyd.cpp l.256–257
];

export const TWO_RADARS_HOW = "Tap the gear, then «Phone», to see it.";

export const HELP_SCREEN: Fix[] = [
  { q: "No planes", a: "«Set your location» on the ticket means it doesn't know where it is yet: [tell it](/tinyradar/touch#location). «Quiet skies» means none are near right now: tap − to look farther." }, // window_screen.cpp l.509, l.517
  { q: "The screen went dark", a: "Screen sleep, probably. Tap it: it wakes for a minute. Turn sleep off or change its hours: the gear, then «Sleep». [Screen sleep](/tinyradar/touch/use#sleep)" }, // main.cpp onTouchTap
  { q: "It goes dark at the wrong time", a: "It takes the time from your phone. Open `tinyradar.local` once from a phone in your own time zone." }, // WEB l.1574, web_server.cpp handleTzPost
  { q: "Taps land in the wrong place, or it acts like it's always being pressed", a: "Unplug it and plug it back in. If it keeps happening, the case may be pressing on the screen: text Kevin." }, // BRD-35 "Phantom press in the case"
  { q: "Planes are grey", a: "It lost the plane feed. Nothing to do: they turn back to colour when it's back." }, // window_screen.cpp isStale
  { q: "No route on the ticket", a: "It's still looking it up, or the flight didn't share one. Military and private flights often don't." }, // flight_card.cpp l.234–236
  { q: "Changing the look on the web page does nothing", a: "Pick the theme on the radar: the gear, then Light, Dusk or Night. [Themes](/tinyradar/touch/use#themes)" }, // Question 3
];

export const HELP_SHIPS: Fix[] = [
  { q: "It shows ships, I want planes", a: "Tap the ship count, then «Planes». It restarts." },
  { q: "Calm water, no ships", a: "None in range. Tap + for a wider circle, or go back to planes. Inland there may be none at all." },
  { q: "The chart has no coastline", a: "Open `tinyradar.local` and tap «Redraw map»." }, // WEB l.644
  { q: "The web page shows no ships", a: "It only shows planes. The radar's screen shows the ships." }, // WEB l.640
];

export const MOVED_LEAD = "«Change Wi-Fi…» puts the radar back into setup for a new network.";

export const MOVED_STEPS: string[] = [
  "Open `tinyradar.local`, then Settings › «Wi-Fi» › «Change Wi-Fi…».",
  "The radar restarts into setup and shows the two codes.", // WEB l.1402; status_cyd.cpp l.359 "Wi-Fi reset"
  "Scan code 1 and pick the new network, as in [Wi-Fi setup](/tinyradar/touch#wifi).",
];

export const MOVED_NOTE = "It keeps its location, units and map. Moved house too? Change the location after: Settings › Location.";

export const RESET_STEPS: string[] = [
  "Settings › «About and help» › «Advanced».",
  "Try «Restart radar» first. It's back in about 30 seconds and loses nothing.",
  "Still wrong? «Factory reset…» asks «Erase everything?»: Wi-Fi, location and map, theme, range and units.",
  "Tap «Erase and restart». The screen says «Factory reset», then starts like new, at [Wi-Fi setup](/tinyradar/touch#wifi).", // status_cyd.cpp l.364
];

export const HELP_ITSELF: Fix[] = [
  { q: "The power went out", a: "Nothing to do. It keeps trying your Wi-Fi until the router is back, and picks up a slow one within about 4 minutes." }, // config.h l.98
  { q: "An update didn't work", a: "The radar stays on, or goes back to, the version it had. Nothing is broken. [Updates](/tinyradar/touch/update#safe)" }, // ota.cpp
  { q: "It restarted by itself", a: "If something hangs, or the planes stop for a long time, it restarts. Nothing to do." }, // health.cpp
];

// ------------------------------------------------------------------ /tinyradar/touch/update (copy deck §6.3)
// Two states, from the manifest: a touch file is published (builds.cyd35), or
// not yet. The round file is never offered here.

export const UPDATE = {
  title: "Keep it up to date.",
  lead: "Updates install from the radar's own web page and keep your settings.",
  forThis: "For **tinyradar touch** with the 3.5-inch screen only.",
  noneTitle: "Your radar is up to date.",
  noneLead: "There's nothing to download for tinyradar touch yet. When there is, its own web page offers it, and it shows up here.",
  // WEB l.1199, l.1400: a missing board key reads as a network failure
  noneNote: "**Its page says Can't reach the update site?** That's expected for now. Your radar and its internet are fine.",
  which: "Which version do I have? Settings › «Updates» › «This radar».", // WEB l.1387
};

/** WEB l.1179–1258; FW status_cyd.cpp l.374, l.387; ota.cpp kProbationUs. */
export const INSTALL_STEPS: string[] = [
  "On a phone or laptop on the radar's Wi-Fi, open `tinyradar.local`.",
  "A dot on «Settings» means this version is ready. Tap «Settings» › «Updates».",
  "Tap «Install update» {version}. Keep the page open and the radar plugged in. About 2 minutes.",
  "The page goes through four steps. The radar's screen says «Updating» and «Please don't unplug the radar.»",
  "It restarts once, shows «Update installed», and checks the new version works, up to 5 minutes.",
];

/** FW status_cyd.cpp l.389–390. */
export const UPDATE_FAILED = "On the screen, a failed one says «Update failed» and «The radar keeps its current version.»";

export const UPDATE_FIXES: Fix[] = [
  { q: "An update didn't install", a: "The radar is still on its old version, and nothing is broken. Try again later. No dot on Settings? It's up to date." },
  { q: "It says Can't reach the update site", a: "The phone or laptop you're using needs internet to check. The radar is fine." },
];

/** FW ota.cpp checkHeader checks the chip, not the board (outcome on the wrong screen unverified). */
export const FILE_NOTE =
  "Only use the file from this page. A file for another radar can install and leave the screen garbled.";
