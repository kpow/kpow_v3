// Drawings of both tinyradars: the round radar and the touch radar, their two
// screens, a phone on the radar's setup page, and the two little marks that
// tell them apart by shape.
//
// THE SKY IS THE SYSTEM. One made-up sky (SKY) over one made-up town (TOWN),
// both in miles from home, is projected into whichever screen is drawn. So the
// round scope and the touch window show the same planes at the same moment,
// anywhere on the site: hero, picker, guides, share cards.
//
// Ported one-to-one from docs/comps/tinyradar-section/art.js (the same move
// vizBot's BotArt made from its comps). The drawing functions return SVG
// strings, so the share-card script (scripts/og-cards/tinyradar-svgs.ts) can
// call them in Node; the React wrappers at the bottom put them on the page.
//
// Faithful to the radar repo (private, kpow/ESP32-Plane-Radar, main 1753cd1):
// - touch screen: 480x320, map 480x240 + ticket 480x80, every size = the 2.8"
//   value x 4/3 (src/ui/screens/window_screen.cpp, status_cyd.cpp); plane
//   silhouette and house from src/ui/gfx/marks.cpp; themes from src/ui/theme.cpp
//   (RGB565-exact hexes); type = Nunito Black 29 / ExtraBold 23 / Bold 17 /
//   Bold 15 (include/ui/type_scale.h); message screens from status_cyd.cpp
//   MessageScreen (Couldn't connect, Updating, Update failed)
// - round screen: 240x240 scope, rings at .23 .45 .69 .94 R, N on top, call
//   sign tags only (src/ui/radar_display.cpp); setup and address words from
//   src/ui/status_screens.cpp
// - cases: enclosure/round-v2 and enclosure/cyd35 front renders + ASSEMBLY.md;
//   the ring has 8 lights (include/ui/led_ring.h kLedRingCount)
// - altitude ramp: docs/cyd-design/README.md §2 (shared by both radars)
//
// NEVER a real place: TOWN is invented (a river, a lake, two highways, a strip).
// No Wi-Fi names but TinyRadar-Setup and no IP but 192.168.4.1: the address
// screens draw the radar's number as a blank bar.
//
// Motion is SMIL (the sweep turns once in 6 s like radar_display.cpp, the ring's
// Beam in step with it), off under prefers-reduced-motion, with ?still=1, or
// when the guide's motion switch (kit/motion.ts) is off.

import { useId, type CSSProperties } from "react";
import { useMotion } from "./kit/motion";

const INK = "#0a0a0a";

/* ------------------------------------------------------------ render context
   Set by the wrappers for one synchronous render: unique svg ids and motion. */
const ctx = { n: 0, pre: "tr", motion: false };
const uid = (p: string) => `${ctx.pre}${p}${++ctx.n}`;

export function withArt<T>(pre: string, motion: boolean, f: () => T): T {
  const save = { ...ctx };
  ctx.n = 0;
  ctx.pre = pre;
  ctx.motion = motion;
  try {
    return f();
  } finally {
    Object.assign(ctx, save);
  }
}

const f1 = (v: number) => Math.round(v * 10) / 10;
const esc = (s: unknown) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const rad = (d: number) => (d * Math.PI) / 180;
const NUN = 'font-family="Nunito, ui-rounded, system-ui, sans-serif"';
const SLK = 'font-family="Slackey, system-ui, sans-serif"';

/* ------------------------------------------------------------ altitude ramp */
export const ALT: [number, string, string][] = [
  [2000, "#FF4900", "under 2,000"],
  [10000, "#FFB600", "2,000–10,000"],
  [20000, "#52DB00", "10,000–20,000"],
  [30000, "#00DBDE", "20,000–30,000"],
  [40000, "#006DFF", "30,000–40,000"],
  [Infinity, "#FF00FF", "above 40,000"],
];
export const altColor = (ft: number) => ALT.find((a) => ft < a[0])![1];

/* ------------------------------------------------------------ the demo sky
   bearing (deg from north) + distance (mi) from home. Routes are between big
   airports, nowhere near anyone's house. */
export interface Flight {
  cs: string;
  name: string;
  from?: string;
  to?: string;
  type: string;
  alt: number;
  brg: number;
  mi: number;
  hdg: number;
  trend: number;
}
export const SKY: Flight[] = [
  { cs: "SWA2614", name: "Southwest 2614", from: "Chicago", to: "Denver", type: "Boeing 737-800", alt: 34000, brg: 40, mi: 5.2, hdg: 250, trend: 0 },
  { cs: "N512PA", name: "N512PA", type: "Cessna 172", alt: 2400, brg: 160, mi: 3.1, hdg: 70, trend: 1 },
  { cs: "FDX903", name: "FedEx 903", from: "Memphis", to: "Newark", type: "Boeing 767", alt: 24500, brg: 212, mi: 9.0, hdg: 40, trend: 1 },
  { cs: "UAL1189", name: "United 1189", from: "Boston", to: "San Francisco", type: "Airbus A321", alt: 37000, brg: 300, mi: 11.4, hdg: 280, trend: 0 },
  { cs: "DAL455", name: "Delta 455", from: "Atlanta", to: "Seattle", type: "Airbus A330", alt: 41000, brg: 78, mi: 14.2, hdg: 300, trend: 0 },
  { cs: "N22HX", name: "N22HX", type: "Bell 407", alt: 1100, brg: 250, mi: 2.2, hdg: 120, trend: 0 },
  { cs: "JBU77", name: "JetBlue 77", from: "New York", to: "Orlando", type: "Airbus A320", alt: 15800, brg: 18, mi: 12.1, hdg: 200, trend: -1 },
  { cs: "AAL300", name: "American 300", from: "Dallas", to: "Boston", type: "Boeing 737 MAX 8", alt: 28000, brg: 132, mi: 13.4, hdg: 335, trend: 0 },
  { cs: "SKW5120", name: "SkyWest 5120", from: "Denver", to: "Omaha", type: "Embraer 175", alt: 19000, brg: 274, mi: 21, hdg: 90, trend: -1 },
  { cs: "ASA12", name: "Alaska 12", from: "Seattle", to: "Boston", type: "Boeing 737-900", alt: 36000, brg: 96, mi: 20, hdg: 262, trend: 0 },
];
const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
export const dir = (b: number) => DIRS[Math.round((((b % 360) + 360) % 360) / 45) % 8];
export const byCs = (cs: string) => SKY.find((p) => p.cs === cs)!;
const nearest = () => SKY.slice().sort((a, b) => a.mi - b.mi)[0];
const xy = (p: Flight): [number, number] => [Math.sin(rad(p.brg)) * p.mi, Math.cos(rad(p.brg)) * p.mi];

/** Where a flight sits on the touch screen's map (480x320 box), for marks laid over a drawing. */
export function winPoint(cs: string, range = 16): [number, number] {
  const ppm = 100 / range;
  const [x, y] = xy(byCs(cs));
  return [240 + x * ppm, 120 - y * ppm];
}

/* ------------------------------------------------------------ the demo town (miles from home, x east, y north) */
type Pt = [number, number];
const TOWN = {
  river: [[-46, 15], [-30, 11], [-18, 7], [-8, 3.2], [1, -1.6], [10, -5.5], [22, -4], [34, -9], [48, -12]] as Pt[],
  lake: { x: -14, y: -9, rx: 5.2, ry: 3.1 },
  highways: [
    [[-48, -7], [-12, -1.2], [14, 4], [48, 10]],
    [[7, -24], [3, -6], [-1, 6], [-5, 24]],
  ] as Pt[][],
  streets: [
    [[-6, -3], [6, 3]],
    [[-4, 4], [5, -4]],
    [[-7, 1], [7, 0.4]],
    [[1, -6], [-0.4, 6]],
  ] as Pt[][],
  town: { x: 0.5, y: 0.6, r: 4.6 },
  strip: { x: 11, y: -10.5, len: 2.2, a: 62 },
};

