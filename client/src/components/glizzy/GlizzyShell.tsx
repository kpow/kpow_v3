// The Glizzy section wrapper. `.glizzy` scopes the section's tokens and atoms
// (glizzy.css): true black, cyan accent, Slackey / Roboto / Roboto Mono. It sits
// inside the site's Layout, which swaps the white card for a black one under
// /glizzy. Design: docs/comps/glizzy-section/ (spec.md, kit.css).

import { useEffect, useMemo, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { DOC_VERSION, useGlizzyManifest } from "@/lib/glizzy";
import { isFlashable } from "@/lib/glizzy-flasher-core";
import { Draw } from "./art";
import "./glizzy.css";

const TABS: { name: string; more?: string; href: string }[] = [
  { name: "overview", href: "/glizzy" },
  { name: "build", href: "/glizzy/build" },
  { name: "install", href: "/glizzy/install" },
  { name: "how to", more: " glizzy", href: "/glizzy/help" },
  { name: "contact", href: "/glizzy/contact" },
];

/** Ids of the boards this site can install today (live in the published manifest, with images). Empty while loading. */
export function useLiveBoards(): Set<string> {
  const { data } = useGlizzyManifest();
  return useMemo(() => new Set(data?.boards.filter(isFlashable).map((b) => b.id)), [data]);
}

/** True once the published manifest offers the 1.75C. False while loading. */
export function useMedallionLive(): boolean {
  return useLiveBoards().has("glizzy175");
}

const SHORT: Record<string, string> = { glizzy128: "pendant", glizzy169: "1.69", glizzy175: "medallion" };

/** Version, then what it runs on: one live board by name, several by count. */
function VersionChip() {
  const { data } = useGlizzyManifest();
  const live = Array.from(useLiveBoards());
  const which = live.length > 1 ? `${live.length} boards` : (SHORT[live[0]] ?? "firmware");
  return (
    <Link href="/glizzy/install" className="chip-fw">
      <i aria-hidden="true" />
      {`${data?.version ?? DOC_VERSION} · ${which}`}
    </Link>
  );
}

function SubNav() {
  const [location] = useLocation();
  const path = location.replace(/\/+$/, "") || "/";
  return (
    <nav className="subnav" aria-label="Glizzy">
      <Link href="/glizzy" className="brand">
        <Draw kind="mark" />
        <b>Glizzy</b>
      </Link>
      <div className="tabs">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} aria-current={path === t.href ? "page" : undefined}>
            {t.name}
            {t.more ? <span className="more">{t.more}</span> : null}
          </Link>
        ))}
      </div>
      <VersionChip />
    </nav>
  );
}

export function GlizzyShell({ children }: { children: ReactNode }) {
  return (
    <div className="glizzy">
      <p className="wip" role="note">
        <b>Work in progress.</b> Use at your own risk :)
      </p>
      <SubNav />
      {children}
    </div>
  );
}

/**
 * Scroll to location.hash once the target exists (the site's ScrollToTop jumps
 * to 0 on every route change). Opens a <details> target.
 */
export function useHashScroll(ready: unknown = true) {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      if (el instanceof HTMLDetailsElement) el.open = true;
      el.scrollIntoView({ block: "start" });
    }, 60);
    return () => window.clearTimeout(t);
  }, [ready]);
}
