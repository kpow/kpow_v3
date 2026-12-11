import { useEffect, useLayoutEffect, useState } from "react";
import { ArrowRight, Hammer, Wrench } from "lucide-react";
import { Link, useLocation } from "wouter";
import { SEO } from "@/components/global/SEO";
import { TinyFunShell, rememberedDevice } from "@/components/tinyfun/TinyFunShell";
import { Art1, Art2, type Part1, type Part2 } from "@/components/tinyfun/DeviceArt";
import { DeviceChip, Keys } from "@/components/tinyfun/Keys";
import { MoreLinks, UpdateBand } from "@/components/tinyfun/PageBits";
import { Rich, SectionHeading } from "@/components/vizbot/bits";
import { BUILDLOG_URL, BUILD_URL, DEVICES, TRUE_FOR_BOTH, type DeviceId } from "@/content/tinyfun";

// /tinyfun: "Which tinyfun do you have?" Two cards, one per device, then what
// is true for both, updates and links. The guide that used to live here is
// /tinyfun/1 now; its old anchors (/tinyfun#games …) are forwarded there.

/** Old /tinyfun anchors -> the tinyfun 1.0 page (the guide that used to live here). */
const OLD_ANCHORS = new Set(["start", "buttons", "games", "help", "fixes"]);

function useForwardOldAnchors() {
  const [, navigate] = useLocation();
  useLayoutEffect(() => {
    const id = window.location.hash.slice(1);
    if (OLD_ANCHORS.has(id)) navigate(`${DEVICES["1"].path}#${id}`, { replace: true });
  }, [navigate]);
}

function PickCard({ id }: { id: DeviceId }) {
  const d = DEVICES[id];
  const five = id === "2";
  return (
    <Link href={d.path} className={`tf-pcard ${five ? "tf-d2" : "tf-d1"} no-underline`} aria-label={`${d.title}: ${d.blurb} See how it works`}>
      {/* the name: "tinyfun" over a big version number, in the device's colour */}
      <span className="block text-center leading-none">
        <span className="vb-mono block text-[10.5px] font-medium uppercase tracking-[2px] text-[var(--c)] md:text-[12px]">tinyfun</span>
        <span className="mt-1 block font-slackey text-[46px] leading-[0.95] text-white md:text-[72px]">{d.short}</span>
      </span>
      {/* one floor for both drawings, so the titles below line up */}
      <span className="mt-3 flex h-[140px] items-end justify-center md:mt-5 md:h-[220px]">
        <span className={`block ${five ? "h-full" : "h-[80%]"}`}>
        {five ? (
          <Art2 hl={["up", "down", "left", "right", "ok"]} screen={{ kind: "title" }} label="" />
        ) : (
          <Art1 hl={["l", "ok", "r"]} screen={{ kind: "title" }} label="" />
        )}
        </span>
      </span>
      <span className="mt-3 md:mt-5">
        <DeviceChip id={id} label={d.keysLine} small />
      </span>
      <span className="mb-4 mt-2.5 block max-w-[30ch] text-center text-[13px] leading-snug text-gray-300 md:text-[15px]">{d.blurb}</span>
      <span className="tf-go mt-auto inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0a0a0a] px-3 py-1.5 text-center text-[13px] font-bold text-[#0a0a0a] md:px-4 md:text-[14px]">
        See how it works
        <ArrowRight className="h-4 w-4 flex-none" aria-hidden="true" />
      </span>
    </Link>
  );
}

function WelcomeBack() {
  const [id, setId] = useState<DeviceId | null>(null);
  useEffect(() => setId(rememberedDevice()), []);
  if (!id) return null;
  return (
    <Link
      href={DEVICES[id].path}
      className="vb-focus mb-3 flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-[14px] text-gray-700 no-underline hover:border-gray-400"
    >
      <DeviceChip id={id} small />
      <span>
        Welcome back. <b className="text-gray-900">Your tinyfun's guide</b>
      </span>
      <ArrowRight className="ml-auto h-4 w-4 flex-none text-gray-400" aria-hidden="true" />
    </Link>
  );
}

function Picker() {
  return (
    <section className="tf-stage tf-dark px-3 pb-5 pt-7 md:px-10 md:pb-10 md:pt-11">
      <div className="tf-glow" style={{ width: 380, height: 380, left: "-8%", top: "30%", background: "rgba(200,240,44,.16)" }} />
      <div className="tf-glow" style={{ width: 380, height: 380, right: "-8%", top: "30%", background: "rgba(118,70,232,.38)" }} />
      <div className="mx-auto max-w-[760px] text-center">
        <p className="vb-mono mb-3 text-[11.5px] font-medium uppercase tracking-[1.5px] text-[var(--vb-yellow)]">tiny game consoles · made by kpow</p>
        <h1 className="m-0 font-slackey text-[34px] font-normal leading-[1.05] text-white md:text-[56px]">Which tinyfun do you have?</h1>
        <p className="mx-auto mb-6 mt-3 max-w-[40ch] text-[16px] text-gray-300 md:mb-9 md:text-lg">Look under the screen: L, OK and R, or a cross?</p>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2.5 md:gap-6">
          <PickCard id="1" />
          <PickCard id="2" />
        </div>
      </div>
    </section>
  );
}

function Half({ id, item }: { id: DeviceId; item: (typeof TRUE_FOR_BOTH)[number] }) {
  const quit = item.part === "quit";
  const text = id === "1" ? item.d1 : item.d2;
  const k = id === "1" ? item.k1 : item.k2;
  const slots = k ? { keys: <Keys text={k} device={id} className="align-middle" /> } : undefined;
  return (
    <div className="min-w-0">
      <div className="mx-auto h-[118px] w-fit">
        {id === "1" ? (
          <Art1 hl={quit ? (["l", "r"] as Part1[]) : [item.part as Part1]} on={quit ? ["l", "r"] : []} screen={{ kind: "off" }} className="!h-full !w-auto" label="" />
        ) : (
          <Art2 hl={quit ? (["left", "right"] as Part2[]) : [item.part as Part2]} on={quit ? ["left", "right"] : []} screen={{ kind: "off" }} className="!h-full !w-auto" label="" />
        )}
      </div>
      <div className="mt-2">
        <DeviceChip id={id} small />
      </div>
      <p className="m-0 mt-1.5 text-[13.5px] leading-snug text-gray-700">
        <Rich text={text} slots={slots} />
      </p>
    </div>
  );
}

function TrueForBoth() {
  return (
    <section className="mt-12 md:mt-14">
      <SectionHeading>True for both</SectionHeading>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {TRUE_FOR_BOTH.map((t) => (
          <article key={t.part} className="flex flex-col rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="m-0 text-[16px] font-bold leading-snug text-gray-900">{t.title}</h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Half id="1" item={t} />
              <Half id="2" item={t} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function TinyFun() {
  useForwardOldAnchors();
  return (
    <>
      <SEO />
      <TinyFunShell>
        <WelcomeBack />
        <Picker />
        <TrueForBoth />
        <section className="mt-12 md:mt-14">
          <UpdateBand
            title="Updates"
            text="Each tinyfun has its own update. Pick yours and your phone does the rest."
            href="/tinyfun/update"
            cta="Find your update"
          />
        </section>
        <MoreLinks
          links={[
            {
              href: BUILD_URL,
              icon: <Wrench className="h-6 w-6 text-[var(--vb-yellow-ink)]" />,
              t: "How it's built",
              d: "tinyfun 2.0, step by step on the bench.",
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
