// Doc-page pieces shared by /glizzy/build and /glizzy/help: hero, contents
// (scroll-tracked), the phone "Jump to" select, stacked tables, callouts, FPO
// slots and the fine print. Styles: glizzy.css ("doc pages") + each page's css.

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "wouter";

export interface TocItem {
  id: string;
  label: string;
}

/** The id of the section nearest the top of the viewport. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = ids.find((id) => seen.get(id));
        if (first) setActive(first);
        else if (els[0].getBoundingClientRect().top > 0) setActive(ids[0]); // back above the first one
      },
      { rootMargin: "-120px 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps
  return active;
}

export function Toc({ items }: { items: TocItem[] }) {
  const active = useActiveSection(items.map((i) => i.id));
  return (
    <nav className="toc" aria-label="On this page">
      <p>On this page</p>
      <ol>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function JumpSelect({ items }: { items: TocItem[] }) {
  return (
    <div className="jumpsel">
      <label htmlFor="gz-jump">Jump to</label>
      <select
        id="gz-jump"
        defaultValue=""
        onChange={(e) => {
          const el = document.getElementById(e.target.value);
          if (el) {
            el.scrollIntoView({ block: "start" });
            history.replaceState(null, "", `#${e.target.value}`);
          }
        }}
      >
        <option value="" disabled>
          Choose a section
        </option>
        {items.map((i) => (
          <option key={i.id} value={i.id}>
            {i.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Owner-facing "to be confirmed" marker: stays visible until the answer is in. */
export function Tbc({ children }: { children: ReactNode }) {
  return <span className="tbc">{children}</span>;
}

/** A photo or clip slot waiting for the shoot. */
export function Fpo({
  id,
  ratio,
  children,
  note,
  className = "",
  style,
}: {
  id: string;
  ratio: string;
  children: ReactNode;
  note?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`fpo ${className}`} style={style}>
      <b>
        {id} · {ratio}
      </b>
      <span>{children}</span>
      {note && <small>{note}</small>}
    </div>
  );
}

export function Callout({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="callout" style={style}>
      <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8v.2" />
      </svg>
      <span>{children}</span>
    </div>
  );
}

/** A table that stacks into label / value rows on phones (labels from the header). */
export function StackTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="tw">
      <table className="stack">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} data-l={head[j]}>
                  {/* one wrapper, so a phone's label / value grid sees two items; empty cells stay :empty */}
                  {c === "" || c == null ? null : <span>{c}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FinePrint({ extra }: { extra?: ReactNode }) {
  return (
    <footer className="fine">
      <div>
        <h3>The fine print</h3>
        <ul>
          <li>
            <b>Free for personal use.</b> No resale of firmware, boards with it on, or case files.
          </li>
          <li>
            <b>LiPo care.</b> Use a cell with protection, don't puncture or squash it, and don't leave it charging unattended.
          </li>
          <li>
            <b>No warranty.</b> A hobby project, provided as is. <Link href="/glizzy#terms">All terms</Link>
          </li>
        </ul>
      </div>
      <div>
        <h3>Stuck?</h3>
        <ul>{extra ?? <li><Link href="/glizzy/help">How to Glizzy</Link></li>}</ul>
      </div>
    </footer>
  );
}

export const icons = {
  cube: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5 12 12l8-4.5M12 12v9" />
    </svg>
  ),
  download: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" />
    </svg>
  ),
  external: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 5h5v5M19 5l-8 8M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4" />
    </svg>
  ),
};
