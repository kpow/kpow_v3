// WavyGL: Wavy's Chladni plate in WebGL, the device's own maths. TypeScript copy of
// glizzy/ports/chladni/web/wavy-gl.js (the private repo; that file also runs on the
// device's phone page). Change both together. No dependencies.

export type PKey = "style" | "stretch" | "density" | "line" | "lace" | "breath" | "colour" | "hold" | "morph";
export interface Pat { m: number; n: number; s: number }
export interface WavyState {
  P: Record<PKey, number>;
  cur: number; next: number; morph: number; morphDur: number; dwell: number;
  hue: number; vib: number; t: number; rot: number; spinV: number;
  bendX: number; bendY: number; tgtX: number; tgtY: number; dragging: boolean;
  spinning: boolean; spinLift: boolean; spinAcc: number; spinVs: number;
  strikeT: number; lastStrike: number; styleFrom: number; styleMix: number;
  roll: { t: number; done: number; from: number[]; to: number[]; turn: number } | null;
  err: Record<string, number> | null;
}
/** The device's /api/live reply. */
export interface Live {
  m: number; c: number; n: number; mo: number; md: number; st: number; sf: number; sm: number; sk: number;
  h: number; vp: number; t: number; r: number; sv: number; bx: number; by: number; P: number[];
}
export interface WavyView { draw: (s: WavyState) => void; lose: () => void }

const TAU = 6.2831853, PI = 3.14159265;
export const STYLES = ["Sand", "Neon", "Aurora", "Ember", "Jewel", "Duo", "Triad", "Prism"];
const BREATH = [0, 4, 6, 8, 10, 12, 16, 20, 30, 45, 60];
const ROLLK: PKey[] = ["stretch", "density", "line", "lace", "colour"];
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const smooth01 = (t: number) => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t));
const wrap = (d: number, p: number) => d - p * Math.round(d / p);

// The 42 figures, as the device sorts them (by m^2 + n^2, stable).
export const PATS: Pat[] = [];
for (let m = 1; m <= 6; m++)
  for (let n = m + 1; n <= 7; n++) PATS.push({ m, n, s: -1 }, { m, n, s: 1 });
PATS.sort((a, b) => a.m * a.m + a.n * a.n - (b.m * b.m + b.n * b.n));

function hsv(h: number, s: number, v: number): number[] {
  h %= 256; if (h < 0) h += 256;
  const hh = (h / 256) * 6, i = Math.floor(hh), f = hh - i;
  const p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
  const c = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6];
  return [Math.floor(c[0] * 255), Math.floor(c[1] * 255), Math.floor(c[2] * 255)];
}

// One LUT entry in a style: the field (fh fs fv) under the line (lh ls lv) by g.
function styleRgb(style: number, fld: number, af: number, boost: number, g: number, hue: number): number[] {
  let fh: number, fs: number, fv: number, lh: number, ls: number, lv: number;
  switch (style) {
    case 0: fh = 150 + fld * 12; fs = 0.85; fv = 0.05 + 0.16 * af; lh = 30 + 14 * Math.sin(hue * 0.0245); ls = 0.42; lv = 1; break;
    case 1: lh = hue; ls = 0.55; lv = 1; fh = hue + 128; fs = 0.95; fv = 0.32 * af; break;
    case 2: fh = hue + fld * 52; fs = 0.9; fv = 0.1 + 0.55 * af; lh = hue + 24; ls = 0.15; lv = 1; break;
    case 3: fh = hue + fld * 26; fs = 0.8; fv = 0.4 + 0.55 * af; lh = fh; ls = 1; lv = 0.04; break;
    case 4: fh = fld >= 0 ? hue : hue + 96; fs = 1; fv = 0.18 + 0.82 * Math.sqrt(af); lh = 36; ls = 0.55; lv = 1; break;
    case 5: fh = fld >= 0 ? hue + 20 : hue + 148; fs = 0.92; fv = clamp(Math.pow(af, 1.5) * 1.15, 0, 1); lh = hue; ls = 0.06; lv = 1; break;
    case 6: { const band = Math.min(2, Math.floor((fld + 1) * 1.5));
      fh = hue + band * 85.3; fs = 1; fv = 0.45 + 0.55 * af; lh = hue + 42; ls = 0.12; lv = 1; break; }
    default: fh = hue + Math.round(fld * 3) * 32; fs = 1; fv = 0.5 + 0.5 * af; lh = fh; ls = 1; lv = 0.03; break;
  }
  const f = hsv(fh, fs, clamp(fv * boost, 0, 1)), l = hsv(lh, ls, clamp(lv * boost, 0, 1));
  return [f[0] + (l[0] - f[0]) * g, f[1] + (l[1] - f[1]) * g, f[2] + (l[2] - f[2]) * g];
}

