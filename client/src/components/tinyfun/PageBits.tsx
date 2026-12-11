// Pieces the tinyfun pages share: the sticky jump bar, numbered steps, the
// update band and the "for the curious" link cards.

import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { NumBadge, Rich, VbLink } from "@/components/vizbot/bits";

// ------------------------------------------------------------------ jump bar

/** Sticky under the site header. Marks the section you're reading. */
export function JumpBar({ items }: { items: { id: string; label: string }[] }) {
  const [on, setOn] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = items.find((i) => seen.get(i.id));
        if (first) setOn(first.id);
      },
      { rootMargin: "-140px 0px -55% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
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
              <i className="grid h-5 w-5 place-items-center rounded-full border border-gray-300 text-[11px] not-italic">{i + 1}</i>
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

export function UpdateBand({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border-[1.5px] border-[#0a0a0a] bg-[var(--vb-yellow)] p-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
      <div>
        <p className="m-0 font-slackey text-[22px] leading-tight md:text-[26px]">{title}</p>
        <p className="m-0 mt-1 text-[15px] text-[#1a2e05]">{text}</p>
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
      <div className={cn("grid gap-3", links.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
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
