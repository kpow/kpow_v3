// The /glizzy overview's sections. Design: docs/comps/glizzy-section/comp.html
// (spec.md "Components"). Words: content/glizzy-overview.ts. Page rules:
// overview.css. Everything bright behaves like the device: round, soft,
// drifting, no pops; prefers-reduced-motion stops it all (hero = poster + Play).

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "wouter";
import { Draw } from "./art";
import { useMedallionLive } from "./GlizzyShell";
import { KaleidoToy, type KaleidoToyHandle } from "./KaleidoToy";
import { FINE, GET, HERO, HOW, PHONE, PLAY, SHOW, SIZES, SMUDGE, STATUS, WAVY, WHAT, type Beat } from "@/content/glizzy-overview";
import "./overview.css";

/* ---------------------------------------------------------------- bits */

export function useReducedMotion() {
  const [rm, setRm] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setRm(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return rm;
}

/** **bold** markup to <b>. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/).map((s, i) =>
        s.startsWith("**") ? <b key={i}>{s.slice(2, -2)}</b> : <Fragment key={i}>{s}</Fragment>,
      )}
    </>
  );
}

const fade = (d: string) => ({ "--d": d }) as CSSProperties;

export const Marker = () => <Draw kind="marker" className="marker" />;

function Fpo({ b, span, small, className, style }: { b: string; span: string; small?: string; className: string; style?: CSSProperties }) {
  return (
    <div className={"fpo " + className} style={style} role="note" aria-label={`Photo to come: ${span}`}>
      <b>{b}</b>
      <span>{span}</span>
      {small ? <small>{small}</small> : null}
    </div>
  );
}

function Btn({ href, pri, children }: { href: string; pri: boolean; children: ReactNode }) {
  return (
    <Link href={href} className={"btn " + (pri ? "btn-pri" : "btn-sec")}>
      {children}
    </Link>
  );
}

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

/* ---------------------------------------------------------------- 1. hero */

/** The real pendant loop: muted, round-masked, counter-rotating lace behind,
 *  44 px Pause / Play, pauses off-screen. Reduced motion: poster + Play. */
export function HeroDisc() {
  const rm = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [want, setWant] = useState(!rm);
  useEffect(() => setWant(!rm), [rm]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (!want) {
      v.pause();
      return;
    }
    const play = () =>
      v.play().catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "NotAllowedError") setWant(false);
      });
    const io = new IntersectionObserver((es) => (es[0].isIntersecting ? void play() : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, [want]);
  const v = HERO.video;
  return (
    <figure className="hero-disc" style={{ margin: 0 }}>
      <div className="stagewrap">
        <div className="spill" />
        <Draw kind="lace" plate="rosette" className="lace turn ccw" />
        <div className="disc">
          <video ref={ref} autoPlay={!rm} muted loop playsInline preload="metadata" poster={v.poster} aria-label={v.alt}>
            <source src={v.webm} type="video/webm" />
            <source src={v.mp4} type="video/mp4" />
          </video>
        </div>
        <button className="pp" type="button" aria-label={want ? "Pause" : "Play"} onClick={() => setWant(!want)}>
          {want ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
      <figcaption className="cap">{HERO.caption}</figcaption>
    </figure>
  );
}

export function Hero() {
  const medLive = useMedallionLive();
  return (
    <section className="hero" id="top" aria-labelledby="h1">
      <div className="hero-txt">
        <h1 id="h1" className="fade" style={fade("1.35s")}>
          <span className="wm">{HERO.wordmark}</span>
          <span className="hl">{HERO.title}</span>
        </h1>
        <p className="lead fade" style={fade("1.65s")}>
          {HERO.lead}
        </p>
        <div className="cta fade" style={fade("1.8s")}>
          {HERO.cta.map((c) => (
            <Btn key={c.href} href={c.href} pri={c.pri}>
              {c.label}
            </Btn>
          ))}
        </div>
        <div className="status fade" style={fade("2.1s")}>
          <StatusPill board="pendant" />
          <StatusPill board="medallion" soon={!medLive} />
        </div>
      </div>
      <HeroDisc />
    </section>
  );
}

/** The medallion's pill follows the manifest: "coming soon" until its release is on the flasher. */
function StatusPill({ board, soon, style }: { board: "pendant" | "medallion"; soon?: boolean; style?: CSSProperties }) {
  return soon ? (
    <span className="pill soon" style={style}>
      <i />
      {STATUS.medallionSoon[0]}
      <b>{STATUS.medallionSoon[1]}</b>
    </span>
  ) : (
    <span className="pill" style={style}>
      <i />
      {STATUS[board]}
    </span>
  );
}

/* ---------------------------------------------------------------- 2. what it is, 3. at a show */

export function WhatItIs() {
  return (
    <section className="sec" id="what" aria-labelledby="h-what" style={{ marginTop: 56 }}>
      <div className="spread">
        <div className="media">
          <div className="dev-hold">
            <Draw kind="lace" plate="web" className="lace" />
            <Draw kind="pendant" screen={WHAT.pendant.screen} label={WHAT.pendant.label} />
          </div>
        </div>
        <div>
          <p className="eyebrow">{WHAT.eyebrow}</p>
          <h2 className="h-sec" id="h-what">
            {WHAT.title}
          </h2>
          <p className="lead">
            {WHAT.lead}
          </p>
          <p className="lead" style={{ marginTop: 12 }}>
            <Rich text={WHAT.modes} />
          </p>
        </div>
      </div>
    </section>
  );
}

function Bullets({ items, className = "bl" }: { items: string[]; className?: string }) {
  return (
    <ul className={className}>
      {items.map((t) => (
        <li key={t}>
          <Rich text={t} />
        </li>
      ))}
    </ul>
  );
}

export function AtAShow() {
  const f = SHOW.fpo;
  return (
    <section className="sec" id="show" aria-labelledby="h-show">
      <div className="spread flip">
        <div className="media">
          <div className="mosaic">
            <Fpo className="r45 big" {...f.big} />
            <Fpo className="r45" {...f.a} />
            <Fpo className="r45" {...f.b} />
          </div>
        </div>
        <div>
          <p className="eyebrow">{SHOW.eyebrow}</p>
          <h2 className="h-sec" id="h-show">
            {SHOW.title}
          </h2>
          <Bullets items={SHOW.bullets} />
        </div>
      </div>
      <Fpo className="r219 macro" {...f.macro} />
    </section>
  );
}

/* ---------------------------------------------------------------- 4. how you play it */

export function GestureCard({ kind, title, text }: { kind: string; title: string; text: string }) {
  return (
    <li className="card">
      <Draw kind="gesture" gesture={kind} className="gs" />
      <b>{title}</b>
      <p>{text}</p>
    </li>
  );
}

/** The screen with the five control pills in a smile along its bottom edge. */
export function ControlsDisc() {
  const c = PLAY.controls;
  return (
    <div className="pills-disc">
      <div className="disc">
        <img src={c.disc.src} alt={c.disc.alt} loading="lazy" decoding="async" />
      </div>
      {c.pills.map((p, i) => {
        const a = ((205 - i * 32.5) * Math.PI) / 180;
        return (
          <span key={p} className="pl" aria-hidden="true" style={{ left: (50 + 33 * Math.cos(a)).toFixed(1) + "%", top: (50 - 33 * Math.sin(a)).toFixed(1) + "%" }}>
            {p}
          </span>
        );
      })}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1800);
    return () => window.clearTimeout(t);
  }, [done]);
  return (
    <button
      className="cp"
      type="button"
      aria-label={done ? "Password copied" : "Copy the password"}
      onClick={() => {
        void navigator.clipboard?.writeText(text).catch(() => {});
        setDone(true);
      }}
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}

