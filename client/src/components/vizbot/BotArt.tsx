// Drawings of the vizBot family, front on: the 1.69 (desk dino, clear dome,
// pendant), CoreS3, StackChan and vizMini, plus the hub's nodes (a WLED sign, a
// phone, VizCloud). The 1.3 hologram is in here too but off the pages for now.
//
// THE FACE IS THE SYSTEM. One face function draws the new eyes (3.7.39: real
// lids, brows, hearts, spirals) into any screen box, and every body calls it,
// so one `mood` drives the family cards, the face picker, party, bedtime, the
// guide's chooser, the voice page and the share card.
//
// Same language as tinyfun's DeviceArt and vizMac's FleetArt: flat fills, one
// ink outline, a soft floor shadow, every part its own <g data-part> so a page
// can ring it (`hl`) or light it (`on`). Motion is CSS classes (vb-blink,
// vb-talk, vb-perk, vb-zzz, vb-blob) in vizbot.css, all off under
// prefers-reduced-motion.
//
// Ported from docs/comps/vizbot-section/art.js (renders/art-sheet.png).

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const INK = "#0a0a0a";
const ACC = "#FFD23F";

/** Where a drawing sits when it's nested in a bigger SVG (the hub, the share card). */
export type Box = { x: number; y: number; width: number; height: number };

export type Mood = "idle" | "listen" | "talk" | "party" | "sleep" | "chill";
export type Expr =
  | "idle" | "peek" | "happy" | "wink" | "love" | "shocked" | "sad" | "dizzy" | "grumpy"
  | "listen" | "talk" | "chill" | "sleep" | "blob";
export type Scene = "plasma" | "fire" | "lime" | "ocean" | "night" | "black" | "white";
export type Spikes = "crown" | "ring" | "wave" | "petals";

/** What's on his screen. Every body takes these. */
export interface FaceOpts {
  mood?: Mood;
  /** One face directly; overrides the mood's eyes */
  expr?: Expr;
  scene?: Scene;
  /** Speech bubble. undefined = the mood's own line, "" = none */
  say?: string;
  /** Party: the spike pattern */
  spikes?: Spikes;
  /** Party: a tentacle at this angle (deg), or none */
  tentacle?: number | null;
  /** Party: the blob swells (talking) */
  swell?: boolean;
  /** false = no blink, perk or talk motion */
  anim?: boolean;
}

interface ArtProps<P extends string> extends FaceOpts {
  box?: Box;
  /** Parts with a dashed ring */
  hl?: readonly P[];
  /** Parts lit */
  on?: readonly P[];
  /** Overrides the default description. "" = decorative (hidden from screen readers) */
  label?: string;
  className?: string;
}

/** svg ids: useId's colons don't belong in url(#…). */
function useUid() {
  return "vb" + useId().replace(/[^a-zA-Z0-9]/g, "");
}

function a11y(label: string | undefined, fallback: string) {
  if (label === "") return { "aria-hidden": true as const };
  return { role: "img" as const, "aria-label": label || fallback };
}

function Part<P extends string>({ p, a, children }: { p: P; a: ArtProps<P>; children: ReactNode }) {
  return (
    <g data-part={p} className={cn("part", a.hl?.includes(p) && "hl", a.on?.includes(p) && "on")}>
      {children}
    </g>
  );
}

const r1 = (v: number) => Math.round(v * 100) / 100;

// ================================================================== the face

interface ExprDef {
  up?: number;
  low?: number;
  tilt?: number;
  brow?: number | null;
  lift?: number;
  scale?: number;
  tall?: number;
  pupil?: "dot" | "pin" | "heart" | "spiral";
  mouth?: "smile" | "frown" | "flat" | "rest" | "squiggle" | "o" | "dot" | "talk" | null;
  glance?: [number, number];
  closed?: ("L" | "R")[];
  shut?: "up" | "down";
}

export const EXPR: Record<Expr, ExprDef> = {
  idle: { up: 0.1, low: 0.1, brow: 3, pupil: "dot", mouth: "smile" },
  peek: { up: 0.58, low: 0.08, brow: 0, pupil: "dot", mouth: "rest", closed: ["L"], shut: "down" },
  happy: { up: 0.22, low: 0.26, brow: 6, pupil: "dot", mouth: "smile" },
  wink: { up: 0.2, low: 0.22, brow: 6, pupil: "dot", mouth: "smile", closed: ["R"], shut: "up" },
  love: { up: 0.2, low: 0.26, brow: 4, pupil: "heart", mouth: "smile" },
  shocked: { up: 0, low: 0, scale: 1.06, tall: 1.28, brow: -4, lift: 1, pupil: "pin", mouth: "o" },
  sad: { up: 0.26, tilt: 0.16, low: 0.06, brow: -16, pupil: "dot", mouth: "frown", glance: [0, 0.5] },
  dizzy: { up: 0, low: 0, brow: 4, pupil: "spiral", mouth: "squiggle" },
  grumpy: { up: 0.38, tilt: -0.17, low: 0.1, brow: 20, pupil: "dot", mouth: "flat" },
  listen: { up: 0.02, low: 0.05, scale: 1.05, tall: 1.08, brow: -3, lift: 0.8, pupil: "dot", glance: [0, -0.45], mouth: "dot" },
  talk: { up: 0.1, low: 0.1, brow: 3, pupil: "dot", mouth: "talk" },
  chill: { up: 0.47, low: 0.1, brow: 2, pupil: "dot", mouth: "smile", glance: [0, 0.3] },
  sleep: { closed: ["L", "R"], shut: "down", brow: 0, mouth: "rest" },
  blob: { up: 0.3, low: 0.06, brow: 5, pupil: "dot", mouth: null },
};
const MOOD_EXPR: Record<Mood, Expr> = { idle: "idle", listen: "listen", talk: "talk", party: "idle", sleep: "sleep", chill: "chill" };

const HEART =
  "M0 6C-3-1-12-2-12-8.5-12-13-8-15.5-5-15.5-2.5-15.5-.8-14 0-12.5.8-14 2.5-15.5 5-15.5 8-15.5 12-13 12-8.5 12-2-3-1 0 6Z";

