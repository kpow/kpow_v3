import { Fragment } from "react";
import { ArrowRight, BookOpen, Hammer } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { VbLink } from "@/components/vizbot/bits";
import { Art2 } from "@/components/tinyfun/DeviceArt";
import { JumpBar, MoreLinks, UpdateBand } from "@/components/tinyfun/PageBits";
import { VizMacShell } from "@/components/vizmac/VizMacShell";
import { FleetGlyph } from "@/components/vizmac/FleetArt";
import { DeviceSpread, FleetCards, FleetHub, KeyCap, ModeCards, ModeSwitcher, Photo, Video } from "@/components/vizmac/Fleet";
import {
  BAND,
  BUILDLOG_URL,
  HERO,
  MEDIA,
  MENUBAR_SHOT,
  MINI_PAD,
  MINI_STORY,
  SPREADS,
  TOGETHER,
  UPDATES,
} from "@/content/vizmac";

// vizMac overview: the whole fleet. A Mac app, the keyboard it lights, two desk
// controllers and vizMac mini (a tinyfun 2.0 turned remote), plus the WLED lights
// they run. Design: docs/comps/vizmac-fleet/ (spec.md, comp.html). Copy and its
// sources: content/vizmac.ts (copy deck: docs/comps/vizmac-fleet/copy.md).

const JUMP = [
  { id: "together", label: "How it fits", icon: <FleetGlyph id="hub" /> },
  { id: "modes", label: "Modes", icon: <FleetGlyph id="modes" /> },
  { id: "app", label: "Mac app", icon: <FleetGlyph id="mac" /> },
  { id: "keyboard", label: "Keyboard", icon: <FleetGlyph id="kbd" /> },
  { id: "controller", label: "Controller", icon: <FleetGlyph id="ctl" /> },
  { id: "mini", label: "mini", icon: <FleetGlyph id="mini" /> },
  { id: "updates", label: "Updates", icon: <FleetGlyph id="up" /> },
];

function Hero() {
  return (
    <section id="fleet" className="vm-stage vm-dark vm-hero" aria-labelledby="vm-h1">
      <div className="vm-glow" style={{ width: 420, height: 340, left: -120, top: -60, background: "#7AA2FF", opacity: 0.3 }} aria-hidden="true" />
      <div className="vm-glow" style={{ width: 380, height: 300, right: -110, top: 120, background: "#7646e8", opacity: 0.42 }} aria-hidden="true" />
      <div className="vm-glow" style={{ width: 420, height: 200, left: "30%", bottom: -120, background: "#FF9A3C", opacity: 0.16 }} aria-hidden="true" />
      <div className="mx-auto max-w-[820px] text-center">
        <p className="vm-eyebrow">{HERO.eyebrow}</p>
        <h1 id="vm-h1">{HERO.title}</h1>
        <p className="vm-lead">{HERO.lead}</p>
        <div className="vm-cta">
          <VbLink href="/vizmac/guide" className="vb-btn vb-btn-primary">
            <BookOpen className="h-[17px] w-[17px]" aria-hidden="true" />
            <span>Read the guide</span>
          </VbLink>
          <a href="#modes" className="vm-ghost">
            See the five modes
          </a>
        </div>
        <p className="vm-stats">
          {HERO.stats.split(" · ").map((item, i) => (
            <Fragment key={item}>
              {i > 0 && " · "}
              <span style={{ whiteSpace: "nowrap" }}>{item}</span>
            </Fragment>
          ))}
        </p>
      </div>
      <FleetCards />
      <ModeCards />
    </section>
  );
}

function Together() {
  return (
    <section id="together" className="vm-sec" aria-labelledby="vm-h-together">
      <div className="mb-[18px]">
        <p className="vm-eyebrow">how it fits together</p>
        <h2 id="vm-h-together" className="vm-h2">
          {TOGETHER.title}
        </h2>
        <p className="vm-lead">{TOGETHER.lead}</p>
      </div>
      <FleetHub />
    </section>
  );
}

function MacApp() {
  const s = SPREADS.mac;
  return (
    <DeviceSpread
      id="mac"
      {...s}
      media={
        <figure className="vm-ph vm-menu-shot">
          <img src={MENUBAR_SHOT.src} width={MENUBAR_SHOT.w} height={MENUBAR_SHOT.h} alt={MENUBAR_SHOT.alt} loading="lazy" />
          <figcaption>the skull menu · real screenshot</figcaption>
        </figure>
      }
    >
      <p className="vm-more">
        <VbLink href="/vizmac/guide">The user guide →</VbLink>
        <VbLink href="/vizmac/guide#web">The web UI →</VbLink>
      </p>
    </DeviceSpread>
  );
}

function Keyboard() {
  const s = SPREADS.keyboard;
  return (
    <DeviceSpread id="keyboard" {...s} flip media={<Video m={MEDIA.keyboard} caption="a Noodle effect · 8 s clip" className="aspect-video" />}>
      {/* [BL 09-24] */}
      <p className="vm-trap">
        <b>trap</b>
        <span>The keyboard only takes direct mode if the packet before it is in mode 0x09. vizMac forces it, then writes the original back on quit.</span>
      </p>
    </DeviceSpread>
  );
}

