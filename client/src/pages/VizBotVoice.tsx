import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeftRight, ArrowRight, ChevronDown, KeyRound, Laptop, Link2, MessageCircle, Mic, Moon, Sparkles, Wifi } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { VizBotShell, useHashScroll } from "@/components/vizbot/VizBotShell";
import { Rich, Step, VbLink } from "@/components/vizbot/bits";
import { DocHero, JumpBar, Toc, sectionCls, useActiveSection } from "@/components/vizbot/docs";
import { BotGlyph, StackChanArt, type FaceOpts, type StackChanPart } from "@/components/vizbot/BotArt";
import { Shot, SlotMedia, useReducedMotion } from "@/components/vizbot/Overview";
import { VIZBRAIN_PRIVACY, VIZBRAIN_README } from "@/content/vizbot";
import {
  IFS,
  LIMITS,
  NEED,
  PRIVACY,
  SAY,
  SAY_MORE,
  SOUND,
  START_STEPS,
  TALK_NOTES,
  VOICE_FIXES,
  VOICE_TOC,
  type NeedIcon,
} from "@/content/vizbot-voice";
import { cn } from "@/lib/utils";

// Talk to StackChan: setting up vizbrain on a Mac, how to talk to him, what to
// say, privacy and fixes. Design: docs/comps/vizbot-section/comp-voice.html
// (spec.md §2.3), words: content/vizbot-voice.ts. StackChan only, so no filter.

const M = "/images/vizbot/media/";

function Sec({ id, num, title, children }: { id: string; num: number; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`vb-h-${id}`} className={cn("vb-dsec", sectionCls)}>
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

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="vb-bl">
      {items.map((t) => (
        <li key={t}>
          <Rich text={t} />
        </li>
      ))}
    </ul>
  );
}

function More({ href, children }: { href: string; children: ReactNode }) {
  const ext = href.startsWith("http");
  return (
    <p className="mt-2">
      <VbLink href={href} className="vb-link" {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children} <ArrowRight aria-hidden="true" />
      </VbLink>
    </p>
  );
}

const NEED_ICON: Record<NeedIcon, ReactNode> = {
  mac: <Laptop />,
  bot: <BotGlyph id="stackchan" />,
  wifi: <Wifi />,
  link: <Link2 />,
  key: <KeyRound />,
};

// ------------------------------------------------------------------ the talk toy

type Zone = "front" | "back" | "top";

