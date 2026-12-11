// "Learn the buttons": the drawing is the controller. Tap a part on it (or a
// key below it) and the panel says what that part does, in the place you
// pick: on the games menu, in a game, or (five-button) in Settings. The drawn
// screen plays along: left and right flick through the game cards, the
// how-to-play key shows the help, the hold chord goes back to the title.

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { DeviceId, Does, GameCard } from "@/content/tinyfun";
import { TinyFun3, TinyFun5, type Screen } from "./DeviceArt";
import { HoldMark, KeyCap } from "./Keys";

type Mode = { id: string; label: string };

interface Spec {
  device: DeviceId;
  modes: Mode[];
  /** Mode -> part -> what it does */
  does: Record<string, Record<string, Does>>;
  /** The key row, in order */
  keys: { part: string; cap: string; name: string }[];
  /** Parts on the drawing that only explain themselves */
  extras: { part: string; name: string }[];
  /** "Hold L + R" and friends: [part, label, keys, parts to ring] */
  combos: { part: string; label: string; caps: string[]; ring: string[] }[];
  games: GameCard[];
}

function screenFor(spec: Spec, mode: string, part: string, index: number): Screen {
  if (mode === "settings") return { kind: "settings" };
  const g = spec.games[index];
  if (part === "quit") return mode === "game" ? { kind: "card", game: g } : { kind: "title" };
  if (mode === "menu" && (part === "up" || (spec.device === "3" && part === "ok"))) return { kind: "help", game: g };
  return { kind: "card", game: g };
}

function Controller({ spec, title, intro, note, num }: { spec: Spec; title: string; intro: ReactNode; note?: ReactNode; num?: number }) {
  const [mode, setMode] = useState(spec.modes[0].id);
  const [part, setPart] = useState(spec.keys[spec.keys.length - 1].part);
  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0);

  const pick = (p: string) => {
    setPart(p);
    setTick((t) => t + 1);
    if (mode === "menu") {
      const n = spec.games.length;
      if (p === "left" || p === "l") setIndex((i) => (i + n - 1) % n);
      if (p === "right" || p === "r") setIndex((i) => (i + 1) % n);
    }
  };

  const doesHere = spec.does[mode];
  const [what, more] = doesHere[part] ?? doesHere.ok;
  const shown = doesHere[part] ? part : "ok";
  const combo = spec.combos.find((c) => c.part === part);
  const ring = combo ? combo.ring : [part];
  const allParts = [...spec.keys.map((k) => k.part), ...spec.extras.map((e) => e.part)];
  const nameOf = (p: string) =>
    spec.keys.find((k) => k.part === p)?.name ?? spec.extras.find((e) => e.part === p)?.name ?? spec.combos.find((c) => c.part === p)?.label ?? p;
  const visibleCombos = spec.combos.filter((c) => doesHere[c.part]);

  const art = {
    hl: ring,
    on: ring.filter((p) => spec.keys.some((k) => k.part === p)),
    press: tick % 2 === 0 ? null : part,
    screen: screenFor(spec, mode, part, index),
    onPart: (p: string) => pick(p),
    partName: (p: string) => nameOf(p),
  };

  return (
    <div className={cn("tf-stage tf-dark tf-ctrl", spec.device === "3" && "tf-ctrl3")}>
      <div className="tf-glow" style={{ width: 340, height: 340, left: -90, top: 60, background: spec.device === "5" ? "rgba(118,70,232,.35)" : "rgba(200,240,44,.16)" }} />
      <div className="tf-col">
        <div className="tf-a-dev pt-1 md:pt-2">
          {spec.device === "3" ? (
            <TinyFun3 {...(art as unknown as ComponentProps<typeof TinyFun3>)} />
          ) : (
            <TinyFun5 {...(art as unknown as ComponentProps<typeof TinyFun5>)} />
          )}
          <p className="vb-mono mt-2 text-center text-[10.5px] text-gray-500 md:text-xs">tap any part</p>
        </div>
      </div>
      <div className="tf-col">
        <p className="tf-a-eb vb-mono mb-1 text-[11.5px] font-medium uppercase tracking-[1.3px] text-[var(--vb-yellow)]">the controls</p>
        <h2 className="tf-a-h m-0 flex items-center gap-3 font-slackey text-[26px] font-normal leading-tight text-white md:text-4xl">
          {num !== undefined ? (
            <span className="vb-mono grid h-[30px] w-[30px] flex-none place-items-center rounded-full bg-[var(--vb-yellow)] text-[14px] font-bold text-[#0a0a0a] sm:h-8 sm:w-8" aria-hidden="true">
              {num}
            </span>
          ) : null}
          {title}
        </h2>
        <p className="tf-a-intro mb-4 mt-2 text-[15px] leading-relaxed text-gray-300">{intro}</p>
        <div className="tf-a-seg tf-seg mb-4 flex gap-1 rounded-[10px] bg-white/10 p-1" role="group" aria-label="Where are you?">
          {spec.modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => {
                setMode(m.id);
                if (!spec.does[m.id][part]) setPart("ok");
              }}
              className="vb-focus flex-1 whitespace-nowrap rounded-[7px] px-2 py-2 text-[13px] font-semibold text-gray-200"
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="tf-a-info min-h-[150px] rounded-xl border border-white/10 bg-white/[.04] p-3.5 md:min-h-[128px] md:p-5" aria-live="polite">
          <p className="vb-mono m-0 text-[11px] uppercase tracking-[1.2px] text-gray-400">{nameOf(shown)}</p>
          <p className="m-0 mt-1 text-[17px] font-bold leading-snug text-white md:text-xl">{what}</p>
          {more ? <p className="m-0 mt-1.5 text-[14px] leading-relaxed text-gray-300 md:text-[15px]">{more}</p> : null}
        </div>
        <div className="tf-a-pads tf-pads mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Pick a part">
          {spec.keys.map((k) => (
            <button
              key={k.part}
              type="button"
              aria-pressed={part === k.part}
              aria-label={k.name}
              onClick={() => pick(k.part)}
              className="vb-focus grid h-11 min-w-11 place-items-center rounded-lg border border-white/15 bg-white/5 px-1.5"
            >
              <KeyCap k={k.cap} device={spec.device} />
            </button>
          ))}
          {spec.extras.map((e) => (
            <button
              key={e.part}
              type="button"
              aria-pressed={part === e.part}
              onClick={() => pick(e.part)}
              className="vb-focus vb-mono h-11 rounded-lg border border-white/15 bg-white/5 px-2.5 text-[12px] font-medium text-gray-200"
            >
              {e.name}
            </button>
          ))}
        </div>
        {visibleCombos.length ? (
          <div className="tf-a-combo mt-2.5 flex flex-wrap gap-2">
            {visibleCombos.map((c) => (
              <button
                key={c.part}
                type="button"
                aria-pressed={part === c.part}
                onClick={() => pick(c.part)}
                className="tf-combo vb-focus inline-flex h-11 items-center gap-2 rounded-lg border border-dashed border-[var(--vb-yellow)]/60 px-3 text-[13px] font-semibold text-white"
              >
                {c.caps[0] === "hold" ? <HoldMark /> : null}
                {c.caps
                  .filter((x) => x !== "hold")
                  .map((x, i, a) => (
                    <span key={i} className="inline-flex items-center gap-1.5">
                      <KeyCap k={x} device={spec.device} />
                      {i < a.length - 1 ? <span className="text-gray-400">+</span> : null}
                    </span>
                  ))}
                {c.caps.length === 0 ? c.label : null}
              </button>
            ))}
          </div>
        ) : null}
        {note ? <div className="tf-a-note mt-4">{note}</div> : null}
      </div>
      {/* all parts, for screen readers that skip the drawing */}
      <span className="sr-only">Parts: {allParts.map(nameOf).join(", ")}.</span>
    </div>
  );
}

