// Drawings of the vizMac fleet, front on: the Mac running vizMac, the keyboard,
// the desk controller (both builds) and vizMac mini, plus a WLED light (the
// lights are things the fleet runs, not things we build). Same language as
// tinyfun's DeviceArt: flat fills, one ink outline, a soft floor shadow, every
// part its own <g data-part> so a page can ring it (`hl`) or light it (`on`).
// Real device screens go in as <image>, never redrawn by hand.
//
// Ported from docs/comps/vizmac-fleet/art.js (renders/art-sheet.png). Shapes
// follow the real hardware: controller-sine.jpg (the second controller, with
// its four key switches) and mini-xorcery.jpg (the tinyfun 2.0 board in its
// clear vizMac case). Styles: .vm-dev in vizmac.css.

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const INK = "#0a0a0a";
const ACC = "#7AA2FF";

export type MacPart = "menubar" | "menu" | "webui";
export type CtlPart = "leds" | "screen" | "ko" | "knob" | "key1" | "key2" | "key3" | "key4";
export type MiniPart = "screen" | "up" | "down" | "left" | "right" | "ok" | "glow";

/** Where a drawing sits when it's nested in a bigger SVG (the hub diagram, the share card). */
export type Box = { x: number; y: number; width: number; height: number };

interface ArtProps<P extends string> {
  box?: Box;
  /** Parts with a dashed ring */
  hl?: readonly P[];
  /** Parts lit (white cap) */
  on?: readonly P[];
  /** Overrides the default description. "" = decorative (hidden from screen readers) */
  label?: string;
  className?: string;
}

