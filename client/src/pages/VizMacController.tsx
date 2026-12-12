import type { ReactNode } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { useHashScroll } from "@/components/vizbot/VizBotShell";
import { VizMacShell } from "@/components/vizmac/VizMacShell";
import { Bullets, GlyphRows, HueDot, Rows, TocFooter } from "@/components/vizmac/bits";
import { Video } from "@/components/vizmac/Fleet";
import { FleetGlyph } from "@/components/vizmac/FleetArt";
import { CheatCards, Compare, DuoAside, FRow, MiniNote, ModeKeys, RemoteCards, Shots } from "@/components/vizmac/Remotes";
import { Art2 } from "@/components/tinyfun/DeviceArt";
import { Callout, Lead, Rich, SectionHeading, Step, SubHead, VbLink, linkCls } from "@/components/vizbot/bits";
import { DocHero, JumpBar, Toc, sectionCls, useActiveSection } from "@/components/vizbot/docs";
import {
  BOTTOM_LINE,
  BUILDER_NOTES,
  BUTTON_NOTES,
  BUTTON_TABLE,
  BUTTONS_LEAD,
  CLOCK_FACE,
  CLOCK_LEAD,
  CLOCK_MINI,
  CLOCK_SHOTS,
  HUE,
  KBLED_LEAD,
  KBLED_MINI,
  KBLED_SHOTS,
  KBLED_STEPS,
  KEYS_CONTROLS,
  KEYS_LEAD,
  KEYS_MAIN,
  KEYS_MENU,
  KEYS_MENU_LINE,
  KEYS_MINI,
  KEYS_SHOTS,
  MAC_CONTROLS,
  MAC_KEYS,
  MAC_LEAD,
  MAC_MINI,
  MAC_OPEN,
  MAC_SAYS,
  MAC_WARN,
  MEDIA,
  MINI_ONLY,
  MODE_KEYS_COPY,
  MODES_LEAD,
  MODES_MINI,
  MODES_SHOTS,
  MODES_TOP,
  NP_CONTROLS,
  NP_LEAD,
  NP_MINI,
  NP_NOTES,
  NP_PALETTE_STEPS,
  NP_SHOTS,
  PAIR_SCREENS,
  PAIR_SHOTS,
  PHOTOS,
  REMOTES_HERO,
  REMOTES_TOC,
  SHORTCUTS,
  SLEEP_NOTES,
  SLEEP_TABLE,
  TIMER_DONE,
  TIMER_STEPS,
  UPDATE_CALLOUTS,
  UPDATE_LEAD,
  UPDATE_STEPS,
  WIFI_AGAIN,
  WIFI_ERRORS,
  WIFI_FAIL_SHOT,
  WIFI_LEAD,
  WIFI_RETRY,
  WIFI_SHOTS,
  WIFI_STEPS,
  WLED_ALL,
  WLED_LEAD,
  WLED_LIGHT,
  WLED_LIST,
  WLED_MINI,
  WLED_STEPS,
  WLED_TRY,
  shot,
  type ModeId,
} from "@/content/vizmac";
import { cn } from "@/lib/utils";

// vizMac remotes: the desk controller (two built, the second with mode keys)
// and vizMac mini, side by side. Buttons, Modes, Keyboard LEDs, sleep, the five
// modes, what only the mini has, Wi-Fi setup and updates. The route stays
// /vizmac/controller and every old anchor still lands. Copy and sources:
// content/vizmac.ts (audit: docs/comps/vizmac-fleet/guide-controller-audit.md).

const F = "/images/vizmac/fleet/";
const L = "/images/vizmac/fleet/leds/";
const B = "font-bold text-gray-900";
const ASIDE = "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]";

function Steps({ items }: { items: string[] }) {
  return (
    <div className="grid gap-2.5">
      {items.map((s, i) => (
        <Step key={i} n={i + 1}>
          <Rich text={s} />
        </Step>
      ))}
    </div>
  );
}

function Sec({ id, first = false, children }: { id: string; first?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={cn(first ? "mt-9 lg:mt-10" : "mt-14 md:mt-16", sectionCls)}>
      {children}
    </section>
  );
}

