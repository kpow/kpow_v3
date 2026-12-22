// Every page's title, description and share image, in one place.
//
// Link-preview crawlers (iMessage, Slack, Discord, X, Facebook) don't run
// JavaScript, so the server writes these tags into index.html for each URL
// (server/page-meta.ts). The client's <SEO> renders the same values after
// hydration so the tab title and tags stay right as you navigate. Both sides
// call metaForPath() and the section helpers below; pages don't hard-code copy.
//
// Pure TS on purpose: the server imports this file too.

export const SITE = {
  name: "kpow",
  origin: "https://kpow.xyz",
  locale: "en_US",
  themeColor: "#000000",
};

export interface ShareImage {
  /** Absolute, or a path on this site */
  src: string;
  w?: number;
  h?: number;
  alt?: string;
}

export interface PageMeta {
  /** Page title without the site name; `fullTitle()` adds it */
  title: string;
  /** Empty means no description tags at all */
  description: string;
  image: ShareImage;
  /** og:type */
  type?: string;
  /** Keep out of search results (admin, auth, 404) */
  noindex?: boolean;
  /** Canonical path when it differs from the requested one */
  path?: string;
}

/** A 1200×630 card from client/public/og/ (made by scripts/og-cards). */
const card = (name: string, alt: string): ShareImage => ({ src: `/og/${name}.jpg`, w: 1200, h: 630, alt });

/**
 * Glizzy (/glizzy/*) is live but unlisted until launch: no menu entry, noindex, left out
 * of the sitemap. Flip to true to link it into the site (SlideMenu reads this too).
 */
export const GLIZZY_LISTED = false;
const glizzyExtra: Partial<PageMeta> = GLIZZY_LISTED ? {} : { noindex: true };

export const CARDS = {
  home: card("home", "kpow: the viz family of LED builds on a desk"),
  about: card("about", "kpow: about Kevin"),
  builds: card("builds", "kpow build log: LED instruments, handheld consoles and robots"),
  // drawn: the family (scripts/og-cards/vizbot-svgs.tsx), from the site's BotArt drawings
  vizbot: card("vizbot", "vizBot, drawn: one robot face on four bodies, a 1.69 pendant, an M5Stack CoreS3, a StackChan robot head and the tiny vizMini"),
  vizspot: card("vizspot", "vizSpot: a 64×64 LED board showing what Spotify is playing"),
  // drawn: the fleet (scripts/og-cards/vizmac-svgs.tsx), from the site's FleetArt drawings
  vizmac: card("vizmac", "vizMac, drawn: a MacBook running vizMac, a keyboard lit key by key, the desk controller and vizMac mini"),
  labz: card("8x8", "8x8 labz: a handheld for drawing 8×8 pixel icons, with its LED matrix lit"),
  // drawn: both radars under one made-up sky (scripts/og-cards/tinyradar-svgs.tsx, from RadarArt)
  tinyradar: card("tinyradar", "tinyradar round and tinyradar touch, drawn side by side, showing the same planes: a round radar screen in a ring of lights, and a wide map with a ticket for Southwest 2614"),
  tinyradarRound: card("tinyradar-round", "tinyradar round, drawn: a cabinet with a round radar screen inside a ring of eight lights, a range button and a tiny keyboard"),
  tinyradarTouch: card("tinyradar-touch", "tinyradar touch, drawn: a wide cabinet with a map of planes and a ticket for Southwest 2614, Chicago to Denver"),
  // tinyfun 1.0: a build-log photo (scripts/og-cards can make a proper 1200x630 one).
  tinyfun: { src: "/buildlog/kfun/media/tinyfun-v2-three.jpg", w: 1600, h: 1200, alt: "Three tinyfun 1.0 handhelds: a little screen over L, OK and R buttons" },
  // Drawn, not photographed: there's no finished photo of tinyfun 2.0 yet.
  tinyfunBoth: card("tinyfun", "tinyfun 1.0 and tinyfun 2.0, drawn side by side: a lime one with L, OK and R buttons and a purple one with a cross and an OK button"),
  tinyfun2: card("tinyfun2", "tinyfun 2.0, drawn: a purple handheld with a lime top, a square screen, a cross and a round OK button"),
  // the hero frame: real pendant output from the Kaleido core (glizzy tools/hero_clip.sh)
  glizzy: card("glizzy", "Glizzy: a round screen showing an orange kaleidoscope on black"),
  led: card("led", "LED art: pixel grids running WLED"),
  shows: card("shows", "k-shows: concert clips"),
  phashboard: card("phashboard", "phashboard: Phish shows and PhantasyFish games"),
  itunez: card("itunez", "itunez: listening stats"),
  books: card("books", "book feed"),
  starred: card("starred", "star feed: starred articles"),
  videos: card("videos", "youtubez live"),
  pmonk: card("pmonk", "pmonk"),
  battle: card("battle", "battle: choose your champion"),
  donuts: card("donuts", "donut tour: a map of donut shops"),
};