/* ------------------------------------------------------------ touch themes (theme.cpp, RGB565-exact) */
interface Theme {
  land: string; town: string; water: string; roads: string; rings: string; ticket: string; control: string; edge: string;
  text: string; text2: string; primary: string; onPrimary: string; selected: string; warn: string; warnFill: string;
  home: string; outline: string; alt: boolean; place: string;
}
export const THEMES: Record<"light" | "dusk" | "night", Theme> = {
  light: { land: "#EFE7D6", town: "#E7DBCE", water: "#9CC3DE", roads: "#DEB27B", rings: "#7B9A8C", ticket: "#FFF7EF", control: "#FFFFFF", edge: "#D6CBB5", text: "#182431", text2: "#636D7B", primary: "#109E5A", onPrimary: "#FFFFFF", selected: "#FFC300", warn: "#B56D00", warnFill: "#FFF3D6", home: "#182431", outline: "#182031", alt: true, place: "#636D7B" },
  dusk: { land: "#101829", town: "#182031", water: "#082442", roads: "#7B5931", rings: "#31496B", ticket: "#182031", control: "#182842", edge: "#314563", text: "#E7EFF7", text2: "#9CAABD", primary: "#39DB84", onPrimary: "#081408", selected: "#FFCB42", warn: "#FFB24A", warnFill: "#312810", home: "#FFC36B", outline: "#081421", alt: true, place: "#8C9EB5" },
  night: { land: "#080408", town: "#100808", water: "#100808", roads: "#391C10", rings: "#422010", ticket: "#080808", control: "#180C08", edge: "#422418", text: "#EFB68C", text2: "#B57D52", primary: "#DE8A39", onPrimary: "#180C00", selected: "#FFBE73", warn: "#FF6939", warnFill: "#291008", home: "#FFB65A", outline: "#000000", alt: false, place: "#A56D42" },
};
export type ThemeId = keyof typeof THEMES;

/* ------------------------------------------------------------ round looks (the site's LOOKS, content/tinyradar-round.ts) */
interface RoundLook { bg: string; ring: string; ink: string; sweep: string; plane?: string; map?: { land: string; town: string; water: string; road: string } }
const LOOKS: Record<"dusk" | "day" | "green" | "amber", RoundLook> = {
  dusk: { bg: "#0A1014", ring: "#185A30", ink: "#EAFFF3", sweep: "#1DFF86", map: { land: "#0A1014", town: "#111a1f", water: "#122C4A", road: "rgba(120,140,150,.45)" } },
  day: { bg: "#E8E4D6", ring: "#5A8C6E", ink: "#1d2b22", sweep: "#2E7D52", map: { land: "#E8E4D6", town: "#ddd8c6", water: "#96BADC", road: "rgba(255,255,255,.9)" } },
  green: { bg: "#000000", ring: "#0E5A2C", ink: "#9AFFC8", sweep: "#1DFF86", plane: "#1DFF86" },
  amber: { bg: "#0C0701", ring: "#6E4212", ink: "#FFD08A", sweep: "#FFB23C", plane: "#FFB23C" },
};
export type LookId = keyof typeof LOOKS;

/* ------------------------------------------------------------ marks.cpp shapes */
const FUS = [0, -8, 0.9, -7.6, 1.3, -6.2, 1.3, 1.5, 1.1, 5, 0, 7.1, -1.1, 5, -1.3, 1.5, -1.3, -6.2, -0.9, -7.6];
const WING = [0.6, -2.6, 7.6, 1.6, 7.6, 3.1, 0.6, 1.6];
const TAIL = [0.4, 4.6, 3.6, 6.8, 3.6, 7.9, 0, 7.1];
function plane(cx: number, cy: number, hdg: number, scale: number, fill: string, outline: string) {
  const sn = Math.sin(rad(hdg)) * scale, cs = Math.cos(rad(hdg)) * scale;
  const part = (pts: number[], mirror: boolean, grow: number) => {
    const o: string[] = [];
    for (let i = 0; i < pts.length; i += 2) {
      let px = pts[i] * (mirror ? -1 : 1), py = pts[i + 1];
      const l = Math.hypot(px, py);
      if (grow && l) { px += (px / l) * grow; py += (py / l) * grow; }
      o.push(f1(cx + px * cs - py * sn) + "," + f1(cy + px * sn + py * cs));
    }
    return o.join(" ");
  };
  let s = "";
  for (const pass of outline === fill ? [1] : [0, 1]) {
    const g = pass === 0 ? 1.1 / scale : 0;
    const col = pass === 0 ? outline : fill;
    s += `<g fill="${col}">` + [part(FUS, false, g), part(WING, false, g), part(WING, true, g), part(TAIL, false, g), part(TAIL, true, g)].map((p) => `<polygon points="${p}"/>`).join("") + "</g>";
  }
  return s;
}
function house(cx: number, cy: number, size: number, col: string, win: string, halo: string | null) {
  const k = size / 16;
  let s = halo && halo !== col ? `<circle cx="${cx}" cy="${cy}" r="${f1(11 * k)}" fill="${halo}"/>` : "";
  s += `<polygon fill="${col}" points="${f1(cx - 8 * k)},${f1(cy - k)} ${cx},${f1(cy - 8 * k)} ${f1(cx + 8 * k)},${f1(cy - k)}"/>`;
  s += `<rect fill="${col}" x="${f1(cx - 6 * k)}" y="${f1(cy - 2 * k)}" width="${f1(12 * k)}" height="${f1(9 * k)}" rx="${f1(1.5 * k)}"/>`;
  s += `<rect fill="${win}" x="${f1(cx - 2 * k)}" y="${f1(cy + k)}" width="${f1(4 * k)}" height="${f1(4 * k)}" rx="${f1(0.8 * k)}"/>`;
  return s;
}

/* draw TOWN through a projection P([x,y] miles) -> [px,py], ppm px per mile */
function town(P: (p: Pt) => Pt, ppm: number, c: { town: string; water: string; road: string; strip?: string }) {
  const pl = (pts: Pt[]) => pts.map((p) => P(p).map(f1).join(",")).join(" ");
  const tc = P([TOWN.town.x, TOWN.town.y]);
  let s = `<circle cx="${f1(tc[0])}" cy="${f1(tc[1])}" r="${f1(TOWN.town.r * ppm)}" fill="${c.town}"/>`;
  const L = TOWN.lake, lc = P([L.x, L.y]);
  s += `<ellipse cx="${f1(lc[0])}" cy="${f1(lc[1])}" rx="${f1(L.rx * ppm)}" ry="${f1(L.ry * ppm)}" fill="${c.water}" transform="rotate(-14 ${f1(lc[0])} ${f1(lc[1])})"/>`;
  s += `<polyline points="${pl(TOWN.river)}" fill="none" stroke="${c.water}" stroke-width="${f1(1.25 * ppm)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const st of TOWN.streets) s += `<polyline points="${pl(st)}" fill="none" stroke="${c.road}" stroke-opacity=".55" stroke-width="${f1(Math.max(1, 0.16 * ppm))}" stroke-linecap="round"/>`;
  for (const h of TOWN.highways) s += `<polyline points="${pl(h)}" fill="none" stroke="${c.road}" stroke-width="${f1(Math.max(1.6, 0.42 * ppm))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const S = TOWN.strip, a = rad(S.a), dx = (Math.sin(a) * S.len) / 2, dy = (Math.cos(a) * S.len) / 2;
  s += `<polyline points="${pl([[S.x - dx, S.y - dy], [S.x + dx, S.y + dy]])}" stroke="${c.strip || c.road}" stroke-width="${f1(Math.max(1.4, 0.3 * ppm))}" stroke-linecap="round"/>`;
  return s;
}

/* fake QR: finder squares + seeded modules. Decorative, never scannable. */
function qr(x: number, y: number, side: number, seed: number, ink: string) {
  const N = 25, m = side / (N + 4), o = 2 * m;
  let r = seed * 9301 + 49297;
  let s = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(side)}" height="${f1(side)}" fill="#fff"/>`;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const finder = (fx: number, fy: number) =>
    `<rect x="${f1(x + o + fx * m)}" y="${f1(y + o + fy * m)}" width="${f1(7 * m)}" height="${f1(7 * m)}" fill="${ink}"/><rect x="${f1(x + o + (fx + 1) * m)}" y="${f1(y + o + (fy + 1) * m)}" width="${f1(5 * m)}" height="${f1(5 * m)}" fill="#fff"/><rect x="${f1(x + o + (fx + 2) * m)}" y="${f1(y + o + (fy + 2) * m)}" width="${f1(3 * m)}" height="${f1(3 * m)}" fill="${ink}"/>`;
  let d = "";
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      if ((i < 8 && j < 8) || (i > N - 9 && j < 8) || (i < 8 && j > N - 9)) continue;
      if (rnd() < 0.47) d += `M${f1(x + o + i * m)} ${f1(y + o + j * m)}h${f1(m)}v${f1(m)}h-${f1(m)}z`;
    }
  return s + `<path d="${d}" fill="${ink}"/>` + finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7);
}