function ModeHeading({ num, id, children }: { num: number; id: ModeId; children: string }) {
  return (
    <div className="flex items-center gap-3">
      <SectionHeading num={num}>{children}</SectionHeading>
      <HueDot color={HUE[id]} />
    </div>
  );
}

const P = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn("mb-3 max-w-[68ch] text-[15px] leading-relaxed text-gray-700", className)}>{children}</p>
);
const Small = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn("mt-3 max-w-[68ch] text-sm leading-relaxed text-muted-foreground", className)}>{children}</p>
);

function Buttons() {
  return (
    <Sec id="buttons" first>
      <SectionHeading num={1}>buttons</SectionHeading>
      <Lead>{BUTTONS_LEAD}</Lead>
      <RemoteCards />

      <SubHead>The buttons, side by side</SubHead>
      <Compare rows={BUTTON_TABLE} />
      <Bullets items={BUTTON_NOTES} className="mt-4" />
      <Callout className="mt-3.5">
        <b className={B}>Read the bottom line.</b> {BOTTOM_LINE}
      </Callout>

      <SubHead id="modekeys">The mode keys</SubHead>
      <P>{MODE_KEYS_COPY.line}</P>
      <div className="grid items-start gap-5 md:grid-cols-[auto_minmax(0,1fr)] xl:grid-cols-[auto_minmax(0,1fr)_190px]">
        <ModeKeys />
        <div>
          <Bullets items={MODE_KEYS_COPY.items} />
          <Small>{MODE_KEYS_COPY.small}</Small>
        </div>
        <Video m={MEDIA.keySwitches} caption="clip · mode keys" className="aspect-[9/16] w-full max-w-[190px] md:col-span-2 xl:col-span-1" />
      </div>

      <SubHead id="shortcuts">Shortcuts: hold KO or OK</SubHead>
      <P>The hold does the same on both remotes.</P>
      <Rows rows={SHORTCUTS} cols="sm:grid-cols-[230px_1fr]" />
    </Sec>
  );
}

function Modes() {
  return (
    <Sec id="modes">
      <SectionHeading num={2}>Modes</SectionHeading>
      <Lead>{MODES_LEAD}</Lead>
      <Bullets items={MODES_TOP} />
      <MiniNote text={MODES_MINI} />
      <Shots items={MODES_SHOTS} label="Modes" />
    </Sec>
  );
}

function KeyboardLeds() {
  return (
    <Sec id="kbleds">
      <SectionHeading num={3}>Keyboard LEDs</SectionHeading>
      <Lead>{KBLED_LEAD}</Lead>
      <Steps items={KBLED_STEPS} />
      <MiniNote text={KBLED_MINI} />
      <Small>The focus-timer alert still flashes either way.</Small>
      <Shots items={KBLED_SHOTS} label="Keyboard LEDs" />
    </Sec>
  );
}

function Sleep() {
  return (
    <Sec id="sleep">
      <SectionHeading num={4}>sleep</SectionHeading>
      <Lead>By hand, or with the Mac.</Lead>
      <Compare rows={SLEEP_TABLE} />
      <Bullets items={SLEEP_NOTES} className="mt-4" />
    </Sec>
  );
}

function Keys() {
  return (
    <Sec id="keys">
      <ModeHeading num={5} id="keys">
        Keys
      </ModeHeading>
      <Lead>{KEYS_LEAD}</Lead>
      <div className={ASIDE}>
        <div>
          <P>
            <Rich text={KEYS_MAIN} />
          </P>
          <GlyphRows rows={KEYS_CONTROLS} />
          <MiniNote text={KEYS_MINI} />
        </div>
        <DuoAside
          mode="keys"
          ctl={{ screen: F + "ctl-home.png", leds: L + "keys.png", alt: "The desk controller on Keys: Impact, Noodle, 16 of 17, the Tertiary palette" }}
          mini={{ screen: F + "mini-keys-live.png", alt: "The mini on Keys: Impact, 16 of 17, with a live 16 by 8 preview of the effect" }}
          caption="keys · main page · real screens"
        />
      </div>
      <SubHead>The Menu</SubHead>
      <P>{KEYS_MENU_LINE}</P>
      <Rows rows={KEYS_MENU} cols="sm:grid-cols-[130px_1fr]" />
      <Callout className="mt-3.5">
        {/* [MINI D41] the mini has no LED panel */}
        <b className={B}>Desk only. LEDs upside down?</b> Status › <b className={B}>LED panels</b>. Turn each panel until
        the test pattern is the right way up. The same page sets which panel the data enters and the LED brightness.
      </Callout>
      <Shots items={KEYS_SHOTS} label="Keys" />
    </Sec>
  );
}

