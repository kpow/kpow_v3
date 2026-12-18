import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowDown, ArrowRight, Globe, Map as MapIcon, MapPin, Plug, Power, RefreshCw, RotateCcw, Smartphone } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyRadarShell, rememberDevice, rememberedDevice } from "@/components/tinyradar/TinyRadarShell";
import { DeviceMark, RoundArt, RoundScope, SKY, TouchArt, TouchScreen, altColor, byCs, dir } from "@/components/tinyradar/RadarArt";
import { HeightKey, Rich, Say } from "@/components/tinyradar/Doc";
import { Media, showSlot } from "@/components/tinyradar/kit/bits";
import { buildFor, useManifest } from "@/components/tinyradar/manifest";
import {
  BUILDLOG_URL,
  CASES,
  DEEPER,
  DEVICES,
  FEATURES,
  HOW,
  OVERVIEW,
  PICK,
  ROUND_BLOCK,
  SHIPS_BLOCK,
  SKY_FLIGHTS,
  SLEEP_BLOCK,
  TOUCH_BLOCK,
  type DeviceId,
} from "@/content/tinyradar";

// /tinyradar, direction A "Same sky" (docs/comps/tinyradar-section/a-overview.html,
// spec.md §3, copy.md §3). Both radars stand on one desk under one made-up sky
// (RadarArt SKY + TOWN): pick a flight and the touch radar puts it on its
// ticket while the round one tags it on its scope. Then: which one is yours,
// each radar, ships, sleep, how it knows, features, the cases, and the latest
// version from the live manifest.

const SAID: Record<string, string> = { SWA2614: "Southwest 2614", DAL455: "Delta 455", N512PA: "A Cessna 172" };

/* ------------------------------------------------------------------ 1. hero: one sky, two radars */

function SkyToy() {
  const [cs, setCs] = useState(SKY_FLIGHTS[0].cs);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = byCs(cs);
  const name = SAID[cs];
  const pick = (i: number, focus = false) => {
    const n = (i + SKY_FLIGHTS.length) % SKY_FLIGHTS.length;
    setCs(SKY_FLIGHTS[n].cs);
    if (focus) refs.current[n]?.focus();
  };
  return (
    <div className="sky">
      <div className="desk">
        <figure className="dev round">
          <RoundArt case="black" trim="lime" cap="green" scope={{ look: "dusk", sel: cs }} label={`tinyradar round. ${name} is circled on its scope, ${p.mi} miles ${dir(p.brg)}.`} />
        </figure>
        <figure className="dev touch">
          <TouchArt case="white" trim="grey" win={{ theme: "light", sel: cs }} label={`tinyradar touch. ${name} is on its ticket.`} />
        </figure>
      </div>
      <div className="sky-toy">
        <p className="sky-h" id="sky-h">
          {OVERVIEW.skyHead} <span className="sky-sub">{OVERVIEW.skySub}</span>
        </p>
        <div className="flights" role="radiogroup" aria-labelledby="sky-h">
          {SKY_FLIGHTS.map((f, i) => {
            const on = f.cs === cs;
            const fp = byCs(f.cs);
            return (
              <button
                key={f.cs}
                ref={(el) => (refs.current[i] = el)}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => pick(i)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                  if (!d) return;
                  e.preventDefault();
                  pick(i + d, true);
                }}
              >
                <i style={{ "--c": altColor(fp.alt) } as React.CSSProperties} />
                <span>{f.name}</span>
                <b className="tnum">{fp.alt.toLocaleString("en-US")} ft</b>
              </button>
            );
          })}
        </div>
        <p className="sky-said" aria-live="polite">
          <b>{name}</b>, <span className="tnum">{p.alt.toLocaleString("en-US")} ft</span>,{" "}
          <span className="tnum">
            {p.mi.toFixed(1)} mi {dir(p.brg)}
          </span>
          . The round radar circles it on the scope. The touch radar puts it on the ticket
          {p.from ? `: ${p.from} → ${p.to}` : ""}.
        </p>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="stage hero" id="top" aria-labelledby="tr-h1">
      <div className="hero-grid">
        <div className="hero-txt">
          <h1 id="tr-h1">{OVERVIEW.title}</h1>
          <p className="lead dk">{OVERVIEW.lead}</p>
          <div className="cta">
            <a className="btn btn-acc" href="#which">
              {OVERVIEW.pickCta} <ArrowDown aria-hidden="true" />
            </a>
            <Link className="btn btn-ghost-dk" href="/tinyradar/update">
              Updates
            </Link>
          </div>
          <Link className="link-dk" href={BUILDLOG_URL}>
            How it got built →
          </Link>
        </div>
        <SkyToy />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 2. which one is yours? */