/* ============================================================ the touch screen (480x320) */
export type WinState = "map" | "setup" | "connecting" | "address" | "boot" | "asleep" | "failed" | "updating" | "updatefail";
export type TicketState = "plane" | "quiet" | "looking" | "setloc" | "feed" | "wifi";
export type WinPart = "pill" | "gear" | "zoom" | "ticket" | "plane" | "house" | "ring" | "code1" | "code2";
export interface WinOpts {
  theme?: ThemeId;
  state?: WinState;
  ticket?: TicketState;
  /** The picked plane (yellow ring + bubble + on the ticket) */
  sel?: string;
  hl?: WinPart[];
  range?: number;
  online?: boolean;
}

/** status_cyd.cpp MessageScreen: a badge, a title and up to three lines (sizes x 4/3). */
function message(t: Theme, icon: "warn" | "restart", title: string, lines: string[], progress?: number) {
  const T = (y: number, txt: string, size: number, wt: number, col: string) => `<text x="240" y="${f1(y)}" ${NUN} font-size="${size}" font-weight="${wt}" fill="${col}" text-anchor="middle">${esc(txt)}</text>`;
  const badge = icon === "warn" ? t.warn : t.primary;
  let s = `<rect width="480" height="320" fill="${t.ticket}"/><rect x="213.3" y="45.3" width="53.3" height="53.3" rx="13.3" fill="${badge}"/>`;
  if (icon === "warn") {
    s += `<polygon fill="${t.ticket}" points="240,56 256,86 224,86"/><path d="M240 65v11" stroke="${badge}" stroke-width="3.5" stroke-linecap="round"/><circle cx="240" cy="81" r="2" fill="${badge}"/>`;
  } else {
    s += `<path d="M252 66a12.5 12.5 0 1 1-4-8.6" fill="none" stroke="${t.onPrimary}" stroke-width="3.6" stroke-linecap="round"/><path d="M249.5 52.5l-.4 7.4 7.3-1.2z" fill="${t.onPrimary}"/>`;
  }
  s += T(146, title, 29, 900, t.text);
  lines.forEach((l, i) => (s += T(180 + i * 26.7, l, 17, 700, t.text2)));
  if (progress != null) {
    s += `<rect x="80" y="213.3" width="320" height="13.3" rx="6.7" fill="${t.edge}"/><rect x="80" y="213.3" width="${f1(3.2 * progress)}" height="13.3" rx="6.7" fill="${t.primary}"/>`;
    s += T(258, `${progress}%`, 17, 700, t.text2);
  }
  return s;
}

