// Drawings of the two tinyfuns, front on. They stand in for product photos
// (there's no finished photo of the five-button yet) and they carry the whole
// guide: every part is its own <g data-part>, so a page can ring it (`hl`),
// light it (`on`) or make it a button (`onPart`). The start steps light the
// switch, charging lights the port, the controller diagram lights a key.
//
// Shapes follow the real cases: the three-button v2 (lime frame, dark face,
// three square keys) and the five-button prototype-2 case (purple body with
// two feet, a lime top that drips toward the keys, four arrow caps pointing
// in, round OK). Ported from docs/comps/tinyfun-section/kit.js.

import { useId, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { GameCard } from "@/content/tinyfun";
import { GAME_ICON } from "./GameIcon";

export type Part3 = "l" | "ok" | "r" | "screen" | "switch" | "usb";
export type Part5 = "up" | "down" | "left" | "right" | "ok" | "screen" | "switch" | "usb";

export type Screen =
  | { kind: "title" }
  | { kind: "off" }
  | { kind: "card"; game: GameCard }
  | { kind: "help"; game: GameCard }
  | { kind: "settings" };

interface ArtProps<P extends string> {
  /** Parts with a dashed ring */
  hl?: readonly P[];
  /** Parts lit (white cap) */
  on?: readonly P[];
  /** A part that just got pressed (moves down a little) */
  press?: P | null;
  screen?: Screen;
  /** Overrides the default description. "" = decorative (hidden from screen readers) */
  label?: string;
  /** Makes every part a button */
  onPart?: (p: P) => void;
  partName?: (p: P) => string;
  className?: string;
}

const LIME = "#c8f02c";
const INK = "#0a0a0a";

/** The svg id prefix: useId's colons don't belong in url(#…). */
function useUid() {
  return "tf" + useId().replace(/[^a-zA-Z0-9]/g, "");
}

function a11y(a: { label?: string; onPart?: unknown }) {
  if (a.label === "" && !a.onPart) return { "aria-hidden": true as const };
  return { role: a.onPart ? "group" : "img" };
}

function partProps<P extends string>(p: P, a: ArtProps<P>) {
  const cls = cn("part", a.hl?.includes(p) && "hl", a.on?.includes(p) && "on", a.press === p && "press");
  if (!a.onPart) return { "data-part": p, className: cls };
  const fire = () => a.onPart!(p);
  return {
    "data-part": p,
    className: cls,
    role: "button",
    tabIndex: 0,
    "aria-label": a.partName ? a.partName(p) : p,
    "aria-pressed": a.on?.includes(p) ?? false,
    onClick: fire,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fire();
      }
    },
  };
}

// ------------------------------------------------------------------ what's on the screen

/** "hold up" -> "HOLD ▲", for the drawn how-to-play screen. */
function screenKeys(k: string) {
  const map: Record<string, string> = { lr: "◀▶", ud: "▲▼", up: "▲", down: "▼", left: "◀", right: "▶", cross: "✚", "/": "/", "+": "+" };
  return k
    .split(/\s+/)
    .map((t) => map[t] ?? t.toUpperCase())
    .join(" ");
}