const page = (title: string, description: string, image: ShareImage, extra: Partial<PageMeta> = {}): PageMeta => ({
  title,
  description,
  image,
  ...extra,
});

const HOME = page(
  "into the singularity",
  "kpow.xyz: the viz family of LED and desk-robot builds, a build log, concert clips, Phish stats, and what's playing and being read.",
  CARDS.home,
);

export const NOT_FOUND = page("page not found", "There's nothing at this address on kpow.xyz.", CARDS.home, { noindex: true });

/** Fixed pages, by exact path. */
export const STATIC_PAGES: Record<string, PageMeta> = {
  "/": HOME,
  "/about": page(
    "about Kevin",
    "Digital architect, leader and developer with 20+ years of designing solutions and running development teams. What I do and what I'm into.",
    CARDS.about,
    { type: "profile" },
  ),
  "/resume": page(
    "Kevin Power, résumé",
    "Forward-deployed engineer who runs teams of AI agents at Buddy. Read it here or download the PDF.",
    CARDS.about,
    { type: "profile" },
  ),
  "/privacy": page(
    "privacy",
    "Privacy policy for kpow-dash, Kevin's personal dashboard: what it reads from Google, where that data stays, and how to revoke access.",
    CARDS.about,
  ),
  "/builds": page(
    "build log",
    "Every thing kpow is building: LED instruments, handheld consoles, robots, and the devlog behind them.",
    CARDS.builds,
  ),
  "/builds/recently": page(
    "recently · build log",
    "The latest devlog entries across every kpow build, newest first.",
    CARDS.builds,
  ),
  "/vizbot": page(
    "vizBot: one robot face, four bodies",
    "vizBot gives small screens a face with moods. It runs on a pendant, an M5Stack CoreS3, a StackChan robot head that talks back, and the tiny vizMini.",
    CARDS.vizbot,
  ),
  "/vizbot/guide": page(
    "vizBot guide: turn him on, get him online, fix what's off",
    "Which vizBot you have, how to turn him on, get him on your Wi‑Fi, set his bedtime and update him, with notes for each board and fixes for what goes wrong.",
    CARDS.vizbot,
  ),
  "/vizbot/voice": page(
    "Talk to StackChan: vizBot's voice",
    "Tap StackChan's head and ask. Set up vizbrain on a Mac, what to say, his voice and speaker, what leaves your house, and what to do when he doesn't answer.",
    CARDS.vizbot,
  ),
  "/vizbot/touch": page(
    "vizBot touch screen",
    "How to drive vizBot from his touch screen: gestures, the quick dock, the scene, mood and light sheets, settings, and the CoreS3 and StackChan layout.",
    CARDS.vizbot,
  ),
  "/vizbot/web": page(
    "vizBot's web page",
    "Every card on vizBot's web page: expressions, personality, appearance, WLED sprites, device, bedtime, sounds, weather, Wi‑Fi, WLED display, StackChan head control and voice.",
    CARDS.vizbot,
  ),
  "/vizbot/releases": page(
    "vizBot updates",
    "vizBot firmware for the Waveshare 1.69, M5Stack CoreS3 and StackChan. Pick your bot, grab one file, update over Wi‑Fi. Settings stay put.",
    CARDS.vizbot,
  ),
  "/vizspot/guide": page(
    "vizSpot",
    "vizSpot: a 64×64 LED board that shows what you're playing on Spotify, reacts to the music, and sets up from your phone.",
    CARDS.vizspot,
  ),
  "/vizspot/controls": page(
    "vizSpot controls",
    "A section-by-section guide to the vizSpot control page: modes, effects, microphone, Spotify, power and WiFi settings.",
    CARDS.vizspot,
  ),
  "/vizmac": page(
    "vizMac: one Mac app, a fleet of desk remotes",
    "A Mac menu bar app that lights a keyboard key by key, plus two desk controllers and a repurposed handheld that run it: effects, Now Playing, a focus clock, WLED lights and the Mac's volume.",
    CARDS.vizmac,
  ),
  "/vizmac/guide": page(
    "vizMac user guide",
    "The vizMac menu bar app and web UI: effects and palettes, Wi-Fi access and pairing, the Mac card, WLED lights, updates for every remote, and fixes for common problems.",
    CARDS.vizmac,
  ),
  "/vizmac/controller": page(
    "vizMac remotes: desk controller and mini",
    "Every button on the vizMac desk controller and vizMac mini, the five modes (Keys, Now Playing, Clock, WLED, Mac), Wi-Fi setup from your phone, and updates.",
    CARDS.vizmac,
  ),
  "/8x8": page(
    "8x8 labz: an 8×8 sketchbook that glows",
    "A handheld for drawing 8×8 pixel icons. One web app holds the catalog, the handheld carries it in your pocket, and every icon lights up on a real 8×8 LED matrix as you draw it.",
    CARDS.labz,
  ),
  "/8x8/guide": page(
    "8x8 labz user guide",
    "Setting up the 8x8 labz handheld: WiFi and the catalog, browsing icons, the touch pixel editor, the LED screen saver and its 16 patterns, every setting, and updating over WiFi.",
    CARDS.labz,
  ),
  "/tinyradar": page(
    "tinyradar",
    "tinyradar shows the planes flying around your home, live, on a map of your town. Two kinds: a round radar with a light ring, and a touch radar that shows where each flight is going and can watch ships.",
    CARDS.tinyradar,
  ),
  "/tinyradar/round": page(
    "Set up tinyradar round",
    "Plug it in, join it to your Wi-Fi from your phone, then tell it where it is on tinyradar.local.",
    CARDS.tinyradarRound,
  ),
  "/tinyradar/round/use": page(
    "Make tinyradar round yours",
    "Reading the round screen, the range button, its seven looks, the light ring (try every effect here), sleep and its web page at tinyradar.local.",
    CARDS.tinyradarRound,
  ),
  "/tinyradar/round/help": page(
    "tinyradar round help",
    "Short fixes for tinyradar round: the setup network, tinyradar.local, no planes, no map, a dark screen, a new router, restart and factory reset.",
    CARDS.tinyradarRound,
  ),
  "/tinyradar/round/update": page(
    "Update tinyradar round",
    "The newest version for tinyradar round, and how to install it from the radar's own web page in about 2 minutes.",
    CARDS.tinyradarRound,
  ),
  "/tinyradar/touch": page(
    "Set up tinyradar touch",
    "Plug it in, scan the code on its screen, pick your Wi-Fi, then tell it where it is.",
    CARDS.tinyradarTouch,
  ),
  "/tinyradar/touch/use": page(
    "Make tinyradar touch yours",
    "Reading the map and the ticket, the flight card, settings on the screen, themes, sleep, ships and its web page.",
    CARDS.tinyradarTouch,
  ),
  "/tinyradar/touch/help": page(
    "tinyradar touch help",
    "Short fixes for tinyradar touch: the setup network, tinyradar.local, no planes, ships, the screen, a new router, restart and factory reset.",
    CARDS.tinyradarTouch,
  ),
  "/tinyradar/touch/update": page(
    "Update tinyradar touch",
    "How updates reach tinyradar touch from its own web page, and the newest version when there is one.",
    CARDS.tinyradarTouch,
  ),
  "/tinyradar/update": page(
    "tinyradar updates",
    "Which tinyradar are you updating? Each one has its own update.",
    CARDS.tinyradar,
  ),
  "/glizzy": page(
    "Glizzy: something to stare into",
    "A kaleidoscope you wear. You build it from a small Waveshare touch board and install it from your browser.",
    CARDS.glizzy,
    glizzyExtra,
  ),
  "/glizzy/build": page(
    "build a Glizzy",
    "Parts, print files and assembly for a Glizzy: a small Waveshare touch board, a battery and a printed case.",
    CARDS.glizzy,
    glizzyExtra,
  ),
  "/glizzy/install": page(
    "install Glizzy",
    "Put Glizzy on your board from Chrome or Edge on a computer. Install fresh, or update and keep your looks.",
    CARDS.glizzy,
    glizzyExtra,
  ),
  "/glizzy/how": page(
    "how Glizzy works",
    "How Rolly paints, folds, colours and glows a frame live on the chip, Smudge, and how Wavy's Chladni figures move.",
    CARDS.glizzy,
    glizzyExtra,
  ),
  "/glizzy/try": page(
    "try Glizzy",
    "Fold your own photo into a mandala, step through the sacred geometry, tour the looks: a web sketch of Glizzy's kaleidoscope.",
    CARDS.glizzy,
    glizzyExtra,
  ),
  "/glizzy/contact": page(
    "Glizzy contact",
    "Questions, comments and kind words about Glizzy.",
    CARDS.glizzy,
    glizzyExtra,
  ),
  "/glizzy/help": page(
    "How to Glizzy",
    "The buttons, gestures and menus on each board, then fixes for installing, turning it on and the phone page.",
    CARDS.glizzy,
    glizzyExtra,
  ),
  "/tinyfun": page(
    "tinyfun: tiny game consoles",
    "Which tinyfun do you have? Guides for tinyfun 1.0 and tinyfun 2.0: turning it on, charging, the buttons, every game and updates.",
    CARDS.tinyfunBoth,
  ),
  "/tinyfun/1": page(
    "tinyfun 1.0: six games in your pocket",
    "How to use tinyfun 1.0, the tiny game console with L, OK and R buttons: turning it on, the buttons, and how to play Tetrix, Breakout, Snake, Invaders, SkyGrid and Backgammon.",
    CARDS.tinyfun,
  ),
  "/tinyfun/2": page(
    "tinyfun 2.0: nine games and a speaker",
    "How to use tinyfun 2.0: turning it on, charging, the cross and OK buttons, settings, and how to play all nine games.",
    CARDS.tinyfun2,
  ),
  "/tinyfun/update": page(
    "tinyfun updates",
    "Which tinyfun are you updating? Each one has its own update: pick tinyfun 1.0 or tinyfun 2.0.",
    CARDS.tinyfunBoth,
  ),
  "/tinyfun/1/update": page(
    "tinyfun 1.0 updates",
    "The newest software for tinyfun 1.0, and how to put it on from a phone over tinyfun's own Wi-Fi in about 2 minutes.",
    CARDS.tinyfun,
  ),
  "/tinyfun/2/update": page(
    "tinyfun 2.0 updates",
    "Your tinyfun 2.0 is up to date: there's nothing to download yet. How updates will work, and why the tinyfun 1.0 file won't.",
    CARDS.tinyfun2,
  ),
  "/tinyfun/build": page(
    "building the tinyfun M1",
    "The bench build guide for the tinyfun M1, the first tinyfun PCB: every soldering step, every meter reading, and how far each unit has got.",
    CARDS.tinyfun,
  ),
  "/led": page(
    "led art",
    "Hand-built addressable-LED desktop art running WLED on an ESP32 and WS2812B. Change colors and effects from any phone or browser.",
    CARDS.led,
  ),
  "/shows": page(
    "k-shows",
    "Every night I pointed a phone at a stage: the numbers, then the story, with a map that follows along.",
    CARDS.shows,
  ),
  "/phashboard": page(
    "phashboard",
    "Phish shows, setlists, venues and PhantasyFish games.",
    CARDS.phashboard,
  ),
  "/itunez": page(
    "itunez",
    "Years of Apple Music and Spotify plays: top artists, songs and listening habits.",
    CARDS.itunez,
  ),
  "/books": page(
    "book feed",
    "What I'm reading and have read, from Goodreads: shelves, ratings and reviews.",
    CARDS.books,
  ),
  "/starred-articles": page(
    "star feed",
    "Articles worth keeping: everything I've starred in my feed reader.",
    CARDS.starred,
  ),
  "/videos": page(
    "youtubez live",
    "The latest videos from the YouTube channels I follow: music, tech and more.",
    CARDS.videos,
  ),
  // just the name, on purpose: those who know, know
  "/pmonk": page("pmonk", "", CARDS.pmonk),
  "/battle": page(
    "battle: choose your champion",
    "Enter the arena and pit heroes and villains against each other, testing their combinations and powers.",
    CARDS.battle,
    { type: "game" },
  ),
  "/donut-tour": page(
    "donut tour",
    "Find donut shops anywhere on a map: ratings, reviews and locations from Yelp.",
    CARDS.donuts,
  ),
  "/auth": page("sign in", "Sign in to kpow.xyz.", CARDS.home, { noindex: true }),
};

