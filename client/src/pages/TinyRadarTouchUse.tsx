import { Moon, TriangleAlert } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyRadarShell } from "@/components/tinyradar/TinyRadarShell";
import { Bl, Callout, DSec, DocBody, DocHero, HeightKey, NextCards, Ol, Rich, ScreenKey, Say, Sub, pagesOf } from "@/components/tinyradar/Doc";
import { WinFrame } from "@/components/tinyradar/Setup";
import { TouchArt, TouchScreen, winPoint } from "@/components/tinyradar/RadarArt";
import { Media, showSlot } from "@/components/tinyradar/kit/bits";
import {
  CARD,
  GREY_NOTE,
  MAP_LEAD,
  MAP_MARKS,
  PAGE,
  SETTINGS,
  SHIPS,
  SLEEP,
  SLEEP_PAGE_NOTE,
  THEMES,
  THEMES_PAGE_NOTE,
  TICKET,
  TICKET_KEY,
  USE,
  USE_TOC,
} from "@/content/tinyradar-touch";

// /tinyradar/touch/use: make it yours. The map, the ticket, the flight card,
// Settings on the screen, themes, screen sleep, ships and its web page. Words
// from copy.md §5.2; the screens are RadarArt's drawing of window_screen.cpp.

const SEL = "SWA2614";

/** Where each numbered mark sits on the drawn map, in % of the 480 × 320 screen. */
function markAt(at: (typeof MAP_MARKS)[number]["at"]): [number, number] {
  const pct = ([x, y]: [number, number]): [number, number] => [(x / 480) * 100, (y / 320) * 100];
  switch (at) {
    case "pill":
      return [3, 13];
    case "plane":
      return pct(winPoint("N512PA")).map((v, i) => v + (i ? -6 : 4)) as [number, number];
    case "sel":
      return pct(winPoint(SEL)).map((v, i) => v + (i ? 7 : -5)) as [number, number];
    case "ring":
      return [41, 69];
    case "zoom":
      return [86, 57];
    case "gear":
      return [86, 10];
  }
}

function MapSec() {
  return (
    <DSec id="map" num={1} title="The map" lead={MAP_LEAD}>
      <div className="two wide">
        <div>
          <div className="scr-frame big marked">
            <TouchScreen theme="light" sel={SEL} label="The touch screen: a map with planes, the house in the middle, the plane count at the top left, the gear at the top right, plus and minus on the right, and a ticket along the bottom" />
            {MAP_MARKS.map((m) => {
              const [x, y] = markAt(m.at);
              return (
                <span key={m.n} className="pin" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">
                  {m.n}
                </span>
              );
            })}
          </div>
          <p className="cap">The Light theme. Yours shows your town.</p>
        </div>
        <ol className="marks">
          {MAP_MARKS.map((m) => (
            <li key={m.n}>
              <span className="num">{m.n}</span>
              <span>
                <b>{m.k}.</b> <Rich text={m.v} />
              </span>
            </li>
          ))}
        </ol>
      </div>
      <HeightKey />
      <Callout>
        <Rich text={GREY_NOTE} />
      </Callout>
    </DSec>
  );
}

function TicketSec() {
  return (
    <DSec id="ticket" num={2} title="The ticket" lead={TICKET.lead}>
      <div className="two">
        <Bl items={TICKET.parts} />
        <WinFrame theme="light" sel={SEL} hl={["ticket"]} label="The ticket for Southwest 2614: Chicago to Denver, 34,000 feet, 5.2 miles northeast" />
      </div>
      <p className="body">{TICKET.emptyLead}</p>
      <ScreenKey
        title="When the ticket has no plane"
        rows={TICKET_KEY.map((r) => ({
          art: <WinFrame theme="light" ticket={r.ticket} />,
          say: <Say>{r.say}</Say>,
          v: <Rich text={r.v} />,
          bad: r.bad,
        }))}
      />
    </DSec>
  );
}

function CardSec() {
  return (
    <DSec id="card" num={3} title="The flight card" lead={CARD.lead}>
      {showSlot("cardClip") ? (
        <div className="mt" style={{ maxWidth: 480 }}>
          <Media id="cardClip" />
        </div>
      ) : null}
      <Bl items={CARD.parts} />
      <Callout>
        <b>Squawk:</b> {CARD.squawk}
      </Callout>
    </DSec>
  );
}

