// The tinyradar doc kit (direction A, docs/comps/tinyradar-section/a-guide.html):
// the inline markup the content files use, the page hero with its rail, the
// sticky contents + phone "jump to", numbered sections, step lists with the
// screen beside each step, the "what the screen is saying" key, callouts and
// question-and-answer rows. Every device page is built from these.

import { Fragment, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, Info, TriangleAlert } from "lucide-react";
import { goTo, useActiveSection } from "@/components/vizbot/docs";
import { VbLink } from "@/components/vizbot/bits";
import { DEVICES, HEIGHT_BANDS, PICK, STILL_STUCK, type DeviceId, type Fix, type TocItem } from "@/content/tinyradar";
import { cn } from "@/lib/utils";
import { DeviceMark } from "./RadarArt";

/* ------------------------------------------------------------------ inline markup */

const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|«[^»]+»|\{[a-z]+\})/g;

/**
 * **bold**, `code`, [text](href), «a word the radar shows» and {slot}.
 * `rd`: the round radar's words (dark chip, green), else the touch screen's
 * (Nunito on the ticket's paper).
 */
export function Rich({ text, rd = false, slots }: { text: string; rd?: boolean; slots?: Record<string, ReactNode> }) {
  return (
    <>
      {text.split(TOKEN).map((p, i) => {
        if (!p) return null;
        if (p.startsWith("**")) return <b key={i}>{p.slice(2, -2)}</b>;
        if (p.startsWith("`")) return <code key={i}>{p.slice(1, -1)}</code>;
        if (p.startsWith("«")) return <Say key={i} rd={rd}>{p.slice(1, -1)}</Say>;
        if (p.startsWith("[")) {
          const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
          if (m)
            return (
              <VbLink key={i} href={m[2]} className="inl">
                {m[1]}
              </VbLink>
            );
        }
        if (p.startsWith("{") && slots) {
          const k = p.slice(1, -1);
          if (k in slots) return <Fragment key={i}>{slots[k]}</Fragment>;
        }
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

/** A word the radar itself shows. */
export function Say({ children, rd = false }: { children: ReactNode; rd?: boolean }) {
  return <span className={cn("say", rd && "rd")}>{children}</span>;
}

/* ------------------------------------------------------------------ hero */

export interface RailItem extends TocItem {
  sub: string;
}

/** H1, lead, a link to the other radar's page, an optional rail of steps, and a drawing. */
export function DocHero({
  title,
  lead,
  rd,
  other,
  rail,
  art,
  caption,
}: {
  title: string;
  lead: string;
  rd?: boolean;
  other?: { id: DeviceId; text: string; href: string; link: string };
  rail?: RailItem[];
  art: ReactNode;
  caption?: string;
}) {
  return (
    <header className="doc-hero">
      <div>
        <h1>{title}</h1>
        <p className="lead">
          <Rich text={lead} rd={rd} />
        </p>
        {other ? (
          <p className="other">
            <DeviceMark id={other.id} />
            {other.text}{" "}
            <Link href={other.href}>{other.link}</Link>
          </p>
        ) : null}
        {rail ? (
          <ol className="rail">
            {rail.map((r, i) => (
              <li key={r.id}>
                <a
                  href={`#${r.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(r.id);
                  }}
                >
                  <span className="num">{i + 1}</span>
                  <span>
                    <b>{r.name}</b>
                    <small>{r.sub}</small>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
      <figure className="hero-dev" style={{ margin: 0 }}>
        {art}
        {caption ? <p>{caption}</p> : null}
      </figure>
    </header>
  );
}

/* ------------------------------------------------------------------ contents + layout */

/** The sticky contents (wide) and "jump to" select (phones), then the sections. */
export function DocBody({ toc, label, children, side = true }: { toc: TocItem[]; label: string; children: ReactNode; side?: boolean }) {
  const active = useActiveSection(toc);
  return (
    <>
      <div className="jumpsel">
        <label htmlFor="tr-jump">Jump to</label>
        <select id="tr-jump" value={active} onChange={(e) => goTo(e.target.value)}>
          {toc.map((t, i) => (
            <option key={t.id} value={t.id}>
              {i + 1}. {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="doc">
        <nav className="toc" aria-label={label}>
          <p>{label}</p>
          <ol>
            {toc.map((t, i) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  aria-current={active === t.id ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(t.id);
                  }}
                >
                  <i>{i + 1}</i>
                  {t.name}
                </a>
              </li>
            ))}
          </ol>
          {side ? (
            <div className="side">
              <Rich text={STILL_STUCK} />
            </div>
          ) : null}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  );
}

/** One numbered section. */
export function DSec({ id, num, title, lead, rd, children }: { id: string; num: number; title: string; lead?: string; rd?: boolean; children?: ReactNode }) {
  return (
    <section className="dsec" id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>
        <span className="num">{num}</span>
        {title}
      </h2>
      {lead ? (
        <p className="lead">
          <Rich text={lead} rd={rd} />
        </p>
      ) : null}
      {children}
    </section>
  );
}

/** A smaller heading inside a section (may carry an old #anchor). */
export function Sub({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="sub">
      {children}
    </h3>
  );
}

/* ------------------------------------------------------------------ steps */

/** Steps with a picture beside each one (screen, phone or both). */
export function Steps({ items, rd }: { items: { t: string; alt?: string; v?: ReactNode }[]; rd?: boolean }) {
  return (
    <ol className="steps">
      {items.map((s, i) => (
        <li key={i} className="step">
          <p className="step-t">
            <span>
              <Rich text={s.t} rd={rd} />
              {s.alt ? (
                <span className="alt">
                  <Rich text={s.alt} rd={rd} />
                </span>
              ) : null}
            </span>
          </p>
          {s.v ? (
            <div className="step-v" aria-hidden="true">
              {s.v}
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** A plain numbered list, at most five short steps. */
export function Ol({ items, rd, slots }: { items: readonly string[]; rd?: boolean; slots?: Record<string, ReactNode> }) {
  return (
    <ol className="ol">
      {items.map((s, i) => (
        <li key={i}>
          <span>
            <Rich text={s} rd={rd} slots={slots} />
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Bullets with a green dot. */
export function Bl({ items, rd }: { items: readonly string[]; rd?: boolean }) {
  return (
    <ul className="bl">
      {items.map((s) => (
        <li key={s}>
          <Rich text={s} rd={rd} />
        </li>
      ))}
    </ul>
  );
}

/** "What the screen is saying": a small screen, the words it shows, what they mean. */
export function ScreenKey({ title, rows }: { title: string; rows: { art: ReactNode; say: ReactNode; v: ReactNode; bad?: boolean }[] }) {
  return (
    <div className="skey">
      <h3>{title}</h3>
      {rows.map((r, i) => (
        <div key={i} className={cn("skey-row", r.bad && "bad")}>
          {r.art}
          <p>
            {r.say}
            <br />
            {r.v}
          </p>
        </div>
      ))}
    </div>
  );
}

export function Callout({ children, warn = false, icon }: { children: ReactNode; warn?: boolean; icon?: ReactNode }) {
  return (
    <div className="callout" role="note">
      {icon ?? (warn ? <TriangleAlert aria-hidden="true" /> : <Info aria-hidden="true" />)}
      <p>{children}</p>
    </div>
  );
}

/** Question-and-answer rows. */
export function Fixes({ items, rd, ids }: { items: Fix[]; rd?: boolean; ids?: (string | undefined)[] }) {
  return (
    <dl className="fixes">
      {items.map((f, i) => (
        <div key={f.q} className="fix" id={ids?.[i]}>
          <dt>
            <Rich text={f.q} rd={rd} />
          </dt>
          <dd>
            <Rich text={f.a} rd={rd} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** "Next" cards at the end of a page. */
export function NextCards({ cards }: { cards: { href: string; t: string; d: string }[] }) {
  return (
    <div className="deep" style={{ marginTop: 48 }}>
      {cards.map((c) => (
        <VbLink key={c.href} href={c.href}>
          <ArrowRight aria-hidden="true" />
          <span>
            <b>{c.t}</b>
            <span>{c.d}</span>
          </span>
        </VbLink>
      ))}
    </div>
  );
}

/** The three pages of one radar, for its next cards. */
export function pagesOf(id: DeviceId) {
  const d = DEVICES[id];
  return {
    setup: { href: d.base, t: "Set it up", d: "Plug in, Wi-Fi, location." },
    use: { href: d.use, t: "Make it yours", d: id === "round" ? "The screen, looks, the light ring, sleep." : "The map, the ticket, themes, ships." },
    help: { href: d.help, t: "Something's off?", d: "Short answers to what usually goes wrong." },
    update: { href: d.update, t: "Updates", d: "The newest version and how to install it." },
  };
}

/** Plane colours: the height ramp both radars use. */
export function HeightKey({ dark = false }: { dark?: boolean }) {
  return (
    <div className={dark ? "key-dark" : "heights"}>
      <p className="heights-h">
        <Rich text={PICK.heights} />
      </p>
      <ol className="ramp" aria-label="Height in feet">
        {HEIGHT_BANDS.map((b) => (
          <li key={b.c} style={{ "--c": b.c } as React.CSSProperties}>
            <span className="tnum">{b.l}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
