import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyRadarShell } from "@/components/tinyradar/TinyRadarShell";
import { Callout, DSec, DocBody, DocHero, NextCards, Ol, Rich, pagesOf } from "@/components/tinyradar/Doc";
import { FileCard, FileLoading, FromFile, Safe } from "@/components/tinyradar/Update";
import { TouchArt } from "@/components/tinyradar/RadarArt";
import { WinFrame } from "@/components/tinyradar/Setup";
import { buildFor, useManifest } from "@/components/tinyradar/manifest";
import { FILE_NOTE, INSTALL_STEPS, UPDATE, UPDATE_FAILED, UPDATE_FIXES } from "@/content/tinyradar-touch";

// /tinyradar/touch/update. Two states, from the live manifest (copy.md §6.3):
// A. builds["cyd35"] is published: the file, how to install it, "Install from
//    a file".
// B. no touch file yet: "Your radar is up to date.", no file.
// It switches to A by itself once the key appears. It never offers the round
// radar's file (s3-4mb), and there is no "cyd" key to offer: 3.5" radars from
// before Dec 11 still ask for "cyd", the 2.8" id.

const TOC_A = [
  { id: "latest", name: "The newest version" },
  { id: "updating", name: "Installing it" },
  { id: "safe", name: "If it goes wrong" },
  { id: "file", name: "Install from a file" },
];
const TOC_B = [
  { id: "latest", name: "Up to date" },
  { id: "safe", name: "If it goes wrong" },
];

export default function TinyRadarTouchUpdate() {
  const { data: m, isLoading, isError } = useManifest();
  useHashScroll(isLoading);
  const b = buildFor(m, "touch");
  const ready = !isLoading && !isError;
  const none = ready && !b;
  const p = pagesOf("touch");
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <DocHero
          title={none ? UPDATE.noneTitle : UPDATE.title}
          lead={none ? UPDATE.noneLead : UPDATE.lead}
          other={{ id: "round", text: "Got the round one?", href: "/tinyradar/round/update", link: "Its update page →" }}
          art={<TouchArt label="The touch radar during an update: Updating, Please don't unplug the radar" win={{ state: "updating" }} />}
          caption="The screen while it updates."
        />
        <DocBody toc={none ? TOC_B : TOC_A} label="updates">
          {none ? (
            <>
              <DSec id="latest" num={1} title="Up to date">
                <Callout>
                  <Rich text={UPDATE.noneNote} />
                </Callout>
                <p className="body">
                  <Rich text={UPDATE.which} />
                </p>
              </DSec>
              <DSec id="safe" num={2} title="If it goes wrong" lead="When updates come, the old version stays put until the new one has proved it works.">
                <Safe failed={UPDATE_FAILED} fixes={UPDATE_FIXES} />
              </DSec>
            </>
          ) : (
            <>
              <DSec id="latest" num={1} title="The newest version">
                {!ready || !m || !b ? <FileLoading error={isError} /> : <FileCard m={m} b={b} id="touch" forThis={UPDATE.forThis} />}
              </DSec>
              <DSec id="updating" num={2} title="Installing it" lead="The radar's page checks this site each time you open it. Nothing to download by hand.">
                <div className="two">
                  <Ol items={INSTALL_STEPS} slots={{ version: <b className="tnum">{m && b ? m.version : "…"}</b> }} />
                  <div className="step-v">
                    <WinFrame state="updating" />
                  </div>
                </div>
              </DSec>
              <DSec id="safe" num={3} title="If it goes wrong" lead="The old version stays put until the new one has proved it works.">
                <div className="two">
                  <div>
                    <Safe failed={UPDATE_FAILED} fixes={UPDATE_FIXES} />
                  </div>
                  <div className="step-v">
                    <WinFrame state="updatefail" />
                  </div>
                </div>
              </DSec>
              <DSec id="file" num={4} title="Install from a file" lead="For when the radar's page can't reach kpow.xyz.">
                <FromFile note={FILE_NOTE} />
              </DSec>
            </>
          )}
          <p className="body" style={{ marginTop: 28 }}>
            <Rich text="Not this radar? [Choose the other one](/tinyradar/update)." />
          </p>
          <NextCards cards={[p.help, p.use, p.setup]} />
        </DocBody>
      </TinyRadarShell>
    </>
  );
}
