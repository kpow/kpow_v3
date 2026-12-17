import { SEO } from "@/components/global/SEO";
import { GlizzyShell, useHashScroll } from "@/components/glizzy/GlizzyShell";
import { AtAShow, FinePrint, GetOne, Hero, HowItWorks, HowWavyWorks, HowYouPlay, Marker, TwoSizes, WhatItIs } from "@/components/glizzy/Overview";

// Glizzy overview: "the page is the screen". Design: docs/comps/glizzy-section/
// comp.html (spec.md). Words: content/glizzy-overview.ts.

export default function Glizzy() {
  useHashScroll();
  return (
    <>
      <SEO />
      <GlizzyShell>
        <Hero />
        <Marker />
        <WhatItIs />
        <AtAShow />
        <Marker />
        <HowYouPlay />
        <Marker />
        <HowItWorks />
        <Marker />
        <HowWavyWorks />
        <Marker />
        <TwoSizes />
        <GetOne />
        <FinePrint />
      </GlizzyShell>
    </>
  );
}
