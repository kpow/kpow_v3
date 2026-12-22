// Glizzy firmware manifest: what kpow.xyz/glizzy/flash offers.
// Written by glizzy's tools/release_kaleido.py, copied in by
// scripts/publish-glizzy-firmware.mjs, served by server/routes/glizzy-routes.ts.
import { useQuery } from "@tanstack/react-query";

export const MANIFEST_URL = "/glizzy/firmware/manifest.json";
export const FIRMWARE_BASE = "/glizzy/firmware/";

/** The release before the current one (publish keeps one): /glizzy/install?release=previous. */
export type Release = "current" | "previous";
export const PREVIOUS_MANIFEST_URL = "/glizzy/firmware/previous/manifest.json";
export const PREVIOUS_FIRMWARE_BASE = "/glizzy/firmware/previous/";
export const PREVIOUS_INSTALL_URL = "/glizzy/install?release=previous";
export const firmwareBase = (r: Release) => (r === "previous" ? PREVIOUS_FIRMWARE_BASE : FIRMWARE_BASE);

/** ?release=previous -> "previous"; anything else is the current release. */
export function releaseFromSearch(search: string): Release {
  return new URLSearchParams(search).get("release") === "previous" ? "previous" : "current";
}

export interface GlizzyImage {
  file: string;
  offset: number;
  erase: boolean;
  size: number;
  sha256: string;
  md5: string;
}

export interface BoardPins {
  high: number[];
  low: number[];
}

export interface GlizzyBoard {
  id: string;
  name: string;
  board: string;
  status: "live" | "soon";
  chip: string;
  psram_mb: number;
  /** esptool-js getPsramCap() eFuse value: 2 = 2 MB (1.28), 1 = 8 MB (1.69, 1.75C) */
  psram_cap: number;
  /** pins the board pulls up / doesn't: what tells the 1.69 from the 1.75C (from 1.3.0; see boardPins) */
  pins?: BoardPins;
  flash_mb: number;
  usb: string;
  usb_vid: string;
  install?: GlizzyImage;
  update?: GlizzyImage;
  otadata?: { offset: number; size: number };
  /** esp_app_desc_t.app_elf_sha256 of this release */
  app_elf_sha256?: string;
  /** app_elf_sha256 -> version, every Glizzy release so far (identifies what's on a board) */
  known_apps?: Record<string, string>;
  partitions_sha256?: string;
  install_only?: boolean;
  min_update_from?: string;
}

export interface GlizzyManifest {
  product: "glizzy";
  version: string;
  released: string;
  notes: string;
  boards: GlizzyBoard[];
}

async function fetchManifest(): Promise<GlizzyManifest> {
  const res = await fetch(MANIFEST_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`manifest: HTTP ${res.status}`);
  return res.json();
}

export function useGlizzyManifest() {
  return useQuery({ queryKey: [MANIFEST_URL], queryFn: fetchManifest, staleTime: 60_000 });
}

/** The previous release's manifest, or null when the site has none (404). Install only, always. */
export async function fetchPreviousManifest(): Promise<GlizzyManifest | null> {
  const res = await fetch(PREVIOUS_MANIFEST_URL, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`previous manifest: HTTP ${res.status}`);
  return asPrevious(await res.json());
}

export function usePreviousManifest() {
  return useQuery({ queryKey: [PREVIOUS_MANIFEST_URL], queryFn: fetchPreviousManifest, staleTime: 60_000, retry: 1 });
}

/**
 * Going back always erases: saved settings from a newer version may not load in an older one.
 * The publish script already marks previous/ install_only; this holds even if a manifest didn't.
 */
export function asPrevious(m: GlizzyManifest): GlizzyManifest {
  if (!m || !Array.isArray(m.boards)) return m;
  return { ...m, boards: m.boards.map((b) => ({ ...b, install_only: true })) };
}

/** The version shown in the sub-nav chip before the manifest arrives. */
export const DOC_VERSION = "1.0.0";

/** "2026-12-14" -> "Dec 14" (local, no UTC shift). */
export function shortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** -1 / 0 / 1 for semver strings X.Y.Z. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d < 0 ? -1 : 1;
  }
  return 0;
}
