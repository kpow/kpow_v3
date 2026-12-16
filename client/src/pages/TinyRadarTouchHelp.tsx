import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyRadarShell } from "@/components/tinyradar/TinyRadarShell";
import { Callout, DSec, DocBody, DocHero, Fixes, NextCards, Ol, Rich, pagesOf } from "@/components/tinyradar/Doc";
import { TouchArt } from "@/components/tinyradar/RadarArt";
import { STILL_STUCK, twoRadars } from "@/content/tinyradar";
import { HELP, HELP_ITSELF, HELP_SCREEN, HELP_SETUP, HELP_SHIPS, HELP_TOC, MOVED_LEAD, MOVED_NOTE, MOVED_STEPS, RESET_STEPS, TWO_RADARS_HOW } from "@/content/tinyradar-touch";

// /tinyradar/touch/help: fix it. Short answers, ships, the Wi-Fi change and a
// factory reset. Update trouble lives on the update page. Words from copy.md
// §5.3; #two-radars is a row anchor.

export default function TinyRadarTouchHelp() {
  useHashScroll();
  const p = pagesOf("touch");
  const setup = [...HELP_SETUP, twoRadars(TWO_RADARS_HOW)];
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <DocHero
          title={HELP.title}
          lead={HELP.lead}
          other={{ id: "round", text: "Got the round one?", href: "/tinyradar/round/help", link: "Its help page →" }}
          art={<TouchArt label="The touch radar's screen saying Couldn't connect, with what to do next" win={{ state: "failed" }} />}
        />
        <DocBody toc={HELP_TOC} label="fix it" side={false}>
          <DSec id="setting-up" num={1} title="Setting up">
            <Fixes items={setup} ids={setup.map((_, i) => (i === setup.length - 1 ? "two-radars" : undefined))} />
          </DSec>
          <DSec id="screen" num={2} title="On the screen">
            <Fixes items={HELP_SCREEN} />
          </DSec>
          <DSec id="ships" num={3} title="Ships">
            <Fixes items={HELP_SHIPS} />
          </DSec>
          <DSec id="moved" num={4} title="Moved or new router" lead={MOVED_LEAD}>
            <Ol items={MOVED_STEPS} />
            <Callout>
              <Rich text={MOVED_NOTE} />
            </Callout>
          </DSec>
          <DSec id="reset" num={5} title="Start over">
            <Ol items={RESET_STEPS} />
          </DSec>
          <DSec id="itself" num={6} title="Things that fix themselves">
            <Fixes items={HELP_ITSELF} />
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