function TalkToy() {
  const rm = useReducedMotion();
  const [o, setO] = useState<FaceOpts & { tilt?: number; pan?: number }>({ mood: "idle" });
  const [chill, setChill] = useState(false);
  const [hl, setHl] = useState<Zone | null>(null);
  const [holding, setHolding] = useState(false);
  const [status, setStatus] = useState("Tap the front, wait for **Listening...**, then talk.");
  const timers = useRef<number[]>([]);
  const hold = useRef<number>();
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(
    () => () => {
      clear();
      window.clearTimeout(hold.current);
    },
    [],
  );

  const front = () => {
    clear();
    if (o.mood === "talk" || o.mood === "listen") {
      setO({ mood: "idle" });
      setStatus("**Stopped.** A tap on the front ends his answer.");
      return;
    }
    setO({ mood: "listen", tilt: -6 });
    setStatus("**Listening...** Talk now. He stops listening when you do.");
    if (rm) return;
    later(2600, () => {
      setO({ mood: "talk", say: "Blue light scatters most." });
      setStatus("**Answering** in his own voice, mouth moving. Tap the front to stop him.");
    });
    later(6200, () => {
      setO({ mood: "idle" });
      setStatus("Done. Tap the front to ask again.");
    });
  };
  const back = () => {
    clear();
    setStatus("**No no no.** A tap on the back makes him shake his head.");
    if (rm) {
      setO({ mood: "idle" });
      return;
    }
    [-1.6, 1.6, -1.2, 1.2, -0.6, 0].forEach((p, i) => later(i * 170, () => setO({ mood: "idle", pan: p })));
  };
  const startHold = () => {
    if (hold.current) return;
    setHolding(true);
    hold.current = window.setTimeout(() => {
      hold.current = undefined;
      setHolding(false);
      clear();
      setO({ mood: "idle" });
      setChill((c) => {
        setStatus(
          !c
            ? "**Chill mode.** No greetings, no walk-in photos. Hold the top again to end it."
            : "**Chill mode off.** He'll say hello when you walk in.",
        );
        return !c;
      });
    }, 2000);
  };
  const endHold = () => {
    if (!hold.current) return;
    window.clearTimeout(hold.current);
    hold.current = undefined;
    setHolding(false);
    setStatus("Keep holding: chill mode takes **2 seconds**.");
  };

  const parts: StackChanPart[] = hl ? [hl] : [];
  const zoneProps = (z: Zone) => ({
    onPointerEnter: () => setHl(z),
    onPointerLeave: () => setHl(null),
    onFocus: () => setHl(z),
    onBlur: () => {
      setHl(null);
      if (z === "top") endHold();
    },
  });
  const drawn = chill ? { mood: "chill" as const, leds: "#7AA2FF" } : { ...o, leds: undefined };
  const label = `Drawing: StackChan, ${chill ? "in chill mode" : o.mood === "listen" ? "listening" : o.mood === "talk" ? "answering" : "awake"}. His head reacts to the three buttons beside him`;

  return (
    <div className="vb-talkbox">
      <div className="bot">
        <StackChanArt {...drawn} hl={parts} anim={rm ? false : undefined} label={label} />
      </div>
      <div className="ctl">
        <p className="k" id="vb-zones-l">
          his head
        </p>
        <div role="group" aria-labelledby="vb-zones-l" className="grid gap-2">
          <button type="button" className="vb-zone" onClick={front} {...zoneProps("front")}>
            <span className="zi" aria-hidden="true">
              <Mic />
            </span>
            <span>
              <b>Tap the front</b>
              <small>he listens, up to 12 s</small>
            </span>
          </button>
          <button type="button" className="vb-zone" onClick={back} {...zoneProps("back")}>
            <span className="zi" aria-hidden="true">
              <ArrowLeftRight />
            </span>
            <span>
              <b>Tap the back</b>
              <small>he shakes his head</small>
            </span>
          </button>
          <button
            type="button"
            className={cn("vb-zone", holding && "holding")}
            aria-pressed={chill}
            {...zoneProps("top")}
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerCancel={endHold}
            onPointerLeave={() => {
              setHl(null);
              endHold();
            }}
            onKeyDown={(e) => {
              if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                e.preventDefault();
                startHold();
              }
            }}
            onKeyUp={(e) => {
              if (e.key === " " || e.key === "Enter") endHold();
            }}
            onClick={(e) => e.preventDefault()}
          >
            <span className="zi" aria-hidden="true">
              <Moon />
            </span>
            <span>
              <b>Hold the top 2 s</b>
              <small>chill mode, no greetings</small>
            </span>
            <i className="fill" aria-hidden="true" />
          </button>
        </div>
        <p className="tstatus" aria-live="polite">
          <Rich text={status} />
        </p>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ page

export default function VizBotVoice() {
  const active = useActiveSection(VOICE_TOC);
  const rm = useReducedMotion();
  useHashScroll();
  return (
    <>
      <SEO />
      <VizBotShell>
        <DocHero
          eyebrow="voice · StackChan · vizbrain 1.4.0"
          title="Talk to StackChan."
          lead="Tap the front of his head and ask. The thinking happens on a Mac on your Wi‑Fi."
          quick={[
            { t: "Setting up?", d: "About 20 minutes, mostly downloads.", href: "start", n: 2 },
            { t: "What can I say?", d: "Starters, his lights, your music.", href: "say", n: 4 },
            { t: "He didn't answer", d: "What he said, and the fix.", href: "help", n: 8 },
          ]}
        />
        <JumpBar items={VOICE_TOC} active={active} />
        <div className="mt-2 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
          <Toc
            items={VOICE_TOC}
            active={active}
            label="Voice sections"
            footer={
              <>
                <div className="vb-side-bot">
                  <StackChanArt mood="talk" say="" anim={rm ? false : undefined} label="" />
                </div>
                <p className="mx-2 mt-3.5 text-[13px] leading-normal text-gray-600">
                  <b className="text-gray-900">StackChan only.</b> The other bots have no mic or speaker for this.
                </p>
              </>
            }
          />
          <div className="min-w-0">
            <Sec id="need" num={1} title="What you need">
              <ul className="vb-need">
                {NEED.map((n) => (
                  <li key={n.t}>
                    <span className="ic" aria-hidden="true">
                      {NEED_ICON[n.icon]}
                    </span>
                    <span>
                      <b>{n.t}</b>
                      {n.d}
                    </span>
                  </li>
                ))}
              </ul>
            </Sec>

            <Sec id="start" num={2} title="Set it up">
              <p className="vb-lead mt-2">About 20 minutes, mostly downloads (about 1.2 GB).</p>
              <div className="mt-4 grid gap-2.5">
                {START_STEPS.map((s, i) => (
                  <Step key={i} n={i + 1}>
                    <Rich text={s} />
                  </Step>
                ))}
              </div>
              <div className="vb-callout acc">
                <span className="ic" aria-hidden="true">
                  <Sparkles />
                </span>
                <div>
                  <b>It starts by itself</b> every time you log in. Nothing to launch.
                </div>
              </div>
              <More href={VIZBRAIN_README}>Every step, in detail</More>
            </Sec>

            <Sec id="talk" num={3} title="How to talk">
              <p className="vb-lead mt-2">His head has three spots. Try them on the drawing.</p>
              <TalkToy />
              <Bullets items={TALK_NOTES} />
              <div className="vb-tshots">
                <Shot src={M + "voice-listen.jpg"} alt="StackChan's screen: his face with a Listening... bubble" caption="1 · listening" />
                <Shot src={M + "voice-speak.jpg"} alt="StackChan's screen: his face with his mouth open as he answers" caption="2 · answering" />
              </div>
            </Sec>

            <Sec id="say" num={4} title="Things to say">
              <p className="vb-lead mt-2">Say it your own way. These are starters.</p>
              <div className="vb-say">
                <dl>
                  {SAY.map((r) => (
                    <div key={r.k}>
                      <dt>{r.k}</dt>
                      <dd>
                        {r.q.map((q) => (
                          <q key={q}>{q}</q>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
                <details>
                  <summary>
                    More: forget, stop a routine
                    <ChevronDown className="vb-chev h-4 w-4 flex-none" aria-hidden="true" />
                  </summary>
                  <dl>
                    {SAY_MORE.map((r) => (
                      <div key={r.k}>
                        <dt>{r.k}</dt>
                        <dd>
                          {r.q.map((q) => (
                            <q key={q}>{q}</q>
                          ))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </div>
              <div className="vb-ifs">
                {IFS.map((f) => (
                  <div key={f.t}>
                    <span className="k">if you have</span>
                    <h3>{f.t}</h3>
                    <p className="q">{f.q}</p>
                    <p>{f.d}</p>
                  </div>
                ))}
              </div>
            </Sec>

            <Sec id="sound" num={5} title="His voice and a bigger speaker">
              <p className="vb-lead mt-2">
                Both live on the <b className="text-gray-900">Brain (voice)</b> card on his web page.
              </p>
              <Bullets items={SOUND} />
              <div className="mt-4 max-w-[560px]">
                <SlotMedia id="webBrainVoice" />
              </div>
              <More href="/vizbot/web#brain">The Brain card</More>
            </Sec>

            <Sec id="privacy" num={6} title="What leaves your house">
              <Bullets items={PRIVACY} />
              <More href={VIZBRAIN_PRIVACY}>The full privacy page</More>
            </Sec>

            <Sec id="limits" num={7} title="Limits">
              <Bullets items={LIMITS} />
            </Sec>

            <Sec id="help" num={8} title="If he doesn't answer">
              <p className="vb-lead mt-2">Start from what he said.</p>
              <div className="mt-4 grid gap-2">
                {VOICE_FIXES.map((f, i) => (
                  <details key={f.t} open={i === 0} className="vb-fix">
                    <summary>
                      <h3>{f.t}</h3>
                      <ChevronDown className="vb-chev h-4 w-4 flex-none text-gray-600" aria-hidden="true" />
                    </summary>
                    <p>
                      <Rich text={f.d} />
                    </p>
                  </details>
                ))}
              </div>
              <div className="vb-stuck">
                <p className="flex items-center gap-3">
                  <MessageCircle className="h-6 w-6 flex-none" aria-hidden="true" />
                  <span>
                    <b>Still stuck?</b> Text Kevin what he said.
                  </span>
                </p>
              </div>
            </Sec>
          </div>
        </div>
      </VizBotShell>
    </>
  );
}