function ScreenContent({ screen, x, y, s, uid }: { screen: Screen; x: number; y: number; s: number; uid: string }) {
  const cx = x + s / 2;
  if (screen.kind === "off")
    return (
      <>
        <rect x={x} y={y} width={s} height={s} fill="#06070a" />
        <path d={`M${x} ${y + s * 0.62}L${x + s} ${y + s * 0.18}V${y}H${x}Z`} fill="#fff" opacity=".05" />
      </>
    );
  if (screen.kind === "card") {
    const g = screen.game;
    const Icon = GAME_ICON[g.icon];
    const band = s * 0.2;
    return (
      <>
        <rect x={x} y={y} width={s} height={s} fill="#07080f" />
        <circle cx={cx} cy={y + s * 0.4} r={s * 0.32} fill={g.tint} opacity=".16" />
        <Icon x={cx - s * 0.2} y={y + s * 0.2} width={s * 0.4} height={s * 0.4} color={g.tint} strokeWidth={2} aria-hidden="true" />
        <rect x={x} y={y + s - band} width={s} height={band} fill="#05060a" opacity=".9" />
        <rect x={x} y={y + s - band} width={s} height={1.4} fill={g.tint} />
        <text x={cx} y={y + s - band * 0.32} textAnchor="middle" fontFamily="Slackey, sans-serif" fontSize={s * 0.115} fill={g.tint}>
          {g.name}
        </text>
      </>
    );
  }
  if (screen.kind === "help") {
    const g = screen.game;
    return (
      <>
        <rect x={x} y={y} width={s} height={s} fill="#07080f" />
        <text x={cx} y={y + s * 0.17} textAnchor="middle" fontFamily="Slackey, sans-serif" fontSize={s * 0.11} fill={g.tint}>
          {g.name}
        </text>
        {g.moves.slice(0, 5).map((m, i) => (
          <text key={i} x={x + s * 0.07} y={y + s * (0.34 + i * 0.13)} fontFamily="Roboto Mono, monospace" fontWeight={700} fontSize={s * 0.066} fill="#e5e7eb">
            {(screenKeys(m.keys) + " ").slice(0, 9).padEnd(9, " ") + m.does.toUpperCase().slice(0, 12)}
          </text>
        ))}
      </>
    );
  }
  if (screen.kind === "settings")
    return (
      <>
        <rect x={x} y={y} width={s} height={s} fill="#07080f" />
        <text x={x + s * 0.07} y={y + s * 0.15} fontFamily="Roboto Mono, monospace" fontWeight={700} fontSize={s * 0.085} fill="#c8cde1">
          Settings
        </text>
        {["VOLUME", "MUSIC", "BRIGHTNESS", "BATTERY", "UPDATE"].map((t, i) => (
          <g key={t}>
            {i === 0 ? <rect x={x + s * 0.04} y={y + s * (0.24 + i * 0.14)} width={s * 0.92} height={s * 0.12} rx={1.5} fill="#2e3046" /> : null}
            <text x={x + s * 0.08} y={y + s * (0.32 + i * 0.14)} fontFamily="Roboto Mono, monospace" fontWeight={700} fontSize={s * 0.068} fill="#e5e7eb">
              {t}
            </text>
          </g>
        ))}
      </>
    );
  // the title screen
  return (
    <>
      <defs>
        <linearGradient id={`${uid}t`} x1="0" x2="1">
          <stop offset="0" stopColor={LIME} />
          <stop offset=".5" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#e879f9" />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={s} height={s} fill="#0a0b1c" />
      <circle cx={cx} cy={y + s * 0.42} r={s * 0.34} fill="#1d1b4a" opacity=".9" />
      <text x={cx} y={y + s * 0.5} textAnchor="middle" fontFamily="Slackey, sans-serif" fontSize={s * 0.2} fill={`url(#${uid}t)`}>
        TinyFun
      </text>
      <rect x={x + s * 0.16} y={y + s * 0.6} width={s * 0.68} height={1.2} fill="#22d3ee" opacity=".7" />
      <text className="blink" x={cx} y={y + s * 0.8} textAnchor="middle" fontFamily="Roboto Mono, monospace" fontWeight={700} fontSize={s * 0.072} fill="#e5e7eb">
        PRESS ANY BUTTON
      </text>
    </>
  );
}

// ------------------------------------------------------------------ three buttons

