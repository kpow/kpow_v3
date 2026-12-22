// FlashFrame(state): status disc + 5-step stepper, one component fed a flasher snapshot.
// Design: docs/comps/glizzy-section/comp-flash.html. Behaviour: FLASHER_FLOW.md.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Link } from "wouter";
import { Draw, MEDIA } from "@/components/glizzy/art";
import { shortDate, type GlizzyBoard } from "@/lib/glizzy";
import { boardChipName, boardShort, cleanName, hasNaming, mb, nameFits, roundEta, type FlashMode } from "@/lib/glizzy-flasher-core";
import type { FlashState, Snapshot } from "@/lib/glizzy-flasher";
import { HELP, PORT_NAMES, PORT_NAMES_USB, STEPS_PREVIOUS, T } from "@/content/glizzy-flash";
import { EraseDialog, I, LogDetails, RadioCards, StatusDisc, Stepper, useElapsed, type DiscProps } from "./parts";

export interface FlashActions {
  connect(o?: { showAll?: boolean; reuse?: boolean }): void | Promise<void>;
  cancelConnect(): void | Promise<void>;
  changeBoard(): void;
  pickBoard(id: string): void;
  continueFromPick(): void;
  chooseMode(m: FlashMode): void;
  setName(v: string): void;
  go(): void;
  confirmErase(): void;
  cancelErase(): void;
  retry(): void | Promise<void>;
  startOver(board?: string): void | Promise<void>;
  flashAnother(): void | Promise<void>;
  retryLoad(): void;
  logText(): string;
}

const STEP_OF: Partial<Record<FlashState, number>> = {
  LOAD: 0, RELEASE_ERROR: 0, PICK_BOARD: 0, PLUG_IN: 0,
  PICKING: 1, CONNECTING: 1, E_PORT_BUSY: 1, E_PERMISSION: 1, E_NO_SYNC: 1,
  CHECKING_BOARD: 2, E_WRONG_CHIP: 2, E_WRONG_BOARD: 2, E_FLASH_SIZE: 2,
  DETECTED: 3, CONFIRM_ERASE: 3, WAIT_FILE: 3, FLASHING: 3, RESTARTING: 3, VERIFY_BOOT: 3,
  E_DOWNLOAD: 3, E_WRITE_FAILED: 3, E_DISCONNECTED: 3,
  SUCCESS: 4, SUCCESS_UNHEARD: 4,
};
const WARN: FlashState[] = ["E_WRONG_CHIP", "E_WRONG_BOARD", "E_FLASH_SIZE"];
const ERR: FlashState[] = ["RELEASE_ERROR", "E_PORT_BUSY", "E_PERMISSION", "E_NO_SYNC", "E_DOWNLOAD", "E_WRITE_FAILED", "E_DISCONNECTED", "E_UNEXPECTED"];
const WRITING: FlashState[] = ["WAIT_FILE", "FLASHING", "RESTARTING", "VERIFY_BOOT"];

/** What differs per board on this page: its picture, its USB, its buttons. */
type Kind = "pendant" | "slab" | "medallion";
const kindOf = (b?: { board: string } | null): Kind => (b && /1\.75/.test(b.board) ? "medallion" : b && /1\.69/.test(b.board) ? "slab" : "pendant");
/** The board, with a capture of its own screen. */
const faceOf = (b: GlizzyBoard | null | undefined, soon = false) => {
  const kind = kindOf(b);
  const screen = `${MEDIA}/screen-${kind}.jpg`;
  if (kind === "pendant") return <Draw kind="pendant" screen={screen} label={b ? boardShort(b) : "1.28 pendant"} />;
  return <Draw kind={kind} screen={screen} soon={soon} />;
};
const mandala = (op: number) => <img src={`${MEDIA}/disc-rose.jpg`} alt="" style={{ opacity: op }} />;
const lace = <Draw kind="lace" plate="web" className="lace" />;
const OK_TRACK = "rgba(77,245,166,.55)";
const ERR_TRACK = "rgba(255,122,112,.6)";
const WARN_TRACK = "rgba(255,201,92,.6)";

