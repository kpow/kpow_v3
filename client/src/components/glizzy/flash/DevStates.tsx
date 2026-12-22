// DEV ONLY (lazy-loaded behind import.meta.env.DEV): every flasher state without hardware.
// /glizzy/install?state=all stacks them; ?state=<name> shows one live-sized frame.
// &release=previous: the same states for the previous release (install only).
import { useState } from "react";
import { useGlizzyManifest, usePreviousManifest, type GlizzyManifest, type Release } from "@/lib/glizzy";
import { blankSnapshot, type Snapshot } from "@/lib/glizzy-flasher";
import { decideMode, selectBoard, type Found, type Layout, type PendingRecord } from "@/lib/glizzy-flasher-core";
import { FlashFrame, type FlashActions } from "./FlashFrame";
import { Unsupported } from "./Unsupported";

const LOG = [
  "12:04:29 download: glizzy128-v1.0.0-install.bin sha256 1546…8c31 ✓ (download checked)",
  "12:04:31 Connecting...",
  "12:04:31 Chip is ESP32-S3 (QFN56) (revision v0.2)",
  "12:04:31 Features: Wi-Fi, BLE, Embedded PSRAM 2MB (AP_3v3)",
  "12:04:31 MAC: ••:••:••:••:ab:64",
  "12:04:32 app at 0x10000: empty (0xFF)",
];

type Fx = { tag: string; note: string; make: (m: GlizzyManifest) => Partial<Snapshot> | "phone" | "browser" | "blocked" };

const ago = (s: number) => performance.now() - s * 1000;

function det(m: GlizzyManifest, found: Found, offered?: string, pending?: PendingRecord, layout: Layout = "ok", baud = 921600): Partial<Snapshot> {
  const b = selectBoard(m, null)!.board;
  const decision = decideMode(b, offered ?? m.version, found, pending, layout);
  return {
    state: "DETECTED",
    detected: { chip: "ESP32-S3", psramMb: b.psram_mb, flashMb: 16, mac: "68:ee:8f:c2:ab:64", decision, layout, baud },
    mode: decision.preselect,
    manifest: offered ? { ...m, version: offered } : m,
  };
}
const fl = (phase: Snapshot["progress"]["phase"], fraction: number, mode: "install" | "update" = "install", eta: number | null = null): Partial<Snapshot> => ({
  state: phase === "restarting" ? "RESTARTING" : phase === "waking" ? "VERIFY_BOOT" : "FLASHING",
  mode,
  since: ago(12),
  progress: { phase, fraction, bytesDone: 1582960 * fraction, bytesTotal: 1582960, eta },
});

