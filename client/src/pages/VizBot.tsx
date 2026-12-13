import { ArrowDown, ArrowRight } from "lucide-react";
import { SEO } from "@/components/global/SEO";
import { VizBotShell, useHashScroll } from "@/components/vizbot/VizBotShell";
import { Rich, VbLink } from "@/components/vizbot/bits";
import { BotGlyph, Lcd169Art } from "@/components/vizbot/BotArt";
import {
  BedtimeToy,
  BotHub,
  Deeper,
  FacePicker,
  HeroClip,
  JumpChips,
  LatestBand,
  MoodFamily,
  PartyToy,
  Shot,
  SlotMedia,
  TapClip,
  useReducedMotion,
} from "@/components/vizbot/Overview";
import { FACE, HERO, JUMP, ONE_OFF, PARTY, PENDANT, SLEEP, TOGETHER, VOICE } from "@/content/vizbot-overview";
import { DOC_VERSION, REPO_URL } from "@/content/vizbot";
import { splitReleases, useVizbotReleases, versionOf } from "@/lib/vizbot";

// vizBot overview: one face, four bodies. Design: docs/comps/vizbot-section/
// comp.html (spec.md §2.1). Words: content/vizbot-overview.ts.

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

function Stats({ items }: { items: [string, string][] }) {
  return (
    <div className="vb-stats">
      {items.map(([n, l]) => (
        <span key={l} className="vb-stat">
          {n ? <b>{n}</b> : null}
          {l}
        </span>
      ))}
    </div>
  );
}

function Hero() {
  const { data } = useVizbotReleases();
  const { latest } = splitReleases(data);
  const version = latest ? versionOf(latest) : DOC_VERSION;
  return (
    <section className="vb-stage vb-dk vb-hero" id="top" aria-labelledby="vb-h1">
      <div className="vb-glow" style={{ width: 440, height: 340, left: -140, top: -80, background: "#FFD23F", opacity: 0.16 }} />
      <div className="vb-glow" style={{ width: 420, height: 320, right: -120, top: 60, background: "#7646e8", opacity: 0.36 }} />
      <div className="vb-glow" style={{ width: 520, height: 260, left: "20%", bottom: -160, background: "#3DDC84", opacity: 0.12 }} />
      <div className="vb-hero-top">
        <div>
          <p className="vb-eyebrow">
            <span className="vb-nw">{HERO.eyebrow[0]}</span> <span className="vb-nw wide">{HERO.eyebrow[1]}</span>{" "}
            <span className="vb-nw">v{version}</span>
          </p>
          <h1 id="vb-h1">{HERO.title}</h1>
          <p className="vb-lead">{HERO.lead}</p>
          <div className="vb-hero-cta">
            <a className="vb-cta vb-cta-acc" href="#family">
              <ArrowDown aria-hidden="true" />
              Meet the family
            </a>
            <VbLink className="vb-cta vb-cta-ghost" href="/vizbot/guide">
              Got one? Start here
            </VbLink>
          </div>
          <div className="vb-hero-sub">
            <VbLink className="vb-link-dk" href="/builds/vizbot">
              How he got built <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </VbLink>
            <small>
              <span className="vb-nw">{HERO.licence[0]}</span> <span className="vb-nw">{HERO.licence[1]}</span>{" "}
              <a className="vb-nw" href={REPO_URL} target="_blank" rel="noopener noreferrer">
                {HERO.licence[2]}
              </a>
            </small>
          </div>
          <p className="vb-hstats">
            {HERO.stats.map(([n, l]) => (
              <span key={l}>
                <b>{n}</b> {l}
              </span>
            ))}
          </p>
        </div>
        <HeroClip m={HERO.video} />
      </div>

      <div className="vb-fam" id="family" aria-labelledby="vb-h-family">
        <MoodFamily
          head={
            <>
              <p className="vb-eyebrow">the family</p>
              <h2 className="vb-h-sec mt-1.5" id="vb-h-family">
                One face, four bodies.
              </h2>
              <p className="vb-lead">What changes is the screen, the sensors and what's bolted on.</p>
            </>
          }
        />
        <VbLink className="vb-oneoff" href={ONE_OFF.href}>
          <img src={ONE_OFF.img} alt="" loading="lazy" />
          <span>
            <Rich text={ONE_OFF.text} />
          </span>
          <ArrowRight className="arr" aria-hidden="true" />
        </VbLink>
      </div>
    </section>
  );
}

