// Pieces of the remotes page (/vizmac/controller) and the guide: the desk
// controller and vizMac mini side by side. Same family as the overview: its
// drawings (FleetArt), key caps, device chips and real device screens.
// Audit and copy: docs/comps/vizmac-fleet/guide-controller-audit.md.

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Rich } from "@/components/vizbot/bits";
import { cn } from "@/lib/utils";
import {
  CHEAT,
  HUE,
  MAC_FROW,
  MEDIA,
  MODE_KEYS,
  REMOTE_SPECS,
  type ModeId,
  type Screen,
} from "@/content/vizmac";
import { DeviceChip, KeyCap, Photo, Specs } from "./Fleet";
import { ControllerArt, FleetGlyph, MiniArt, type CtlPart } from "./FleetArt";
import { SkullGlyph } from "./icons";

const CAP = /\{([^}]+)\}/g;

/** Text with {key} caps: {turn} {push} {KO} {OK} {▲} … The rest is Rich markup. */
export function Caps({ text }: { text: string }) {
  const parts = text.split(CAP);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <KeyCap key={i} k={p} />
        ) : p ? (
          <Fragment key={i}>
            <Rich text={p} />
          </Fragment>
        ) : null,
      )}
    </>
  );
}

/** "On the mini": the one line a section needs for the mini. */
export function MiniNote({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn("vm-mininote", className)}>
      <span className="lb">
        <FleetGlyph id="mini" />
        on the mini
      </span>
      <p>
        <Rich text={text} />
      </p>
    </div>
  );
}

