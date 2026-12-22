import { lazy, Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useSearch } from "wouter";
import { SEO } from "@/components/global/SEO";
import { GlizzyShell } from "@/components/glizzy/GlizzyShell";
import { FlashFrame, type FlashActions } from "@/components/glizzy/flash/FlashFrame";
import { Unsupported } from "@/components/glizzy/flash/Unsupported";
import {
  MANIFEST_URL,
  PREVIOUS_INSTALL_URL,
  PREVIOUS_MANIFEST_URL,
  fetchPreviousManifest,
  releaseFromSearch,
  shortDate,
  useGlizzyManifest,
  usePreviousManifest,
  type GlizzyManifest,
  type Release,
} from "@/lib/glizzy";
import { blankSnapshot, getFlasher, type GlizzyFlasher } from "@/lib/glizzy-flasher";
import { boardShort, isFlashable, mb, selectBoard } from "@/lib/glizzy-flasher-core";
import { T } from "@/content/glizzy-flash";
import "@/components/glizzy/flash/flash.css";

// /glizzy/install: the web flasher (?release=previous: the release before the current one, install only). Design: docs/comps/glizzy-section/comp-flash.html (FlashFrame),
// behaviour: FLASHER_FLOW.md, words: content/glizzy-flash.ts. The state machine and all Web Serial /
// esptool-js code live in lib/glizzy-flasher*.ts; this page only renders snapshots.

// Dev only: ?state=flashing (or ?state=all) shows a state without hardware. Vite drops this in production.
const DevStates = import.meta.env.DEV ? lazy(() => import("@/components/glizzy/flash/DevStates")) : null;

export default function GlizzyFlash() {
  const search = useSearch();
  const release = releaseFromSearch(search);
  const devState = DevStates ? new URLSearchParams(search).get("state") : null;
  const prevQ = usePreviousManifest();
  return (
    <>
      <SEO />
      <GlizzyShell>
        <FlashHeader release={release} />
        <section className="sec live" style={{ marginTop: 28 }} aria-label="Installer">
          {DevStates && devState ? (
            <Suspense fallback={null}>
              <DevStates which={devState} release={release} />
            </Suspense>
          ) : release === "previous" && prevQ.data === null ? (
            <NoPrevious />
          ) : release === "previous" && prevQ.isPending ? (
            <FlashFrame snap={SKELETON} actions={NOOP} />
          ) : (
            // keyed: switching release (?release=previous and back) starts a fresh flasher
            <LiveFlasher key={release} release={release} />
          )}
        </section>
      </GlizzyShell>
    </>
  );
}

/** "a and b", "a, b and c" */
const listed = (x: string[]) => (x.length > 1 ? `${x.slice(0, -1).join(", ")} and ${x[x.length - 1]}` : x[0] ?? "");

function FlashHeader({ release }: { release: Release }) {
  const { data: latest } = useGlizzyManifest();
  const { data: previous } = usePreviousManifest();
  const goingBack = release === "previous";
  const data = goingBack ? previous : latest;
  const [open, setOpen] = useState(false);
  const board = data ? selectBoard(data, null)?.board : undefined;
  const live = data?.boards.filter(isFlashable) ?? [];
  return (
    <>
      <header className="fhead">
        <div>
          <p className="eyebrow">{T.eyebrow}</p>
          <h1>{goingBack ? T.prevTitle : T.title}</h1>
          {!goingBack && <p className="lead">{T.lead}</p>}
          {goingBack && previous && <p className="lead">{T.prevLead(previous.version)}</p>}
          {goingBack && previous !== null && (
            <p className="lead" style={{ marginTop: 10 }}>
              <Link className="link" href="/glizzy/install">
                {latest ? T.prevBack(latest.version) : T.prevBackPlain}
              </Link>
            </p>
          )}
        </div>
        {data && board?.install && (
          <p className="rel">
            <span>
              {live.length > 1
                ? T.release(data.version, listed(live.map(boardShort)), shortDate(data.released))
                : T.release(data.version, boardShort(board), shortDate(data.released), mb(board.install.size))}
            </span>
            <button className="link" type="button" aria-expanded={open} aria-controls="gz-notes" onClick={() => setOpen((o) => !o)}>
              {T.whatsNew}
            </button>
            {!goingBack && previous && (
              <Link className="link" href={PREVIOUS_INSTALL_URL} style={{ color: "var(--gz-text-3)", textDecorationColor: "rgba(255,255,255,.25)" }}>
                {T.previousLink}
              </Link>
            )}
          </p>
        )}
      </header>
      {data && open && (
        <div className="notes" id="gz-notes">
          <h2>Glizzy {data.version}</h2>
          <p>{data.notes}</p>
        </div>
      )}
    </>
  );
}

