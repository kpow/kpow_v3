// The tinyradar section wrapper (direction A, docs/comps/tinyradar-section/a.css
// "sub-nav"). `.tinyradar` scopes the green accent and the A type scale
// (tinyradar.css) and opts into vizBot's shared blocks (vizbot.css).
//
// Two sub-navs:
// - overview and the update chooser: overview · round · touch · updates, the
//   build log, and a "latest · vX.Y.Z" chip from the live manifest
// - a radar's own pages: set up · use · help · updates for that radar, and a
//   round ⇄ touch switch that keeps the section you're on
// The radar you last looked at is remembered (localStorage tr-device): the
// picker greets you with it and the chip goes to its update page.

import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { BUILDLOG_URL, DEVICES, deviceOfPath, type DeviceId } from "@/content/tinyradar";
import { DeviceMark } from "./RadarArt";
import { buildFor, useManifest } from "./manifest";
import "../vizbot/vizbot.css";
import "./kit/kit.css";
import "./tinyradar.css";

const KEY = "tr-device";

export function rememberedDevice(): DeviceId | null {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "round" || v === "touch" ? v : null;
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

/** The small round scope next to the wordmark. */
export function ScopeMark() {
  return <span className="scope-mark" aria-hidden="true" />;
}

function Brand() {
  return (
    <Link href="/tinyradar" className="brand">
      <ScopeMark />
      <b>tinyradar</b>
    </Link>
  );
}

/**
 * "latest · v1.1.0", from the manifest. For one radar (its pages, or the one a
 * returning owner looked at last) it shows that radar's newest version and goes
 * to its update page; a radar with no file yet shows "updates", no number.
 */
function UpdateChip({ device }: { device: DeviceId | null }) {
  const { data: m } = useManifest();
  const has = device ? Boolean(buildFor(m, device)) : Boolean(m?.version);
  const v = has && m?.version ? `v${m.version}` : null;
  const href = device ? DEVICES[device].update : "/tinyradar/update";
  return (
    <Link href={href} className="chip-up" aria-label={v ? `Latest version: ${v}. Updates` : "Updates"}>
      <i />
      {v ? (
        <>
          <span className="lbl">latest </span>
          <span className="tnum">{v}</span>
        </>
      ) : (
        <span>updates</span>
      )}
    </Link>
  );
}

function SectionNav({ path, device }: { path: string; device: DeviceId | null }) {
  const tabs: { name: string; href: string; mark?: DeviceId; on: boolean; wide?: boolean }[] = [
    { name: "overview", href: "/tinyradar", on: path === "/tinyradar" },
    { name: "round", href: "/tinyradar/round", mark: "round", on: false },
    { name: "touch", href: "/tinyradar/touch", mark: "touch", on: false },
    { name: "updates", href: "/tinyradar/update", on: path === "/tinyradar/update" },
    { name: "build log ↗", href: BUILDLOG_URL, on: false, wide: true },
  ];
  return (
    <div className="subnav">
      <div className="row">
        <Brand />
        <nav className="tabs" aria-label="tinyradar">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} className={cn(t.wide && "wide-only")} aria-current={t.on ? "page" : undefined}>
              {t.mark ? <DeviceMark id={t.mark} /> : null}
              {t.name}
            </Link>
          ))}
        </nav>
        <UpdateChip device={device} />
      </div>
    </div>
  );
}

type Part = "base" | "use" | "help" | "update";

function partOf(path: string, id: DeviceId): Part {
  const rest = path.slice(DEVICES[id].base.length);
  return rest === "/use" ? "use" : rest === "/help" ? "help" : rest === "/update" ? "update" : "base";
}

const hrefOf = (dev: DeviceId, p: Part) => (p === "base" ? DEVICES[dev].base : DEVICES[dev][p]);

function DeviceNav({ path, id }: { path: string; id: DeviceId }) {
  const part = partOf(path, id);
  const tabs: { name: string; part: Part }[] = [
    { name: "set up", part: "base" },
    { name: "use", part: "use" },
    { name: "help", part: "help" },
    { name: "updates", part: "update" },
  ];
  return (
    <div className="subnav">
      <div className="row">
        <Brand />
        <nav className="tabs" aria-label={DEVICES[id].name}>
          <Link href="/tinyradar" className="wide-only">
            overview
          </Link>
          {tabs.map((t) => (
            <Link key={t.part} href={hrefOf(id, t.part)} aria-current={part === t.part ? "page" : undefined}>
              {t.name}
            </Link>
          ))}
        </nav>
        <nav className="devswitch" aria-label="Which radar">
          {(["round", "touch"] as const).map((dev) => (
            <Link key={dev} href={hrefOf(dev, part)} aria-current={dev === id ? "page" : undefined}>
              <DeviceMark id={dev} />
              {dev}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function TinyRadarShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const path = location.replace(/\/+$/, "") || "/";
  const fromPath = deviceOfPath(path);
  const [remembered, setRemembered] = useState<DeviceId | null>(null);
  useEffect(() => {
    if (fromPath) rememberDevice(fromPath);
    setRemembered(rememberedDevice());
  }, [fromPath]);
  return (
    <div className="tinyradar">
      {fromPath ? <DeviceNav path={path} id={fromPath} /> : <SectionNav path={path} device={remembered} />}
      {children}
    </div>
  );
}