/** The two eyes, brows included. s = face size. stroke = ink outlines (colour screens). */
function Eyes({ u, cx, cy, s, E, stroke }: { u: string; cx: number; cy: number; s: number; E: ExprDef; stroke: boolean }) {
  const sc = E.scale || 1;
  const rx = s * 0.245 * sc;
  const ry = s * 0.2 * sc * (E.tall || 1);
  const gap = s * 0.245 * 0.98;
  const sw = stroke ? Math.max(0.9, s * 0.026) : 0;
  const g = E.glance || [0, 0];
  return (
    <>
      {([-1, 1] as const).map((side) => {
        const ex = cx + side * gap;
        const ey = cy;
        const L = side < 0 ? "L" : "R";
        let brow: ReactNode = null;
        if (E.brow !== null && E.brow !== undefined) {
          const by = ey - ry - s * 0.08 - (E.lift || 0) * s * 0.05;
          const bl = rx * 1.15;
          const th = Math.max(1.4, s * 0.034);
          brow = (
            <rect
              x={r1(ex - bl / 2)} y={r1(by - th / 2)} width={r1(bl)} height={r1(th)} rx={r1(th / 2)}
              fill="#fff" stroke={sw ? INK : undefined} strokeWidth={sw ? r1(sw) : undefined}
              transform={`rotate(${-side * E.brow} ${r1(ex)} ${r1(by)})`}
            />
          );
        }
        if (E.closed?.includes(L)) {
          const d =
            E.shut === "down"
              ? `M${r1(ex - rx * 0.72)} ${r1(ey)}Q${r1(ex)} ${r1(ey + ry * 0.85)} ${r1(ex + rx * 0.72)} ${r1(ey)}`
              : `M${r1(ex - rx * 0.78)} ${r1(ey + ry * 0.3)}Q${r1(ex)} ${r1(ey - ry * 0.6)} ${r1(ex + rx * 0.78)} ${r1(ey + ry * 0.3)}`;
          return (
            <g key={L}>
              {brow}
              {sw ? <path d={d} fill="none" stroke={INK} strokeWidth={r1(s * 0.07 + sw * 2)} strokeLinecap="round" /> : null}
              <path d={d} fill="none" stroke="#fff" strokeWidth={r1(s * 0.07)} strokeLinecap="round" />
            </g>
          );
        }
        // lids: a band clip. The top edge can tilt (outer side lower when tilt > 0), the bottom curves up (cheeks)
        const up = E.up || 0;
        const t = E.tilt || 0;
        const low = E.low || 0;
        const fOuter = up + t;
        const fInner = up - t;
        const fLeftX = side < 0 ? fOuter : fInner;
        const fRightX = side < 0 ? fInner : fOuter;
        const top = (f: number) => (f <= 0.001 ? ey - ry - sw - 2 : ey - ry + 2 * ry * f);
        const yL = top(fLeftX);
        const yR = top(fRightX);
        const m = (yR - yL) / (2 * rx);
        const yb = low <= 0.001 ? ey + ry + sw + 2 : ey + ry - 2 * ry * low * 0.5;
        const ybc = low <= 0.001 ? yb : ey + ry - 2 * ry * low;
        const qc = 2 * ybc - yb;
        const lid = `M${r1(ex - rx - 4)} ${r1(yL - 4 * m)}L${r1(ex + rx + 4)} ${r1(yR + 4 * m)}L${r1(ex + rx + 4)} ${r1(yb)}Q${r1(ex)} ${r1(qc)} ${r1(ex - rx - 4)} ${r1(yb)}Z`;
        const cl = `${u}${L}`;
        const px = ex + g[0] * rx * 0.42;
        const py = ey + g[1] * ry * 0.4 + Math.max(0, up) * ry * 0.45;
        let pupil: ReactNode = null;
        if (E.pupil === "dot") pupil = <circle cx={r1(px)} cy={r1(py)} r={r1(rx * 0.29)} fill={INK} />;
        if (E.pupil === "pin") pupil = <circle cx={r1(px)} cy={r1(py)} r={r1(rx * 0.1)} fill={INK} />;
        if (E.pupil === "heart")
          pupil = <path transform={`translate(${r1(px)} ${r1(py + rx * 0.05)}) scale(${r1(rx * 0.06)})`} d={HEART} fill={INK} />;
        if (E.pupil === "spiral") {
          let d = "";
          for (let i = 0; i <= 60; i++) {
            const a = i * 0.32;
            const rr = (i / 60) * rx * 0.72;
            d += (i ? "L" : "M") + r1(ex + Math.cos(a) * rr * side) + " " + r1(ey + Math.sin(a) * rr * (ry / rx));
          }
          pupil = <path d={d} fill="none" stroke={INK} strokeWidth={r1(rx * 0.12)} strokeLinecap="round" />;
        }
        const hasLid = up > 0.001 || low > 0.001 || Math.abs(t) > 0.001;
        return (
          <g key={L}>
            {brow}
            <clipPath id={`${cl}l`}>
              <path d={lid} />
            </clipPath>
            <clipPath id={`${cl}e`}>
              <ellipse cx={r1(ex)} cy={r1(ey)} rx={r1(rx)} ry={r1(ry)} />
            </clipPath>
            <g clipPath={`url(#${cl}l)`}>
              <ellipse
                cx={r1(ex)} cy={r1(ey)} rx={r1(rx)} ry={r1(ry)} fill="#fff"
                stroke={sw ? INK : undefined} strokeWidth={sw ? r1(sw * 2) : undefined}
              />
              <g clipPath={`url(#${cl}e)`}>
                {pupil}
                {hasLid && sw ? <path d={lid} fill="none" stroke={INK} strokeWidth={r1(sw * 2)} /> : null}
              </g>
            </g>
          </g>
        );
      })}
    </>
  );
}