function NowPlaying() {
  return (
    <Sec id="np">
      <ModeHeading num={6} id="np">
        Now Playing
      </ModeHeading>
      <Lead>{NP_LEAD}</Lead>
      <div className={ASIDE}>
        <div>
          <GlyphRows rows={NP_CONTROLS} />
          <Bullets items={NP_NOTES} className="mt-4" />
          <MiniNote text={NP_MINI} />
        </div>
        <DuoAside
          mode="np"
          ctl={{ screen: F + "ctl-np.png", leds: L + "np.png", alt: "The desk controller on Now Playing: paused, 1:30 of 2:13, Spotify" }}
          mini={{ screen: F + "mini-np.png", alt: "The mini on Now Playing: paused, 1:30 of 2:13, Spotify" }}
          caption="now playing · paused · real screens"
        />
      </div>
      <SubHead>Pick the EQ palette</SubHead>
      <Steps items={NP_PALETTE_STEPS} />
      <SubHead>Other screens</SubHead>
      <Shots items={NP_SHOTS} label="Now Playing" className="!mt-0">
        <figure className="photo">
          <img src={PHOTOS.npPaused.src} alt={PHOTOS.npPaused.alt} width={PHOTOS.npPaused.w} height={PHOTOS.npPaused.h} loading="lazy" />
          <figcaption>
            <FleetGlyph id="ctl" />
            <span>
              desk · paused, from Music<em>photo</em>
            </span>
          </figcaption>
        </figure>
      </Shots>
      <Callout kind="warn" className="mt-4">
        {/* [BL 10-28] Mac mode's keys reach any app, browsers included */}
        <b className={B}>Only Spotify and Music.</b> Since macOS 15.4, other apps can't read the system's Now Playing, so a
        browser tab won't show up. "Spotify is closed" means neither app is open. To play or pause anything else, use{" "}
        <a href="#mac" className={linkCls}>
          Mac mode
        </a>
        .
      </Callout>
    </Sec>
  );
}

function Clock() {
  return (
    <Sec id="clock">
      <ModeHeading num={7} id="clock">
        Clock and focus timer
      </ModeHeading>
      <Lead>{CLOCK_LEAD}</Lead>
      <div className={ASIDE}>
        <Bullets items={CLOCK_FACE.map((c) => c.text)} dots={CLOCK_FACE.map((c) => c.dot)} />
        <DuoAside
          mode="clock"
          ctl={{ screen: F + "ctl-clock.png", leds: L + "clock.png", alt: "The desk controller on the Clock: an analog face, Focus 9 min" }}
          mini={{ screen: F + "mini-clock.png", alt: "The mini on the Clock: an analog face with the time as digits, 25 min, 4 done" }}
          caption="clock · timer ready · real screens"
        />
      </div>
      <SubHead>Run a focus timer</SubHead>
      <Steps items={TIMER_STEPS} />
      <MiniNote text={CLOCK_MINI} />
      <Small>Push leaves the Clock. The timer keeps running, and the Clock card in Modes shows the time left.</Small>
      <SubHead>When it ends</SubHead>
      <Bullets items={TIMER_DONE} />
      <Shots items={CLOCK_SHOTS} label="Clock" />
    </Sec>
  );
}