function Picker() {
  const [mine, setMine] = useState<DeviceId | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("pick");
    setMine(q === "round" || q === "touch" ? q : rememberedDevice());
  }, []);
  const cards: { id: DeviceId; art: React.ReactNode }[] = [
    { id: "round", art: <RoundArt label="" scope={{ look: "dusk", tags: false }} /> },
    { id: "touch", art: <TouchArt label="" win={{ theme: "light", sel: "SWA2614" }} /> },
  ];
  return (
    <section className="sec" id="which" aria-labelledby="which-h">
      <div className="sec-hd center">
        <h2 className="h-sec" id="which-h">
          {PICK.title}
        </h2>
      </div>
      {mine ? (
        <p className="greet">
          Welcome back. Last time you looked at <b>{DEVICES[mine].name}</b>.
        </p>
      ) : null}
      <div className="pick">
        {cards.map(({ id, art }) => {
          const c = PICK.cards[id];
          return (
            <Link key={id} href={DEVICES[id].base} className={`pcard${mine === id ? " mine" : ""}`} aria-labelledby={`p-${id}-n p-${id}-l`} onClick={() => rememberDevice(id)}>
              <div className="pdraw">{art}</div>
              <div className="pbody">
                <p className="pkind">
                  <DeviceMark id={id} />
                  tinyradar
                </p>
                <h3 className="pname" id={`p-${id}-n`}>
                  {id}
                </h3>
                <p className="pline" id={`p-${id}-l`}>
                  {c.line}
                </p>
                <ul className="chips">
                  {c.chips.map((ch) => (
                    <li key={ch}>{ch}</li>
                  ))}
                </ul>
                <span className="btn btn-dark pgo">
                  Set it up <ArrowRight aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      <ul className="both">
        <li>
          <Plug aria-hidden="true" />
          <span>
            <Rich text={PICK.both[0]} />
          </span>
        </li>
        <li>
          <Globe aria-hidden="true" />
          <span>
            <Rich text={PICK.both[1]} />
          </span>
        </li>
      </ul>
      <HeightKey />
    </section>
  );
}

function JumpBar() {
  return (
    <nav className="jump" aria-label="On this page">
      <a href="#round">
        <DeviceMark id="round" />
        Round
      </a>
      <a href="#touch">
        <DeviceMark id="touch" />
        Touch
      </a>
      <a href="#ships">Ships</a>
      <a href="#sleep">Sleep</a>
      <a href="#how">How it knows</a>
      <a href="#gift">Features</a>
      <a href="#cases">Cases</a>
    </nav>
  );
}

/* ------------------------------------------------------------------ 3. round, 4. touch, 5. ships */

function Round() {
  return (
    <section className="sec spread" id="round" aria-labelledby="round-h">
      <div className="media">
        <div className="scope-big">
          <RoundScope look="dusk" label="The round screen: rings, north at the top, the house in the middle and planes with their call signs" />
        </div>
        <p className="cap">{ROUND_BLOCK.caption}</p>
      </div>
      <div className="txt">
        <p className="eyebrow">
          <DeviceMark id="round" /> {ROUND_BLOCK.eyebrow}
        </p>
        <h2 className="h-sec" id="round-h">
          {ROUND_BLOCK.title}
        </h2>
        <p className="lead">{ROUND_BLOCK.lead}</p>
        <div className="onebtn">
          <div className="onebtn-draw">
            <RoundArt label="" hl={["button"]} scope={{ look: "green", tags: false }} />
          </div>
          <div>
            <h3>{ROUND_BLOCK.buttonTitle}</h3>
            <dl className="press">
              {ROUND_BLOCK.buttonRows.map((r) => (
                <div key={r.k}>
                  <dt>{r.k}</dt>
                  <dd>{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <Link className="more" href={DEVICES.round.base}>
          {ROUND_BLOCK.more} <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function Touch() {
  return (
    <section className="sec spread flip" id="touch" aria-labelledby="touch-h">
      <div className="media">
        <div className="scr-frame big">
          <TouchScreen
            theme="light"
            sel="SWA2614"
            hl={["ticket"]}
            label="The touch screen: a map of a town with planes, the house in the middle, and a ticket along the bottom for Southwest 2614, Chicago to Denver, 34,000 feet"
          />
        </div>
        <div className="themes" role="group" aria-label="Three themes">
          {(["light", "dusk", "night"] as const).map((t) => (
            <figure key={t}>
              <div className="scr-frame">
                <TouchScreen theme={t} sel="SWA2614" label="" />
              </div>
              <figcaption>
                <Say>{t[0].toUpperCase() + t.slice(1)}</Say>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="txt">
        <p className="eyebrow">
          <DeviceMark id="touch" /> {TOUCH_BLOCK.eyebrow}
        </p>
        <h2 className="h-sec" id="touch-h">
          {TOUCH_BLOCK.title}
        </h2>
        <p className="lead">{TOUCH_BLOCK.lead}</p>
        <ul className="bl">
          {TOUCH_BLOCK.bullets.map((b) => (
            <li key={b}>
              <Rich text={b} />
            </li>
          ))}
        </ul>
        <Link className="more" href={DEVICES.touch.base}>
          {TOUCH_BLOCK.more} <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function Ships() {
  const photo = showSlot("shipsChart");
  return (
    <section className={`sec${photo ? " spread" : ""}`} id="ships" aria-labelledby="ships-h">
      {photo ? (
        <div className="media">
          <Media id="shipsChart" />
        </div>
      ) : null}
      <div className="txt">
        <p className="eyebrow">
          <DeviceMark id="touch" /> {SHIPS_BLOCK.eyebrow}
        </p>
        <h2 className="h-sec" id="ships-h">
          {SHIPS_BLOCK.title}
        </h2>
        <p className="lead">
          <Rich text={SHIPS_BLOCK.lead} />
        </p>
        <ul className="bl">
          {SHIPS_BLOCK.bullets.map((b) => (
            <li key={b}>
              <Rich text={b} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 6. sleep */

function Sleep() {
  return (
    <section className="sec" id="sleep" aria-labelledby="sleep-h">
      <div className="night">
        <div className="sec-hd">
          <p className="eyebrow dk">{SLEEP_BLOCK.eyebrow}</p>
          <h2 className="h-sec" id="sleep-h">
            {SLEEP_BLOCK.title}
          </h2>
        </div>
        <div className="sleep2">
          <div className="sl">
            <div className="sl-draw">
              <RoundArt label="" case="black" trim="lime" cap="green" leds="off" scope={{ state: "asleep" }} />
            </div>
            <div>
              <h3>
                <DeviceMark id="round" /> Round
              </h3>
              <p>
                <Rich text={SLEEP_BLOCK.round} />
              </p>
            </div>
          </div>
          <div className="sl">
            <div className="sl-draw">
              <TouchArt label="" case="black" trim="lime" win={{ theme: "night", sel: "SWA2614" }} />
            </div>
            <div>
              <h3>
                <DeviceMark id="touch" /> Touch
              </h3>
              <p>
                <Rich text={SLEEP_BLOCK.touch} />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 7. how it knows, 8. features, 9. cases */

function How() {
  return (
    <section className="sec" id="how" aria-labelledby="how-h">
      <div className="stage" style={{ padding: "clamp(26px, 5vw, 40px) clamp(16px, 4vw, 40px)" }}>
        <h2 className="h-sec" id="how-h">
          {HOW.title}
        </h2>
        <p className="lead dk">{HOW.lead}</p>
        <ol className="flow">
          {HOW.flow.map((f) => (
            <li key={f.k}>
              <b>{f.k}</b>
              <span>{f.v}</span>
            </li>
          ))}
        </ol>
        <div className="flow-side">
          <p>
            <Rich text={HOW.phone} />
          </p>
          <p>
            <Rich text={HOW.touchOnly} />
          </p>
        </div>
        <ul className="facts">
          {HOW.facts.map((f) => (
            <li key={f}>
              <Rich text={f} />
            </li>
          ))}
        </ul>
        <p className="credit">{HOW.credit}</p>
      </div>
    </section>
  );
}

const FEAT_ICON = { map: MapIcon, phone: Smartphone, pin: MapPin, update: RefreshCw, power: Power, restart: RotateCcw };

function Features() {
  return (
    <section className="sec" id="gift" aria-labelledby="gift-h">
      <h2 className="h-sec" id="gift-h">
        Features
      </h2>
      <div className="feats">
        {FEATURES.map((f) => {
          const I = FEAT_ICON[f.icon];
          return (
            <div key={f.title} className="feat">
              <I aria-hidden="true" />
              <h3>{f.title}</h3>
              <p>{f.body}</p>
              <ul className="chips">
                {f.chips.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Cases() {
  return (
    <section className="sec" id="cases" aria-labelledby="cases-h">
      <h2 className="h-sec" id="cases-h">
        {CASES.title}
      </h2>
      <p className="lead">{CASES.lead}</p>
      <div className="cases">
        {(["round", "touch"] as const).map((id) => {
          const img = CASES.media[id];
          return (
            <div key={id} className="case">
              <img src={img.src} width={img.w} height={img.h} alt={img.alt} loading="lazy" decoding="async" />
              <h3>
                <DeviceMark id={id} /> {id === "round" ? "Round" : "Touch"}
              </h3>
              <dl>
                {CASES.rows.map((r) => (
                  <div key={r.k}>
                    <dt>{r.k}</dt>
                    <dd>{r[id]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ go deeper + latest */

function Latest() {
  const { data: m } = useManifest();
  const ids = (["round", "touch"] as const).filter((id) => buildFor(m, id));
  if (!m?.version || !ids.length)
    return (
      <Link className="latest quiet" href="/tinyradar/update">
        <span className="lt-k">updates</span>
        <span className="lt-go">Each radar's newest version →</span>
      </Link>
    );
  return (
    <Link className="latest" href={ids.length === 1 ? DEVICES[ids[0]].update : "/tinyradar/update"}>
      <span className="lt-k">latest</span>
      <span className="lt-v tnum">v{m.version}</span>
      {m.notes ? <span className="lt-n">{m.notes}</span> : <span className="lt-n">for {ids.map((id) => DEVICES[id].name).join(" and ")}</span>}
      <span className="lt-go">What's new →</span>
    </Link>
  );
}

const DeepIcon = {
  update: (
    <svg viewBox="0 0 24 20" aria-hidden="true">
      <path d="M12 3v10M7 8.5 12 13.5 17 8.5M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  log: (
    <svg viewBox="0 0 24 20" aria-hidden="true">
      <path d="M5 2h11l3 3v13H5z M8 8h8M8 11.5h8M8 15h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  ),
};

function Deeper() {
  return (
    <section className="sec" aria-labelledby="deep-h">
      <h2 className="kicker" id="deep-h">
        Guides and updates
      </h2>
      <div className="deep">
        {DEEPER.map((d) => (
          <Link key={d.href} href={d.href}>
            {d.mark ? <DeviceMark id={d.mark} /> : d.icon ? DeepIcon[d.icon] : null}
            <span>
              <b>{d.t}</b>
              <span>{d.d}</span>
            </span>
          </Link>
        ))}
      </div>
      <Latest />
    </section>
  );
}

export default function TinyRadar() {
  useHashScroll();
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <Hero />
        <Picker />
        <JumpBar />
        <Round />
        <Touch />
        <Ships />
        <Sleep />
        <How />
        <Features />
        <Cases />
        <Deeper />
      </TinyRadarShell>
    </>
  );
}
