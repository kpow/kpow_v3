// The /glizzy overview's sections. Design: docs/comps/glizzy-section/comp.html
// (spec.md "Components"). Words: content/glizzy-overview.ts. Page rules:
// overview.css. Everything bright behaves like the device: round, soft,
// drifting, no pops; prefers-reduced-motion stops it all (hero = poster + Play).

import { Fragment, useEffect, useRef, useState, type CSSProperties, type DragEvent, type FormEvent, type ReactNode } from "react";
import { Link } from "wouter";
import { DEVICE_MM, Draw, MEDIA } from "./art";
import { useLiveBoards } from "./GlizzyShell";
import { useOpenTry, usePickPhoto } from "./TrySheet";
import { ASK, EXPLORE, FINE, GET, HERO, HOW, MODES, SIZES, SMUDGE, STATUS, WAVY, WILD, type AskAbout } from "@/content/glizzy-overview";
import { useGlizzyManifest } from "@/lib/glizzy";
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

/** a number and its unit stay on one line */
const glue = (s: string) => s.replace(/(\d) (s|%|mm|minutes?)(?![\w])/g, "$1\u00a0$2");

/** **bold** markup to <b>. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {glue(text).split(/(\*\*[^*]+\*\*)/).map((s, i) =>
        s.startsWith("**") ? <b key={i}>{s.slice(2, -2)}</b> : <Fragment key={i}>{s}</Fragment>,
      )}
    </>
  );
}

const fade = (d: string) => ({ "--d": d }) as CSSProperties;

export function Fpo({ b, span, small, className, style }: { b: string; span: string; small?: string; className: string; style?: CSSProperties }) {
  return (
    <div className={"fpo " + className} style={style} role="note" aria-label={`Photo to come: ${span}`}>
      <b>{b}</b>
      <span>{span}</span>
      {small ? <small>{small}</small> : null}
    </div>
  );
}

function Btn({ href, pri, children }: { href: string; pri: boolean; children: ReactNode }) {
  // in-page anchors stay plain links (wouter would treat "#make" as a route)
  if (href.startsWith("#")) return <a href={href} className={"btn " + (pri ? "btn-pri" : "btn-sec")}>{children}</a>;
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

/** The real pendant loop, and the door to the try-it sheet: tap it to play,
 *  drop a photo on it to fold that. Muted, round-masked, counter-rotating lace
 *  behind, 44 px Pause / Play, pauses off-screen. Reduced motion: poster + Play. */
export function HeroDisc() {
  const rm = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [want, setWant] = useState(!rm);
  const [over, setOver] = useState(false);
  const openTry = useOpenTry();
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
  const onDragOver = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    setOver(true);
  };
  const onDrop = (e: DragEvent) => {
    setOver(false);
    const f = e.dataTransfer.files[0];
    if (!f) return;
    e.preventDefault();
    openTry("yours", f);
  };
  const v = HERO.video;
  return (
    <figure className="hero-disc" style={{ margin: 0 }}>
      <div className={"stagewrap" + (over ? " over" : "")} onDragOver={onDragOver} onDragLeave={() => setOver(false)} onDrop={onDrop}>
        <div className="spill" />
        <Draw kind="lace" plate="rosette" className="lace turn ccw" />
        <button type="button" className="disc door" aria-label="Play with it" onClick={() => openTry()}>
          <video ref={ref} autoPlay={!rm} muted loop playsInline preload="metadata" poster={v.poster} aria-label={v.alt}>
            <source src={v.webm} type="video/webm" />
            <source src={v.mp4} type="video/mp4" />
          </video>
          <span className="drop-ring" aria-hidden="true">
            {HERO.drop}
          </span>
        </button>
        <button className="pp" type="button" aria-label={want ? "Pause" : "Play"} onClick={() => setWant(!want)}>
          {want ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
      <figcaption className="cap">
        {HERO.caption} <span className="door-hint">{HERO.door}</span>
      </figcaption>
    </figure>
  );
}

export function Hero() {
  const pick = usePickPhoto();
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
          <button type="button" className="btn btn-pri" onClick={pick}>
            {HERO.cta.photo}
          </button>
          <Btn href={HERO.cta.build.href} pri={false}>
            {HERO.cta.build.label}
          </Btn>
        </div>
      </div>
      <HeroDisc />
    </section>
  );
}

/* ---------------------------------------------------------------- 2. in the wild */

