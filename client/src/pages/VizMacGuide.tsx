import { ChevronDown } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { VizMacShell } from "@/components/vizmac/VizMacShell";
import { ControllerArt, MiniArt } from "@/components/vizmac/FleetArt";
import { CheatCards } from "@/components/vizmac/Remotes";
import { Bullets, Pointer, Rows, TocFooter } from "@/components/vizmac/bits";
import { Callout, Chip, Code, Lead, Rich, SectionHeading, Step, SubHead } from "@/components/vizbot/bits";
import { DocHero, JumpBar, Toc, sectionCls, useActiveSection } from "@/components/vizbot/docs";
import {
  EFFECT_GROUPS,
  FIXES_MAC,
  FIXES_REMOTE,
  GUIDE_POINTER,
  GUIDE_TOC,
  HUE,
  MENUBAR_SHOT,
  MENU_GROUPS,
  PAIRING_STEPS,
  PERMISSIONS,
  WEB_CONTROLLERS,
  WEB_EFFECTS,
  WEB_KEYBOARD,
  WEB_LIGHTS,
  WEB_LIGHTS_LEAD,
  WEB_MAC,
  type Fix,
} from "@/content/vizmac";
import { cn } from "@/lib/utils";

// vizMac user guide: the Mac side (menu bar app, web UI), permissions and the
// fixes. The remotes (desk controller and mini) have their own page,
// /vizmac/controller; here it's a pointer card that keeps the #controller anchor
// alive. On vizBot's doc frame: DocHero, sticky Toc, JumpBar. Copy and sources:
// content/vizmac.ts (audit: docs/comps/vizmac-fleet/guide-controller-audit.md).

const MacOnly = () => <Chip>Mac only</Chip>;
const B = "font-bold text-gray-900";

function MenuBar() {
  return (
    <section id="menubar" className={cn("mt-9 lg:mt-10", sectionCls)}>
      <SectionHeading num={1}>the menu bar app</SectionHeading>
      <Lead>Click the skull. Quick switches live here. Everything else is in the web UI.</Lead>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_260px]">
        <Rows groups={MENU_GROUPS} cols="sm:grid-cols-[190px_1fr]" />
        <figure className="m-0 max-w-[300px]">
          <img
            src={MENUBAR_SHOT.src}
            width={MENUBAR_SHOT.w}
            height={MENUBAR_SHOT.h}
            alt={MENUBAR_SHOT.alt}
            loading="lazy"
            className="block h-auto w-full rounded-xl border border-gray-200 shadow-sm"
          />
          <figcaption className="vb-mono mt-2 text-center text-xs text-muted-foreground">the skull menu · real screenshot</figcaption>
        </figure>
      </div>
    </section>
  );
}

function WebUI() {
  return (
    <section id="web" className={cn("mt-14 md:mt-16", sectionCls)}>
      <SectionHeading num={2}>the web UI</SectionHeading>
      <Lead>
        Skull menu › <b className={B}>Open Web UI…</b> On the Mac it's <Code>http://127.0.0.1:4049</Code>. Cards marked{" "}
        <MacOnly /> don't show on a phone.
      </Lead>

      <SubHead>Effects and palettes</SubHead>
      <Bullets items={WEB_EFFECTS} />
      <Rows rows={EFFECT_GROUPS} cols="sm:grid-cols-[120px_1fr]" className="mt-4" />

      <SubHead>The Keyboard card</SubHead>
      <ul className="grid gap-1.5 text-[15px] leading-relaxed text-gray-700">
        {WEB_KEYBOARD.map((t) => (
          <li key={t} className="flex gap-2.5">
            <span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-[var(--vb-yellow)]" aria-hidden="true" />
            <span>
              <Rich text={t} slots={{ maconly: <MacOnly /> }} />
            </span>
          </li>
        ))}
      </ul>

      <SubHead id="pairing">Wi-Fi access and the pairing code</SubHead>
      <p className="mb-3.5 max-w-[68ch] text-[15px] leading-relaxed text-gray-700">
        Off by default: only this Mac can use vizMac. To let the remotes or a phone in:
      </p>
      <div className="grid gap-2.5">
        {PAIRING_STEPS.map((s, i) => (
          <Step key={i} n={i + 1}>
            <Rich text={s} />
          </Step>
        ))}
      </div>
      <Callout className="mt-3.5">
        <b className={B}>The Mac stays in charge.</b> Only the Mac can switch Wi-Fi access, see the code or make a new one.
      </Callout>

      <SubHead id="mac-card">The Mac card</SubHead>
      <p className="mb-3.5 flex max-w-[68ch] items-center gap-2.5 text-[15px] leading-relaxed text-gray-700">
        <span className="h-3 w-3 flex-none rounded-full" style={{ background: HUE.mac }} aria-hidden="true" />
        {WEB_MAC.lead}
      </p>
      <Bullets items={WEB_MAC.items} />
      <Callout kind="warn" className="mt-3.5">
        <b className={B}>Keys need Accessibility.</b> <Rich text={WEB_MAC.warn} />
      </Callout>

      <SubHead id="lights">
        The Lights card <MacOnly />
      </SubHead>
      <p className="mb-3.5 max-w-[68ch] text-[15px] leading-relaxed text-gray-700">{WEB_LIGHTS_LEAD}</p>
      <Rows rows={WEB_LIGHTS} cols="sm:grid-cols-[150px_1fr]" />

      <SubHead id="controllers">
        The Controllers card <MacOnly />
      </SubHead>
      <Bullets items={WEB_CONTROLLERS} />
    </section>
  );
}