export function TinyFun3(a: ArtProps<Part3>) {
  const uid = useUid();
  const screen = a.screen ?? { kind: "title" };
  const key = (p: Part3, cx: number) => (
    <g {...partProps(p, a)} key={p}>
      <circle className="ring" cx={cx} cy={170} r={19} />
      <rect x={cx - 13} y={160} width={26} height={22} rx={6} fill="#1b1d21" />
      <rect className="cap" x={cx - 13} y={158} width={26} height={21} rx={6} fill={LIME} stroke={INK} strokeWidth={2} />
      <rect className="hit" x={cx - 15} y={146} width={30} height={46} />
    </g>
  );
  return (
    <svg
      className={cn("tf-dev", a.className)}
      viewBox="0 0 200 274"
      {...a11y(a)}
      aria-label={
        a.label ||
        "The three-button tinyfun from the front: a square screen, three buttons in a row under it, a switch on the right side and a USB-C port at the bottom"
      }
    >
      <defs>
        <clipPath id={`${uid}c`}>
          <rect x="60" y="46" width="80" height="80" rx="3" />
        </clipPath>
        <linearGradient id={`${uid}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f343c" />
          <stop offset="1" stopColor="#22262c" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="266" rx="74" ry="6" fill="#000" opacity=".18" />
      <g {...partProps("switch", a)}>
        <rect className="ring" x="174" y="160" width="22" height="42" rx="9" />
        <rect x="176" y="168" width="11" height="26" rx="3" fill="#1b1d21" stroke={INK} strokeWidth="2" />
        <rect className="hit" x="168" y="150" width="32" height="62" />
      </g>
      <rect x="18" y="8" width="164" height="250" rx="26" fill={LIME} stroke={INK} strokeWidth="3" />
      <rect x="31" y="21" width="138" height="224" rx="16" fill={`url(#${uid}f)`} />
      <g {...partProps("screen", a)}>
        <rect className="ring" x="48" y="34" width="104" height="104" rx="12" />
        <rect x="54" y="40" width="92" height="92" rx="8" fill={LIME} />
        <rect x="59" y="45" width="82" height="82" rx="4" fill="#06070a" stroke={INK} strokeWidth="1.5" />
        <g clipPath={`url(#${uid}c)`}>
          <ScreenContent screen={screen} x={60} y={46} s={80} uid={uid} />
        </g>
      </g>
      {key("l", 70)}
      {key("ok", 100)}
      {key("r", 130)}
      <g {...partProps("usb", a)}>
        <rect className="ring" x="76" y="248" width="48" height="20" rx="9" />
        <rect x="85" y="253" width="30" height="8" rx="4" fill="#1b1d21" stroke={INK} strokeWidth="1.5" />
        <rect className="hit" x="74" y="242" width="52" height="30" />
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------ five buttons

const CX = 80;
const CY = 247;
const ARM = "M71 214.5h18q2.5 0 2.5 2.5v12.5l-11.5 9-11.5-9V217q0-2.5 2.5-2.5z";

export function TinyFun5(a: ArtProps<Part5>) {
  const uid = useUid();
  const screen = a.screen ?? { kind: "title" };
  const arm = (p: Part5, rot: number): ReactNode => (
    <g {...partProps(p, a)} key={p}>
      <g transform={`rotate(${rot} ${CX} ${CY})`}>
        <circle className="ring" cx={CX} cy={CY - 21} r={16} />
        <path d={ARM} transform="translate(0 2)" fill="#2a1a63" />
        <path className="cap" d={ARM} fill={LIME} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <rect className="hit" x={CX - 14} y={CY - 40} width={28} height={30} />
      </g>
    </g>
  );
  return (
    <svg
      className={cn("tf-dev", a.className)}
      viewBox="0 0 200 356"
      {...a11y(a)}
      aria-label={
        a.label ||
        "The five-button tinyfun from the front: a square screen in a lime top, a cross of four arrow buttons with a round OK button beside it, a switch on the right side and a USB-C port between its two feet"
      }
    >
      <defs>
        <clipPath id={`${uid}c`}>
          <rect x="61" y="55" width="78" height="78" rx="3" />
        </clipPath>
        <linearGradient id={`${uid}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset=".55" stopColor="#6d3fe0" />
          <stop offset="1" stopColor="#4c25b0" />
        </linearGradient>
        <linearGradient id={`${uid}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6f55a" />
          <stop offset="1" stopColor="#bfe32a" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="350" rx="70" ry="5" fill="#000" opacity=".18" />
      <g {...partProps("switch", a)}>
        <rect className="ring" x="163" y="220" width="26" height="40" rx="10" />
        <rect x="166" y="228" width="13" height="22" rx="3" fill="#1b1d21" stroke={INK} strokeWidth="2" />
        <rect className="hit" x="160" y="212" width="40" height="56" />
      </g>
      <path
        d="M44 22H156Q172 22 172 38V252C172 268 180 290 180 314C180 334 170 346 154 346C140 346 134 336 134 322V300Q134 290 124 290H76Q66 290 66 300V322C66 336 60 346 46 346C30 346 20 334 20 314C20 290 28 268 28 252V38Q28 22 44 22Z"
        fill={`url(#${uid}b)`}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        d="M86 32V16Q86 5 97 5H103Q114 5 114 16V32ZM94 15a6 3 0 1 0 12 0a6 3 0 1 0-12 0Z"
        fill={`url(#${uid}f)`}
        stroke={INK}
        strokeWidth="2.5"
      />
      <path
        d="M48 28H152Q166 28 166 42V184C166 195 152 195 152 184V178C152 173 147 172 141 172H133C127 172 124 175 124 181V189C124 200 110 200 110 189V178C110 174 106 172 101 172H75C69 172 66 175 66 181V195C66 206 52 206 52 195V181C52 175 49 172 44 172Q34 172 34 161V42Q34 28 48 28Z"
        fill={`url(#${uid}f)`}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <g {...partProps("screen", a)}>
        <rect className="ring" x="48" y="42" width="104" height="104" rx="12" />
        <rect x="55" y="49" width="90" height="90" rx="6" fill="#0b0b14" stroke={INK} strokeWidth="2" />
        <g clipPath={`url(#${uid}c)`}>
          <ScreenContent screen={screen} x={61} y={55} s={78} uid={uid} />
        </g>
      </g>
      {arm("up", 0)}
      {arm("right", 90)}
      {arm("down", 180)}
      {arm("left", 270)}
      <g {...partProps("ok", a)}>
        <circle className="ring" cx="141" cy="245" r="20" />
        <circle cx="141" cy="247" r="13" fill="#2a1a63" />
        <circle className="cap" cx="141" cy="245" r="13" fill={LIME} stroke={INK} strokeWidth="2" />
        <rect className="hit" x="120" y="224" width="42" height="42" />
      </g>
      <g {...partProps("usb", a)}>
        <rect className="ring" x="78" y="280" width="44" height="22" rx="9" />
        <rect x="86" y="286" width="28" height="8" rx="4" fill="#111" stroke={INK} strokeWidth="1.5" />
        <rect className="hit" x="70" y="276" width="60" height="30" />
      </g>
    </svg>
  );
}

/** Either drawing, by device. */
export function DeviceArt({ id, ...rest }: { id: "3" | "5" } & ArtProps<string>) {
  return id === "3" ? <TinyFun3 {...(rest as ArtProps<Part3>)} /> : <TinyFun5 {...(rest as ArtProps<Part5>)} />;
}