/** Settings → Web UI: network / password / address rows, and the shared password as a feature. */
export function PhoneRemoteCard() {
  return (
    <>
      <div className="card wifi" id="phone">
        <div>
          <h3 style={{ fontSize: 26, lineHeight: 1.1 }}>{PHONE.title}</h3>
          <p className="body" style={{ marginTop: 10 }}>
            <Rich text={PHONE.body} />
          </p>
          <ol className="steps">
            {PHONE.steps.map((s) => (
              <li key={s}>
                <span>
                  <Rich text={s} />
                </span>
              </li>
            ))}
          </ol>
          <p className="cap" style={{ marginTop: 14 }}>
            {PHONE.note}
          </p>
        </div>
        <div className="net">
          {PHONE.rows.map(([k, v]) => (
            <div className="row" key={k}>
              <span>{k}</span>
              <b>{v}</b>
              {v === PHONE.password ? <CopyButton text={v} /> : null}
            </div>
          ))}
          <div className="share">
            <h3>{PHONE.share.title}</h3>
            {PHONE.share.p.map((t) => (
              <p key={t}>
                <Rich text={t} />
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="phone-row">
        {PHONE.row.map((t) => (
          <div className="card" key={t}>
            <Rich text={t} />
          </div>
        ))}
      </div>
      <Fpo className="r219" style={{ marginTop: 12 }} {...PHONE.fpo} />
    </>
  );
}

/** What each button does, per board (row groups) and mode (columns). */
function ButtonsTable() {
  const b = PLAY.buttons;
  return (
    <div className="btns">
      <h3 style={{ fontSize: 24 }}>{b.title}</h3>
      <div className="tw">
        <table>
          <thead>
            <tr>
              {b.head.map((h, i) => (
                <th key={i} scope="col">
                  {h || <span className="sr">Button</span>}
                </th>
              ))}
            </tr>
          </thead>
          {b.boards.map((bd) => (
            <tbody key={bd.board}>
              <tr className="bd">
                <th colSpan={3} scope="rowgroup">
                  {bd.board}
                </th>
              </tr>
              {bd.rows.map(([k, r, w]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{r}</td>
                  <td>{w}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      {b.notes.map((t) => (
        <p className="note" key={t}>
          <Rich text={t} />
        </p>
      ))}
    </div>
  );
}

export function HowYouPlay() {
  return (
    <section className="sec" id="play" aria-labelledby="h-play" style={{ marginTop: 56 }}>
      <p className="eyebrow">{PLAY.eyebrow}</p>
      <h2 className="h-sec" id="h-play">
        {PLAY.title}
      </h2>

      <div className="spread modes" id="modes" style={{ marginTop: 28 }}>
        <div className="media">
          <div className="launcher disc">
            <img src={PLAY.modes.img.src} alt={PLAY.modes.img.alt} loading="lazy" decoding="async" />
          </div>
          <p className="cap mock-cap">{PLAY.modes.img.cap}</p>
        </div>
        <div>
          <h3 style={{ fontSize: 24 }}>{PLAY.modes.title}</h3>
          {PLAY.modes.p.map((t) => (
            <p className="body" key={t} style={{ marginTop: 10 }}>
              <Rich text={t} />
            </p>
          ))}
        </div>
      </div>

      {/* Rolly's row, then Wavy and Both side by side on wide screens */}
      {[PLAY.groups.slice(0, 1), PLAY.groups.slice(1)].map((row, ri) => (
        <div className="gest-row" key={ri} style={{ "--cols": row.map(([g]) => PLAY.gestures[g].length + "fr").join(" ") } as CSSProperties}>
          {row.map(([g, label]) => (
            <div className="gest-group" key={g} style={{ "--n": PLAY.gestures[g].length } as CSSProperties}>
              <p className="eyebrow">{label}</p>
              <ul className="gest">
                {PLAY.gestures[g].map(([k, t, p]) => (
                  <GestureCard key={k} kind={k} title={t} text={p} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}

      <ButtonsTable />

      <div className="spread" style={{ marginTop: 56 }}>
        <div className="media">
          <ControlsDisc />
        </div>
        <div>
          <h3 style={{ fontSize: 24 }}>{PLAY.controls.title}</h3>
          <dl className="ctrl-list" style={{ margin: "18px 0 0" }}>
            {PLAY.controls.list.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd style={{ margin: 0 }}>{d}</dd>
              </div>
            ))}
          </dl>
          <p className="body" style={{ marginTop: 18 }}>
            <Rich text={PLAY.controls.wavy} />
          </p>
        </div>
      </div>

      <PhoneRemoteCard />
    </section>
  );
}

/* ---------------------------------------------------------------- 5. how it works + the try-it kaleidoscope */

export function HowItWorks() {
  const toy = useRef<KaleidoToyHandle>(null);
  const rm = useReducedMotion();
  const show = (k: Beat) => {
    const t = toy.current;
    if (!t) return;
    if (k === "paint") t.tab("tPic");
    if (k === "fold") {
      t.tab("tPic");
      t.set("mirrors", 12);
    }
    if (k === "colour") {
      t.tab("tPat");
      t.set("morph", 3);
    }
    if (k === "glow") {
      t.tab("tPat");
      t.set("lines", 1);
      t.set("pal", 8);
    }
    t.root()?.scrollIntoView({ behavior: rm ? "auto" : "smooth", block: "start" });
  };
  return (
    <section className="sec" id="how" aria-labelledby="h-how" style={{ marginTop: 56 }}>
      <p className="eyebrow">{HOW.eyebrow}</p>
      <h2 className="h-sec" id="h-how">
        {HOW.title}
      </h2>
      <p className="lead">{HOW.lead}</p>

      <ol className="beats">
        {HOW.beats.map((b) => (
          <li className="card" key={b.beat}>
            <span className="n">{b.n}</span>
            <h3>{b.h}</h3>
            <p>{b.p}</p>
            <button className="go" type="button" onClick={() => show(b.beat)}>
              {HOW.showMe}
            </button>
          </li>
        ))}
      </ol>

      <KaleidoToy ref={toy} />
      <div className="toy-cap">
        {HOW.toyCap.map((t) => (
          <p className="cap" key={t}>
            {t}
          </p>
        ))}
      </div>

      <div className="card smudge">
        <div>
          <p className="eyebrow">{SMUDGE.eyebrow}</p>
          <h3 style={{ fontSize: 24, marginTop: 6 }}>{SMUDGE.title}</h3>
          <p className="body" style={{ marginTop: 8 }}>
            {SMUDGE.body}
          </p>
        </div>
        <div className="row3">
          {SMUDGE.frames.map((f) => (
            <figure key={f.cap}>
              <div className="disc">
                <img src={f.src} alt={f.alt} loading="lazy" decoding="async" />
              </div>
              <figcaption className="cap">{f.cap}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 5b. how Wavy works */

export function HowWavyWorks() {
  return (
    <section className="sec" id="wavy" aria-labelledby="h-wavy" style={{ marginTop: 56 }}>
      <div className="card wavy">
        <div className="wavy-disc">
          <div className="disc">
            <img src={WAVY.still.src} alt={WAVY.still.alt} loading="lazy" decoding="async" />
          </div>
          <p className="cap mock-cap">{WAVY.still.cap}</p>
        </div>
        <div>
          <p className="eyebrow">{WAVY.eyebrow}</p>
          <h2 className="h-sec" id="h-wavy">
            {WAVY.title}
          </h2>
          <p className="lead">{WAVY.lead}</p>
          <p className="body" style={{ marginTop: 12 }}>
            {WAVY.body}
          </p>
          <p className="cap" style={{ marginTop: 16 }}>
            {WAVY.styles.label}
          </p>
          <div className="tags">
            {WAVY.styles.items.map((t) => (
              <span className="tag" key={t}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 6. two sizes, 7. get one */

export function TwoSizes() {
  const p = SIZES.pendant, m = SIZES.medallion;
  const medLive = useMedallionLive();
  return (
    <section className="sec" id="sizes" aria-labelledby="h-sizes" style={{ marginTop: 56 }}>
      <p className="eyebrow">{SIZES.eyebrow}</p>
      <h2 className="h-sec" id="h-sizes">
        {SIZES.title}
      </h2>
      <div className="sizes">
        <article className="card size hov">
          <div className="art">
            <Draw kind="lace" plate="rosette" className="lace" />
            <Draw kind="pendant" screen={p.screen} />
          </div>
          <StatusPill board="pendant" style={{ alignSelf: "flex-start" }} />
          <h3 style={{ marginTop: 12 }}>{p.title}</h3>
          <p className="board">{p.board}</p>
          <p>{p.p}</p>
          <div className="tags">
            {p.tags.map((t) => (
              <span className="tag" key={t}>
                {t}
              </span>
            ))}
          </div>
          <div className="cta">
            {p.cta.map((c) => (
              <Btn key={c.href} href={c.href} pri={c.pri}>
                {c.label}
              </Btn>
            ))}
          </div>
        </article>
        <article className={"card size " + (medLive ? "hov" : "soon")}>
          <div className="art">
            {medLive && <Draw kind="lace" plate="web" className="lace" />}
            <Draw kind="medallion" screen={m.screen} soon={!medLive} />
          </div>
          <StatusPill board="medallion" soon={!medLive} style={{ alignSelf: "flex-start" }} />
          <h3 style={{ marginTop: 12 }}>{m.title}</h3>
          <p className="board">{m.board}</p>
          <p>{m.p}</p>
          <div className="tags">
            {m.tags.map((t) => (
              <span className="tag" key={t}>
                {t}
              </span>
            ))}
          </div>
          <div className="cta">
            {medLive ? (
              m.cta.map((c) => (
                <Btn key={c.href} href={c.href} pri={c.pri}>
                  {c.label}
                </Btn>
              ))
            ) : (
              <span className="soonchip">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                {m.soon}
              </span>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}

export function GetOne() {
  return (
    <section className="sec" id="get" aria-labelledby="h-get">
      <p className="eyebrow">{GET.eyebrow}</p>
      <h2 className="h-sec" id="h-get">
        {GET.title}
      </h2>
      <p className="lead">{GET.lead}</p>
      <ol className="get">
        {GET.steps.map((s, i) => (
          <li key={s.href}>
            <Link href={s.href} className={"card" + (s.hot ? " hot" : "")}>
              <span className="s">
                <i>{i + 1}</i>
                <b>{s.title}</b>
              </span>
              <span className="go">{s.go}</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="body" style={{ marginTop: 14 }}>
        {GET.note}
      </p>
      <div className="foot-links">
        {GET.links.map((l) => (
          <Link key={l.href} href={l.href} className="go">
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function FinePrint() {
  return (
    <footer className="fine" id="terms">
      <div>
        <h3>{FINE.terms.title}</h3>
        <ul>
          {FINE.terms.items.map((it) => (
            <li key={it.text}>
              <Rich text={it.text} />
              {it.tbc ? <span className="tbc">{it.tbc}</span> : null}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3>{FINE.credits.title}</h3>
        <ul>
          {FINE.credits.items.map((it) => (
            <li key={it.text}>
              <Rich text={it.text} />{" "}
              <a href={it.license} target="_blank" rel="noopener noreferrer">
                License
              </a>
              {it.tbc ? <span className="tbc">{it.tbc}</span> : null}
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