function Remotes() {
  return (
    <section id="controller" className={cn("mt-14 md:mt-16", sectionCls)}>
      <SectionHeading num={3}>the remotes</SectionHeading>
      <Pointer
        className="mt-5"
        href="/vizmac/controller"
        title={GUIDE_POINTER.title}
        body={GUIDE_POINTER.body}
        cta={GUIDE_POINTER.cta}
        art={
          <span className="vm-pointer-art">
            <ControllerArt screen="/images/vizmac/fleet/ctl-modes-keys.jpg" leds="/images/vizmac/fleet/leds/keys.png" label="" />
            <MiniArt screen="/images/vizmac/fleet/mini-top-np.png" hue={HUE.np} label="" />
          </span>
        }
      />
    </section>
  );
}

function FixGrid({ items }: { items: Fix[] }) {
  return (
    <>
      {/* phones: disclosures; wider: cards */}
      <div className="mt-3 grid gap-2 md:hidden">
        {items.map((f, i) => (
          <details key={f.title} open={i === 0} className="rounded-[10px] border border-gray-200 bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-2.5 px-3.5 py-[13px] text-[15px] font-bold text-gray-900">
              {f.title}
              <ChevronDown className="vb-chev h-4 w-4 flex-none text-gray-600" />
            </summary>
            <p className="px-3.5 pb-3.5 text-sm leading-relaxed text-gray-700">
              <Rich text={f.body} />
            </p>
          </details>
        ))}
      </div>
      <div className="mt-3.5 hidden gap-3.5 md:grid md:grid-cols-2">
        {items.map((f) => (
          <div key={f.title} className="rounded-xl border border-gray-200 bg-white p-[18px]">
            <h5 className="vb-plain mb-1.5 text-[15px] font-bold text-gray-900">{f.title}</h5>
            <p className="text-sm leading-relaxed text-muted-foreground">
              <Rich text={f.body} />
            </p>
          </div>
        ))}
      </div>
    </>
  );
}

function Help() {
  return (
    <section id="help" className={cn("mt-14 md:mt-16", sectionCls)}>
      <SectionHeading num={4}>if something's off</SectionHeading>
      <Lead>
        Logs: <Code>~/Library/Logs/vizMac/vizmac.log</Code>
      </Lead>

      <SubHead id="permissions">Permissions</SubHead>
      <p className="mb-3.5 max-w-[68ch] text-[15px] leading-relaxed text-gray-700">{PERMISSIONS.lead}</p>
      <Rows rows={PERMISSIONS.rows} cols="sm:grid-cols-[210px_1fr]" />
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{PERMISSIONS.note}</p>

      <SubHead>Fixes</SubHead>
      <h4 className="vm-fixgroup !mt-0">on the Mac</h4>
      <FixGrid items={FIXES_MAC} />
      <h4 className="vm-fixgroup">on a remote</h4>
      <FixGrid items={FIXES_REMOTE} />
    </section>
  );
}

export default function VizMacGuide() {
  const active = useActiveSection(GUIDE_TOC);
  useHashScroll();

  return (
    <>
      <SEO />
      <VizMacShell>
        <DocHero
          eyebrow="user guide · the Mac side"
          title="Getting going with vizMac."
          lead="The menu bar app, the web UI and fixes. The remotes have their own page."
          quick={[
            { t: "The skull menu", d: "Quick switches on the Mac.", href: "menubar", n: 1 },
            { t: "The web UI", d: "Effects, pairing, lights, updates.", href: "web", n: 2 },
            { t: "Stuck?", d: "Permissions and fixes.", href: "help", n: 4 },
          ]}
        />
        <JumpBar items={GUIDE_TOC} active={active} />
        <div className="mt-2 grid gap-14 lg:grid-cols-[220px_minmax(0,1fr)]">
          <Toc
            items={GUIDE_TOC}
            active={active}
            label="Guide sections"
            footer={<TocFooter other={{ href: "/vizmac/controller", label: "The remotes page" }} />}
          >
            <CheatCards />
          </Toc>
          <div className="min-w-0">
            <MenuBar />
            <WebUI />
            <Remotes />
            <Help />
          </div>
        </div>
      </VizMacShell>
    </>
  );
}
