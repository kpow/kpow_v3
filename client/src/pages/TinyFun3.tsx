import { useEffect } from "react";
import { ArrowRight, Gamepad2, Hammer, Zap } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyFunShell, rememberDevice } from "@/components/tinyfun/TinyFunShell";
import { Bullets, Shot } from "@/components/labz/bits";
import { Btn, Eyebrow, Lead, Rich, SectionHeading, VbLink } from "@/components/vizbot/bits";
import { FixList } from "@/components/tinyradar/kit/bits";
import { Controller3 } from "@/components/tinyfun/ControllerDiagram";
import { GameGrid } from "@/components/tinyfun/GameSheet";
import { DeviceChip, DeviceGlyph, MoveList } from "@/components/tinyfun/Keys";
import { JumpBar, MoreLinks, Steps, UpdateBand } from "@/components/tinyfun/PageBits";
import { BUILDLOG_URL, DEVICES, PHOTOS } from "@/content/tinyfun";
import {
  CHARGE,
  CHARGE_NOTE,
  CONTROLLER,
  FIXES,
  GAMES,
  GAME_MOVES,
  GOOD_TO_KNOW,
  MENU_MOVES,
  START_NOTE,
  START_STEPS,
} from "@/content/tinyfun3";

// /tinyfun/3: the three-button tinyfun, for people who got one as a gift.
// It was /tinyfun until the five-button arrived; the old anchors (#start,
// #buttons, #games, #help) are kept, and /tinyfun forwards them here. Facts
// come from content/tinyfun3.ts.

const D = DEVICES["3"];

const JUMP = [
  { id: "start", label: "Start" },
  { id: "buttons", label: "Buttons" },
  { id: "games", label: "Games" },
  { id: "help", label: "Help" },
  { id: "update", label: "Update" },
];

function Hero() {
  return (
    <section className="grid items-center gap-7 pb-2 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-12">
      <div>
        <div className="mb-4">
          <DeviceChip id="3" label={D.keysLine} />
        </div>
        <Eyebrow>tinyfun · three buttons · six games</Eyebrow>
        <h1 className="mb-4 font-slackey text-[38px] font-normal leading-[1.05] tracking-tight md:text-[54px]">
          Six games in your pocket.
        </h1>
        <p className="mb-6 max-w-[44ch] text-base leading-relaxed text-gray-700 md:text-lg">
          tinyfun is a little handheld with a tiny screen and three buttons. It remembers your high scores, and where
          you left off.
        </p>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <Btn href="#buttons" icon={<Gamepad2 className="h-[17px] w-[17px]" />}>
            Learn the buttons
          </Btn>
          <VbLink
            href={DEVICES["5"].path}
            className="vb-focus inline-flex items-center gap-2 rounded-md px-1 py-2 text-[15px] font-semibold text-[var(--tf-grape-ink)] no-underline hover:underline"
          >
            <DeviceGlyph id="5" className="h-3.5 w-5" />
            Got the one with five buttons?
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </VbLink>
        </div>
      </div>
      <Shot photo={PHOTOS.boot} priority ratio="aspect-video" caption="three tinyfuns, switched on" />
    </section>
  );
}

function Start() {
  return (
    <section id="start" className="tf-sec mt-8 md:mt-10">
      <SectionHeading num={1}>Turn it on</SectionHeading>
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
        <div>
          <Steps steps={START_STEPS} />
          <p className="m-0 mt-3 pl-10 text-[14px] text-gray-500">{START_NOTE}</p>
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-[10px] border-[1.5px] border-[#0a0a0a] bg-[var(--vb-yellow)]">
              <Zap className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div className="pt-1.5 text-[15px] leading-relaxed text-gray-700">
              <p className="m-0">
                <Rich text={CHARGE} />
              </p>
              <p className="m-0 mt-1 text-gray-500">{CHARGE_NOTE}</p>
            </div>
          </div>
        </div>
        <Shot photo={PHOTOS.three} caption="screen, L · OK · R, and the switch on the side" />
      </div>
    </section>
  );
}

function Buttons() {
  return (
    <section id="buttons" className="tf-sec mt-12 md:mt-14">
      <Controller3 num={2} does={CONTROLLER} games={GAMES} />
      <div className="mt-5 grid gap-5 rounded-xl border border-gray-200 bg-white p-[18px] md:grid-cols-2 md:gap-10 md:px-6">
        <div>
          <p className="vb-mono mb-3 text-[11.5px] font-medium uppercase tracking-[1.3px] text-[var(--vb-yellow-ink)]">picking a game</p>
          <MoveList moves={MENU_MOVES} device="3" />
        </div>
        <div>
          <p className="vb-mono mb-3 text-[11.5px] font-medium uppercase tracking-[1.3px] text-[var(--vb-yellow-ink)]">in a game</p>
          <MoveList moves={GAME_MOVES} device="3" />
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-gray-200 bg-white p-[18px] md:px-6">
        <Bullets items={GOOD_TO_KNOW} />
      </div>
    </section>
  );
}

function Games() {
  return (
    <section id="games" className="tf-sec mt-12 md:mt-14">
      <SectionHeading num={3}>The games</SectionHeading>
      <Lead>Tap a game to see its buttons. Forgot on the go? Hold OK on its card and tinyfun tells you.</Lead>
      <GameGrid games={GAMES} device="3" />
    </section>
  );
}

function Fixes() {
  return (
    <section id="help" className="tf-sec mt-12 md:mt-14">
      {/* the old /tinyfun#fixes links land here too */}
      <span id="fixes" className="tf-sec block" aria-hidden="true" />
      <SectionHeading num={4}>Something wrong?</SectionHeading>
      <div className="mt-5">
        <FixList items={FIXES} />
      </div>
    </section>
  );
}

function Update() {
  return (
    <section id="update" className="tf-sec mt-12 md:mt-14">
      <UpdateBand
        title="Get the newest version"
        text="New games and fixes, onto tinyfun with your phone. No computer needed."
        href={D.updatePath}
        cta="Update it"
      />
    </section>
  );
}

export default function TinyFun3() {
  useHashScroll();
  useEffect(() => rememberDevice("3"), []);
  return (
    <>
      <SEO />
      <TinyFunShell>
        <Hero />
        <JumpBar items={JUMP} />
        <Start />
        <Buttons />
        <Games />
        <Fixes />
        <Update />
        <MoreLinks
          links={[
            {
              href: DEVICES["5"].path,
              icon: <DeviceGlyph id="5" className="h-5 w-7 text-[var(--tf-grape)]" />,
              t: "The five-button tinyfun",
              d: "A cross, an OK button, nine games and sound.",
            },
            {
              href: BUILDLOG_URL,
              icon: <Hammer className="h-6 w-6 text-[var(--vb-yellow-ink)]" />,
              t: "The build log",
              d: "How tinyfun and its bigger siblings got made.",
            },
          ]}
        />
      </TinyFunShell>
    </>
  );
}
