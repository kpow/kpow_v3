import { useLayoutEffect } from "react";
import { useLocation } from "wouter";
import { SEO } from "@/components/global/SEO";

// The device pages were /tinyfun/3 and /tinyfun/5 until the owner named the
// devices tinyfun 1.0 and tinyfun 2.0 (Dec 2026). Those links are out there
// (shared, QR'd), so they replace themselves with the new URL and keep the
// #hash: /tinyfun/5#tetrix -> /tinyfun/2#tetrix. page-meta.ts gives the old
// paths the new pages' share cards, with the new URL as canonical.

export const OLD_PATHS: Record<string, string> = {
  "/tinyfun/3": "/tinyfun/1",
  "/tinyfun/5": "/tinyfun/2",
  "/tinyfun/3/update": "/tinyfun/1/update",
  "/tinyfun/5/update": "/tinyfun/2/update",
};

export default function TinyFunRedirect() {
  const [location, navigate] = useLocation();
  const to = OLD_PATHS[location.replace(/\/+$/, "")] ?? "/tinyfun";
  useLayoutEffect(() => {
    navigate(to + window.location.search + window.location.hash, { replace: true });
  }, [navigate, to]);
  return <SEO />;
}