const FX: Record<string, Fx> = {
  load: { tag: "LOAD", note: "Skeleton while the manifest loads.", make: () => ({ state: "LOAD" }) },
  unsupported: { tag: "UNSUPPORTED · F-02 B", note: "Safari or Firefox on a computer.", make: () => "browser" },
  "unsupported-blocked": { tag: "UNSUPPORTED · F-02 C", note: "Chrome/Edge with Web Serial off (policy, insecure page).", make: () => "blocked" },
  "unsupported-phone": { tag: "UNSUPPORTED · F-02 A", note: "Every phone and tablet.", make: () => "phone" },
  release_error: { tag: "RELEASE_ERROR", note: "Manifest fetch failed.", make: () => ({ state: "RELEASE_ERROR" }) },
  pick: { tag: "PICK_BOARD · F-01", note: "After pressing change.", make: () => ({ state: "PICK_BOARD" }) },
  plug_in: { tag: "PLUG_IN · F-03", note: "Landing state with one live board.", make: () => ({ state: "PLUG_IN" }) },
  "plug_in-reconnect": {
    tag: "PLUG_IN · cancelled + Reconnect + pending",
    note: "Picker closed, a granted port, an unfinished flash on record.",
    make: (m) => ({ state: "PLUG_IN", plug: { reconnect: true, hints: true, notice: "cancelled", pending: { mac: "x", board: m.boards[0].id, mode: "update", version: m.version, startedAt: Date.now() } } }),
  },
  "plug_in-unplugged": { tag: "PLUG_IN · unplugged", note: "Unplugged before writing: no error styling.", make: () => ({ state: "PLUG_IN", plug: { reconnect: false, hints: false, notice: "unplugged", pending: null } }) },
  picking: { tag: "PICKING · F-03 + F-04", note: "The browser's chooser is open.", make: () => ({ state: "PICKING" }) },
  connecting: { tag: "CONNECTING · F-05", note: "Probe, bootloader, stub. Counter, no spinner.", make: () => ({ state: "CONNECTING", since: ago(4) }) },
  checking_board: { tag: "CHECKING_BOARD", note: "Read-only guard.", make: () => ({ state: "CHECKING_BOARD", since: ago(6) }) },
  detected: { tag: "DETECTED · F-06 + F-07", note: "Launch case: bare board, Install preselected.", make: (m) => det(m, { kind: "none" }) },
  "detected-update": { tag: "DETECTED · later release", note: "Glizzy 1.0.0 on it, page offers 1.1.0.", make: (m) => det(m, { kind: "version", version: "1.0.0" }, "1.1.0") },
  "detected-same": { tag: "DETECTED · same version", note: "Reinstall (keeps looks).", make: (m) => det(m, { kind: "version", version: m.version }) },
  "detected-newer": { tag: "DETECTED · downgrade", note: "Board newer than the page.", make: (m) => det(m, { kind: "version", version: "1.2.0" }) },
  "detected-unsure": { tag: "DETECTED · couldn't tell", note: "Probe silent, header read failed.", make: (m) => det(m, { kind: "unsure" }) },
  "detected-installonly": {
    tag: "DETECTED · install_only (F-07b)", note: "Release changes the partition layout.",
    make: (m) => det({ ...m, boards: m.boards.map((b, i) => (i ? b : { ...b, install_only: true })) }, { kind: "version", version: "1.0.0" }, "1.1.0"),
  },
  "detected-finish": {
    tag: "DETECTED · finish the update", note: "Pending record for this MAC; header is garbage.",
    make: (m) => det(m, { kind: "none" }, undefined, { mac: "68:ee:8f:c2:ab:64", board: m.boards[0].id, mode: "update", version: m.version, startedAt: Date.now() }),
  },
  "detected-layout": { tag: "DETECTED · foreign partition table", note: "Another layout at 0x8000: Update off.", make: (m) => det(m, { kind: "unsure" }, undefined, undefined, "foreign") },
  "detected-slow": { tag: "DETECTED · 115200 fallback", note: "esptool-js fell back inside main(): slower times.", make: (m) => det(m, { kind: "version", version: "1.0.0" }, "1.1.0", undefined, "ok", 115200) },
  confirm: { tag: "CONFIRM_ERASE · F-07c", note: "Modal, Back focused, Esc = Back.", make: (m) => ({ ...det(m, { kind: "none" }), state: "CONFIRM_ERASE" }) },
  wait_file: { tag: "WAIT_FILE", note: "Confirmed before the download finished.", make: () => ({ state: "WAIT_FILE", download: { status: "loading", loaded: 1900000, total: 3100384 } }) },
  erasing: { tag: "FLASHING · erasing", note: "Indeterminate, elapsed counter.", make: () => fl("erasing", 0) },
  flashing: { tag: "FLASHING · F-08", note: "Only the arc moves. Announced every 25 %.", make: () => fl("writing", 0.42, "install", 40) },
  "flashing-update": { tag: "FLASHING · update", note: "No erase step.", make: () => fl("writing", 0.71, "update", 12) },
  checking: { tag: "FLASHING · checking", note: "MD5 verify after the write.", make: () => fl("checking", 1) },
  restarting: { tag: "RESTARTING", note: "Pending record cleared.", make: () => fl("restarting", 1) },
  verify_boot: { tag: "VERIFY_BOOT", note: "Listening for the version line.", make: () => fl("waking", 1) },
  success: { tag: "SUCCESS · F-09", note: "Boot line heard.", make: (m) => ({ ...det(m, { kind: "none" }), state: "SUCCESS", result: { mode: "install", version: m.version, name: null } }) },
  "success-update": { tag: "SUCCESS · update", note: "Looks kept.", make: (m) => ({ ...det(m, { kind: "version", version: "1.0.0" }), state: "SUCCESS", result: { mode: "update", version: m.version, name: "Kate's Glizzy" } }) },
  success_unheard: { tag: "SUCCESS_UNHEARD", note: "Write verified, no boot line.", make: (m) => ({ ...det(m, { kind: "none" }), state: "SUCCESS_UNHEARD", result: { mode: "install", version: m.version, name: null } }) },
  nosync: { tag: "E_NO_SYNC · E-12", note: "Manual BOOT recipe.", make: () => ({ state: "E_NO_SYNC", error: { code: "E_NO_SYNC" } }) },
  busy: { tag: "E_PORT_BUSY · E-11", note: "Another app has the port.", make: () => ({ state: "E_PORT_BUSY", error: { code: "E_PORT_BUSY" } }) },
  permission: { tag: "E_PERMISSION", note: "Linux dialout.", make: () => ({ state: "E_PERMISSION", error: { code: "E_PERMISSION" } }) },
  wrong: { tag: "E_WRONG_BOARD · E-01", note: "A 1.75C on another board's page.", make: (m) => ({ state: "E_WRONG_BOARD", error: { code: "E_WRONG_BOARD", cap: 1, foundBoard: m.boards.find((b) => b.id === "glizzy175") } }) },
  "wrong-169": { tag: "E_WRONG_BOARD · a 1.69", note: "Its pins say 1.69 (live or soon).", make: (m) => ({ state: "E_WRONG_BOARD", error: { code: "E_WRONG_BOARD", cap: 1, foundBoard: m.boards.find((b) => b.id === "glizzy169") } }) },
  "wrong-8mb": { tag: "E_WRONG_BOARD · 8 MB, neither", note: "8 MB like the 1.69 and the 1.75C, but neither's pins.", make: () => ({ state: "E_WRONG_BOARD", error: { code: "E_WRONG_BOARD", cap: 1, foundBoard: null } }) },
  "wrong-other": { tag: "E_WRONG_BOARD · E-02", note: "S3 without the 2 MB PSRAM.", make: () => ({ state: "E_WRONG_BOARD", error: { code: "E_WRONG_BOARD", cap: 0, foundBoard: null } }) },
  "wrong-chip": { tag: "E_WRONG_CHIP · E-03", note: "Not an S3.", make: () => ({ state: "E_WRONG_CHIP", error: { code: "E_WRONG_CHIP", chip: "ESP32-C3" } }) },
  "flash-size": { tag: "E_FLASH_SIZE", note: "4 MB flash.", make: () => ({ state: "E_FLASH_SIZE", error: { code: "E_FLASH_SIZE", needMb: 16, foundMb: 4 } }) },
  download: { tag: "E_DOWNLOAD · E-15", note: "Network.", make: () => ({ state: "E_DOWNLOAD", error: { code: "E_DOWNLOAD", variant: "network" } }) },
  "download-broken": { tag: "E_DOWNLOAD · broken", note: "Second hash mismatch.", make: () => ({ state: "E_DOWNLOAD", error: { code: "E_DOWNLOAD", variant: "broken" } }) },
  "write-failed": { tag: "E_WRITE_FAILED · E-13", note: "Retry at the next baud down.", make: () => ({ state: "E_WRITE_FAILED", mode: "update", error: { code: "E_WRITE_FAILED", variant: "write", mode: "update" } }) },
  "write-failed-last": { tag: "E_WRITE_FAILED · 115200 failed", note: "Change cable, Connect.", make: () => ({ state: "E_WRITE_FAILED", error: { code: "E_WRITE_FAILED", variant: "write", mode: "install", lastBaud: true } }) },
  md5: { tag: "E_WRITE_FAILED · E-14", note: "MD5 after write didn't match.", make: () => ({ state: "E_WRITE_FAILED", error: { code: "E_WRITE_FAILED", variant: "md5", mode: "install" } }) },
  disconnected: { tag: "E_DISCONNECTED · E-16", note: "Unplugged mid-write.", make: () => ({ state: "E_DISCONNECTED", error: { code: "E_DISCONNECTED", mode: "install" } }) },
  unexpected: { tag: "E_UNEXPECTED", note: "Anything else.", make: () => ({ state: "E_UNEXPECTED", error: { code: "E_UNEXPECTED", name: "TypeError" } }) },
};

