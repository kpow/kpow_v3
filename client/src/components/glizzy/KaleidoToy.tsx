// The try-it kaleidoscope, in the /glizzy/try sheet (TrySheet.tsx): same structure and names as
// the pendant's phone page (live disc, Pattern ‹ Capture Tour Pattern ›, tabs
// Picture / Pattern / Captures; three columns from 1024 px). Port of
// docs/comps/glizzy-section/toy.js; the WebGL side is kaleido-gl.ts.
// The visitor's own picture stays in this tab (never uploaded). Starts paused
// under prefers-reduced-motion, pauses off-screen, falls back to a still disc
// without WebGL, and frees its GL context on unmount.

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { Draw, MEDIA } from "./art";
import {
  COLOUR,
  INITIAL,
  KaleidoEngine,
  LOOKS,
  PICS,
  SHAPE,
  swatch,
  type Control,
  type ParamKey,
  type ToyParams,
} from "./kaleido-gl";
import "./toy.css";

export type ToyTab = "tPic" | "tPat" | "tCap";

/** What the "Show me" buttons on the beat cards can do. */
export interface KaleidoToyHandle {
  tab: (id: ToyTab) => void;
  set: (key: ParamKey, v: number) => void;
  look: (i: number) => void;
  root: () => HTMLElement | null;
  /** fold a picture the visitor chose (the overview's picker or a drop on the hero disc) */
  addFile: (f: File) => void;
  tour: (on: boolean) => void;
}

const TABS: [ToyTab, string][] = [
  ["tPic", "Picture"],
  ["tPat", "Pattern"],
  ["tCap", "Captures"],
];

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
  </svg>
);
const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 4l13 8-13 8z" />
  </svg>
);

/* ---------------------------------------------------------------- controls */