// The guide's URLs before the touch radar (pages/TinyRadarRedirect.tsx
// forwards them in the browser, to the round pages: every one meant the round
// radar). Crawlers get the new page's card and canonical.
for (const [old, now] of [
  ["/tinyradar/guide", "/tinyradar/round"],
  ["/tinyradar/use", "/tinyradar/round/use"],
  ["/tinyradar/help", "/tinyradar/round/help"],
] as const) {
  STATIC_PAGES[old] = { ...STATIC_PAGES[now], path: now };
}

// The device pages' URLs before the 1.0 / 2.0 names (pages/TinyFunRedirect.tsx
// forwards them in the browser). Crawlers get the new page's card and canonical.
for (const [old, now] of [
  ["/tinyfun/3", "/tinyfun/1"],
  ["/tinyfun/5", "/tinyfun/2"],
  ["/tinyfun/3/update", "/tinyfun/1/update"],
  ["/tinyfun/5/update", "/tinyfun/2/update"],
] as const) {
  STATIC_PAGES[old] = { ...STATIC_PAGES[now], path: now };
}


export const PHASHBOARD_TABS: Record<string, string> = {
  phantasy: "PhantasyFish",
  songs: "songs",
  shows: "shows",
  venues: "venues",
  onthisday: "on this day",
};

