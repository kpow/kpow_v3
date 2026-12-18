import { Wifi } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyRadarShell } from "@/components/tinyradar/TinyRadarShell";
import { Callout, DSec, DocBody, DocHero, NextCards, Rich, ScreenKey, Say, Steps } from "@/components/tinyradar/Doc";
import { LocationSection, Phone, ScopeFrame } from "@/components/tinyradar/Setup";
import { RoundArt } from "@/components/tinyradar/RadarArt";
import { RoundScreen } from "@/components/tinyradar/kit/RoundScreen";
import { Media, showSlot } from "@/components/tinyradar/kit/bits";
import { DONE_CARDS, DONE_LEAD, LOCATION_LEAD, PLUGIN_CARDS, PLUGIN_LEAD, PLUGIN_NOTE, SETUP, SETUP_TOC, WIFI_KEY, WIFI_LEAD, WIFI_NOTE, WIFI_STEPS } from "@/content/tinyradar-round";

// /tinyradar/round: set up the round radar (was /tinyradar/guide). Four steps:
// plug it in, Wi-Fi from your phone, tell it where it is, done. Built like the
// A comp's touch set-up page (docs/comps/tinyradar-section/a-guide.html);
// words from copy.md §4.1 via content/tinyradar-round.ts.

const rd = true;

function PlugIn() {
  const arts = [
    <RoundArt key="c" label="The round radar with a cable going into its back" cable hl={["usb"]} scope={{ state: "asleep" }} leds="off" />,
    <RoundArt key="b" label="The round screen waking up with the tinyradar wordmark" scope={{ state: "boot" }} leds="glow" />,
    <RoundArt key="s" label="The round screen turned yellow, saying Wi-Fi setup" scope={{ state: "setup" }} />,
  ];
  return (
    <DSec id="plugin" num={1} title="Plug it in" lead={PLUGIN_LEAD}>
      <div className="cards3">
        {PLUGIN_CARDS.map((c, i) => (
          <div key={c.title} className="c3">
            <div className="c3-draw">{arts[i]}</div>
            <div>
              <b>{c.title}</b>
              <p>
                <Rich text={c.body} rd={rd} />
              </p>
            </div>
          </div>
        ))}
      </div>
      {showSlot("bootClip") ? (
        <div className="mt" style={{ maxWidth: 360 }}>
          <Media id="bootClip" />
        </div>
      ) : null}
      <Callout>
        <Rich text={PLUGIN_NOTE} />
      </Callout>
    </DSec>
  );
}

function WiFi() {
  const v = [
    <ScopeFrame key="1" state="setup" />,
    <Phone key="2" state="pick" lbl="setup page" />,
    <Phone key="3" state="saved" width={90} />,
    <ScopeFrame key="4" state="connecting" />,
    <ScopeFrame key="5" state="address" />,
  ];
  const keyScreen = { setup: "setup", connecting: "connecting", address: "location", failed: "failed" } as const;
  return (
    <DSec id="wifi" num={2} title="Wi-Fi from your phone" lead={WIFI_LEAD}>
      <Steps rd={rd} items={WIFI_STEPS.map((s, i) => ({ ...s, v: <div className="flex items-end justify-center gap-2.5" style={{ width: i === 2 ? 90 : 120 }}>{v[i]}</div> }))} />
      <ScreenKey
        title="What the round screen says"
        rows={WIFI_KEY.map((r) => ({
          art: <RoundScreen kind={keyScreen[r.screen]} size={88} className="justify-self-center" />,
          say: <Say rd>{r.say}</Say>,
          v: <Rich text={r.v} rd={rd} />,
          bad: r.bad,
        }))}
      />
      <Callout icon={<Wifi aria-hidden="true" />}>
        <Rich text={WIFI_NOTE} />
      </Callout>
    </DSec>
  );
}

function Done() {
  return (
    <DSec id="done" num={4} title="You're done" lead={DONE_LEAD}>
      <div className="mt" style={{ maxWidth: 260 }}>
        <RoundArt label="The round radar with planes on its screen and its ring lit" case="black" trim="lime" cap="green" scope={{ look: "dusk" }} />
      </div>
      <NextCards cards={DONE_CARDS} />
    </DSec>
  );
}

export default function TinyRadarRound() {
  useHashScroll();
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <DocHero
          title={SETUP.title}
          lead={SETUP.lead}
          rd={rd}
          other={{ id: "touch", text: "Got the one with a touch screen?", href: "/tinyradar/touch", link: "Its set-up page →" }}
          rail={SETUP_TOC}
          art={<RoundArt label="tinyradar round with its screen turned yellow for Wi-Fi setup" scope={{ state: "setup" }} />}
          caption={SETUP.heroCaption}
        />
        <DocBody toc={SETUP_TOC} label="set it up">
          <PlugIn />
          <WiFi />
          <LocationSection id="round" num={3} lead={LOCATION_LEAD} />
          <Done />
        </DocBody>
      </TinyRadarShell>
    </>
  );
}
