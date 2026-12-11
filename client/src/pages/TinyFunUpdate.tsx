import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { SEO } from "@/components/global/SEO";
import { TinyFunShell } from "@/components/tinyfun/TinyFunShell";
import { TinyFun3, TinyFun5 } from "@/components/tinyfun/DeviceArt";
import { DeviceChip } from "@/components/tinyfun/Keys";
import { DEVICES, type DeviceId } from "@/content/tinyfun";

// /tinyfun/update: which tinyfun are you updating? Each has its own update
// file and the wrong one won't work, so this page only points the way:
// /tinyfun/3/update (the download) or /tinyfun/5/update (nothing yet).

function Choice({ id }: { id: DeviceId }) {
  const d = DEVICES[id];
  const five = id === "5";
  return (
    <Link href={d.updatePath} className={`tf-pcard ${five ? "tf-d5" : "tf-d3"} no-underline`}>
      <span className="flex h-[136px] items-end justify-center md:h-[196px]">
        <span className={`block ${five ? "h-full" : "h-[80%]"}`}>
        {five ? (
          <TinyFun5 hl={["up", "down", "left", "right", "ok"]} screen={{ kind: "off" }} label="" />
        ) : (
          <TinyFun3 hl={["l", "ok", "r"]} screen={{ kind: "off" }} label="" />
        )}
        </span>
      </span>
      <span className="mt-3">
        <DeviceChip id={id} label={d.keysLine} small />
      </span>
      <span className="mt-2.5 block text-center font-slackey text-[20px] leading-tight md:text-[26px]">{five ? "Five buttons" : "Three buttons"}</span>
      <span className="mb-4 mt-1.5 block text-center text-[13px] leading-snug text-gray-300 md:text-[15px]">
        {five ? "Nothing to download yet." : "Get the newest version."}
      </span>
      <span className="tf-go mt-auto inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0a0a0a] px-3 py-1.5 text-[13px] font-bold text-[#0a0a0a] md:px-4 md:text-[14px]">
        {five ? "See why" : "Update it"}
        <ArrowRight className="h-4 w-4 flex-none" aria-hidden="true" />
      </span>
    </Link>
  );
}

export default function TinyFunUpdate() {
  return (
    <>
      <SEO />
      <TinyFunShell>
        <section className="tf-stage tf-dark px-3 pb-5 pt-7 md:px-10 md:pb-10 md:pt-11">
          <div className="tf-glow" style={{ width: 360, height: 360, left: "-8%", top: "30%", background: "rgba(200,240,44,.16)" }} />
          <div className="tf-glow" style={{ width: 360, height: 360, right: "-8%", top: "30%", background: "rgba(118,70,232,.38)" }} />
          <div className="mx-auto max-w-[720px] text-center">
            <p className="vb-mono mb-3 text-[11.5px] font-medium uppercase tracking-[1.5px] text-[var(--vb-yellow)]">updates · tinyfun</p>
            <h1 className="m-0 font-slackey text-[32px] font-normal leading-[1.05] text-white md:text-[50px]">Which tinyfun are you updating?</h1>
            <p className="mx-auto mb-6 mt-3 max-w-[42ch] text-[16px] text-gray-300 md:mb-9 md:text-lg">
              Each one has its own update. The wrong one won't work on yours.
            </p>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2.5 md:gap-6">
              <Choice id="3" />
              <Choice id="5" />
            </div>
          </div>
        </section>
        <p className="mt-5 text-center text-[14px] text-gray-500">Not sure which one? Count the buttons under the screen.</p>
      </TinyFunShell>
    </>
  );
}