function win(o: WinOpts = {}) {
  const t = THEMES[o.theme || "light"];
  const st = o.state || "map";
  const hl = o.hl || [];
  const T = (x: number, y: number, txt: string, size: number, wt: number, col: string, anchor?: string, extra?: string) =>
    `<text x="${f1(x)}" y="${f1(y)}" ${NUN} font-size="${size}" font-weight="${wt}" fill="${col}"${anchor ? ` text-anchor="${anchor}"` : ""}${extra || ""}>${esc(txt)}</text>`;
  let s = "";
  if (st === "asleep") return `<rect width="480" height="320" fill="#000"/>`;
  if (st === "failed") return message(t, "warn", "Couldn't connect", ["Unplug the radar and plug it back in,", "then join TinyRadar-Setup", "to pick your Wi-Fi again."]);
  if (st === "updating") return message(t, "restart", "Updating", ["Please don't unplug the radar."], 62);
  if (st === "updatefail") return message(t, "warn", "Update failed", ["", "The radar keeps its current version."]);
  if (st === "boot") {
    const id = uid("bt");
    s += `<rect width="480" height="320" fill="#E9E7EE"/><rect x="128" y="48" width="224" height="224" fill="#CFD2C9"/>`;
    s += `<circle cx="240" cy="160" r="104" fill="none" stroke="#fff" stroke-width="2.5"/>`;
    s += `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient></defs>`;
    s += `<path d="M240 160 L${f1(240 + 104 * Math.sin(rad(10)))} ${f1(160 - 104 * Math.cos(rad(10)))} A104 104 0 0 1 ${f1(240 + 104 * Math.sin(rad(32)))} ${f1(160 - 104 * Math.cos(rad(32)))} Z" fill="url(#${id})"/>`;
    s += `<text x="240" y="176" ${SLK} font-size="40" fill="#fff" stroke="#3b3f45" stroke-width="1" text-anchor="middle">tinyradar</text>`;
    return s;
  }
  if (st === "setup") {
    s += `<rect width="480" height="320" fill="${t.ticket}"/>`;
    s += `<text x="240" y="44" ${SLK} font-size="30" text-anchor="middle"><tspan fill="${t.text}">tiny</tspan><tspan fill="${t.primary}">radar</tspan></text>`;
    ([["Join Wi-Fi", "TinyRadar-Setup", 40, 3], ["Open setup", "192.168.4.1", 248, 7]] as [string, string, number, number][]).forEach(([title, sub, x, seed], i) => {
      s += `<rect x="${x}" y="61" width="192" height="251" rx="19" fill="${t.control}" stroke="${t.edge}" stroke-width="1.3"/>`;
      s += qr(x + 30, 77, 132, seed, "#182431");
      s += `<circle cx="${x + 32}" cy="255" r="14.7" fill="${t.primary}"/>` + T(x + 32, 261, String(i + 1), 17, 800, t.onPrimary, "middle");
      s += T(x + 56, 263, title, 23, 800, t.text) + T(x + 96, 296, sub, 17, 700, t.text2, "middle");
      s += `<g class="part${hl.includes(("code" + (i + 1)) as WinPart) ? " hl" : ""}"><rect class="ring" x="${x - 6}" y="55" width="204" height="263" rx="24"/></g>`;
    });
    return s;
  }
  if (st === "connecting") {
    const cx = 240, cy = 108, R = 70;
    s += `<rect width="480" height="320" fill="${t.ticket}"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.edge}" stroke-width="2.7" stroke-dasharray="4 4"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="34.7" fill="${t.control}"/>` + house(cx, cy, 24, t.home, t.ticket, t.control);
    const a0 = 58;
    for (let k = 0; k < 5; k++) {
      const a = rad(a0 - 10 - k * 9);
      s += `<circle cx="${f1(cx + Math.sin(a) * R)}" cy="${f1(cy - Math.cos(a) * R)}" r="${f1(3.6 - k * 0.5)}" fill="${t.primary}" opacity="${f1(0.75 - k * 0.13)}"/>`;
    }
    const a = rad(a0);
    let pl = plane(cx + Math.sin(a) * R, cy - Math.cos(a) * R, a0 + 90, 2.2, t.primary, t.ticket);
    if (ctx.motion) pl = `<g>${pl}<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="5s" repeatCount="indefinite"/></g>`;
    s += pl;
    s += T(240, 235, "Connecting to your Wi-Fi", 23, 800, t.text, "middle");
    ([[109, "Wi-Fi", 1], [195, "Location", 0], [301, "Planes", 0]] as [number, string, number][]).forEach(([x, l, busy]) => {
      s += `<circle cx="${x}" cy="267" r="7.3" fill="none" stroke="${busy ? t.primary : t.edge}" stroke-width="2.1"${busy ? ' stroke-dasharray="11 5"' : ""}/>`;
      s += T(x + 13, 273, l, 17, 700, busy ? t.text : t.text2);
    });
    s += T(240, 305, "Usually under 20 seconds", 17, 700, t.text2, "middle");
    return s;
  }
  if (st === "address") {
    s += `<rect width="480" height="320" fill="${t.ticket}"/>`;
    s += `<rect x="13" y="13" width="187" height="293" rx="19" fill="${t.control}" stroke="${t.edge}" stroke-width="1.3"/>` + qr(24, 24, 165, 11, "#182431");
    s += T(107, 285, "Scan with your phone", 17, 700, t.text2, "middle");
    const x = 221;
    s += T(x, 69, o.online ? "Radar is online" : "Set your location", 23, 800, t.text);
    s += T(x, 107, "On a phone or laptop", 17, 700, t.text2) + T(x, 131, "on the same Wi-Fi, open", 17, 700, t.text2);
    s += T(x, 165, "tinyradar.local", 23, 800, t.primary === "#109E5A" ? "#0B7A45" : t.primary);
    // the radar prints its own number here; drawn blank so no address is ever shown
    s += T(x, 200, "or type", 17, 700, t.text2) + `<rect x="${x}" y="208" width="150" height="24" rx="8" fill="${t.edge}"/>`;
    s += T(x, 285, "Tap to close", 17, 700, t.text2);
    return s;
  }

  /* ---- the Window: map 480x240 + ticket 480x80 */
  const cx = 240, cy = 120, ringR = 100, range = o.range || 16, ppm = ringR / range;
  const P = ([x, y]: Pt): Pt => [cx + x * ppm, cy - y * ppm];
  const clip = uid("mc");
  const light = !o.theme || o.theme === "light";
  s += `<defs><clipPath id="${clip}"><rect width="480" height="240"/></clipPath></defs><g clip-path="url(#${clip})">`;
  s += `<rect width="480" height="240" fill="${t.land}"/>` + (o.ticket === "setloc" ? "" : town(P, ppm, { town: t.town, water: t.water, road: t.roads, strip: t.text2 }));
  s += `<circle cx="${cx}" cy="${cy}" r="${ringR / 2}" fill="none" stroke="${t.rings}" stroke-width="1.3" stroke-dasharray="5.3 5.3"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="${t.rings}" stroke-width="1.3" stroke-dasharray="2.9 2.9"/>`;
  if (o.theme !== "night") {
    const lab = range + " mi", w = lab.length * 7.6 + 21, ry = cy + ringR;
    s += `<g class="part${hl.includes("ring") ? " hl" : ""}"><rect x="${f1(cx - w / 2)}" y="${f1(ry - 10)}" width="${f1(w)}" height="20" rx="10" fill="${t.control}" stroke="${t.edge}" stroke-width="1.3"/>` + T(cx, ry + 5.3, lab, 15, 700, t.text2, "middle") + `<rect class="ring" x="${f1(cx - w / 2 - 6)}" y="${f1(ry - 16)}" width="${f1(w + 12)}" height="32" rx="16"/></g>`;
  }
  s += `<g class="part${hl.includes("house") ? " hl" : ""}">` + house(cx, cy, 18.7, t.home, light ? t.land : t.selected, light ? "#FFFFFF" : t.home) + `<circle class="ring" cx="${cx}" cy="${cy}" r="22"/></g>`;
  const showPlanes = !["quiet", "looking", "setloc", "wifi"].includes(o.ticket || "");
  const selP = o.ticket === "plane" || !o.ticket ? (o.sel ? byCs(o.sel) : null) : null;
  const tk = o.ticket || "plane";
  const tp = selP || nearest();
  if (showPlanes) {
    for (const p of SKY) {
      const [x, y] = P(xy(p));
      if (x < -12 || x > 492 || y < -12 || y > 252) continue;
      const stale = o.ticket === "feed";
      const fill = stale ? (light ? "#ADB6B5" : "#52617B") : t.alt ? altColor(p.alt) : p.alt < 10000 ? t.selected : t.primary;
      if (selP && p.cs === selP.cs) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="17.3" fill="${t.selected}"/>`;
      s += `<g class="part${hl.includes("plane") && p.cs === tp.cs ? " hl" : ""}" data-cs="${p.cs}">${plane(x, y, p.hdg, 1.333, fill, stale ? fill : t.outline)}<circle class="ring" cx="${f1(x)}" cy="${f1(y)}" r="22"/></g>`;
    }
    if (selP) {
      const [x, y] = P(xy(selP));
      const bw = 83, bh = 27, bx = Math.min(470 - bw, Math.max(10, x - bw + 18)), by = y - 52;
      s += `<polygon fill="${t.ticket}" points="${f1(bx + bw - 19)},${f1(by + bh - 1)} ${f1(x - 9)},${f1(y - 12)} ${f1(bx + bw - 32)},${f1(by + bh - 1)}"/>`;
      s += `<rect x="${f1(bx)}" y="${f1(by)}" width="${bw}" height="${bh}" rx="9.3" fill="${t.ticket}" stroke="${t.edge}" stroke-width="1.3"/>` + T(bx + bw / 2, by + 19.3, selP.cs, 15, 800, t.text, "middle");
    }
  }
  s += "</g>";
  /* floating controls */
  const count = ({ quiet: "No planes", looking: "Looking…", setloc: "Not set up", wifi: "Offline", feed: "Updated 40 s ago" } as Record<string, string>)[o.ticket || ""] || `${SKY.length} planes`;
  const warn = o.ticket === "feed" || o.ticket === "wifi";
  const pw = count.length * 8.4 + 45;
  s += `<g class="part${hl.includes("pill") ? " hl" : ""}"><rect x="8" y="8" width="${f1(pw)}" height="34.7" rx="17.3" fill="${warn ? t.warnFill : t.control}" stroke="${warn ? t.warn : t.edge}" stroke-width="1.3"/><circle cx="25.3" cy="25.3" r="5.3" fill="${warn ? t.warn : showPlanes ? t.primary : t.text2}"/>` + T(37, 31.5, count, 17, 700, warn ? t.warn : t.text) + `<rect class="ring" x="2" y="2" width="${f1(pw + 12)}" height="46.7" rx="23"/></g>`;
  {
    const gx = 448, gy = 32;
    let g = `<circle cx="${gx}" cy="${gy}" r="24" fill="${t.control}" stroke="${t.edge}" stroke-width="1.3"/>`;
    for (let k = 0; k < 8; k++) {
      const a = k * 0.785398;
      g += `<line x1="${f1(gx + 7.3 * Math.sin(a))}" y1="${f1(gy - 7.3 * Math.cos(a))}" x2="${f1(gx + 10.9 * Math.sin(a))}" y2="${f1(gy - 10.9 * Math.cos(a))}" stroke="${t.text2}" stroke-width="4"/>`;
    }
    g += `<circle cx="${gx}" cy="${gy}" r="8.4" fill="${t.text2}"/><circle cx="${gx}" cy="${gy}" r="3.5" fill="${t.control}"/>`;
    s += `<g class="part${hl.includes("gear") ? " hl" : ""}">${g}<circle class="ring" cx="${gx}" cy="${gy}" r="30"/></g>`;
  }
  {
    const zx = 424, zy = 128, zw = 48, zh = 106.7, mx = zx + zw / 2, y1 = zy + zh * 0.25, y2 = zy + zh * 0.75;
    s += `<g class="part${hl.includes("zoom") ? " hl" : ""}"><rect x="${zx}" y="${zy}" width="${zw}" height="${zh}" rx="24" fill="${t.control}" stroke="${t.edge}" stroke-width="1.3"/><line x1="${zx + 10.7}" y1="${f1(zy + zh / 2)}" x2="${zx + zw - 10.7}" y2="${f1(zy + zh / 2)}" stroke="${t.edge}" stroke-width="1.3"/>`;
    s += `<path d="M${f1(mx - 8.7)} ${f1(y1)}h17.4M${f1(mx)} ${f1(y1 - 8.7)}v17.4M${f1(mx - 8.7)} ${f1(y2)}h17.4" stroke="${t.text}" stroke-width="3.2"/><rect class="ring" x="${zx - 6}" y="${zy - 6}" width="${zw + 12}" height="${f1(zh + 12)}" rx="30"/></g>`;
  }
  /* ticket */
  const ty = 240;
  let k = "";
  const state = ({
    quiet: ["Quiet skies", "Last plane 4 min ago", "cloud"],
    looking: ["Looking for planes", "Asking for planes near you", "plane"],
    setloc: ["Set your location", "Open tinyradar.local", "plane"],
    feed: ["Can't reach plane data", "Wi-Fi is fine. Trying again in 20 s.", "warn"],
    wifi: ["Wi-Fi lost", "Reconnecting to your Wi-Fi", "wifi"],
  } as Record<string, [string, string, string]>)[tk];
  if (state) {
    const w = tk === "feed" || tk === "wifi";
    k += `<rect y="${ty}" width="480" height="80" fill="${w ? t.warnFill : t.ticket}"/><rect y="${ty}" width="480" height="1.3" fill="${w ? t.warn : t.edge}"/>`;
    k += `<rect x="13.3" y="${ty + 13.3}" width="53.3" height="53.3" rx="13.3" fill="${w ? t.warn : t.control}"${w ? "" : ` stroke="${t.edge}" stroke-width="1.3"`}/>`;
    const ix = 13.3, iy = ty + 13.3, ink = w ? t.warnFill : t.text2;
    if (state[2] === "cloud") k += `<g fill="${ink}"><circle cx="${ix + 20}" cy="${iy + 30.7}" r="8"/><circle cx="${ix + 29.3}" cy="${iy + 25.3}" r="10.7"/><circle cx="${ix + 37.3}" cy="${iy + 32}" r="7.3"/><rect x="${ix + 12}" y="${iy + 30.7}" width="33.3" height="10" rx="5"/></g>`;
    else if (state[2] === "warn") k += `<polygon fill="${ink}" points="${ix + 26.7},${iy + 12} ${ix + 42.7},${iy + 40} ${ix + 10.7},${iy + 40}"/><path d="M${ix + 26.7} ${iy + 21.3}v9.3" stroke="${t.warn}" stroke-width="3.5"/><circle cx="${ix + 26.7}" cy="${iy + 35.5}" r="2" fill="${t.warn}"/>`;
    else if (state[2] === "wifi") k += `<g fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"><path d="M${ix + 15} ${iy + 30} a16 16 0 0 1 23.4 0"/><path d="M${ix + 19.5} ${iy + 34.5} a9.5 9.5 0 0 1 14.4 0"/><path d="M${ix + 12} ${iy + 12}l29.3 29.3"/></g><circle cx="${ix + 26.7}" cy="${iy + 38.7}" r="3.2" fill="${ink}"/>`;
    else k += plane(40, ty + 40, 45, 2, t.text2, t.text2);
    k += T(80, ty + 33.3, state[0], 23, 800, t.text) + T(80, ty + 60, state[1], 17, 700, t.text2);
  } else {
    const p = tp, sel = !!selP;
    const badge = t.alt ? altColor(p.alt) : t.primary;
    k += `<rect y="${ty}" width="480" height="80" fill="${t.ticket}"/>`;
    k += sel ? `<rect y="${ty}" width="480" height="4" fill="${t.selected}"/>` : `<rect y="${ty}" width="480" height="1.3" fill="${t.edge}"/>`;
    if (sel) k += `<rect x="10" y="${ty + 10}" width="60" height="60" rx="16" fill="${t.selected}"/>`;
    k += `<rect x="13.3" y="${ty + 13.3}" width="53.3" height="53.3" rx="13.3" fill="${badge}"/>` + plane(40, ty + 40, p.hdg, 1.93, o.theme === "night" ? t.ticket : "#FFFFFF", badge);
    k += T(80, ty + 33.3, p.name, 23, 800, t.text);
    if (p.from) k += `<text x="80" y="${ty + 60}" ${NUN} font-size="17" font-weight="700" fill="${t.text2}">${esc(p.from)} <tspan fill="${t.text}">→</tspan> ${esc(p.to)}</text>`;
    else k += T(80, ty + 60, p.type, 17, 700, t.text2);
    for (let y = ty + 10.7; y < ty + 70.7; y += 8) k += `<rect x="347" y="${f1(y)}" width="1.3" height="4" fill="${t.edge}"/>`;
    k += `<text x="445" y="${ty + 36}" ${NUN} font-size="29" font-weight="900" fill="${t.text}" text-anchor="end" style="font-variant-numeric:tabular-nums">${p.alt.toLocaleString("en-US")}</text>`;
    k += T(448, ty + 36, "ft", 17, 700, t.text2);
    const dist = `${p.mi.toFixed(1)} mi ${dir(p.brg)}`;
    k += T(467, ty + 60, dist, 17, 700, t.text2, "end");
    if (p.trend) {
      const cxx = 467 - dist.length * 8.3 - 12, cyy = ty + 54, kk = 9.3;
      k += `<polygon fill="${t.text}" points="${p.trend > 0 ? `${f1(cxx)},${f1(cyy - kk * 0.6)} ${f1(cxx + kk * 0.55)},${f1(cyy + kk * 0.35)} ${f1(cxx - kk * 0.55)},${f1(cyy + kk * 0.35)}` : `${f1(cxx)},${f1(cyy + kk * 0.6)} ${f1(cxx + kk * 0.55)},${f1(cyy - kk * 0.35)} ${f1(cxx - kk * 0.55)},${f1(cyy - kk * 0.35)}`}"/>`;
    }
  }
  s += `<g class="part${hl.includes("ticket") ? " hl" : ""}">${k}<rect class="ring" x="4" y="${ty + 4}" width="472" height="72" rx="12"/></g>`;
  return s;
}

/* ============================================================ the round screen (240 box) */
export type ScopeState = "scope" | "setup" | "connecting" | "address" | "boot" | "asleep";
export interface ScopeOpts {
  look?: LookId;
  state?: ScopeState;
  /** A dashed ring round one plane: a page annotation, not something the screen draws */
  sel?: string;
  tags?: boolean;
  sweep?: boolean;
  sweepAt?: number;
  range?: number;
  online?: boolean;
}

function scope(o: ScopeOpts = {}) {
  const st = o.state || "scope";
  const T = (x: number, y: number, txt: string, size: number, wt: number, col: string, extra?: string) =>
    `<text x="${x}" y="${y}" font-family="Roboto, Arial, sans-serif" font-size="${size}" font-weight="${wt}" fill="${col}" text-anchor="middle"${extra || ""}>${esc(txt)}</text>`;
  if (st === "asleep") return `<rect width="240" height="240" fill="#000"/>`;
  if (st === "boot") return `<rect width="240" height="240" fill="#000"/><text x="120" y="130" ${SLK} font-size="34" text-anchor="middle"><tspan fill="#EAFFF3">tiny</tspan><tspan fill="#1DFF86">radar</tspan></text>`;
  if (st === "setup")
    return `<rect width="240" height="240" fill="#FFD400"/>` + T(120, 66, "Wi-Fi setup", 19, 700, "#000") + T(120, 92, "1. Join network:", 13, 400, "#000") + T(120, 112, "TinyRadar-Setup", 15, 700, "#000") + T(120, 136, "2. Open in browser:", 13, 400, "#000") + T(120, 156, "tinyradar.local", 15, 700, "#000") + T(120, 176, "or 192.168.4.1", 13, 400, "#000");
  if (st === "connecting") {
    let s = `<rect width="240" height="240" fill="#000"/>`;
    for (let i = 0; i < 10; i++) {
      const a = rad(-90 - i * 36);
      s += `<circle cx="${f1(120 + 40 * Math.cos(a))}" cy="${f1(96 + 40 * Math.sin(a))}" r="5" fill="#1DFF86" opacity="${f1(1 - i * 0.086)}"/>`;
    }
    return s + T(120, 168, "Connecting to", 15, 700, "#EAFFF3") + T(120, 188, "your Wi-Fi", 15, 700, "#EAFFF3");
  }
  if (st === "address")
    return `<rect width="240" height="240" fill="#000"/><circle cx="120" cy="120" r="112" fill="none" stroke="#1DFF86" stroke-width="2"/>` + T(120, 74, o.online ? "Radar is online" : "Set your location", 16, 700, "#1DFF86") + T(120, 100, "On your phone or laptop", 12, 400, "#EAFFF3") + T(120, 116, "open", 12, 400, "#EAFFF3") + T(120, 142, "tinyradar.local", 16, 700, "#1DFF86") + T(120, 162, "or", 12, 400, "#EAFFF3") + `<rect x="78" y="168" width="84" height="14" rx="5" fill="#2b3a32"/>`;
  const L = LOOKS[o.look || "dusk"];
  const R = 120, range = o.range || 16, ppm = (0.69 * R) / range;
  const P = ([x, y]: Pt): Pt => [120 + x * ppm, 120 - y * ppm];
  let s = `<rect width="240" height="240" fill="${L.bg}"/>`;
  if (L.map) s += town(P, ppm, { town: L.map.town, water: L.map.water, road: L.map.road, strip: L.map.road });
  for (const f of [0.23, 0.45, 0.69, 0.94]) s += `<circle cx="120" cy="120" r="${f1(f * R)}" fill="none" stroke="${L.ring}" stroke-width="1.3"/>`;
  s += `<path d="M0 120H240M120 0V240" stroke="${L.ring}" stroke-width="1.1" opacity=".55"/>`;
  s += `<text x="120" y="17" font-family="Roboto, Arial, sans-serif" font-size="12" font-weight="700" fill="${L.ink}" text-anchor="middle">N</text>`;
  s += `<text x="${f1(120 + 0.69 * R * 0.74)}" y="${f1(120 + 0.69 * R * 0.74)}" font-family="Roboto, Arial, sans-serif" font-size="9" font-weight="700" fill="${L.ink}" opacity=".75">${range} mi</text>`;
  /* sweep: 6 s a turn; a 42° tail */
  let sw = "";
  for (let i = 0; i < 7; i++) {
    const a0 = rad(-6 * (i + 1)), a1 = rad(-6 * i);
    sw += `<path d="M120 120L${f1(120 + R * Math.sin(a0))} ${f1(120 - R * Math.cos(a0))}A${R} ${R} 0 0 1 ${f1(120 + R * Math.sin(a1))} ${f1(120 - R * Math.cos(a1))}Z" fill="${L.sweep}" opacity="${f1(0.3 - i * 0.04)}"/>`;
  }
  sw += `<line x1="120" y1="120" x2="120" y2="0" stroke="${L.sweep}" stroke-width="1.6"/>`;
  const start = o.sweepAt == null ? 52 : o.sweepAt;
  if (o.sweep !== false)
    s += ctx.motion
      ? `<g>${sw}<animateTransform attributeName="transform" type="rotate" from="${start} 120 120" to="${start + 360} 120 120" dur="6s" repeatCount="indefinite"/></g>`
      : `<g transform="rotate(${start} 120 120)">${sw}</g>`;
  for (const p of SKY) {
    const [x, y] = P(xy(p));
    if (Math.hypot(x - 120, y - 120) > 0.94 * R) continue;
    const col = L.plane || altColor(p.alt);
    const a = rad(p.hdg), sn = Math.sin(a), cs = Math.cos(a);
    const pt = (px: number, py: number) => f1(x + px * cs - py * sn) + "," + f1(y + px * sn + py * cs);
    s += `<polygon points="${pt(0, -6)} ${pt(4.2, 4.5)} ${pt(0, 2.4)} ${pt(-4.2, 4.5)}" fill="${col}" stroke="${L.bg}" stroke-width="1"/>`;
    if (o.tags !== false) s += `<text x="${f1(x + 7)}" y="${f1(y - 6)}" font-family="Roboto, Arial, sans-serif" font-size="8.5" font-weight="700" fill="${L.ink}" stroke="${L.bg}" stroke-width="2.4" paint-order="stroke">${p.cs}</text>`;
    if (o.sel === p.cs) s += `<circle class="tr-anno" cx="${f1(x)}" cy="${f1(y)}" r="13" fill="none" stroke-width="2.4" stroke-dasharray="4 3"/>`;
  }
  s += house(120, 120, 13, L.ink, L.bg, null);
  return s;
}

/* ============================================================ cases */
const CASES = {
  white: { face: "#F3F0E9", body: "#E7E3DA", deck: "#ECE8E0", lip: "#DAD5CA", panel: "rgba(0,0,0,.16)" },
  grey: { face: "#8A8D90", body: "#7B7E81", deck: "#83868A", lip: "#6F7275", panel: "rgba(0,0,0,.22)" },
  black: { face: "#2A2C30", body: "#1E2023", deck: "#26282C", lip: "#18191C", panel: "rgba(255,255,255,.1)" },
};
const TRIMS = { grey: "#A9AEB4", lime: "#C6D63A", blue: "#3E63D4" };
const CAPS = { red: "#D7262E", orange: "#F08A1C", blue: "#2F6FE0", green: "#2BB24C" };
export type CaseId = keyof typeof CASES;
export type TrimId = keyof typeof TRIMS;
export type CapId = keyof typeof CAPS;
type Case = (typeof CASES)[CaseId];

const rivet = (x: number, y: number, trim: string) => `<circle cx="${x}" cy="${y}" r="3.1" fill="${trim}" stroke="${INK}" stroke-width="1.1"/>`;
function scale(x0: number, x1: number, y: number, trim: string) {
  let d = `M${x0} ${y}H${x1}`;
  const step = (x1 - x0) / 12;
  for (let i = 0; i <= 12; i++) {
    const h = i === 6 ? 10 : i % 2 ? 4.5 : 6.5;
    d += `M${f1(x0 + i * step)} ${y}v-${h}`;
  }
  return `<path d="${d}" fill="none" stroke="${trim}" stroke-width="2.2" stroke-linecap="square"/>`;
}
function keyboard(x: number, y: number, w: number, h: number) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#2a2d31" stroke="${INK}" stroke-width="1.2"/>`;
  const cols = 11, rows = 3, kw = (w - 4) / cols, kh = (h - 3) / rows;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const col = r === 2 && (c === 0 || c === 1) ? "#D7262E" : r === 0 && c > 8 ? "#F4C430" : "#c9cdd2";
      s += `<rect x="${f1(x + 2 + c * kw + 0.4)}" y="${f1(y + 1.5 + r * kh + 0.4)}" width="${f1(kw - 0.8)}" height="${f1(kh - 0.8)}" rx=".5" fill="${col}"/>`;
    }
  return s;
}
function body(c: Case, w: number, trim: string, wordmark: boolean) {
  // deck, lip, body front, floor shadow (shared by both cases)
  let s = `<ellipse cx="${w / 2}" cy="246" rx="${w / 2 - 6}" ry="5" fill="#000" opacity=".18"/>`;
  s += `<polygon points="12,184 ${w - 12},184 ${w - 4},197 4,197" fill="${c.deck}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  s += `<rect x="4" y="197" width="${w - 8}" height="7" fill="${c.lip}" stroke="${INK}" stroke-width="2.5"/>`;
  s += `<path d="M8 204H${w - 8}V238a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5Z" fill="${c.body}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  if (wordmark) {
    const x = w / 2 - 44;
    s += `<g fill="${trim}"><circle cx="${x}" cy="223" r="7.5"/><rect x="${x - 5}" y="226" width="10" height="5" rx="1"/></g><g fill="${c.body}"><circle cx="${x - 2.8}" cy="222.5" r="2"/><circle cx="${x + 2.8}" cy="222.5" r="2"/></g>`;
    s += `<text x="${x + 11}" y="229" ${SLK} font-size="15" fill="${trim}">tinyradar</text>`;
  }
  return s;
}
function wrap(w: number, h: number, inner: string, label: string, cls: string, x0 = 0) {
  return `<svg class="tr-dev ${cls}" viewBox="${x0} 0 ${w} ${h}" ${label === "" ? 'aria-hidden="true"' : `role="img" aria-label="${esc(label)}"`}>${inner}</svg>`;
}

