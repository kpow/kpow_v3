import { Moon } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyRadarShell } from "@/components/tinyradar/TinyRadarShell";
import { Callout, DSec, DocBody, DocHero, HeightKey, NextCards, Ol, Rich, Sub, pagesOf } from "@/components/tinyradar/Doc";
import { RoundArt } from "@/components/tinyradar/RadarArt";
import { Crumb, Media, Shot, showSlot } from "@/components/tinyradar/kit/bits";
import { Scope } from "@/components/tinyradar/kit/RingDevice";
import { RoundScreen } from "@/components/tinyradar/kit/RoundScreen";
import { AlertCards, LineItUp, RingPlayground } from "@/components/tinyradar/kit/RingPlayground";
import { lookOf } from "@/components/tinyradar/kit/looks";
import { useMedia } from "@/components/tinyradar/kit/motion";
import { MAP_CREDIT } from "@/content/tinyradar";
import {
  BUTTON_LEAD,
  BUTTON_NOTE,
  BUTTON_ROWS,
  CAPTURES,
  LINEUP_STEPS,
  LOOKS,
  LOOKS_LEAD,
  LOOKS_NOTE,
  RANGE_FRAMES,
  READING_MARKS,
  RING_COLOURS_NOTE,
  RING_LEAD,
  SETTINGS_MARKS,
  SETTINGS_MORE,
  SETTINGS_SLEEP,
  SLEEP,
  TAB_ROWS,
  USE,
  USE_TOC,
} from "@/content/tinyradar-round";

// /tinyradar/round/use: make it yours (was /tinyradar/use). Reading the
// screen, the range button, looks, the light ring (the radar's own effect code,
// kit/ring.ts), sleep and its web page. Words from copy.md §4.2.

const rd = true;

function Reading() {
  const narrow = useMedia("(max-width: 767px)");
  const size = narrow ? 280 : 340;
  return (
    <DSec id="reading" num={1} title="Reading the screen" lead="North is up and your home is in the middle. Everything else is a plane.">
      <div className="two wide">
        <figure className="m-0">
          <div className="scope-card">
            <div className="marked" style={{ width: size, height: size }}>
              <Scope
                size={size}
                look={lookOf("Day")}
                sky={{ labels: true, ringLabel: "9 mi", rim: true, runway: true }}
                label="The round screen in the Day look: planes with call signs, type and height, coloured by height, rings, a runway and dots on the rim"
              />
              {READING_MARKS.map((m) => (
                <span key={m.n} className="pin" style={{ left: `${m.x}%`, top: `${m.y}%` }} aria-hidden="true">
                  {m.n}
                </span>
              ))}
            </div>
          </div>
          <figcaption className="cap">The Day look. Yours shows your town.</figcaption>
        </figure>
        <div>
          <ol className="marks">
            {READING_MARKS.map((m) => (
              <li key={m.n}>
                <span className="num">{m.n}</span>
                <span>
                  <b>{m.k}.</b> {m.v}
                </span>
              </li>
            ))}
          </ol>
          <HeightKey />
        </div>
      </div>
    </DSec>
  );
}

