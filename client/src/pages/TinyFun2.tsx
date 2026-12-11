import { useEffect, useState } from "react";
import { ArrowRight, Box, Gamepad2, Hammer, Wrench, Zap } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { TinyFunShell, rememberDevice } from "@/components/tinyfun/TinyFunShell";
import { Bullets } from "@/components/labz/bits";
import { Btn, Callout, Eyebrow, Lead, Rich, SectionHeading, VbLink } from "@/components/vizbot/bits";
import { FixList } from "@/components/tinyradar/kit/bits";
import { Controller2 } from "@/components/tinyfun/ControllerDiagram";
import { Art2 as Drawing } from "@/components/tinyfun/DeviceArt";
import { GameGrid } from "@/components/tinyfun/GameSheet";
import { DeviceChip, DeviceGlyph, Keys, MoveList } from "@/components/tinyfun/Keys";
import { JumpBar, MoreLinks, Steps, UpdateBand } from "@/components/tinyfun/PageBits";
import { BUILDLOG_URL, BUILD_URL, DEVICES, INSIDE_URL } from "@/content/tinyfun";
import {
  CHARGE,
  CHARGE_CHECK,
  CHARGE_NOTE,
  CONTROLLER,
  FIXES,
  GAMES,
  GAME_MOVES,
  GOOD_TO_KNOW,
  MENU_MOVES,
  SETTINGS,
  SETTINGS_INTRO,
  START_STEPS,
} from "@/content/tinyfun2";

// /tinyfun/2: the five-button tinyfun. A QR card in the box lands here, so the
// first screen says which tinyfun this is and how to start. There's no
// finished product photo yet: the page uses the drawing (DeviceArt.tsx) and
// game icons, never prototype photos or game mockups. Facts come from
// content/tinyfun2.ts.

const D = DEVICES["2"];

const JUMP = [
  { id: "start", label: "Start" },
  { id: "buttons", label: "Buttons" },
  { id: "games", label: "Games" },
  { id: "settings", label: "Settings" },
  { id: "help", label: "Help" },
  { id: "update", label: "Update" },
];

const keySlots = {
  lr: <Keys text="lr" device="2" className="mx-0.5 align-middle" />,
  ok: <Keys text="OK" device="2" className="mx-0.5 align-middle" />,
  left: <Keys text="left" device="2" className="mx-0.5 align-middle" />,
  quit: <Keys text="hold left + right" device="2" className="mx-0.5 align-middle" />,
};

function Hero() {
  return (
    <section className="grid items-center gap-6 rounded-2xl border border-[var(--tf-grape-line)] bg-[var(--tf-grape-tint)] p-5 md:grid-cols-[minmax(0,1fr)_260px] md:gap-10 md:p-9">
      <div className="min-w-0">
        <div className="flex flex-wrap-reverse items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-4">
              <DeviceChip id="2" label={D.keysLine} />
            </div>
            <Eyebrow className="text-[var(--tf-grape-ink)]">tinyfun 2.0 · nine games · sound</Eyebrow>
          </div>
          {/* phones: a small drawing up top, so a QR scan lands on "yes, this one" */}
          <div className="-mt-1 w-[72px] flex-none md:hidden">
            <Drawing screen={{ kind: "card", game: GAMES[0], device: "2" }} label="" />
          </div>
        </div>
        <h1 className="mb-4 font-slackey text-[38px] font-normal leading-[1.05] tracking-tight md:text-[54px]">
          Nine games in your pocket.
        </h1>
        <p className="mb-6 max-w-[46ch] text-base leading-relaxed text-gray-700 md:text-lg">
          A little handheld with a bright square screen, a cross, an OK button and a speaker. It remembers your high
          scores, and where you left off.
        </p>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <Btn href="#start" icon={<Gamepad2 className="h-[17px] w-[17px]" />}>
            Start here
          </Btn>
          <VbLink
            href={DEVICES["1"].path}
            className="vb-focus inline-flex items-center gap-2 rounded-md px-1 py-2 text-[15px] font-semibold text-gray-700 no-underline hover:underline"
          >
            <DeviceGlyph id="1" className="h-3.5 w-5" />
            Got a tinyfun 1.0, with L, OK and R?
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </VbLink>
        </div>
      </div>
      <div className="mx-auto hidden w-[220px] md:block">
        <Drawing hl={["ok"]} screen={{ kind: "card", game: GAMES[0], device: "2" }} />
      </div>
    </section>
  );
}