function Wled() {
  return (
    <Sec id="wled">
      <ModeHeading num={8} id="wled">
        WLED
      </ModeHeading>
      <Lead>{WLED_LEAD}</Lead>
      <div className={ASIDE}>
        <div>
          <Steps items={WLED_STEPS} />
          <SubHead>The list</SubHead>
          <Rows rows={WLED_LIST} cols="sm:grid-cols-[130px_1fr]" />
        </div>
        <DuoAside
          mode="wled"
          ctl={{ screen: shot("m-wled-list"), leds: shot("m-wled-list-leds"), alt: "The desk controller's WLED list, an earlier look: All lights, then five lights" }}
          mini={{ screen: F + "mini-wled.png", alt: "The mini's WLED list: All lights, 0 of 8 on, then each light, Off" }}
          caption="the list · desk: earlier look · mini: real"
        />
      </div>
      <SubHead>A light's page</SubHead>
      <Rows rows={WLED_LIGHT} cols="sm:grid-cols-[170px_1fr]" />
      <SubHead>Try before you keep</SubHead>
      <Bullets items={WLED_TRY} />
      <SubHead>All lights</SubHead>
      <P>{WLED_ALL}</P>
      <MiniNote text={WLED_MINI} />
      <Callout className="mt-4">
        <b className={B}>Segments, playlists and settings stay in WLED.</b> Use <b className={B}>Open</b> in the{" "}
        <VbLink href="/vizmac/guide#lights" className={linkCls}>
          Lights card
        </VbLink>
        .
      </Callout>
    </Sec>
  );
}

function Mac() {
  return (
    <Sec id="mac">
      <ModeHeading num={9} id="mac">
        Mac
      </ModeHeading>
      <Lead>{MAC_LEAD}</Lead>
      <div className={ASIDE}>
        <div>
          <P>
            <Rich text={MAC_OPEN} />
          </P>
          <GlyphRows rows={MAC_CONTROLS} />
          <MiniNote text={MAC_MINI} />
        </div>
        <DuoAside
          mode="mac"
          ctl={{ screen: F + "ctl-mac.png", leds: L + "mac.png", alt: "The desk controller in Mac mode: volume 100, the output under it, the F-row keys below. The bottom two mode keys, which open it, are ringed", hl: ["key3", "key4"] }}
          mini={{ screen: F + "mini-mac.png", alt: "The mini in Mac mode: volume 100, MacBook Pro Speakers, hold OK for F-keys" }}
          caption="mac · ringed: the two keys that open it"
        />
      </div>
      <SubHead>The F-row: hold KO</SubHead>
      <FRow />
      <Bullets items={MAC_KEYS} className="mt-4" />
      <Callout kind="warn" className="mt-4">
        <b className={B}>Keys need Accessibility.</b> {MAC_WARN}
      </Callout>
      <SubHead>If it says…</SubHead>
      <Rows rows={MAC_SAYS} cols="sm:grid-cols-[210px_1fr]" />
    </Sec>
  );
}

function OnlyMini() {
  return (
    <Sec id="mini">
      <div className="flex items-center gap-3">
        <SectionHeading num={10}>only on the mini</SectionHeading>
        <FleetGlyph id="mini" className="!h-[18px] !w-[22px] text-[#5b2fc9]" />
      </div>
      <Lead>{MINI_ONLY.lead}</Lead>
      <div className="vm-onlymini">
        <div>
          <Bullets items={MINI_ONLY.items} />
          {/* [TF2] */}
          <VbLink href="/tinyfun/2" className="vm-tfcard">
            <span className="tf">
              <Art2 screen={{ kind: "off" }} label="" />
            </span>
            <span>
              <b>Its first life, as a game console</b>
              <small>tinyfun 2.0: nine games and a speaker</small>
            </span>
            <ArrowRight className="ml-auto h-[18px] w-[18px] flex-none text-[var(--vm-grape-ink)]" aria-hidden="true" />
          </VbLink>
        </div>
        <Video m={MEDIA.miniModes} caption="clip · browsing effects" className="w-full" />
      </div>
    </Sec>
  );
}

