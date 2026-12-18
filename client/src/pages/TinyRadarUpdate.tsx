import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { TinyRadarShell, rememberDevice, rememberedDevice } from "@/components/tinyradar/TinyRadarShell";
import { DeviceMark, RoundArt, TouchArt } from "@/components/tinyradar/RadarArt";
import { buildFor, useManifest } from "@/components/tinyradar/manifest";
import { CHOOSER, DEVICES, PICK, type DeviceId } from "@/content/tinyradar";

// /tinyradar/update: which radar are you updating? Each radar has its own
// file, so this page only sends you to the right one (copy.md §6.1). Old links
// and the radars' own "What's new" links land here. Each card shows that
// radar's newest version, read from its own key in the live manifest.

export default function TinyRadarUpdate() {
  const { data: m, isLoading } = useManifest();
  const [mine, setMine] = useState<DeviceId | null>(null);
  useEffect(() => setMine(rememberedDevice()), []);
  const cards: { id: DeviceId; art: React.ReactNode }[] = [
    { id: "round", art: <RoundArt label="" scope={{ look: "dusk", tags: false }} /> },
    { id: "touch", art: <TouchArt label="" win={{ state: "updating" }} /> },
  ];
  return (
    <>
      <SEO />
      <TinyRadarShell>
        <header className="doc-hero" style={{ gridTemplateColumns: "1fr" }}>
          <div>
            <h1>{CHOOSER.title}</h1>
            <p className="lead">{CHOOSER.lead}</p>
          </div>
        </header>
        <div className="choose">
          {cards.map(({ id, art }) => {
            const has = buildFor(m, id);
            return (
              <Link key={id} href={DEVICES[id].update} className={`pcard${mine === id ? " mine" : ""}`} aria-labelledby={`u-${id}-n u-${id}-v`} onClick={() => rememberDevice(id)}>
                <div className="pdraw">{art}</div>
                <div className="pbody">
                  <p className="pkind">
                    <DeviceMark id={id} />
                    tinyradar
                  </p>
                  <h2 className="pname" id={`u-${id}-n`}>
                    {id}
                  </h2>
                  <p className="pline">{PICK.cards[id].line}</p>
                  <p className="pv" id={`u-${id}-v`}>
                    {isLoading ? "…" : has && m ? <span className="tnum">latest v{m.version}</span> : "up to date"}
                  </p>
                  <span className="btn btn-dark pgo">
                    Its updates <ArrowRight aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
        <p className="body" style={{ marginTop: 24 }}>
          {CHOOSER.note}
        </p>
      </TinyRadarShell>
    </>
  );
}