/** Page 2+ of a paged feed: same page, "page n" in the title, canonical to itself. */
function paged(base: PageMeta, n: string): PageMeta {
  const num = Number(n);
  if (!Number.isInteger(num) || num < 1) return NOT_FOUND;
  return num === 1 ? base : { ...base, title: `${base.title} · page ${num}` };
}

const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Meta for any path the SPA serves, without fetched data. Build pages and
 * pages that know more (shows, phashboard) refine this with the helpers below.
 * Returns NOT_FOUND (noindex) for paths no route in App.tsx matches.
 */
export function metaForPath(rawPath: string): PageMeta {
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, "") : rawPath;
  const fixed = STATIC_PAGES[path];
  if (fixed) return fixed;

  let m: RegExpMatchArray | null;
  if ((m = path.match(/^\/(books|videos|starred-articles)\/page\/([^/]+)$/))) return paged(STATIC_PAGES[`/${m[1]}`], m[2]);
  if ((m = path.match(/^\/phashboard\/([^/]+)$/))) return phashboardMeta(m[1]);
  if ((m = path.match(/^\/donut-tour\/([^/]+)\/([^/]+)$/))) {
    const city = titleCase(safeDecode(m[1]));
    const state = safeDecode(m[2]).toUpperCase();
    return {
      ...STATIC_PAGES["/donut-tour"],
      title: `donut shops in ${city}, ${state}`,
      description: `Donut shops in ${city}, ${state} on a map, with ratings, reviews and locations from Yelp.`,
    };
  }
  // the server and BuildDetail know whether the slug exists; until then, the section
  if ((m = path.match(/^\/builds\/([^/]+)$/))) return { ...STATIC_PAGES["/builds"], title: `${safeDecode(m[1])} · build log` };
  if (path === "/admin" || path.startsWith("/admin/")) {
    return page("admin", "kpow.xyz admin.", CARDS.home, { noindex: true });
  }
  return NOT_FOUND;
}

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

