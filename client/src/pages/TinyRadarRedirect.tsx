import { useLayoutEffect } from "react";
import { useLocation } from "wouter";
import { SEO } from "@/components/global/SEO";
import { MOVED_ANCHORS, OLD_PATHS } from "@/content/tinyradar";

// The guide was /tinyradar/guide, /use and /help until the touch radar came
// (Dec 2026). Every page and gift card from before then meant the round radar,
// so those URLs replace themselves with the round pages and keep the #hash:
// /tinyradar/use#ring -> /tinyradar/round/use#ring. Anchors from before the
// guide was split (/tinyradar/guide#reset) go to where they live now.
// page-meta.ts gives the old paths the new pages' tags, with the new URL as
// canonical. /tinyradar/update is not here: it stays, as the chooser.

export default function TinyRadarRedirect() {
  const [location, navigate] = useLocation();
  const from = location.replace(/\/+$/, "");
  useLayoutEffect(() => {
    const hash = window.location.hash.slice(1);
    const moved = from === "/tinyradar/guide" ? MOVED_ANCHORS[hash] : undefined;
    const [path, anchor] = moved ? moved.split("#") : [OLD_PATHS[from] ?? "/tinyradar", hash];
    navigate(path + window.location.search + (anchor ? `#${anchor}` : ""), { replace: true });
  }, [navigate, from]);
  return <SEO />;
}
