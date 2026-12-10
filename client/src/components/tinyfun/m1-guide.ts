// The tinyFun M1 build guide (kpow.xyz/tinyfun/build): a bench assembly
// traveller, one step card per step, a drawing of the board that fills in as
// parts are signed off, and per-unit progress for up to 20 units.
//
// Ported from the kFun repo's docs/hardware/build-guide-page (a standalone
// HTML page). The DOM code stays imperative on purpose: mountGuide() builds the
// markup inside `root` and returns a cleanup. Progress is server-side
// (server/routes/build-progress-routes.ts): everyone reads it, only an approved
// admin (canEdit) can change it. Step text is trusted static copy and may hold
// <em>; anything from the stored state is only ever set as .value / textContent.

const BOARD = "m1";
const N = 20;
const POLL_MS = 30_000;
const MET = "https://claude.ai/artifact/QPdT432mz8SUri133zArYU";
const SECN: Record<string, string> = { A: "Prep", B: "Solder", C: "Test on USB", D: "Battery" };

type Reading = { k: string; l: string; u: string; lo: number; hi: number };
type StepDef = {
  id: string; m: number; t: string; why: string; it: string[]; wr: string; hl: string[];
  link?: [string, string]; cmd?: string; rd?: Reading[]; opt?: 1 | number[]; lit?: 1;
};
type Step = StepDef & { sec: string; rd: Reading[]; req: boolean[] };
type Rec = { c?: boolean[]; v?: Record<string, string>; s?: string; t?: string; note?: string; r?: string };
// A unit's state is keyed by step id, plus FD: the final disposition once the
// unit is built ({r: "1".."10" rating, note, t}).
type UnitState = Record<string, Rec>;
const FD = "FD";

