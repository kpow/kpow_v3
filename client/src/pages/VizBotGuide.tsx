import { useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, Download, Gift, Info, Tag, Wifi } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { VizBotShell, useHashScroll } from "@/components/vizbot/VizBotShell";
import { DinoFrame } from "@/components/vizbot/frames";
import { FilenameAnatomy, TokenList } from "@/components/vizbot/files";
import { Code, Rich, Step, VbLink, linkCls } from "@/components/vizbot/bits";
import { DocHero, JumpBar, Toc, goTo, sectionCls, useActiveSection, visibleToc, type Filter } from "@/components/vizbot/docs";
import { BotGlyph, Lcd169Art, StackChanArt, type BotGlyphId } from "@/components/vizbot/BotArt";
import { BodyArt, SlotMedia, useReducedMotion } from "@/components/vizbot/Overview";
import {
  BOARD_BY_ID,
  DOC_VERSION,
  FIXES,
  GUIDE_BOARDS,
  VIZMINI_NOTE,
  ISSUES_URL,
  POWER,
  SCREENS,
  SETUP_STEPS,
  SLEEP_BOARDS,
  SLEEP_NOTES,
  TOC,
  UPDATE_STEPS,
  WEB_FULL,
  otaFileName,
  type BoardId,
} from "@/content/vizbot";
import type { BodyId } from "@/content/vizbot-overview";
import { cn } from "@/lib/utils";

// vizBot owner guide. Design: docs/comps/vizbot-section/comp-guide.html
// (spec.md §2.2), words: copy.md §4. Step 1 picks your bot and hides what
// doesn't apply; the TOC keeps its numbers when sections hide. Touch, web page
// and voice have their own pages; here they're pointer cards that keep the old
// #touch and #web anchors alive.

const BODY: Record<BoardId, BodyId> = { lcd169: "lcd169", lcd13: "lcd169", cores3: "cores3", stackchan: "stackchan", vizmini: "mini" };
const GLYPH: Record<BoardId, BotGlyphId> = { lcd169: "lcd169", lcd13: "lcd13", cores3: "cores3", stackchan: "stackchan", vizmini: "mini" };
const TOUCH_BOARDS: BoardId[] = ["lcd169", "cores3", "stackchan"];

const fits = (filter: Filter, boards?: BoardId[]) => filter === "all" || !boards || boards.includes(filter);

