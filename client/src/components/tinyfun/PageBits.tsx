// Pieces the tinyfun pages share: the sticky jump bar, numbered steps, the
// update band and the "for the curious" link cards.

import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { NumBadge, Rich, VbLink } from "@/components/vizbot/bits";

// ------------------------------------------------------------------ jump bar

/** Sticky under the site header. Marks the section you're reading. */
export function JumpBar({ items }: { items: { id: string; label: string; icon?: ReactNode }[] }) {
  const [on, setOn] = useState(items[0]?.id);
  useEffect(() => {
    // the last section whose top has passed just under the sticky bars
    let raf = 0;
    const pick = () => {
      raf = 0;
      let cur = items[0]?.id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= 160) cur = it.id;
      }
      // at the very bottom, the last section is the one you're reading
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = items[items.length - 1]?.id;
      setOn(cur);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(pick);
    };
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [items]);
  return (
    <nav aria-label="On this page" className="tf-jump sticky top-16 z-20 -mx-2 mb-2 mt-6 border-y border-gray-200 bg-white/95 px-2 py-2 backdrop-blur sm:-mx-4 sm:px-4">
      <ol className="m-0 flex list-none gap-1.5 overflow-x-auto p-0">
        {items.map((it, i) => (
          <li key={it.id} className="flex-none">
            <a
              href={`#${it.id}`}
              aria-current={on === it.id ? "true" : undefined}
              className="vb-focus inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white py-1 pl-1 pr-3 text-[13px] font-semibold text-gray-700 no-underline hover:border-gray-400"
            >
              <i className="grid h-5 w-5 place-items-center rounded-full border border-gray-300 text-[11px] not-italic" aria-hidden={it.icon ? true : undefined}>
                {it.icon ?? i + 1}
              </i>
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// ------------------------------------------------------------------ steps

export function Steps({ steps, slots, className }: { steps: string[]; slots?: Record<string, ReactNode>; className?: string }) {
  return (
    <ol className={cn("m-0 grid list-none gap-3 p-0", className)}>
      {steps.map((s, i) => (
        <li key={i} className="flex items-start gap-3">
          <NumBadge n={i + 1} size={28} />
          <span className="pt-0.5 text-[16px] leading-normal text-gray-700">
            <Rich text={s} slots={slots} />
          </span>
        </li>
      ))}
    </ol>
  );
}

// ------------------------------------------------------------------ update band

/** `ink` is the body text colour on the accent fill (tinyfun's lime wants a green ink, vizMac's periwinkle a navy). */
export function UpdateBand({ title, text, href, cta, ink = "#1a2e05" }: { title: string; text: string; href: string; cta: string; ink?: string }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border-[1.5px] border-[#0a0a0a] bg-[var(--vb-yellow)] p-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
      <div>
        <p className="m-0 font-slackey text-[22px] leading-tight md:text-[26px]">{title}</p>
        <p className="m-0 mt-1 text-[15px]" style={{ color: ink }}>
          {text}
        </p>
      </div>
      <VbLink href={href} className="vb-btn vb-btn-dark flex-none">
        <span>{cta}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </VbLink>
    </div>
  );
}

// ------------------------------------------------------------------ link cards

export interface MoreLink {
  href: string;
  icon: ReactNode;
  t: string;
  d: string;
  /** A static page outside the React app: plain <a>, not wouter */
  plain?: boolean;
}

export function MoreLinks({ links, title = "For the curious" }: { links: MoreLink[]; title?: string }) {
  const cls =
    "vb-focus flex items-center gap-4 rounded-xl border border-gray-200 bg-white px-5 py-4 no-underline hover:border-gray-300 hover:bg-gray-50";
  const body = (c: MoreLink) => (
    <>
      <span className="grid h-[48px] w-[48px] flex-none place-items-center rounded-lg bg-[var(--vb-tint)]">{c.icon}</span>
      <span className="block">
        <span className="block text-[15px] font-bold text-gray-900">{c.t}</span>
        <span className="mt-0.5 block text-[13.5px] text-muted-foreground">{c.d}</span>
      </span>
      <ArrowRight className="ml-auto h-4 w-4 flex-none text-gray-400" />
    </>
  );
  return (
    <section className="mt-12 md:mt-14">
      <p className="vb-mono mb-3 text-[11.5px] font-medium uppercase tracking-[1.3px] text-gray-500">{title}</p>
      <div className={cn("grid gap-3", links.length >= 4 ? "md:grid-cols-2 lg:grid-cols-4" : links.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
        {links.map((c) =>
          c.plain ? (
            <a key={c.href} href={c.href} className={cls}>
              {body(c)}
            </a>
          ) : (
            <VbLink key={c.href} href={c.href} className={cls}>
              {body(c)}
            </VbLink>
          ),
        )}
      </div>
    </section>
  );
}
