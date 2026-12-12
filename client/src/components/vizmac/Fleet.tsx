// The pieces of the /vizmac overview: fleet cards, the hub diagram, the mode
// switcher, a device spread, media with click-to-play clips and the device chip.
// Design: docs/comps/vizmac-fleet/ (spec.md §4). Copy: content/vizmac.ts.

import { useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, Play } from "lucide-react";
import { Rich, VbLink } from "@/components/vizbot/bits";
import { cn } from "@/lib/utils";
import {
  FLEET,
  FLEET_MODES,
  FLEET_WLED,
  HUE,
  MODE_CARDS_COPY,
  MODES_COPY,
  WIRES,
  type DeviceId,
  type FleetDevice,
  type ModeId,
  type Spec,
} from "@/content/vizmac";
import { ControlGlyph } from "./icons";
import { ControllerArt, FleetGlyph, KeyboardArt, MacArt, MiniArt, WledArt, type FleetGlyphId } from "./FleetArt";

/** The section a device card jumps to. */
export const DEVICE_ANCHOR: Record<DeviceId, string> = { mac: "app", keyboard: "keyboard", controller: "controller", mini: "mini" };
export const DEVICE_GLYPH: Record<DeviceId, FleetGlyphId> = { mac: "mac", keyboard: "kbd", controller: "ctl", mini: "mini" };

// the screens the fleet cards and the hub show
const CARD_CTL = { screen: "/images/vizmac/fleet/ctl-modes-keys.jpg", leds: "/images/vizmac/fleet/leds/np.png" };
const CARD_MINI = { screen: "/images/vizmac/fleet/mini-top-np.png", hue: HUE.np };

// ------------------------------------------------------------------ small parts

export function DeviceChip({ id, label }: { id: DeviceId; label: string }) {
  return (
    <span className="vm-chip">
      <FleetGlyph id={DEVICE_GLYPH[id]} />
      {label}
    </span>
  );
}

const KNOB_LABEL = { turn: "turn the knob", push: "push the knob", sleep: "hold the knob" };

/** A key cap: "turn" / "push" / "sleep" are the knob, KO the controller's button, OK the mini's. */
export function KeyCap({ k }: { k: string }) {
  if (k === "KO") return <span className="vm-kc ko">KO</span>;
  if (k === "OK") return <span className="vm-kc ok">OK</span>;
  if (k === "turn" || k === "push" || k === "sleep")
    return (
      <span className="vm-kc" role="img" aria-label={KNOB_LABEL[k]}>
        <ControlGlyph name={k} size={15} />
      </span>
    );
  return <span className="vm-kc">{k}</span>;
}