const DEFS: StepDef[] = [
  { id: "A0", m: 25, t: "Bench meter checks", why: "Check the bare board before anything goes on it.", link: ["Open the M1 meter checks page", MET], it: ["This board has no failed Must check on the meter page"], wr: "A failed Must check: don't solder this board. Tell Claude which check.", hl: [] },
  { id: "A1", m: 3, t: "Flash the SuperMini", why: "Flash it while it's loose: once soldered, the USB-C still works, but a fresh module needs BOOT and RESET, which are easier to reach now.", cmd: "tools/pio-locked.sh run -e m1 -t upload", it: ["SuperMini on USB: hold BOOT, tap RESET, let go of BOOT", "Upload the m1 firmware (Claude runs the command above)", "Tap RESET so it boots the new firmware"], wr: "Upload can't find the port: replug, enter download mode again. Upload worked but nothing changes: tap RESET (a fresh module stays in download mode).", hl: ["SM"] },
  { id: "A2", m: 5, t: "Swap the charger's R3 for 4.7k", why: 'R3 (RPROG, marked "122" = 1.2 kΩ) sets the charge current. 4.7k gives about 255 mA instead of 1 A, which suits the small cell.', it: ['Find R3 beside the TP4056 chip, marked "122"', "Blob it off with a loaded iron tip (wreck it if needed, keep off the chip), then check its pads aren't bridged", 'Fit a 4.7k (through-hole "4k7" or SMD "472") from the PROG pad (beeps to chip pin 2) to GND, body glued flat'], rd: [{ k: "r3", l: "Chip pin 2 to IN− (in-circuit, 20k range)", u: "kΩ", lo: 4.0, hi: 5.0 }], wr: "In-circuit it reads a little low (4.3 on unit 1): the chip sits in parallel. That's fine. Reads about 1.2 kΩ: the old part is still there. Reads near 0: solder bridge across the pads.", hl: ["TP"] },
  { id: "A3", m: 1, t: "Charger ground check", why: "The carrier relies on IN− and OUT− being the same ground on the module.", it: ["Meter Ω on the loose module: IN− to OUT−"], rd: [{ k: "g", l: "IN− to OUT−", u: "Ω", lo: 0, hi: 1 }], wr: "Not near 0 Ω: wrong module type. Don't fit it; tell Claude.", hl: ["TP"] },
  { id: "A4", m: 5, t: "Remove the charger's USB-C", why: "It's never used, its shell is GND (bench M6), and with it fitted the screen doesn't clear (bench M12). Safety glasses on.", it: ["Snip the shell's 4 legs with flush cutters, right at the module board", "Heat the small signal pins one at a time while lifting with tweezers. Don't pry", "Wick the pads flat, no bumps", "Beep: IN+ hole to IN− hole stays silent", "Beep: IN+ hole to chip pin 4 (VCC) beeps", "Beep: IN− hole to chip pin 3 (GND) beeps"], wr: "A torn USB-side trace is fine if the 3 beep checks pass (unit 1 did exactly that). IN+ to VCC silent: the IN+ trace is cut; bridge it with a short wire, then beep again.", hl: ["TP"] },
  { id: "B1", m: 1, t: "Front parts are on", why: "The 5 buttons, D1 and 6 small parts came factory-fitted from JLC.", it: ["D1's band points toward the screen end", "5 buttons and 6 small parts present (meter checks B1–B3)"], wr: "D1 backwards pushes USB 5 V into the cell. Reflow it before going on.", hl: ["D1", "SMD"] },
  { id: "B2", m: 8, t: "Solder the SuperMini (back)", why: "18 castellated pads. Every button trace runs underneath it, so check the board passed meter check B14 or plan on C3 to find a broken one.", it: ["Kapton over every bare pad on the SuperMini's underside: B+/B− and the extra GPIO pads (unused; B+ can be live on USB). Keep it ~1 mm clear of the edge half-holes", "Lay it on the back footprint, chip side out, USB-C 1.2 mm past the bottom edge", "Tack one corner pad, check every half-hole sits on its pad", "Solder all 18 pads", "No bridges between neighbouring pads"], wr: "A half-hole off its pad at one end: reflow the tack and slide it before soldering the rest.", hl: ["SM"] },
  { id: "B3", m: 8, t: "Fit the charger (front)", why: "Charger first: the amp lies over its trimmed IN± links on the back.", it: ["Kapton on the board under the module outline", "Module on its outline, parts up, IN+ over the square hole", "Solder the 6 wire links", "Trim the links flush on the back"], wr: "Module still has its USB-C: the Kapton must also reach under the shell overhang, or the grounded shell sits over amp pads 2–5.", hl: ["TP"] },
  { id: "B4", m: 8, t: "Fit the amp (back)", why: "Unit 1 gets a big-chip amp. Pin 5 (SD) has no net on the carrier; soldering it only holds the module.", it: ["Kapton on the back under the amp outline", "Amp chip side out, flat, LRC on the square hole, no header plastic between the boards", "7 header pins soldered on the front, trimmed flush", "Speaker wires to the amp's output pads"], wr: "Amp silent later and its SD-to-VIN reads open (meter M8): solder a short wire from SD to VIN on the module itself.", hl: ["AMP"] },
  { id: "B5", m: 5, opt: 1, t: "Fit the haptic module (optional)", why: "No haptic modules yet: skip this. Nothing else depends on it. Left off, the 3 pads are a spare GPIO5 + GND + VBAT port.", it: ['Kapton, module pads over "G IN V+"', "3 links: G, IN, V+", "Motor wires to its M+ and M− pads"], wr: "VBAT is before the power switch: anything wired there drains the cell even when the device is off.", hl: ["HAP"] },
  { id: "B6", m: 10, t: "Fit the screen (front)", why: "One regular 1x7 header sets a 3.5 mm gap over the charger, the gap the case is built for. Two printed jigs hold it square and at that height (3d/tinyfun/carrier/jig, JIG.md): print both first, PLA, 0.10 mm layers, about 45 min each.", it: ["Header jig: header long pins down in its 7 holes, screen face up on the short pins, flat on the rails. Solder the 7 pins on the screen's front", "Kapton on the charger under the screen outline", "Screen jig: screen glass-down in the pocket, carrier face-down on top, long pins through J1 (GND in the square hole), flat on all 6 ledges with no rocking", "Solder the 7 pins on the carrier's back, iron straight down, then trim them flush", "RES bodge (back): thin insulated wire from the J5 TX hole (GPIO43) to screen pin 5 (RES), Kapton over it"], wr: "Blank screen after power-on but fine after a USB reset: the RES bodge is missing or not joined. Carrier rocks in the screen jig: something stands proud on the front, so check the USB-C is gone (A4) and the 4k7 sits flat. Screen tilted in the header jig: header plastic taller than 2.5 mm, set hdr_body in JIG.md and reprint.", hl: ["SCR"] },
  { id: "B7", m: 5, t: "Wire the power switch (back)", why: "The switch is glued flat and wired, because its bent legs land 3.9 mm behind the case.", it: ["Trim its 3 legs to ~1.5 mm stubs", "Meter: knob pushed up (toward the screen), the outer leg that beeps to the middle is ON", "26 AWG wires: middle leg → C hole, ON leg → ON hole (OFF stays empty)", "Kapton on the board, switch flat on it, knob 5 mm past the right edge. Don't glue yet"], wr: "Middle leg doesn't beep to either outer leg: it isn't the common. Find the leg that beeps to both others.", hl: ["SW"] },
  { id: "C1", m: 2, t: "USB power rails", why: "No battery yet. This proves the power path from USB.", it: ["Plug USB in"], rd: [{ k: "vs", l: "VSYS at C1", u: "V", lo: 4.6, hi: 5.0 }, { k: "v3", l: "3V3 at J5 pin 2 (or screen VCC)", u: "V", lo: 3.2, hi: 3.4 }], wr: "VSYS low or 0: check the SuperMini 5V pad joint. 3V3 missing: SuperMini problem, unplug and look for bridges.", hl: ["SMD", "J5"] },
  { id: "C2", m: 1, t: "Switch on, check B+", why: "With no cell the charger idles near 4.2 V; its LEDs may flicker.", it: ["Switch ON"], rd: [{ k: "bp", l: "B+ pad (back)", u: "V", lo: 3.8, hi: 4.25 }], wr: "About 4.7 V means D1 is in backwards. Fix it before a cell goes on.", hl: ["JB"] },
  { id: "C3", m: 3, t: "It boots", why: "The 5 buttons stand in for bench check B14. Sound and buzz aren't in the m1 firmware yet: leave those unticked.", it: ["Screen lights and shows the game", "UP works", "DOWN works", "LEFT works", "RIGHT works", "OK works", "Sound plays <em>(firmware not ready, optional)</em>", "Buzz <em>(no haptic yet, optional)</em>"], opt: [6, 7], wr: "A dead button = broken trace under the SuperMini: bodge wire from the button to its SuperMini edge pad. Blank screen: check the 7 screen joints and BLK (GPIO8).", hl: ["SCR"], lit: 1 },
  { id: "C4", m: 2, t: "Glue the switch", why: "Glue it only after C1–C3 pass, so it can still move if a wire needs redoing.", it: ["Glue the switch onto its Kapton, knob 5 mm past the edge"], wr: "", hl: ["SW"] },
  { id: "D1", m: 4, t: "Battery on", why: "Never trust the wire colour.", it: ["Unplug USB", "Meter the cell: red on the lead you think is +", "Solder B− first", "Then B+"], rd: [{ k: "cv", l: "Cell voltage", u: "V", lo: 3.0, hi: 4.2 }], wr: "Negative reading: that lead is −, mark the real + with tape. Below 3.0 V: don't fit it. Tape each bare lead until it's soldered. A cell touched on backwards, even for a moment, can kill the charger chip.", hl: ["CELL", "JB"] },
  { id: "D2", m: 2, t: "Runs on battery", why: "The last check. It's a tinyFun.", it: ["Switch ON: it runs on battery", "Switch OFF: screen goes dark", "Plug USB, open Settings → BATTERY: 4.25 V or less, and the line under it turns green within a few minutes"], rd: [{ k: "ub", l: "BATTERY on USB", u: "V", lo: 3.0, hi: 4.25 }], wr: "Won't run on battery but runs on USB: check B+/B− polarity and the switch wires (C and ON holes). About 5 V on USB: the charger module is shorted and the cell never charges. Swap the module before the case goes on. The charge LED is hidden by the screen, so go by the number.", hl: ["CELL"] },
];
const S: Step[] = DEFS.map((s) => ({
  ...s,
  sec: s.id[0],
  rd: s.rd || [],
  req: s.it.map((_, i) => !(s.opt === 1 || (Array.isArray(s.opt) && s.opt.includes(i)))),
}));
const FIT: [string, string, string][] = [["SM", "SuperMini", "B2"], ["TP", "Charger", "B3"], ["AMP", "Amp", "B4"], ["HAP", "Haptic", "B5"], ["SCR", "Screen", "B6"], ["SW", "Switch", "B7"], ["CELL", "Cell", "D1"]];