/** svg ids: useId's colons don't belong in url(#…). */
function useUid() {
  return "vm" + useId().replace(/[^a-zA-Z0-9]/g, "");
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

// ------------------------------------------------------------------ the Mac

const TILES = ["#FF9A3C", "#B18CFF", "#5EEAD4", "#FFD166", "#5AA9FF", "#ff6b9a"];

/** A MacBook running vizMac: the skull in the menu bar, the web UI open. Drawn, not the real UI. */
export function MacArt(a: ArtProps<MacPart>) {
  const u = useUid();
  const menuOpen = a.hl?.includes("menu") || a.on?.includes("menu");
  return (
    <svg
      className={cn("vm-dev", a.className)}
      viewBox="0 0 300 206" {...a.box}
      {...a11y(a.label, "A MacBook running vizMac: a skull in the menu bar and the vizMac web UI open on screen")}
    >
      <defs>
        <linearGradient id={`${u}w`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#25305e" />
          <stop offset=".6" stopColor="#141a33" />
          <stop offset="1" stopColor="#0e1014" />
        </linearGradient>
        <radialGradient id={`${u}g`} cx=".78" cy=".85" r=".6">
          <stop offset="0" stopColor={ACC} stopOpacity=".55" />
          <stop offset="1" stopColor={ACC} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${u}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9ebef" />
          <stop offset="1" stopColor="#b9bec5" />
        </linearGradient>
        <linearGradient id={`${u}p`} x1="0" x2="1">
          <stop offset="0" stopColor="#ff5f6d" />
          <stop offset=".35" stopColor="#ffc371" />
          <stop offset=".7" stopColor="#5EEAD4" />
          <stop offset="1" stopColor={ACC} />
        </linearGradient>
        <clipPath id={`${u}c`}>
          <rect x="40" y="18" width="220" height="136" rx="3" />
        </clipPath>
      </defs>
      <ellipse cx="150" cy="198" rx="136" ry="6" fill="#000" opacity=".18" />
      <rect x="28" y="6" width="244" height="160" rx="11" fill="#1b1d21" stroke={INK} strokeWidth="3" />
      <g clipPath={`url(#${u}c)`}>
        <rect x="40" y="18" width="220" height="136" fill={`url(#${u}w)`} />
        <rect x="40" y="18" width="220" height="136" fill={`url(#${u}g)`} />
        <Part p="webui" a={a}>
          <rect className="ring" x="49" y="35" width="134" height="112" rx="8" />
          <rect x="52" y="38" width="128" height="106" rx="5" fill="#0e1014" stroke={INK} strokeWidth="1.5" />
          <rect x="52" y="38" width="128" height="12" rx="5" fill="#262a33" />
          <rect x="52" y="45" width="128" height="5" fill="#262a33" />
          <circle cx="59" cy="44" r="2" fill="#ff5f57" />
          <circle cx="66" cy="44" r="2" fill="#febc2e" />
          <circle cx="73" cy="44" r="2" fill="#28c840" />
          <text x="62" y="64" fontFamily="Slackey, sans-serif" fontSize="10" fill="#fff">
            vizMac
          </text>
          <rect x="140" y="56" width="32" height="9" rx="4.5" fill={ACC} />
          {TILES.map((c, i) => {
            const x = 62 + (i % 3) * 38;
            const y = 70 + Math.floor(i / 3) * 26;
            return (
              <g key={c}>
                <rect x={x} y={y} width="34" height="22" rx="3" fill="#1d2130" />
                <rect x={x + 4} y={y + 4} width="12" height="3" rx="1.5" fill={c} />
                <rect x={x + 4} y={y + 11} width="24" height="2.5" rx="1.2" fill="#3a4157" />
                <rect x={x + 4} y={y + 16} width="16" height="2.5" rx="1.2" fill="#3a4157" />
              </g>
            );
          })}
          <rect x="62" y="124" width="110" height="5" rx="2.5" fill={`url(#${u}p)`} />
          <rect x="62" y="133" width="70" height="3" rx="1.5" fill="#3a4157" />
        </Part>
        <rect x="40" y="18" width="220" height="10" fill="#eef1f6" opacity=".92" />
        <circle cx="48" cy="23" r="2.2" fill="#30343c" />
        <rect x="55" y="21.5" width="14" height="3" rx="1.5" fill="#6b7280" />
        <rect x="73" y="21.5" width="10" height="3" rx="1.5" fill="#9ca3af" />
        <Part p="menubar" a={a}>
          <rect className="ring" x="187" y="16.5" width="18" height="14" rx="4" />
          <rect x="189.5" y="19" width="13" height="8.5" rx="2.2" fill={ACC} stroke={INK} strokeWidth="1" />
          <path d="M196 20.4c-1.9 0-3.2 1.2-3.2 2.8 0 .9.4 1.5 1 1.9v1.1h4.4v-1.1c.6-.4 1-1 1-1.9 0-1.6-1.3-2.8-3.2-2.8z" fill={INK} />
          <circle cx="194.8" cy="23.2" r=".7" fill={ACC} />
          <circle cx="197.2" cy="23.2" r=".7" fill={ACC} />
        </Part>
        <rect x="210" y="21.5" width="7" height="3" rx="1.5" fill="#6b7280" />
        <rect x="221" y="21.5" width="7" height="3" rx="1.5" fill="#6b7280" />
        <rect x="232" y="21.5" width="20" height="3" rx="1.5" fill="#6b7280" />
        <Part p="menu" a={a}>
          <rect className="ring" x="182" y="29" width="74" height="66" rx="6" />
          <g opacity={menuOpen ? 1 : 0}>
            <rect x="185" y="31" width="68" height="60" rx="4" fill="#f3f4f6" stroke={INK} strokeWidth="1" />
            {[
              [37, 40, "#9ca3af"],
              [45, 52, "#4b5563"],
              [52, 46, "#4b5563"],
              [59, 50, "#4b5563"],
              [68, 44, "#4b5563"],
              [77, 36, "#4b5563"],
              [84, 30, "#4b5563"],
            ].map(([y, w, c]) => (
              <rect key={y} x="190" y={y} width={w} height="3" rx="1.5" fill={c as string} />
            ))}
          </g>
        </Part>
      </g>
      <circle cx="150" cy="12" r="1.6" fill="#30343c" />
      <path d="M8 166H292L286 182Q284 188 277 188H23Q16 188 14 182Z" fill={`url(#${u}b)`} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <rect x="128" y="166" width="44" height="5" rx="2.5" fill="#9aa0a8" />
    </svg>
  );
}

// ------------------------------------------------------------------ the keyboard

// Tenkeyless rows, widths in key units. Negative entries are gaps.
const ROWS = [
  [1, -1, 1, 1, 1, 1, -0.5, 1, 1, 1, 1, -0.5, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
];
const NAV = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [], [-1, 1, -1], [1, 1, 1]];
const U = 21;
const X0 = 20;
const Y0 = 18;
const GAP = 7;
const NX = X0 + 15 * U + 10;
const KW = NX + 3 * U + 18;
const KH = Y0 + 6 * U + GAP + 16;

type Key = { x: number; y: number; w: number };
const KEYS: Key[] = (() => {
  const out: Key[] = [];
  const row = (cells: number[], x0: number, r: number) => {
    let x = x0;
    const y = Y0 + r * U + (r > 0 ? GAP : 0);
    for (const w of cells) {
      if (w < 0) {
        x += -w * U;
        continue;
      }
      out.push({ x, y, w: w * U });
      x += w * U;
    }
  };
  ROWS.forEach((cells, r) => row(cells, X0, r));
  NAV.forEach((cells, r) => row(cells, NX, r));
  return out;
})();

/** A tenkeyless keyboard, every key lit its own colour (rainbow along x), or all one `hue`. */
export function KeyboardArt(a: ArtProps<"keys"> & { hue?: string }) {
  const hueAt = (x: number, y: number) => a.hue ?? `hsl(${Math.round((x / 400) * 300 + y * 0.4 + 330) % 360} 95% 62%)`;
  return (
    <svg className={cn("vm-dev", a.className)} viewBox={`0 0 ${KW} ${KH + 10}`} {...a.box} {...a11y(a.label, "A tenkeyless keyboard with every key lit its own colour")}>
      <ellipse cx={KW / 2} cy={KH + 4} rx={KW / 2 - 14} ry="6" fill="#000" opacity=".18" />
      <rect x="6" y="6" width={KW - 12} height={KH - 8} rx="11" fill="#121417" stroke={INK} strokeWidth="3" />
      <rect x="12" y="12" width={KW - 24} height={KH - 20} rx="7" fill="#181b20" />
      <Part p="keys" a={a}>
        <rect className="ring" x="14" y="12" width={KW - 28} height={KH - 22} rx="8" />
        {KEYS.map(({ x, y, w }) => {
          const c = hueAt(x + w / 2, y);
          return (
            <g key={`${x}-${y}`}>
              <rect x={x + 0.5} y={y + 0.5} width={w - 1} height={U - 1} rx="3" fill={c} />
              <rect x={x + 2.2} y={y + 1.6} width={w - 4.4} height={U - 5.6} rx="2.4" fill="#1d2025" stroke={INK} strokeWidth=".8" />
              <rect x={x + 4.5} y={y + 4} width={Math.min(5, w - 9)} height="2" rx="1" fill={c} opacity=".9" />
            </g>
          );
        })}
      </Part>
      {/* a VIZMAC plate where the real one has its maker's logo */}
      <rect x={NX + 6} y={Y0 + 3 * U + GAP + 5} width={3 * U - 12} height="9" rx="2" fill="#0d0f12" />
      <text
        x={NX + 1.5 * U}
        y={Y0 + 3 * U + GAP + 12}
        textAnchor="middle"
        fontFamily="Roboto Mono, monospace"
        fontWeight={700}
        fontSize="5.5"
        fill="#6b7280"
        letterSpacing="1"
      >
        VIZMAC
      </text>
    </svg>
  );
}

// ------------------------------------------------------------------ the desk controller

function Skull({ cx, cy, s, color }: { cx: number; cy: number; s: number; color: string }) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <path
        d="M0-13C8.5-13 14-7 14 0.5 14 5.5 11.5 8 10 9.2V14H-10V9.2C-11.5 8-14 5.5-14 0.5-14-7-8.5-13 0-13Z"
        fill="none"
        stroke={color}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <ellipse cx="-5.2" cy="1" rx="3.6" ry="3.4" fill={color} />
      <ellipse cx="5.2" cy="1" rx="3.6" ry="3.4" fill={color} />
      <path d="M-4 14V10M0 14V10M4 14V10" stroke={color} strokeWidth="2" />
    </g>
  );
}