function Sec({ id, num, title, children, className }: { id: string; num: number; title: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`vb-h-${id}`} className={cn("vb-dsec", sectionCls, className)}>
      <h2 id={`vb-h-${id}`} className="vb-dh2">
        <span className="vb-badge" aria-hidden="true">
          {num}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Note({ icon, acc, children }: { icon: ReactNode; acc?: boolean; children: ReactNode }) {
  return (
    <div className={cn("vb-callout", acc && "acc")}>
      <span className="ic" aria-hidden="true">
        {icon}
      </span>
      <div>{children}</div>
    </div>
  );
}

function Applies({ boards }: { boards: BoardId[] }) {
  return (
    <p className="vb-applies">
      Applies to
      {boards.map((b) => (
        <span key={b} className="vb-bchip">
          <BotGlyph id={GLYPH[b]} />
          {BOARD_BY_ID[b].short}
        </span>
      ))}
    </p>
  );
}

// ------------------------------------------------------------------ 1 which

function Which({ filter, setFilter, still }: { filter: Filter; setFilter: (f: Filter) => void; still: boolean }) {
  const cur = filter === "all" ? null : BOARD_BY_ID[filter];
  return (
    <Sec id="which" num={1} title="Which one is yours?">
      <p className="vb-lead mt-2">Pick yours and the guide hides what doesn't apply.</p>
      <ul className="vb-which">
        {GUIDE_BOARDS.map((id) => {
          const b = BOARD_BY_ID[id];
          const on = filter === id;
          return (
            <li key={id}>
              <button type="button" className="vb-pick" aria-pressed={on} onClick={() => setFilter(on ? "all" : id)}>
                <span className={cn("art", id === "cores3" && "short")}>
                  <BodyArt id={BODY[id]} o={{ anim: still ? false : undefined }} />
                  <span className="ck" aria-hidden="true">
                    <Check />
                  </span>
                </span>
                <span className="t">
                  <b>{b.short}</b>
                  <small>{b.hint}</small>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {cur ? (
          <div className="vb-fbar">
            <span>
              Showing notes for <b>{cur.short}</b>.
            </span>
            <button type="button" onClick={() => setFilter("all")}>
              Show every bot
            </button>
          </div>
        ) : null}
      </div>
    </Sec>
  );
}

// ------------------------------------------------------------------ 2 power

function Power({ filter, still }: { filter: Filter; still: boolean }) {
  const rows = POWER.filter((p) => fits(filter, [p.id]));
  return (
    <Sec id="power" num={2} title="Turn him on and charge him">
      <div className="vb-power">
        <div className="phead" aria-hidden="true">
          <span>bot</span>
          <span>on</span>
          <span>off</span>
          <span>charge</span>
        </div>
        {rows.map((p) => (
          <div key={p.id} className="prow">
            <div className="who">
              <span className="art">
                <BodyArt id={BODY[p.id]} o={{ anim: still ? false : undefined }} />
              </span>
              <h3>{BOARD_BY_ID[p.id].short}</h3>
            </div>
            <dl>
              <div>
                <dt>On</dt>
                <dd>
                  <Rich text={p.on} />
                </dd>
              </div>
              <div>
                <dt>Off</dt>
                <dd>
                  <Rich text={p.off} />
                </dd>
              </div>
              <div>
                <dt>Charge</dt>
                <dd>
                  <Rich text={p.charge} />
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
      <Note icon={<Info />}>
        <b>First time?</b> He shows a short self-check, then his face.
      </Note>
    </Sec>
  );
}

// ------------------------------------------------------------------ 3 setup

function Setup({ filter, still }: { filter: Filter; still: boolean }) {
  return (
    <Sec id="setup" num={3} title="Get him online">
      <p className="vb-lead mt-2">You need the bot, a phone and your Wi‑Fi. Takes about 5 minutes.</p>
      <Note acc icon={<Gift />}>
        <b>Got him from Kevin?</b> He was on Kevin's Wi‑Fi, so at your place he starts his own network again. That's
        expected: do the steps below.
      </Note>
      <div className="vb-setup-grid">
        <div>
          <div className="mt-4 grid gap-2.5">
            {SETUP_STEPS.map((s, i) => (
              <Step key={i} n={i + 1}>
                <Rich text={s} slots={{ net: <b className="whitespace-nowrap font-bold text-gray-900">vizBot-XXXX</b> }} />
              </Step>
            ))}
          </div>
          <Note icon={<Wifi />}>
            <b>2.4 GHz only.</b> His chip has no 5 GHz radio. If your router splits the bands into two names, pick the
            2.4 one.
          </Note>
          <Note icon={<Tag />}>
            <b>Name him.</b> On his{" "}
            <VbLink href="/vizbot/web#wifi" className={linkCls}>
              web page
            </VbLink>
            , set a name like <Code>vizbot-desk</Code>. After a restart he's at <Code>vizbot-desk.local</Code>.
          </Note>
        </div>
        <div className="vb-connect">
          <div className="dev">
            <Lcd169Art
              plates
              mood="idle"
              say="vizBot-XXXX"
              anim={still ? false : undefined}
              label="Drawing: a 1.69 showing his network name, vizBot-XXXX, in a speech bubble"
            />
          </div>
          <figure className="hidden flex-col items-center xl:flex">
            <DinoFrame src={SCREENS.connect} alt="Settings › Connect on the 1.69: his network, address and IP" className="[--sw:150px]" />
            <figcaption className="mt-3 max-w-[26ch] text-center text-[13px] leading-normal text-gray-600">
              <b className="text-gray-900">Settings › Connect</b> shows his address once he's online.
            </figcaption>
          </figure>
        </div>
      </div>
    </Sec>
  );
}

// ------------------------------------------------------------------ 4 touch, 5 web, 7 voice: pointer cards

function Pointer({
  art,
  title,
  body,
  cta,
  href,
  acc,
}: {
  art: ReactNode;
  title: string;
  body: ReactNode;
  cta: string;
  href: string;
  acc?: boolean;
}) {
  return (
    <div className="vb-pointer">
      <div className="art">{art}</div>
      <div>
        <h3>{title}</h3>
        <p>{body}</p>
        <VbLink href={href} className={cn("vb-cta mt-2.5", acc ? "vb-cta-acc" : "vb-cta-dark")}>
          {cta} <ArrowRight aria-hidden="true" />
        </VbLink>
      </div>
    </div>
  );
}

function Touch({ filter, still }: { filter: Filter; still: boolean }) {
  const side = filter === "cores3" || filter === "stackchan";
  return (
    <Sec id="touch" num={4} title="The touch screen" className={cn(!fits(filter, TOUCH_BOARDS) && "hidden")}>
      <Pointer
        art={side ? <StackChanArt anim={still ? false : undefined} label="" /> : <Lcd169Art plates anim={still ? false : undefined} label="" />}
        title="It has its own page."
        body="Gestures, the quick dock, the scene, mood and light sheets, the settings pages, and the sideways layout on CoreS3 and StackChan."
        cta="Open the touch screen page"
        href="/vizbot/touch"
      />
    </Sec>
  );
}

function WebPage() {
  return (
    <Sec id="web" num={5} title="His web page">
      <p className="vb-lead mt-2">
        Open <Code>http://vizbot-xxxx.local</Code> from anything on the same Wi‑Fi. It does everything the touch screen
        does, plus the things that need typing.
      </p>
      <Pointer
        art={<img src={WEB_FULL.src} width={170} height={224} alt="" loading="lazy" className="h-full w-auto rounded-md bg-[#e8e4dc]" />}
        title="Every card, with screenshots."
        body="Every card on his web page: faces, personality, the light show, bedtime, sounds, weather, Wi‑Fi, a WLED sign, and StackChan's head and voice."
        cta="Open the web page guide"
        href="/vizbot/web"
      />
    </Sec>
  );
}

function Sleep({ filter }: { filter: Filter }) {
  return (
    <Sec id="sleep" num={6} title="Bedtime" className={cn(!fits(filter, SLEEP_BOARDS) && "hidden")}>
      <p className="vb-lead mt-2">He sleeps from 23:00 to 08:00. Eyes shut, a Zzz, no chirps or sayings.</p>
      <Applies boards={SLEEP_BOARDS} />
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_220px]">
        <ul className="vb-bl">
          {SLEEP_NOTES.map((n) => (
            <li key={n}>
              <Rich text={n} />
            </li>
          ))}
        </ul>
        <SlotMedia id="info169Sleep" className="mx-auto mt-4 w-full max-w-[260px]" />
      </div>
    </Sec>
  );
}

function Voice({ filter, still }: { filter: Filter; still: boolean }) {
  return (
    <Sec id="voice" num={7} title="Talk to StackChan" className={cn(!fits(filter, ["stackchan"]) && "hidden")}>
      <Applies boards={["stackchan"]} />
      <Pointer
        art={<StackChanArt mood="listen" tilt={-5} hl={["front"]} anim={still ? false : undefined} label="" />}
        title="He can talk. It takes a Mac."
        body="Tap the front of his head and ask anything. You need a Mac on the same Wi‑Fi and an install link from Kevin."
        cta="Set up voice"
        href="/vizbot/voice"
        acc
      />
    </Sec>
  );
}

// ------------------------------------------------------------------ 8 update

function Update({ filter }: { filter: Filter }) {
  const board: BoardId = filter === "all" || filter === "vizmini" || filter === "lcd13" ? "lcd169" : filter;
  const ota = otaFileName(BOARD_BY_ID[board], DOC_VERSION);
  const steps = UPDATE_STEPS.filter((s) => !s.startsWith("**StackChan:**") || fits(filter, ["stackchan"]));
  return (
    <Sec id="update" num={8} title="Updating">
      <p className="vb-lead mt-2">
        Kevin sends updates for you to the bots he gave away. To do it yourself, it's one file and about two minutes.
        Wi‑Fi and settings survive it.
      </p>
      <div className="mt-4 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="grid gap-2.5">
            {steps.map((s, i) => (
              <Step key={i} n={i + 1}>
                <Rich text={s} slots={{ ota: <Code>{ota}</Code> }} />
              </Step>
            ))}
          </div>
          <Note icon={<Info />}>
            <b>After 3.13.1 his address changes</b> to his own name, like <Code>vizbot-73b8.local</Code>. Look it up in
            Settings › Connect.
          </Note>
          <Note icon={<Download />}>
            <b>First time on this board?</b> The first install is over USB with the <Code>-factory.bin</Code>. See{" "}
            <VbLink href="/vizbot/releases#usb" className={linkCls}>
              First install over USB
            </VbLink>{" "}
            on the updates page.
          </Note>
        </div>
        <div className="grid min-w-0 gap-3.5">
          <FilenameAnatomy board={board} version={DOC_VERSION} />
          <TokenList highlight={filter === "all" ? undefined : filter} />
        </div>
      </div>
    </Sec>
  );
}

// ------------------------------------------------------------------ 9 boards

function BoardNotes({ filter }: { filter: Filter }) {
  const boards = GUIDE_BOARDS.filter((id) => fits(filter, [id])).map((id) => BOARD_BY_ID[id]);
  return (
    <Sec id="boards" num={9} title="Board notes">
      <p className="vb-lead mt-2">What's different on each one.</p>
      <div className="mt-4 grid items-start gap-3.5 md:grid-cols-2">
        {boards.map((b) => (
          <article key={b.id} id={`board-${b.id}`} className={cn("vb-bnote", sectionCls)}>
            <div className="hd">
              <span className="gl" aria-hidden="true">
                <BotGlyph id={GLYPH[b.id]} />
              </span>
              <div>
                <h3>{b.short}</h3>
                <p>{b.sub}</p>
              </div>
            </div>
            <ul className="vb-bl">
              {b.notes.map((n) => (
                <li key={n}>
                  <Rich text={n} />
                </li>
              ))}
            </ul>
            {b.maker ? (
              <details className="vb-maker">
                <summary>
                  {b.maker.title}
                  <ChevronDown className="vb-chev h-4 w-4 flex-none" aria-hidden="true" />
                </summary>
                <p>
                  <Rich text={b.maker.body} />
                </p>
              </details>
            ) : null}
          </article>
        ))}
        {filter === "all" ? (
          <article id="board-vizmini" className={cn("vb-bnote vb-mininote", sectionCls)}>
            <div className="hd">
              <span className="gl" aria-hidden="true">
                <BotGlyph id="mini" />
              </span>
              <div>
                <h3>Have a vizMini?</h3>
                <p>The little yeti. Only three exist.</p>
              </div>
            </div>
            <ul className="vb-bl">
              {VIZMINI_NOTE.map((n) => (
                <li key={n}>
                  <Rich text={n} />
                </li>
              ))}
            </ul>
          </article>
        ) : null}
      </div>
    </Sec>
  );
}

// ------------------------------------------------------------------ 10 help

function Help({ filter }: { filter: Filter }) {
  const fixes = FIXES.filter((f) => fits(filter, f.boards));
  return (
    <Sec id="help" num={10} title="Fixes">
      <div className="mt-[18px] grid items-start gap-2 md:grid-cols-2 md:gap-3">
        {fixes.map((f, i) => (
          <details key={f.title} open={i === 0} className="vb-fix">
            <summary>
              <h3>{f.title}</h3>
              <ChevronDown className="vb-chev h-4 w-4 flex-none text-gray-600" aria-hidden="true" />
            </summary>
            <p>
              <Rich text={f.body} />
            </p>
          </details>
        ))}
      </div>
      <div className="vb-stuck">
        <p>
          <b>Still stuck?</b> Text Kevin a photo of the screen.
        </p>
        <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer" className={cn(linkCls, "inline-flex min-h-11 items-center text-sm")}>
          Found a bug in the code? GitHub issues <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </Sec>
  );
}

// ------------------------------------------------------------------ page

export default function VizBotGuide() {
  const [filter, setFilter] = useState<Filter>("all");
  const still = useReducedMotion();
  const items = visibleToc(TOC, filter);
  const active = useActiveSection(items, filter);
  useHashScroll();
  const cur = filter === "all" ? null : BOARD_BY_ID[filter];

  return (
    <>
      <SEO />
      <VizBotShell>
        <DocHero
          eyebrow={`user guide · firmware ${DOC_VERSION}`}
          title="Getting along with vizBot."
          lead="You got a vizBot. Here's how to turn him on, get him online and fix what's off."
          quick={[
            { t: "New here?", d: "Find yours, then get him online.", href: "which", n: 1 },
            { t: "Updating?", d: "One file, two minutes.", href: "update", n: 8 },
            { t: "Stuck?", d: "Common problems, plain fixes.", href: "help", n: 10 },
          ]}
        />
        <JumpBar items={items} active={active} />
        <div className="mt-2 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
          <Toc
            items={items}
            active={active}
            label="Guide sections"
            footer={
              <>
                <div className="vb-toc-side" aria-live="polite">
                  <b>Showing: {cur ? cur.short : "every bot"}</b>
                  <span>
                    {cur ? (
                      <>
                        Notes for the other bots are hidden.{" "}
                        <a
                          href="#which"
                          className={linkCls}
                          onClick={(e) => {
                            e.preventDefault();
                            goTo("which");
                          }}
                        >
                          Change
                        </a>
                      </>
                    ) : (
                      "Pick yours in step 1 and the guide hides what doesn't apply."
                    )}
                  </span>
                </div>
                <VbLink href="/vizbot/releases" className="vb-cta vb-cta-dark mt-3 w-full justify-between">
                  Updates <Download className="text-[#FFD23F]" aria-hidden="true" />
                </VbLink>
                <p className="mx-2 mt-3.5 text-[13px] leading-normal text-gray-600">
                  <b className="text-gray-900">Still stuck?</b> Text Kevin a photo of the screen.
                </p>
              </>
            }
          />
          <div className="min-w-0">
            <Which filter={filter} setFilter={setFilter} still={still} />
            <Power filter={filter} still={still} />
            <Setup filter={filter} still={still} />
            <Touch filter={filter} still={still} />
            <WebPage />
            <Sleep filter={filter} />
            <Voice filter={filter} still={still} />
            <Update filter={filter} />
            <BoardNotes filter={filter} />
            <Help filter={filter} />
          </div>
        </div>
      </VizBotShell>
    </>
  );
}
