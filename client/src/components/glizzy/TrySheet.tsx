// /glizzy/try: the try-it kaleidoscope as a full-screen sheet over the overview.
// The route is the state, so Back closes it and a link or QR opens it straight.
// ?with= presets it: yours (your photo), geometry (steps through the five
// figures until touched), looks (auto-tour), paint / fold / colour / glow (the
// "How Rolly works" beats). The WebGL context lives only while the sheet is open.
// A picture chosen on the overview is handed over in memory, never in the URL.

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useSearch } from "wouter";
import { KaleidoToy, type KaleidoToyHandle } from "./KaleidoToy";
import { WavyToy } from "./WavyToy";
import { TRY } from "@/content/glizzy-overview";

export type TryWith = "wavy" | "yours" | "geometry" | "looks" | "paint" | "fold" | "colour" | "glow";

let pending: File | null = null;
let fromPage = false;

/** Open the sheet from the overview (Back then returns to the same scroll spot). */
export function useOpenTry() {
  const [, navigate] = useLocation();
  return useCallback(
    (w?: TryWith, file?: File) => {
      pending = file ?? null;
      fromPage = true;
      navigate("/glizzy/try" + (w ? "?with=" + w : ""));
    },
    [navigate],
  );
}

/** A file picker opened straight from a tap (phones need the gesture), then the sheet. */
export function usePickPhoto() {
  const open = useOpenTry();
  return useCallback(() => {
    const i = document.createElement("input");
    i.type = "file";
    i.accept = "image/*";
    i.onchange = () => {
      const f = i.files?.[0];
      if (f) open("yours", f);
    };
    i.click();
  }, [open]);
}

const GEOMETRY = [1, 3, 2, 4, 5]; // Flower of Life first, then Metatron's Cube

export function TrySheet() {
  const toy = useRef<KaleidoToyHandle>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [, navigate] = useLocation();
  const w = (new URLSearchParams(useSearch()).get("with") ?? "") as TryWith | "";
  // read once per sheet, not in the effect: dev StrictMode runs effects twice
  const [file] = useState(() => pending);
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [mode, setMode] = useState<"rolly" | "wavy">(w === "wavy" ? "wavy" : "rolly");
  const pickMode = (m: "rolly" | "wavy") => {
    setMode(m);
    navigate("/glizzy/try" + (m === "wavy" ? "?with=wavy" : ""), { replace: true });
  };

  const close = useCallback(() => {
    if (fromPage && window.history.length > 1) window.history.back();
    else navigate("/glizzy", { replace: true });
    fromPage = false;
    pending = null;
  }, [navigate]);

  // lock the page behind, take focus, Esc closes, focus returns on close
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    const html = document.documentElement, prev = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      was?.focus?.({ preventScroll: true });
    };
  }, [close]);

  // the preset
  useEffect(() => {
    const t = toy.current;
    if (!t) return;
    let cycle = 0;
    if (w === "yours") {
      t.tab("tPic");
      t.set("lines", 0);
      if (file) t.addFile(file);
    } else if (w === "geometry") {
      t.tab("tPat");
      t.look(2);
      let i = 0;
      t.set("lines", GEOMETRY[0]);
      if (!rm) {
        cycle = window.setInterval(() => t.set("lines", GEOMETRY[++i % GEOMETRY.length]), 6000);
        // a touch anywhere in the sheet hands it over
        const stop = () => window.clearInterval(cycle);
        sheet.current?.addEventListener("pointerdown", stop, { once: true, capture: true });
      }
    } else if (w === "looks") {
      t.tab("tPat");
      t.look(1);
      t.tour(true);
    } else if (w === "paint") t.tab("tPic");
    else if (w === "fold") {
      t.tab("tPic");
      t.set("mirrors", 12);
    } else if (w === "colour") {
      t.tab("tPat");
      t.set("morph", 3);
    } else if (w === "glow") {
      t.tab("tPat");
      t.set("lines", 3);
      t.set("pal", 8);
    }
    return () => window.clearInterval(cycle);
    // the preset runs once per sheet: a later ?with= change reopens it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const head = mode === "wavy" ? TRY.heads.wavy : (TRY.heads[w as keyof typeof TRY.heads] ?? TRY.heads.default);
  return createPortal(
    <div className="glizzy try-sheet" ref={sheet} role="dialog" aria-modal="true" aria-labelledby="try-h">
      <header className="try-head">
        <div>
          <h2 id="try-h">{head}</h2>
          <p className="cap">{mode === "wavy" ? TRY.noteWavy : TRY.note}</p>
        </div>
        <div className="try-modes" role="group" aria-label="Mode">
          {TRY.modes.map(([m, label]) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => pickMode(m)}>
              {label}
            </button>
          ))}
        </div>
        <button ref={closeRef} type="button" className="try-x" aria-label="Close" onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </header>
      {mode === "wavy" ? <WavyToy /> : <KaleidoToy ref={toy} />}
    </div>,
    document.body,
  );
}