/** A plate's state, as the device holds it. Defaults = the device's. */
export function state(): WavyState {
  return {
    P: { style: 1, stretch: 6, density: 1, line: 14, lace: 0, breath: 4, colour: 9, hold: 6, morph: 2.5 },
    cur: 0, next: 1, morph: -1, morphDur: 2.5, dwell: 0,
    hue: 0, vib: 0, t: 0, rot: 0, spinV: 0,
    bendX: 0, bendY: 0, tgtX: 0, tgtY: 0, dragging: false,
    spinning: false, spinLift: false, spinAcc: 0, spinVs: 0,
    strikeT: 99, lastStrike: -1, styleFrom: -1, styleMix: 1, roll: null,
    err: null, // mirror: corrections still to ease in (sync)
  };
}

export const target = (s: WavyState) => (s.morph >= 0 ? s.next : s.cur);
function startMorph(s: WavyState, next: number, fast?: boolean) {
  if (s.morph >= 0) s.cur = s.next;
  s.dwell = 0;
  if (next === s.cur) { s.morph = -1; return; }
  s.next = next; s.morph = 0;
  s.morphDur = fast ? Math.min(s.P.morph, 1.2) : s.P.morph;
}
export function strike(s: WavyState) {
  if (s.t - s.lastStrike < 0.333) return; // <= 3 swells a second
  s.lastStrike = s.t; s.strikeT = 0;
}
function otherFigure(s: WavyState) {
  let r = Math.floor(Math.random() * (PATS.length - 1));
  if (r >= target(s)) r++;
  return r;
}
export function newFigure(s: WavyState) { startMorph(s, otherFigure(s), true); strike(s); }
/** Glide to figure i (the menu's Figure, Back). */
export function figure(s: WavyState, i: number) { startMorph(s, i, true); }
const frand = (a: number, b: number) => a + (b - a) * Math.random();
// Roll (BOOT): a new figure, style and look values inside rails, glided over 1.5 s.
export function roll(s: WavyState) {
  startMorph(s, otherFigure(s), true);
  let st = Math.floor(Math.random() * 7);
  if (st >= Math.round(s.P.style)) st++;
  s.styleFrom = Math.round(s.P.style); s.styleMix = 0; s.P.style = st;
  const to = [
    Math.round(frand(3, 8) * 2) / 2,
    Math.round(Math.exp(frand(Math.log(0.7), Math.log(1.8))) * 10) / 10,
    Math.round(frand(8, 30) / 2) * 2,
    Math.random() < 0.6 ? 0 : Math.round(frand(0.5, 4) * 2) / 2,
    Math.round(frand(3, 24) / 3) * 3,
  ];
  s.roll = { t: 0, done: 0, from: ROLLK.map((k) => s.P[k]), to, turn: (Math.random() < 0.5 ? -1 : 1) * frand(0.3, 1.2) };
  strike(s);
}

/** Advance dt seconds. auto: sweep figures on Hold (off for a mirror: the device leads). */
export function step(s: WavyState, dt: number, auto: boolean) {
  s.t += dt; s.strikeT += dt; s.hue += s.P.colour * dt;
  const secs = BREATH[Math.round(s.P.breath)] || 0;
  if (secs > 0) { s.vib += dt / secs; if (s.vib >= 1) s.vib -= 1; }
  if (s.spinning) { // a heavy flywheel: the finger pushes it to its own speed over ~0.4 s
    if (dt > 0) s.spinVs += (s.spinAcc / dt - s.spinVs) * clamp(dt * 15, 0, 1);
    s.spinAcc = 0;
    s.spinV += (clamp(s.spinVs, -TAU, TAU) - s.spinV) * (1 - Math.exp(-dt / 0.4));
    if (s.spinLift) s.spinning = s.spinLift = false;
  } else if (s.spinV) { // let go, it coasts ~8 s
    s.spinV *= Math.exp(-dt / 8);
    if (Math.abs(s.spinV) < 0.02) s.spinV *= 0.9;
    if (Math.abs(s.spinV) < 0.002) s.spinV = 0;
  }
  s.rot += s.spinV * dt;
  if (s.roll) {
    const r = s.roll; r.t += dt;
    const m = smooth01(r.t / 1.5);
    ROLLK.forEach((k, i) => (s.P[k] = r.from[i] + (r.to[i] - r.from[i]) * m));
    s.rot += r.turn * (m - r.done); r.done = m;
    if (r.t >= 1.5) s.roll = null;
  }
  if (s.styleFrom >= 0) { s.styleMix += dt / 1.2; if (s.styleMix >= 1) { s.styleMix = 1; s.styleFrom = -1; } }
  s.rot = wrap(s.rot, TAU);
  const k = clamp(dt * (s.dragging ? 10 : 5), 0, 1);
  s.bendX += (s.tgtX - s.bendX) * k; s.bendY += (s.tgtY - s.bendY) * k;
  if (s.morph >= 0) {
    s.morph += dt / s.morphDur;
    if (s.morph >= 1) { s.cur = s.next; s.morph = -1; s.dwell = 0; }
  } else if (auto && s.P.hold < 61 && !s.dragging) {
    s.dwell += dt;
    if (s.dwell >= s.P.hold) startMorph(s, (s.cur + 1) % PATS.length);
  }
  if (s.err) { // ease a mirror's corrections in over ~0.2 s
    const e = s.err, f = 1 - Math.exp(-dt / 0.2);
    for (const key in e) {
      const d = e[key] * f;
      if (key.startsWith("P.")) s.P[key.slice(2) as PKey] += d; else (s as unknown as Record<string, number>)[key] += d;
      e[key] -= d;
    }
  }
}