function SettingsSec() {
  return (
    <DSec id="settings" num={4} title="Settings" lead={SETTINGS.lead}>
      <div className="two">
        <dl className="rows">
          {SETTINGS.rows.map((r) => (
            <div key={r.k}>
              <dt>
                <Say>{r.k}</Say>
              </dt>
              <dd>{r.v}</dd>
            </div>
          ))}
        </dl>
        <WinFrame theme="light" hl={["gear"]} label="The gear at the top right of the map opens Settings" />
      </div>
      <Bl items={SETTINGS.more} />
    </DSec>
  );
}

function ThemesSec() {
  return (
    <DSec id="themes" num={5} title="Themes" lead={THEMES.lead}>
      <div className="themes">
        {THEMES.rows.map((t) => (
          <figure key={t.id}>
            <div className="scr-frame">
              <TouchScreen theme={t.id} sel={SEL} label={`The ${t.k} theme`} />
            </div>
            <figcaption>
              <Say>{t.k}</Say>
            </figcaption>
          </figure>
        ))}
      </div>
      <dl className="rows">
        {THEMES.rows.map((t) => (
          <div key={t.id}>
            <dt>{t.k}</dt>
            <dd>{t.v}</dd>
          </div>
        ))}
      </dl>
      <Callout icon={<TriangleAlert aria-hidden="true" />}>
        <Rich text={THEMES_PAGE_NOTE} />
      </Callout>
    </DSec>
  );
}

function SleepSec() {
  return (
    <DSec id="sleep" num={6} title="Screen sleep" lead={SLEEP.lead}>
      <div className="two">
        <div>
          <Ol items={SLEEP.steps} />
          <Bl items={SLEEP.notes} />
        </div>
        <div className="night" style={{ padding: 18 }}>
          <TouchArt label="The touch radar at night: the Night theme in soft amber" case="black" trim="lime" win={{ theme: "night", sel: SEL }} />
        </div>
      </div>
      <Callout icon={<Moon aria-hidden="true" />}>
        <Rich text={SLEEP_PAGE_NOTE} />
      </Callout>
    </DSec>
  );
}

function ShipsSec() {
  return (
    <DSec id="ships" num={7} title="Ships" lead={SHIPS.lead}>
      <Ol items={SHIPS.steps} />
      {showSlot("shipsChart") ? (
        <div className="mt" style={{ maxWidth: 480 }}>
          <Media id="shipsChart" />
        </div>
      ) : null}
      <Sub>What's different</Sub>
      <Bl items={SHIPS.differs} />
      <Bl items={SHIPS.notes} />
    </DSec>
  );
}

function PageSec() {
  return (
    <DSec id="page" num={8} title="Its web page" lead={PAGE.lead}>
      <p className="body">
        <Rich text={PAGE.open} />
      </p>
      <Sub>Four tabs</Sub>
      <dl className="rows">
        {PAGE.tabs.map((r) => (
          <div key={r.k}>
            <dt>{r.k}</dt>
            <dd>{r.v}</dd>
          </div>
        ))}
      </dl>
      <Sub>Settings</Sub>
      <div className="two">
        <Bl items={PAGE.settings} />
        <div>
          <Media id="touchSettings" />
        </div>
      </div>
    </DSec>
  );
}

export default function TinyRadarTouchUse() {
  useHashScroll();
  const p = pagesOf("touch");
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <DocHero
          title={USE.title}
          lead={USE.lead}
          other={{ id: "round", text: "Got the round one?", href: "/tinyradar/round/use", link: "Its page →" }}
          art={<TouchArt label="tinyradar touch with planes on its map and Southwest 2614 on its ticket" win={{ theme: "light", sel: SEL }} />}
        />
        <DocBody toc={USE_TOC} label="make it yours">
          <MapSec />
          <TicketSec />
          <CardSec />
          <SettingsSec />
          <ThemesSec />
          <SleepSec />
          <ShipsSec />
          <PageSec />
          <NextCards cards={[p.help, p.update, p.setup]} />
        </DocBody>
      </TinyRadarShell>
    </>
  );
}