// ------------------------------------------------------------------ build log

/** The fields of a builds.json entry this needs */
export interface BuildLike {
  slug: string;
  title: string;
  summary: string;
  hero?: string | null;
}

/** A build log entry; `null` (unknown slug) is a 404. */
export function buildMeta(build: BuildLike | null, heroSize?: { w: number; h: number }): PageMeta {
  if (!build) return NOT_FOUND;
  return {
    title: `${build.title} · build log`,
    description: build.summary,
    image: build.hero ? { src: build.hero, ...heroSize, alt: build.title } : CARDS.builds,
    type: "article",
  };
}

// ------------------------------------------------------------------ k-shows

/** The fields of /api/showz this needs */
export interface ShowzLike {
  base: string;
  nights: { date: string; artists: string[]; venue?: string | null; clips: { id: string; artist?: string | null; w: number; h: number }[] }[];
}

/** /shows with the real numbers; the image is a still from the newest night with a landscape clip. */
export function showsMeta(data: ShowzLike | null | undefined): PageMeta {
  const base = STATIC_PAGES["/shows"];
  if (!data?.nights.length) return base;
  const nights = data.nights;
  const clips = nights.reduce((n, x) => n + x.clips.length, 0);
  const bands = new Set(nights.flatMap((n) => n.clips.map((c) => c.artist).filter(Boolean))).size;
  const first = nights.reduce((a, n) => (n.date < a ? n.date : a), nights[0].date).slice(0, 4);
  const newest = [...nights].sort((a, b) => b.date.localeCompare(a.date)).find((n) => n.clips.some((c) => c.w > c.h));
  const clip = newest?.clips.find((c) => c.w > c.h);
  return {
    ...base,
    description: `${nights.length} nights, ${clips} clips, ${bands} bands since ${first}. Every night I pointed a phone at a stage: the numbers, then the story, with a map that follows along.`,
    image: clip
      ? { src: `${data.base}/clips/${clip.id}.full.jpg`, w: clip.w, h: clip.h, alt: `${clip.artist ?? "A band"} at ${newest!.venue ?? "a show"}` }
      : base.image,
  };
}

