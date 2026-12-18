import { SEO } from "@/components/global/SEO";
import { GlizzyShell, useHashScroll } from "@/components/glizzy/GlizzyShell";
import { HowItWorks, HowWavyWorks } from "@/components/glizzy/Overview";
import { HOWPAGE } from "@/content/glizzy-overview";
import "@/components/glizzy/overview.css";

// /glizzy/how: how Rolly makes a frame (the four beats, Smudge) and how Wavy moves.
// Moved off the overview, which keeps one line per mode. "Show me" opens the try-it sheet.

export default function GlizzyHow() {
  useHashScroll();
  return (
    <>
      <SEO />
      <GlizzyShell>
        <header className="doc-hero" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
          <div>
            <p className="eyebrow">{HOWPAGE.eyebrow}</p>
            <h1>{HOWPAGE.title}</h1>
            <p className="lead">{HOWPAGE.lead}</p>
          </div>
        </header>
        <div className="how-page">
          <HowItWorks />
          <HowWavyWorks />
        </div>
      </GlizzyShell>
    </>
  );
}