export type RoundPart = "screen" | "ring" | "button" | "usb";
export interface RoundOpts {
  case?: CaseId;
  trim?: TrimId;
  cap?: CapId;
  /** beam = following the sweep, glow = all lit, off, or 8 colours */
  leds?: "beam" | "off" | "glow" | (string | null)[];
  scope?: ScopeOpts;
  cable?: boolean;
  hl?: RoundPart[];
  wordmark?: boolean;
  label?: string;
}

export const ROUND_LABEL = "tinyradar round: a cabinet with a round radar screen inside a ring of eight lights, a range button and a tiny keyboard on its desk";
export const TOUCH_LABEL = "tinyradar touch: the same cabinet, wider, with a touch screen showing a map with planes and a ticket for one flight along the bottom";

function round(o: RoundOpts = {}) {
  const c = CASES[o.case || "white"], trim = TRIMS[o.trim || "grey"], cap = CAPS[o.cap || "red"];
  const hl = o.hl || [];
  const W = 200, cx = 100, cy = 88;
  let s = "";
  if (o.cable) s += `<path d="M150 214 C 176 214, 192 226, 198 250" fill="none" stroke="#1b1d20" stroke-width="5" stroke-linecap="round"/>`;
  s += body(c, W, trim, o.wordmark !== false);
  s += `<path d="M22 184V20a12 12 0 0 1 12-12h132a12 12 0 0 1 12 12v164Z" fill="${c.face}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M28 181V23a9 9 0 0 1 9-9h126a9 9 0 0 1 9 9v158" fill="none" stroke="${c.panel}" stroke-width="1.2"/>`;
  ([[33, 19], [167, 19], [33, 172], [167, 172], [47, 36], [153, 36], [47, 140], [153, 140]] as Pt[]).forEach(([x, y]) => (s += rivet(x, y, trim)));
  s += scale(56, 144, 168, trim);
  /* the light ring: 8 lights behind the inlaid ring (led_ring.h, kLedRingCount = 8) */
  const leds = o.leds || "beam";
  const ledCols = Array.isArray(leds) ? leds : Array(8).fill(leds === "off" ? null : "#1DFF86");
  const glowId = uid("gl");
  s += `<defs><filter id="${glowId}" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3.2"/></filter></defs>`;
  let ring = `<circle cx="${cx}" cy="${cy}" r="62" fill="none" stroke="${trim}" stroke-width="6.5"/><circle cx="${cx}" cy="${cy}" r="65.5" fill="none" stroke="${INK}" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="58.5" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  for (let i = 0; i < 8; i++) {
    const a = rad(i * 45), lx = f1(cx + 62 * Math.sin(a)), ly = f1(cy - 62 * Math.cos(a)), col = ledCols[i];
    if (!col) {
      ring += `<circle cx="${lx}" cy="${ly}" r="3" fill="#2b2f33" stroke="${INK}" stroke-width=".8"/>`;
      continue;
    }
    const start = o.scope && o.scope.sweepAt != null ? o.scope.sweepAt : 52;
    const behind = (((start - i * 45) % 360) + 360) % 360;
    let anim = "", op = 1;
    if (leds === "beam") {
      const tp = ((360 - behind) % 360) / 60;
      if (ctx.motion) anim = `<animate attributeName="opacity" values="1;.16;.16" keyTimes="0;.4;1" dur="6s" begin="${f1(tp - 6)}s" repeatCount="indefinite"/>`;
      else op = f1(Math.max(0.16, 1 - behind / 144));
    }
    ring += `<g opacity="${op}"><circle cx="${lx}" cy="${ly}" r="8" fill="${col}" opacity=".8" filter="url(#${glowId})"/><circle cx="${lx}" cy="${ly}" r="3.2" fill="${col}" stroke="${INK}" stroke-width=".8"/><circle cx="${lx}" cy="${ly}" r="1.3" fill="#fff" opacity=".85"/>${anim}</g>`;
  }
  s += `<g class="part${hl.includes("ring") ? " hl" : ""}">${ring}<circle class="ring" cx="${cx}" cy="${cy}" r="73"/></g>`;
  const cl = uid("sc");
  s += `<circle cx="${cx}" cy="${cy}" r="56" fill="#111316" stroke="${INK}" stroke-width="2"/>`;
  s += `<g class="part${hl.includes("screen") ? " hl" : ""}"><defs><clipPath id="${cl}"><circle cx="120" cy="120" r="120"/></clipPath></defs><svg x="${cx - 49}" y="${cy - 49}" width="98" height="98" viewBox="0 0 240 240"><g clip-path="url(#${cl})">${scope(o.scope)}</g></svg><circle class="ring" cx="${cx}" cy="${cy}" r="54"/></g>`;
  /* deck: range button (left), keyboard (right) */
  s += `<g class="part${hl.includes("button") ? " hl" : ""}"><polygon points="44,186 72,186 76,190 72,194 44,194 40,190" fill="#9aa0a6" stroke="${INK}" stroke-width="1.1"/><ellipse cx="58" cy="190" rx="8" ry="3.6" fill="${cap}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="56" cy="189" rx="3.2" ry="1.2" fill="#fff" opacity=".5"/><ellipse class="ring" cx="58" cy="190" rx="22" ry="11"/></g>`;
  s += keyboard(106, 186.5, 54, 8);
  if (o.cable) s += `<g class="part${hl.includes("usb") ? " hl" : ""}"><rect class="ring" x="150" y="204" width="50" height="46" rx="10"/></g>`;
  const label = o.label != null ? o.label : ROUND_LABEL;
  return o.cable ? wrap(W + 8, 252, s, label, "tr-round") : wrap(W, 252, s, label, "tr-round");
}

