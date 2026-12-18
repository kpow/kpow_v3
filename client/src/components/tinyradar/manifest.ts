// The live update manifest, read by the sub-nav chip, the overview's latest
// band and the update pages. Same file the radars' own pages read
// (server/routes/tinyradar-routes.ts serves it, with CORS, at both
// /tinyradar/firmware/ and /plane-radar/firmware/).

import { useQuery } from "@tanstack/react-query";
import { MANIFEST_URL, type Build, type DeviceId, DEVICES, type Manifest } from "@/content/tinyradar";

/** null = nothing published yet (404). */
async function fetchManifest(): Promise<Manifest | null> {
  const res = await fetch(MANIFEST_URL, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export function useManifest() {
  return useQuery({ queryKey: [MANIFEST_URL], queryFn: fetchManifest, staleTime: 5 * 60_000, retry: 1 });
}

/**
 * The file for one radar, or null. Each radar's page only ever looks up its own
 * key: the round file is never offered on the touch pages, and the other way round.
 */
export function buildFor(m: Manifest | null | undefined, id: DeviceId): Build | null {
  return m?.builds?.[DEVICES[id].build] ?? null;
}

/** The file's path on this site (manifest urls are relative to the manifest). */
export function fileHref(b: Build) {
  return new URL(b.url, new URL(MANIFEST_URL, window.location.origin)).pathname;
}