/** ?release=previous when the site keeps no previous release. */
function NoPrevious() {
  return (
    <div className="notes" style={{ marginTop: 0 }}>
      <h2>{T.noPrevTitle}</h2>
      <p>{T.noPrevBody}</p>
      <p style={{ marginTop: 14 }}>
        <Link className="btn btn-pri" href="/glizzy/install">
          {T.noPrevGo}
        </Link>
      </p>
    </div>
  );
}

async function fetchManifestNoStore(): Promise<GlizzyManifest> {
  const res = await fetch(MANIFEST_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`manifest: HTTP ${res.status}`);
  return res.json();
}

const NOOP: FlashActions = {
  connect() {}, cancelConnect() {}, changeBoard() {}, pickBoard() {}, continueFromPick() {}, chooseMode() {}, setName() {},
  go() {}, confirmErase() {}, cancelErase() {}, retry() {}, startOver() {}, flashAnother() {}, retryLoad() {}, logText: () => "",
};
const SKELETON = blankSnapshot();

function LiveFlasher({ release }: { release: Release }) {
  const qc = useQueryClient();
  const [flasher, setFlasher] = useState<GlizzyFlasher | null>(null);
  useEffect(() => {
    const boardParam = new URLSearchParams(window.location.search).get("board");
    const { flasher: f, fresh } = getFlasher({ boardParam, release });
    if (fresh)
      void f.init(() =>
        release === "previous"
          ? qc.fetchQuery({ queryKey: [PREVIOUS_MANIFEST_URL], queryFn: fetchPreviousManifest, staleTime: 60_000 })
          : qc.fetchQuery({ queryKey: [MANIFEST_URL], queryFn: fetchManifestNoStore, staleTime: 60_000 }),
      );
    else f.retain();
    setFlasher(f);
    // Unmount: close the port and release DTR/RTS, unless a write is running (then it finishes first).
    return () => f.release();
  }, [qc, release]);
  if (!flasher) return <FlashFrame snap={SKELETON} actions={NOOP} />;
  return <Bound flasher={flasher} />;
}

function Bound({ flasher }: { flasher: GlizzyFlasher }) {
  const snap = useSyncExternalStore(flasher.subscribe, flasher.getSnapshot);
  const a = snap.announce;
  const actions = useMemo<FlashActions>(
    () => ({
      connect: (o) => flasher.connect(o),
      cancelConnect: () => flasher.cancelConnect(),
      changeBoard: () => flasher.changeBoard(),
      pickBoard: (id) => flasher.pickBoard(id),
      continueFromPick: () => flasher.continueFromPick(),
      chooseMode: (m) => flasher.chooseMode(m),
      setName: (v) => flasher.setName(v),
      go: () => flasher.go(),
      confirmErase: () => flasher.confirmErase(),
      cancelErase: () => flasher.cancelErase(),
      retry: () => flasher.retry(),
      startOver: (id) => flasher.startOver(id),
      flashAnother: () => flasher.flashAnother(),
      retryLoad: () => flasher.retryLoad(),
      logText: () => flasher.logText(),
    }),
    [flasher],
  );
  return (
    <>
      {snap.state === "UNSUPPORTED" && snap.unsupported ? <Unsupported why={snap.unsupported} /> : <FlashFrame snap={snap} actions={actions} />}
      <div className="sr" role="status" aria-live="polite">
        {a.polite && <span key={a.seq}>{a.polite}</span>}
      </div>
      <div className="sr" role="alert">
        {a.alert && <span key={a.seq}>{a.alert}</span>}
      </div>
    </>
  );
}