export function FlashFrame({ snap, actions, inlineDialog }: { snap: Snapshot; actions: FlashActions; inlineDialog?: boolean }) {
  const s = snap.state;
  const head = useRef<HTMLHeadingElement>(null);
  const goBtn = useRef<HTMLButtonElement>(null);
  const prev = useRef(s);

  // Focus the new step's heading on every state change (never on progress ticks, never on first paint).
  useEffect(() => {
    if (prev.current === s) return;
    const from = prev.current;
    prev.current = s;
    if (s === "CONFIRM_ERASE" || (from === "CONFIRM_ERASE" && s === "DETECTED")) return; // the dialog handles focus
    head.current?.focus({ preventScroll: true });
    head.current?.scrollIntoView({ block: "nearest", behavior: "auto" });
  }, [s]);

  const v = snap.manifest?.version ?? "";
  const goingBack = snap.release === "previous";
  const b = snap.board;
  const short = b ? boardShort(b) : "1.28 pendant";
  const shape = kindOf(b);
  const usb = shape !== "pendant"; // the 1.69 and the 1.75C: the chip's own USB, no driver, a bare board here
  const face = () => faceOf(b);
  const sizeMb = b?.install ? mb(b.install.size) : "";
  const date = snap.manifest ? shortDate(snap.manifest.released) : "";
  const trust = <p className="trust">{T.trust(v, date, sizeMb)}</p>;
  // a plain function, not a component: the heading must keep its identity (and focus) across ticks
  const h = (children: ReactNode, style?: CSSProperties) => (
    <h2 ref={head} tabIndex={-1} style={style}>
      {children}
    </h2>
  );
  const log = <LogDetails log={snap.log} copy={actions.logText} open={ERR.includes(s) || WARN.includes(s)} />;
  const busy = WRITING.includes(s);
  const elapsed = useElapsed(snap.since, s === "CONNECTING" || s === "CHECKING_BOARD" || (s === "FLASHING" && snap.progress.phase === "erasing"));

  /* summaries of done steps */
  const changeable = ["PICKING", "CONNECTING", "DETECTED"].includes(s);
  const found = snap.detected?.decision.found;
  const foundLine = found?.kind === "version" ? `${short}, Glizzy ${found.version}` : found?.kind === "none" ? `${short}, no Glizzy yet` : short;
  const sums: ReactNode[] = [
    <>
      {short}
      {changeable && (
        <button type="button" onClick={actions.changeBoard} aria-label={`Change board (now ${short})`}>
          {T.change}
        </button>
      )}
    </>,
    "port open",
    s === "SUCCESS" || s === "SUCCESS_UNHEARD" ? foundLine : "checked",
    `${snap.result?.mode === "update" ? T.update : T.install}, verified`,
  ];
  const cur = STEP_OF[s] ?? (snap.detected ? 3 : 1);
  const kind: "" | "err" | "warn" = WARN.includes(s) ? "warn" : ERR.includes(s) ? "err" : "";

  let disc: DiscProps = { lace, say: T.plugSay };
  let body: ReactNode = null;
  let allDone = false;
  let modal: ReactNode = null;

  /* ------------------------------------------------------------------ states */
  switch (s) {
    case "LOAD":
      disc = { lace };
      body = null;
      break;

    case "RELEASE_ERROR":
      disc = { lace, track: ERR_TRACK };
      body = (
        <ErrorBody head={h(T.releaseErrTitle)} lines={<p>{T.releaseErrBody}</p>} acts={<button className="btn btn-pri" type="button" onClick={actions.retryLoad}>{T.tryAgain}</button>} />
      );
      break;

    case "PICK_BOARD": {
      const boards = snap.manifest?.boards ?? [];
      disc = { face: face() };
      body = (
        <>
          {h(T.whichBoard)}
          <RadioCards
            label="Board"
            rows={boards.length > 2}
            value={b?.id ?? ""}
            onChange={actions.pickBoard}
            options={boards.map((x) => ({
              key: x.id,
              disabled: x.status !== "live",
              children: (
                <>
                  <span className="art">{faceOf(x, x.status !== "live")}</span>
                  <b>
                    {boardShort(x)}
                    {x.status !== "live" && !goingBack && (
                      <span className="pill soon">
                        <i />
                        <b>{T.soon}</b>
                      </span>
                    )}
                  </b>
                  <span>{x.board}</span>
                  {x.status !== "live" && <span className="why">{goingBack ? T.prevNotHere : T.notOut}</span>}
                </>
              ),
            }))}
          />
          <div className="acts">
            <button className="btn btn-pri" type="button" onClick={actions.continueFromPick}>
              {T.continue}
            </button>
          </div>
        </>
      );
      break;
    }

    case "PLUG_IN": {
      const p = snap.plug;
      body = (
        <>
          {h(T.plugTitle)}
          <p className="trust" style={{ marginTop: 6 }}>
            For the {short} ·{" "}
            <button type="button" onClick={actions.changeBoard}>
              {T.change}
            </button>
          </p>
          {snap.fellBack && b && <p className="note-line">{(goingBack ? T.prevFellBack : T.fellBack)(boardShort(snap.fellBack), short)}</p>}
          {p.pending && (
            <div className="callout warn flash">
              <span className="ic">{I.warn}</span>
              <span>{T.pendingBanner}</span>
            </div>
          )}
          {p.notice === "unplugged" && <p className="note-line">{I.plug}{T.unplugged}</p>}
          {p.notice === "cancelled" && (
            <p>
              <b>{T.cancelledTitle}.</b> {T.cancelledBody}
            </p>
          )}
          <ul className="chk">
            <li><i>1</i><span><b>A data cable.</b> Some USB-C cables only charge. If nothing shows up later, the cable is the first suspect.</span></li>
            <li><i>2</i><span><b>Plug the board straight into the computer.</b> Skip hubs and keyboard ports for now.</span></li>
            <li>
              <i>3</i>
              {usb ? (
                <span>
                  <b>{T.noDriver(b ? boardChipName(b) : "")[0]}</b> {T.noDriver(b ? boardChipName(b) : "")[1]}
                </span>
              ) : (
                <span>
                  <b>On Windows?</b> You may need the CH343 driver. <Link className="link" href={HELP.driver}>Get the driver</Link> (2 minutes). Mac and Linux: nothing to install.
                </span>
              )}
            </li>
          </ul>
          <div className="acts">
            <button className="btn btn-pri" type="button" onClick={() => actions.connect({ reuse: p.reconnect })}>
              {p.reconnect ? T.reconnect : T.connect}
            </button>
            {p.reconnect && (
              <button className="go" type="button" onClick={() => actions.connect({})}>
                {T.otherPort}
              </button>
            )}
          </div>
          {p.hints && (
            <p style={{ marginTop: 14 }}>
              <b>{T.emptyList}</b> {T.emptyBody} <Link className="link" href={HELP.emptyList}>{T.fixEmpty}</Link> ·{" "}
              <button className="link" type="button" onClick={() => actions.connect({ showAll: true })}>
                {T.showAll}
              </button>
            </p>
          )}
          <p className="trust">{T.connectNote}</p>
          {trust}
          {log}
        </>
      );
      break;
    }

    case "PICKING":
      disc = { face: null };
      body = (
        <>
          {h(T.pickTitle)}
          <p>
            {T.pickBody} <b>Connect</b>.
          </p>
          <div className="tw ost">
            <table>
              <thead>
                <tr><th>{T.computer}</th><th>{T.lookFor}</th></tr>
              </thead>
              <tbody>
                {(usb ? PORT_NAMES_USB : PORT_NAMES).map(([os, names]) => (
                  <tr key={os}>
                    <td>{os}</td>
                    <td>
                      {names.map((n, i) => (
                        <span key={n}>
                          {i > 0 && (os === "Mac" ? " or a name with " : " or ")}
                          <b>{n}</b>
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 12 }}>
            <b>{T.emptyList}</b> {T.emptyBody} <Link className="link" href={HELP.emptyList}>{T.fixEmpty}</Link>
          </p>
        </>
      );
      break;

    case "CONNECTING":
    case "CHECKING_BOARD":
      disc = { breathe: true, face: face(), dim: true, say: `${s === "CONNECTING" ? T.talking : T.checking(short)} ${elapsed} s` };
      body = (
        <>
          {h(s === "CONNECTING" ? T.talking : T.checking(short))}
          {s === "CONNECTING" && <p>{T.talkingSub}</p>}
          <div className="acts">
            <button className="btn btn-sec" type="button" onClick={actions.cancelConnect}>
              {T.cancel}
            </button>
          </div>
          {log}
        </>
      );
      break;

    case "DETECTED":
    case "CONFIRM_ERASE": {
      const d = snap.detected!.decision;
      const f = d.found;
      const installed = f.kind === "version" ? f.version : null;
      disc = {
        track: OK_TRACK,
        face: face(),
        say: installed ? (
          T.isOn(installed)
        ) : (
          <span className="pill" style={{ color: "var(--gz-text)" }}>
            <i style={{ background: "var(--gz-ok)", boxShadow: "none" }} />
            {short} ✓
          </span>
        ),
      };
      const status =
        d.finishing ? T.finishLine(d.finishing === "install" ? "install" : "update")
        : f.kind === "none" ? `ESP32-S3 · ${snap.detected!.psramMb} MB PSRAM · ${snap.detected!.flashMb ?? b?.flash_mb} MB flash · ${T.noGlizzy}`
        : f.kind === "unsure" ? T.unsure
        : f.kind === "unknown" ? T.unknownVersion
        : d.relation === "newer" ? (goingBack ? T.prevNewer(f.version, v) : T.newer(f.version, v))
        : d.relation === "same" ? (goingBack ? T.isOn(v) : T.latest(v))
        : `${T.isOn(f.version)} ${T.thisPageHas(v)}`;
      const installCard = {
        key: "install" as const,
        children: (
          <>
            <b>{d.finishing === "install" ? T.btnFinish("install") : T.install}</b>
            <span>{T.freshStart}</span>
            <span className="w">{I.warn}{f.kind === "version" ? T.erasesLooks : T.erasesAll}</span>
            <span className="t">{T.installTime(snap.detected?.baud)}</span>
          </>
        ),
      };
      const updateCard = {
        key: "update" as const,
        disabled: !!d.updateDisabled,
        children: d.updateDisabled ? (
          <>
            <b>
              {T.update}
              {d.updateDisabled === "installOnly" && <span className="pill" style={{ minHeight: 24, padding: "0 8px", marginLeft: 6 }}>{T.installOnlyChip}</span>}
            </b>
            <span>{T.keepsLooksLine}</span>
            <span className="why">{d.updateDisabled === "none" ? T.whyNone : d.updateDisabled === "installOnly" ? (goingBack ? T.whyPrevious : T.whyInstallOnly) : d.updateDisabled === "layout" ? T.whyLayout : T.whyTooOld(installed ?? "")}</span>
          </>
        ) : (
          <>
            <b>{d.finishing === "update" ? T.btnFinish("update") : T.update}</b>
            <span>{d.updateUnsure ? T.onlyIfGlizzy : T.newVersion}</span>
            <span className="o">{I.ok}{T.keepsLooks}</span>
            <span className="t">{T.updateTime(snap.detected?.baud)}</span>
          </>
        ),
      };
      const cards = d.preselect === "update" ? [updateCard, installCard] : [installCard, updateCard];
      const naming = hasNaming(v); // 1.0.0 has no naming: no field, no promise
      const nameOk = !naming || nameFits(snap.name);
      const nameHint = nameOk
        ? snap.mode === "update" ? `${T.nameHint} ${T.nameKeep}` : T.nameHint
        : cleanName(snap.name) === "-" ? T.nameDash : T.nameTooLong;
      const label =
        d.finishing === snap.mode ? T.btnFinish(snap.mode)
        : snap.mode === "install" ? T.btnInstall(v)
        : d.relation === "same" ? T.btnReinstall(v)
        : T.btnUpdate(v);
      body = (
        <>
          {h(T.found(short))}
          <p className="trust" style={{ marginTop: 6 }}>{status}</p>
          <RadioCards label={T.whatToDo} value={snap.mode} onChange={actions.chooseMode} options={cards} />
          {naming && <label className="gzname">
            <span className="l">{T.nameLabel}</span>
            <input
              type="text"
              value={snap.name}
              maxLength={64}
              autoComplete="off"
              spellCheck={false}
              placeholder="glizzy-XXXX"
              aria-describedby="gzname-hint"
              aria-invalid={!nameOk}
              onChange={(e) => actions.setName(e.target.value)}
            />
            <span className="h" id="gzname-hint">
              {nameHint}
            </span>
          </label>}
          <div className="acts">
            <button ref={goBtn} className="btn btn-pri" type="button" onClick={actions.go} disabled={!nameOk}>
              {label}
            </button>
          </div>
          {d.preselect === "install" && !goingBack && <p className="trust">{T.firstTime}</p>}
          {trust}
          {log}
        </>
      );
      if (s === "CONFIRM_ERASE") modal = <EraseDialog onBack={actions.cancelErase} onErase={actions.confirmErase} returnTo={goBtn.current} inline={inlineDialog} />;
      break;
    }

    case "WAIT_FILE":
    case "FLASHING":
    case "RESTARTING":
    case "VERIFY_BOOT": {
      const pr = snap.progress;
      const install = snap.mode === "install";
      const phase = s === "WAIT_FILE" ? "getting" : pr.phase;
      const dl = snap.download.total ? snap.download.loaded / snap.download.total : 0;
      const pct = Math.round(pr.fraction * 100);
      const items: [string, ReactNode][] = [
        ["getting", T.getting(v)],
        ...(install ? ([["erasing", T.erasing]] as [string, ReactNode][]) : []),
        ["writing", T.writing],
        ["checking", T.checkingWrite],
        ["restarting", T.restarting],
      ];
      const order = items.map(([k]) => k);
      const at = Math.max(0, order.indexOf(phase === "waking" ? "restarting" : phase));
      const hl =
        phase === "getting" ? `${T.getting(v)}… ${Math.round(dl * 100)} %`
        : phase === "erasing" ? `${T.erasing}…`
        : phase === "writing" ? `${T.writingH} ${pct} %`
        : phase === "checking" ? `${T.checkingWrite}…`
        : phase === "restarting" ? `${T.restarting}…`
        : T.waking;
      const sub = phase === "getting" ? T.gettingSub : phase === "erasing" ? T.erasingSub : null;
      const left = pr.eta ? ` · ${roundEta(pr.eta)}` : "";
      const valuetext =
        phase === "erasing" ? `Erasing the board, ${elapsed} seconds`
        : phase === "writing" ? `Writing, ${pct} percent${pr.eta ? `, ${roundEta(pr.eta).replace(" s ", " seconds ")}` : ""}`
        : phase === "getting" ? `Getting the firmware, ${Math.round(dl * 100)} percent`
        : hl.replace("…", "");
      const arc = phase === "getting" ? dl : phase === "erasing" ? 0 : phase === "writing" ? pr.fraction : 1;
      disc = {
        v: arc,
        glow: phase === "writing" || phase === "getting",
        face: mandala(Math.max(0.08, phase === "writing" ? pr.fraction : phase === "erasing" || phase === "getting" ? 0.08 : 1)),
        pct: phase === "writing" ? `${pct} %` : phase === "getting" ? `${Math.round(dl * 100)} %` : undefined,
        say:
          phase === "writing" ? `Writing, ${mb(pr.bytesDone)} of ${mb(pr.bytesTotal)} MB${left}`
          : phase === "erasing" ? `${T.erasing} · ${elapsed} s`
          : phase === "getting" ? T.gettingSub
          : hl,
      };
      body = (
        <>
          {h(hl)}
          {sub && <p>{sub}</p>}
          <ul className="chk">
            {items.map(([k, label], i) => (
              <li key={k}>
                <i className={i < at ? "ok" : i === at ? "now" : undefined} aria-hidden="true">{i < at ? "✓" : i + 1}</i>
                <span>
                  {i === at ? <b>{label}</b> : label}
                  {i === at && k === "erasing" && <span className="mono">{elapsed} s</span>}
                  <span className="sr">{i < at ? " (done)" : i === at ? " (now)" : ""}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="warn-line">{I.plug}{T.dontUnplug}</p>
          <div
            className="sr"
            role="progressbar"
            aria-label="Installing"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={phase === "writing" ? pct : phase === "getting" ? Math.round(dl * 100) : undefined}
            aria-valuetext={valuetext}
            aria-busy={phase === "erasing" || phase === "checking" || undefined}
          />
        </>
      );
      break;
    }

    case "SUCCESS":
    case "SUCCESS_UNHEARD": {
      const upd = snap.result?.mode === "update";
      allDone = true;
      disc = { v: 1, col: "#4DF5A6", face: <img src={`${MEDIA}/disc-rose.jpg`} alt="Glizzy's first look blooming in" />, say: `Glizzy ${v}` };
      body = (
        <>
          {h(upd ? T.updatedTitle(snap.result?.version ?? v) : T.successTitle, { fontSize: 32 })}
          {upd && <p>{T.looksThere}</p>}
          {snap.result?.name ? <p>{T.nameDone(snap.result.name)}</p> : snap.result?.nameAsked ? <p>{T.nameFailed}</p> : null}
          <p>{T.restartsItself}</p>
          <p>{shape === "medallion" ? T.stillDark175 : shape === "slab" ? T.stillDark169 : T.stillDark}</p>
          {s === "SUCCESS_UNHEARD" && (
            <p>
              <Link className="link" href={HELP.dark}>{T.darkLink}</Link>
            </p>
          )}
          <ul className="chk">
            <li><i>1</i><span>{T.startMode}</span></li>
            {!usb && <li><i>2</i><span><Link className="link" href={HELP.assemble}>{T.closeCase}</Link>{T.closeCaseRest}</span></li>}
          </ul>
          <div className="acts">
            <Link className="btn btn-pri" href={HELP.play}>{T.howToPlay}</Link>
            <button className="btn btn-sec" type="button" onClick={actions.flashAnother}>{T.another}</button>
          </div>
          {log}
        </>
      );
      break;
    }

    /* ------------------------------------------------------------------ errors */
    case "E_PORT_BUSY":
    case "E_PERMISSION": {
      const busy = s === "E_PORT_BUSY";
      disc = { track: ERR_TRACK, face: face() };
      body = (
        <ErrorBody
          head={h(busy ? T.busyTitle : T.permTitle)}
          lines={<p>{busy ? T.busyBody : T.permBody}</p>}
          ok={T.untouched}
          acts={<><button className="btn btn-pri" type="button" onClick={actions.retry}>{T.tryAgain}</button><Link className="go" href={busy ? HELP.busy : HELP.linux}>{T.moreHelp}</Link></>}
          log={log}
        />
      );
      break;
    }

    case "E_NO_SYNC":
      disc = usb
        ? { track: ERR_TRACK, face: face(), say: T.noSyncSayBare }
        : { track: ERR_TRACK, face: <Draw kind="pendant" back hl="button" label="The back of the pendant, the button flap ringed" />, say: T.noSyncSay };
      body = (
        <ErrorBody
          head={h(T.noSyncTitle)}
          lines={
            <>
              <p>{T.noSyncBody}</p>
              <ul className="chk">
                <li><i>1</i><span>{T.noSyncUnplug}</span></li>
                <li><i>2</i><span>{usb ? <>Hold <b>BOOT</b>{T.holdBootBare}</> : <>Hold <b>BOOT</b>: the button on the back of a bare board, or the flap on the lid.</>}</span></li>
                <li><i>3</i><span>Plug the cable back in, then let go.</span></li>
              </ul>
            </>
          }
          ok={T.untouched}
          acts={<><button className="btn btn-pri" type="button" onClick={actions.retry}>{T.connectAgain}</button><Link className="go" href={HELP.noAnswer}>{T.moreHelp}</Link></>}
          log={log}
        />
      );
      break;

    case "E_WRONG_CHIP":
    case "E_WRONG_BOARD":
    case "E_FLASH_SIZE": {
      const e = snap.error!;
      const other = e.foundBoard;
      disc = { track: WARN_TRACK, face: face() };
      let title = "";
      let line: ReactNode = null;
      let primary = T.tryAnother;
      if (s === "E_WRONG_CHIP") {
        title = T.wrongChipTitle(e.chip ?? "other chip");
        line = <p>{T.wrongChipBody}</p>;
      } else if (s === "E_FLASH_SIZE") {
        title = T.flashSizeTitle;
        line = <p>{T.flashSizeBody(e.needMb ?? 16, e.foundMb ?? 0)}</p>;
      } else if (other) {
        title = T.thatsA(boardChipName(other));
        line = <p>{other.status === "live" ? T.pickThat(boardShort(other), short) : goingBack ? T.prevNoneFor(boardShort(other)) : T.notOutFor(boardShort(other))}</p>;
        primary = other.status === "live" ? T.switchTo(boardChipName(other)) : T.disconnect;
        disc = {
          track: WARN_TRACK,
          face: <div className="pair">{faceOf(b)}{faceOf(other)}</div>,
          say: T.expectedFound(b ? boardChipName(b) : short, boardChipName(other)),
        };
      } else if (e.cap === 1) {
        title = T.cantTell.title;
        line = <p>{T.cantTell.body}</p>;
      } else {
        title = T.notPendantTitle(short);
        line = <p>{T.notPendantBody(b?.board ?? "")}</p>;
      }
      body = (
        <ErrorBody
          warn
          head={h(title, { marginTop: 6 })}
          lines={line}
          ok={T.untouched}
          acts={<>
            <button className="btn btn-pri" type="button" onClick={() => actions.startOver(other?.status === "live" ? other.id : undefined)}>{primary}</button>
            {other?.status === "live" ? null : <Link className="go" href={HELP.parts}>{T.whatToBuy}</Link>}
          </>}
        />
      );
      break;
    }

    case "E_DOWNLOAD": {
      const vnt = snap.error?.variant;
      disc = { track: ERR_TRACK, face: face() };
      body = (
        <ErrorBody
          head={h(vnt === "broken" ? T.dlBrokenTitle : vnt === "damaged" ? T.dlDamagedTitle : T.dlTitle)}
          lines={<p>{vnt === "broken" ? T.dlBrokenBody : vnt === "damaged" ? T.dlDamagedBody : T.dlBody}</p>}
          ok={T.notTouched}
          acts={
            vnt === "broken" ? (
              <button className="btn btn-pri" type="button" onClick={() => actions.startOver()}>{T.disconnect}</button>
            ) : (
              <button className="btn btn-pri" type="button" onClick={actions.retry}>{T.tryAgain}</button>
            )
          }
          log={log}
        />
      );
      break;
    }

    case "E_WRITE_FAILED": {
      const e = snap.error!;
      const m = e.mode ?? snap.mode;
      const md5 = e.variant === "md5";
      disc = { track: ERR_TRACK, face: face() };
      body = (
        <ErrorBody
          head={h(md5 ? T.md5Title : T.writeTitle)}
          lines={
            <>
              <p>{md5 ? T.md5Body : T.writeBody}</p>
              {e.lastBaud && <p><b>{T.writeLast}</b></p>}
            </>
          }
          ok={m === "update" ? T.looksKept : undefined}
          acts={
            <>
              <button className="btn btn-pri" type="button" onClick={actions.retry}>
                {e.lastBaud ? T.connect : md5 ? T.tryAgain : T.again(m)}
              </button>
              <Link className="go" href={HELP.partway}>{T.moreHelp}</Link>
            </>
          }
          log={log}
        />
      );
      break;
    }

    case "E_DISCONNECTED": {
      const m = snap.error?.mode ?? snap.mode;
      disc = { track: ERR_TRACK, face: face(), dim: true, say: T.unplugged };
      body = (
        <ErrorBody
          head={h(T.goneTitle)}
          lines={<p>{T.goneBody(m === "install" ? "Install" : "Update")}</p>}
          ok={m === "update" ? T.looksKept : undefined}
          acts={<><button className="btn btn-pri" type="button" onClick={() => actions.retry()}>{T.connect}</button><Link className="go" href={HELP.partway}>{T.moreHelp}</Link></>}
          log={log}
        />
      );
      break;
    }

    case "E_UNEXPECTED":
    default: {
      const e = snap.error;
      disc = { track: ERR_TRACK, face: face() };
      body = (
        <ErrorBody
          head={h(T.unexpectedTitle)}
          lines={<>{e?.name && <p className="trust">{e.name}</p>}{e?.afterWrite && <p>{T.unexpectedAfterWrite}</p>}</>}
          ok={e?.afterWrite ? undefined : T.untouched}
          acts={<button className="btn btn-pri" type="button" onClick={() => actions.startOver()}>{T.startOver}</button>}
          log={log}
        />
      );
    }
  }

  return (
    <div className="frame" aria-busy={s === "LOAD" || undefined}>
      {modal}
      <div>{s === "PICKING" ? <ChooserPicture usb={usb} /> : <StatusDisc {...disc} />}</div>
      <div>
        {s === "LOAD" ? (
          <ol className="stp skel" aria-hidden="true">
            {["Plug in", "Connect", "Check board", "Install or Update", "Done"].map((x) => (
              <li key={x}><span className="lbl">{x}</span></li>
            ))}
          </ol>
        ) : (
          <Stepper cur={cur} kind={kind} sums={sums} body={body} allDone={allDone} steps={goingBack ? STEPS_PREVIOUS : undefined} />
        )}
        {busy && <span className="sr">{T.dontUnplug}</span>}
      </div>
    </div>
  );
}

function ErrorBody({ head, lines, ok, acts, log, warn }: { head: ReactNode; lines: ReactNode; ok?: string; acts: ReactNode; log?: ReactNode; warn?: boolean }) {
  return (
    <>
      {warn ? (
        <p className="warn-line" style={{ marginTop: 0 }}>{I.warn}{T.wrongBoard}</p>
      ) : (
        <p className="err-line" style={{ marginTop: 0 }}>{I.err}{T.didntWork}</p>
      )}
      <div style={{ marginTop: 6 }}>{head}</div>
      {lines}
      {ok && <p className="ok-line">{I.ok}{ok}</p>}
      <div className="acts">{acts}</div>
      {log}
    </>
  );
}

/** Stand-in for the F3 screenshots: the browser's chooser with the board's row ringed. */
function ChooserPicture({ usb }: { usb?: boolean }) {
  const host = typeof location !== "undefined" ? location.host : "kpow.xyz";
  const port = usb ? "USB JTAG/serial debug unit" : "USB Single Serial";
  return (
    <div className="chooser" role="img" aria-label={`Your browser's port list, with the row named ${port} ringed. Choose it, then press Connect.`} style={{ marginTop: 8 }}>
      <div className="hd"><b>{host} wants to connect to a serial port</b></div>
      <div className="row"><span>Bluetooth-Incoming-Port</span></div>
      <div className="row hit"><span>{port} (cu.usbmodem…)</span><span>paired</span></div>
      <div className="row"><span>debug-console</span></div>
      <div className="ft"><span>Cancel</span><span className="p">Connect</span></div>
    </div>
  );
}

