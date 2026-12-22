// Glizzy web flasher: the state machine and the esptool-js driver. UI-free.
// The page subscribes (useSyncExternalStore) and calls the action methods.
// Spec: docs/comps/glizzy-section/FLASHER_FLOW.md (states §1, defaults §2, safety §3, calls §5).
//
// Safety rules this file keeps:
// - nothing is written before the image is downloaded, size + SHA-256 + MD5 checked, and the user confirmed;
// - the board guard (chip, PSRAM cap, pins, flash size) runs before any write to flash, no override;
// - every raw open releases DTR/RTS at once; every exit releases them and closes the port;
// - writes are MD5-verified by esptool-js (calculateMD5Hash); success only after that passes.
import { ESPLoader, type IEspLoaderTerminal } from "esptool-js";
import { MANIFEST_URL, PREVIOUS_MANIFEST_URL, asPrevious, firmwareBase, type GlizzyBoard, type GlizzyImage, type GlizzyManifest, type Release } from "./glizzy";
import {
  APP_HEADER_READ,
  PENDING_KEY,
  ROM_BAUD,
  classifyOpenError,
  cleanName,
  nameFits,
  hasNaming,
  combineSignals,
  decideMode,
  etaSeconds,
  findBoard,
  flashMb,
  guardBoard,
  maskMac,
  md5Hex,
  nextBaud,
  parseAppHeader,
  PARTITIONS_ADDR,
  PARTITIONS_LEN,
  newestPending,
  parsePendingMap,
  pinsToRead,
  withPending,
  withoutPending,
  platformOf,
  quarter,
  roundEta,
  selectBoard,
  isFlashable,
  sha256Hex,
  startBaud,
  unsupportedReason,
  type AppHeader,
  type EnvInfo,
  type FlashMode,
  type Layout,
  type ModeDecision,
  type PendingRecord,
  type PinLevels,
  type Unsupported,
} from "./glizzy-flasher-core";
import { GlizzyTransport, RELEASED, RawSession, closeQuietly, getSerial, probeVersion, type GzSerial, type GzSerialPort } from "./glizzy-flasher-serial";

export type { FlashMode } from "./glizzy-flasher-core";

export type FlashState =
  | "LOAD"
  | "UNSUPPORTED"
  | "RELEASE_ERROR"
  | "PICK_BOARD"
  | "PLUG_IN"
  | "PICKING"
  | "CONNECTING"
  | "CHECKING_BOARD"
  | "DETECTED"
  | "CONFIRM_ERASE"
  | "WAIT_FILE"
  | "FLASHING"
  | "RESTARTING"
  | "VERIFY_BOOT"
  | "SUCCESS"
  | "SUCCESS_UNHEARD"
  | "E_PORT_BUSY"
  | "E_PERMISSION"
  | "E_NO_SYNC"
  | "E_WRONG_CHIP"
  | "E_WRONG_BOARD"
  | "E_FLASH_SIZE"
  | "E_DOWNLOAD"
  | "E_WRITE_FAILED"
  | "E_DISCONNECTED"
  | "E_UNEXPECTED";

export type Phase = "getting" | "erasing" | "writing" | "checking" | "restarting" | "waking";

export interface FlashError {
  code: FlashState;
  /** E_DOWNLOAD: network | damaged | broken (second hash mismatch). E_WRITE_FAILED: write | md5 */
  variant?: string;
  /** E_WRITE_FAILED: the 115200 attempt failed too */
  lastBaud?: boolean;
  mode?: FlashMode;
  chip?: string;
  cap?: number;
  foundBoard?: GlizzyBoard | null;
  needMb?: number;
  foundMb?: number;
  /** E_UNEXPECTED: error name; and whether writing had started */
  name?: string;
  afterWrite?: boolean;
}

export interface Detected {
  chip: string;
  psramMb: number;
  flashMb?: number;
  mac: string;
  decision: ModeDecision;
  /** the rate the loader really runs at (esptool-js may fall back to 115200 inside main()) */
  baud?: number;
  layout?: Layout;
}

export interface Snapshot {
  state: FlashState;
  /** "previous" = /glizzy/install?release=previous: the release before the current one, install only */
  release: Release;
  manifest: GlizzyManifest | null;
  board: GlizzyBoard | null;
  /** ?board= asked for a board that isn't out yet */
  fellBack: GlizzyBoard | null;
  unsupported: Unsupported | null;
  windows: boolean;
  plug: { reconnect: boolean; hints: boolean; notice: null | "cancelled" | "unplugged" | "disconnected"; pending: PendingRecord | null };
  /** performance.now() when the current state or phase began (for counters) */
  since: number;
  detected: Detected | null;
  mode: FlashMode;
  download: { status: "idle" | "loading" | "ok" | "error"; loaded: number; total: number };
  progress: { phase: Phase; fraction: number; bytesDone: number; bytesTotal: number; eta: number | null };
  error: FlashError | null;
  /** name: what the board confirmed (null = none); nameAsked: a name was typed for a release that has naming */
  result: { mode: FlashMode; version: string; name: string | null; nameAsked?: boolean } | null;
  /** The name typed before Install / Update (its Wi-Fi network's name); "" = none. */
  name: string;
  announce: { polite: string; alert: string; seq: number };
  log: readonly string[];
}

/** The slice of ESPLoader the flasher uses (a seam for the host tests). */
export type LoaderLike = Pick<ESPLoader, "main" | "chip" | "detectFlashSize" | "readFlash" | "writeFlash" | "readReg" | "writeReg">;

export interface FlasherOptions {
  env?: EnvInfo;
  boardParam?: string | null;
  /** which release to offer (default current) */
  release?: Release;
  storage?: Storage | null;
  /** tests only: a fake navigator.serial and loader */
  serial?: GzSerial | null;
  createLoader?: (o: { transport: GlizzyTransport; baudrate: number; romBaudrate: number; terminal: IEspLoaderTerminal }) => LoaderLike;
}

type Listener = () => void;