const askFor = (about: AskAbout) => {
  window.dispatchEvent(new CustomEvent<AskAbout>("glizzy-ask", { detail: about }));
  document.getElementById("ask")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export function InTheWild() {
  const photos = WILD.photos;
  return (
    <section className="sec wild" id="wild" aria-labelledby="h-wild">
      <p className="eyebrow">{WILD.eyebrow}</p>
      <h2 className="h-sec" id="h-wild">
        {WILD.title}
      </h2>
      <ul className="wild-strip">
        {photos.length
          ? photos.map((ph) => (
              <li key={ph.src}>
                <div className="disc">
                  <img src={ph.src} alt={ph.alt} loading="lazy" decoding="async" />
                </div>
                {ph.who || ph.where ? <p className="cap">{[ph.who, ph.where].filter(Boolean).join(" · ")}</p> : null}
              </li>
            ))
          : WILD.fpo.map((f) => (
              <li key={f.who}>
                <div className="disc fpo-disc" role="note" aria-label={`Photo to come: ${f.who}, ${f.where}`}>
                  <b>FPO</b>
                </div>
                <p className="cap">
                  {f.who} · {f.where}
                </p>
              </li>
            ))}
        <li>
          <button type="button" className="disc send" onClick={() => askFor("photo")}>
            <span>{WILD.send.lead}</span>
            <b>{WILD.send.go}</b>
          </button>
        </li>
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- 3. explore */

export function Explore() {
  const openTry = useOpenTry();
  const pick = usePickPhoto();
  return (
    <section className="sec" id="explore" aria-labelledby="h-explore">
      <p className="eyebrow">{EXPLORE.eyebrow}</p>
      <h2 className="h-sec" id="h-explore">
        {EXPLORE.title}
      </h2>
      <ul className="explore">
        {EXPLORE.cards.map((c) => (
          <li key={c.with}>
            <button type="button" className="card hov" onClick={() => (c.pick ? pick() : openTry(c.with))}>
              <span className="disc">
                <img src={c.img} alt="" loading="lazy" decoding="async" />
              </span>
              <b>{c.title}</b>
              <span className="p">{c.p}</span>
              <span className="go">{c.go}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- 4. two modes, three boards */

const SCREEN = { pendant: MEDIA + "/screen-pendant.jpg", slab: MEDIA + "/screen-slab.jpg", medallion: MEDIA + "/screen-medallion.jpg" };

/** The boards side by side, at their true relative size with a real screen in each and a rule as wide
 *  as the glass, then what each one is. Live or soon is the manifest's call; until it has loaded
 *  (or if it can't) no pill claims either. */
export function Boards() {
  const { data } = useGlizzyManifest();
  const live = useLiveBoards();
  const soon = (id: string) => !!data && !live.has(id);
  return (
    <div className="boards-wrap">
      <div className="lineup">
        {SIZES.boards.map((b) => {
          const { box, glass } = DEVICE_MM[b.kind];
          return (
            <figure key={b.id} style={{ "--box": box, "--glass": glass[0] } as CSSProperties}>
              <Draw kind={b.kind} screen={SCREEN[b.kind]} soon={soon(b.id)} label={b.title} className="dev" />
              <figcaption>
                <i aria-hidden="true" />
                {glass[0] === glass[1] ? `${glass[0]} mm` : `${glass[0]} × ${glass[1]} mm`}
                <b aria-hidden="true">{b.title}</b>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <ul className="boards">
        {SIZES.boards.map((b) => {
          const off = soon(b.id);
          // nothing to install yet: the installer link waits for the release
          const cta = b.cta.filter((c) => !off || !c.href.startsWith("/glizzy/install"));
          return (
            <li className={"card" + (off ? " off" : "")} key={b.id}>
              <span className={"pill" + (off ? " soon" : "")} style={data ? undefined : { visibility: "hidden" }}>
                <i aria-hidden="true" />
                {off ? <b>{STATUS.soon}</b> : STATUS.live}
              </span>
              <h3>{b.title}</h3>
              <p className="board">{b.board}</p>
              <p className="body">{b.p}</p>
              <div className="tags">
                {b.tags.map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
              {cta.length ? (
                <div className="cta">
                  {cta.map((c) => (
                    <Btn key={c.href} href={c.href} pri={c.pri}>
                      {c.label}
                    </Btn>
                  ))}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Modes() {
  return (
    <section className="sec" id="modes" aria-labelledby="h-modes">
      <p className="eyebrow">{MODES.eyebrow}</p>
      <h2 className="h-sec" id="h-modes">
        {MODES.title}
      </h2>
      <p className="lead">{MODES.lead}</p>
      <div className="modes2">
        {[MODES.rolly, MODES.wavy].map((x) => (
          <div className="mode" key={x.title}>
            <div className="disc">
              <img src={x.img} alt={x.alt} loading="lazy" decoding="async" />
            </div>
            <div>
              <h3>{x.title}</h3>
              <p className="body">{x.p}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="foot-links">
        {MODES.links.map((l) => (
          <Link key={l.href} href={l.href} className="go">
            {l.label}
          </Link>
        ))}
      </div>
      <div className="sizes-head" id="sizes">
        <p className="eyebrow">{SIZES.eyebrow}</p>
        <h2 className="h-sec">{SIZES.title}</h2>
        {SIZES.lead ? <p className="lead">{SIZES.lead}</p> : null}
      </div>
      <Boards />
    </section>
  );
}

/* ---------------------------------------------------------------- how Rolly works (on /glizzy/how) */

export function HowItWorks() {
  const openTry = useOpenTry();
  return (
    <section className="sec" id="how" aria-labelledby="h-how">
      <p className="eyebrow">{HOW.eyebrow}</p>
      <h2 className="h-sec" id="h-how">
        {HOW.title}
      </h2>
      <ol className="beats">
        {HOW.beats.map((b) => (
          <li className="card" key={b.beat}>
            <span className="n">{b.n}</span>
            <h3>{b.h}</h3>
            <p>{b.p}</p>
            <button className="go" type="button" onClick={() => openTry(b.beat)}>
              {HOW.showMe}
            </button>
          </li>
        ))}
      </ol>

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

/* ---------------------------------------------------------------- how Wavy works (on /glizzy/how) */

export function HowWavyWorks() {
  const openTry = useOpenTry();
  return (
    <section className="sec" id="wavy" aria-labelledby="h-wavy">
      <div className="card wavy">
        <div className="wavy-disc">
          <div className="disc">
            <img src={WAVY.still.src} alt={WAVY.still.alt} loading="lazy" decoding="async" />
          </div>
        </div>
        <div>
          <p className="eyebrow">{WAVY.eyebrow}</p>
          <h2 className="h-sec" id="h-wavy">
            {WAVY.title}
          </h2>
          <p className="lead">{WAVY.lead}</p>
          <p className="body" style={{ marginTop: 12 }}>
            <Rich text={WAVY.body} />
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
          <button className="go" type="button" style={{ marginTop: 18 }} onClick={() => openTry("wavy")}>
            {WAVY.showMe}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 6. make your own + ask me */

/** Custom orders, special projects, community photos: one form, POST /api/contact. */
function AskForm() {
  const [about, setAbout] = useState<AskAbout>("order");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  useEffect(() => {
    const on = (e: Event) => setAbout((e as CustomEvent<AskAbout>).detail);
    window.addEventListener("glizzy-ask", on);
    return () => window.removeEventListener("glizzy-ask", on);
  }, []);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const label = ASK.about.find(([k]) => k === about)?.[1] ?? "";
    let message = String(fd.get("message") ?? "");
    if (about === "photo") message += `\n\nPhoto: ${fd.get("link") ?? ""}\nOK to show it: ${fd.get("ok") ? "yes" : "no"}`;
    setState("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fd.get("name"), email: fd.get("email"), subject: "Glizzy: " + label, message }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setState("sent");
    } catch {
      setState("error");
    }
  };
  if (state === "sent")
    return (
      <p className="ask-sent" role="status">
        {ASK.sent}
      </p>
    );
  return (
    <form className="ask-form" onSubmit={submit}>
      <div className="chips" role="radiogroup" aria-label="About">
        {ASK.about.map(([k, label]) => (
          <button key={k} type="button" role="radio" aria-checked={about === k} onClick={() => setAbout(k)}>
            {label}
          </button>
        ))}
      </div>
      <div className="two">
        <label>
          <span>{ASK.name}</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          <span>{ASK.email}</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
      </div>
      {about === "photo" ? (
        <>
          <label>
            <span>{ASK.link}</span>
            <input name="link" type="url" required placeholder="https://" />
            <small>{ASK.linkHint}</small>
          </label>
          <label className="tick">
            <input name="ok" type="checkbox" defaultChecked />
            <span>{ASK.ok}</span>
          </label>
        </>
      ) : null}
      <label>
        <span>{ASK.message[about]}</span>
        <textarea name="message" rows={4} required={about !== "photo"} />
      </label>
      <div className="send-row">
        <button type="submit" className="btn btn-pri" disabled={state === "sending"}>
          {state === "sending" ? ASK.sending : ASK.send}
        </button>
        {state === "error" ? (
          <p className="err" role="alert">
            {ASK.error}
          </p>
        ) : null}
      </div>
    </form>
  );
}

export function MakeYourOwn() {
  return (
    <section className="sec" id="make" aria-labelledby="h-make">
      <div className="make">
        <div>
          <p className="eyebrow">{GET.eyebrow}</p>
          <h2 className="h-sec" id="h-make">
            {GET.title}
          </h2>
          <p className="lead">{GET.lead}</p>
          <p className="body" style={{ marginTop: 10 }}>
            {GET.which}
          </p>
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
        </div>
        <div className="card ask" id="ask">
          <h2 className="h-sec">{ASK.title}</h2>
          <p className="body">{ASK.body}</p>
          <AskForm />
        </div>
      </div>
    </section>
  );
}

export function FinePrint() {
  return (
    <details className="fine-wrap" id="terms">
      <summary>{FINE.terms.title} · {FINE.credits.title.toLowerCase()}</summary>
      <footer className="fine">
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
    </details>
  );
}
