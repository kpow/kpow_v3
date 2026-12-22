// Glizzy section drawings (ported from docs/comps/glizzy-section/art.js).
// Pure functions returning SVG strings, plus <Draw> to put one on the page.
// No six-pointed figures: plates are 12-fold, 8-fold or spirals; the marker has 12 dots.
import type { CSSProperties } from "react";

export const MEDIA = "/glizzy-media";

export interface PendantOpts {
  screen?: string;
  back?: boolean;
  hl?: string;
  label?: string;
  dim?: boolean;
}

let uid = 0;
export const DRIFT = ["#32D0F4", "#51AEFF", "#788DFF", "#A273FF", "#CA64F4", "#ED62D1", "#FF6DA6", "#FF8577", "#FFA44B"];
const grad = (id: string) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${DRIFT.map((c, i) => `<stop offset="${i / 8}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const f = (n: number) => +n.toFixed(2);

/* Lace plates, drawn on a 400 x 400 box centred on 200,200. */
export function lace(kind: string = "rosette"): string {
  const id = "gzd" + uid++, c = 200, out = [];
  if (kind === "rosette") {            // 12-fold: 12 circles through the centre, 2 rings of 24 arcs, rims
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; out.push(`<circle cx="${f(c + 90 * Math.cos(a))}" cy="${f(c + 90 * Math.sin(a))}" r="90"/>`); }
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; out.push(`<circle cx="${f(c + 150 * Math.cos(a))}" cy="${f(c + 150 * Math.sin(a))}" r="45"/>`); }
    [90, 180, 195].forEach(r => out.push(`<circle cx="${c}" cy="${c}" r="${r}"/>`));
  } else if (kind === "web") {         // 8-fold web: spokes, rings, petal arcs
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; out.push(`<line x1="${c}" y1="${c}" x2="${f(c + 196 * Math.cos(a))}" y2="${f(c + 196 * Math.sin(a))}"/>`); }
    [40, 80, 120, 160, 196].forEach(r => out.push(`<circle cx="${c}" cy="${c}" r="${r}"/>`));
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; out.push(`<circle cx="${f(c + 120 * Math.cos(a))}" cy="${f(c + 120 * Math.sin(a))}" r="40"/>`); }
  } else {                              // spiral: 12 log-spiral arms each way
    for (const s of [1, -1]) for (let k = 0; k < 12; k++) {
      let d = ""; for (let i = 0; i <= 40; i++) { const r = 6 * Math.exp(i * .089), a = k * Math.PI / 6 + s * i * .1; d += (i ? "L" : "M") + f(c + r * Math.cos(a)) + " " + f(c + r * Math.sin(a)); }
      out.push(`<path d="${d}"/>`);
    }
    out.push(`<circle cx="${c}" cy="${c}" r="196"/>`);
  }
  return `<svg viewBox="0 0 400 400" aria-hidden="true"><defs>${grad(id)}</defs><g fill="none" stroke="url(#${id})" stroke-width="1" vector-effect="non-scaling-stroke">${out.join("")}</g></svg>`;
}

/* 12-dot section marker */
export const marker = (): string => `<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="#6B7385">${Array.from({length: 12}, (_, k) => { const a = k * Math.PI / 6; return `<circle cx="${f(14 + 11 * Math.cos(a))}" cy="${f(14 + 11 * Math.sin(a))}" r="1.5"/>`; }).join("")}</g></svg>`;

/* Brand glyph: a tiny 8-fold mandala in the drift */
export function mark(): string {
  const id = "gzm" + uid++;
  const p = Array.from({length: 8}, (_, k) => `<ellipse cx="16" cy="8.5" rx="2.6" ry="6.5" transform="rotate(${k * 45} 16 16)"/>`).join("");
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><defs>${grad(id)}</defs><circle cx="16" cy="16" r="15" fill="#000" stroke="url(#${id})" stroke-width="1.5"/><g fill="none" stroke="url(#${id})" stroke-width="1.3">${p}</g><circle cx="16" cy="16" r="2.2" fill="#3DE8FF"/></svg>`;
}

/* The pendant, top-down. o.screen = image URL for the glass, o.back = the skull-lid side,
   o.hl = "button" rings the flap. Lime case ring, dark bezel, black glass, cord loop at 12. */
export function pendant(o: PendantOpts = {}): string {
  const id = "gzp" + uid++;
  const glass = o.back ? "" : o.screen
    ? `<clipPath id="${id}c"><circle cx="100" cy="128" r="70"/></clipPath><image href="${o.screen}" x="30" y="58" width="140" height="140" clip-path="url(#${id}c)" preserveAspectRatio="xMidYMid slice"${o.dim ? ' opacity=".35"' : ""}/>`
    : "";
  const back = o.back ? `
    <circle cx="100" cy="128" r="74" fill="#A9C91A"/><circle cx="100" cy="128" r="74" fill="none" stroke="#7E9612" stroke-width="2"/>
    <circle cx="100" cy="128" r="60" fill="none" stroke="#7E9612" stroke-width="1.5" stroke-dasharray="3 5"/>
    <path d="M86 92h28v26a14 14 0 0 1-28 0z" fill="#B9DA1C" stroke="#6E840F" stroke-width="2"/>
    <g fill="#1A1C20" opacity=".55"><circle cx="93" cy="150" r="5"/><circle cx="107" cy="150" r="5"/><path d="M94 160h12l-2 8h-8z"/></g>
    ${o.hl === "button" ? `<path d="M80 86h40v32a20 20 0 0 1-40 0z" fill="none" stroke="#3DE8FF" stroke-width="2.5" stroke-dasharray="5 4"/>` : ""}` : `
    <circle cx="100" cy="128" r="80" fill="#1A1C20"/><circle cx="100" cy="128" r="71" fill="#000"/>${glass}
    <circle cx="100" cy="128" r="71" fill="none" stroke="rgba(255,255,255,.08)"/>
    <path d="M52 86a64 64 0 0 1 40-26" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2" stroke-linecap="round"/>`;
  return `<svg class="gz-dev" viewBox="0 0 200 236" role="img" aria-label="${o.label || "Glizzy pendant"}"><defs>
    <linearGradient id="${id}g" x1=".15" y1=".1" x2=".85" y2=".95"><stop offset="0" stop-color="#E6FF7A"/><stop offset=".45" stop-color="#C9EE1F"/><stop offset="1" stop-color="#8FAF10"/></linearGradient></defs>
    <path d="M92 0v24M108 0v24" stroke="#3A3F4A" stroke-width="3" stroke-linecap="round"/>
    <circle cx="100" cy="30" r="12" fill="none" stroke="url(#${id}g)" stroke-width="7"/>
    <circle cx="100" cy="128" r="94" fill="url(#${id}g)"/>
    <path d="M38 196a94 94 0 0 0 124 0a90 90 0 0 1-124 0z" fill="#7E9612" opacity=".55"/>
    ${back}
    <rect x="90" y="219" width="20" height="5" rx="2.5" fill="#1A1C20"/>
  </svg>`;
}

/** Real sizes in millimetres. `box` is what a drawing's 200-unit viewBox width stands for, so giving each
 *  one that many mm of width shows the three glasses at their true relative size. */
export const DEVICE_MM = {
  pendant: { box: 46.3, glass: [32.4, 32.4] },
  slab: { box: 46.3, glass: [27.9, 32.6] },
  medallion: { box: 54.3, glass: [44.5, 44.5] },
} as const;

interface BoardOpts {
  screen?: string;
  soon?: boolean;
  label?: string;
}

/* The medallion (1.75C). o.soon = the dashed "not out yet" outline; otherwise a plain dark bezel
   (no case: there are no medallion case files). TODO(asset): a 1.75C photo once the shoot happens. */
export const medallion = (o: BoardOpts = {}): string => {
  const id = "gzmc" + uid++;
  const glass = o.screen ? `<clipPath id="${id}"><circle cx="100" cy="128" r="82"/></clipPath><image href="${o.screen}" x="18" y="46" width="164" height="164" clip-path="url(#${id})"/>` : "";
  return o.soon
    ? `<svg class="gz-dev" viewBox="0 0 200 236" role="img" aria-label="${o.label || "Glizzy medallion, not out yet"}">
  <circle cx="100" cy="128" r="98" fill="none" stroke="#6B7385" stroke-width="2" stroke-dasharray="7 6"/>
  <circle cx="100" cy="128" r="84" fill="#000" stroke="#6B7385" stroke-width="1.2" stroke-dasharray="3 5"/>${glass}
</svg>`
    : `<svg class="gz-dev" viewBox="0 0 200 236" role="img" aria-label="${o.label || "Glizzy medallion"}">
  <circle cx="100" cy="128" r="98" fill="#1A1C20" stroke="#3A3F4A" stroke-width="2"/>
  <circle cx="100" cy="128" r="84" fill="#000"/>${glass}
  <circle cx="100" cy="128" r="84" fill="none" stroke="rgba(255,255,255,.08)"/>
  <path d="M44 84a70 70 0 0 1 44-28" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2" stroke-linecap="round"/>
</svg>`;
};

/* The 1.69, at the pendant's scale: glass 27.9 x 32.6 mm with the panel's own 5 mm corners.
   No published case, so the same plain dark bezel as the medallion. */
export const slab = (o: BoardOpts = {}): string => {
  const id = "gzsl" + uid++;
  const box = (m: number, rest: string) => `<rect x="${f(39.7 - m)}" y="${f(57.6 - m)}" width="${f(120.6 + 2 * m)}" height="${f(140.8 + 2 * m)}" rx="${f(21.6 + m)}" ${rest}/>`;
  const glass = o.screen ? `<clipPath id="${id}">${box(0, "")}</clipPath><image href="${o.screen}" x="39.7" y="57.6" width="120.6" height="140.8" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>` : "";
  return o.soon
    ? `<svg class="gz-dev" viewBox="0 0 200 236" role="img" aria-label="${o.label || "Glizzy 1.69, not out yet"}">
  ${box(14, 'fill="none" stroke="#6B7385" stroke-width="2" stroke-dasharray="7 6"')}
  ${box(2, 'fill="#000" stroke="#6B7385" stroke-width="1.2" stroke-dasharray="3 5"')}${glass}
</svg>`
    : `<svg class="gz-dev" viewBox="0 0 200 236" role="img" aria-label="${o.label || "Glizzy 1.69"}">
  ${box(14, 'fill="#1A1C20" stroke="#3A3F4A" stroke-width="2"')}
  ${box(2, 'fill="#000"')}${glass}
  ${box(2, 'fill="none" stroke="rgba(255,255,255,.08)"')}
  <path d="M46 94V79.6a16 16 0 0 1 16-16h15" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2" stroke-linecap="round"/>
</svg>`;
};

/* Gesture tiles: pendant face, a soft finger dot, a drift trail. Wavy's kinds (stretch, spin, pinch-wavy)
   show a Wavy still; pinch (medallion only) shows the medallion's dark bezel instead of the lime case.
   The tiles are aria-hidden: the card's words carry them. */
const WAVY_STILL = MEDIA + "/screen-wavy.jpg";
export function gesture(kind: string, screen?: string): string {
  const wavy = kind === "stretch" || kind === "spin" || kind === "tap" || kind.endsWith("-wavy");
  kind = kind.replace(/-wavy$/, "");
  const id = "gzg" + uid++, scr = screen || (wavy ? WAVY_STILL : MEDIA + "/disc-ember.jpg");
  const face = `<circle cx="60" cy="60" r="56" fill="${kind === "pinch" || kind === "two" ? "#3A3F4A" : "#C9EE1F"}"/><circle cx="60" cy="60" r="49" fill="#1A1C20"/><clipPath id="${id}c"><circle cx="60" cy="60" r="44"/></clipPath>`;
  const glass = (dim?: boolean) => `<image href="${scr}" x="16" y="16" width="88" height="88" clip-path="url(#${id}c)" opacity="${dim ? .18 : .55}"/>`;
  const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" opacity=".85"/><circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#fff" stroke-opacity=".3"/>`;
  const trail = (d: string) => `<path d="${d}" fill="none" stroke="url(#${id})" stroke-width="5" stroke-linecap="round"/>`;
  let g = "";
  switch (kind) {
    case "press": g = `<circle cx="60" cy="60" r="56" fill="#A9C91A"/><path d="M48 30h24v22a12 12 0 0 1-24 0z" fill="#B9DA1C" stroke="#6E840F" stroke-width="2"/>${dot(60, 44)}<circle cx="60" cy="44" r="18" fill="none" stroke="#3DE8FF" stroke-width="1.5" stroke-dasharray="3 3"/>`; break;
    case "hold": g = `<circle cx="60" cy="60" r="56" fill="#A9C91A"/><path d="M48 30h24v22a12 12 0 0 1-24 0z" fill="#B9DA1C" stroke="#6E840F" stroke-width="2"/>${dot(60, 44)}<path d="M60 22a22 22 0 1 1-21 15" fill="none" stroke="#3DE8FF" stroke-width="3" stroke-linecap="round"/>`; break;
    case "paint": g = face + glass() + trail("M30 76C44 70 50 50 66 50S84 42 90 40") + dot(90, 40); break;
    case "throw": g = face + glass() + trail("M34 82C48 72 64 60 92 34") + dot(92, 34) + `<path d="M98 22l10-8M104 30l12-4" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`; break;
    case "turn": g = face + glass() + trail("M22 70A40 40 0 0 1 60 20") + dot(60, 20); break;
    case "tap3": g = face + glass() + dot(60, 60) + `<circle cx="60" cy="60" r="18" fill="none" stroke="#3DE8FF" stroke-opacity=".7"/><circle cx="60" cy="60" r="26" fill="none" stroke="#3DE8FF" stroke-opacity=".45"/><circle cx="60" cy="60" r="34" fill="none" stroke="#3DE8FF" stroke-opacity=".22"/>`; break;
    case "circle": g = face + glass() + trail("M60 36A24 24 0 1 1 36 60") + dot(36, 60); break;
    case "pinch": g = face + glass() + trail("M54 54L38 38") + trail("M66 66L82 82") + dot(38, 38) + dot(82, 82); break;
    case "two": g = face + glass() + trail("M47 84C44 70 44 58 47 44") + trail("M73 84C76 70 76 58 73 44") + dot(47, 42) + dot(73, 42); break;
    case "tap": g = face + glass() + dot(60, 60) + `<circle cx="60" cy="60" r="22" fill="none" stroke="#3DE8FF" stroke-opacity=".6"/>`; break;
    case "stretch": g = face + glass() + trail("M46 74L74 46") + dot(74, 46) + `<path d="M64 66l-10 10" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 4"/>`; break;
    case "spin": g = face + glass() + trail("M22 70A40 40 0 0 1 60 20") + dot(60, 20) + `<path d="M74 22a40 40 0 0 1 22 22" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 5"/>`; break;
    case "shake": g = `<g transform="rotate(-10 60 60)">${face}${glass()}</g>` + trail("M6 40q-6 20 0 40") + trail("M114 40q6 20 0 40"); break;
  }
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs>${grad(id)}</defs>${g}</svg>`;
}

type DrawProps =
  | { kind: "lace"; plate?: string }
  | { kind: "marker" }
  | { kind: "mark" }
  | ({ kind: "pendant" } & PendantOpts)
  | ({ kind: "medallion" } & BoardOpts)
  | ({ kind: "slab" } & BoardOpts)
  | { kind: "gesture"; gesture: string; screen?: string };

/** One drawing as inline SVG. The strings are built here from constants, never from input. */
export function Draw(props: DrawProps & { className?: string; style?: CSSProperties }) {
  const { className, style } = props;
  let svg = "";
  switch (props.kind) {
    case "lace": svg = lace(props.plate); break;
    case "marker": svg = marker(); break;
    case "mark": svg = mark(); break;
    case "pendant": svg = pendant(props); break;
    case "medallion": svg = medallion(props); break;
    case "slab": svg = slab(props); break;
    case "gesture": svg = gesture(props.gesture, props.screen); break;
  }
  return <span className={className} style={style} dangerouslySetInnerHTML={{ __html: svg }} />;
}