const BUSY: FlashState[] = ["FLASHING", "RESTARTING", "VERIFY_BOOT"];
const CONNECTED: FlashState[] = ["CONNECTING", "CHECKING_BOARD", "DETECTED", "CONFIRM_ERASE", "WAIT_FILE", "E_DOWNLOAD", "E_WRONG_CHIP", "E_WRONG_BOARD", "E_FLASH_SIZE"];
const BAUD_KEY = "glizzy.flash.baud";
/* ESP32-S3 registers: a pin's pad setup (+ 4 * pin), the levels of pins 0 to 31. */
const IO_MUX = 0x60009004;
const GPIO_IN = 0x6000403c;
/** GPIO function, input on, pull-down on */
const INPUT_PULLDOWN = (1 << 12) | (2 << 10) | (1 << 9) | (1 << 7);
const LOG_MAX = 3000;
const MAC_RE = /\b([0-9a-f]{2}:){5}[0-9a-f]{2}\b/gi;

/** The LOAD snapshot (also the page's skeleton before the flasher exists). */
export function blankSnapshot(): Snapshot {
  return {
    state: "LOAD",
    release: "current",
    manifest: null,
    board: null,
    fellBack: null,
    unsupported: null,
    windows: false,
    plug: { reconnect: false, hints: false, notice: null, pending: null },
    since: now(),
    detected: null,
    mode: "install",
    download: { status: "idle", loaded: 0, total: 0 },
    progress: { phase: "getting", fraction: 0, bytesDone: 0, bytesTotal: 0, eta: null },
    error: null,
    result: null,
    name: "",
    announce: { polite: "", alert: "", seq: 0 },
    log: [],
  };
}

class Cancelled extends Error {
  constructor() {
    super("cancelled");
  }
}

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
const clock = () => new Date().toTimeString().slice(0, 8);
const errText = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

export class GlizzyFlasher {
  private snap: Snapshot;
  private listeners = new Set<Listener>();
  private notifyQueued = false;
  private serial: GzSerial | null;
  private storage: Storage | null;
  private boardParam: string | null;
  /** the release this flasher offers (one flasher per release: see getFlasher) */
  readonly channel: Release;

  private port: GzSerialPort | null = null;
  private transport: GlizzyTransport | null = null;
  private loader: LoaderLike | null = null;
  private createLoader: NonNullable<FlasherOptions["createLoader"]>;
  private gen = 0;
  private lost = false;
  private probe: string | null = null;
  private header: AppHeader | null = null;
  private baud: number;
  private images = new Map<string, Uint8Array>();
  /** the running download, keyed by board id (switching boards must not reuse another board's) */
  private downloading: { board: string; p: Promise<boolean> } | null = null;
  private hashFailures = 0;
  private wakeLock: { release(): Promise<void> } | null = null;
  private eraseTicker: ReturnType<typeof setInterval> | null = null;
  private lastQuarter = -1;
  private disposed = false;
  private disposeWhenIdle = false;
  private partial = "";
  /** the raw (non-esptool) session in use: the probe or the boot listen. teardown closes it. */
  private raw: RawSession | null = null;
  private lastWriteBaud = 0;