const CAP_LEGEND: ReactNode[] = [
  <g key="sk" transform="translate(0 -1)">
    <Skull cx={0} cy={0} s={0.42} color="#f3f4f6" />
    <path d="M-6 9L6 15M6 9L-6 15" stroke="#f3f4f6" strokeWidth="1.6" />
  </g>,
  <text key="1" y="4" textAnchor="middle" fontFamily="Georgia, serif" fontSize="13" fill="#f3f4f6">
    1
  </text>,
  <text key="2" y="4" textAnchor="middle" fontFamily="Georgia, serif" fontSize="13" fill="#f3f4f6">
    2
  </text>,
  <text key="x" y="5" textAnchor="middle" fontFamily="Roboto, sans-serif" fontWeight={700} fontSize="15" fill="#f3f4f6">
    X
  </text>,
];

/**
 * The desk controller: LED window, screen, KO + knob, and (keys, the default)
 * the second build's column of four key switches. keys={false} = the first build.
 * `screen` is a 480×640 device capture, `leds` a 480×248 render of the 16×8 panel.
 */
export function ControllerArt(a: ArtProps<CtlPart> & { keys?: boolean; screen?: string; leds?: string }) {
  const u = useUid();
  const keysOn = a.keys !== false;
  const W = keysOn ? 214 : 160;
  const sx = keysOn ? 22 : 21; // left of the LED window / screen column
  const cw = 118; // that column's width
  const ledY = keysOn ? 22 : 36;
  const ledH = (cw - 6) / 2;
  const scrY = ledY + 70;
  const scrH = ((cw - 12) * 4) / 3;
  const blockY = scrY + 156;
  const H = blockY + 46;
  return (
    <svg
      className={cn("vm-dev", a.className)}
      viewBox={`0 0 ${W} ${H + 10}`} {...a.box}
      {...a11y(
        a.label,
        keysOn
          ? "The vizMac desk controller: a 16 by 8 LED window at the top, a screen, a KO button and a knob below it, and a column of four key switches on the right"
          : "The first vizMac desk controller: a 16 by 8 LED window at the top, a screen, a KO button and a knob below it",
      )}
    >
      <defs>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e8eaee" />
          <stop offset=".55" stopColor="#cdd1d7" />
          <stop offset="1" stopColor="#b6bbc3" />
        </linearGradient>
        <linearGradient id={`${u}k`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1f3f5" />
          <stop offset="1" stopColor="#c7cbd1" />
        </linearGradient>
        <radialGradient id={`${u}n`} cx=".38" cy=".32" r=".7">
          <stop offset="0" stopColor="#5b5f66" />
          <stop offset="1" stopColor="#121316" />
        </radialGradient>
        <clipPath id={`${u}l`}>
          <rect x={sx + 3} y={ledY + 3} width={cw - 6} height={ledH} rx="2" />
        </clipPath>
        <clipPath id={`${u}c`}>
          <rect x={sx + 6} y={scrY + 6} width={cw - 12} height={scrH} rx="2" />
        </clipPath>
      </defs>
      <ellipse cx={W / 2} cy={H + 4} rx={W / 2 - 10} ry="6" fill="#000" opacity=".18" />
      <rect x="9" y="12" width={W - 12} height={H - 6} rx="16" fill="#1d1f23" stroke={INK} strokeWidth="3" />
      <rect x="5" y="6" width={W - 12} height={H - 8} rx="16" fill={`url(#${u}s)`} stroke={INK} strokeWidth="3" />
      {keysOn ? (
        <>
          <Skull cx={173} cy={36} s={1.12} color={INK} />
          <Skull cx={173} cy={72} s={1} color={INK} />
        </>
      ) : (
        <Skull cx={30} cy={20} s={0.5} color="#1D1F23" />
      )}
      <Part p="leds" a={a}>
        <rect className="ring" x={sx - 4} y={ledY - 4} width={cw + 8} height={ledH + 14} rx="8" />
        <rect x={sx} y={ledY} width={cw} height={ledH + 6} rx="5" fill="#08090b" stroke={INK} strokeWidth="2" />
        <g clipPath={`url(#${u}l)`}>
          {a.leds ? <image href={a.leds} x={sx + 3} y={ledY + 3} width={cw - 6} height={ledH + 2} preserveAspectRatio="none" /> : null}
        </g>
        <rect x={sx} y={ledY} width={cw} height={ledH + 6} rx="5" fill="#fff" opacity=".06" />
      </Part>
      <Part p="screen" a={a}>
        <rect className="ring" x={sx - 4} y={scrY - 4} width={cw + 8} height={scrH + 20} rx="9" />
        <rect x={sx - 2} y={scrY - 2} width={cw + 4} height={scrH + 16} rx="7" fill="#c2c6cc" stroke={INK} strokeWidth="1.2" />
        <rect x={sx} y={scrY} width={cw} height={scrH + 12} rx="5" fill="#0b0c0e" />
        <g clipPath={`url(#${u}c)`}>
          <rect x={sx + 6} y={scrY + 6} width={cw - 12} height={scrH} fill="#06070a" />
          {a.screen ? (
            <image href={a.screen} x={sx + 6} y={scrY + 6} width={cw - 12} height={scrH} preserveAspectRatio="xMidYMid slice" />
          ) : null}
        </g>
      </Part>
      <rect x={sx} y={blockY} width={cw} height="36" rx="6" fill={`url(#${u}k)`} stroke={INK} strokeWidth="1.5" />
      <Part p="ko" a={a}>
        <circle className="ring" cx={sx + 24} cy={blockY + 18} r="14" />
        <circle cx={sx + 24} cy={blockY + 18} r="9.5" fill="#b4b9c0" />
        <circle className="cap" cx={sx + 24} cy={blockY + 18} r="7.2" fill="#141518" />
      </Part>
      <Part p="knob" a={a}>
        <circle className="ring" cx={sx + 80} cy={blockY + 16} r="24" />
        <circle cx={sx + 80} cy={blockY + 18} r="19" fill="#050506" />
        <circle cx={sx + 80} cy={blockY + 16} r="19" fill="#1a1b1e" stroke={INK} strokeWidth="1.5" strokeDasharray="2 2" />
        <circle cx={sx + 80} cy={blockY + 16} r="14" fill={`url(#${u}n)`} />
        <path d={`M${sx + 80} ${blockY + 16}L${sx + 89} ${blockY + 6}`} stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      </Part>
      {keysOn ? (
        <>
          <rect x="146" y="92" width="54" height="194" rx="7" fill="#0f1012" stroke={INK} strokeWidth="1.5" />
          {([0, 1, 2, 3] as const).map((i) => {
            const y = 96 + i * 47.5;
            return (
              <Part key={i} p={`key${i + 1}` as CtlPart} a={a}>
                <rect className="ring" x="147" y={y - 2} width="52" height="48" rx="8" />
                <rect x="150" y={y + 2} width="46" height="42" rx="6" fill="#050506" />
                <rect className="cap" x="150" y={y} width="46" height="41" rx="6" fill="#1e2024" stroke={INK} strokeWidth="1.5" />
                <rect x="154.5" y={y + 3} width="37" height="30" rx="4.5" fill="#2a2d32" />
                <g transform={`translate(173 ${y + 17})`}>{CAP_LEGEND[i]}</g>
              </Part>
            );
          })}
        </>
      ) : null}
    </svg>
  );
}

// ------------------------------------------------------------------ vizMac mini

// a d-pad arm pointing up, centred on (0,0) = the d-pad's middle
const ARM = "M-10-30H10Q12.5-30 12.5-27.5V-16L0-7-12.5-16V-27.5Q-12.5-30-10-30Z";
const PAD_X = 60;
const PAD_Y = 204;

/**
 * vizMac mini: the tinyfun 2.0 board in its clear case, purple screen frame and
 * d-pad, round OK. `screen` is a 480×480 device capture; `hue` tints the glow
 * (the one WS2812 shows the mode's average colour).
 */
export function MiniArt(a: ArtProps<MiniPart> & { screen?: string; hue?: string }) {
  const u = useUid();
  const hue = a.hue ?? ACC;
  const arm = (p: MiniPart, rot: number) => (
    <Part key={p} p={p} a={a}>
      <g transform={`translate(${PAD_X} ${PAD_Y}) rotate(${rot})`}>
        <circle className="ring" cx="0" cy="-18" r="16" />
        <path d={ARM} transform="translate(0 2.4)" fill="#2a1a63" />
        <path className="cap" d={ARM} fill={`url(#${u}d)`} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d={ARM} transform="translate(0 -9.5) scale(.5)" fill="none" stroke="#d6c8ff" strokeWidth="2.2" opacity=".6" />
      </g>
    </Part>
  );
  return (
    <svg
      className={cn("vm-dev", a.className)}
      viewBox="0 0 164 306" {...a.box}
      {...a11y(a.label, "vizMac mini: a clear handheld with a purple frame around a square screen, a purple cross of four arrow buttons and a round OK button")}
    >
      <defs>
        <linearGradient id={`${u}f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f6f9" />
          <stop offset=".6" stopColor="#dde2e8" />
          <stop offset="1" stopColor="#c9cfd8" />
        </linearGradient>
        <pattern id={`${u}t`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0V5" stroke="#fff" strokeWidth="1.2" opacity=".55" />
        </pattern>
        <linearGradient id={`${u}p`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a582fb" />
          <stop offset=".55" stopColor="#7c4fe8" />
          <stop offset="1" stopColor="#5b2fc9" />
        </linearGradient>
        <pattern id={`${u}r`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
          <path d="M0 0V6" stroke="#d8c8ff" strokeWidth="1.4" opacity=".35" />
        </pattern>
        <linearGradient id={`${u}d`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a582fb" />
          <stop offset="1" stopColor="#6d3fe0" />
        </linearGradient>
        <radialGradient id={`${u}g`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor={hue} stopOpacity=".55" />
          <stop offset="1" stopColor={hue} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${u}c`}>
          <rect x="37" y="42" width="86" height="86" rx="2" />
        </clipPath>
      </defs>
      <ellipse cx="84" cy="296" rx="66" ry="6" fill="#000" opacity=".18" />
      <path d="M74 286v20" stroke="#111" strokeWidth="9" strokeLinecap="round" />
      <rect x="12" y="12" width="146" height="278" rx="28" fill="#1b1d21" stroke={INK} strokeWidth="3" />
      <rect x="6" y="6" width="146" height="278" rx="28" fill={`url(#${u}f)`} stroke={INK} strokeWidth="3" />
      <rect x="6" y="6" width="146" height="278" rx="28" fill={`url(#${u}t)`} />
      <Part p="glow" a={a}>
        <ellipse className="ring" cx="79" cy="214" rx="66" ry="54" />
        <ellipse cx="79" cy="214" rx="64" ry="52" fill={`url(#${u}g)`} />
      </Part>
      <rect x="20" y="20" width="118" height="132" rx="15" fill="#3b1f8a" />
      <rect x="18" y="17" width="118" height="132" rx="15" fill={`url(#${u}p)`} stroke={INK} strokeWidth="2.5" />
      <rect x="18" y="17" width="118" height="132" rx="15" fill={`url(#${u}r)`} />
      <rect x="24" y="23" width="106" height="120" rx="11" fill="none" stroke="#e9ddff" strokeWidth="1" opacity=".35" />
      <Part p="screen" a={a}>
        <rect className="ring" x="29" y="34" width="102" height="102" rx="7" />
        <rect x="33" y="38" width="94" height="94" rx="4" fill="#06070a" stroke={INK} strokeWidth="1.5" />
        <g clipPath={`url(#${u}c)`}>
          <rect x="37" y="42" width="86" height="86" fill="#07080f" />
          {a.screen ? <image href={a.screen} x="37" y="42" width="86" height="86" preserveAspectRatio="xMidYMid slice" /> : null}
        </g>
      </Part>
      {arm("up", 0)}
      {arm("right", 90)}
      {arm("down", 180)}
      {arm("left", 270)}
      <Part p="ok" a={a}>
        <circle className="ring" cx="114" cy="176" r="18" />
        <circle cx="114" cy="178.4" r="12" fill="#2a1a63" />
        <circle className="cap" cx="114" cy="176" r="12" fill={`url(#${u}d)`} stroke={INK} strokeWidth="2" />
        <circle cx="114" cy="176" r="6.5" fill="none" stroke="#c4b5fd" strokeWidth="1.2" opacity=".7" />
      </Part>
      <circle cx="132" cy="250" r="7" fill="none" stroke="#9aa3b0" strokeWidth="1.5" opacity=".7" />
      <circle cx="30" cy="250" r="7" fill="none" stroke="#9aa3b0" strokeWidth="1.5" opacity=".7" />
    </svg>
  );
}

// ------------------------------------------------------------------ a WLED light

const WLED_DOTS = (() => {
  const out: { x: number; y: number; c: string }[] = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 32; x++) {
      const t = (x / 31) * 360;
      const v = 0.55 + 0.45 * Math.sin(x / 3 + y / 1.6);
      out.push({ x: 12 + x * 5, y: 12 + y * 5, c: `hsl(${Math.round(t + 20) % 360} 95% ${Math.round(38 + v * 24)}%)` });
    }
  return out;
})();