function Ctl({ c, p, onSet }: { c: Control; p: ToyParams; onSet: (k: ParamKey, v: number) => void }) {
  const head = (
    <span className="nm" title={c.hint}>
      <b>{c.name}</b>
    </span>
  );
  if (c.kind === "seg") {
    return (
      <div className="seg" role="group" aria-label={c.name}>
        {head}
        <div className="segs" style={{ ["--n" as string]: c.cols ?? Math.min(c.opts.length, 4) }}>
          {c.opts.map((o, i) => (
            <button key={o} type="button" aria-pressed={p[c.key] === i} onClick={() => onSet(c.key, i)}>
              {c.key === "pal" ? <span className="sw" style={{ background: swatch(i) }} /> : null}
              {o}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (c.kind === "bool") {
    return (
      <div className="seg row">
        {head}
        <button
          className="swt"
          type="button"
          role="switch"
          aria-checked={!!p[c.key]}
          aria-label={c.name}
          onClick={() => onSet(c.key, p[c.key] ? 0 : 1)}
        />
      </div>
    );
  }
  const v = p[c.key], id = "t-" + c.key;
  return (
    <label className="sl" htmlFor={id}>
      <span className="fill" style={{ width: ((v - c.min) / (c.max - c.min)) * 100 + "%" }} />
      {head}
      <span className="v">{c.fmt(v)}</span>
      <input
        type="range"
        id={id}
        min={c.min}
        max={c.max}
        step={c.step}
        value={v}
        aria-label={c.name}
        aria-valuetext={c.fmt(v)}
        onChange={(e) => onSet(c.key, +e.target.value)}
      />
    </label>
  );
}

/* ---------------------------------------------------------------- the toy */

export const KaleidoToy = forwardRef<KaleidoToyHandle>(function KaleidoToy(_props, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const sliceRef = useRef<HTMLDivElement>(null);
  const sliceCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const engineRef = useRef<KaleidoEngine | null>(null);
  const pRef = useRef<ToyParams>({ ...INITIAL });

  const [p, setP] = useState<ToyParams>(pRef.current);
  const [fallback, setFallback] = useState(false);
  const [paused, setPaused] = useState(reducedMotion);
  const [tab, setTab] = useState<ToyTab>("tPic");
  const [picThumbs, setPicThumbs] = useState<string[]>([]);
  const [lookThumbs, setLookThumbs] = useState<string[]>([]);
  const [mine, setMine] = useState<{ name: string; thumb: string } | null>(null);
  const [caps, setCaps] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState({ text: "", show: false });
  const [tag, setTag] = useState({ text: "", on: false });
  const [snapped, setSnapped] = useState(false);
  const [tour, setTour] = useState(false);
  const [drop, setDrop] = useState(false);
  const timers = useRef<Record<string, number>>({});

  const commit = useCallback(() => setP({ ...pRef.current }), []);
  const later = useCallback((k: string, ms: number, fn: () => void) => {
    window.clearTimeout(timers.current[k]);
    timers.current[k] = window.setTimeout(fn, ms);
  }, []);
  const toast = useCallback(
    (text: string) => {
      setToastMsg({ text, show: true });
      later("toast", 2600, () => setToastMsg((t) => ({ ...t, show: false })));
    },
    [later],
  );
  const showTag = useCallback(
    (text: string) => {
      setTag({ text, on: true });
      later("tag", 2200, () => setTag((t) => ({ ...t, on: false })));
    },
    [later],
  );

  // boot the engine once; tear it down (loop, observers, GL context) on unmount
  useEffect(() => {
    const root = rootRef.current, screen = screenRef.current, slice = sliceRef.current;
    if (!root || !screen) return;
    const eng = KaleidoEngine.create(pRef.current, screen, sliceCanvasRef.current, reducedMotion(), {
      onChange: commit,
      onSnap: (url) => {
        setCaps((c) => [url, ...c]);
        setSnapped(true);
        later("snap", 900, () => setSnapped(false));
        toast("Captured. It's in Captures.");
      },
    });
    if (!eng) {
      setFallback(true);
      return;
    }
    engineRef.current = eng;
    eng.setPaused(reducedMotion());
    setPicThumbs(PICS.map((_, i) => eng.picThumb(i)));
    setLookThumbs(LOOKS.map((_, i) => eng.lookThumb(i)));
    commit();
    const offs = [eng.bindDrag(screen, 1.6), ...(slice ? [eng.bindDrag(slice, 2.5)] : [])];
    const io = new IntersectionObserver((es) => eng.setVisible(es[0].isIntersecting), { rootMargin: "100px" });
    io.observe(root);
    const onResize = () => eng.kick();
    window.addEventListener("resize", onResize);
    eng.kick();
    const t = timers.current;
    return () => {
      window.removeEventListener("resize", onResize);
      io.disconnect();
      offs.forEach((off) => off());
      eng.destroy();
      engineRef.current = null;
      Object.values(t).forEach((id) => window.clearTimeout(id));
    };
  }, [commit, later, toast]);

  /* ---------------------------------------------------------------- actions */
  const set = useCallback(
    (key: ParamKey, v: number) => {
      const eng = engineRef.current;
      if (!eng) return;
      eng.set(key, v);
      commit();
    },
    [commit],
  );
  const look = useCallback(
    (i: number) => {
      const eng = engineRef.current;
      if (!eng) return;
      eng.applyLook(i);
      commit();
      showTag(LOOKS[i][0]);
    },
    [commit, showTag],
  );
  const openTab = useCallback((id: ToyTab) => {
    setTab(id);
    engineRef.current?.kick();
  }, []);
  // the slice only draws while visible: redraw once a tab change shows it
  useEffect(() => {
    engineRef.current?.kick();
  }, [tab]);

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    engineRef.current?.setPaused(next);
  };

  // auto-tour: a new pattern every 12 s
  useEffect(() => {
    if (!tour) return;
    const id = window.setInterval(() => look((pRef.current.look + 1) % LOOKS.length), 12000);
    return () => window.clearInterval(id);
  }, [tour, look]);
  const toggleTour = () => {
    const on = !tour;
    setTour(on);
    if (on) {
      if (paused) togglePause();
      toast("Auto-tour on: a new pattern every 12 s");
    }
  };

  /* your own picture: square-crop to 512, kept in this tab only */
  const addImage = async (file: File) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (!/^image\//.test(file.type)) return toast("That isn't a picture. Try a JPEG or PNG.");
    try {
      const bmp = await createImageBitmap(file);
      const s = Math.min(bmp.width, bmp.height), c = document.createElement("canvas");
      c.width = c.height = 512;
      c.getContext("2d")?.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 512, 512);
      bmp.close();
      if (engineRef.current !== eng) return;
      eng.setImage(c);
      const th = document.createElement("canvas");
      th.width = th.height = 120;
      th.getContext("2d")?.drawImage(c, 0, 0, 120, 120);
      setMine({ name: file.name.replace(/\.[^.]+$/, "").slice(0, 32) || "Photo", thumb: th.toDataURL() });
      eng.setPic(3);
      if (pRef.current.pal) eng.set("pal", 0);
      commit();
      openTab("tPic");
      toast("Folded. Your picture never leaves this tab.");
    } catch {
      toast("Couldn't read that picture");
    }
  };
  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) void addImage(f);
  };
  const onDragOver = (e: DragEvent) => {
    if (fallback || !e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    setDrop(true);
  };
  const onDragLeave = (e: DragEvent) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setDrop(false);
  };
  const onDrop = (e: DragEvent) => {
    setDrop(false);
    const f = e.dataTransfer.files[0];
    if (f && !fallback) {
      e.preventDefault();
      void addImage(f);
    }
  };

  // no deps: addImage and the tour toggle close over this render's state
  useImperativeHandle(ref, () => ({
    tab: openTab,
    set,
    look,
    root: () => rootRef.current,
    addFile: (f: File) => void addImage(f),
    tour: (on: boolean) => {
      if (on !== tour) toggleTour();
    },
  }));

  /* ---------------------------------------------------------------- view */
  const brand = useMemo(() => <Draw kind="mark" />, []);
  const picName = p.pic < 3 ? PICS[p.pic][0] : mine?.name ?? "Your image";
  const n = caps.length;
  const capLinks = caps.map((u, i) => (
    <a key={u.slice(-48) + i} href={u} download={`glizzy-capture-${n - i}.jpg`} aria-label={`Download capture ${n - i}`}>
      <img src={u} alt="" />
    </a>
  ));
  const tile = (i: number, name: string, thumb?: string) => (
    <button
      key={i}
      className="tile"
      type="button"
      aria-pressed={p.pic === i}
      onClick={() => {
        engineRef.current?.setPic(i);
        commit();
      }}
    >
      <span className="th">{thumb ? <img src={thumb} alt="" /> : null}</span>
      <span className="tn">{name}</span>
    </button>
  );

  return (
    <div
      className={"toy" + (drop ? " drop" : "")}
      id="toy"
      ref={rootRef}
      role="region"
      aria-label="Try-it kaleidoscope"
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className="top">
        <span className="tbrand">
          {brand}glizzy
        </span>
        <span className="conn" role="note">
          <i />
          Try it here
        </span>
      </div>
      <div className={"toast" + (toastMsg.show ? " show" : "")} role="status" aria-live="polite">
        {toastMsg.text}
      </div>
      <div className="tbody">
        <section className="stage" aria-label="Glizzy screen">
          <div className={"device" + (snapped ? " snapped" : "")}>
            <div
              className="screen"
              ref={screenRef}
              role="img"
              aria-label={fallback ? "A kaleidoscope mandala in orange and violet" : "Kaleidoscope. Drag to slide the picture under the mirrors."}
            >
              {fallback ? <img src={MEDIA + "/disc-ember.jpg"} alt="" /> : null}
              <span className={"ttag" + (tag.on ? " on" : "")}>{tag.text}</span>
            </div>
            {fallback ? null : (
              <button className="pause" type="button" aria-label={paused ? "Play" : "Pause"} aria-pressed={paused} onClick={togglePause}>
                {paused ? <PlayIcon /> : <PauseIcon />}
              </button>
            )}
          </div>
          {fallback ? (
            <p className="now">Your browser can't run the try-it toy, so here's a still.</p>
          ) : (
            <>
              <p className="now" aria-live="polite">
                <span>Now showing</span> <b>{picName}</b> <span>in</span>{" "}
                <b>{LOOKS[p.look][0] + (p.edited ? " (edited)" : "")}</b>
              </p>
              <div className="transport">
                <button className="tb" type="button" aria-label="Previous pattern" onClick={() => look((p.look + LOOKS.length - 1) % LOOKS.length)}>
                  <span className="k">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14.5 5.5 8 12l6.5 6.5" />
                    </svg>
                  </span>
                  Pattern
                </button>
                <button className="tb shutter" type="button" aria-label="Capture" onClick={() => engineRef.current?.snap()}>
                  <span className="k">
                    <i />
                  </span>
                  Capture
                </button>
                <button className="tb" type="button" aria-pressed={tour} aria-label="Auto-tour" onClick={toggleTour}>
                  <span className="k">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5" />
                    </svg>
                  </span>
                  Tour
                </button>
                <button className="tb" type="button" aria-label="Next pattern" onClick={() => look((p.look + 1) % LOOKS.length)}>
                  <span className="k">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M9.5 5.5 16 12l-6.5 6.5" />
                    </svg>
                  </span>
                  Pattern
                </button>
              </div>
              {n ? (
                <div className="strip">
                  <h3>
                    Captures <span className="mono">{n}</span>
                  </h3>
                  <div className="film">{capLinks}</div>
                </div>
              ) : null}
            </>
          )}
        </section>

        {fallback ? null : (
          <>
            <nav className="ttabs" role="tablist" aria-label="Sections">
              {TABS.map(([id, label]) => (
                <button key={id} role="tab" type="button" aria-selected={tab === id} aria-controls={id} onClick={() => openTab(id)}>
                  {label}
                  {id === "tCap" ? <i hidden={!n}>{n}</i> : null}
                </button>
              ))}
            </nav>

            <aside className={"panel" + (tab === "tPic" ? " on" : "")} id="tPic" aria-label="Picture">
              <div className="ph">
                <h2>Picture</h2>
                <p>Drag the painting under the slice.</p>
              </div>
              <div className="slice" ref={sliceRef}>
                <canvas ref={sliceCanvasRef} width={256} height={256} aria-label="The picture unfolded, with the slice the mirrors copy outlined in cyan" />
                <span>Drag to move the painting</span>
              </div>
              <div className="tiles">
                {PICS.map(([name], i) => tile(i, name, picThumbs[i]))}
                {mine ? tile(3, mine.name, mine.thumb) : null}
                <button className="tile add" type="button" onClick={() => fileRef.current?.click()}>
                  <span className="th">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  <span className="tn">Yours</span>
                </button>
                <input ref={fileRef} type="file" accept="image/*" hidden tabIndex={-1} aria-hidden="true" onChange={onFile} />
              </div>
              <p className="small">Your photo stays in this tab. Nothing is uploaded.</p>
              <div className="gh">
                <h2>Colour</h2>
              </div>
              <div className="ctl">
                {COLOUR.filter((c) => c.kind === "seg").map((c) => (
                  <Ctl key={c.key} c={c} p={p} onSet={set} />
                ))}
              </div>
            </aside>

            <aside className={"panel" + (tab === "tPat" ? " on" : "")} id="tPat" aria-label="Pattern">
              <div className="ph">
                <h2>Pattern</h2>
                <p>How the mirrors fold the picture.</p>
              </div>
              <div className="looks">
                {LOOKS.map((l, i) => (
                  <button key={l[0]} className="look" type="button" aria-pressed={p.look === i && !p.edited} onClick={() => look(i)}>
                    <span className="th">{lookThumbs[i] ? <img src={lookThumbs[i]} alt="" /> : null}</span>
                    <span>{l[0]}</span>
                  </button>
                ))}
              </div>
              <div className="gh">
                <h2>Shape</h2>
                <button className="reset" type="button" hidden={!p.edited} onClick={() => look(p.look)}>
                  Back to preset
                </button>
              </div>
              <div className="ctl">
                {SHAPE.map((c) => (
                  <Ctl key={c.key} c={c} p={p} onSet={set} />
                ))}
              </div>
              <div className="gh">
                <h2>Tone</h2>
              </div>
              <div className="ctl">
                {COLOUR.filter((c) => c.kind !== "seg").map((c) => (
                  <Ctl key={c.key} c={c} p={p} onSet={set} />
                ))}
              </div>
            </aside>

            <section className={"panel" + (tab === "tCap" ? " on" : "")} id="tCap" aria-label="Captures">
              <div className="cgrid">
                {n ? (
                  capLinks
                ) : (
                  <p className="empty">
                    <b>No captures yet</b>Press the round button under the screen. Captures stay in this tab; tap one to download it.
                  </p>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
});
