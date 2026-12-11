// The games: a grid of cards, each opening a sheet with its buttons and how to
// win. The sheet is a native <dialog> (focus trap, Esc, backdrop for free); on
// phones it sits at the bottom like a sheet. /tinyfun/2#swarmfall opens it
// straight away, and opening one puts its #slug in the address bar so it can
// be shared.

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { gameShot, type DeviceId, type GameCard } from "@/content/tinyfun";
import { DeviceChip, MoveList } from "./Keys";

function setHash(slug: string | null) {
  const url = window.location.pathname + window.location.search + (slug ? "#" + slug : "");
  window.history.replaceState(window.history.state, "", url);
}

/** The game's real launcher screen, as the device draws it (tools/cardshots in the kFun repo). */
function Shot({ device, g, className }: { device: DeviceId; g: GameCard; className?: string }) {
  return (
    <span className={cn("block overflow-hidden rounded-[10px] bg-[#050607] p-[5px] shadow-[0_0_0_1.5px_#0a0a0a]", className)}>
      <img
        src={gameShot(device, g.slug)}
        alt={`${g.name} on the tinyfun ${device === "2" ? "2.0" : "1.0"} game menu`}
        width={device === "2" ? 240 : 128}
        height={device === "2" ? 240 : 128}
        loading="lazy"
        decoding="async"
        className="block aspect-square h-auto w-full rounded-[5px]"
        style={{ imageRendering: "pixelated" }}
      />
    </span>
  );
}

export function GameGrid({ games, device }: { games: GameCard[]; device: DeviceId }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<GameCard | null>(null);

  const show = useCallback((g: GameCard) => {
    setOpen(g);
    setHash(g.slug);
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  // a shared link: /tinyfun/2#tetrix
  useEffect(() => {
    const slug = decodeURIComponent(window.location.hash.slice(1));
    const g = games.find((x) => x.slug === slug);
    if (!g) return;
    const t = window.setTimeout(() => {
      document.getElementById("games")?.scrollIntoView({ block: "start" });
      show(g);
    }, 80);
    return () => window.clearTimeout(t);
  }, [games, show]);

  const close = () => ref.current?.close();

  return (
    <>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-5">
        {games.map((g) => {
          return (
            <li key={g.slug} id={g.slug} className="tf-sec min-w-0">
              <button
                type="button"
                onClick={() => show(g)}
                aria-haspopup="dialog"
                className="vb-focus group flex h-full w-full flex-col items-start gap-3 rounded-xl border border-gray-200 bg-white p-3 text-left transition-colors hover:border-gray-400 sm:p-4"
              >
                <Shot device={device} g={g} className="w-full" />
                <span className="block min-w-0">
                  <span className="block break-words font-slackey text-[16px] leading-tight text-gray-900 sm:text-[19px]">{g.name}</span>
                  <span className="mt-0.5 block text-[13px] text-gray-500">{g.kind}</span>
                </span>
                <span className="mt-auto flex w-full flex-wrap items-center justify-between gap-2">
                  <span className="vb-mono text-[11.5px] font-medium text-gray-600 underline decoration-gray-300 underline-offset-2 group-hover:decoration-gray-600">
                    how to play
                  </span>
                  {g.only ? <DeviceChip id="2" label="only here" small /> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={ref}
        className="tf-sheet"
        aria-labelledby="tf-sheet-title"
        onClose={() => {
          setHash(null);
        }}
        onClick={(e) => {
          // a click on the backdrop (the dialog itself, not its content) closes it
          if (e.target === e.currentTarget) close();
        }}
      >
        {open ? (
          <div className="tinyfun">
            <div className="flex items-center gap-4 border-b border-gray-100 p-4 sm:p-5">
              <Shot device={device} g={open} className="w-[72px] flex-none" />
              <div className="min-w-0">
                <h3 id="tf-sheet-title" className="m-0 font-slackey text-[26px] font-normal leading-tight">
                  {open.name}
                </h3>
                <p className="m-0 text-[13.5px] text-gray-500">{open.kind}</p>
              </div>
              <button
                type="button"
                onClick={close}
                className="vb-focus ml-auto grid h-10 w-10 flex-none place-items-center rounded-full border border-gray-200 bg-white hover:bg-gray-50"
                aria-label="Close"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid gap-4 overflow-y-auto p-4 pb-6 sm:p-5">
              <p className="vb-mono m-0 text-[11.5px] font-medium uppercase tracking-[1.3px] text-[var(--vb-yellow-ink)]">the buttons</p>
              <MoveList moves={open.moves} device={device} narrow />
              <p className="m-0 rounded-xl bg-gray-50 p-3.5 text-[15px] leading-relaxed text-gray-700">{open.how}</p>
              <p className={cn("m-0 text-[13px] text-gray-500")}>
                Forgot? On tinyfun, {device === "2" ? "press ▲ on the game's card" : "hold OK on the game's card"} to see this.
              </p>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