export type TouchPart = "screen" | "usb";
export interface TouchOpts {
  case?: CaseId;
  trim?: TrimId;
  win?: WinOpts;
  cable?: boolean;
  hl?: TouchPart[];
  label?: string;
}

function touch(o: TouchOpts = {}) {
  const c = CASES[o.case || "white"], trim = TRIMS[o.trim || "grey"];
  const hl = o.hl || [];
  const W = 320;
  let s = "";
  if (o.cable) s += `<path d="M10 222 C -6 222, -14 232, -20 252" fill="none" stroke="#1b1d20" stroke-width="5" stroke-linecap="round"/><rect x="2" y="217" width="10" height="9" rx="2" fill="#3a3d42" stroke="${INK}" stroke-width="1.2"/>`;
  s += body(c, W, trim, false);
  s += `<path d="M12 184V20a12 12 0 0 1 12-12h272a12 12 0 0 1 12 12v164Z" fill="${c.face}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M18 181V23a9 9 0 0 1 9-9h266a9 9 0 0 1 9 9v158" fill="none" stroke="${c.panel}" stroke-width="1.2"/>`;
  ([[24, 19], [296, 19], [24, 172], [296, 172], [26, 96], [294, 96]] as Pt[]).forEach(([x, y]) => (s += rivet(x, y, trim)));
  s += `<rect x="46" y="11" width="228" height="157" rx="17" fill="none" stroke="${trim}" stroke-width="6"/><rect x="42.5" y="7.5" width="235" height="164" rx="20" fill="none" stroke="${INK}" stroke-width="1.1"/><rect x="49.5" y="14.5" width="221" height="150" rx="14" fill="none" stroke="${INK}" stroke-width="1.1"/>`;
  s += `<rect x="54" y="18" width="212" height="142" rx="10" fill="#111316" stroke="${INK}" stroke-width="2"/>`;
  s += scale(112, 208, 180, trim);
  const cl = uid("ts");
  s += `<g class="part${hl.includes("screen") ? " hl" : ""}"><defs><clipPath id="${cl}"><rect width="480" height="320" rx="6"/></clipPath></defs><svg x="61" y="24" width="198" height="132" viewBox="0 0 480 320"><g clip-path="url(#${cl})">${win(o.win)}</g></svg><rect class="ring" x="40" y="4" width="240" height="172" rx="22"/></g>`;
  /* deck: wordmark insert (left), keyboard (right): enclosure/cyd35 ASSEMBLY steps 1-2 */
  s += `<rect x="40" y="186.5" width="76" height="8" rx="1.5" fill="#16171a" stroke="${INK}" stroke-width="1.2"/><text x="78" y="193.4" ${SLK} font-size="7.4" fill="#fff" text-anchor="middle">tinyradar</text>`;
  s += keyboard(204, 186.5, 62, 8);
  if (o.cable) s += `<g class="part${hl.includes("usb") ? " hl" : ""}"><rect class="ring" x="-22" y="206" width="42" height="44" rx="10"/></g>`;
  const label = o.label != null ? o.label : TOUCH_LABEL;
  return o.cable ? wrap(W + 28, 252, s, label, "tr-touch", -28) : wrap(W, 252, s, label, "tr-touch");
}

