// Wavy in the try sheet: the device's own Chladni plate (wavy-gl.ts, the same
// maths as the screen), played like the glass: drag to bend, drag from the edge
// to spin, tap to strike. The buttons are the device's (Next look = BOOT's roll,
// Figure, Back) and Tune is Wavy's menu. Pauses off-screen and in a hidden tab,
// starts paused under prefers-reduced-motion, falls back to the still without
// WebGL, and frees its GL context on unmount.

import { useCallback, useEffect, useRef, useState } from "react";
import * as W from "./wavy-gl";
import { WAVY } from "@/content/glizzy-overview";
import "./toy.css";

interface Slider { key: W.PKey; name: string; min: number; max: number; step: number; fmt: (v: number) => string }

const SLIDERS: Slider[] = [
  { key: "density", name: "Density", min: 0.4, max: 3, step: 0.1, fmt: (v) => v.toFixed(1) + "×" },
  { key: "line", name: "Line", min: 2, max: 60, step: 2, fmt: (v) => v.toFixed(0) },
  { key: "stretch", name: "Stretch", min: 0, max: 10, step: 0.5, fmt: (v) => v.toFixed(1) },
  { key: "lace", name: "Lace", min: 0, max: 8, step: 0.5, fmt: (v) => (v < 0.01 ? "Off" : v.toFixed(1)) },
  { key: "colour", name: "Colour", min: 0, max: 60, step: 3, fmt: (v) => v.toFixed(0) },
  { key: "breath", name: "Breath", min: 0, max: 10, step: 1, fmt: (v) => { const s = W.BREATH_SECS[Math.round(v)]; return s ? s + " s" : "Still"; } },
  { key: "hold", name: "Hold", min: 1, max: 61, step: 1, fmt: (v) => (v >= 61 ? "Stay" : v.toFixed(0) + " s") },
  { key: "morph", name: "Morph", min: 0.4, max: 10, step: 0.2, fmt: (v) => v.toFixed(1) + " s" },
];

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** What the display reads from the plate, a few times a second. */
const snap = (s: W.WavyState) => ({ fig: W.target(s), style: Math.round(s.P.style), P: { ...s.P } });

export function WavyToy() {
  const screenRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const sRef = useRef<W.WavyState>(Object.assign(W.state(), (() => {
    const c = Math.floor(Math.random() * W.PATS.length); // open on any figure, not always the plainest
    return { cur: c, next: (c + 1) % W.PATS.length };
  })()));
  const hist = useRef<number[]>([]);
  const [fallback, setFallback] = useState(false);
  const [paused, setPaused] = useState(reducedMotion);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const [ui, setUi] = useState(() => snap(sRef.current));
  const [hint, setHint] = useState(true);

  useEffect(() => {
    // a fresh canvas per mount: a lost context can't be had back (dev StrictMode mounts twice)
    const cv = document.createElement("canvas");
    const v = W.view(cv);
    if (!v) { setFallback(true); return; }
    screenRef.current!.prepend(cv);
    const s = sRef.current;
    const untouch = W.touch(cv, s);
    let raf = 0, last = performance.now(), seen = true, n = 0;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    io.observe(cv);
    const frame = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      if (seen && !document.hidden) {
        if (!pausedRef.current) W.step(s, dt, true);
        v.draw(s);
        if (++n % 15 === 0) setUi(snap(s));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const hideHint = window.setTimeout(() => setHint(false), 5000);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      untouch();
      window.clearTimeout(hideHint);
      v.lose();
      cv.remove();
    };
  }, []);

  const push = () => { hist.current = [W.target(sRef.current), ...hist.current].slice(0, 8); };
  const act = useCallback((f: (s: W.WavyState) => void) => {
    f(sRef.current);
    setUi(snap(sRef.current));
    setHint(false);
  }, []);
  const nextLook = () => { push(); act(W.roll); };
  const newFig = () => { push(); act(W.newFigure); };
  const back = () => {
    const i = hist.current.shift();
    if (i === undefined) newFig();
    else act((s) => W.figure(s, i));
  };
  const set = (k: W.PKey, v: number) => act((s) => { s.roll = null; s.P[k] = v; });

  return (
    <div className="toy toy-wavy" ref={rootRef} role="region" aria-label="Try-it Wavy">
      <div className="tbody">
        <section className="stage" aria-label="Glizzy screen">
          <div className="device">
            <div className="screen" ref={screenRef} role="img" aria-label={fallback ? WAVY.still.alt : "Wavy. Drag to bend the figure, drag from the edge to spin it, tap to strike it."}>
              {fallback ? <img src={WAVY.still.src} alt="" /> : null}
              <span className={"ttag" + (hint && !fallback ? " on" : "")}>Drag · spin the edge · tap</span>
            </div>
            {fallback ? null : (
              <button className="pause" type="button" aria-label={paused ? "Play" : "Pause"} aria-pressed={paused} onClick={() => setPaused(!paused)}>
                {paused ? <Icon d="M7 4l13 8-13 8z" /> : <Icon d="M6 4h4v16H6zM14 4h4v16h-4z" />}
              </button>
            )}
          </div>
          {fallback ? (
            <p className="now">Your browser can't run Wavy here, so here's a still.</p>
          ) : (
            <>
              <p className="now" aria-live="polite">
                <span>Now showing</span> <b>{W.figName(ui.fig)}</b> <span>in</span> <b>{W.STYLES[ui.style]}</b>
              </p>
              <div className="transport">
                <button className="tb" type="button" onClick={back}>
                  <span className="k"><Icon d="M15 5l-7 7 7 7" /></span>
                  Back
                </button>
                <button className="tb go" type="button" onClick={nextLook}>
                  <span className="k"><Icon d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></span>
                  Next look
                </button>
                <button className="tb" type="button" onClick={newFig}>
                  <span className="k"><Icon d="M4 12c2-5 4-5 6 0s4 5 6 0 3-4 4-2M4 6c2 3 4 3 6 0M14 18c2-3 4-3 6 0" /></span>
                  Figure
                </button>
              </div>
            </>
          )}
        </section>
        {fallback ? null : (
          <aside className="panel on" id="wTune" aria-label="Tune">
            <div className="ph">
              <h2>Tune</h2>
              <p>Wavy's menu.</p>
            </div>
            <div className="ctl" style={{ marginTop: 14 }}>
              <div className="seg" role="group" aria-label="Style">
                <span className="nm"><b>Style</b></span>
                <div className="segs" style={{ ["--n" as string]: 4 }}>
                  {W.STYLES.map((o, i) => (
                    <button key={o} type="button" aria-pressed={ui.style === i} onClick={() => set("style", i)}>
                      {o}
                    </button>
                  ))}
                </div>
              </div>
              {SLIDERS.map((c) => {
                const v = ui.P[c.key], id = "w-" + c.key;
                return (
                  <label className="sl" htmlFor={id} key={c.key}>
                    <span className="fill" style={{ width: ((v - c.min) / (c.max - c.min)) * 100 + "%" }} />
                    <span className="nm"><b>{c.name}</b></span>
                    <span className="v">{c.fmt(v)}</span>
                    <input type="range" id={id} min={c.min} max={c.max} step={c.step} value={v} aria-label={c.name}
                      aria-valuetext={c.fmt(v)} onChange={(e) => set(c.key, +e.target.value)} />
                  </label>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