export function Specs({ rows }: { rows: Spec[] }) {
  return (
    <dl className="vm-specs">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>
            <Rich text={v} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

// ------------------------------------------------------------------ media

type Still = { src: string; w: number; h: number; alt: string };
type Clip = Still & { poster: string };

/** A photo on the dark plate, with an optional caption and "new" badge. */
export function Photo({ m, caption, badge, className, eager = false }: { m: Still; caption?: string; badge?: string; className?: string; eager?: boolean }) {
  return (
    <figure className={cn("vm-ph", className)}>
      <img src={m.src} width={m.w} height={m.h} alt={m.alt} loading={eager ? "eager" : "lazy"} />
      {badge ? (
        <span className="badge">
          <i aria-hidden="true" />
          {badge}
        </span>
      ) : null}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/**
 * A clip: the poster with a play button until it's asked for, then the video
 * with controls. `auto` plays it muted on a loop straight away (not with
 * reduced motion). The clips have no sound.
 */
export function Video({ m, caption, className, auto = false }: { m: Clip; caption?: string; className?: string; auto?: boolean }) {
  const [reduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [on, setOn] = useState(auto && !reduced);
  return (
    <figure className={cn("vm-ph", className)}>
      {on ? (
        <video
          src={m.src}
          poster={m.poster}
          width={m.w}
          height={m.h}
          autoPlay
          muted
          loop={auto}
          playsInline
          controls
          aria-label={m.alt}
        />
      ) : (
        <>
          <img src={m.poster} width={m.w} height={m.h} alt="" loading="lazy" />
          <button type="button" className="vm-play" onClick={() => setOn(true)} aria-label={`Play the clip: ${m.alt}`}>
            <span>
              <Play className="ml-0.5 h-[22px] w-[22px]" fill="currentColor" aria-hidden="true" />
            </span>
          </button>
        </>
      )}
      {caption && !on ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

// ------------------------------------------------------------------ hero: the fleet

function CardArt({ id }: { id: DeviceId }) {
  if (id === "mac") return <MacArt label="" />;
  if (id === "keyboard") return <KeyboardArt label="" />;
  if (id === "controller") return <ControllerArt {...CARD_CTL} label="" />;
  return <MiniArt {...CARD_MINI} label="" />;
}

function FleetCard({ d }: { d: FleetDevice }) {
  const full = d.id === "mac" || d.id === "keyboard";
  return (
    <li className={full ? "full" : undefined}>
      <a href={`#${DEVICE_ANCHOR[d.id]}`} className={cn("vm-fcard", `d-${d.id}`, full && "full")}>
        <span className="num">{d.num}</span>
        <span className={cn("art", d.id === "keyboard" && "wide")}>
          <CardArt id={d.id} />
        </span>
        <span className="txt">
          <span className="name">{d.name}</span>
          <span className="role">{d.role}</span>
          <span className="line">{d.line}</span>
          <span className="tags">
            {d.tags.map((t) => (
              <span key={t} className="vm-tag">
                {t}
              </span>
            ))}
          </span>
          <span className="go">
            Meet it <ArrowDown className="h-[15px] w-[15px]" aria-hidden="true" />
          </span>
        </span>
      </a>
    </li>
  );
}

export function FleetCards() {
  return (
    <>
      <ul className="vm-fleet" aria-label="The fleet">
        {FLEET.map((d) => (
          <FleetCard key={d.id} d={d} />
        ))}
      </ul>
      <p className="vm-also">
        <span className="art">
          <WledArt label="" />
        </span>
        <span>
          <b>{FLEET_WLED.title}</b> {FLEET_WLED.text}
        </span>
      </p>
    </>
  );
}

// ------------------------------------------------------------------ the five modes, as cards (hero callout)

/** Ask the mode switcher below to show this mode (it listens for "vm-mode"). */
const pickMode = (id: ModeId) => window.dispatchEvent(new CustomEvent<ModeId>("vm-mode", { detail: id }));

export function ModeCards() {
  return (
    <div className="vm-mcards" aria-labelledby="vm-mcards-h">
      <p id="vm-mcards-h" className="vm-mcards-h">
        <span>{MODE_CARDS_COPY.eyebrow}</span>
        <small>{MODE_CARDS_COPY.hint}</small>
      </p>
      <ul>
        {FLEET_MODES.map((m, i) => (
          <li key={m.id}>
            <a href="#modes" className="vm-mcard" style={{ ["--h" as string]: HUE[m.id] }} onClick={() => pickMode(m.id)}>
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <span className="scr">
                <img src={m.mini.screen} width={240} height={240} alt="" loading="lazy" />
              </span>
              <span className="name">{m.name}</span>
              <span className="line">{m.tag}</span>
              <span className="leds" aria-hidden="true">
                <img src={m.ctl.leds} width={240} height={124} alt="" loading="lazy" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ------------------------------------------------------------------ how it fits together

const MONO = "Roboto Mono, ui-monospace, monospace";

function Pill({ x, y, t, dark = false }: { x: number; y: number; t: string; dark?: boolean }) {
  const w = t.length * 7.4 + 22;
  return (
    <g>
      <rect x={x - w / 2} y={y - 13} width={w} height="26" rx="13" fill={dark ? "#0a0a0a" : "#fff"} stroke="#0a0a0a" strokeWidth="1.5" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize="12" fill={dark ? "#fff" : "#0a0a0a"}>
        {t}
      </text>
    </g>
  );
}

function Num({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="11" fill="#0a0a0a" />
      <text x={x} y={y + 4} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize="11.5" fill="#fff">
        {n}
      </text>
    </g>
  );
}

function Label({ x, y, t, size = 17, sub }: { x: number; y: number; t: string; size?: number; sub?: string }) {
  return (
    <>
      <text x={x} y={y} textAnchor="middle" fontFamily="Slackey, sans-serif" fontSize={size} fill="#0a0a0a">
        {t}
      </text>
      {sub ? (
        <text x={x} y={y + 19} textAnchor="middle" fontFamily={MONO} fontWeight={500} fontSize="11.5" fill="#4b5563">
          {sub}
        </text>
      ) : null}
    </>
  );
}

/** Desktop: the Mac in the middle, wires out. Phones: a tree. The wire cards carry the same facts as text. */
export function FleetHub() {
  return (
    <div className="vm-hub">
      <div className="vm-hub-svg">
        <svg
          viewBox="0 0 1040 440"
          role="img"
          aria-label="The vizMac app on the Mac in the middle. The keyboard on its left, over USB. The desk controller and the mini on its right, over Wi-Fi. WLED lights below, reached over Wi-Fi from the remotes and the Mac."
        >
          <path d="M300 128H392" stroke="#0a0a0a" strokeWidth="3" />
          <path d="M652 128H736" stroke="#0a0a0a" strokeWidth="3" strokeDasharray="9 7" />
          <path d="M520 248V330" stroke="#0a0a0a" strokeWidth="3" strokeDasharray="9 7" />
          <path d="M958 222C958 340 820 380 650 380" fill="none" stroke="#0a0a0a" strokeWidth="3" strokeDasharray="9 7" />
          <KeyboardArt label="" box={{ x: 20, y: 66, width: 270, height: 112 }} />
          <MacArt label="" hl={["menubar"]} box={{ x: 398, y: 34, width: 244, height: 168 }} />
          <ControllerArt {...CARD_CTL} label="" box={{ x: 742, y: 20, width: 132, height: 188 }} />
          <MiniArt {...CARD_MINI} label="" box={{ x: 884, y: 50, width: 86, height: 160 }} />
          <WledArt label="" box={{ x: 410, y: 340, width: 220, height: 78 }} />
          <Label x={155} y={214} t="keyboard" sub="Vulcan Pro TKL" />
          <Label x={520} y={228} t="vizMac" size={20} />
          <Label x={860} y={238} t="remotes" sub="desk + mini" />
          <Label x={520} y={434} t="WLED lights" size={16} />
          <Pill x={346} y={128} t="USB" dark />
          <Num x={346} y={96} n={1} />
          <Pill x={694} y={128} t="Wi-Fi" />
          <Num x={694} y={96} n={2} />
          <Pill x={520} y={290} t="Wi-Fi" />
          <Pill x={860} y={364} t="Wi-Fi" />
          <Num x={910} y={330} n={3} />
        </svg>
      </div>
      <ul className="vm-tree" aria-label="How the fleet connects">
        <li className="root">
          <span className="art">
            <MacArt label="" />
          </span>
          <span>
            <b>vizMac</b>
            <small>the app on your Mac</small>
          </span>
        </li>
        <li className="br">
          <span className="art wide">
            <KeyboardArt label="" />
          </span>
          <span>
            <b>Keyboard</b>
            <span className="via">1 · USB</span>
          </span>
        </li>
        <li className="br">
          <span className="art">
            <ControllerArt {...CARD_CTL} label="" />
            <MiniArt {...CARD_MINI} label="" />
          </span>
          <span>
            <b>Remotes</b>
            <span className="via">2 · Wi-Fi</span>
          </span>
        </li>
        <li className="br">
          <span className="art wide">
            <WledArt label="" />
          </span>
          <span>
            <b>WLED lights</b>
            <span className="via">3 · Wi-Fi</span>
          </span>
        </li>
      </ul>
      <div className="vm-wires">
        {WIRES.map((w) => (
          <article key={w.n} className="vm-wire">
            <p className="hd">
              <span className="k">{w.n}</span>
              {w.path}
            </p>
            <h3>{w.title}</h3>
            <p>{w.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ five modes, every remote

export function ModeSwitcher() {
  const [id, setId] = useState<ModeId>("keys");
  useEffect(() => {
    const on = (e: Event) => setId((e as CustomEvent<ModeId>).detail);
    window.addEventListener("vm-mode", on);
    return () => window.removeEventListener("vm-mode", on);
  }, []);
  const m = FLEET_MODES.find((x) => x.id === id) ?? FLEET_MODES[0];
  return (
    <section id="modes" className="vm-sec vm-stage vm-dark vm-modes" aria-labelledby="vm-h-modes">
      <div className="vm-glow" style={{ width: 360, height: 300, right: -80, top: -80, background: HUE[id], opacity: 0.22 }} aria-hidden="true" />
      <p className="vm-eyebrow">{MODES_COPY.eyebrow}</p>
      <h2 id="vm-h-modes" className="vm-h2">
        {MODES_COPY.title}
      </h2>
      <p className="vm-lead">{MODES_COPY.lead}</p>
      <div className="vm-mtabs" role="group" aria-label="Modes">
        {FLEET_MODES.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={(e) => {
              setId(x.id);
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
            }} style={{ ["--h" as string]: HUE[x.id] }}>
            <i aria-hidden="true" />
            {x.name}
          </button>
        ))}
      </div>
      <div className="vm-mpanel" aria-live="polite">
        <div className="vm-mduo">
          <figure>
            <span className="art">
              <ControllerArt screen={m.ctl.screen} leds={m.ctl.leds} label={`The desk controller in ${m.name} mode: its real screen and LEDs`} />
            </span>
            <figcaption>
              <DeviceChip id="controller" label="desk controller" />
              <span className="keys">
                {m.ck.map(([k, t]) => (
                  <span key={k}>
                    <KeyCap k={k} />
                    {t}
                  </span>
                ))}
              </span>
            </figcaption>
          </figure>
          <figure>
            <span className="art mini">
              <MiniArt screen={m.mini.screen} hue={HUE[id]} label={`vizMac mini in ${m.name} mode: its real screen`} />
            </span>
            <figcaption>
              <DeviceChip id="mini" label="mini" />
              <span className="keys">
                {m.mk.map(([k, t]) => (
                  <span key={k}>
                    <KeyCap k={k} />
                    {t}
                  </span>
                ))}
              </span>
            </figcaption>
          </figure>
        </div>
        <div className="vm-minfo" style={{ ["--h" as string]: HUE[id] }}>
          <h3>
            <i aria-hidden="true" />
            {m.name}
          </h3>
          <p>{m.body}</p>
          <dl className="vm-mrows">
            {m.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="vm-mnote">{MODES_COPY.note}</p>
          <VbLink href={`/vizmac/controller${m.more ? `#${m.more}` : "#modes"}`} className="vm-link-dk">
            {m.more ? `${m.name} on the remotes page` : "Every mode on the remotes page"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </VbLink>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ one spread per device

export function DeviceSpread({
  id,
  chip,
  eyebrow,
  title,
  lead,
  specs,
  media,
  twoMedia = false,
  flip = false,
  children,
}: {
  id: DeviceId;
  chip: string;
  eyebrow: string;
  title: string;
  lead: string;
  specs: Spec[];
  media: ReactNode;
  twoMedia?: boolean;
  flip?: boolean;
  children?: ReactNode;
}) {
  const h = `vm-h-${DEVICE_ANCHOR[id]}`;
  return (
    <section id={DEVICE_ANCHOR[id]} className="vm-sec" aria-labelledby={h}>
      <div className={cn("vm-spread", flip && "flip")}>
        <div className={cn("vm-media", twoMedia && "two")}>{media}</div>
        <div>
          <p className="vm-hd">
            <DeviceChip id={id} label={chip} />
            <span className="vm-eyebrow">{eyebrow}</span>
          </p>
          <h2 id={h}>{title}</h2>
          <p className="vm-lead">{lead}</p>
          <Specs rows={specs} />
          {children}
        </div>
      </div>
    </section>
  );
}
