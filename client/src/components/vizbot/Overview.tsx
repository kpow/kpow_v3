// The /vizbot overview's pieces: the hero clip, the mood switcher over the
// family cards, the face picker, the party and bedtime toys, the hub, the
// latest band and the sticky jump bar. Design: docs/comps/vizbot-section/
// (spec.md §2.1, comp.html). Words: content/vizbot-overview.ts.
// Every toy is real buttons (aria-pressed / role="switch"), keyboard first, and
// stops moving under prefers-reduced-motion.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, Hammer, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { releaseTitle, splitReleases, useVizbotReleases, versionOf } from "@/lib/vizbot";
import { MacArt } from "@/components/vizmac/FleetArt";
import { Rich, VbLink } from "./bits";
import {
  BotFace,
  BotGlyph,
  CloudArt,
  CoreS3Art,
  Lcd169Art,
  PhoneArt,
  StackChanArt,
  VizMiniArt,
  WledSignArt,
  type BotGlyphId,
  type FaceOpts,
  type Spikes,
  type Expr,
} from "./BotArt";
import {
  CANT,
  DEEPER,
  FACES,
  FAMILY,
  MOODS,
  MOOD_STATUS,
  SLEEP,
  SPIKES,
  TOGETHER,
  type Body,
  type BodyId,
  type MoodId,
} from "@/content/vizbot-overview";
import { DOC_RELEASE, SLOTS, type Slot, type SlotId } from "@/content/vizbot";

// ------------------------------------------------------------------ motion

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

// ------------------------------------------------------------------ media

export interface Clip {
  src: string;
  poster: string;
  alt: string;
  caption?: string;
}

/** The hero clip: muted loop, never autoplays under reduced motion, always has a pause. */
export function HeroClip({ m }: { m: Clip }) {
  const rm = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (rm) {
      v.pause();
      setPlaying(false);
    } else {
      v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }, [rm]);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {});
    else {
      v.pause();
      setPlaying(false);
    }
  };
  return (
    <div className="vb-hero-vid">
      <figure className="vb-ph r169">
        <video ref={ref} src={m.src} poster={m.poster} muted loop playsInline preload="metadata" aria-label={m.alt} />
        {m.caption ? <figcaption>{m.caption}</figcaption> : null}
      </figure>
      <button type="button" className="vb-vctl" onClick={toggle} aria-pressed={playing}>
        {playing ? <Pause className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />}
        <span>{playing ? "Pause" : "Play"}</span>
      </button>
    </div>
  );
}

/** A clip that waits for a tap: the poster and a play button, then the video with controls. */
export function TapClip({ m, className }: { m: Clip; className?: string }) {
  const [on, setOn] = useState(false);
  return (
    <figure className={cn("vb-ph r169", className)}>
      {on ? (
        <video src={m.src} poster={m.poster} autoPlay muted playsInline controls aria-label={m.alt} />
      ) : (
        <>
          <img src={m.poster} alt="" loading="lazy" decoding="async" />
          <button type="button" className="vb-play" onClick={() => setOn(true)} aria-label={`Play the clip: ${m.alt}`}>
            <span>
              <Play className="ml-0.5 h-[22px] w-[22px]" fill="currentColor" aria-hidden="true" />
            </span>
          </button>
          {m.caption ? <figcaption>{m.caption}</figcaption> : null}
        </>
      )}
    </figure>
  );
}