/** The dark stage beside a mode: both remotes showing that page, real screens. */
export function DuoAside({
  mode,
  ctl,
  mini,
  caption,
  className,
}: {
  mode: ModeId;
  /** `hl`: parts to ring, e.g. the mode keys */
  ctl: { screen: string; leds: string; alt: string; hl?: CtlPart[] };
  mini: { screen: string; alt: string };
  caption: string;
  className?: string;
}) {
  return (
    <figure className={cn("vm-duo vm-stage vm-dark", className)} style={{ ["--h" as string]: HUE[mode] } as CSSProperties}>
      <div className="vm-glow" aria-hidden="true" />
      <div className="pair">
        <span className="art">
          <ControllerArt screen={ctl.screen} leds={ctl.leds} hl={ctl.hl} label={ctl.alt} />
        </span>
        <span className="art mini">
          <MiniArt screen={mini.screen} hue={HUE[mode]} label={mini.alt} />
        </span>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** A sideways strip of screens: desk 3:4, mini square, all one height. */
/** A strip of real screens. Only when it overflows (phones) does it become a labelled,
 *  keyboard-scrollable region; otherwise it adds no tab stop. */
export function Shots({ items, label, children, className }: { items: Screen[]; label: string; children?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={cn("vm-shots", className)}
      {...(scrolls ? { tabIndex: 0, role: "region", "aria-label": `${label} screens, scroll sideways` } : {})}
    >
      {items.map((s) => (
        <figure key={s.src} className={cn(s.dev === "mini" ? "mini" : "desk", s.old && "old")}>
          <img src={s.src} alt={s.alt} width={480} height={s.dev === "mini" ? 480 : 640} loading="lazy" decoding="async" />
          <figcaption>
            <FleetGlyph id={s.dev === "mini" ? "mini" : "ctl"} />
            <span>
              {s.caption}
              {s.old ? <em>earlier look</em> : null}
            </span>
          </figcaption>
        </figure>
      ))}
      {children}
    </div>
  );
}

/** The two kinds of remote: a drawing, a real photo and the short specs. */
export function RemoteCards() {
  return (
    <div className="vm-rcards">
      <article className="vm-rcard">
        <div className="plate">
          <span className="art">
            <ControllerArt screen="/images/vizmac/fleet/ctl-home.png" leds="/images/vizmac/fleet/leds/keys.png" label="" />
          </span>
          <Photo m={MEDIA.controllerSine} className="ph" />
        </div>
        <div className="body">
          <DeviceChip id="controller" label="desk controller" />
          <Specs rows={REMOTE_SPECS.controller} />
        </div>
      </article>
      <article className="vm-rcard">
        <div className="plate">
          <span className="art mini">
            <MiniArt screen="/images/vizmac/fleet/mini-keys-live.png" hue={HUE.keys} label="" />
          </span>
          <Photo m={MEDIA.miniXorcery} className="ph" />
        </div>
        <div className="body">
          <DeviceChip id="mini" label="vizMac mini" />
          <Specs rows={REMOTE_SPECS.mini} />
        </div>
      </article>
    </div>
  );
}

/** Desk and mini side by side, one row per thing. Cells take {key} caps. */
export function Compare({ rows, className }: { rows: { k: string; desk: string; mini: string }[]; className?: string }) {
  return (
    <div className={cn("vm-cmp", className)} role="table" aria-label="Desk controller and vizMac mini, side by side">
      <div className="hd" role="row">
        <span className="k" role="columnheader">
          <span className="sr-only">What</span>
        </span>
        <span role="columnheader">
          <DeviceChip id="controller" label="desk controller" />
        </span>
        <span role="columnheader">
          <DeviceChip id="mini" label="vizMac mini" />
        </span>
      </div>
      {rows.map((r) => (
        <div key={r.k} className="row" role="row">
          <b className="k" role="rowheader">
            {r.k}
          </b>
          <span role="cell">
            <Caps text={r.desk} />
          </span>
          <span role="cell">
            <Caps text={r.mini} />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Under the TOC: what each button does, desk and mini side by side. */
export function CheatCards() {
  return (
    <div className="vm-cheat" role="table" aria-label="The buttons on each remote">
      <div className="hd" role="row">
        <span role="columnheader">The buttons</span>
        <span role="columnheader" title="desk controller">
          <FleetGlyph id="ctl" />
          <span className="sr-only">desk controller</span>
        </span>
        <span role="columnheader" title="vizMac mini">
          <FleetGlyph id="mini" />
          <span className="sr-only">vizMac mini</span>
        </span>
      </div>
      {CHEAT.map((r) => (
        <div key={r.v} className="row" role="row">
          <span role="rowheader">
            {r.v}
            {r.hold ? <small>hold</small> : null}
          </span>
          {[r.desk, r.mini].map((caps, i) => (
            <span key={i} role="cell" className="caps">
              {caps.map((c) => (
                <KeyCap key={c} k={c} />
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The second controller's four mode keys, top to bottom, with the Mac chord. */
export function ModeKeys() {
  return (
    <div className="vm-mkeys" role="list" aria-label="The mode keys, top to bottom">
      {MODE_KEYS.map((m) => (
        <div key={m.n} className="key" role="listitem" style={{ gridRow: m.n }}>
          <span className="cap" aria-hidden="true">
            {m.cap === "skull" ? <SkullGlyph className="h-[18px] w-[18px]" strokeWidth={2.2} /> : m.cap}
          </span>
          <span className="name">
            <i style={{ background: HUE[m.mode] }} aria-hidden="true" />
            {m.name}
          </span>
        </div>
      ))}
      <div className="chord" role="listitem">
        <span className="br" aria-hidden="true" />
        <span className="name">
          <i style={{ background: HUE.mac }} aria-hidden="true" />
          <span>
            both: <b>Mac</b>
          </span>
        </span>
      </div>
    </div>
  );
}

/** Mac mode's F-row: six keys, as on the Mac. */
export function FRow() {
  return (
    <ul className="vm-frow" aria-label="The F-row keys">
      {MAC_FROW.map((f) => (
        <li key={f.k}>
          <b>{f.k}</b>
          <span>{f.v}</span>
        </li>
      ))}
    </ul>
  );
}