function Wifi() {
  return (
    <Sec id="wifi">
      <SectionHeading num={11}>Wi-Fi setup</SectionHeading>
      <Lead>{WIFI_LEAD}</Lead>
      <Steps items={WIFI_STEPS} />
      <Callout kind="warn" className="mt-4">
        <b className={B}>2.4 GHz only.</b> The ESP32-S3 has no 5 GHz radio. If your router splits the bands into two names,
        pick the 2.4 one.
      </Callout>
      <Shots items={WIFI_SHOTS} label="Wi-Fi setup" />

      <SubHead>If it can't join</SubHead>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <P>The screen and the phone both say why. Fix it on the phone and tap Connect again.</P>
          <Rows rows={WIFI_ERRORS} cols="sm:grid-cols-[170px_1fr]" />
          <Small>{WIFI_RETRY}</Small>
        </div>
        <Shots items={[WIFI_FAIL_SHOT]} label="Wi-Fi problem" className="!mt-0" />
      </div>

      <SubHead>Set it up again later</SubHead>
      <Bullets items={WIFI_AGAIN} />

      <SubHead id="pair">Pairing with the Mac</SubHead>
      <P>
        Once it's on Wi-Fi, it looks for vizMac by name. vizMac needs{" "}
        <VbLink href="/vizmac/guide#pairing" className={linkCls}>
          Wi-Fi access
        </VbLink>{" "}
        on.
      </P>
      <Rows rows={PAIR_SCREENS} cols="sm:grid-cols-[170px_1fr]" />
      <Shots items={PAIR_SHOTS} label="Pairing" />
    </Sec>
  );
}

function Updates() {
  return (
    <Sec id="update">
      <SectionHeading num={12}>updates</SectionHeading>
      <Lead>{UPDATE_LEAD}</Lead>
      <Steps items={UPDATE_STEPS} />
      <div className="mt-3.5 grid gap-2.5">
        <Callout>
          <b className={B}>It fails safe.</b> <Rich text={UPDATE_CALLOUTS.safe} />
        </Callout>
        <Callout>
          <b className={B}>The mini only takes mini firmware.</b> {UPDATE_CALLOUTS.miniOnly}
        </Callout>
        <Callout kind="warn">
          <b className={B}>"Update it once over USB"?</b> {UPDATE_CALLOUTS.usb}
        </Callout>
        <Callout kind="warn">
          <b className={B}>Mini listed as Controller, no Update button?</b> {UPDATE_CALLOUTS.stale}
        </Callout>
      </div>
      <details className="mt-4 rounded-xl border border-gray-200 bg-white">
        <summary className="flex cursor-pointer items-center justify-between gap-2.5 px-4 py-3.5 text-[15px] font-bold text-gray-900">
          For builders: USB, over Wi-Fi, and the bundle
          <ChevronDown className="vb-chev h-4 w-4 flex-none text-gray-600" />
        </summary>
        <div className="grid gap-2 px-4 pb-4 text-sm leading-relaxed text-gray-700">
          {BUILDER_NOTES.map((t) => (
            <p key={t}>
              <Rich text={t} />
            </p>
          ))}
        </div>
      </details>
    </Sec>
  );
}

export default function VizMacController() {
  const active = useActiveSection(REMOTES_TOC);
  useHashScroll();

  return (
    <>
      <SEO />
      <VizMacShell>
        <DocHero
          eyebrow={REMOTES_HERO.eyebrow}
          title={REMOTES_HERO.title}
          lead={REMOTES_HERO.lead}
          quick={[
            { t: "Which button?", d: "Both remotes in one table.", href: "buttons", n: 1 },
            { t: "New remote?", d: "Wi-Fi setup from your phone.", href: "wifi", n: 11 },
            { t: "Updating?", d: "One click in the web UI.", href: "update", n: 12 },
          ]}
        />
        <JumpBar items={REMOTES_TOC} active={active} />
        <div className="mt-2 grid gap-14 lg:grid-cols-[220px_minmax(0,1fr)]">
          <Toc
            items={REMOTES_TOC}
            active={active}
            label="Remotes sections"
            footer={<TocFooter other={{ href: "/vizmac/guide", label: "The user guide" }} />}
          >
            <CheatCards />
          </Toc>
          <div className="min-w-0">
            <Buttons />
            <Modes />
            <KeyboardLeds />
            <Sleep />
            <Keys />
            <NowPlaying />
            <Clock />
            <Wled />
            <Mac />
            <OnlyMini />
            <Wifi />
            <Updates />
          </div>
        </div>
      </VizMacShell>
    </>
  );
}