function Start() {
  return (
    <section id="start" className="tf-sec mt-8 md:mt-10">
      <SectionHeading num={1}>Turn it on</SectionHeading>
      <div className="mt-5 grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_200px] md:gap-10">
        <div className="min-w-0">
          <Steps steps={START_STEPS} slots={keySlots} />
          <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-[10px] border-[1.5px] border-[#0a0a0a] bg-[var(--vb-yellow)]">
                <Zap className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="min-w-0 pt-1.5">
                <p className="m-0 text-[16px] font-bold text-gray-900">Charging</p>
                <Bullets items={[...CHARGE, CHARGE_CHECK]} className="mt-2" />
                <p className="m-0 mt-2.5 text-[14px] text-gray-500">{CHARGE_NOTE}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="hidden md:block">
          <Drawing
            hl={["switch", "usb"]}
            screen={{ kind: "title" }}
            label="tinyfun 2.0, with the switch on its right side and the USB-C port between its feet ringed"
          />
          <p className="vb-mono mt-2 text-center text-xs text-gray-500">the switch · the USB-C port</p>
        </div>
      </div>
    </section>
  );
}

function Buttons() {
  return (
    <section id="buttons" className="tf-sec mt-12 md:mt-14">
      <Controller2
        num={2}
        does={CONTROLLER}
        games={GAMES}
        note={
          <p className="m-0 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-[14px] leading-relaxed text-gray-300">
            <b className="text-white">No shaking on this one.</b> To start a game over, finish it. Leaving with ◀ + ▶ keeps it
            for later.
          </p>
        }
      />
      <div className="mt-5 grid gap-5 rounded-xl border border-gray-200 bg-white p-[18px] md:grid-cols-2 md:gap-10 md:px-6">
        <div>
          <p className="vb-mono mb-3 text-[11.5px] font-medium uppercase tracking-[1.3px] text-[var(--tf-grape-ink)]">picking a game</p>
          <MoveList moves={MENU_MOVES} device="2" />
        </div>
        <div>
          <p className="vb-mono mb-3 text-[11.5px] font-medium uppercase tracking-[1.3px] text-[var(--tf-grape-ink)]">in a game</p>
          <MoveList moves={GAME_MOVES} device="2" />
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
      <Lead>Tap a game to see its buttons. Forgot on the go? Press ▲ on its card and tinyfun tells you.</Lead>
      <GameGrid games={GAMES} device="2" />
    </section>
  );
}

/** The Settings card, drawn, next to the list of what each row does. Pick a row in either. */
function Settings() {
  const [on, setOn] = useState("battery");
  return (
    <section id="settings" className="tf-sec mt-12 md:mt-14">
      <SectionHeading num={4}>Settings</SectionHeading>
      <Lead>
        <Rich text={SETTINGS_INTRO} slots={keySlots} />
      </Lead>
      <div className="grid items-start gap-5 md:grid-cols-[300px_minmax(0,1fr)] md:gap-8">
        <div className="tf-stage tf-dark p-4" aria-hidden="true">
          <div className="rounded-[10px] bg-[#050607] p-4 shadow-[0_0_0_1.5px_#0a0a0a,inset_0_0_0_5px_#15181c]" style={{ fontFamily: "var(--vb-mono)" }}>
            <p className="m-0 mb-3 text-[13px] font-bold tracking-wide text-[#c8cde1]">Settings</p>
            {SETTINGS.map((r) => (
              <div key={r.id}>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setOn(r.id)}
                  className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[12.5px] font-bold ${
                    on === r.id ? "bg-[#2e3046] text-white" : "text-gray-300"
                  }`}
                >
                  <span>{r.label}</span>
                  {r.bars ? (
                    <span className="flex items-end gap-[2px]" aria-label={`${r.bars[0]} of ${r.bars[1]}`}>
                      {Array.from({ length: r.bars[1] }, (_, i) => (
                        <span
                          key={i}
                          className={`w-[5px] rounded-[1px] ${i < r.bars![0] ? "bg-gray-300" : "bg-gray-700"}`}
                          style={{ height: 4 + Math.round((8 * (i + 1)) / r.bars![1]) }}
                        />
                      ))}
                    </span>
                  ) : (
                    <span className={r.id === "battery" ? "text-[var(--vb-yellow)]" : "text-gray-400"}>{r.value}</span>
                  )}
                </button>
                {r.id === "battery" ? (
                  <p className="m-0 px-2 pb-1 text-right text-[11px] font-bold text-[#3cdc46]">SINCE OPEN +0.03 V</p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
        <ul className="m-0 grid list-none gap-2 p-0">
          {SETTINGS.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => setOn(r.id)}
                aria-pressed={on === r.id}
                className={`vb-focus w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                  on === r.id
                    ? r.key
                      ? "border-[#0a0a0a] bg-[var(--vb-tint)]"
                      : "border-gray-400 bg-gray-50"
                    : r.key
                      ? "border-[var(--vb-tint-border)] bg-white"
                      : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="vb-mono text-[12px] font-bold text-gray-500">{r.label}</span>
                  <span className="text-[15px] font-bold text-gray-900">{r.title}</span>
                </span>
                <span className="mt-0.5 block text-[14.5px] leading-relaxed text-gray-700">{r.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Fixes() {
  return (
    <section id="help" className="tf-sec mt-12 md:mt-14">
      <SectionHeading num={5}>Something wrong?</SectionHeading>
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
        title="Your tinyfun is up to date"
        text="There's nothing to download for tinyfun 2.0 yet. When there is, it will show up here."
        href={D.updatePath}
        cta="About updates"
      />
      <Callout kind="warn" className="mt-3">
        Never use the tinyfun 1.0 update on this one. It won't work.
      </Callout>
    </section>
  );
}

export default function TinyFun2() {
  useHashScroll();
  useEffect(() => rememberDevice("2"), []);
  return (
    <>
      <SEO />
      <TinyFunShell>
        <Hero />
        <JumpBar items={JUMP} />
        <Start />
        <Buttons />
        <Games />
        <Settings />
        <Fixes />
        <Update />
        <MoreLinks
          links={[
            {
              href: INSIDE_URL,
              icon: <Box className="h-6 w-6 text-[var(--vb-yellow-ink)]" />,
              t: "See inside",
              d: "Spin the board of tinyfun 2.0 around in 3D.",
              plain: true,
            },
            {
              href: BUILD_URL,
              icon: <Wrench className="h-6 w-6 text-[var(--vb-yellow-ink)]" />,
              t: "How it's built",
              d: "The bench guide, step by step.",
            },
            {
              href: BUILDLOG_URL,
              icon: <Hammer className="h-6 w-6 text-[var(--vb-yellow-ink)]" />,
              t: "The build log",
              d: "How tinyfun and its siblings got made.",
            },
          ]}
        />
      </TinyFunShell>
    </>
  );
}