function FaceSection() {
  return (
    <section className="vb-sec" id="face" aria-labelledby="vb-h-face">
      <div className="vb-spread txt-first">
        <div className="media">
          <FacePicker />
        </div>
        <div>
          <p className="vb-eyebrow">{FACE.eyebrow}</p>
          <h2 id="vb-h-face">{FACE.title}</h2>
          <p className="vb-lead">{FACE.lead}</p>
          <Bullets items={FACE.bullets} />
          <p className="vb-note">
            <span className="k">how</span>
            <span>{FACE.how}</span>
          </p>
        </div>
      </div>
      <figure className="vb-ph vb-eyes-ph">
        <img src={FACE.photo.src} width={FACE.photo.w} height={FACE.photo.h} alt={FACE.photo.alt} loading="lazy" />
        <figcaption>{FACE.photo.caption}</figcaption>
      </figure>
    </section>
  );
}

function PartySection() {
  return (
    <section className="vb-sec vb-stage vb-dk vb-party" id="party" aria-labelledby="vb-h-party">
      <div className="vb-glow" style={{ width: 380, height: 320, right: -80, top: -90, background: "#ff5a2a", opacity: 0.26 }} />
      <div className="vb-glow" style={{ width: 360, height: 260, left: -90, bottom: -110, background: "#7646e8", opacity: 0.34 }} />
      <div className="vb-party-grid">
        <div>
          <p className="vb-eyebrow">{PARTY.eyebrow}</p>
          <h2 className="vb-h-sec mt-1.5" id="vb-h-party">
            {PARTY.title}
          </h2>
          <p className="vb-lead mt-2.5">{PARTY.lead}</p>
          <h3>{PARTY.sub}</h3>
          <p>{PARTY.body}</p>
          <Bullets items={PARTY.bullets} />
          <Stats items={PARTY.stats} />
        </div>
        <PartyToy />
      </div>
      <div className="vb-pstrip">
        {PARTY.shots.map((s) => (
          <Shot key={s.src} src={s.src} alt={s.alt} caption={s.caption} />
        ))}
        <SlotMedia id="partyClip" ratio={null} />
      </div>
    </section>
  );
}

