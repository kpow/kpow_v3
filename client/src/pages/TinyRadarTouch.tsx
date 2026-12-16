import { Wifi } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyRadarShell } from "@/components/tinyradar/TinyRadarShell";
import { Callout, DSec, DocBody, DocHero, NextCards, Rich, ScreenKey, Say, Steps } from "@/components/tinyradar/Doc";
import { LocationSection, Phone, WinFrame } from "@/components/tinyradar/Setup";
import { TouchArt } from "@/components/tinyradar/RadarArt";
import { Media, showSlot } from "@/components/tinyradar/kit/bits";
import { DONE_CARDS, DONE_LEAD, LOCATION_LEAD, PLUGIN_CARDS, PLUGIN_LEAD, PLUGIN_NOTE, SETUP, SETUP_TOC, WIFI_KEY, WIFI_LEAD, WIFI_NOTE, WIFI_STEPS } from "@/content/tinyradar-touch";

// /tinyradar/touch: set up the touch radar. The A comp
// (docs/comps/tinyradar-section/a-guide.html) is this page; words from copy.md
// §5.1 via content/tinyradar-touch.ts. The screens are drawn from the radar's
// own layout (RadarArt win()), so every word on them is the one it shows.

function PlugIn() {
  const arts = [
    <TouchArt key="c" label="The touch radar with a cable going into its left side" cable hl={["usb"]} win={{ state: "asleep" }} />,
    <TouchArt key="b" label="The screen waking up with the tinyradar wordmark" win={{ state: "boot" }} />,
    <TouchArt key="s" label="Two square codes on the screen: Join Wi-Fi and Open setup" win={{ state: "setup" }} />,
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
                <Rich text={c.body} />
              </p>
            </div>
          </div>
        ))}
      </div>
      {showSlot("touchSide") ? (
        <div className="mt" style={{ maxWidth: 420 }}>
          <Media id="touchSide" />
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
    <>
      <WinFrame state="setup" hl={["code1"]} />
      <Phone state="camera" lbl="your phone" />
    </>,
    <>
      <WinFrame state="setup" hl={["code2"]} />
      <Phone state="pick" lbl="setup page" />
    </>,
    <Phone state="saved" width={90} />,
    <WinFrame state="connecting" />,
    <WinFrame state="address" />,
  ];
  const keyArt = { setup: <WinFrame state="setup" />, connecting: <WinFrame state="connecting" />, address: <WinFrame state="address" />, failed: <WinFrame state="failed" /> };
  return (
    <DSec id="wifi" num={2} title="Wi-Fi from your phone" lead={WIFI_LEAD}>
      <Steps items={WIFI_STEPS.map((s, i) => ({ ...s, v: v[i] }))} />
      <ScreenKey
        title="What the screen is saying"
        rows={WIFI_KEY.map((r) => ({
          art: keyArt[r.screen],
          say: (
            <>
              {r.say.map((w, i) => (
                <span key={w}>
                  {i ? " " : null}
                  <Say>{w}</Say>
                </span>
              ))}
            </>
          ),
          v: <Rich text={r.v} />,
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
      <div className="mt" style={{ maxWidth: 380 }}>
        <TouchArt label="The touch radar with planes on its map and the nearest flight on its ticket" win={{ theme: "light" }} />
      </div>
      <NextCards cards={DONE_CARDS} />
    </DSec>
  );
}

export default function TinyRadarTouch() {
  useHashScroll();
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <DocHero
          title={SETUP.title}
          lead={SETUP.lead}
          other={{ id: "round", text: "Got the round one?", href: "/tinyradar/round", link: "Its set-up page →" }}
          rail={SETUP_TOC}
          art={<TouchArt label="tinyradar touch showing its set-up screen: two square codes, Join Wi-Fi and Open setup" win={{ state: "setup" }} />}
          caption={SETUP.heroCaption}
        />
        <DocBody toc={SETUP_TOC} label="set it up">
          <PlugIn />
          <WiFi />
          <LocationSection id="touch" num={3} lead={LOCATION_LEAD} />
          <Done />
        </DocBody>
      </TinyRadarShell>
    </>
  );
}
