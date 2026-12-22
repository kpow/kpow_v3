// Small pieces of the flasher frame: icons, status disc, stepper, radio cards, log, erase dialog.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { STEPS, T } from "@/content/glizzy-flash";

/* ------------------------------------------------------------------ icons (from the comp) */
const svg = (d: ReactNode, w = 2) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);
export const I = {
  ok: svg(<><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>, 2.2),
  warn: svg(<><path d="M12 4 2.8 19.5h18.4z" /><path d="M12 10v4.5M12 17v.2" /></>),
  err: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.2v.3" /></>),
  plug: svg(<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5" />),
  copy: svg(<><rect x="8" y="8" width="12" height="12" rx="3" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>),
};

/* ------------------------------------------------------------------ status disc */
export interface DiscProps {
  /** 0..1 progress arc from 12 o'clock */
  v?: number;
  col?: string;
  glow?: boolean;
  track?: string;
  breathe?: boolean;
  lace?: ReactNode;
  face?: ReactNode;
  dim?: boolean;
  pct?: ReactNode;
  say?: ReactNode;
}

const C = 2 * Math.PI * 46;

/** Ring track, value arc (round caps), drift glow on the leading 15°. Only the arc moves. */
export function StatusDisc({ v = 0, col = "#3DE8FF", glow, track, breathe, lace, face, dim, pct, say }: DiscProps) {
  const id = useId().replace(/:/g, "");
  return (
    <div className="sd">
      <div className="sq">
        {lace}
        <svg className="dring" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id={`dg${id}`}>
              <stop offset="0" stopColor="#788DFF" />
              <stop offset="1" stopColor="#3DE8FF" />
            </linearGradient>
            <filter id={`bl${id}`}>
              <feGaussianBlur stdDeviation=".8" />
            </filter>
          </defs>
          <circle cx="50" cy="50" r="46" fill="none" stroke={track || "rgba(255,255,255,.1)"} strokeWidth="1" className={breathe ? "breathe" : undefined} />
          {v > 0 && (
            <circle cx="50" cy="50" r="46" fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeDasharray={`${(C * v).toFixed(1)} ${C}`} transform="rotate(-90 50 50)" />
          )}
          {glow && v > 0 && (
            <circle
              cx="50" cy="50" r="46" fill="none" stroke={`url(#dg${id})`} strokeWidth="3" strokeLinecap="round"
              strokeDasharray={`${((C * 15) / 360).toFixed(1)} ${C}`} transform={`rotate(${-90 + v * 360 - 15} 50 50)`} opacity=".9" filter={`url(#bl${id})`}
            />
          )}
        </svg>
        <div className="face" style={dim ? { opacity: 0.3 } : undefined}>
          {face}
        </div>
      </div>
      {pct != null && <p className="pct">{pct}</p>}
      {say != null && <p className="say">{say}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ stepper */
export function Stepper({ cur, kind = "", sums = [], body, allDone, steps = STEPS }: { cur: number; kind?: "" | "err" | "warn"; sums?: ReactNode[]; body: ReactNode; allDone?: boolean; steps?: string[] }) {
  return (
    <ol className="stp">
      {steps.map((s, i) =>
        i < cur || (allDone && i < steps.length - 1) ? (
          <li key={s} className="done">
            <span>
              <span className="lbl">{s}</span> <span className="sum">· {sums[i] ?? "done"}</span>
              <span className="sr"> (done)</span>
            </span>
          </li>
        ) : i === cur ? (
          <li key={s} className={`cur ${kind}`} aria-current="step">
            <span>
              <span className="lbl">{s}</span>
              {kind && <span className="sr"> ({kind === "err" ? "didn't work" : "check this"})</span>}
              <div className="cur-body">{body}</div>
            </span>
          </li>
        ) : (
          <li key={s}>
            <span className="lbl">{s}</span>
          </li>
        ),
      )}
    </ol>
  );
}

/* ------------------------------------------------------------------ radio cards (VizBotReleases BoardPicker pattern) */
export interface CardOpt<K extends string> {
  key: K;
  disabled?: boolean;
  children: ReactNode;
}

/** role=radiogroup, roving tabindex. Arrows move focus across all cards (disabled ones too, so
 * their reason is heard) and select only enabled ones. */
/** rows: one card per row, its picture on the left (three boards) */
export function RadioCards<K extends string>({ label, value, options, onChange, rows }: { label: string; value: K; options: CardOpt<K>[]; onChange: (k: K) => void; rows?: boolean }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const j = (i + d + options.length) % options.length;
    if (!options[j].disabled) onChange(options[j].key);
    refs.current[j]?.focus();
  };
  return (
    <div className={rows ? "pick rows" : "pick"} role="radiogroup" aria-label={label}>
      {options.map((o, i) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="rc"
            type="button"
            role="radio"
            aria-checked={on}
            aria-disabled={o.disabled || undefined}
            tabIndex={on ? 0 : -1}
            onClick={() => !o.disabled && onChange(o.key)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className="dot" aria-hidden="true" />
            {o.children}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ log */
export function LogDetails({ log, open, copy }: { log: readonly string[]; open?: boolean; copy: () => string }) {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log.length]);
  return (
    <details open={open}>
      <summary>{T.details}</summary>
      <div className="log" ref={ref} tabIndex={0} aria-label="Installer log">
        {log.join("\n") || "…"}
      </div>
      <button
        className="go"
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(copy()).then(() => setCopied(true));
        }}
      >
        {copied ? T.logCopied : T.copyLog}
      </button>
    </details>
  );
}

/* ------------------------------------------------------------------ erase confirm (F-07c) */
/** A real modal <dialog>: focus trap + Esc from the browser, Back has the first focus,
 * focus returns to the Install button on close. inline = the dev board's in-frame copy. */
export function EraseDialog({ onBack, onErase, returnTo, inline }: { onBack: () => void; onErase: () => void; returnTo?: HTMLElement | null; inline?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d || inline) return;
    if (!d.open) d.showModal();
    backRef.current?.focus();
    return () => {
      if (d.open) d.close();
      returnTo?.focus();
    };
  }, [inline, returnTo]);
  const dlg = (
    <dialog
      ref={ref}
      className="dlg"
      aria-labelledby="gz-erase-h"
      aria-describedby="gz-erase-p"
      open={inline || undefined}
      onCancel={(e) => {
        e.preventDefault();
        onBack();
      }}
    >
      <h2 id="gz-erase-h">
        {I.warn}
        {T.eraseTitle}
      </h2>
      <p id="gz-erase-p">{T.eraseBody}</p>
      <div className="acts">
        <button ref={backRef} className="btn btn-sec" type="button" onClick={onBack} autoFocus>
          {T.back}
        </button>
        <button className="btn btn-warn" type="button" onClick={onErase}>
          {T.eraseGo}
        </button>
      </div>
    </dialog>
  );
  return inline ? <div className="scrim">{dlg}</div> : dlg;
}

/** Seconds since `since` (performance.now()), ticking once a second while active. */
export function useElapsed(since: number, active: boolean): number {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => tick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [active]);
  return Math.max(0, Math.floor((performance.now() - since) / 1000));
}