function VoiceSection() {
  return (
    <section className="vb-sec" id="voice" aria-labelledby="vb-h-voice">
      <div className="vb-spread flip">
        <div className="media vb-vmedia">
          <TapClip m={VOICE.video} />
          <div className="vb-vstrip">
            {VOICE.shots.map((s) => (
              <Shot key={s.src} src={s.src} alt={s.alt} caption={s.caption} />
            ))}
          </div>
        </div>
        <div className="vb-vbody">
          <p className="vb-eyebrow">
            <span className="vb-bchip mr-2">
              <BotGlyph id="stackchan" />
              StackChan
            </span>
            + a Mac
          </p>
          <h2 id="vb-h-voice">{VOICE.title}</h2>
          <p className="vb-lead">{VOICE.lead}</p>
          <Bullets items={VOICE.bullets} />
          <Stats items={VOICE.stats} />
          <p className="vb-note">
            <span className="k">in the lab</span>
            <span>{VOICE.lab}</span>
          </p>
          <div className="vb-cta-row">
            <VbLink className="vb-cta vb-cta-dark" href="/vizbot/voice">
              Set up voice <ArrowRight aria-hidden="true" />
            </VbLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function SleepSection() {
  return (
    <section className="vb-sec vb-stage vb-dk vb-nightst" id="sleep" aria-labelledby="vb-h-sleep">
      <div className="vb-glow" style={{ width: 360, height: 300, right: -60, top: -100, background: "#6366f1", opacity: 0.3 }} />
      <div className="vb-sleep-grid">
        <div>
          <p className="vb-eyebrow">
            <span className="vb-nw">{SLEEP.eyebrow[0]}</span> <span className="vb-nw">{SLEEP.eyebrow[1]}</span>
          </p>
          <h2 className="vb-h-sec mt-1.5" id="vb-h-sleep">
            {SLEEP.title}
          </h2>
          <p className="vb-lead mt-2.5">{SLEEP.lead}</p>
          <Bullets items={SLEEP.bullets} />
        </div>
        <BedtimeToy />
        <SlotMedia id="sleepFace" ratio="16 / 9" dark />
      </div>
    </section>
  );
}

function PendantSection() {
  const rm = useReducedMotion();
  return (
    <section className="vb-sec" id="pendant" aria-labelledby="vb-h-pendant">
      <div className="vb-spread">
        <div className="media vb-pmedia">
          <TapClip m={PENDANT.video} className="span2" />
          <figure className="vb-ph r43">
            <img src={PENDANT.glow.src} alt={PENDANT.glow.alt} loading="lazy" style={{ objectPosition: "50% 48%" }} />
            <figcaption>{PENDANT.glow.caption}</figcaption>
          </figure>
          <div className="vb-ptile">
            <Lcd169Art case="pendant" scene="plasma" anim={rm ? false : undefined} />
          </div>
        </div>
        <div>
          <p className="vb-eyebrow">
            <span className="vb-bchip mr-2">
              <BotGlyph id="pendant" />
              the 1.69
            </span>
            out and about
          </p>
          <h2 id="vb-h-pendant">{PENDANT.title}</h2>
          <p className="vb-lead">{PENDANT.lead}</p>
          <Bullets items={PENDANT.bullets} />
          <p className="mt-2.5">
            <VbLink className="vb-link" href="/vizbot/guide#boards">
              The 1.69 in the guide <ArrowRight aria-hidden="true" />
            </VbLink>
          </p>
        </div>
      </div>
    </section>
  );
}

function TogetherSection() {
  return (
    <section className="vb-sec" id="together" aria-labelledby="vb-h-together">
      <div className="mb-[18px]">
        <p className="vb-eyebrow">{TOGETHER.eyebrow}</p>
        <h2 className="vb-h-sec mt-1.5" id="vb-h-together">
          {TOGETHER.title}
        </h2>
        <p className="vb-lead mt-2">{TOGETHER.lead}</p>
      </div>
      <div className="vb-hub">
        <BotHub />
        <div className="vb-facts">
          {TOGETHER.facts.map((f, i) => (
            <article key={f.t} className="vb-fact">
              <span className="k" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{f.t}</h3>
              <p>{f.d}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="vb-stage vb-dk vb-vband">
        <div className="vb-glow" style={{ width: 340, height: 260, left: -90, bottom: -120, background: "#7646e8", opacity: 0.4 }} />
        <div>
          <p className="vb-eyebrow">{TOGETHER.band.eyebrow}</p>
          <h3>{TOGETHER.band.title}</h3>
          <p className="vb-lead">{TOGETHER.band.lead}</p>
        </div>
        <TapClip m={TOGETHER.band.video} />
      </div>
    </section>
  );
}

export default function VizBot() {
  useHashScroll();
  return (
    <>
      <SEO />
      <VizBotShell>
        <Hero />
        <JumpChips items={JUMP} />
        <FaceSection />
        <PartySection />
        <VoiceSection />
        <SleepSection />
        <PendantSection />
        <TogetherSection />
        <LatestBand />
        <Deeper />
      </VizBotShell>
    </>
  );
}