function Mouth({ cx, my, s, kind, stroke }: { cx: number; my: number; s: number; kind: ExprDef["mouth"]; stroke: boolean }) {
  if (!kind) return null;
  const w = s * 0.085;
  const th = Math.max(1.2, s * 0.032);
  const line = (d: string, wd?: number) => (
    <>
      {stroke ? (
        <path d={d} fill="none" stroke={INK} strokeWidth={r1((wd || th) + s * 0.04)} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      <path d={d} fill="none" stroke="#fff" strokeWidth={r1(wd || th)} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  if (kind === "smile") return line(`M${r1(cx - w)} ${r1(my)}Q${r1(cx)} ${r1(my + w * 0.9)} ${r1(cx + w)} ${r1(my)}`);
  if (kind === "frown") return line(`M${r1(cx - w * 0.8)} ${r1(my + w * 0.45)}Q${r1(cx)} ${r1(my - w * 0.55)} ${r1(cx + w * 0.8)} ${r1(my + w * 0.45)}`);
  if (kind === "flat") return line(`M${r1(cx - w * 0.7)} ${r1(my + w * 0.2)}L${r1(cx + w * 0.7)} ${r1(my + w * 0.05)}`);
  if (kind === "rest") return line(`M${r1(cx - w * 0.45)} ${r1(my + w * 0.2)}L${r1(cx + w * 0.45)} ${r1(my + w * 0.2)}`);
  if (kind === "squiggle") {
    let d = `M${r1(cx - w * 0.9)} ${r1(my)}`;
    for (let i = 1; i <= 6; i++) d += `L${r1(cx - w * 0.9 + (i * w * 1.8) / 6)} ${r1(my + (i % 2 ? -w * 0.35 : w * 0.15))}`;
    return line(d, th * 0.85);
  }
  if (kind === "o" || kind === "dot") {
    const rr = kind === "o" ? s * 0.055 : s * 0.032;
    return <circle cx={r1(cx)} cy={r1(my + rr * 0.6)} r={r1(rr)} fill={INK} stroke="#fff" strokeWidth={r1(th * 0.85)} />;
  }
  if (kind === "talk")
    return (
      <g className="vb-talk" style={{ transformOrigin: `${r1(cx)}px ${r1(my + w * 0.2)}px` }}>
        <ellipse cx={r1(cx)} cy={r1(my + w * 0.25)} rx={r1(w * 0.95)} ry={r1(w * 0.72)} fill="#3b0d0d" stroke="#fff" strokeWidth={r1(th * 0.85)} />
        <ellipse cx={r1(cx)} cy={r1(my + w * 0.55)} rx={r1(w * 0.4)} ry={r1(w * 0.18)} fill="#f87171" />
      </g>
    );
  return null;
}

/** The light show behind him: chunky pixels, like the real panel. */
const SCENES: Record<string, (x: number, y: number) => [number, number, number]> = {
  plasma: (x, y) => [250 + 70 * Math.sin(6 * x + 2 * y) + 40 * Math.cos(5 * y - 3 * x), 88, 44 + 14 * Math.sin(7 * x * y + 1)],
  fire: (x, y) => [8 + 34 * (0.5 + 0.5 * Math.sin(5 * x + 4 * y)), 95, 38 + 16 * Math.cos(6 * y - 2 * x)],
  lime: (x, y) => [((Math.abs(x - 0.5) + Math.abs(y - 0.45)) * 560 + 70) % 360, 90, 52],
  ocean: (x, y) => [196 + 40 * Math.sin(5 * x + 3 * y), 85, 40 + 12 * Math.cos(4 * y + x)],
};
const STARS = [[0.18, 0.14], [0.78, 0.1], [0.62, 0.26], [0.3, 0.82], [0.86, 0.7], [0.1, 0.55]];

function SceneFill({ name, X, Y, W, H, cols = 8 }: { name: Scene; X: number; Y: number; W: number; H: number; cols?: number }) {
  if (name === "black") return <rect x={X} y={Y} width={W} height={H} fill="#000" />;
  if (name === "white") return <rect x={X} y={Y} width={W} height={H} fill="#f4f4f0" />;
  if (name === "night")
    return (
      <>
        <rect x={X} y={Y} width={W} height={H} fill="#0a0f2a" />
        {STARS.map(([a, b], i) => (
          <circle key={i} cx={r1(X + a * W)} cy={r1(Y + b * H)} r={r1(W * (i % 2 ? 0.008 : 0.012))} fill="#c7d2fe" opacity=".7" />
        ))}
      </>
    );
  const f = SCENES[name] || SCENES.plasma;
  const cw = W / cols;
  const rows = Math.ceil(H / cw);
  const cells: ReactNode[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const [h, s, l] = f(i / (cols - 1), j / Math.max(1, rows - 1));
      cells.push(
        <rect
          key={`${i}.${j}`}
          x={r1(X + i * cw)} y={r1(Y + j * cw)} width={r1(cw + 0.4)} height={r1(cw + 0.4)}
          fill={`hsl(${Math.round(((h % 360) + 360) % 360)} ${s}% ${Math.round(l)}%)`}
        />,
      );
    }
  return <>{cells}</>;
}

/** Party mode: the ferrofluid blob in a corner. */
function Blob({ u, cx, cy, R, o }: { u: string; cx: number; cy: number; R: number; o: FaceOpts }) {
  const fill = "#050505";
  const spikes = o.spikes || "crown";
  const rad = (d: number) => (d * Math.PI) / 180;
  const sp: ReactNode[] = [];
  const tri = (a: number, len: number, wdeg: number) => {
    const b1 = [cx + Math.cos(rad(a - wdeg)) * R * 0.86, cy + Math.sin(rad(a - wdeg)) * R * 0.86];
    const b2 = [cx + Math.cos(rad(a + wdeg)) * R * 0.86, cy + Math.sin(rad(a + wdeg)) * R * 0.86];
    const tp = [cx + Math.cos(rad(a)) * R * len, cy + Math.sin(rad(a)) * R * len];
    sp.push(<path key={sp.length} d={`M${r1(b1[0])} ${r1(b1[1])}L${r1(tp[0])} ${r1(tp[1])}L${r1(b2[0])} ${r1(b2[1])}Z`} fill={fill} />);
  };
  if (spikes === "crown") [-160, -138, -116, -94, -72, -50, -28].forEach((a, i) => tri(a, i % 2 ? 1.42 : 1.62, 7));
  if (spikes === "ring") for (let a = 0; a < 360; a += 24) tri(a, 1.4, 6);
  if (spikes === "wave") for (let a = -180; a <= 0; a += 15) tri(a, 1.18 + 0.2 * Math.sin(a / 12), 5);
  if (spikes === "petals")
    for (let a = -170; a <= -10; a += 32) {
      const px = cx + Math.cos(rad(a)) * R * 1.12;
      const py = cy + Math.sin(rad(a)) * R * 1.12;
      sp.push(<ellipse key={sp.length} cx={r1(px)} cy={r1(py)} rx={r1(R * 0.3)} ry={r1(R * 0.16)} fill={fill} transform={`rotate(${a} ${r1(px)} ${r1(py)})`} />);
    }
  let ten: ReactNode = null;
  if (o.tentacle !== null && o.tentacle !== undefined) {
    const a = rad(o.tentacle);
    const ex = cx + Math.cos(a) * R * 2.3;
    const ey = cy + Math.sin(a) * R * 2.3;
    const mx = cx + Math.cos(a + 0.35) * R * 1.5;
    const my = cy + Math.sin(a + 0.35) * R * 1.5;
    ten = (
      <>
        <path d={`M${r1(cx)} ${r1(cy)}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}`} fill="none" stroke={fill} strokeWidth={r1(R * 0.24)} strokeLinecap="round" />
        <circle cx={r1(ex)} cy={r1(ey)} r={r1(R * 0.18)} fill={fill} />
      </>
    );
  }
  const body = `M${r1(cx - R)} ${r1(cy)}C${r1(cx - R)} ${r1(cy - R * 1.1)} ${r1(cx + R)} ${r1(cy - R * 1.16)} ${r1(cx + R * 1.03)} ${r1(cy - R * 0.04)}C${r1(cx + R * 1.05)} ${r1(cy + R * 0.86)} ${r1(cx - R * 0.96)} ${r1(cy + R * 0.92)} ${r1(cx - R)} ${r1(cy)}Z`;
  return (
    <g className="vb-blob">
      <ellipse cx={r1(cx + R * 0.1)} cy={r1(cy + R * 0.95)} rx={r1(R * 0.9)} ry={r1(R * 0.16)} fill="#000" opacity=".35" />
      {ten}
      {sp}
      <path d={body} fill={fill} />
      <path
        d={`M${r1(cx - R * 0.62)} ${r1(cy - R * 0.38)}Q${r1(cx - R * 0.3)} ${r1(cy - R * 0.82)} ${r1(cx + R * 0.15)} ${r1(cy - R * 0.8)}`}
        fill="none" stroke="#fff" strokeWidth={r1(R * 0.09)} strokeLinecap="round" opacity=".55"
      />
      <Eyes u={u + "b"} cx={cx + R * 0.12} cy={cy - R * 0.02} s={R * 1.45} E={EXPR.blob} stroke={false} />
    </g>
  );
}

function Bubble({ X, Y, W, H, text }: { X: number; Y: number; W: number; H: number; text: string }) {
  const fs = Math.max(7, Math.min(14, H * 0.105));
  const tw = Math.min(W - 6, text.length * fs * 0.52 + fs * 1.3);
  const bh = fs * 1.85;
  const bx = X + (W - tw) / 2;
  const by = Y + H - bh - H * 0.06;
  return (
    <g className="vb-bubble">
      <path d={`M${r1(X + W / 2 - fs * 0.5)} ${r1(by + 0.5)}L${r1(X + W / 2)} ${r1(by - fs * 0.55)}L${r1(X + W / 2 + fs * 0.5)} ${r1(by + 0.5)}Z`} fill="#fff" stroke={INK} strokeWidth="1" />
      <rect x={r1(bx)} y={r1(by)} width={r1(tw)} height={r1(bh)} rx={r1(fs * 0.5)} fill="#fff" stroke={INK} strokeWidth="1" />
      <rect x={r1(X + W / 2 - fs * 0.45)} y={r1(by + 0.6)} width={r1(fs * 0.9)} height="1.6" fill="#fff" />
      <text x={r1(X + W / 2)} y={r1(by + bh * 0.68)} textAnchor="middle" fontFamily="Roboto, sans-serif" fontWeight="700" fontSize={r1(fs)} fill={INK}>
        {text}
      </text>
    </g>
  );
}

const MONO_DOTS = [[0.12, 0.2], [0.85, 0.3], [0.2, 0.78], [0.9, 0.82], [0.7, 0.12]];

/** Everything inside a screen box: scene, face or blob, bubble, Zzz. */
function ScreenContent({ o, u, X, Y, W, H, mono }: { o: FaceOpts; u: string; X: number; Y: number; W: number; H: number; mono: boolean }) {
  const mood = o.mood || "idle";
  const E = EXPR[o.expr || MOOD_EXPR[mood] || "idle"];
  const party = mood === "party";
  let sc: Scene = o.scene || (mono ? "black" : "plasma");
  if (mood === "sleep") sc = mono ? "black" : "night";
  if (party && mono) sc = "white";
  if (party && !mono && !o.scene) sc = "fire";
  const cols = W > H * 1.6 ? 12 : W > H * 1.2 ? 10 : 8;
  const stroke = !mono && sc !== "black" && sc !== "night";
  let inner: ReactNode;
  if (party) {
    const R = Math.min(W, H) * (o.swell ? 0.3 : 0.25);
    const bx = X + W * (W > H ? 0.25 : 0.32);
    const by = Y + H * 0.68;
    inner = (
      <>
        <Blob u={u} cx={bx} cy={by} R={R} o={o} />
        {o.say ? <Bubble X={X} Y={Y - H * 0.6} W={W} H={H} text={o.say} /> : null}
      </>
    );
  } else {
    const s = Math.min(W * 0.8, H * (mono ? 1.05 : 0.86));
    const say = o.say !== undefined ? o.say : mood === "listen" ? "Listening..." : mood === "talk" ? "Hi! I'm vizBot!" : "";
    const showSay = !!say && !mono && H > 40;
    const cx = X + W / 2;
    const cy = Y + H * (showSay ? 0.36 : mono ? 0.46 : 0.43);
    const anim = o.anim === false ? "" : mood === "idle" || mood === "talk" ? "vb-blink" : mood === "listen" ? "vb-perk" : "";
    const ry = s * 0.2 * (E.scale || 1) * (E.tall || 1);
    const zx = cx + s * 0.36;
    const zy = cy - s * 0.28;
    inner = (
      <>
        <g className={cn("vb-eyes", anim)} style={{ transformOrigin: `${r1(cx)}px ${r1(cy)}px` }}>
          <Eyes u={u} cx={cx} cy={cy} s={s} E={E} stroke={stroke} />
        </g>
        <Mouth cx={cx} my={cy + ry + s * 0.11} s={s} kind={E.mouth} stroke={stroke} />
        {mono && mood === "idle"
          ? MONO_DOTS.map(([a, b], i) => <rect key={i} x={r1(X + a * W)} y={r1(Y + b * H)} width="1.4" height="1.4" fill="#fff" />)
          : null}
        {mood === "sleep" ? (
          <g className="vb-zzz" fontFamily="Slackey, sans-serif" fill={mono ? "#fff" : "#c7d2fe"}>
            <text x={r1(zx)} y={r1(zy)} fontSize={r1(s * 0.2)}>Z</text>
            <text x={r1(zx + s * 0.16)} y={r1(zy - s * 0.16)} fontSize={r1(s * 0.14)}>z</text>
          </g>
        ) : null}
        {showSay ? <Bubble X={X} Y={Y} W={W} H={H} text={say} /> : null}
      </>
    );
  }
  return (
    <>
      <SceneFill name={sc} X={X} Y={Y} W={W} H={H} cols={cols} />
      {inner}
      {mood === "sleep" ? <rect x={X} y={Y} width={W} height={H} fill="#000" opacity={mono ? 0.35 : 0.22} /> : null}
    </>
  );
}

/** A screen: clip + content + glass sheen + its part ring. */
function Screen<P extends string>({
  a, u, X, Y, W, H, rx, mono = false, ringPad = 5,
}: { a: ArtProps<P>; u: string; X: number; Y: number; W: number; H: number; rx: number; mono?: boolean; ringPad?: number }) {
  const p = ringPad;
  return (
    <Part p={"screen" as P} a={a}>
      <rect className="ring" x={r1(X - p)} y={r1(Y - p)} width={r1(W + 2 * p)} height={r1(H + 2 * p)} rx={r1(rx + p)} />
      <clipPath id={`${u}s`}>
        <rect x={X} y={Y} width={W} height={H} rx={rx} />
      </clipPath>
      <g clipPath={`url(#${u}s)`}>
        <ScreenContent o={a} u={u} X={X} Y={Y} W={W} H={H} mono={mono} />
        <path d={`M${X} ${r1(Y + H * 0.55)}L${r1(X + W)} ${r1(Y + H * 0.12)}V${Y}H${X}Z`} fill="#fff" opacity=".05" />
      </g>
    </Part>
  );
}

// ================================================================== the 1.69

export type Lcd169Part = "screen" | "leds" | "glow" | "base" | "bail" | "pwr";

/** The 1.69. case: "desk" (lime dome; `plates` adds the dino plates), "clear" (lit from inside), "pendant". */
export function Lcd169Art(a: ArtProps<Lcd169Part> & { case?: "desk" | "clear" | "pendant"; plates?: boolean; glow?: string }) {
  const u = useUid();
  const kase = a.case || "desk";
  const glow = a.glow || "#7CFF6B";
  const asleep = a.mood === "sleep";
  const sx = 58, sy = 58, sw = 84, sh = 98;
  if (kase === "pendant") {
    return (
      <svg
        className={cn("vb-dev", a.className)} viewBox="0 0 200 250" {...a.box}
        {...a11y(a.label, "The 1.69 as a pendant: a small rounded screen in a black bumper with a striped bail, on a lanyard")}
      >
        <defs>
          <pattern id={`${u}st`} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="6" fill="#E8F23A" />
            <rect y="6" width="12" height="6" fill="#1b1d21" />
          </pattern>
          <radialGradient id={`${u}g`} cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor={glow} stopOpacity=".5" />
            <stop offset="1" stopColor={glow} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="238" rx="62" ry="5" fill="#000" opacity=".18" />
        <path d="M70 -4L92 30M130 -4L108 30" stroke="#2b2d33" strokeWidth="3" strokeLinecap="round" />
        <Part p="glow" a={a}>
          <ellipse className="ring" cx="100" cy="128" rx="84" ry="92" />
          <ellipse cx="100" cy="128" rx="82" ry="90" fill={`url(#${u}g)`} opacity={asleep ? 0 : 1} />
        </Part>
        <Part p="bail" a={a}>
          <rect className="ring" x="80" y="18" width="40" height="44" rx="10" />
          <path d="M86 56L90 26Q91 22 95 22H105Q109 22 110 26L114 56Z" fill={`url(#${u}st)`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        </Part>
        <rect x="44" y="56" width="124" height="148" rx="38" fill="#0d0e10" stroke={INK} strokeWidth="3" />
        <rect x="38" y="50" width="124" height="148" rx="38" fill="#26282d" stroke={INK} strokeWidth="3" />
        <rect x="44" y="56" width="112" height="136" rx="33" fill="none" stroke="#3a3d44" strokeWidth="2" />
        <rect x={sx - 7} y={sy + 2} width={sw + 14} height={sh + 14} rx="24" fill="#050506" stroke={INK} strokeWidth="1.5" />
        <Screen a={a} u={u} X={sx} Y={sy + 9} W={sw} H={sh} rx={17} />
        <Part p="pwr" a={a}>
          <rect className="ring" x="157" y="92" width="16" height="30" rx="6" />
          <rect x="160" y="98" width="6" height="18" rx="2" fill="#3a3d44" stroke={INK} strokeWidth="1.5" />
        </Part>
      </svg>
    );
  }
  const clear = kase === "clear";
  const shell = "M30 214V112C30 50 62 18 100 18C138 18 170 50 170 112V214Z";
  const lime = { fill: "#A4D932", deep: "#7DB51F", hi: "#C6EC6A" };
  const plates: ReactNode[] = [];
  if (a.plates && !clear) {
    [-62, -40, -20, 0, 20, 40, 62].forEach((deg) => {
      const an = (deg * Math.PI) / 180;
      const cx = 100 + 69 * Math.sin(an);
      const cy = 112 - 93 * Math.cos(an);
      const rot = (Math.atan2(Math.sin(an) * 94, Math.cos(an) * 70) * 180) / Math.PI;
      const k = 1 - Math.abs(deg) / 150;
      plates.push(
        <path
          key={deg}
          d={`M${r1(cx - 14 * k)} ${r1(cy + 4)}Q${r1(cx - 3)} ${r1(cy - 18 * k)} ${r1(cx)} ${r1(cy - 22 * k)}Q${r1(cx + 3)} ${r1(cy - 18 * k)} ${r1(cx + 14 * k)} ${r1(cy + 4)}Z`}
          fill={lime.deep} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" transform={`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`}
        />,
      );
    });
  }
  return (
    <svg
      className={cn("vb-dev", a.className)} viewBox="0 0 200 250" {...a.box}
      {...a11y(
        a.label,
        clear
          ? "The 1.69 in a clear printed dome, lit from inside, his face on a small screen near the top"
          : "The 1.69 on the desk: a lime-green dome with a small screen near the top and a black base",
      )}
    >
      <defs>
        <linearGradient id={`${u}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lime.hi} />
          <stop offset=".45" stopColor={lime.fill} />
          <stop offset="1" stopColor={lime.deep} />
        </linearGradient>
        <radialGradient id={`${u}g`} cx=".5" cy=".7" r=".62">
          <stop offset="0" stopColor={glow} stopOpacity=".95" />
          <stop offset=".55" stopColor={glow} stopOpacity=".45" />
          <stop offset="1" stopColor={glow} stopOpacity=".08" />
        </radialGradient>
        <pattern id={`${u}t`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(70)">
          <path d="M0 0V6" stroke="#fff" strokeWidth="1.2" opacity=".35" />
        </pattern>
        <clipPath id={`${u}c`}>
          <path d={shell} />
        </clipPath>
      </defs>
      <ellipse cx="100" cy="240" rx="80" ry="6" fill="#000" opacity=".18" />
      {plates}
      <path d={shell} transform="translate(5 5)" fill={clear ? "#20242b" : lime.deep} stroke={INK} strokeWidth="3" />
      <path d={shell} fill={clear ? "#cfe3ea" : `url(#${u}b)`} fillOpacity={clear ? 0.22 : undefined} stroke={INK} strokeWidth="3" />
      <Part p="leds" a={a}>
        <path className="ring" d="M40 206V116C40 60 68 30 100 30C132 30 160 60 160 116V206Z" />
        <g clipPath={`url(#${u}c)`}>
          <rect x="30" y="18" width="140" height="200" fill={`url(#${u}g)`} opacity={asleep ? 0.12 : clear ? 1 : 0} />
          {clear ? <rect x="30" y="18" width="140" height="200" fill={`url(#${u}t)`} /> : null}
        </g>
      </Part>
      {clear ? null : <path d="M44 92C48 58 70 34 96 30" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".35" />}
      <rect x={sx - 8} y={sy - 8} width={sw + 16} height={sh + 16} rx="24" fill="#0b0b0d" stroke={INK} strokeWidth="2.5" />
      <Screen a={a} u={u} X={sx} Y={sy} W={sw} H={sh} rx={17} />
      <Part p="base" a={a}>
        <rect className="ring" x="22" y="198" width="156" height="40" rx="12" />
        <rect
          x="26" y="202" width="148" height="32" rx="9" fill={clear ? glow : "#17181b"}
          fillOpacity={clear ? (asleep ? 0.15 : 0.75) : undefined} stroke={INK} strokeWidth="3"
        />
        <path d="M100 203V233" stroke={clear ? "#fff" : "#2d2f34"} strokeWidth="1.5" opacity=".6" />
      </Part>
    </svg>
  );
}

// ================================================================== the 1.3 hologram (off the pages for now)

export type Lcd13Part = "screen" | "stand" | "board" | "cube";

export function Lcd13Art(a: ArtProps<Lcd13Part>) {
  const u = useUid();
  return (
    <svg
      className={cn("vb-dev", a.className)} viewBox="0 0 200 250" {...a.box}
      {...a11y(a.label, "The 1.3 hologram: his face floats in a clear glass block above a grey box, on a purple stand")}
    >
      <defs>
        <linearGradient id={`${u}p`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9b7cf0" />
          <stop offset="1" stopColor="#6a45d6" />
        </linearGradient>
        <linearGradient id={`${u}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6e4ea" />
          <stop offset="1" stopColor="#b7b3bf" />
        </linearGradient>
        <linearGradient id={`${u}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".75" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#cfe9ff" stopOpacity=".35" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="240" rx="80" ry="6" fill="#000" opacity=".18" />
      <Part p="stand" a={a}>
        <rect className="ring" x="18" y="190" width="164" height="50" rx="10" />
        <path d="M40 196H160L176 218V232H24V218Z" fill={`url(#${u}p)`} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M24 218H176" stroke={INK} strokeWidth="2" />
      </Part>
      <Part p="board" a={a}>
        <rect className="ring" x="40" y="138" width="120" height="64" rx="12" />
        <rect x="50" y="148" width="108" height="50" rx="9" fill="#77737f" stroke={INK} strokeWidth="3" />
        <rect x="44" y="142" width="108" height="50" rx="9" fill={`url(#${u}g)`} stroke={INK} strokeWidth="3" />
        <path d="M48 164H148" stroke="#8d8996" strokeWidth="1.5" />
      </Part>
      <rect x="54" y="112" width="92" height="34" rx="4" fill={`url(#${u}p)`} stroke={INK} strokeWidth="2.5" />
      <Part p="cube" a={a}>
        <rect className="ring" x="44" y="14" width="112" height="132" rx="8" />
        <rect x="50" y="20" width="100" height="120" rx="4" fill="#cfe9ff" fillOpacity=".16" stroke={INK} strokeWidth="2.5" />
        <Screen a={a} u={u} X={56} Y={26} W={88} H={88} rx={3} ringPad={3} />
        <rect x="50" y="20" width="100" height="120" rx="4" fill={`url(#${u}f)`} />
        <path d="M56 134L144 34M72 138L146 54" stroke="#fff" strokeWidth="1.5" opacity=".3" />
        <path d="M50 24H150" stroke="#fff" strokeWidth="2" opacity=".5" />
      </Part>
    </svg>
  );
}

// ================================================================== CoreS3 (the head, reused by StackChan)

export type CubePart = "screen" | "front" | "top" | "back" | "cam";
export type StackChanPart = CubePart | "base" | "leds";

function CubeDefs({ u }: { u: string }) {
  return (
    <linearGradient id={`${u}k`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#f4f2ee" />
      <stop offset=".6" stopColor="#e0ddd6" />
      <stop offset="1" stopColor="#c9c5bd" />
    </linearGradient>
  );
}

/** A 180 × 172 cube front: light grey shell, black glass, the 320×240 screen, the camera under it. */
function CubeHead<P extends string>({ a, u, x, y }: { a: ArtProps<P>; u: string; x: number; y: number }) {
  return (
    <>
      <Part p={"back" as P} a={a}>
        <rect className="ring" x={x + 6} y={y - 10} width="184" height="176" rx="26" />
        <rect x={x + 10} y={y - 6} width="176" height="168" rx="22" fill="#8f8b84" stroke={INK} strokeWidth="3" />
      </Part>
      <rect x={x} y={y} width="180" height="172" rx="22" fill={`url(#${u}k)`} stroke={INK} strokeWidth="3" />
      <Part p={"top" as P} a={a}>
        <rect className="ring" x={x - 4} y={y - 5} width="188" height="22" rx="10" />
        <path d={`M${x + 22} ${y + 6}H${x + 158}`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      </Part>
      <Part p={"front" as P} a={a}>
        <rect className="ring" x={x + 4} y={y + 4} width="172" height="164" rx="18" />
        <rect x={x + 10} y={y + 10} width="160" height="152" rx="14" fill="#121316" stroke={INK} strokeWidth="1.5" />
      </Part>
      <Screen a={a} u={u} X={x + 22} Y={y + 20} W={136} H={102} rx={3} ringPad={4} />
      <Part p={"cam" as P} a={a}>
        <circle className="ring" cx={x + 90} cy={y + 143} r="13" />
        <circle cx={x + 90} cy={y + 143} r="7.5" fill="none" stroke="#4b4f57" strokeWidth="2" />
        <circle cx={x + 90} cy={y + 143} r="2.6" fill="#2c3038" />
      </Part>
    </>
  );
}

export function CoreS3Art(a: ArtProps<CubePart>) {
  const u = useUid();
  return (
    <svg
      className={cn("vb-dev", a.className)} viewBox="0 0 220 214" {...a.box}
      {...a11y(a.label, "The M5Stack CoreS3: a light grey cube with a wide touch screen on its front")}
    >
      <defs>
        <CubeDefs u={u} />
      </defs>
      <ellipse cx="110" cy="204" rx="92" ry="6" fill="#000" opacity=".18" />
      <CubeHead a={a} u={u} x={16} y={22} />
    </svg>
  );
}

const LED_COLS = ["#FF5A5F", "#FF9A3C", "#FFD23F", "#3DDC84", "#3FD8FF", "#7AA2FF", "#B967FF"];

/** StackChan: a CoreS3 head on the servo base. tilt = nod (deg, + = down), pan = turn; leds: "rainbow", a colour, or "off". */
export function StackChanArt(a: ArtProps<StackChanPart> & { tilt?: number; pan?: number; leds?: string }) {
  const u = useUid();
  const tilt = a.tilt || 0;
  const pan = a.pan || 0;
  const asleep = a.mood === "sleep";
  const leds = a.leds === "off" || asleep ? "off" : a.leds || "rainbow";
  return (
    <svg
      className={cn("vb-dev", a.className)} viewBox="0 0 236 290" {...a.box}
      {...a11y(a.label, "StackChan: a CoreS3 cube as his head, on a dark grey robot base with a row of lights. His head turns and nods")}
    >
      <defs>
        <CubeDefs u={u} />
      </defs>
      <ellipse cx="118" cy="280" rx="96" ry="6" fill="#000" opacity=".18" />
      <Part p="base" a={a}>
        <rect className="ring" x="22" y="196" width="192" height="80" rx="14" />
        <path
          d="M44 218H192L204 262Q205 270 197 270H150Q144 270 142 264L138 254H98L94 264Q92 270 86 270H39Q31 270 32 262Z"
          fill="#2c2e33" stroke={INK} strokeWidth="3" strokeLinejoin="round"
        />
        <path d="M40 214H196L190 246H46Z" fill="#45484e" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="62" cy="258" r="5.5" fill="#1b1c20" stroke={INK} strokeWidth="1.5" />
        <circle cx="174" cy="258" r="5.5" fill="#1b1c20" stroke={INK} strokeWidth="1.5" />
      </Part>
      <Part p="leds" a={a}>
        <rect className="ring" x="52" y="228" width="132" height="16" rx="8" />
        {Array.from({ length: 12 }, (_, i) => {
          const c = leds === "off" ? "#2a2c31" : leds === "rainbow" ? LED_COLS[i % LED_COLS.length] : leds;
          return (
            <circle
              key={i} cx={62 + i * 9.6} cy="236" r="3" fill={c}
              stroke={leds === "off" ? undefined : INK} strokeWidth={leds === "off" ? undefined : 0.8}
            />
          );
        })}
      </Part>
      <ellipse cx="118" cy="212" rx="64" ry="9" fill="#5a5d63" stroke={INK} strokeWidth="2.5" />
      <g
        className="vb-head"
        style={{
          transformOrigin: "118px 206px",
          transform: `translate(${pan * 9}px, ${tilt * 0.9}px) scaleY(${1 - Math.abs(tilt) * 0.004}) rotate(${pan * 2}deg)`,
        }}
      >
        <CubeHead a={a} u={u} x={28} y={28} />
      </g>
    </svg>
  );
}

// ================================================================== vizMini (Vizzy)

export type MiniPart = "screen" | "lights" | "button";

/** vizMini: Vizzy the yeti, a 128×64 one-colour OLED, lights through a striped body. */
export function VizMiniArt(a: ArtProps<MiniPart> & { lights?: string }) {
  const u = useUid();
  const lights = a.lights || "#C084FC";
  const asleep = a.mood === "sleep";
  const body = "M44 186C30 150 28 98 50 72C66 52 134 52 150 72C172 98 170 150 156 186C146 200 54 200 44 186Z";
  return (
    <svg
      className={cn("vb-dev", a.className)} viewBox="0 0 200 236" {...a.box}
      {...a11y(a.label, "vizMini: a small yeti with two horns and two feet, a black-and-white screen for a face, and lights glowing through his striped body")}
    >
      <defs>
        <clipPath id={`${u}c`}>
          <path d={body} />
        </clipPath>
        <radialGradient id={`${u}g`} cx=".5" cy=".55" r=".6">
          <stop offset="0" stopColor={lights} stopOpacity=".95" />
          <stop offset="1" stopColor={lights} stopOpacity=".35" />
        </radialGradient>
        <linearGradient id={`${u}h`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d8dadf" />
          <stop offset="1" stopColor="#8e9198" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="228" rx="64" ry="5" fill="#000" opacity=".18" />
      <rect x="64" y="186" width="28" height="34" rx="9" fill={`url(#${u}h)`} stroke={INK} strokeWidth="2.5" />
      <rect x="108" y="186" width="28" height="34" rx="9" fill={`url(#${u}h)`} stroke={INK} strokeWidth="2.5" />
      <path d="M58 70C48 58 44 40 50 24C58 40 68 52 78 58Z" fill={`url(#${u}h)`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M142 70C152 58 156 40 150 24C142 40 132 52 122 58Z" fill={`url(#${u}h)`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M38 150Q22 162 30 178Q40 176 46 164Z" fill="#E8F23A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M162 150Q178 162 170 178Q160 176 154 164Z" fill="#E8F23A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <Part p="button" a={a}>
        <rect className="ring" x="86" y="34" width="28" height="24" rx="7" />
        <rect x="92" y="40" width="16" height="14" rx="3" fill="#ffb23f" stroke={INK} strokeWidth="2" />
      </Part>
      <path d={body} fill="#E8F23A" stroke={INK} strokeWidth="3" />
      <Part p="lights" a={a}>
        <path className="ring" d="M50 180C38 150 36 102 56 80C70 64 130 64 144 80C164 102 162 150 150 180Z" />
        <g clipPath={`url(#${u}c)`}>
          {[60, 104, 150].map((y) => (
            <g key={y}>
              <rect x="20" y={y} width="160" height="22" fill={`url(#${u}g)`} opacity={asleep ? 0.18 : 0.9} />
              <rect x="20" y={y} width="160" height="22" fill="#fff" opacity=".12" />
            </g>
          ))}
        </g>
      </Part>
      <path d={body} fill="none" stroke={INK} strokeWidth="3" />
      <rect x="52" y="78" width="96" height="62" rx="14" fill="#c9ccd3" stroke={INK} strokeWidth="2.5" />
      <rect x="57" y="83" width="86" height="52" rx="10" fill="none" stroke="#fff" strokeWidth="1" opacity=".5" />
      <rect x="60" y="86" width="80" height="46" rx="5" fill="#000" stroke={INK} strokeWidth="1.5" />
      <Screen a={a} u={u} X={64} Y={90} W={72} H={38} rx={2} mono ringPad={6} />
    </svg>
  );
}

// ================================================================== the face alone

/** The face in a screen box (w × h), for the face picker and the share card. */
export function BotFace(a: FaceOpts & { w?: number; h?: number; mono?: boolean; label?: string; className?: string; box?: Box }) {
  const u = useUid();
  const W = a.w || 240;
  const H = a.h || 280;
  return (
    <svg className={cn("vb-face", a.className)} viewBox={`0 0 ${W} ${H}`} {...a.box} {...a11y(a.label, "vizBot's face")}>
      <ScreenContent o={a} u={u} X={0} Y={0} W={W} H={H} mono={!!a.mono} />
    </svg>
  );
}

// ================================================================== hub nodes

const SPR = {
  ghost: ["..####..", ".######.", "##.##.##", "##.##.##", "########", "########", "########", "#.#..#.#"],
  flame: ["...#....", "...##...", "..###...", "..####..", ".#####..", ".######.", "########", ".######."],
};

/** The WLED sign the bots share (a light they run, not something we build). */
export function WledSignArt({ label, className, box }: { label?: string; className?: string; box?: Box }) {
  const cells: ReactNode[] = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 32; x++)
      cells.push(<rect key={`b${x}.${y}`} x={10 + x * 5} y={10 + y * 5} width="4.2" height="4.2" rx="1" fill="#16181c" />);
  const put = (spr: string[], ox: number, col: (x: number, y: number) => string, k: string) =>
    spr.forEach((row, y) =>
      row.split("").forEach((c, x) => {
        if (c === "#") cells.push(<rect key={`${k}${x}.${y}`} x={10 + (ox + x) * 5} y={10 + y * 5} width="4.2" height="4.2" rx="1" fill={col(x, y)} />);
      }),
    );
  put(SPR.ghost, 2, (x) => (x < 4 ? "#f3f4f6" : "#ff8a3c"), "g");
  put(SPR.flame, 13, (_x, y) => (y < 3 ? "#ff3b3b" : y < 6 ? "#ffb02e" : "#ff3b3b"), "f");
  put(SPR.flame, 23, () => "#b9f227", "l");
  return (
    <svg className={cn("vb-dev", className)} viewBox="0 0 180 64" {...box} {...a11y(label, "A WLED sign: a long LED matrix showing pixel sprites")}>
      <ellipse cx="90" cy="58" rx="80" ry="4" fill="#000" opacity=".18" />
      <rect x="4" y="4" width="172" height="48" rx="6" fill="#0b0c0f" stroke={INK} strokeWidth="2.5" />
      {cells}
    </svg>
  );
}

export function PhoneArt({ label, className, box }: { label?: string; className?: string; box?: Box }) {
  return (
    <svg className={cn("vb-dev", className)} viewBox="0 0 90 160" {...box} {...a11y(label, "A phone showing his web page")}>
      <ellipse cx="45" cy="154" rx="34" ry="4" fill="#000" opacity=".18" />
      <rect x="9" y="6" width="74" height="142" rx="14" fill="#1b1d21" stroke={INK} strokeWidth="3" />
      <rect x="6" y="3" width="74" height="142" rx="14" fill="#26282d" stroke={INK} strokeWidth="3" />
      <rect x="12" y="10" width="62" height="128" rx="9" fill="#f6f7f9" />
      <rect x="33" y="13" width="20" height="5" rx="2.5" fill="#26282d" />
      <rect x="18" y="26" width="34" height="6" rx="3" fill={INK} />
      <rect x="18" y="38" width="50" height="22" rx="5" fill={ACC} stroke={INK} strokeWidth="1.2" />
      <circle cx="31" cy="49" r="4" fill="#fff" stroke={INK} strokeWidth="1" />
      <circle cx="40" cy="49" r="4" fill="#fff" stroke={INK} strokeWidth="1" />
      {[66, 84, 102, 120].map((y) => (
        <g key={y}>
          <rect x="18" y={y} width="50" height="13" rx="4" fill="#fff" stroke="#d1d5db" />
          <rect x="23" y={y + 5} width={20 + (y % 3) * 6} height="3" rx="1.5" fill="#9ca3af" />
        </g>
      ))}
    </svg>
  );
}

export function CloudArt({ label, className, box }: { label?: string; className?: string; box?: Box }) {
  return (
    <svg className={cn("vb-dev", className)} viewBox="0 0 150 100" {...box} {...a11y(label, "VizCloud, Kevin's server")}>
      <ellipse cx="75" cy="94" rx="56" ry="4" fill="#000" opacity=".18" />
      <path
        d="M38 82C20 82 12 70 14 58C16 46 28 40 38 42C40 24 56 12 74 14C90 16 100 26 103 38C118 34 136 44 136 62C136 74 126 82 114 82Z"
        fill="#eef2ff" stroke={INK} strokeWidth="3" strokeLinejoin="round"
      />
      <rect x="54" y="46" width="42" height="12" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
      <rect x="54" y="60" width="42" height="12" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="62" cy="52" r="2" fill="#22c55e" />
      <circle cx="62" cy="66" r="2" fill={ACC} stroke={INK} strokeWidth=".6" />
      <path d="M70 52H90M70 66H86" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ================================================================== 20×16 line marks

export type BotGlyphId =
  | "lcd169" | "lcd13" | "cores3" | "stackchan" | "mini"
  | "voice" | "sleep" | "party" | "face" | "family" | "hub" | "pendant" | "up";

export function BotGlyph({ id, className }: { id: BotGlyphId; className?: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const G: Record<BotGlyphId, ReactNode> = {
    lcd169: (
      <>
        <path d="M5 14.5V7.5a5 5 0 0 1 10 0v7z" {...s} />
        <rect x="7.6" y="5.6" width="4.8" height="5" rx="1" fill="currentColor" />
        <path d="M4 14.5h12" {...s} />
      </>
    ),
    lcd13: (
      <>
        <rect x="6.5" y="1.5" width="7" height="6.5" rx=".6" {...s} />
        <rect x="4.5" y="9" width="11" height="3.4" rx=".8" {...s} />
        <path d="M3 14.8h14" {...s} />
      </>
    ),
    cores3: (
      <>
        <rect x="3.5" y="1.5" width="13" height="13" rx="2.4" {...s} />
        <rect x="6" y="4" width="8" height="6" rx=".6" fill="currentColor" />
        <circle cx="10" cy="12.2" r=".9" fill="currentColor" />
      </>
    ),
    stackchan: (
      <>
        <rect x="5" y=".8" width="10" height="9" rx="1.8" {...s} />
        <rect x="7" y="2.8" width="6" height="4" rx=".5" fill="currentColor" />
        <path d="M8 10v1.6M12 10v1.6M3.5 15V12.4h13V15" {...s} />
      </>
    ),
    mini: (
      <>
        <path d="M5 14.5C3.6 11 3.8 6.5 6 5h8c2.2 1.5 2.4 6 1 9.5z" {...s} />
        <path d="M6 5L5 1.8M14 5l1-3.2" {...s} />
        <rect x="7" y="7" width="6" height="3.4" rx=".6" fill="currentColor" />
      </>
    ),
    voice: (
      <>
        <rect x="7.5" y="1.5" width="5" height="8.5" rx="2.5" {...s} />
        <path d="M4.5 8a5.5 5.5 0 0 0 11 0M10 13.5V15" {...s} />
      </>
    ),
    sleep: (
      <>
        <path d="M13.5 11.5A6 6 0 0 1 7 2.2a6 6 0 1 0 6.5 9.3z" {...s} />
        <path d="M13 2h3l-3 3.4h3" {...s} strokeWidth={1.3} />
      </>
    ),
    party: (
      <>
        <path d="M3 15l3.6-10 6.4 6.4z" {...s} />
        <path d="M12 2.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6zM16 8.5h1.5M15 12l1 1" {...s} strokeWidth={1.3} />
      </>
    ),
    face: (
      <>
        <ellipse cx="6.6" cy="8" rx="3.6" ry="3.2" {...s} />
        <ellipse cx="13.4" cy="8" rx="3.6" ry="3.2" {...s} />
        <circle cx="6.8" cy="8.4" r="1.2" fill="currentColor" />
        <circle cx="13.2" cy="8.4" r="1.2" fill="currentColor" />
        <path d="M3.6 3.2h3.6M12.8 3.2h3.6" {...s} />
      </>
    ),
    family: (
      <>
        <rect x="1.5" y="6" width="5" height="8.5" rx="1.4" {...s} />
        <rect x="7.6" y="3" width="5" height="11.5" rx="1.4" {...s} />
        <rect x="13.7" y="7.5" width="4.8" height="7" rx="1.4" {...s} />
      </>
    ),
    hub: (
      <>
        <circle cx="10" cy="8" r="2.6" {...s} />
        <circle cx="3" cy="3" r="1.6" {...s} />
        <circle cx="17" cy="3" r="1.6" {...s} />
        <circle cx="10" cy="14.4" r="1.4" {...s} />
        <path d="M4.3 4l3.6 2.4M15.7 4l-3.6 2.4M10 10.6v2.4" {...s} />
      </>
    ),
    pendant: (
      <>
        <path d="M7 1l2 4M13 1l-2 4" {...s} />
        <rect x="5" y="5" width="10" height="10.5" rx="3" {...s} />
        <rect x="7.4" y="7.4" width="5.2" height="5.6" rx="1" fill="currentColor" />
      </>
    ),
    up: <path d="M10 1.5v8.5M6.3 6.6L10 10.3l3.7-3.7M3.5 11.5v2.5h13v-2.5" {...s} />,
  };
  return (
    <svg className={cn("vb-glyph", className)} viewBox="0 0 20 16" aria-hidden="true">
      {G[id]}
    </svg>
  );
}