// Mirror: take the device's state (GET /api/live). Discrete things snap,
// continuous ones ease in. lat = seconds since the device sampled it.
export function sync(s: WavyState, j: Live, lat: number) {
  const fig = j.c !== s.cur || j.n !== s.next || (j.mo >= 0) !== (s.morph >= 0);
  s.cur = j.c; s.next = j.n; s.morphDur = j.md;
  if (fig || Math.abs(s.morph - j.mo) > 0.15) s.morph = j.mo >= 0 ? Math.min(0.999, j.mo + lat / j.md) : -1;
  s.P.style = j.st; s.styleFrom = j.sf; s.styleMix = j.sm;
  s.strikeT = j.sk + lat;
  s.spinV = j.sv;
  const P: PKey[] = ["stretch", "density", "line", "lace", "breath", "colour", "hold", "morph"];
  const e: Record<string, number> = (s.err = s.err || {});
  const ease = (key: string, cur: number, want: number, period: number) => {
    let d = want - cur;
    if (period) d = wrap(d, period);
    e[key] = d;
  };
  ease("hue", s.hue, j.h + j.P[5] * lat, 0);
  ease("vib", s.vib, j.vp, 1);
  ease("t", s.t, j.t + lat, 0);
  ease("rot", s.rot, j.r + j.sv * lat, TAU);
  ease("bendX", s.bendX, j.bx, 0);
  ease("bendY", s.bendY, j.by, 0);
  s.tgtX = j.bx; s.tgtY = j.by;
  P.forEach((k, i) => {
    if (k === "breath" || k === "hold") s.P[k] = j.P[i];
    else ease("P." + k, s.P[k], j.P[i], 0);
  });
  // big jumps (a Reset, a long gap) snap rather than slide
  for (const key in e) if (key !== "rot" && key !== "vib" && Math.abs(e[key]) > (key === "hue" || key === "t" ? 40 : 3)) {
    if (key.startsWith("P.")) s.P[key.slice(2) as PKey] += e[key]; else (s as unknown as Record<string, number>)[key] += e[key];
    e[key] = 0;
  }
}

function lut(s: WavyState, out: Uint8Array) {
  const style = Math.round(s.P.style), sharp = s.P.line, fold = s.P.lace;
  let vib = 1;
  if (s.P.breath >= 0.5) {
    const b = 0.5 - 0.5 * Math.cos(s.vib * TAU);
    vib = 0.35 + 0.65 * b * b * (3 - 2 * b);
  }
  const st = s.strikeT < 0.1 ? s.strikeT / 0.1 : Math.exp(-(s.strikeT - 0.1) * 3);
  const boost = 1 + 0.4 * st, fe = clamp(fold * 2, 0, 1);
  for (let i = 0; i < 256; i++) {
    let u = (i - 128) / 64;
    if (fe > 0) u += (2 * Math.sin(u * (0.6 + fold) * 1.5708) - u) * fe;
    const g = Math.exp(-u * u * sharp * 0.6);
    const fld = clamp(u * vib, -2, 2) * 0.5, af = Math.abs(fld);
    let c = styleRgb(style, fld, af, boost, g, s.hue);
    if (s.styleFrom >= 0 && s.styleMix < 1) {
      const c0 = styleRgb(s.styleFrom, fld, af, boost, g, s.hue), m = s.styleMix;
      c = [c0[0] + (c[0] - c0[0]) * m, c0[1] + (c[1] - c0[1]) * m, c0[2] + (c[2] - c0[2]) * m];
    }
    out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = 255;
  }
}