// ------------------------------------------------------------------ the two devices

export function Controller3({ does, games, num }: { does: Record<string, Record<string, Does>>; games: GameCard[]; num?: number }) {
  return (
    <Controller
      num={num}
      title="Three buttons."
      intro="Tap a button on the drawing. Then switch between the games menu and a game: the same buttons do different things."
      spec={{
        device: "3",
        modes: [
          { id: "menu", label: "Picking a game" },
          { id: "game", label: "Playing" },
        ],
        does,
        keys: [
          { part: "l", cap: "L", name: "L" },
          { part: "r", cap: "R", name: "R" },
          { part: "ok", cap: "OK", name: "OK" },
        ],
        extras: [
          { part: "screen", name: "screen" },
          { part: "switch", name: "switch" },
          { part: "usb", name: "USB-C" },
        ],
        combos: [
          { part: "quit", label: "hold L + R", caps: ["hold", "L", "R"], ring: ["l", "r"] },
          { part: "shake", label: "shake it", caps: [], ring: ["screen"] },
        ],
        games,
      }}
    />
  );
}

export function Controller5({ does, games, note, num }: { does: Record<string, Record<string, Does>>; games: GameCard[]; note?: ReactNode; num?: number }) {
  return (
    <Controller
      num={num}
      title="A cross and an OK."
      intro="Tap a button on the drawing. Then switch between the games menu, a game and Settings: the same buttons do different things."
      note={note}
      spec={{
        device: "5",
        modes: [
          { id: "menu", label: "Picking" },
          { id: "game", label: "Playing" },
          { id: "settings", label: "Settings" },
        ],
        does,
        keys: [
          { part: "up", cap: "up", name: "up ▲" },
          { part: "down", cap: "down", name: "down ▼" },
          { part: "left", cap: "left", name: "left ◀" },
          { part: "right", cap: "right", name: "right ▶" },
          { part: "ok", cap: "OK", name: "OK" },
        ],
        extras: [
          { part: "screen", name: "screen" },
          { part: "switch", name: "switch" },
          { part: "usb", name: "USB-C" },
        ],
        combos: [{ part: "quit", label: "hold ◀ + ▶", caps: ["hold", "left", "right"], ring: ["left", "right"] }],
        games,
      }}
    />
  );
}
