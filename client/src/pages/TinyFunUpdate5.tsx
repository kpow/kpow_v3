import { CheckCircle2, Wifi } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { TinyFunShell } from "@/components/tinyfun/TinyFunShell";
import { Bullets } from "@/components/labz/bits";
import { Callout, Eyebrow, SectionHeading, VbLink, linkCls } from "@/components/vizbot/bits";
import { TinyFun5 } from "@/components/tinyfun/DeviceArt";
import { DeviceChip, Keys } from "@/components/tinyfun/Keys";
import { Steps } from "@/components/tinyfun/PageBits";
import { DEVICES } from "@/content/tinyfun";
import { GAMES, UPDATE_NONE, UPDATE_NOTES, UPDATE_STEPS, UPDATE_WARNING } from "@/content/tinyfun5";

// /tinyfun/5/update. There is no five-button update file yet (the release
// workflow only builds the three-button), so this page says so kindly, warns
// off the three-button file, and shows how an update will go. No download
// here on purpose: the owner's pick.

const slots = {
  left: <Keys text="left" device="5" className="mx-0.5 align-middle" />,
  up: <Keys text="up" device="5" className="mx-0.5 align-middle" />,
  ok: <Keys text="OK" device="5" className="mx-0.5 align-middle" />,
};

export default function TinyFunUpdate5() {
  return (
    <>
      <SEO />
      <TinyFunShell>
        <section className="grid items-center gap-6 rounded-2xl border border-[var(--tf-grape-line)] bg-[var(--tf-grape-tint)] p-5 md:grid-cols-[minmax(0,1fr)_200px] md:gap-10 md:p-9">
          <div className="min-w-0">
            <div className="mb-4">
              <DeviceChip id="5" label="cross + OK" />
            </div>
            <Eyebrow className="text-[var(--tf-grape-ink)]">updates · tinyfun · five buttons</Eyebrow>
            <h1 className="mb-3.5 font-slackey text-[34px] font-normal leading-[1.08] md:text-[46px]">Your tinyfun is up to date.</h1>
            <p className="m-0 flex max-w-[52ch] items-start gap-2.5 text-base leading-relaxed text-gray-700 md:text-[17px]">
              <CheckCircle2 className="mt-1 h-5 w-5 flex-none text-[var(--tf-grape)]" aria-hidden="true" />
              {UPDATE_NONE}
            </p>
          </div>
          <div className="mx-auto hidden w-[180px] md:block">
            <TinyFun5 screen={{ kind: "card", game: GAMES[0] }} label="" />
          </div>
        </section>

        <Callout kind="warn" className="mt-5 text-[15px]">
          <b className="font-bold">{UPDATE_WARNING}</b>{" "}
          <VbLink href={DEVICES["3"].updatePath} className={linkCls}>
            The three-button update
          </VbLink>{" "}
          is only for the one with L, OK and R in a row.
        </Callout>

        <section className="mt-12 md:mt-14">
          <SectionHeading>When there is one</SectionHeading>
          <p className="mb-5 mt-2.5 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">
            tinyfun has no internet. Your phone gets the new version first, then hands it to tinyfun over tinyfun's own Wi-Fi.
          </p>
          <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] md:gap-8">
            <div className="rounded-xl border border-gray-200 bg-white p-[18px] md:px-6">
              <Steps steps={UPDATE_STEPS} slots={slots} />
            </div>
            <div className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-[18px] md:px-6">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-[10px] border-[1.5px] border-[#0a0a0a] bg-[var(--vb-yellow)]">
                <Wifi className="h-[22px] w-[22px]" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <Bullets items={UPDATE_NOTES} />
            </div>
          </div>
        </section>
      </TinyFunShell>
    </>
  );
}