  constructor(opts: FlasherOptions = {}) {
    this.serial = opts.serial !== undefined ? opts.serial : getSerial();
    this.createLoader = opts.createLoader ?? ((o) => new ESPLoader({ ...o, debugLogging: false }));
    this.storage = opts.storage !== undefined ? opts.storage : typeof localStorage !== "undefined" ? localStorage : null;
    this.boardParam = opts.boardParam ?? null;
    this.channel = opts.release ?? "current";
    const env: EnvInfo = opts.env ?? {
      ua: typeof navigator !== "undefined" ? navigator.userAgent : "",
      hasSerial: !!this.serial,
      mobileHint: (typeof navigator !== "undefined" && (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile) || false,
      maxTouchPoints: typeof navigator !== "undefined" ? navigator.maxTouchPoints : 0,
    };
    this.baud = startBaud(this.read(BAUD_KEY));
    this.snap = {
      ...blankSnapshot(),
      release: this.channel,
      unsupported: unsupportedReason(env),
      windows: platformOf(env.ua) === "windows",
    };
    this.platform = platformOf(env.ua);
  }
  private platform: ReturnType<typeof platformOf>;

  /* ---------------------------------------------------------------- store API */

  subscribe = (fn: Listener) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getSnapshot = () => this.snap;
  logText = () => this.snap.log.join("\n");
  get busy() {
    return BUSY.includes(this.snap.state);
  }

  private set(p: Partial<Snapshot>) {
    if (p.state && p.state !== this.snap.state) {
      p.since = p.since ?? now();
      this.line(`state ${p.state}`);
    }
    this.snap = { ...this.snap, ...p, log: this.snap.log };
    this.notify();
    // The page left mid-write: once the write ends (success or any error), close up.
    if (this.disposeWhenIdle && p.state && !BUSY.includes(p.state)) queueMicrotask(() => this.dispose());
  }
  private notify() {
    if (this.notifyQueued) return;
    this.notifyQueued = true;
    queueMicrotask(() => {
      this.notifyQueued = false;
      this.snap = { ...this.snap, log: this.logBuf.slice() };
      this.listeners.forEach((l) => l());
    });
  }
  private logBuf: string[] = [];
  private line(s: string) {
    const clean = s.replace(MAC_RE, (m) => maskMac(m)).replace(/\r/g, "");
    this.logBuf.push(`${clock()} ${clean}`);
    if (this.logBuf.length > LOG_MAX) this.logBuf.splice(0, this.logBuf.length - LOG_MAX);
    this.notify();
  }
  private say(polite: string) {
    this.snap = { ...this.snap, announce: { polite, alert: "", seq: this.snap.announce.seq + 1 } };
    this.notify();
  }
  private alert(alert: string) {
    this.snap = { ...this.snap, announce: { polite: "", alert, seq: this.snap.announce.seq + 1 } };
    this.notify();
  }

  private terminal: IEspLoaderTerminal = {
    clean: () => {},
    writeLine: (d: string) => {
      this.line(this.partial + d);
      this.partial = "";
    },
    write: (d: string) => {
      const parts = (this.partial + d).split(/\r?\n/);
      this.partial = parts.pop() ?? "";
      parts.filter((p) => p.trim()).forEach((p) => this.line(p));
    },
  };

  private read(k: string): string | null {
    try {
      return this.storage?.getItem(k) ?? null;
    } catch {
      return null;
    }
  }
  private write(k: string, v: string | null) {
    try {
      if (v === null) this.storage?.removeItem(k);
      else this.storage?.setItem(k, v);
    } catch {
      /* private mode */
    }
  }
  /* Pending records: one per board MAC (FLASHER_FLOW §3.3). */
  private pendingMap() {
    return parsePendingMap(this.read(PENDING_KEY), Date.now());
  }
  private savePending(map: ReturnType<typeof parsePendingMap>) {
    this.write(PENDING_KEY, Object.keys(map).length ? JSON.stringify(map) : null);
  }
  private pending(): PendingRecord | null {
    return newestPending(this.pendingMap());
  }
  private pendingFor(mac: string): PendingRecord | null {
    return this.pendingMap()[mac] ?? null;
  }
  private setPending(rec: PendingRecord) {
    this.savePending(withPending(this.pendingMap(), rec, Date.now()));
  }
  private clearPending(mac: string) {
    this.savePending(withoutPending(this.pendingMap(), mac));
  }

  /* ---------------------------------------------------------------- LOAD */

  async init(fetchManifest: () => Promise<GlizzyManifest | null> = () => defaultFetchManifest(this.channel)) {
    this.line(`Glizzy flasher · esptool-js 0.7.1 · ${this.snap.unsupported ? "no Web Serial (" + this.snap.unsupported + ")" : "Web Serial ok"}${this.channel === "previous" ? " · previous release" : ""}`);
    let m: GlizzyManifest;
    try {
      const got = await fetchManifest();
      if (!got || !Array.isArray(got.boards)) throw new Error("manifest: bad shape");
      // Going back is install only (erase): Update is off on every board, whatever the board has.
      m = this.channel === "previous" ? asPrevious(got) : got;
    } catch (e) {
      this.line(`manifest: ${errText(e)}`);
      if (this.snap.unsupported) return this.set({ state: "UNSUPPORTED" });
      this.set({ state: "RELEASE_ERROR" });
      this.alert("Couldn't load the firmware info.");
      return;
    }
    // No ?board=: preselect the board an unfinished write was on, so "finish it" is one click on.
    const pendingBoard = this.boardParam ? null : this.pending()?.board;
    const choice = selectBoard(m, this.boardParam ?? pendingBoard);
    this.set({ manifest: m, board: choice?.board ?? null, fellBack: choice?.fellBack ?? null });
    if (this.snap.unsupported) return this.set({ state: "UNSUPPORTED" });
    if (!choice) {
      this.set({ state: "RELEASE_ERROR" });
      return;
    }
    if (this.serial) {
      this.serial.addEventListener("disconnect", this.onSerialDisconnect);
      this.serial.addEventListener("connect", this.onSerialConnect);
    }
    this.toStart();
  }

  /** Every visit starts at Which board? (you may be back with a different board); ?board= only
   *  preselects. With one installable board there's nothing to ask, so it goes to Plug in. */
  private toStart() {
    const live = this.snap.manifest?.boards.filter(isFlashable).length ?? 0;
    if (live > 1) this.set({ state: "PICK_BOARD", detected: null, error: null, result: null });
    else this.toPlugIn({});
  }

  retryLoad() {
    this.set({ state: "LOAD" });
    void this.init();
  }

  /* ---------------------------------------------------------------- PICK_BOARD / PLUG_IN */

  changeBoard() {
    if (this.busy) return;
    void this.teardown();
    this.set({ state: "PICK_BOARD", detected: null, error: null });
  }

  pickBoard(id: string) {
    const b = this.snap.manifest?.boards.find((x) => x.id === id);
    if (!b || b.status !== "live" || !b.install || !b.update) return;
    this.set({ board: b, fellBack: null });
  }

  continueFromPick() {
    this.toPlugIn({});
  }

  private toPlugIn(o: { hints?: boolean; notice?: Snapshot["plug"]["notice"] }) {
    this.set({
      state: "PLUG_IN",
      detected: null,
      error: null,
      result: null,
      plug: { reconnect: false, hints: !!o.hints, notice: o.notice ?? null, pending: this.pending() },
    });
    void this.refreshGranted();
    void this.ensureDownloaded(false);
    if (o.notice === "unplugged") this.say("Board unplugged. Plug it back in.");
  }

  private async grantedPort(): Promise<GzSerialPort | null> {
    if (!this.serial) return null;
    try {
      const vids = new Set([0x1a86, 0x303a, parseInt(this.snap.board?.usb_vid ?? "0", 16)]);
      const ports = await this.serial.getPorts();
      if (this.port && ports.includes(this.port)) return this.port;
      return ports.find((p) => vids.has(p.getInfo().usbVendorId ?? -1)) ?? null;
    } catch {
      return null;
    }
  }

  private async refreshGranted() {
    const p = await this.grantedPort();
    if (this.snap.state === "PLUG_IN") this.set({ plug: { ...this.snap.plug, reconnect: !!p } });
  }

  private onSerialConnect = () => {
    if (this.snap.state === "PLUG_IN") void this.refreshGranted();
  };

  private onSerialDisconnect = (e: Event) => {
    if (!this.port || e.target !== this.port) {
      if (this.snap.state === "PLUG_IN") void this.refreshGranted();
      return;
    }
    this.onLost("usb disconnect event");
  };

  private onLost(why: string) {
    if (this.lost) return;
    this.lost = true;
    const st = this.snap.state;
    this.line(`board lost (${why}) in ${st}`);
    if (st === "FLASHING") {
      // writeFlash will throw; make the screen honest now.
      this.gen++;
      this.stopWriting();
      void this.teardown();
      this.set({ state: "E_DISCONNECTED", error: { code: "E_DISCONNECTED", mode: this.snap.mode } });
      this.alert("The board went away mid-write. Plug it back in.");
    } else if (st === "RESTARTING" || st === "VERIFY_BOOT") {
      // The write was verified before RESTARTING; the restart just wasn't heard.
      this.gen++;
      void this.teardown();
      this.finishSuccess(false, null, hasNaming(this.snap.manifest?.version) && !!cleanName(this.snap.name));
    } else if (st === "E_WRITE_FAILED") {
      this.gen++;
      void this.teardown();
      this.set({ state: "E_DISCONNECTED", error: { code: "E_DISCONNECTED", mode: this.snap.mode } });
    } else if (CONNECTED.includes(st) || st === "E_PORT_BUSY" || st === "E_NO_SYNC" || st === "E_PERMISSION") {
      this.gen++;
      void this.teardown();
      this.toPlugIn({ notice: "unplugged" });
    }
  }

  /* ---------------------------------------------------------------- PICKING / CONNECTING */

  /**
   * Connect / Reconnect. Must run straight from a click: requestPort needs the user gesture.
   * reuse = use the port the browser already granted (Reconnect).
   */
  async connect(o: { showAll?: boolean; reuse?: boolean } = {}) {
    if (!this.serial || this.busy) return;
    const g = ++this.gen;
    let port: GzSerialPort | null = null;
    if (o.reuse) port = await this.grantedPort();
    if (!port) {
      this.set({ state: "PICKING" });
      this.say("Your browser's port list is open. Pick the board, then press Connect.");
      try {
        port = await this.serial.requestPort(o.showAll ? {} : { filters: [{ usbVendorId: 0x1a86 }, { usbVendorId: 0x303a }] });
      } catch (e) {
        if (g !== this.gen) return;
        const name = (e as { name?: string })?.name;
        this.line(`port picker: ${errText(e)}`);
        if (name === "SecurityError") {
          this.set({ unsupported: "blocked", state: "UNSUPPORTED" });
          return;
        }
        this.toPlugIn({ hints: true, notice: "cancelled" });
        this.say("No board picked. Press Connect and pick the board this time.");
        return;
      }
    }
    if (g !== this.gen) return;
    if (this.port && this.port !== port) await this.teardown();
    this.port = port;
    const info = port.getInfo();
    this.line(`port: USB ${info.usbVendorId ? "0x" + info.usbVendorId.toString(16) : "?"}:${info.usbProductId ? "0x" + info.usbProductId.toString(16) : "?"}`);
    await this.runConnect({ manual: false });
  }

  /** Cancel link during CONNECTING: close the port, back to PLUG_IN. */
  async cancelConnect() {
    if (!["CONNECTING", "CHECKING_BOARD", "PICKING"].includes(this.snap.state)) return;
    this.gen++;
    await this.teardown();
    this.toPlugIn({});
  }

  private async runConnect(o: { manual: boolean; retryAfterWrite?: FlashMode }) {
    const g = ++this.gen;
    const check = () => {
      if (g !== this.gen || this.disposed) throw new Cancelled();
    };
    const board = this.snap.board!;
    const port = this.port!;
    this.lost = false;
    this.probe = null;
    this.header = null;
    this.set({ state: "CONNECTING", error: null, detected: o.retryAfterWrite ? this.snap.detected : null });
    if (!o.retryAfterWrite) this.say("Talking to the board.");
    try {
      // 1. version probe (skipped after the manual BOOT recipe: an EN pulse would leave download mode)
      if (!o.manual && !o.retryAfterWrite) {
        const opened = await this.withOpen(() => probeVersion(port, (s) => this.line(s), (r, on) => {
          if (on) this.raw = r;
          else if (this.raw === r) this.raw = null;
        }));
        check();
        if (!opened.ok) return;
        this.probe = opened.value;
        this.line(this.probe ? `probe: Glizzy ${this.probe} answered` : "probe: no version line");
      }
      // 2. ROM loader + stub
      const loaded = await this.withOpen(() => this.openLoader(o.manual ? "no_reset" : "default_reset"));
      check();
      if (!loaded.ok) return;
      if (!loaded.value && o.manual) {
        this.line("manual mode: no answer, trying the auto reset");
        const again = await this.withOpen(() => this.openLoader("default_reset"));
        check();
        if (!again.ok) return;
        loaded.value = again.value;
      }
      if (!loaded.value) {
        await this.teardown();
        this.set({ state: "E_NO_SYNC", error: { code: "E_NO_SYNC" } });
        this.alert("The board isn't answering. Nothing was changed on it.");
        return;
      }
      const loader = this.loader!;
      // 3. CHECKING_BOARD: read-only guard
      this.set({ state: "CHECKING_BOARD" });
      const chip = loader.chip.CHIP_NAME;
      const s3 = loader.chip as unknown as { getPsramCap?: (l: LoaderLike) => Promise<number> };
      const cap = s3.getPsramCap ? await s3.getPsramCap(loader) : null;
      check();
      const fSize = flashMb(await loader.detectFlashSize());
      check();
      const mac = await loader.chip.readMac(loader as ESPLoader);
      check();
      this.line(`guard: ${chip}, PSRAM cap ${cap}, flash ${fSize ?? "?"} MB`);
      const levels = chip === board.chip ? await this.readPins(loader, pinsToRead(this.snap.manifest!, cap)) : {};
      check();
      const guard = guardBoard(board, chip, cap, fSize, levels);
      if (!guard.ok) {
        await this.teardown();
        const m = this.snap.manifest!;
        if (guard.code === "E_WRONG_CHIP") this.set({ state: "E_WRONG_CHIP", error: { code: "E_WRONG_CHIP", chip } });
        else if (guard.code === "E_WRONG_BOARD") {
          const other = findBoard(m, guard.cap, levels);
          this.set({ state: "E_WRONG_BOARD", error: { code: "E_WRONG_BOARD", cap: guard.cap, foundBoard: other && other.id !== board.id ? other : null } });
        } else this.set({ state: "E_FLASH_SIZE", error: { code: "E_FLASH_SIZE", needMb: guard.needMb, foundMb: guard.foundMb } });
        this.alert("Wrong board. Nothing was changed on it.");
        return;
      }
      // 4. app header at the update offset (§2.1 signal 2)
      try {
        const bytes = await loader.readFlash(board.update!.offset, APP_HEADER_READ);
        this.header = parseAppHeader(bytes, board);
      } catch (e) {
        this.header = { kind: "error", reason: errText(e) };
      }
      check();
      const h = this.header;
      this.line(`app at 0x${board.update!.offset.toString(16)}: ${h.kind === "glizzy" ? "Glizzy " + h.version : h.reason}`);
      // 5. partition table: Update writes only the app, so the layout must be this release's
      const layout = await this.readLayout(loader, board);
      check();
      const linkBaud = this.transport?.baudrate ?? this.baud;
      if (linkBaud !== this.baud) this.line(`loader: link fell back to ${linkBaud} baud`);

      // E_WRITE_FAILED retry: same board? then write again straight away.
      const mode = o.retryAfterWrite;
      if (mode && this.snap.detected?.mac === mac && (mode === "install" || layout === "ok" || layout === null)) {
        this.set({ state: "DETECTED", detected: { ...this.snap.detected, baud: linkBaud, layout } });
        await this.flash(mode);
        return;
      }
      const mine = this.pendingFor(mac);
      const decision = decideMode(board, this.snap.manifest!.version, combineSignals(this.probe, h), mine, layout);
      this.set({
        state: "DETECTED",
        detected: { chip, psramMb: board.psram_mb, flashMb: fSize, mac, decision, baud: linkBaud, layout },
        mode: decision.preselect,
      });
      const f = decision.found;
      this.say(
        `Board found. ${board.name}${f.kind === "version" ? ` with Glizzy ${f.version}` : f.kind === "none" ? ", no Glizzy on it yet" : ""}. ${decision.preselect === "update" ? "Update" : "Install"} is selected.`,
      );
    } catch (e) {
      if (e instanceof Cancelled || g !== this.gen || this.disposed) return; // cancelled mid-step
      this.unexpected(e, false);
    }
  }

  /** Each pin as an input with the chip's pull-down on: 1 = the board pulls it up. Puts the pins back. */
  private async readPins(loader: LoaderLike, pins: number[]): Promise<PinLevels> {
    const levels: PinLevels = {};
    if (!pins.length) return levels;
    const old: number[] = [];
    for (const p of pins) old.push(await loader.readReg(IO_MUX + 4 * p));
    for (const p of pins) await loader.writeReg(IO_MUX + 4 * p, INPUT_PULLDOWN);
    const v = await loader.readReg(GPIO_IN);
    for (let i = 0; i < pins.length; i++) await loader.writeReg(IO_MUX + 4 * pins[i], old[i]);
    for (const p of pins) levels[p] = ((v >>> p) & 1) as 0 | 1;
    this.line(`pins: ${pins.map((p) => `${p}=${levels[p]}`).join(" ")}`);
    return levels;
  }

  private async readLayout(loader: LoaderLike, board: GlizzyBoard): Promise<Layout> {
    if (!board.partitions_sha256) return null;
    try {
      const bytes = await loader.readFlash(PARTITIONS_ADDR, PARTITIONS_LEN);
      const sha = await sha256Hex(bytes);
      const ok = sha === board.partitions_sha256.toLowerCase();
      this.line(`partitions at 0x8000: ${ok ? "this release's layout" : "another layout (" + sha.slice(0, 8) + "…)"}`);
      return ok ? "ok" : "foreign";
    } catch (e) {
      this.line(`partitions at 0x8000: ${errText(e)}`);
      return "unknown";
    }
  }

  /** Run an open-ish step; map open() failures to E_PORT_BUSY / E_PERMISSION (one silent retry for "already open"). */
  private async withOpen<T>(fn: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false }> {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return { ok: true, value: await fn() };
      } catch (e) {
        if (e instanceof Cancelled) throw e;
        const kind = classifyOpenError(e, this.platform);
        this.line(`open: ${errText(e)} (${kind})`);
        if (kind === "retry" && attempt === 0) {
          await this.teardown(true);
          continue;
        }
        if (kind === "busy" || kind === "permission") {
          await this.teardown(true);
          const code = kind === "busy" ? "E_PORT_BUSY" : "E_PERMISSION";
          this.set({ state: code, error: { code } });
          this.alert(kind === "busy" ? "Something else is using the board." : "Your computer blocked the port.");
          return { ok: false };
        }
        throw e;
      }
    }
    return { ok: false };
  }

  /** New Transport + ESPLoader, main(). Resolves false on no sync; throws on open errors. */
  private async openLoader(mode: "default_reset" | "no_reset"): Promise<boolean> {
    await this.teardown(true);
    const transport = new GlizzyTransport(this.port as never, false);
    transport.setDeviceLostCallback(() => this.onLost("read error"));
    const loader = this.createLoader({ transport, baudrate: this.baud, romBaudrate: ROM_BAUD, terminal: this.terminal });
    this.transport = transport;
    this.loader = loader;
    this.line(`loader: ${mode}, ${this.baud} baud`);
    try {
      await loader.main(mode);
      return true;
    } catch (e) {
      const kind = classifyOpenError(e, this.platform);
      if (kind !== "other") throw e; // open() failed: the caller maps it
      this.line(`loader: ${errText(e)}`);
      await this.teardown(true);
      if (this.lost) throw new Cancelled();
      return false;
    }
  }

  /* ---------------------------------------------------------------- DETECTED / CONFIRM */

  chooseMode(m: FlashMode) {
    const d = this.snap.detected?.decision;
    if (this.snap.state !== "DETECTED" || !d) return;
    if (m === "update" && d.updateDisabled) return;
    this.set({ mode: m });
  }

  /** The name field in DETECTED. */
  setName(v: string) {
    if (this.snap.state !== "DETECTED") return;
    this.set({ name: v.slice(0, 64) });
  }

  /** The primary button in DETECTED. */
  go() {
    if (this.snap.state !== "DETECTED") return;
    if (!nameFits(this.snap.name)) return;
    if (this.snap.mode === "install") this.set({ state: "CONFIRM_ERASE" });
    else void this.flash("update");
  }

  cancelErase() {
    if (this.snap.state === "CONFIRM_ERASE") this.set({ state: "DETECTED" });
  }

  confirmErase() {
    if (this.snap.state === "CONFIRM_ERASE") void this.flash("install");
  }

  /* ---------------------------------------------------------------- download */

  private imageKey(b: GlizzyBoard, m: FlashMode) {
    return `${b.id}:${m}:${b[m]!.sha256}`;
  }

  /** Download + verify both images for the board. Resolves true when both are in memory. */
  private ensureDownloaded(reload: boolean): Promise<boolean> {
    const b = this.snap.board;
    if (!b?.install || !b.update) return Promise.resolve(false);
    const modes: FlashMode[] = ["install", "update"];
    if (modes.every((m) => this.images.has(this.imageKey(b, m)))) {
      const total = b.install.size + b.update.size;
      this.set({ download: { status: "ok", loaded: total, total } });
      return Promise.resolve(true);
    }
    if (this.downloading && this.downloading.board === b.id && !reload) return this.downloading.p;
    const total = b.install.size + b.update.size;
    const loaded: Record<string, number> = {};
    const mine = () => this.snap.board?.id === b.id;
    this.set({ download: { status: "loading", loaded: 0, total } });
    const run = async () => {
      try {
        await Promise.all(
          modes.map(async (m) => {
            if (this.images.has(this.imageKey(b, m))) {
              loaded[m] = b[m]!.size;
              return;
            }
            const data = await this.fetchImage(b[m]!, reload, (n) => {
              loaded[m] = n;
              if (mine()) this.set({ download: { status: "loading", loaded: Object.values(loaded).reduce((a, x) => a + x, 0), total } });
            });
            this.images.set(this.imageKey(b, m), data);
          }),
        );
        if (mine()) this.set({ download: { status: "ok", loaded: total, total } });
        return true;
      } catch (e) {
        this.line(`download: ${errText(e)}`);
        if (mine()) this.set({ download: { ...this.snap.download, status: "error" } });
        this.downloadError = (e as { variant?: string }).variant ?? "network";
        return false;
      } finally {
        if (this.downloading?.board === b.id) this.downloading = null;
      }
    };
    const entry = { board: b.id, p: run() };
    this.downloading = entry;
    return entry.p;
  }
  private downloadError = "network";

  private async fetchImage(img: GlizzyImage, reload: boolean, onBytes: (n: number) => void): Promise<Uint8Array> {
    const url = firmwareBase(this.channel) + img.file;
    this.line(`download: ${img.file} (${img.size} B)`);
    const res = await fetch(url, { cache: reload ? "reload" : "default" });
    if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status} for ${img.file}`), { variant: "network" });
    const buf = new Uint8Array(img.size);
    let n = 0;
    if (res.body) {
      const r = res.body.getReader();
      for (;;) {
        const { value, done } = await r.read();
        if (done) break;
        if (n + value.length > img.size) throw this.damaged(`${img.file}: more bytes than the manifest says`);
        buf.set(value, n);
        n += value.length;
        onBytes(n);
      }
    } else {
      const all = new Uint8Array(await res.arrayBuffer());
      if (all.length > img.size) throw this.damaged(`${img.file}: more bytes than the manifest says`);
      buf.set(all);
      n = all.length;
    }
    if (n !== img.size) throw this.damaged(`${img.file}: ${n} B, expected ${img.size}`);
    const sha = await sha256Hex(buf);
    if (sha !== img.sha256.toLowerCase()) throw this.damaged(`${img.file}: sha256 ${sha.slice(0, 8)}… ≠ manifest`);
    const md5 = md5Hex(buf);
    if (img.md5 && md5 !== img.md5.toLowerCase()) throw this.damaged(`${img.file}: md5 ≠ manifest`);
    this.hashFailures = 0;
    this.line(`download: ${img.file} sha256 ${sha.slice(0, 4)}…${sha.slice(-4)} ✓ (download checked)`);
    return buf;
  }
  private damaged(msg: string) {
    this.hashFailures++;
    return Object.assign(new Error(msg), { variant: this.hashFailures >= 2 ? "broken" : "damaged" });
  }

  /* ---------------------------------------------------------------- WAIT_FILE / FLASHING */

  private async flash(mode: FlashMode) {
    const g = ++this.gen;
    const board = this.snap.board!;
    const total = mode === "install" ? board.install!.size : board.update!.size + (board.otadata?.size ?? 0);
    this.set({ mode, error: null, progress: { phase: "getting", fraction: 0, bytesDone: 0, bytesTotal: total, eta: null } });

    // WAIT_FILE: nothing is written until the image is verified in memory.
    if (!this.images.has(this.imageKey(board, mode))) {
      this.set({ state: "WAIT_FILE" });
      this.say(`Getting Glizzy ${this.snap.manifest!.version}.`);
      let ok = await this.ensureDownloaded(false);
      if (!ok && this.downloadError !== "broken") ok = await this.ensureDownloaded(true);
      if (g !== this.gen) return;
      if (!ok) {
        this.set({ state: "E_DOWNLOAD", error: { code: "E_DOWNLOAD", variant: this.downloadError, mode } });
        this.alert("Couldn't get the firmware. Your board hasn't been touched.");
        return;
      }
    }
    if (g !== this.gen || this.disposed) return;
    const image = this.images.get(this.imageKey(board, mode));
    if (!image) {
      // never write the pending record (or anything) without this board's verified image
      this.line(`download: no verified ${mode} image for ${board.id}`);
      this.set({ state: "E_DOWNLOAD", error: { code: "E_DOWNLOAD", variant: "network", mode } });
      return;
    }
    const loader = this.loader;
    const det = this.snap.detected;
    const mac = det?.mac;
    if (!loader || !this.transport || !mac || this.lost) {
      this.toPlugIn({ notice: "unplugged" });
      return;
    }
    // defence in depth: Update only on this release's partition layout and when the decision allows it
    if (mode === "update" && (det.decision.updateDisabled || det.layout === "foreign" || det.layout === "unknown")) {
      this.line(`update refused: ${det.decision.updateDisabled ?? "layout " + det.layout}`);
      this.set({ state: "DETECTED", mode: "install" });
      return;
    }

    const files: { data: Uint8Array; address: number }[] =
      mode === "install"
        ? [{ data: image, address: board.install!.offset }]
        : [
            ...(board.otadata ? [{ data: new Uint8Array(board.otadata.size).fill(0xff), address: board.otadata.offset }] : []),
            { data: image, address: board.update!.offset },
          ];
    const sizes = files.map((f) => f.data.length);
    const sum = sizes.reduce((a, b) => a + b, 0);
    const erase = mode === "install" && board.install!.erase;

    // FLASHING: record, guard rails, then write.
    const writeBaud = this.transport.baudrate || this.baud; // esptool-js may have fallen back inside main()
    this.lastWriteBaud = writeBaud;
    this.setPending({ mac, board: board.id, mode, version: this.snap.manifest!.version, startedAt: Date.now() });
    this.armWriting();
    this.lastQuarter = -1;
    const phase0: Phase = erase ? "erasing" : "writing";
    this.set({ state: "FLASHING", progress: { phase: phase0, fraction: 0, bytesDone: 0, bytesTotal: sum, eta: null } });
    this.say(erase ? "Erasing the board. Don't unplug it." : "Writing firmware. Don't unplug it.");
    if (erase) this.startEraseTicker();
    let writeT0 = 0;
    try {
      await loader.writeFlash({
        fileArray: files,
        flashSize: "keep",
        flashMode: "keep",
        flashFreq: "keep",
        eraseAll: erase,
        compress: true,
        calculateMD5Hash: (img: Uint8Array) => md5Hex(img),
        reportProgress: (i: number, written: number, tot: number) => {
          if (g !== this.gen) return;
          if (!writeT0) {
            writeT0 = now();
            this.stopEraseTicker();
          }
          const before = sizes.slice(0, i).reduce((a, b) => a + b, 0);
          const done = before + (tot ? (sizes[i] * written) / tot : 0);
          const fraction = Math.min(1, done / sum);
          const last = i === files.length - 1 && written >= tot;
          const phase: Phase = last ? "checking" : "writing";
          const prevPhase = this.snap.progress.phase;
          this.set({
            progress: { phase, fraction, bytesDone: done, bytesTotal: sum, eta: etaSeconds(done, sum, now() - writeT0) },
            since: phase !== prevPhase ? now() : this.snap.since,
          });
          const pct = Math.round(fraction * 100);
          const q = quarter(pct);
          if (phase === "checking" && prevPhase !== "checking") this.say("Checking the write.");
          else if (phase === "writing" && prevPhase !== "writing") this.say("Writing Glizzy.");
          else if (q > this.lastQuarter && q < 100 && q > 0) this.say(`Writing, ${q} percent.`);
          if (q > this.lastQuarter) this.lastQuarter = q;
        },
      });
    } catch (e) {
      this.stopEraseTicker();
      if (g !== this.gen) return; // onLost already moved to E_DISCONNECTED
      this.stopWriting();
      const lost = this.lost || /NetworkError|device has been lost|disconnected/i.test(errText(e));
      this.line(`write: ${errText(e)}`);
      if (lost) {
        await this.teardown();
        this.set({ state: "E_DISCONNECTED", error: { code: "E_DISCONNECTED", mode } });
        this.alert("The board went away mid-write. Plug it back in.");
        return;
      }
      const md5 = /MD5/i.test(errText(e));
      this.set({ state: "E_WRITE_FAILED", error: { code: "E_WRITE_FAILED", variant: md5 ? "md5" : "write", mode, lastBaud: nextBaud(writeBaud) === null } });
      this.alert(md5 ? "That didn't land cleanly. Your board can be fixed by running this again." : "The write stopped partway. Running this again fixes it.");
      return;
    }
    if (g !== this.gen) return;
    this.stopEraseTicker();

    // RESTARTING: the write is MD5-verified. Clear this board's record, drop the guards.
    this.clearPending(mac);
    this.write(BAUD_KEY, String(writeBaud)); // the rate the write really ran at
    this.stopWriting();
    this.set({ state: "RESTARTING", progress: { ...this.snap.progress, phase: "restarting", fraction: 1, eta: null } });
    this.say("Restarting the board.");
    let heard: string | null = null;
    let named: string | null = null;
    try {
      const port = this.port!;
      await this.teardown(true);
      const s = new RawSession(port, (x) => this.line(x));
      this.raw = s;
      await s.open();
      try {
        await s.resetToApp();
        if (g !== this.gen) return;
        this.set({ state: "VERIFY_BOOT", progress: { ...this.snap.progress, phase: "waking" } });
        heard = await s.waitVersion(8000, 2500);
        const name = hasNaming(this.snap.manifest?.version) ? cleanName(this.snap.name) : "";
        if (heard && name && g === this.gen) {
          await s.send(`name ${name}\n`);
          named = await s.waitText(/glizzy: name saved: ([^\r\n]*)/, 2500);
          this.line(named ? `name: saved ${named}` : "name: no answer");
          if (named === "(none)") named = null; // the firmware's word for "no name"
        }
      } finally {
        await s.close();
        if (this.raw === s) this.raw = null;
      }
    } catch (e) {
      this.line(`restart: ${errText(e)}`);
    }
    if (g !== this.gen) return;
    this.port = null;
    const ok = heard === this.snap.manifest!.version;
    this.line(heard ? `boot: heard Glizzy ${heard}` : "boot: no version line heard");
    this.finishSuccess(ok, named, hasNaming(this.snap.manifest?.version) && !!cleanName(this.snap.name));
  }

  private finishSuccess(heard: boolean, name: string | null = null, nameAsked = false) {
    const mode = this.snap.mode;
    const version = this.snap.manifest!.version;
    const mac = this.snap.detected?.mac;
    if (mac) this.clearPending(mac);
    this.set({ state: heard ? "SUCCESS" : "SUCCESS_UNHEARD", result: { mode, version, name, nameAsked } });
    this.say(`Done. Glizzy ${version} is ${mode === "update" ? "updated. Your saved looks are kept." : "installed."}`);
  }

  private startEraseTicker() {
    this.stopEraseTicker();
    const t0 = now();
    this.eraseTicker = setInterval(() => {
      const s = Math.round((now() - t0) / 1000);
      this.say(`Erasing the board, ${s} seconds.`);
    }, 15000);
  }
  private stopEraseTicker() {
    if (this.eraseTicker) clearInterval(this.eraseTicker);
    this.eraseTicker = null;
  }

  private onBeforeUnload = (e: BeforeUnloadEvent) => {
    e.preventDefault();
    e.returnValue = "";
    return "";
  };
  private onVisible = () => {
    if (document.visibilityState === "visible" && this.snap.state === "FLASHING" && !this.wakeLock) void this.lockScreen();
  };
  private async lockScreen() {
    try {
      const wl = (navigator as Navigator & { wakeLock?: { request(t: "screen"): Promise<{ release(): Promise<void> }> } }).wakeLock;
      this.wakeLock = (await wl?.request("screen")) ?? null;
    } catch {
      this.wakeLock = null;
    }
  }
  private armWriting() {
    if (typeof window === "undefined") return;
    window.addEventListener("beforeunload", this.onBeforeUnload);
    document.addEventListener("visibilitychange", this.onVisible);
    void this.lockScreen();
  }
  private stopWriting() {
    if (typeof window === "undefined") return;
    window.removeEventListener("beforeunload", this.onBeforeUnload);
    document.removeEventListener("visibilitychange", this.onVisible);
    const wl = this.wakeLock;
    this.wakeLock = null;
    void wl?.release().catch(() => {});
  }

  /* ---------------------------------------------------------------- recovery actions */

  /** The error panel's primary button. */
  async retry() {
    const s = this.snap.state;
    const err = this.snap.error;
    if (s === "E_PORT_BUSY" || s === "E_PERMISSION") {
      if (this.port) return this.runConnect({ manual: false });
      return this.connect();
    }
    if (s === "E_NO_SYNC") {
      // after the manual BOOT recipe the board may come back as a new port object
      const p = await this.grantedPort();
      if (!p) return this.connect();
      this.port = p;
      return this.runConnect({ manual: true });
    }
    if (s === "E_DOWNLOAD") {
      if (err?.variant === "broken") return;
      if (!this.loader || this.lost) return this.toPlugIn({});
      this.set({ state: "DETECTED" });
      return this.flash(err?.mode ?? this.snap.mode);
    }
    if (s === "E_WRITE_FAILED") {
      const nb = nextBaud(this.lastWriteBaud || this.baud);
      if (nb === null || !this.port) {
        await this.teardown();
        return this.connect();
      }
      this.baud = nb;
      this.line(`retry: next baud ${nb}`);
      return this.runConnect({ manual: false, retryAfterWrite: err?.mode ?? this.snap.mode });
    }
    if (s === "E_DISCONNECTED") return this.connect({ reuse: true });
    return this.startOver();
  }

  /** Disconnect / Try another board / Start over. board: switch to this one ("Switch to the 1.69"). */
  async startOver(board?: string) {
    if (this.busy) return;
    this.gen++;
    await this.teardown();
    if (board) this.pickBoard(board);
    this.toPlugIn({});
  }

  /** Flash another board: firmware stays in memory. */
  async flashAnother() {
    this.gen++;
    await this.teardown();
    this.probe = null;
    this.header = null;
    this.set({ name: "" }); // a name is one unit's
    this.toStart(); // the next board may be the other kind
  }

  /* ---------------------------------------------------------------- teardown */

  /** Close the loader/port, signals released first. keepPort = keep the handle for a reopen. */
  private async teardown(keepPort = false) {
    const raw = this.raw;
    this.raw = null;
    if (raw) await raw.close(); // cancels its reader so the port can close
    const t = this.transport;
    const port = this.port;
    this.transport = null;
    this.loader = null;
    if (t) {
      try {
        if (port?.readable || port?.writable) await port.setSignals(RELEASED);
      } catch {
        /* */
      }
      try {
        await t.disconnect();
      } catch {
        /* already closed */
      }
    }
    await closeQuietly(port);
    if (!keepPort) this.port = null;
  }

  /** Page mounted again while a write was running: stay alive. */
  retain() {
    this.disposeWhenIdle = false;
  }

  /** Page unmounted. Mid-write: finish first (closing the port now would half-write the board). */
  release() {
    // WAIT_FILE has written nothing: cancel it (gen++ in dispose stops the pending write).
    if (this.busy) this.disposeWhenIdle = true;
    else this.dispose();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.gen++;
    this.stopEraseTicker();
    this.stopWriting();
    this.serial?.removeEventListener("disconnect", this.onSerialDisconnect);
    this.serial?.removeEventListener("connect", this.onSerialConnect);
    void this.teardown();
    this.listeners.clear();
  }
  get isDisposed() {
    return this.disposed;
  }

  private unexpected(e: unknown, afterWrite: boolean) {
    this.line(`unexpected: ${errText(e)}`);
    this.stopWriting();
    void this.teardown();
    this.set({ state: "E_UNEXPECTED", error: { code: "E_UNEXPECTED", name: e instanceof Error ? e.name : "Error", afterWrite } });
    this.alert("Something unexpected went wrong.");
  }
}

async function defaultFetchManifest(release: Release): Promise<GlizzyManifest> {
  const res = await fetch(release === "previous" ? PREVIOUS_MANIFEST_URL : MANIFEST_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* One flasher per tab: it outlives the page while a write is running (SPA navigation). */
let current: GlizzyFlasher | null = null;
export function getFlasher(opts: FlasherOptions): { flasher: GlizzyFlasher; fresh: boolean } {
  const release = opts.release ?? "current";
  // Reuse it for the same release, and for the other one while a write runs (it must finish, and
  // this page shows its progress). Otherwise the other release's flasher goes and this page gets its own.
  if (current && !current.isDisposed && (current.channel === release || current.busy)) return { flasher: current, fresh: false };
  current?.dispose();
  current = new GlizzyFlasher(opts);
  return { flasher: current, fresh: true };
}
