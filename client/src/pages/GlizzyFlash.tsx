import { lazy, Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SEO } from "@/components/global/SEO";
import { GlizzyShell } from "@/components/glizzy/GlizzyShell";
import { FlashFrame, type FlashActions } from "@/components/glizzy/flash/FlashFrame";
import { Unsupported } from "@/components/glizzy/flash/Unsupported";
import { MANIFEST_URL, shortDate, useGlizzyManifest, type GlizzyManifest } from "@/lib/glizzy";
import { blankSnapshot, getFlasher, type GlizzyFlasher } from "@/lib/glizzy-flasher";
import { boardShort, isFlashable, mb, selectBoard } from "@/lib/glizzy-flasher-core";
import { T } from "@/content/glizzy-flash";
import "@/components/glizzy/flash/flash.css";

// /glizzy/flash: the web flasher. Design: docs/comps/glizzy-section/comp-flash.html (FlashFrame),
// behaviour: FLASHER_FLOW.md, words: content/glizzy-flash.ts. The state machine and all Web Serial /
// esptool-js code live in lib/glizzy-flasher*.ts; this page only renders snapshots.

// Dev only: ?state=flashing (or ?state=all) shows a state without hardware. Vite drops this in production.
const DevStates = import.meta.env.DEV ? lazy(() => import("@/components/glizzy/flash/DevStates")) : null;

export default function GlizzyFlash() {
  const devState = DevStates ? new URLSearchParams(window.location.search).get("state") : null;
  return (
    <>
      <SEO />
      <GlizzyShell>
        <FlashHeader />
        <section className="sec live" style={{ marginTop: 28 }} aria-label="Flasher">
          {DevStates && devState ? (
            <Suspense fallback={null}>
              <DevStates which={devState} />
            </Suspense>
          ) : (
            <LiveFlasher />
          )}
        </section>
      </GlizzyShell>
    </>
  );
}

function FlashHeader() {
  const { data } = useGlizzyManifest();
  const [open, setOpen] = useState(false);
  const board = data ? selectBoard(data, null)?.board : undefined;
  const live = data?.boards.filter(isFlashable) ?? [];
  return (
    <>
      <header className="fhead">
        <div>
          <p className="eyebrow">{T.eyebrow}</p>
          <h1>{T.title}</h1>
          <p className="lead">{T.lead}</p>
        </div>
        {data && board?.install && (
          <p className="rel">
            <span>
              {live.length > 1
                ? T.release(data.version, live.map(boardShort).join(" and "), shortDate(data.released))
                : T.release(data.version, boardShort(board), shortDate(data.released), mb(board.install.size))}
            </span>
            <button className="link" type="button" aria-expanded={open} aria-controls="gz-notes" onClick={() => setOpen((o) => !o)}>
              {T.whatsNew}
            </button>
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

function LiveFlasher() {
  const qc = useQueryClient();
  const [flasher, setFlasher] = useState<GlizzyFlasher | null>(null);
  useEffect(() => {
    const boardParam = new URLSearchParams(window.location.search).get("board");
    const { flasher: f, fresh } = getFlasher({ boardParam });
    if (fresh) void f.init(() => qc.fetchQuery({ queryKey: [MANIFEST_URL], queryFn: fetchManifestNoStore, staleTime: 60_000 }));
    else f.retain();
    setFlasher(f);
    // Unmount: close the port and release DTR/RTS, unless a write is running (then it finishes first).
    return () => f.release();
  }, [qc]);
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
      startOver: () => flasher.startOver(),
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
