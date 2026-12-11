// Key caps and device marks. One notation for both tinyfuns (see the header
// of content/tinyfun.ts): "hold L + R", "lr", "hold up", "OK"…

import { Fragment } from "react";
import { cn } from "@/lib/utils";
import type { DeviceId, Move } from "@/content/tinyfun";

export type PadDir = "up" | "down" | "left" | "right" | "lr" | "ud" | "cross";

const PAD_NAME: Record<PadDir, string> = {
  up: "up",
  down: "down",
  left: "left",
  right: "right",
  lr: "left or right",
  ud: "up or down",
  cross: "any way on the cross",
};

const LIME = "#c8f02c";

/** The five-button cross, with the pressed arm(s) lit. */
export function PadGlyph({ dir, className }: { dir: PadDir; className?: string }) {
  const on = (k: "up" | "down" | "left" | "right") =>
    dir === "cross" || dir === k || (dir === "lr" && (k === "left" || k === "right")) || (dir === "ud" && (k === "up" || k === "down"));
  const arm = (k: "up" | "down" | "left" | "right") =>
    on(k) ? { fill: LIME, stroke: "#0a0a0a" } : { fill: "#e5e7eb", stroke: "#9ca3af" };
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" strokeWidth={1.4} strokeLinejoin="round">
      <path d="M9 2.5h6v6.5l-3 2.4-3-2.4z" {...arm("up")} />
      <path d="M9 21.5h6v-6.5l-3-2.4-3 2.4z" {...arm("down")} />
      <path d="M2.5 9v6h6.5l2.4-3-2.4-3z" {...arm("left")} />
      <path d="M21.5 9v6h-6.5l-2.4-3 2.4-3z" {...arm("right")} />
    </svg>
  );
}

/** "Hold": a ring that fills, like the one on the screen. */
export function HoldMark({ className }: { className?: string }) {
  return (
    <span className={cn("tf-hold", className)}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="2" />
        <path d="M8 2a6 6 0 0 1 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      hold
    </span>
  );
}

/** Which tinyfun: three buttons in a row, or a cross and a dot. */
export function DeviceGlyph({ id, className }: { id: DeviceId; className?: string }) {
  return id === "1" ? (
    <svg viewBox="0 0 22 16" className={className} aria-hidden="true" fill="currentColor">
      <rect x="1" y="5" width="5.2" height="6" rx="1.6" />
      <rect x="8.4" y="5" width="5.2" height="6" rx="1.6" />
      <rect x="15.8" y="5" width="5.2" height="6" rx="1.6" />
    </svg>
  ) : (
    <svg viewBox="0 0 22 16" className={className} aria-hidden="true" fill="currentColor">
      <rect x="5" y="1.5" width="4" height="13" rx="1.2" />
      <rect x="0.5" y="6" width="13" height="4" rx="1.2" />
      <circle cx="18.2" cy="8" r="3.2" />
    </svg>
  );
}

/** The device mark as a chip: says which tinyfun a tip is for. */
export function DeviceChip({ id, label, small = false, className }: { id: DeviceId; label?: string; small?: boolean; className?: string }) {
  return (
    <span className={cn("tf-chip", id === "1" ? "tf-d1" : "tf-d2", small && "tf-sm", className)}>
      <DeviceGlyph id={id} />
      {label ?? (id === "1" ? "tinyfun 1.0" : "tinyfun 2.0")}
    </span>
  );
}

/** One cap. */
export function KeyCap({ k, large = false, device }: { k: string; large?: boolean; device?: DeviceId }) {
  const lg = large && "tf-lg";
  if (k in PAD_NAME) {
    const d = k as PadDir;
    return (
      <span className={cn("tf-key tf-pad", lg)} role="img" aria-label={PAD_NAME[d]}>
        <PadGlyph dir={d} />
      </span>
    );
  }
  return <span className={cn("tf-key", lg, k === "OK" && device === "2" && "tf-ok5")}>{k}</span>;
}

const CAPS = new Set(["L", "R", "OK", ...Object.keys(PAD_NAME)]);

/** "hold L + R" -> the hold mark, two caps and a plus. Unknown words stay words. */
export function Keys({ text, large = false, device, className }: { text: string; large?: boolean; device?: DeviceId; className?: string }) {
  const words: string[] = [];
  const out: React.ReactNode[] = [];
  const flush = () => {
    if (words.length) out.push(<span key={out.length} className="tf-kw text-[13px] font-medium">{words.join(" ")}</span>);
    words.length = 0;
  };
  for (const t of text.split(/\s+/).filter(Boolean)) {
    if (CAPS.has(t)) {
      flush();
      out.push(<KeyCap key={out.length} k={t} large={large} device={device} />);
    } else if (t === "hold") {
      flush();
      out.push(<HoldMark key={out.length} />);
    } else if (t === "+" || t === "/") {
      flush();
      out.push(
        <span key={out.length} className="tf-kw vb-mono text-[13px] font-bold" aria-label={t === "+" ? "and" : "or"}>
          {t}
        </span>,
      );
    } else words.push(t);
  }
  flush();
  return <span className={cn("inline-flex flex-wrap items-center gap-1.5", className)}>{out.map((n, i) => <Fragment key={i}>{n}</Fragment>)}</span>;
}

/** keys | what it does */
export function MoveList({ moves, dark = false, device, narrow = false }: { moves: Move[]; dark?: boolean; device?: DeviceId; narrow?: boolean }) {
  return (
    <dl className={cn("m-0 grid gap-2.5", dark && "tf-dark")}>
      {moves.map((m, i) => (
        <div key={i} className={cn("grid items-center gap-3", narrow ? "grid-cols-[minmax(0,128px)_1fr]" : "grid-cols-[minmax(0,152px)_1fr]")}>
          <dt>
            <Keys text={m.keys} device={device} />
          </dt>
          <dd className={cn("m-0 text-[15px] leading-snug", dark ? "text-gray-200" : "text-gray-700")}>{m.does}</dd>
        </div>
      ))}
    </dl>
  );
}