/** A real device screen, pixels kept sharp. */
export function Shot({ src, alt, caption, className }: { src: string; alt: string; caption?: string; className?: string }) {
  return (
    <figure className={cn("vb-shotfig", className)}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/** Every slot shows: the media once SLOTS[id].src is set, an FPO box until then (live too, on purpose: a nudge to shoot it). */
export function showSlot(id: SlotId): boolean {
  return Boolean(SLOTS[id]);
}

/** A photo, clip or screen still to come: an FPO box until SLOTS[id].src is set, then the media. */
export function SlotMedia({ id, className, ratio, dark }: { id: SlotId; className?: string; ratio?: string | null; dark?: boolean }) {
  const s: Slot = SLOTS[id];
  if (!showSlot(id)) return null;
  const style = ratio === null ? undefined : { aspectRatio: ratio ?? `${s.w} / ${s.h}` };
  if (s.src) {
    return s.kind === "clip" ? (
      <TapClip m={{ src: s.src, poster: s.poster ?? "", alt: s.alt }} className={className} />
    ) : (
      <img src={s.src} alt={s.alt} loading="lazy" className={cn("vb-slot-img", className)} style={style} />
    );
  }
  return (
    <div className={cn("vb-fpo", dark && "dk", className)} style={style} role="note" aria-label={`Coming soon: ${s.alt}`}>
      <div>
        <b>FPO · {s.kind === "clip" ? "clip" : s.kind === "screen" ? "screen" : "photo"}</b>
        <span>{s.what}</span>
        {import.meta.env.DEV ? <code>SLOTS.{id}</code> : null}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ the family

/** One body, drawn in a mood. */
export function BodyArt({ id, o = {}, label = "", className }: { id: BodyId; o?: FaceOpts & { tilt?: number; pan?: number; leds?: string; lights?: string }; label?: string; className?: string }) {
  if (id === "lcd169") return <Lcd169Art plates {...o} label={label} className={className} />;
  if (id === "cores3") return <CoreS3Art scene="ocean" {...o} label={label} className={className} />;
  if (id === "stackchan") return <StackChanArt {...o} label={label} className={className} />;
  return <VizMiniArt {...o} label={label} className={className} />;
}

function moodOpts(m: MoodId, d: Body): FaceOpts & { tilt?: number } {
  if (!d.can.includes(m) || m === "awake") return { mood: "idle" };
  if (m === "listen") return { mood: "listen", tilt: -5 };
  if (m === "talk") return { mood: "talk", say: "Hi! I'm vizBot!" };
  if (m === "party") return { mood: "party", spikes: "crown", tentacle: -25 };
  return { mood: "sleep", tilt: 9 };
}

function FamilyCard({ d, m, still }: { d: Body; m: MoodId; still: boolean }) {
  const off = !d.can.includes(m);
  return (
    <li>
      <article className={cn("vb-bcard", d.cls, off && "off")} aria-labelledby={`vb-fc-${d.id}`}>
        <span className="n">{d.n}</span>
        <span className={cn("art", (d.id === "cores3" || d.id === "mini") && "short")}>
          {off ? <span className="na">{CANT[m]}</span> : null}
          <BodyArt id={d.id} o={{ ...moodOpts(m, d), anim: still ? false : undefined }} />
        </span>
        <span className="txt">
          <h3 id={`vb-fc-${d.id}`}>{d.name}</h3>
          {/* non-breaking hyphens: board names wrap at spaces, never mid-name */}
          <span className="hw">{d.hw.replace(/-/g, "\u2011")}</span>
          <p>{d.line}</p>
          <span className="tags">
            {d.tags.map((t) => (
              <span key={t} className="vb-tag">
                {t}
              </span>
            ))}
          </span>
          <VbLink href={d.go.href} className="go">
            {d.go.label} <span className="sr-only">: {d.name}</span>
            {d.go.down ? <ArrowDown className="h-[15px] w-[15px]" aria-hidden="true" /> : <ArrowRight className="h-[15px] w-[15px]" aria-hidden="true" />}
          </VbLink>
        </span>
      </article>
    </li>
  );
}

/** "Try a mood on all four": one mood state drives every card. */
export function MoodFamily({ head, initial = "awake" }: { head: ReactNode; initial?: MoodId }) {
  const [m, setM] = useState<MoodId>(initial);
  const still = useReducedMotion();
  return (
    <>
      <div className="vb-fam-hd">
        <div>{head}</div>
        <div className="vb-moods">
          <span id="vb-moods-l">Try a mood on all four</span>
          <div className="vb-mtabs" role="group" aria-labelledby="vb-moods-l">
            {MOODS.map((x) => (
              <button key={x.id} type="button" aria-pressed={m === x.id} onClick={() => setM(x.id)}>
                <BotGlyph id={x.glyph} />
                {x.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="vb-mstatus" aria-live="polite">
        <Rich text={MOOD_STATUS[m]} />
      </p>
      <ul className="vb-family">
        {FAMILY.map((d) => (
          <FamilyCard key={d.id} d={d} m={m} still={still} />
        ))}
      </ul>
    </>
  );
}

// ------------------------------------------------------------------ the face

export function FacePicker() {
  const [x, setX] = useState<Expr>("happy");
  const still = useReducedMotion();
  const name = FACES.find((f) => f.x === x)?.name ?? "";
  return (
    <div className="vb-faceboard">
      <div className="bez">
        <BotFace expr={x} scene="lime" w={240} h={280} anim={still ? false : undefined} label={`vizBot's face: ${name.toLowerCase()}`} />
      </div>
      <div className="xp">
        <span id="vb-xp-l">Pick a face</span>
        <div className="xgrid" role="group" aria-labelledby="vb-xp-l">
          {FACES.map((f) => (
            <button key={f.x} type="button" aria-pressed={x === f.x} onClick={() => setX(f.x)}>
              <BotFace expr={f.x} scene="black" w={120} h={100} anim={false} label="" />
              {f.name}
            </button>
          ))}
        </div>
        <small>Six of the 25. Left alone he blinks and looks around.</small>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ party

export function PartyToy() {
  const rm = useReducedMotion();
  const [on, setOn] = useState(true);
  const [spikes, setSpikes] = useState<Spikes>("crown");
  const [tentacle, setTentacle] = useState<number | null>(null);
  const t = useRef<number>();
  useEffect(() => () => window.clearTimeout(t.current), []);
  const tap = () => {
    window.clearTimeout(t.current);
    setTentacle(-40 + Math.round(Math.random() * 50));
    t.current = window.setTimeout(() => setTentacle(null), rm ? 2400 : 1400);
  };
  const label = on
    ? `The 1.69 in party mode: the light show fills the screen, a black blob with ${spikes} spikes in the corner${tentacle !== null ? ", reaching out with a tentacle" : ""}`
    : "The 1.69 with his face over the light show";
  return (
    <div className="vb-play-area">
      <div className="vb-play-dev">
        <Lcd169Art
          case="clear"
          glow={on ? "#ff7a2e" : "#ffb02e"}
          scene="fire"
          mood={on ? "party" : "idle"}
          spikes={spikes}
          tentacle={on ? tentacle : null}
          anim={rm ? false : undefined}
          label={label}
        />
      </div>
      <div className="vb-ctrls">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          className="vb-switch"
          onClick={() => {
            setOn(!on);
            setTentacle(null);
          }}
        >
          Party mode
          <i aria-hidden="true" />
        </button>
        <div className="vb-chips vb-spk" role="group" aria-labelledby="vb-spk-l">
          <span id="vb-spk-l">Spikes</span>
          {SPIKES.map((s) => (
            <button key={s.id} type="button" aria-pressed={spikes === s.id} disabled={!on} onClick={() => setSpikes(s.id)}>
              {s.name}
            </button>
          ))}
        </div>
        <button type="button" className="vb-act" disabled={!on} onClick={tap}>
          Tap the show
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ bedtime

type BedState = "asleep" | "peek" | "awake";

export function BedtimeToy() {
  const rm = useReducedMotion();
  const [night, setNight] = useState(true);
  const [st, setSt] = useState<BedState>("asleep");
  const [holding, setHolding] = useState(false);
  const peekT = useRef<number>();
  const holdT = useRef<number>();
  useEffect(
    () => () => {
      window.clearTimeout(peekT.current);
      window.clearTimeout(holdT.current);
    },
    [],
  );
  const asleep = night && st === "asleep";
  const peek = night && st === "peek";
  const o: FaceOpts & { tilt?: number } = asleep
    ? { mood: "sleep", tilt: 9 }
    : peek
      ? { mood: "idle", expr: "peek", scene: "night", tilt: 6 }
      : { mood: "idle" };
  const mini: FaceOpts = asleep ? { mood: "sleep" } : peek ? { mood: "idle", expr: "peek" } : { mood: "idle" };
  const anim = rm ? false : undefined;
  const setTime = (n: boolean) => {
    window.clearTimeout(peekT.current);
    setNight(n);
    setSt("asleep");
  };
  const tap = () => {
    window.clearTimeout(peekT.current);
    setSt("peek");
    peekT.current = window.setTimeout(() => setSt((s) => (s === "peek" ? "asleep" : s)), 1800);
  };
  const canHold = asleep || peek;
  const start = () => {
    if (!canHold || holdT.current) return;
    setHolding(true);
    holdT.current = window.setTimeout(() => {
      holdT.current = undefined;
      window.clearTimeout(peekT.current);
      setHolding(false);
      setSt("awake");
    }, 1000);
  };
  const stop = () => {
    window.clearTimeout(holdT.current);
    holdT.current = undefined;
    setHolding(false);
  };
  const status = !night ? SLEEP.status.day : asleep ? SLEEP.status.asleep : peek ? SLEEP.status.peek : SLEEP.status.awake;
  return (
    <div className={cn("vb-bed", !night && "day")}>
      <div className="seg" role="group" aria-label="Time of day">
        <button type="button" aria-pressed={!night} onClick={() => setTime(false)}>
          Day <span>14:00</span>
        </button>
        <button type="button" aria-pressed={night} onClick={() => setTime(true)}>
          Night <span>23:00</span>
        </button>
      </div>
      <div className="bed-row">
        <div>
          <Lcd169Art plates {...o} anim={anim} label={asleep ? "The 1.69 asleep: eyes shut, a Zzz" : peek ? "The 1.69 peeking with one eye" : "The 1.69 awake"} />
        </div>
        <div>
          <StackChanArt {...o} leds={asleep ? "off" : undefined} anim={anim} label={asleep ? "StackChan asleep: head parked, lights off" : peek ? "StackChan peeking with one eye" : "StackChan awake"} />
        </div>
        <div>
          <VizMiniArt {...mini} lights={asleep ? "#3a3d5c" : undefined} anim={anim} label={asleep ? "vizMini asleep, his lights dim" : peek ? "vizMini peeking" : "vizMini awake"} />
        </div>
      </div>
      <div className="bed-names" aria-hidden="true">
        <span>the 1.69</span>
        <span>StackChan</span>
        <span>vizMini</span>
      </div>
      <div className="wake">
        <button type="button" disabled={!asleep} onClick={tap}>
          Tap him<small>a sleepy peek</small>
        </button>
        <button
          type="button"
          className={cn(holding && "holding")}
          disabled={!canHold}
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onBlur={stop}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
              e.preventDefault();
              start();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") stop();
          }}
          onClick={(e) => e.preventDefault()}
        >
          <span className="fill" aria-hidden="true" />
          <span className="relative">
            Hold to wake<small>press and hold</small>
          </span>
        </button>
      </div>
      <p className="bstatus" aria-live="polite">
        <Rich text={status} />
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ how it fits

function Pill({ x, y, t, dark }: { x: number; y: number; t: string; dark?: boolean }) {
  const w = t.length * 7.3 + 22;
  return (
    <g>
      <rect x={x - w / 2} y={y - 13} width={w} height="26" rx="13" fill={dark ? "#0a0a0a" : "#fff"} stroke="#0a0a0a" strokeWidth="1.5" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontFamily="Roboto Mono, monospace" fontWeight="600" fontSize="12" fill={dark ? "#fff" : "#0a0a0a"}>
        {t}
      </text>
    </g>
  );
}

function Label({ x, y, t, sub, anchor = "middle" }: { x: number; y: number; t: string; sub?: string[]; anchor?: "middle" | "end" | "start" }) {
  return (
    <>
      <text x={x} y={y} textAnchor={anchor} fontFamily="Slackey, sans-serif" fontSize="17" fill="#0a0a0a">
        {t}
      </text>
      {sub?.map((s, i) => (
        <text key={s} x={x} y={y + 19 + i * 16} textAnchor={anchor} fontFamily="Roboto, sans-serif" fontSize="13" fill="#4b5563">
          {s}
        </text>
      ))}
    </>
  );
}

const HUB_LABEL =
  "vizBot in the middle. On his left: your phone or laptop opens his own web page over Wi-Fi, and other vizBots talk to him over ESP-NOW. Below: the WLED sign, which shows his words and the weather. On his right: a Mac running vizbrain for voice, and VizCloud, Kevin's server for faces, sayings and updates.";

function HubSvg() {
  return (
    <svg viewBox="0 0 1060 470" role="img" aria-label={HUB_LABEL}>
      <path d="M238 108C330 108 380 150 452 170" fill="none" stroke="#0a0a0a" strokeWidth="3" strokeDasharray="9 7" />
      <path d="M238 330C330 330 380 280 452 262" fill="none" stroke="#0a0a0a" strokeWidth="3" strokeDasharray="9 7" />
      <path d="M530 318V372" stroke="#0a0a0a" strokeWidth="3" />
      <path d="M608 170C680 150 730 108 812 108" fill="none" stroke="#0a0a0a" strokeWidth="3" strokeDasharray="9 7" />
      <path d="M608 262C680 280 730 330 812 330" fill="none" stroke="#0a0a0a" strokeWidth="3" strokeDasharray="9 7" />
      <Lcd169Art case="clear" glow="#FFD23F" anim={false} label="" box={{ x: 452, y: 70, width: 156, height: 196 }} />
      <PhoneArt label="" box={{ x: 150, y: 40, width: 60, height: 108 }} />
      <Lcd169Art plates anim={false} scene="ocean" label="" box={{ x: 120, y: 252, width: 64, height: 82 }} />
      <VizMiniArt anim={false} label="" box={{ x: 186, y: 268, width: 58, height: 68 }} />
      <WledSignArt label="" box={{ x: 440, y: 372, width: 180, height: 64 }} />
      <MacArt label="" box={{ x: 812, y: 46, width: 160, height: 110 }} />
      <CloudArt label="" box={{ x: 834, y: 284, width: 118, height: 80 }} />
      <text x="530" y="300" textAnchor="middle" fontFamily="Slackey, sans-serif" fontSize="22" fill="#0a0a0a">
        vizBot
      </text>
      <Label x={130} y={172} t="Your phone or laptop" sub={["his own web page, no app"]} />
      <Label x={160} y={366} t="Other vizBots" sub={["they take turns on a shared sign"]} />
      <Label x={424} y={396} t="WLED sign" sub={["his words and the weather,", "drawn pixel by pixel"]} anchor="end" />
      <Label x={892} y={182} t="A Mac · StackChan" sub={["vizbrain: listening, Claude,", "his voice, Spotify"]} />
      <Label x={892} y={390} t="VizCloud" sub={["Kevin's server: faces, sayings and", "updates for the bots he gives away"]} />
      <Pill x={340} y={126} t="Wi‑Fi" />
      <Pill x={340} y={316} t="ESP‑NOW" dark />
      <Pill x={530} y={346} t="Wi‑Fi" />
      <Pill x={714} y={126} t="Wi‑Fi" />
      <Pill x={714} y={316} t="internet" />
    </svg>
  );
}

const TREE_ART: Record<string, { art: ReactNode; cls?: string }> = {
  phone: { art: <PhoneArt label="" /> },
  bots: {
    art: (
      <>
        <Lcd169Art plates anim={false} scene="ocean" label="" />
        <VizMiniArt anim={false} label="" />
      </>
    ),
    cls: "two",
  },
  sign: { art: <WledSignArt label="" />, cls: "wide" },
  mac: { art: <MacArt label="" />, cls: "wide" },
  cloud: { art: <CloudArt label="" />, cls: "wide" },
};

export function BotHub() {
  return (
    <>
      <div className="hub-svg">
        <HubSvg />
      </div>
      <ul className="hub-tree">
        <li className="root">
          <span className="art">
            <Lcd169Art case="clear" glow="#FFD23F" anim={false} label="" />
          </span>
          <span>
            <b>vizBot</b>
            <span>works on his own. The rest is optional.</span>
          </span>
        </li>
        {TOGETHER.nodes.map((n) => (
          <li key={n.id} className="br">
            <span className={cn("art", TREE_ART[n.id].cls)}>{TREE_ART[n.id].art}</span>
            <span className="t">
              <b>{n.t}</b>
              <small>{n.s}</small>
              <span className="via">{n.via}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

// ------------------------------------------------------------------ latest

function shortDate(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** First sentence of the release notes, markdown stripped. */
function firstLine(body: string) {
  const text = body
    .split(/\n+/)
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith("#") && !l.startsWith("|") && !l.startsWith("-"));
  if (!text) return "";
  const plain = text.replace(/\*\*|`|__/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  const m = /^.*?[.!?](\s|$)/.exec(plain);
  return (m ? m[0] : plain).trim();
}

/** Reads the live release, like the version chip. Hidden until there is one. */
export function LatestBand() {
  const { data } = useVizbotReleases();
  const { latest } = splitReleases(data);
  // GitHub unreachable: the same static 3.13.1 the updates page falls back to
  const version = latest ? versionOf(latest) : DOC_RELEASE.version;
  const title = latest ? releaseTitle(latest) || `v${version}` : DOC_RELEASE.name;
  const line = latest ? firstLine(latest.body) : DOC_RELEASE.line;
  return (
    <section className="vb-sec" id="latest" aria-labelledby="vb-h-latest">
      <div className="vb-latest">
        <div>
          <p className="eb">
            latest · v{version}
            {latest?.publishedAt ? ` · ${shortDate(latest.publishedAt)}` : ""}
          </p>
          <h2 id="vb-h-latest">{title}</h2>
          {line ? <p>{line}</p> : null}
        </div>
        <VbLink href="/vizbot/releases#latest" className="vb-btn vb-btn-dark flex-none">
          <span>Release notes</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </VbLink>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ go deeper

export function Deeper() {
  return (
    <section className="vb-sec vb-deeper" aria-labelledby="vb-h-deeper">
      <h2 id="vb-h-deeper" className="vb-kicker">
        go deeper
      </h2>
      <div className="links">
        {DEEPER.map((l) => (
          <VbLink key={l.href} href={l.href} className="vb-focus">
            <span className="ic">{l.glyph === "build" ? <Hammer className="h-[22px] w-[22px]" aria-hidden="true" /> : <BotGlyph id={l.glyph} />}</span>
            <span>
              <b>{l.t}</b>
              <span>{l.d}</span>
            </span>
          </VbLink>
        ))}
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ jump bar

/** Sticky under the site header; marks the section you're reading. 44 px chips. */
export function JumpChips({ items }: { items: { id: string; label: string; glyph: BotGlyphId }[] }) {
  const [on, setOn] = useState(items[0]?.id);
  useEffect(() => {
    let raf = 0;
    const pick = () => {
      raf = 0;
      let cur = items[0]?.id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= 170) cur = it.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = items[items.length - 1]?.id;
      setOn(cur);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(pick);
    };
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [items]);
  return (
    <nav className="vb-jump" aria-label="On this page">
      <ol>
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} aria-current={on === it.id ? "true" : undefined}>
              <i aria-hidden="true">
                <BotGlyph id={it.glyph} />
              </i>
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