// ---- board geometry (mm, board 34 × 70, origin bottom-left of the front) ----
const P: Record<string, [number, number]> = { G: [28.6, 27.1], V3: [28.6, 24.56], BL: [28.6, 22.02], TX: [28.6, 19.48], ON: [31.6, 20.02], C: [31.6, 22.56], OFF: [31.6, 25.1], INP: [7.15, 44.4], INN: [7.15, 30], OUTP: [30.25, 44.15], BP: [30.25, 40.8], BN: [30.25, 33.6], OUTN: [30.25, 30.25] };
for (let i = 1; i <= 7; i++) { P["S" + i] = [9.38 + 2.54 * (i - 1), 68]; P["A" + i] = [2.6, 30.68 + 2.54 * (i - 1)]; }
const BTN: Record<string, [number, number]> = { UP: [12.5, 15.5], DOWN: [12.5, 3.5], LEFT: [6.5, 9.5], RIGHT: [18.5, 9.5], OK: [25.45, 10.5] };
const H: Record<string, [string, number, number, number, number]> = { D1: ["f", 30.4, 9.8, 32.8, 14.2], SMD: ["f", 0.4, 48.8, 31, 65.4], SM: ["b", 7.6, -1.6, 26.4, 23.9], TP: ["f", 3, 28.2, 33.4, 46.2], AMP: ["b", 0, 29, 20, 47.6], SW: ["b", 27.2, 5.2, 39.6, 23.2], HAP: ["b", 20.4, 28.8, 26.8, 42.4], SCR: ["f", 2.8, 30.4, 31.2, 70.4], CELL: ["b", 1.6, 48.6, 32.4, 69.4], JB: ["b", 20.2, 43.4, 26.8, 45.8], J5: ["f", 27.2, 17.8, 30, 28.6] };

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const num = (v: unknown) => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : null; };
const inr = (r: Reading, v: unknown) => { const n = num(v); return n === null ? null : n >= r.lo && n <= r.hi; };
const now = () => { const d = new Date(), p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const byId = (id: string) => S.find((s) => s.id === id)!;
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

const MARKUP = `
<div class="win" data-r="win" role="status"></div>
<div class="disp" data-r="disp" hidden>
  <b>Final disposition</b>
  <span class="dv" data-r="dview"></span>
  <div class="de" data-r="dedit">
    <select data-r="drate" aria-label="Rating out of 10"><option value="">Rate</option>${Array.from({ length: 10 }, (_, i) => `<option value="${10 - i}">${10 - i}/10</option>`).join("")}</select>
    <input data-r="dnote" maxlength="200" autocomplete="off" placeholder="Why, e.g. bad 4056" aria-label="Disposition note">
  </div>
</div>
<div class="band">
  <div class="hdr">
    <select data-r="unit" aria-label="Unit"></select>
    <span class="save" data-r="save">Loading…</span>
  </div>
  <div class="prog"><div class="bar" data-r="bar"></div><span class="ptxt" data-r="ptxt"></span><span class="left" data-r="left"></span></div>
  <nav class="strip" data-r="strip" aria-label="Steps"></nav>
</div>
<div class="main band">
  <div class="pic">
    <div class="fig"><svg data-r="pic" role="img" aria-label="The M1 board, front and back, with the parts fitted so far"></svg></div>
    <ul class="fitted" data-r="fitted" aria-label="Parts fitted"></ul>
  </div>
  <section class="card" aria-live="polite">
    <div class="meta"><span class="sid" data-r="sid"></span><span class="tag" data-r="sec"></span><span class="chip" data-r="time"></span><span class="pos" data-r="pos"></span></div>
    <h2 data-r="st"></h2>
    <p class="why" data-r="why"></p>
    <div data-r="cmdw"></div>
    <ul class="items" data-r="items"></ul>
    <div class="rds" data-r="rds"></div>
    <div data-r="notew">
      <label class="lbl" for="m1g-note">Note</label>
      <textarea id="m1g-note" data-r="note" rows="2" placeholder="Part markings, what went odd, photos taken…"></textarea>
    </div>
    <details data-r="wrong"><summary>If it goes wrong</summary><p data-r="wr"></p></details>
    <div class="acts" data-r="acts"><button class="mini" data-r="mdone" type="button">Mark done anyway</button><button class="mini" data-r="mskip" type="button">Skip step</button><button class="mini" data-r="mreset" type="button">Reset step</button></div>
    <div class="stamp" data-r="stamp"></div>
    <div class="nav"><button data-r="prev" type="button">← Back</button><button class="next" data-r="next" type="button">Next →</button></div>
  </section>
</div>
<section class="band">
  <div class="sum-h"><h3>All units</h3><button class="mini" data-r="copy" type="button">Copy this unit's log</button></div>
  <div class="units" data-r="units"></div>
  <p class="small">Bars: A prep · B solder · C USB test · D battery. Steps follow hardware/module-carrier/README.md in the kFun repo.</p>
</section>`;

export type GuideOptions = {
  canEdit: boolean;
  /** called when a save is refused because the session is gone */
  onAuthLost?: () => void;
};

export function mountGuide(root: HTMLElement, opts: GuideOptions): () => void {
  const { canEdit } = opts;
  root.innerHTML = MARKUP;
  root.classList.toggle("ro", !canEdit);
  const $ = <T extends HTMLElement = HTMLElement>(r: string) => root.querySelector(`[data-r="${r}"]`) as T;
  const svg = root.querySelector('[data-r="pic"]') as unknown as SVGSVGElement;
  const saveEl = $("save");
  const setSave = (t: string) => { saveEl.textContent = t; };

  let unit = 1, idx = 0, dead = false;
  const all: Record<number, UnitState> = {};
  const dirtyUnits = new Set<number>();
  let fresh = new Set<string>();

  const q = Number(new URLSearchParams(window.location.search).get("unit"));
  if (Number.isInteger(q) && q >= 1 && q <= N) unit = q;

  const cur = () => all[unit] || (all[unit] = {});
  const rec = (id: string) => {
    const d = cur();
    const x = isObj(d[id]) ? d[id] : (d[id] = {});
    if (!Array.isArray(x.c)) x.c = [];
    if (!isObj(x.v)) x.v = {};
    return x as Required<Pick<Rec, "c" | "v">> & Rec;
  };
  function status(s: Step, d?: UnitState) {
    const x = (d || cur())[s.id];
    if (!isObj(x)) return "";
    if (x.s === "skip") return "skip";
    if (x.s === "done") return "done";
    const c = Array.isArray(x.c) ? x.c : [], v = isObj(x.v) ? x.v : {};
    if (s.rd.some((r) => inr(r, v[r.k]) === false)) return "fail";
    const reqOk = s.req.every((q, i) => !q || c[i]), rdOk = s.rd.every((r) => inr(r, v[r.k]) === true);
    if (reqOk && rdOk && (s.req.some((q) => q) || s.rd.length)) return "done";
    return c.some(Boolean) || s.rd.some((r) => v[r.k]) ? "part" : "";
  }
  const fin = (s: Step, d?: UnitState) => ["done", "skip"].includes(status(s, d));
  const fitted = (k: string, d: UnitState) => { const f = FIT.find((f) => f[0] === k); return !!f && status(byId(f[2]), d) === "done"; };

  // ---- board picture ----
  function draw() {
    const W = svg.clientWidth, Hh = svg.clientHeight;
    if (!W || !Hh) return;
    const d = cur(), top = 34, pad = 14, G = 9;
    const k = Math.min((W - 2 * pad) / (68 + G), (Hh - top - pad) / 72);
    const ox = (W - (68 + G) * k) / 2, oy = top + (Hh - top - pad - 71.6 * k) / 2;
    const X = (sd: string, x: number) => (sd === "f" ? ox + x * k : ox + (34 + G) * k + (34 - x) * k), Y = (y: number) => oy + (70 - y) * k;
    const R = (sd: string, x1: number, y1: number, x2: number, y2: number, a: string) => { const xa = X(sd, x1), xb = X(sd, x2); return `<rect x="${Math.min(xa, xb)}" y="${Y(y2)}" width="${Math.abs(xb - xa)}" height="${(y2 - y1) * k}" ${a}/>`; };
    const cl = (sd: string, x: number, y: number, r: number, a: string) => `<circle cx="${X(sd, x)}" cy="${Y(y)}" r="${r}" ${a}/>`;
    const ghost = (sd: string, b: [number, number, number, number]) => R(sd, ...b, 'rx="3" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.3" stroke-dasharray="5 4"');
    const grp = (key: string, inner: string) => `<g class="${fresh.has(key) ? "new" : ""}">${inner}</g>`;
    let o = `<defs><linearGradient id="m1g-foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4e7ea"/><stop offset="1" stop-color="#9ea4aa"/></linearGradient><linearGradient id="m1g-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f3d2a"/><stop offset="1" stop-color="#06140d"/></linearGradient></defs>`;
    for (const sd of ["f", "b"]) {
      o += R(sd, 0, 0, 34, 70, `rx="${1.2 * k}" fill="var(--mask)" stroke="var(--maskd)" stroke-width="2"`);
      o += `<text x="${X(sd, sd === "f" ? 0 : 34)}" y="${oy - 12}" font-size="14" font-weight="800" fill="var(--ink)">${sd === "f" ? "Front" : "Back"}</text>`;
      for (const h of Object.keys(P)) { const [x, y] = P[h], r = Math.max(2.2, 0.75 * k); o += cl(sd, x, y, r, 'fill="#c9ccc8"') + cl(sd, x, y, r * 0.5, 'fill="#0b2216"'); }
      for (const x of [3, 31]) o += cl(sd, x, 3, 1.1 * k, 'fill="var(--panel)" stroke="#c9ccc8" stroke-width="1.5"');
    }
    // factory front parts
    for (const b in BTN) { const [x, y] = BTN[b]; o += R("f", x - 2.55, y - 2.55, x + 2.55, y + 2.55, 'rx="2" fill="#2a2e2c" stroke="#c9ccc8"') + cl("f", x, y, 1.3 * k, 'fill="#4a4f4c"'); }
    o += R("f", 30.9, 10.35, 32.3, 13.65, 'fill="#222"') + R("f", 30.9, 12.9, 32.3, 13.4, 'fill="#ddd"');
    for (const [x, y, w, h] of [[1.6, 50.8, 1.6, 3.2], [29.6, 51.5, 1.6, 3.2], [27.2, 51.5, 1.6, 3.2], [24.8, 51.5, 1.6, 3.2], [27, 63.8, 3.2, 1.6], [27, 60.9, 3.2, 1.6]])
      o += R("f", x - w / 2, y - h / 2, x + w / 2, y + h / 2, 'fill="#c9ccc8"') + R("f", x - w / 2 + (w > h ? 0.9 : 0), y - h / 2 + (h > w ? 0.9 : 0), x + w / 2 - (w > h ? 0.9 : 0), y + h / 2 - (h > w ? 0.9 : 0), 'fill="#3b3b3b"');
    for (let n = 1; n <= 9; n++) { const y = 1.59 + 2.54 * (n - 1); o += R("b", 25.2, y - 0.6, 26.8, y + 0.6, 'fill="#d8b25a"') + R("b", 7.2, y - 0.6, 8.8, y + 0.6, 'fill="#d8b25a"'); }
    for (const x of [21.5, 25.5]) o += R("b", x - 0.8, 43.8, x + 0.8, 45.4, 'fill="#d8b25a"');
    // modules
    const usb = !(status(byId("A4"), d) === "done");
    if (fitted("TP", d)) {
      let t = R("f", 5.35, 28.55, 33.05, 45.85, 'rx="1" fill="#2557b8" stroke="#183f8f"') + R("f", 16, 34, 22, 40, 'fill="#111"') + cl("f", 26, 32, 1.6, 'fill="#ff5a4a"') + cl("f", 26, 35, 1.6, 'fill="#4aa8ff"');
      if (usb) t += R("f", 3.35, 32.7, 9.5, 41.7, 'rx="2" fill="url(#m1g-foil)" stroke="#7c8288"');
      o += grp("TP", t);
    } else o += ghost("f", [5.35, 28.55, 33.05, 45.85]);
    if (fitted("SCR", d)) {
      const lit = status(byId("C3"), d) === "done";
      let t = R("f", 3.11, 30.78, 30.89, 70, 'rx="1.5" fill="#1f4f9e" fill-opacity=".97" stroke="#173b78"') + R("f", 4.9, 35.5, 28.9, 61.5, `rx="1" fill="${lit ? "url(#m1g-glow)" : "#0b0d10"}" stroke="#000"`);
      for (let i = 1; i <= 7; i++) t += cl("f", P["S" + i][0], 68, Math.max(2, 0.6 * k), 'fill="#d8b25a"');
      if (lit) {
        const cx = X("f", 16.9), cy = Y(48.5), q = 1.6 * k;
        for (const [a, b] of [[-3, 0], [-2, 0], [-1, 0], [0, 0], [0, -1], [0, -2], [1, -2]]) t += `<rect x="${cx + a * q}" y="${cy + b * q}" width="${q * 0.9}" height="${q * 0.9}" fill="#7dff9e"/>`;
        t += `<rect x="${cx + 4 * q}" y="${cy - 4 * q}" width="${q * 0.9}" height="${q * 0.9}" fill="#ff6b5a"/>`;
      }
      o += grp("SCR", t);
    } else o += ghost("f", [3.11, 30.78, 30.89, 70]);
    if (fitted("SM", d)) o += grp("SM", R("b", 8, 0, 26, 23.5, 'rx="1" fill="#18181c" stroke="#000"') + R("b", 10.5, 7, 23.5, 20, 'rx="1" fill="url(#m1g-foil)"') + R("b", 13.4, -1.2, 20.6, 5.6, 'rx="2" fill="#aeb3b8" stroke="#6b7075"') + R("b", 11, 20.6, 23, 22.8, 'fill="#d8b25a" fill-opacity=".6"'));
    else o += ghost("b", [8, 0, 26, 23.5]);
    if (fitted("AMP", d)) {
      let t = R("b", 0.3, 29.4, 19.7, 47.2, 'rx="1" fill="#1c2440" stroke="#0e1428"') + R("b", 8, 36, 13, 41, 'fill="#111"');
      for (let i = 1; i <= 7; i++) t += cl("b", 2.6, P["A" + i][1], Math.max(2, 0.6 * k), 'fill="#d8b25a"');
      o += grp("AMP", t);
    } else o += ghost("b", [0.3, 29.4, 19.7, 47.2]);
    if (fitted("HAP", d)) o += grp("HAP", R("b", 20.7, 31, 26.5, 42, 'rx="1" fill="#5b3a8c"') + R("b", 22, 34, 25, 37, 'fill="#111"'));
    else if (status(byId("B5"), d) !== "skip") o += ghost("b", [20.7, 31, 26.5, 42]);
    if (fitted("SW", d)) {
      const w = (c: string, x1: number, y1: number, x2: number, y2: number) => `<path d="M${X("b", x1)} ${Y(y1)} Q${X("b", (x1 + x2) / 2 + 2)} ${Y((y1 + y2) / 2)} ${X("b", x2)} ${Y(y2)}" fill="none" stroke="${c}" stroke-width="${Math.max(2, 0.5 * k)}" stroke-linecap="round"/>`;
      o += grp("SW", R("b", 27.5, 5.6, 34.2, 18.4, 'rx="1" fill="#232323" stroke="#000"') + R("b", 34.2, 11.15, 39.2, 15.05, 'rx="1" fill="#4b4b4b"') + w("#e04040", 30.6, 12, 31.6, 22.56) + w("#f0c020", 30.6, 16.8, 31.6, 20.02));
    } else o += ghost("b", [27.5, 5.6, 34.2, 18.4]);
    if (fitted("CELL", d)) {
      const w = (c: string, x: number) => `<line x1="${X("b", x)}" y1="${Y(49)}" x2="${X("b", x)}" y2="${Y(44.6)}" stroke="${c}" stroke-width="${Math.max(2, 0.6 * k)}" stroke-linecap="round"/>`;
      o += grp("CELL", R("b", 2, 49, 32, 69, 'rx="2.5" fill="url(#m1g-foil)" stroke="#7c8288"') + R("b", 5, 55, 29, 63, 'rx="1" fill="#2d6cdf" fill-opacity=".85"') + `<text x="${X("b", 17)}" y="${Y(58.4)}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">LiPo</text>` + w("#e04040", 25.5) + w("#111", 21.5));
    } else o += ghost("b", [2, 49, 32, 69]);
    for (const n of S[idx].hl) { const [sd, ...b] = H[n]; o += R(sd, b[0], b[1], b[2], b[3], 'class="hl" rx="4" fill="var(--yel)" fill-opacity=".18" stroke="var(--yel)" stroke-width="3"'); }
    svg.innerHTML = o;
    $("fitted").innerHTML = FIT.map(([, l, s]) => { const st = status(byId(s), d); return `<li class="${st === "done" ? "on" : ""}">${st === "done" ? "✓ " : ""}${l}${st === "skip" ? " (skipped)" : ""}</li>`; }).join("");
  }
  const ro = new ResizeObserver(draw);
  ro.observe(svg);

  // ---- UI ----
  function strip() {
    $("strip").innerHTML = Object.keys(SECN).map((sc) => `<div class="grp"><b>${SECN[sc]}</b><div>${S.map((s, i) => (s.sec === sc ? `<button type="button" class="seg ${status(s)}${i === idx ? " cur" : ""}" data-i="${i}" title="${s.id}: ${esc(s.t)}" aria-label="${s.id} ${esc(s.t)}">${s.id}</button>` : "")).join("")}</div></div>`).join("");
  }
  function prog() {
    const d = cur(), dn = S.filter((s) => status(s, d) === "done").length, sk = S.filter((s) => status(s, d) === "skip").length;
    $("bar").innerHTML = `<i style="width:${(dn / S.length) * 100}%"></i><i class="sk" style="width:${(sk / S.length) * 100}%"></i>`;
    $("ptxt").textContent = `Unit ${unit}: ${dn + sk} of ${S.length} steps`;
    const m = S.filter((s) => !fin(s, d)).reduce((a, s) => a + s.m, 0);
    $("left").textContent = m ? `about ${m >= 60 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : m + " min"} left` : "built";
    const w = $("win");
    w.classList.toggle("on", dn + sk === S.length);
    w.textContent = dn + sk === S.length ? `Unit ${unit} is built and running on battery.` : "";
  }
  const dtext = (d: UnitState) => { const f = d[FD]; return isObj(f) && (f.r || f.note) ? [f.r ? f.r + "/10" : "", f.note || ""].filter(Boolean).join(" · ") : ""; };
  const dclass = (r: unknown) => { const n = Number(r); return !n ? "" : n >= 8 ? "good" : n >= 5 ? "mid" : "bad"; };
  function disp() {
    const d = cur(), f = (isObj(d[FD]) ? d[FD] : {}) as Rec, started = S.some((s) => status(s, d)), txt = dtext(d);
    const box = $("disp");
    box.hidden = !txt && !(canEdit && started);
    box.className = "disp " + dclass(f.r);
    $("dview").textContent = canEdit ? (f.t ? `set ${f.t}` : "") : txt;
    $("dedit").hidden = !canEdit;
    if (canEdit) { $<HTMLSelectElement>("drate").value = String(f.r ?? ""); $<HTMLInputElement>("dnote").value = String(f.note ?? ""); }
  }
  function units() {
    $("unit").innerHTML = Array.from({ length: N }, (_, i) => { const u = i + 1, d = all[u] || {}, n = S.filter((s) => fin(s, d)).length; return `<option value="${u}"${u === unit ? " selected" : ""}>Unit ${u} · ${n}/${S.length}</option>`; }).join("");
    $("units").innerHTML = Array.from({ length: N }, (_, i) => {
      const u = i + 1, d = all[u] || {}, n = S.filter((s) => fin(s, d)).length, nx = S.find((s) => !fin(s, d)), fail = S.some((s) => status(s, d) === "fail");
      return `<button type="button" class="ut${u === unit ? " cur" : ""}" data-u="${u}"><b>Unit ${u}</b><span class="sb">${Object.keys(SECN).map((sc) => { const ss = S.filter((s) => s.sec === sc); return `<i><span style="width:${(ss.filter((s) => fin(s, d)).length / ss.length) * 100}%"></span></i>`; }).join("")}</span><small>${fail ? "needs a look" : n === 0 ? "not started" : nx ? "next: " + nx.id : "built"}</small>${dtext(d) ? `<small class="ud ${dclass(d[FD]?.r)}">${esc(dtext(d))}</small>` : ""}</button>`;
    }).join("");
  }
  function render() {
    const s = S[idx], x: Rec = (isObj(cur()[s.id]) ? cur()[s.id] : {}) as Rec, c = Array.isArray(x.c) ? x.c : [], v = isObj(x.v) ? x.v : {};
    $("sid").textContent = s.id;
    $("sec").textContent = SECN[s.sec] + (s.opt === 1 ? " · optional" : "");
    $("sec").className = "tag" + (s.opt === 1 ? " opt" : "");
    $("time").textContent = `~${s.m} min`;
    $("pos").textContent = `${idx + 1} of ${S.length}`;
    $("st").textContent = s.t;
    // the meter-checks page is a private artifact: only the builder gets the link
    $("why").innerHTML = esc(s.why) + (s.link && canEdit ? ` <a href="${s.link[1]}" target="_blank" rel="noopener">${esc(s.link[0])}</a>` : "");
    $("cmdw").innerHTML = s.cmd ? `<div class="cmd"><code>${esc(s.cmd)}</code><button type="button" data-r="cpc">Copy</button></div>` : "";
    const dis = canEdit ? "" : " disabled";
    $("items").innerHTML = s.it.map((t, i) => `<li><label class="it${c[i] ? " on" : ""}"><input type="checkbox" data-i="${i}"${c[i] ? " checked" : ""}${dis}><span>${t}</span></label></li>`).join("");
    $("rds").innerHTML = s.rd.map((r) => { const ok = inr(r, v[r.k]); return `<div class="rd ${ok === true ? "ok" : ok === false ? "bad" : ""}"><b>${esc(r.l)}</b><span class="u"><input data-k="${r.k}" inputmode="decimal" autocomplete="off" aria-label="${esc(r.l)}"${canEdit ? "" : " readonly"}><span>${r.u}</span></span><small>${ok === true ? "In range" : ok === false ? "Out of range: expect" : "Expect"} ${r.lo}–${r.hi} ${r.u}</small></div>`; }).join("");
    s.rd.forEach((r) => { (root.querySelector(`[data-r="rds"] input[data-k="${r.k}"]`) as HTMLInputElement).value = String(v[r.k] ?? (canEdit ? "" : "—")); });
    const note = $<HTMLTextAreaElement>("note");
    note.value = String(x.note ?? "");
    note.readOnly = !canEdit;
    $("notew").hidden = !canEdit && !x.note;
    $("wr").textContent = s.wr || "Nothing special to watch here.";
    const st = status(s);
    $<HTMLDetailsElement>("wrong").open = st === "fail";
    $("next").classList.toggle("go", st === "done" || st === "skip");
    $("stamp").textContent = x.t ? `${st === "done" ? "Done" : st === "skip" ? "Skipped" : "Last change"} ${x.t}` : "";
    $("acts").hidden = !canEdit;
    $("mskip").textContent = x.s === "skip" ? "Unskip" : "Skip step";
    $("mdone").hidden = st === "done";
    $<HTMLButtonElement>("prev").disabled = idx === 0;
    $("next").textContent = idx === S.length - 1 ? "Done ✓" : "Next →";
    strip(); prog(); units(); disp(); draw();
  }
  function go(i: number) {
    idx = Math.max(0, Math.min(S.length - 1, i));
    render();
    root.querySelector(".card")!.scrollIntoView({ behavior: "smooth", block: window.innerWidth < 860 ? "start" : "nearest" });
  }
  const firstOpen = () => { const i = S.findIndex((s) => !fin(s)); return i < 0 ? S.length - 1 : i; };
  const before = () => FIT.filter((f) => fitted(f[0], cur())).map((f) => f[0]);
  function changed(was: string[]) { const n = before(); fresh = new Set(n.filter((k) => !was.includes(k))); render(); fresh.clear(); }

  // ---- saving (admin only): debounced, one request in flight, retried on failure ----
  let tm: ReturnType<typeof setTimeout> | null = null, busy = false, again = false;
  function save() {
    if (!canEdit) return;
    dirtyUnits.add(unit);
    setSave("Saving…");
    if (tm) clearTimeout(tm);
    tm = setTimeout(flush, 700);
  }
  async function flush() {
    tm = null;
    if (busy) { again = true; return; }
    busy = true;
    let failed = false;
    for (const u of Array.from(dirtyUnits)) {
      dirtyUnits.delete(u);
      try {
        const res = await fetch(`/api/admin/build-progress/${BOARD}/${u}`, {
          method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state: all[u] || {} }),
        });
        if (res.status === 401 || res.status === 403) { dirtyUnits.add(u); failed = true; setSave("Not saved: log in again"); opts.onAuthLost?.(); break; }
        if (!res.ok) throw new Error(String(res.status));
      } catch {
        dirtyUnits.add(u); failed = true;
      }
    }
    busy = false;
    if (dead) return;
    if (failed) {
      if (saveEl.textContent !== "Not saved: log in again") setSave("Not saved yet, retrying…");
      if (!tm) tm = setTimeout(flush, 5000);
    } else if (again || dirtyUnits.size) { again = false; flush(); }
    else setSave("Saved · " + now().slice(11));
  }

  // ---- loading: on start, then every 30 s while the tab is visible ----
  let first = true;
  async function load() {
    try {
      const res = await fetch(`/api/build-progress/${BOARD}`, { cache: "no-store", credentials: "include" });
      if (!res.ok) throw new Error(String(res.status));
      const body = await res.json();
      if (dead) return;
      const got = isObj(body?.units) ? body.units : {};
      for (const [k, st] of Object.entries(got)) {
        const u = +k;
        if (!(u >= 1 && u <= N) || dirtyUnits.has(u) || !isObj(st)) continue;
        all[u] = st as UnitState;
      }
      if (first) { first = false; idx = firstOpen(); }
      if (!dirtyUnits.size && !busy) {
        const upd = body?.updated?.[unit];
        setSave(canEdit ? "Saved progress loaded" : upd ? `View only · updated ${new Date(upd).toLocaleString()}` : "View only");
      }
      const a = document.activeElement;
      if (!(a && root.contains(a) && a.closest('[data-r="rds"],[data-r="note"],[data-r="disp"]'))) render();
      else { strip(); prog(); units(); draw(); }
    } catch {
      if (!dead && first) setSave("Can't reach saved progress");
    }
  }
  const poll = setInterval(() => { if (document.visibilityState === "visible") load(); }, POLL_MS);
  const onVis = () => { if (document.visibilityState === "visible") load(); };
  document.addEventListener("visibilitychange", onVis);

  // ---- events ----
  $("items").addEventListener("change", (e) => {
    if (!canEdit) return;
    const b = (e.target as HTMLElement).closest("input[data-i]") as HTMLInputElement | null;
    if (!b) return;
    const s = S[idx], was = before(), x = rec(s.id), pre = status(s);
    x.c[+b.dataset.i!] = b.checked; x.t = now(); save(); changed(was);
    if (pre !== "done" && status(s) === "done" && idx < S.length - 1) setTimeout(() => !dead && go(idx + 1), 700);
  });
  $("rds").addEventListener("input", (e) => {
    if (!canEdit) return;
    const t = e.target as HTMLInputElement, k = t.dataset.k;
    if (!k) return;
    const s = S[idx], x = rec(s.id);
    x.v[k] = t.value.slice(0, 20); x.t = now(); save();
    const r = s.rd.find((r) => r.k === k)!, ok = inr(r, x.v[k]), box = t.closest(".rd")!;
    box.className = "rd " + (ok === true ? "ok" : ok === false ? "bad" : "");
    box.querySelector("small")!.textContent = `${ok === true ? "In range" : ok === false ? "Out of range: expect" : "Expect"} ${r.lo}–${r.hi} ${r.u}`;
    $<HTMLDetailsElement>("wrong").open = status(s) === "fail";
    $("next").classList.toggle("go", fin(s));
    strip(); prog(); units(); draw();
  });
  $("note").addEventListener("input", (e) => { if (!canEdit) return; const x = rec(S[idx].id); x.note = (e.target as HTMLTextAreaElement).value.slice(0, 1000); x.t = now(); save(); });
  const setDisp = () => {
    if (!canEdit) return;
    const d = cur(), r = $<HTMLSelectElement>("drate").value, note = $<HTMLInputElement>("dnote").value.slice(0, 200);
    if (!r && !note) delete d[FD]; else d[FD] = { r, note, t: now() };
    save(); units(); $("disp").className = "disp " + dclass(r); $("dview").textContent = d[FD]?.t ? `set ${d[FD].t}` : "";
  };
  $("drate").addEventListener("change", setDisp);
  $("dnote").addEventListener("input", setDisp);
  $("mdone").addEventListener("click", () => { const was = before(), x = rec(S[idx].id); x.s = "done"; x.t = now(); save(); changed(was); });
  $("mskip").addEventListener("click", () => { const was = before(), x = rec(S[idx].id); x.s = x.s === "skip" ? "" : "skip"; x.t = now(); save(); changed(was); });
  $("mreset").addEventListener("click", () => {
    const b = $("mreset");
    if (b.dataset.arm) { delete cur()[S[idx].id]; save(); render(); b.textContent = "Reset step"; delete b.dataset.arm; }
    else { b.dataset.arm = "1"; b.textContent = "Tap again to clear"; setTimeout(() => { b.textContent = "Reset step"; delete b.dataset.arm; }, 2500); }
  });
  $("cmdw").addEventListener("click", async (e) => {
    const t = e.target as HTMLElement;
    if (t.dataset.r !== "cpc") return;
    try { await navigator.clipboard.writeText(S[idx].cmd!); t.textContent = "Copied"; } catch { t.textContent = "Blocked"; }
    setTimeout(() => { if (t.isConnected) t.textContent = "Copy"; }, 1500);
  });
  $("prev").addEventListener("click", () => go(idx - 1));
  $("next").addEventListener("click", () => { if (idx === S.length - 1) $("units").scrollIntoView({ behavior: "smooth" }); else go(idx + 1); });
  $("strip").addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("[data-i]") as HTMLElement | null; if (b) go(+b.dataset.i!); });
  const pick = (u: number) => {
    unit = u; idx = firstOpen(); render();
    const url = new URL(window.location.href);
    url.searchParams.set("unit", String(u));
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  };
  $("unit").addEventListener("change", (e) => pick(+(e.target as HTMLSelectElement).value));
  $("units").addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("[data-u]") as HTMLElement | null; if (b) { pick(+b.dataset.u!); root.scrollIntoView({ behavior: "smooth" }); } });
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t?.closest?.("input,textarea,select")) return;
    if (e.key === "ArrowRight") go(idx + 1);
    if (e.key === "ArrowLeft") go(idx - 1);
  };
  document.addEventListener("keydown", onKey);
  $("copy").addEventListener("click", async () => {
    const d = cur(), L = [`tinyFun M1 build, unit ${unit}`, ...(dtext(d) ? [`Final disposition: ${dtext(d)}`] : []), ""];
    for (const s of S) {
      const x = d[s.id], st = status(s, d);
      if (!isObj(x)) continue;
      L.push(`${s.id} ${s.t}: ${st || "open"}${x.t ? " (" + x.t + ")" : ""}`);
      for (const r of s.rd) if (x.v && x.v[r.k]) L.push(`   ${r.l}: ${x.v[r.k]} ${r.u}`);
      if (x.note) L.push(`   note: ${x.note}`);
    }
    const b = $("copy");
    try { await navigator.clipboard.writeText(L.join("\n")); b.textContent = "Copied"; } catch { b.textContent = "Copy blocked"; }
    setTimeout(() => { b.textContent = "Copy this unit's log"; }, 1500);
  });

  // unload with unsaved changes: best-effort send
  const onHide = () => {
    if (!canEdit || !dirtyUnits.size) return;
    for (const u of Array.from(dirtyUnits))
      fetch(`/api/admin/build-progress/${BOARD}/${u}`, { method: "PUT", keepalive: true, credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ state: all[u] || {} }) }).catch(() => {});
  };
  window.addEventListener("pagehide", onHide);

  idx = firstOpen();
  render();
  setSave("Loading…");
  load();

  return () => {
    onHide();
    dead = true;
    if (tm) clearTimeout(tm);
    clearInterval(poll);
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("pagehide", onHide);
    root.innerHTML = "";
  };
}