/** A WLED light (a 32×8 matrix). Generic on purpose: the lights aren't ours. */
export function WledArt({ label, className, box }: { label?: string; className?: string; box?: Box }) {
  return (
    <svg className={cn("vm-dev", className)} viewBox="0 0 180 64" {...box} {...a11y(label, "A WLED light: a 32 by 8 LED matrix")}>
      <ellipse cx="90" cy="58" rx="80" ry="4" fill="#000" opacity=".18" />
      <rect x="4" y="4" width="172" height="48" rx="6" fill="#0b0c0f" stroke={INK} strokeWidth="2.5" />
      {WLED_DOTS.map((d) => (
        <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r="1.9" fill={d.c} />
      ))}
    </svg>
  );
}

// ------------------------------------------------------------------ 20×16 line marks

export type FleetGlyphId = "mac" | "kbd" | "ctl" | "mini" | "wled" | "hub" | "modes" | "up";

/** Line marks for chips, the jump bar and links. currentColor. */
export function FleetGlyph({ id, className }: { id: FleetGlyphId; className?: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const g: Record<FleetGlyphId, ReactNode> = {
    mac: (
      <>
        <rect x="3" y="2" width="14" height="9.5" rx="1.5" {...s} />
        <path d="M1 13.5h18" {...s} />
        <rect x="11.5" y="3.8" width="3.4" height="2.2" rx=".6" fill="currentColor" />
      </>
    ),
    kbd: (
      <>
        <rect x="1" y="4" width="18" height="9" rx="1.6" {...s} />
        <path d="M4 7h1M7 7h1M10 7h1M13 7h1M16 7h0.1M6 10.2h8" {...s} />
      </>
    ),
    ctl: (
      <>
        <rect x="4" y="1" width="12" height="14.5" rx="2" {...s} />
        <rect x="6.2" y="3" width="5" height="2.6" rx=".5" fill="currentColor" />
        <rect x="6.2" y="7" width="5" height="4.4" rx=".6" {...s} strokeWidth={1.2} />
        <circle cx="13.6" cy="13.1" r="1.2" fill="currentColor" />
      </>
    ),
    mini: (
      <>
        <rect x="5" y="1" width="10" height="14.5" rx="2.6" {...s} />
        <rect x="7.2" y="3.2" width="5.6" height="5" rx=".6" fill="currentColor" />
        <path d="M8.6 11.8h2.6M9.9 10.5v2.6" {...s} strokeWidth={1.3} />
      </>
    ),
    wled: <path d="M10 1.5a5 5 0 0 0-3 9v2h6v-2a5 5 0 0 0-3-9zM8 15h4" {...s} />,
    hub: (
      <>
        <circle cx="10" cy="8" r="2.6" {...s} />
        <circle cx="3" cy="3" r="1.6" {...s} />
        <circle cx="17" cy="3" r="1.6" {...s} />
        <circle cx="10" cy="14.4" r="1.4" {...s} />
        <path d="M4.3 4l3.6 2.4M15.7 4l-3.6 2.4M10 10.6v2.4" {...s} />
      </>
    ),
    modes: (
      <>
        <circle cx="3" cy="8" r="2.2" fill="#FF9A3C" />
        <circle cx="7.2" cy="8" r="2.2" fill="#B18CFF" />
        <circle cx="11.4" cy="8" r="2.2" fill="#5EEAD4" />
        <circle cx="15.6" cy="8" r="2.2" fill="#FFD166" />
      </>
    ),
    up: <path d="M10 1.5v8.5M6.3 6.6L10 10.3l3.7-3.7M3.5 11.5v2.5h13v-2.5" {...s} strokeWidth={1.7} />,
  };
  return (
    <svg className={cn("vm-glyph", className)} viewBox="0 0 20 16" aria-hidden="true">
      {g[id]}
    </svg>
  );
}
