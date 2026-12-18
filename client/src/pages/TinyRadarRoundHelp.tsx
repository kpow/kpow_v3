import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyRadarShell } from "@/components/tinyradar/TinyRadarShell";
import { Callout, DSec, DocBody, DocHero, Fixes, NextCards, Ol, Rich, pagesOf } from "@/components/tinyradar/Doc";
import { RoundArt } from "@/components/tinyradar/RadarArt";
import { STILL_STUCK, twoRadars } from "@/content/tinyradar";
import {
  HELP,
  HELP_EYE,
  HELP_ITSELF,
  HELP_SCREEN,
  HELP_SETUP,
  HELP_TOC,
  MOVED_LEAD,
  MOVED_NOTE,
  MOVED_STEPS,
  RESET_STEPS,
  TWO_RADARS_HOW,
} from "@/content/tinyradar-round";

// /tinyradar/round/help: fix it (was /tinyradar/help). Short answers, the
// Wi-Fi change and a factory reset. Update trouble lives on the update page.
// Words from copy.md §4.3; #eye and #two-radars are row anchors.

const rd = true;

export default function TinyRadarRoundHelp() {
  useHashScroll();
  const p = pagesOf("round");
  const setup = [...HELP_SETUP, twoRadars(TWO_RADARS_HOW)];
  const screen = [...HELP_SCREEN, HELP_EYE];
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <DocHero
          title={HELP.title}
          lead={HELP.lead}
          other={{ id: "touch", text: "Got the one with a touch screen?", href: "/tinyradar/touch/help", link: "Its help page →" }}
          art={<RoundArt label="tinyradar round showing its web address" scope={{ state: "address", online: true }} />}
        />
        <DocBody toc={HELP_TOC} label="fix it" side={false}>
          <DSec id="setting-up" num={1} title="Setting up">
            <Fixes items={setup} rd={rd} ids={setup.map((_, i) => (i === setup.length - 1 ? "two-radars" : undefined))} />
          </DSec>
          <DSec id="screen" num={2} title="On the screen">
            <Fixes items={screen} rd={rd} ids={screen.map((_, i) => (i === screen.length - 1 ? "eye" : undefined))} />
          </DSec>
          <DSec id="moved" num={3} title="Moved or new router" lead={MOVED_LEAD} rd={rd}>
            <Ol items={MOVED_STEPS} rd={rd} />
            <Callout>
              <Rich text={MOVED_NOTE} />
            </Callout>
          </DSec>
          <DSec id="reset" num={4} title="Start over">
            <Ol items={RESET_STEPS} rd={rd} />
          </DSec>
          <DSec id="itself" num={5} title="Things that fix themselves">
            <Fixes items={HELP_ITSELF} rd={rd} />
          </DSec>
          <p className="lead" style={{ marginTop: 40 }}>
            <Rich text={STILL_STUCK} />
          </p>
          <NextCards cards={[p.update, p.use, p.setup]} />
        </DocBody>
      </TinyRadarShell>
    </>
  );
}