function Controller() {
  const s = SPREADS.controller;
  return (
    <DeviceSpread
      id="controller"
      {...s}
      twoMedia
      media={
        <>
          <Photo m={MEDIA.controllerSine} caption="the second one · mode keys" className="aspect-[3/4]" />
          <Video m={MEDIA.keySwitches} caption="clip · the mode keys" />
        </>
      }
    >
      <p className="vm-more">
        <VbLink href="/vizmac/controller">Every button and mode →</VbLink>
        <VbLink href="/vizmac/controller#wifi">Wi-Fi setup →</VbLink>
      </p>
    </DeviceSpread>
  );
}

function Mini() {
  const s = SPREADS.mini;
  return (
    <>
      <DeviceSpread
        id="mini"
        {...s}
        flip
        twoMedia
        media={
          <>
            <Photo m={MEDIA.miniXorcery} caption="Keys · live preview on screen" badge="new · Dec 12" className="aspect-[3/4]" />
            <Video m={MEDIA.miniModes} caption="clip · browsing effects" />
          </>
        }
      >
        <ul className="vm-pad" aria-label="The mini's buttons">
          {MINI_PAD.map(([k, v]) => (
            <li key={k}>
              <KeyCap k={k} />
              {v}
            </li>
          ))}
        </ul>
        <VbLink href="/tinyfun/2" className="vm-tfcard">
          <span className="tf">
            <Art2 screen={{ kind: "off" }} label="" />
          </span>
          <span>
            <b>Meet it as a game console</b>
            <small>tinyfun 2.0: nine games and a speaker</small>
          </span>
          <ArrowRight className="ml-auto h-[18px] w-[18px] flex-none text-[var(--vm-grape-ink)]" aria-hidden="true" />
        </VbLink>
      </DeviceSpread>
      <section className="vm-story" aria-labelledby="vm-h-story">
        <p className="vm-eyebrow !text-[var(--vm-grape-ink)]">the mini · built Dec 12, 2026</p>
        <h3 id="vm-h-story">{MINI_STORY.title}</h3>
        <ol>
          {MINI_STORY.steps.map((st, i) => (
            <li key={st.t}>
              <span className="n" aria-hidden="true">
                {i + 1}
              </span>
              <b>{st.t}</b>
              <span>{st.d}</span>
            </li>
          ))}
        </ol>
        <div className="notes">
          <p>
            <b>sound</b>
            <span>{MINI_STORY.sound}</span>
          </p>
          <p>
            <b>fix</b>
            <span>{MINI_STORY.fix}</span>
          </p>
        </div>
      </section>
    </>
  );
}

function Band() {
  return (
    <section className="vm-sec vm-stage vm-dark vm-vband" aria-labelledby="vm-h-band">
      <div className="vm-glow" style={{ width: 360, height: 280, left: -90, bottom: -120, background: "#7646e8", opacity: 0.4 }} aria-hidden="true" />
      <div>
        <p className="vm-eyebrow">{BAND.eyebrow}</p>
        <h2 id="vm-h-band" className="vm-h2 md:!text-[36px]">
          {BAND.title}
        </h2>
        <p className="vm-lead">{BAND.lead}</p>
      </div>
      <Video m={MEDIA.both} caption={BAND.caption} className="aspect-video" auto />
    </section>
  );
}

export default function VizMac() {
  useHashScroll();
  return (
    <>
      <SEO />
      <VizMacShell>
        <Hero />
        <JumpBar items={JUMP} />
        <Together />
        <ModeSwitcher />
        <MacApp />
        <Keyboard />
        <Controller />
        <Mini />
        <Band />
        <section id="updates" className="vm-sec" aria-label="Updates">
          <UpdateBand title={UPDATES.title} text={UPDATES.text} href="/vizmac/controller#update" cta="How updates work" ink="#0b1430" />
        </section>
        <MoreLinks
          title="Keep going"
          links={[
            {
              href: "/vizmac/guide",
              icon: <BookOpen className="h-6 w-6 text-[var(--vb-yellow-ink)]" />,
              t: "User guide",
              d: "The menu bar app, the web UI, fixes.",
            },
            {
              href: "/vizmac/controller",
              icon: <FleetGlyph id="ctl" className="!h-[22px] !w-[26px] text-[var(--vb-yellow-ink)]" />,
              t: "The controller",
              d: "Every button and mode, Wi-Fi setup.",
            },
            {
              href: BUILDLOG_URL,
              icon: <Hammer className="h-6 w-6 text-[var(--vb-yellow-ink)]" />,
              t: "Build log",
              d: "Day by day, with photos, up to the mini.",
            },
            {
              href: "/tinyfun/2",
              icon: <FleetGlyph id="mini" className="!h-[22px] !w-[26px] text-[var(--vb-yellow-ink)]" />,
              t: "tinyfun 2.0",
              d: "The mini's first life, as a game console.",
            },
          ]}
        />
      </VizMacShell>
    </>
  );
}
