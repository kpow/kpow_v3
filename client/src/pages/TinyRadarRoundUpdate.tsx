import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyRadarShell } from "@/components/tinyradar/TinyRadarShell";
import { DSec, DocBody, DocHero, NextCards, Ol, Rich, pagesOf } from "@/components/tinyradar/Doc";
import { FileCard, FileLoading, FromFile, Safe } from "@/components/tinyradar/Update";
import { buildFor, useManifest } from "@/components/tinyradar/manifest";
import { Media, Shot, showSlot } from "@/components/tinyradar/kit/bits";
import { RingDevice } from "@/components/tinyradar/kit/RingDevice";
import { STEP_BACK_FIXED_IN, olderThan } from "@/content/tinyradar";
import { CAPTURES, FILE_NOTE, INSTALL_STEPS, MAKER_STEPS, STEP_BACK_FIX, UPDATE, UPDATE_FIXES } from "@/content/tinyradar-round";

// /tinyradar/round/update (was /tinyradar/update). The radar's own web page
// does the installing: it reads the same manifest.json this page does and
// sends the file to the radar. This page names the newest version, says how to
// install it, and offers the file for "Install from a file". It reads
// builds["s3-4mb"] only. Words from copy.md §6.2.

const rd = true;

const TOC = [
  { id: "latest", name: "The newest version" },
  { id: "updating", name: "Installing it" },
  { id: "safe", name: "If it goes wrong" },
  { id: "usb", name: "For the maker" },
];

export default function TinyRadarRoundUpdate() {
  const { data: m, isLoading, isError } = useManifest();
  useHashScroll(isLoading);
  const b = buildFor(m, "round");
  const version = m && b ? m.version : "…";
  const fixes = m && olderThan(m.version, STEP_BACK_FIXED_IN) ? [...UPDATE_FIXES, STEP_BACK_FIX] : UPDATE_FIXES;
  const p = pagesOf("round");
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <DocHero
          title={UPDATE.title}
          lead={UPDATE.lead}
          other={{ id: "touch", text: "Got the one with a touch screen?", href: "/tinyradar/touch/update", link: "Its update page →" }}
          art={
            <div className="grid place-items-center">
              <RingDevice size={170} screen="updating" label="The round screen during an update: Updating, Don't unplug, the ring filling up" />
            </div>
          }
          caption="The round screen while it updates."
        />
        <DocBody toc={TOC} label="updates">
          <DSec id="latest" num={1} title="The newest version">
            {isLoading || isError ? (
              <FileLoading error={isError} />
            ) : m && b ? (
              <FileCard m={m} b={b} id="round" forThis={UPDATE.forThis} />
            ) : (
              <div className="uptodate">
                <span />
                <div>
                  <h3>No update yet.</h3>
                  <p>When a new version is published, it shows up here and on the radar's own page.</p>
                </div>
              </div>
            )}
            {m && b ? (
              <>
                <h3 className="sub">Install from a file</h3>
                <FromFile note={FILE_NOTE} rd={rd} />
              </>
            ) : null}
          </DSec>
          <DSec id="updating" num={2} title="Installing it" lead="The radar's page checks this site each time you open it. Nothing to download by hand.">
            <div className="two">
              <Ol items={INSTALL_STEPS} rd={rd} slots={{ version: <b className="tnum">{version}</b> }} />
              <Shot img={CAPTURES.updateReady} caption="Settings › Updates" className="mx-auto w-full max-w-[280px]" />
            </div>
            {showSlot("updating") ? (
              <div className="mt" style={{ maxWidth: 320 }}>
                <Media id="updating" ratio="1 / 1" />
              </div>
            ) : null}
          </DSec>
          <DSec id="safe" num={3} title="If it goes wrong" lead="The old version stays put until the new one has proved it works.">
            <Safe keeps={UPDATE.keeps} fixes={fixes} rd={rd} />
          </DSec>
          <details className="maker dsec" id="usb">
            <summary>For the maker: first flash over USB</summary>
            <div>
              <p className="body">
                A new board needs the radar's layout once, over a cable. After that every update is over Wi-Fi. The USB image (<code>-full.bin</code>) is on the
                GitHub release, not here.
              </p>
              <Ol items={MAKER_STEPS} />
            </div>
          </details>
          <p className="body" style={{ marginTop: 28 }}>
            <Rich text="Not this radar? [Choose the other one](/tinyradar/update)." />
          </p>
          <NextCards cards={[p.help, p.use, p.setup]} />
        </DocBody>
      </TinyRadarShell>
    </>
  );
}
