import { useLocation } from "wouter";
import { SEO } from "@/components/global/SEO";
import { GlizzyShell, useHashScroll } from "@/components/glizzy/GlizzyShell";
import { Explore, FinePrint, Hero, InTheWild, MakeYourOwn, Marker, Modes } from "@/components/glizzy/Overview";
import { TrySheet } from "@/components/glizzy/TrySheet";

// Glizzy overview, built around two goals: show how rad it is (hero, explore)
// and get people making their own (in the wild, make your own, ask me). The
// try-it toy lives in a sheet at /glizzy/try, over this page. The controls
// reference is on /glizzy/help#controls, how each mode works on /glizzy/how. Words: content/glizzy-overview.ts.

export default function Glizzy() {
  useHashScroll();
  const [location] = useLocation();
  const tryOpen = location.replace(/\/+$/, "") === "/glizzy/try";
  return (
    <>
      <SEO />
      <GlizzyShell>
        <Hero />
        <InTheWild />
        <Explore />
        <Marker />
        <Modes />
        <Marker />
        <MakeYourOwn />
        <FinePrint />
      </GlizzyShell>
      {tryOpen ? <TrySheet /> : null}
    </>
  );
}
