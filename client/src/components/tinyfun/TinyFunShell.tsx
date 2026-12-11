// The tinyfun section wrapper, the sibling of TinyRadarShell. `.tinyfun`
// scopes the lime accent (tinyfun.css) and opts into vizBot's shared building
// blocks (vizbot.css). It sits inside the site's normal Layout card and adds
// the sub-nav: the picker, one tab per tinyfun, updates, then the build guide
// and the build log. The update chip goes to the update page of the tinyfun
// you're looking at (or last looked at), else to the chooser.

import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { BUILDLOG_URL, BUILD_URL, DEVICES, type DeviceId } from "@/content/tinyfun";
import { DeviceGlyph } from "./Keys";
import "../vizbot/vizbot.css";
import "./tinyfun.css";

/** `short` is the phone label: four tabs share 375px. */
const TABS: { name: string; short?: string; href: string; device?: DeviceId }[] = [
  { name: "tinyfun", href: "/tinyfun" },
  { name: "tinyfun 1.0", short: "1.0", href: "/tinyfun/1", device: "1" },
  { name: "tinyfun 2.0", short: "2.0", href: "/tinyfun/2", device: "2" },
  { name: "updates", href: "/tinyfun/update" },
];

const EXTRA = [
  { name: "build", href: BUILD_URL },
  { name: "build log", href: BUILDLOG_URL },
];

const KEY = "tf-device";

/** Which tinyfun this page is about, from the URL. */
export function deviceOfPath(path: string): DeviceId | null {
  const m = /^\/tinyfun\/([12])(\/|$)/.exec(path);
  return m ? (m[1] as DeviceId) : null;
}

/** Ids before the 1.0 / 2.0 names (Dec 2026): "3" = tinyfun 1.0, "5" = tinyfun 2.0. */
const OLD_IDS: Record<string, DeviceId> = { "3": "1", "5": "2" };

/** The tinyfun the visitor last looked at (set by the device pages). */
export function rememberedDevice(): DeviceId | null {
  try {
    let v = window.localStorage.getItem(KEY);
    if (v && OLD_IDS[v]) {
      // a return visitor from before the rename: move their pick over
      v = OLD_IDS[v];
      window.localStorage.setItem(KEY, v);
    }
    return v === "1" || v === "2" ? v : null;
  } catch {
    return null;
  }
}

export function rememberDevice(id: DeviceId) {
  try {
    window.localStorage.setItem(KEY, id);
  } catch {
    /* private mode: fine */
  }
}

export function Mark({ size = 22, className }: { size?: number; className?: string }) {
  return <span className={cn("tf-mark", className)} style={{ width: size, height: size * 1.25 }} aria-hidden="true" />;
}

function UpdateChip({ device }: { device: DeviceId | null }) {
  const href = device ? DEVICES[device].updatePath : "/tinyfun/update";
  return (
    <Link
      href={href}
      className="vb-mono vb-focus inline-flex items-center gap-[7px] whitespace-nowrap rounded-full border border-lime-200 bg-lime-50 px-[11px] py-1 text-xs font-medium text-lime-800 no-underline hover:bg-lime-100"
    >
      <span className="h-2 w-2 rounded-full bg-[var(--vb-yellow)] shadow-[0_0_0_1.5px_#0a0a0a]" aria-hidden="true" />
      {device === "2" ? (
        // no tinyfun 2.0 download yet, so no version to call "latest"
        "updates"
      ) : device === "1" ? (
        <>
          <span className="hidden sm:inline">update · </span>latest
        </>
      ) : (
        "updates"
      )}
    </Link>
  );
}

function Brand() {
  return (
    <Link href="/tinyfun" className="vb-focus flex items-center gap-2 rounded-md text-[#0a0a0a] no-underline">
      <Mark />
      <span className="font-slackey text-[22px] leading-none">tinyfun</span>
    </Link>
  );
}

function isOn(path: string, href: string) {
  if (href === "/tinyfun/update") return path.startsWith("/tinyfun") && path.endsWith("/update");
  if (href === "/tinyfun") return path === "/tinyfun";
  if (href === BUILD_URL) return path === BUILD_URL;
  return (path === href || path.startsWith(href + "/")) && !path.endsWith("/update");
}

function SubNav() {
  const [location] = useLocation();
  const path = location.replace(/\/+$/, "") || "/";
  const fromPath = deviceOfPath(path);
  const [remembered, setRemembered] = useState<DeviceId | null>(null);
  useEffect(() => setRemembered(rememberedDevice()), [path]);
  const device = fromPath ?? remembered;

  const tabs = TABS.map((t) => ({ ...t, on: isOn(path, t.href) }));
  const extras = EXTRA.map((e) => ({ ...e, on: isOn(path, e.href) }));

  return (
    <div className="mb-7 md:mb-9">
      {/* desktop */}
      <div className="hidden items-center justify-between gap-4 border-b border-gray-200 pb-3.5 lg:flex">
        <div className="flex items-center gap-6">
          <Brand />
          <nav aria-label="tinyfun" className="flex items-center gap-1">
            {tabs.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={t.on ? "page" : undefined}
                className={cn(
                  "vb-focus inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium no-underline",
                  t.on ? "bg-[#0a0a0a] text-white" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                )}
              >
                {t.device ? <DeviceGlyph id={t.device} className="h-3 w-[17px] opacity-80" /> : null}
                {t.name}
              </Link>
            ))}
            <span className="mx-1.5 h-5 w-px bg-gray-200" aria-hidden="true" />
            {extras.map((e) => (
              <Link
                key={e.href}
                href={e.href}
                aria-current={e.on ? "page" : undefined}
                className={cn(
                  "vb-focus inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium no-underline",
                  e.on ? "bg-[#0a0a0a] text-white" : "text-gray-500 hover:bg-gray-100 hover:text-gray-900",
                )}
              >
                {e.name}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>
        <UpdateChip device={device} />
      </div>
      {/* mobile */}
      <div className="lg:hidden">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Brand />
          <UpdateChip device={device} />
        </div>
        <nav aria-label="tinyfun" className="grid grid-cols-4 gap-[3px] rounded-[9px] bg-gray-100 p-[3px] md:max-w-[520px]">
          {tabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={t.on ? "page" : undefined}
              className={cn(
                "vb-focus whitespace-nowrap rounded-md px-1 py-[7px] text-center text-[13px] font-medium no-underline",
                t.on ? "bg-[#0a0a0a] text-white" : "text-gray-600",
              )}
            >
              {t.short ? (
                <>
                  <span className="sr-only">tinyfun </span>
                  {t.short}
                </>
              ) : (
                t.name
              )}
            </Link>
          ))}
        </nav>
        <div className="mt-1.5 flex justify-end gap-3 px-1">
          {extras.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              aria-current={e.on ? "page" : undefined}
              className={cn(
                "vb-focus inline-flex items-center gap-0.5 rounded text-[12.5px] font-medium no-underline",
                e.on ? "text-gray-900 underline" : "text-gray-500",
              )}
            >
              {e.name}
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TinyFunShell({ children }: { children: ReactNode }) {
  return (
    <div className="tinyfun mx-auto w-full max-w-6xl px-2 py-2 sm:px-4 sm:py-4">
      <SubNav />
      {children}
    </div>
  );
}