/* ---- standalone screens (screen keys, steps, cards) */
function winSvg(o: WinOpts = {}, label?: string) {
  const cl = uid("ws");
  return `<svg class="tr-scr tr-scr-win" viewBox="0 0 480 320" ${label === "" ? 'aria-hidden="true"' : `role="img" aria-label="${esc(label || "The touch radar's screen")}"`}><defs><clipPath id="${cl}"><rect width="480" height="320" rx="10"/></clipPath></defs><g clip-path="url(#${cl})">${win(o)}</g></svg>`;
}
function scopeSvg(o: ScopeOpts = {}, label?: string) {
  const cl = uid("ss");
  return `<svg class="tr-scr tr-scr-round" viewBox="0 0 240 240" ${label === "" ? 'aria-hidden="true"' : `role="img" aria-label="${esc(label || "The round radar's screen")}"`}><defs><clipPath id="${cl}"><circle cx="120" cy="120" r="120"/></clipPath></defs><g clip-path="url(#${cl})">${scope(o)}</g></svg>`;
}

/* ---- a phone on the radar's own setup page (wifi_setup.cpp words) */
export type PhoneState = "camera" | "pick" | "saved" | "local" | "settings";
function phone(o: { state?: PhoneState; label?: string } = {}) {
  const st = o.state || "pick";
  const W = 150, H = 300;
  const T = (x: number, y: number, t: string, sz: number, wt: number, col: string, anc?: string) =>
    `<text x="${x}" y="${y}" font-family="Roboto, system-ui, sans-serif" font-size="${sz}" font-weight="${wt}" fill="${col}"${anc ? ` text-anchor="${anc}"` : ""}>${esc(t)}</text>`;
  let s = `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="22" fill="#0e0f12" stroke="${INK}" stroke-width="3"/>`;
  s += `<rect x="9" y="9" width="${W - 18}" height="${H - 18}" rx="16" fill="${st === "camera" ? "#3a3f46" : "#030605"}"/>`;
  s += `<rect x="55" y="14" width="40" height="9" rx="4.5" fill="#000"/>`;
  if (st === "camera") {
    s += `<g transform="translate(35 105)">${qr(0, 0, 80, 3, "#182431")}</g>`;
    s += `<path d="M30 100v-10h10M110 90h10v10M120 190v10h-10M40 200H30v-10" fill="none" stroke="#FFD400" stroke-width="3"/>`;
    s += `<rect x="16" y="40" width="118" height="40" rx="10" fill="rgba(245,245,247,.95)"/>` + T(26, 56, "Wi-Fi QR code", 8.5, 500, "#6b7280") + T(26, 70, "Join “TinyRadar-Setup”", 10, 700, "#111");
    s += `<circle cx="75" cy="262" r="16" fill="#fff" stroke="#9ca3af" stroke-width="3"/>`;
  } else {
    s += `<text x="20" y="52" ${SLK} font-size="20"><tspan fill="#EAFFF3">tiny</tspan><tspan fill="#1DFF86">radar</tspan></text>`;
    if (st === "pick") {
      s += T(20, 72, "Pick your home Wi-Fi and", 8.5, 400, "#8FAA9B") + T(20, 83, "type its password.", 8.5, 400, "#8FAA9B");
      ["Your home Wi-Fi", "Next door", "Another network"].forEach((nm, i) => {
        const y = 96 + i * 30;
        s += `<rect x="18" y="${y}" width="114" height="25" rx="6" fill="${i === 0 ? "#0D1813" : "#08100C"}" stroke="${i === 0 ? "#1DFF86" : "#1F3A2B"}" stroke-width="1.2"/>` + T(27, y + 16, nm, 9, i === 0 ? 700 : 400, "#EAFFF3");
      });
      s += `<rect x="18" y="190" width="114" height="25" rx="6" fill="#08100C" stroke="#1F3A2B" stroke-width="1.2"/>` + T(27, 206, "Password ••••••••", 9, 400, "#8FAA9B");
      s += `<rect x="18" y="224" width="114" height="28" rx="7" fill="#1DFF86"/>` + T(75, 242, "Connect my radar", 10, 700, "#030605", "middle");
    } else if (st === "saved") {
      s += `<circle cx="75" cy="122" r="22" fill="#1DFF86"/><path d="M64 122l8 8 15-16" fill="none" stroke="#030605" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += T(75, 170, "Saved!", 16, 700, "#EAFFF3", "middle") + T(75, 190, "Your radar is joining", 8.5, 400, "#8FAA9B", "middle") + T(75, 201, "your Wi-Fi now, and this", 8.5, 400, "#8FAA9B", "middle") + T(75, 212, "setup network will disappear.", 8.5, 400, "#8FAA9B", "middle");
    } else if (st === "settings") {
      s += T(20, 74, "Settings", 12, 700, "#EAFFF3");
      ["Location", "Radar screen", "Sleep", "This page", "Updates", "Wi-Fi", "About and help"].forEach((nm, i) => {
        const y = 84 + i * 26;
        s += `<rect x="18" y="${y}" width="114" height="21" rx="6" fill="#08100C" stroke="#1F3A2B" stroke-width="1.2"/>` + T(27, y + 14, nm, 9, 500, "#EAFFF3");
      });
    } else {
      s += T(20, 72, "Where is your radar?", 10, 700, "#EAFFF3");
      s += `<rect x="18" y="84" width="114" height="90" rx="8" fill="#0D1813" stroke="#1F3A2B"/><circle cx="75" cy="129" r="5" fill="#1DFF86"/><circle cx="75" cy="129" r="14" fill="none" stroke="#1DFF86" stroke-opacity=".5"/>`;
      s += `<rect x="18" y="184" width="114" height="28" rx="7" fill="#1DFF86"/>` + T(75, 202, "Use this spot", 10, 700, "#030605", "middle");
    }
  }
  return `<svg class="tr-phone" viewBox="0 0 ${W} ${H}" ${o.label === "" ? 'aria-hidden="true"' : `role="img" aria-label="${esc(o.label || "A phone")}"`}>${s}</svg>`;
}

/* ---- marks: shape tells round from touch (never colour alone) */
export type DeviceId = "round" | "touch";
function mark(id: DeviceId) {
  if (id === "touch")
    return `<svg class="tr-dm" viewBox="0 0 24 20" aria-hidden="true"><rect x="1.2" y="2.2" width="21.6" height="15.6" rx="3.4" fill="#0a0a0a"/><rect x="3.2" y="4.2" width="17.6" height="8.4" rx="1.4" fill="#EFE7D6"/><path d="M3.2 12.6h17.6v2a1.4 1.4 0 0 1-1.4 1.4H4.6a1.4 1.4 0 0 1-1.4-1.4z" fill="#FFF7EF"/><rect x="4.6" y="13.4" width="2.4" height="1.8" rx=".5" fill="#006DFF"/><path d="M12 6.4l1.1 2.2-1.1-.5-1.1.5z" fill="#006DFF"/></svg>`;
  return `<svg class="tr-dm" viewBox="0 0 24 20" aria-hidden="true"><circle cx="12" cy="10" r="9" fill="#0a0a0a"/><circle cx="12" cy="10" r="7" fill="#06140d"/><path d="M12 10L12 3a7 7 0 0 1 5.6 2.8z" fill="#1DFF86" opacity=".75"/><circle cx="12" cy="10" r="3.6" fill="none" stroke="#1DFF86" stroke-opacity=".55" stroke-width=".9"/><circle cx="15.2" cy="7.2" r="1.3" fill="#1DFF86"/></svg>`;
}

/** The pure string drawings, for Node (share cards) and the wrappers below. */
export const TR = { round, touch, win: winSvg, scope: scopeSvg, phone, mark };

/* ============================================================ React wrappers */

function useArtCtx() {
  const pre = "tr" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [motionOn] = useMotion();
  const still = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("still");
  return { pre, motion: motionOn && !still };
}

function Svg({ html, className, style }: { html: string; className?: string; style?: CSSProperties }) {
  return <span className={className ? `tr-art ${className}` : "tr-art"} style={style} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** The round radar. `label=""` = decorative. */
export function RoundArt({ className, style, ...o }: RoundOpts & { className?: string; style?: CSSProperties }) {
  const c = useArtCtx();
  return <Svg className={className} style={style} html={withArt(c.pre, c.motion, () => round(o))} />;
}

/** The touch radar. `label=""` = decorative. */
export function TouchArt({ className, style, ...o }: TouchOpts & { className?: string; style?: CSSProperties }) {
  const c = useArtCtx();
  return <Svg className={className} style={style} html={withArt(c.pre, c.motion, () => touch(o))} />;
}

/** Either radar, by id. */
export function DeviceArt({ id, round: ro, touch: to, label, className }: { id: DeviceId; round?: RoundOpts; touch?: TouchOpts; label?: string; className?: string }) {
  return id === "round" ? <RoundArt {...ro} label={label ?? ro?.label} className={className} /> : <TouchArt {...to} label={label ?? to?.label} className={className} />;
}

/** The touch screen alone, 480x320. */
export function TouchScreen({ label, className, ...o }: WinOpts & { label?: string; className?: string }) {
  const c = useArtCtx();
  return <Svg className={className} html={withArt(c.pre, c.motion, () => winSvg(o, label))} />;
}

/** The round screen alone, 240x240. */
export function RoundScope({ label, className, ...o }: ScopeOpts & { label?: string; className?: string }) {
  const c = useArtCtx();
  return <Svg className={className} html={withArt(c.pre, c.motion, () => scopeSvg(o, label))} />;
}

/** A phone on the radar's own page. */
export function PhoneArt({ state, label = "", className }: { state: PhoneState; label?: string; className?: string }) {
  return <Svg className={className} html={phone({ state, label })} />;
}

/** The 24x20 mark: a round scope, or a wide screen with a ticket. */
export function DeviceMark({ id, className }: { id: DeviceId; className?: string }) {
  return <Svg className={className ? `tr-dmw ${className}` : "tr-dmw"} html={mark(id)} />;
}