// ------------------------------------------------------------------ phashboard

export interface PhashSummary {
  shows: number;
  years_span: number;
  hours: number;
  unique_songs: number;
  venues: number;
}

/** /phashboard and its tabs, with the summary numbers once they're known. The page shows the overview for an unknown tab, so that canonicalizes to /phashboard. */
export function phashboardMeta(tab?: string, s?: PhashSummary | Record<string, any> | null, pf?: { games: number } | Record<string, any> | null): PageMeta {
  const base = STATIC_PAGES["/phashboard"];
  const label = tab && PHASHBOARD_TABS[tab];
  const description = s
    ? `${s.shows} Phish shows over ${s.years_span} years: ${s.hours} hours, ${s.unique_songs} different songs, ${s.venues} venues${pf ? `, and ${pf.games} PhantasyFish games` : ""}.`
    : base.description;
  return { ...base, title: label ? `${label} · phashboard` : base.title, description, ...(label ? {} : { path: "/phashboard" }) };
}

// ------------------------------------------------------------------ rendering

export function fullTitle(meta: PageMeta) {
  return meta.title === HOME.title ? `${SITE.name} · ${HOME.title}` : `${meta.title} · ${SITE.name}`;
}

export function absoluteUrl(src: string, origin: string) {
  return /^https?:\/\//.test(src) ? src : `${origin}${src.startsWith("/") ? "" : "/"}${src}`;
}

/** The tags, as [tag, attrs] pairs, in head order. Shared by the server's HTML and the client's <Helmet>. */
export function headTags(meta: PageMeta, path: string, origin: string): { tag: "meta" | "link"; attrs: Record<string, string> }[] {
  const title = fullTitle(meta);
  const url = absoluteUrl(meta.path ?? (path.length > 1 ? path.replace(/\/+$/, "") : path), SITE.origin);
  const img = meta.image;
  const imgUrl = absoluteUrl(img.src, origin);
  const name = (name: string, content: string) => ({ tag: "meta" as const, attrs: { name, content } });
  const prop = (property: string, content: string) => ({ tag: "meta" as const, attrs: { property, content } });
  return [
    ...(meta.description ? [name("description", meta.description)] : []),
    ...(meta.noindex ? [name("robots", "noindex, nofollow")] : [{ tag: "link" as const, attrs: { rel: "canonical", href: url } }]),
    prop("og:site_name", SITE.name),
    prop("og:locale", SITE.locale),
    prop("og:type", meta.type ?? "website"),
    prop("og:title", title),
    ...(meta.description ? [prop("og:description", meta.description)] : []),
    prop("og:url", url),
    prop("og:image", imgUrl),
    ...(imgUrl.startsWith("https:") ? [prop("og:image:secure_url", imgUrl)] : []),
    ...(img.w && img.h ? [prop("og:image:width", String(img.w)), prop("og:image:height", String(img.h))] : []),
    ...(img.alt ? [prop("og:image:alt", img.alt)] : []),
    name("twitter:card", "summary_large_image"),
    name("twitter:title", title),
    ...(meta.description ? [name("twitter:description", meta.description)] : []),
    name("twitter:image", imgUrl),
    ...(img.alt ? [name("twitter:image:alt", img.alt)] : []),
  ];
}
