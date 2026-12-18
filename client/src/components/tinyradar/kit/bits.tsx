// Small pieces the tinyradar pages share: the Settings breadcrumb,
// screenshots and the photo/clip placeholder. FixList and SubHead are also
// used by the tinyfun pages.

import type { ReactNode } from "react";
import { Rich } from "@/components/vizbot/bits";
import { HOST, SLOTS, type Img, type Slot } from "@/content/tinyradar";
import { cn } from "@/lib/utils";

export function Num({ n, sm = false }: { n: ReactNode; sm?: boolean }) {
  return (
    <span className={cn("tr-num", sm && "sm")} aria-hidden="true">
      {n}
    </span>
  );
}

export function SubHead({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <h3 id={id} className={cn("mb-3 mt-10 scroll-mt-32 font-slackey text-[18px] font-normal leading-tight md:text-[19px] lg:scroll-mt-24", className)}>
      {children}
    </h3>
  );
}

/** "tinyradar.local › Settings › Light ring", as one element. */
export function Crumb({ path, host = true }: { path: string[]; host?: boolean }) {
  const parts = host ? [HOST, ...path] : path;
  return (
    <span className="tr-crumb">
      {parts.map((p, i) => (
        <span key={p}>
          {i ? <i aria-hidden="true">› </i> : null}
          {p}
        </span>
      ))}
    </span>
  );
}

/** A capture of the radar's own page, with a thin ink border. */
export function Shot({ img, caption, className, children }: { img: Img; caption?: ReactNode; className?: string; children?: ReactNode }) {
  return (
    <figure className={cn("tr-shot", className)}>
      <div className="relative">
        <img src={img.src} width={img.w} height={img.h} alt={img.alt} loading="lazy" decoding="async" />
        {children}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/** True once SLOTS[id] has a file. In dev, empty slots show too, as marked boxes. */
export function showSlot(id: keyof typeof SLOTS): boolean {
  return Boolean(SLOTS[id].src) || import.meta.env.DEV;
}

/** A photo or clip that's still to come: a marked box in dev until SLOTS[id].src is set, nothing in production. */
/** `ratio: null` leaves the shape to `className`. */
export function Media({ id, className, ratio }: { id: keyof typeof SLOTS; className?: string; ratio?: string | null }) {
  const s: Slot = SLOTS[id];
  if (!showSlot(id)) return null;
  const style = ratio === null ? undefined : { aspectRatio: ratio ?? `${s.w} / ${s.h}` };
  if (s.src) {
    return s.kind === "clip" ? (
      <video
        src={s.src}
        poster={s.poster}
        aria-label={s.alt}
        className={cn("block w-full rounded-xl border-[1.5px] border-[#0a0a0a] bg-black object-cover", className)}
        style={style}
        muted
        loop
        playsInline
        autoPlay
        controls
        preload="metadata"
      />
    ) : (
      <img
        src={s.src}
        alt={s.alt}
        loading="lazy"
        className={cn("block w-full rounded-xl border-[1.5px] border-[#0a0a0a] object-cover", className)}
        style={style}
      />
    );
  }
  // the comps' green dashed slot (docs/comps/tinyradar-section/kit.css .slot)
  return (
    <div className={cn("slot", className)} style={style} role="note" aria-label={`Coming soon: ${s.alt}`}>
      <b>{s.kind === "clip" ? "Clip to shoot" : "Photo to shoot"}</b>
      {s.what}
      <code>SLOTS.{id}</code>
    </div>
  );
}

/** Question and answer, two lines at most. */
export function FixList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <dl className="m-0 grid gap-2.5">
      {items.map((f) => (
        <div key={f.q} className="rounded-xl border border-gray-200 bg-white px-4 py-3">
          <dt className="text-[15px] font-bold text-gray-900">{f.q}</dt>
          <dd className="m-0 mt-0.5 text-[14.5px] leading-relaxed text-gray-700">
            <Rich text={f.a} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