function Button() {
  const [press, hold, asleep] = BUTTON_ROWS;
  return (
    <DSec id="button" num={2} title="The range button" lead={BUTTON_LEAD}>
      <div className="two wide">
        <figure className="shot">
          <img src={CAPTURES.deck.src} width={CAPTURES.deck.w} height={CAPTURES.deck.h} alt={CAPTURES.deck.alt} loading="lazy" />
          <figcaption>The deck: the range button, then the keyboard.</figcaption>
        </figure>
        <div>
          <p className="body">
            <b>{press.k}:</b> {press.v}
          </p>
          <div className="frames">
            {RANGE_FRAMES.map((f) => (
              <figure key={f.label}>
                <Scope size={88} sky={{ zoom: f.zoom }} label={`The screen at the ${f.label} range: ${f.ring} on the third ring`} />
                <figcaption>
                  {f.label}, <span className="tnum">{f.ring}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="onebtn" style={{ gridTemplateColumns: "72px minmax(0, 1fr)" }}>
            <RoundScreen kind="online" size={72} />
            <p className="body" style={{ margin: 0 }}>
              <b>{hold.k}:</b> {hold.v}
            </p>
          </div>
          <p className="body">
            <b>{asleep.k}:</b> {asleep.v}
          </p>
          <Callout>
            <Rich text={BUTTON_NOTE} />
          </Callout>
        </div>
      </div>
    </DSec>
  );
}

function Looks() {
  return (
    <DSec id="looks" num={3} title="Looks" lead={LOOKS_LEAD}>
      <ul className="looks">
        {LOOKS.map((l) => (
          <li key={l.name}>
            <Scope size={92} look={lookOf(l.name)} sky={{}} label={`The ${l.name} look`} />
            <b>{l.name}</b>
            <span>{l.note}</span>
          </li>
        ))}
      </ul>
      <p className="cap">Day and Dusk draw your own map on yours.</p>
      <div className="two">
        <div>
          <Sub>Change it</Sub>
          <p className="body">
            <Crumb path={["Settings", "Radar screen", "Look"]} />. Tap one: the round screen changes in a second or two.
          </p>
          <Callout>
            <Rich text={LOOKS_NOTE} rd={rd} />
          </Callout>
          <p className="cap">{MAP_CREDIT}</p>
        </div>
        <Shot img={CAPTURES.looks} caption="Settings › Radar screen › Look" className="mx-auto w-full max-w-[280px]" />
      </div>
    </DSec>
  );
}

function Ring() {
  const clips = (["ringBeam", "ringRadarFx", "ringAmbient"] as const).filter(showSlot);
  return (
    <DSec id="ring" num={4} title="Light ring" lead={RING_LEAD}>
      <div className="mt">
        <RingPlayground />
      </div>
      {clips.length ? (
        <div className="mt grid gap-3 sm:grid-cols-3">
          {clips.map((id) => (
            <Media key={id} id={id} ratio={null} className="aspect-[16/10]" />
          ))}
        </div>
      ) : null}

      <Sub>On your phone</Sub>
      <p className="body">
        <Crumb path={["Settings", "Light ring"]} />. Changes show on the ring in a second. {RING_COLOURS_NOTE}
      </p>
      <div className="tr-shots mt">
        <Shot img={CAPTURES.ringTop} caption="1. On or off, and brightness" />
        <Shot img={CAPTURES.ringEffect} caption="2. Effect and speed" />
        <Shot img={CAPTURES.ringColours} caption="3. Colours" />
      </div>

      <Sub>Alerts</Sub>
      <div className="mt">
        <AlertCards />
      </div>

      <Sub id="line-it-up">Line it up</Sub>
      <p className="body">The ring can sit in the case turned any way. If Beam's light doesn't ride with the sweep on the screen:</p>
      <Ol items={LINEUP_STEPS} rd={rd} />
      <div className="mt">
        <LineItUp />
      </div>
    </DSec>
  );
}

function Sleep() {
  return (
    <DSec id="sleep" num={5} title="Sleep" lead={SLEEP.lead}>
      <div className="two">
        <div>
          <p className="body">
            <Crumb path={["Settings", "Sleep"]} />
          </p>
          <Ol items={SLEEP.steps} rd={rd} />
        </div>
        <div className="night" style={{ padding: 18 }}>
          <RoundArt label="The round radar asleep: screen and ring dark" case="black" trim="lime" cap="green" leds="off" scope={{ state: "asleep" }} />
        </div>
      </div>
      <Callout icon={<Moon aria-hidden="true" />}>
        <Rich text={SLEEP.note} />
      </Callout>
    </DSec>
  );
}

function WebPage() {
  return (
    <DSec id="page" num={6} title="Its web page" lead="`tinyradar.local` is the radar's own page. It runs on the radar, so it opens on the same Wi-Fi only.">
      <div className="two flip">
        <div>
          <Sub>Four tabs</Sub>
          <img src={CAPTURES.tabs.src} width={CAPTURES.tabs.w} height={CAPTURES.tabs.h} alt={CAPTURES.tabs.alt} loading="lazy" className="mt block h-auto w-full max-w-[420px] rounded-xl border-[1.5px] border-[#0a0a0a] bg-[#030605]" />
          <dl className="rows">
            {TAB_ROWS.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
          <Sub>Settings</Sub>
          <ol className="marks mt">
            {SETTINGS_MARKS.map((m) => (
              <li key={m.n}>
                <span className="num">{m.n}</span>
                <span>
                  <b>{m.k}</b>
                  {m.dot ? <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-[#B69CFF] align-middle" title="Changes your radar" /> : null} {m.v}
                </span>
              </li>
            ))}
          </ol>
          <p className="body">
            <Rich text={SETTINGS_SLEEP} />
          </p>
          <p className="body">
            <Rich text={SETTINGS_MORE} />
          </p>
          <Callout>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[#B69CFF] align-middle" aria-hidden="true" /> A purple dot means the setting changes your radar
            itself. The rest change only the browser you're using.
          </Callout>
        </div>
        <div className="mx-auto w-full max-w-[300px]">
          <Shot img={CAPTURES.settings} caption="Settings, on a phone">
            {SETTINGS_MARKS.map((m) => (
              <span key={m.n} className="pin" style={{ left: "3.5%", top: `${m.y}%` }} aria-hidden="true">
                {m.n}
              </span>
            ))}
          </Shot>
          <div className="mt">
            <Media id="roundSettings" />
          </div>
        </div>
      </div>
    </DSec>
  );
}

export default function TinyRadarRoundUse() {
  useHashScroll();
  const p = pagesOf("round");
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <DocHero
          title={USE.title}
          lead={USE.lead}
          other={{ id: "touch", text: "Got the one with a touch screen?", href: "/tinyradar/touch/use", link: "Its page →" }}
          art={<RoundArt label="tinyradar round with planes on its screen and the ring following the sweep" case="black" trim="lime" cap="green" scope={{ look: "dusk" }} />}
        />
        <DocBody toc={USE_TOC} label="make it yours">
          <Reading />
          <Button />
          <Looks />
          <Ring />
          <Sleep />
          <WebPage />
          <NextCards cards={[p.help, p.update, p.setup]} />
        </DocBody>
      </TinyRadarShell>
    </>
  );
}