const NOOP: FlashActions = {
  connect() {}, cancelConnect() {}, changeBoard() {}, pickBoard() {}, continueFromPick() {}, chooseMode() {}, setName() {},
  go() {}, confirmErase() {}, cancelErase() {}, retry() {}, startOver() {}, flashAnother() {}, retryLoad() {}, logText: () => LOG.join("\n"),
};

function Frame({ name, m, inline, release }: { name: string; m: GlizzyManifest; inline?: boolean; release: Release }) {
  const fx = FX[name];
  const [mode, setMode] = useState<"install" | "update" | null>(null);
  const made = fx.make(m);
  if (typeof made === "string") return <Unsupported why={made} />;
  const board = selectBoard(m, null)!.board;
  const snap: Snapshot = { ...blankSnapshot(), release, manifest: m, board, log: LOG, ...made };
  if (mode) snap.mode = mode;
  return <FlashFrame snap={snap} actions={{ ...NOOP, chooseMode: (x) => setMode(x) }} inlineDialog={inline} />;
}

/** &live=glizzy169: preview a board as if its release were out (live, the first board's images as stand-ins, listed first). */
function asLive(m: GlizzyManifest, id: string): GlizzyManifest {
  const p = m.boards.find((b) => b.install);
  const boards = m.boards.map((b) => (b.id === id ? { ...p, ...b, status: "live" as const, install: b.install ?? p?.install, update: b.update ?? p?.update } : b));
  return { ...m, boards: [...boards.filter((b) => b.id === id), ...boards.filter((b) => b.id !== id)] };
}

export default function DevStates({ which, release = "current" }: { which: string; release?: Release }) {
  const { data: latest } = useGlizzyManifest();
  const { data: previous } = usePreviousManifest();
  const raw = release === "previous" ? previous ?? undefined : latest;
  const first = new URLSearchParams(window.location.search).get("live");
  const data = raw && first ? asLive(raw, first) : raw;
  if (!data) return null;
  if (which !== "all" && FX[which]) return <Frame name={which} m={data} release={release} />;
  const names = which === "all" ? Object.keys(FX) : [];
  return (
    <div className="devboard">
      {!names.length && <p className="lead">Unknown state "{which}". Try ?state=all.</p>}
      {names.map((k) => (
        <div key={k}>
          <p className="label">
            <b>{FX[k].tag}</b>
            <a href={`?state=${k}${release === "previous" ? "&release=previous" : ""}`}>?state={k}</a>
            <span className="cap">{FX[k].note}</span>
          </p>
          <Frame name={k} m={data} inline release={release} />
        </div>
      ))}
    </div>
  );
}