const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec4 uA,uB;uniform vec2 uS,uW,uR,uRes;uniform float uPx;uniform sampler2D uLut;
float fig(vec2 q,vec4 k,float s){return cos(${PI}*k.x*q.x)*cos(${PI}*k.y*q.y)+s*cos(${PI}*k.z*q.x)*cos(${PI}*k.w*q.y);}
void main(){
vec2 x=vec2(gl_FragCoord.x/uRes.x-.5,.5-gl_FragCoord.y/uRes.y);
vec2 q=vec2(uR.x*x.x-uR.y*x.y,uR.y*x.x+uR.x*x.y);
float F=uW.x*fig(q,uA,uS.x)+uW.y*fig(q,uB,uS.y);
float i=clamp(128.+F*64.,0.,255.);
vec3 c=texture2D(uLut,vec2((i+.5)/256.,.5)).rgb;
float a=clamp((.5-length(x))/uPx+.5,0.,1.);
gl_FragColor=vec4(c*a,1.);
}`;

/** A WebGL view on a canvas. Returns null without WebGL. */
export function view(canvas: HTMLCanvasElement): WavyView | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const sh = (t: number, src: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const U: Record<string, WebGLUniformLocation | null> = {};
  ["uA", "uB", "uS", "uW", "uR", "uRes", "uPx", "uLut"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.uniform1i(U.uLut, 0);
  const L = new Uint8Array(1024);
  return {
    draw(s: WavyState) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      const warp = s.P.stretch, d = s.P.density;
      const bx = (s.bendX + 0.15 * Math.sin(s.t * 0.31)) * warp;
      const by = (-s.bendY + 0.15 * Math.sin(s.t * 0.23 + 1)) * warp;
      let wa = 1, wb = 0;
      if (s.morph >= 0) { const mm = smooth01(s.morph); wa = Math.cos(mm * 1.5708); wb = Math.sin(mm * 1.5708); }
      const A = PATS[s.cur] || PATS[0], B = PATS[s.next] || PATS[1];
      gl.uniform4f(U.uA, (A.m + bx) * d, (A.n + by) * d, (A.n + bx) * d, (A.m + by) * d);
      gl.uniform4f(U.uB, (B.m + bx) * d, (B.n + by) * d, (B.n + bx) * d, (B.m + by) * d);
      gl.uniform2f(U.uS, A.s, B.s);
      gl.uniform2f(U.uW, wa, wb);
      gl.uniform2f(U.uR, Math.cos(-s.rot), Math.sin(-s.rot));
      gl.uniform2f(U.uRes, w, h);
      gl.uniform1f(U.uPx, 1.2 / w);
      lut(s, L);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, L);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    lose() { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); },
  };
}

/** Glass gestures on a canvas, as the device reads them: drag inside bends
 *  (springs back), a drag from the outer ring spins (a flywheel), tap = strike. */
export function touch(canvas: HTMLCanvasElement, s: WavyState) {
  let id: number | null = null, x0 = 0, y0 = 0, t0 = 0, moved = false, a0 = 0;
  const local = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width]; };
  const down = (e: PointerEvent) => {
    if (id !== null) return;
    id = e.pointerId; canvas.setPointerCapture(id);
    const [x, y, w] = local(e), c = w / 2;
    x0 = x; y0 = y; t0 = performance.now(); moved = false;
    s.spinning = Math.hypot(x - c, y - c) > 0.62 * c;
    if (s.spinning) { a0 = Math.atan2(y - c, x - c); s.spinV = 0; s.spinVs = 0; s.roll = null; }
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    const [x, y, w] = local(e), c = w / 2;
    if (Math.hypot(x - x0, y - y0) > 6) moved = true;
    if (!moved) return;
    if (s.spinning) {
      const a = Math.atan2(y - c, x - c);
      s.spinAcc += wrap(a - a0, TAU); a0 = a;
    } else {
      s.dragging = true;
      s.tgtX = clamp((x - x0) / (0.3 * w), -1, 1);
      s.tgtY = clamp((y - y0) / (0.3 * w), -1, 1);
    }
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = null;
    if (!moved && performance.now() - t0 < 350) { s.spinning = false; strike(s); }
    if (s.spinning) s.spinLift = true;
    s.dragging = false; s.tgtX = s.tgtY = 0;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  return () => {
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
  };
}

/** The figure as the device names it: m · n and the sign. */
export const figName = (i: number) => { const p = PATS[i] || PATS[0]; return p.m + " · " + p.n + (p.s > 0 ? " +" : " −"); };
export const BREATH_SECS = BREATH;
