// Glizzy flasher: pure logic. No DOM, no Web Serial, no React: everything here
// runs in node for the unit checks. Spec: docs/comps/glizzy-section/FLASHER_FLOW.md.
import { compareVersions, type BoardPins, type GlizzyBoard, type GlizzyManifest } from "./glizzy";

export type FlashMode = "install" | "update";

/* ------------------------------------------------------------------ manifest */

export interface BoardChoice {
  board: GlizzyBoard;
  /** set when ?board= named a board that can't be flashed yet */
  fellBack?: GlizzyBoard;
}

/** Pick the board to flash: ?board= if it's live, else the first live board. */
export function selectBoard(m: GlizzyManifest, param?: string | null): BoardChoice | null {
  const live = m.boards.filter(isFlashable);
  if (!live.length) return null;
  if (param) {
    const asked = m.boards.find((b) => b.id === param);
    if (asked && isFlashable(asked)) return { board: asked };
    if (asked) return { board: live[0], fellBack: asked };
  }
  return { board: live[0] };
}

/** live, with both images and the fields the guard needs */
export function isFlashable(b: GlizzyBoard): boolean {
  return b.status === "live" && !!b.install && !!b.update;
}

/* The 1.69 and the 1.75C are the same chip with the same memory on the same USB. Their I2C
   pull-ups sit on different pins, so the loader reads those (inputs, the chip's pull-down on).
   Measured on both boards, 2026-12-21/22. */

/** What the loader read: pin -> 1 when the board pulls it up. */
export type PinLevels = Record<number, 0 | 1>;

/** Manifests before 1.3.0 have no pins; the 1.75C is in some of those. */
const PINS_175: BoardPins = { high: [14, 15], low: [10] };
export function boardPins(b: GlizzyBoard): BoardPins | undefined {
  return b.pins ?? (b.id === "glizzy175" ? PINS_175 : undefined);
}
/** The pins to read for a chip with this PSRAM cap (none when the cap alone names the board). */
export function pinsToRead(m: GlizzyManifest, cap: number | null): number[] {
  const all = m.boards.filter((b) => b.psram_cap === cap).flatMap((b) => [...(boardPins(b)?.high ?? []), ...(boardPins(b)?.low ?? [])]);
  return Array.from(new Set(all)).sort((x, y) => x - y);
}
export function pinsMatch(b: GlizzyBoard, levels: PinLevels): boolean {
  const p = boardPins(b);
  return !p || (p.high.every((n) => levels[n] === 1) && p.low.every((n) => levels[n] === 0));
}

/** The manifest board that was plugged in (for "That's a 1.75C"), if it's one of them. */
export function findBoard(m: GlizzyManifest, cap: number, levels: PinLevels): GlizzyBoard | undefined {
  return m.boards.find((b) => b.chip === "ESP32-S3" && b.psram_cap === cap && pinsMatch(b, levels));
}

/** "Glizzy medallion" + "Waveshare ESP32-S3-Touch-AMOLED-1.75C" -> short names the copy uses */
export function boardShort(b: GlizzyBoard): string {
  if (/1\.28/.test(b.board)) return "1.28 pendant";
  if (/1\.69/.test(b.board)) return "1.69";
  if (/1\.75/.test(b.board)) return "1.75C medallion";
  return b.name;
}
export function boardChipName(b: GlizzyBoard): string {
  if (/1\.75C/.test(b.board)) return "1.75C";
  if (/1\.28/.test(b.board)) return "1.28";
  if (/1\.69/.test(b.board)) return "1.69";
  return b.board;
}

/* ------------------------------------------------------------------ name */

/** The unit's name = its Wi-Fi network's name (firmware glizzy_name_set): at most 32 bytes. */
export const NAME_MAX_BYTES = 32;
const utf8Len = (s: string) => new TextEncoder().encode(s).length;
/** As the firmware keeps it: trimmed, no control characters, quotes or backslashes. */
export function cleanName(v: string): string {
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u001f\u007f"\\]/g, "").trim();
}
/** Fits the firmware's 32 bytes, and isn't a lone "-" (the firmware's "clear the name"). */
export function nameFits(v: string): boolean {
  const c = cleanName(v);
  return c !== "-" && utf8Len(c) <= NAME_MAX_BYTES;
}
/** Naming arrived after 1.0.0: only offer the field for a release that has it. */
export function hasNaming(version: string | undefined): boolean {
  return !!version && compareVersions(version, "1.0.0") > 0;
}

/* ------------------------------------------------------------------ versions */

const VERSION_RES = [
  /kaleido: version (\d+\.\d+\.\d+[^\s,()]*)/,
  /kaleido: ready, glizzy (\d+\.\d+\.\d+[^\s,()]*)/,
];

/** Find the firmware's version line in serial text (the `version` reply or the boot line). */
export function parseVersionLine(text: string): string | null {
  for (const re of VERSION_RES) {
    const m = re.exec(text);
    if (m) return m[1];
  }
  return null;
}

/* ------------------------------------------------------------------ app header */

export type AppHeader =
  | { kind: "glizzy"; version: string; elfSha256: string }
  | { kind: "other"; reason: string; elfSha256?: string }
  | { kind: "error"; reason: string };

export const APP_HEADER_READ = 0x100;
const DESC = 0x20;
const DESC_MAGIC = 0xabcd5432;
const ELF_SHA = DESC + 0x90;

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

/**
 * Identify the app at 0x10000 from its first bytes: image magic 0xE9, esp_app_desc_t
 * magic at +0x20, then app_elf_sha256 (+0x20+0x90) looked up in known_apps.
 * project_name is "arduino-lib-builder" for every Arduino app, so it can't identify Glizzy.
 */
export function parseAppHeader(bytes: Uint8Array, board: GlizzyBoard): AppHeader {
  if (bytes.length < ELF_SHA + 32) return { kind: "error", reason: `short read (${bytes.length} B)` };
  if (bytes[0] === 0xff && bytes[1] === 0xff) return { kind: "other", reason: "empty (0xFF)" };
  if (bytes[0] !== 0xe9) return { kind: "other", reason: `no image magic (0x${bytes[0].toString(16)})` };
  const magic = (bytes[DESC] | (bytes[DESC + 1] << 8) | (bytes[DESC + 2] << 16) | (bytes[DESC + 3] << 24)) >>> 0;
  if (magic !== DESC_MAGIC) return { kind: "other", reason: "no app descriptor" };
  const elf = hex(bytes.subarray(ELF_SHA, ELF_SHA + 32));
  const v = board.known_apps?.[elf];
  if (v) return { kind: "glizzy", version: v, elfSha256: elf };
  return { kind: "other", reason: "not a Glizzy release", elfSha256: elf };
}

/* ------------------------------------------------------------------ install vs update (§2.2) */

export interface PendingRecord {
  mac: string;
  board: string;
  mode: FlashMode;
  version: string;
  startedAt: number;
}

export const PENDING_KEY = "glizzy.flash.pending";
export const PENDING_MAX_AGE_MS = 7 * 24 * 3600 * 1000;
export const PENDING_MAX = 8;

/** Unfinished flashes, one slot per board MAC (several boards can be half-written at once). */
export type PendingMap = Record<string, PendingRecord>;

export function pendingIsFresh(r: PendingRecord | null | undefined, now: number): r is PendingRecord {
  return !!r && typeof r.mac === "string" && now - r.startedAt >= 0 && now - r.startedAt < PENDING_MAX_AGE_MS;
}

function validRecord(r: unknown): r is PendingRecord {
  const x = r as PendingRecord;
  return !!x && typeof x.mac === "string" && typeof x.board === "string" && (x.mode === "install" || x.mode === "update") && typeof x.startedAt === "number";
}

/** Parse the stored map (also accepts the old single-record shape); drops invalid and stale entries. */
export function parsePendingMap(raw: string | null, now: number): PendingMap {
  if (!raw) return {};
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return {};
  }
  const list: unknown[] = validRecord(v) ? [v] : v && typeof v === "object" ? Object.values(v as object) : [];
  const out: PendingMap = {};
  for (const r of list) if (validRecord(r) && pendingIsFresh(r, now)) out[r.mac] = r;
  return out;
}

/** Add or replace this board's entry; keeps the newest PENDING_MAX fresh entries. */
export function withPending(map: PendingMap, rec: PendingRecord, now: number): PendingMap {
  const all = Object.values({ ...map, [rec.mac]: rec }).filter((r) => pendingIsFresh(r, now));
  all.sort((a, b) => b.startedAt - a.startedAt);
  return Object.fromEntries(all.slice(0, PENDING_MAX).map((r) => [r.mac, r]));
}

/** Clear only this board's entry. */
export function withoutPending(map: PendingMap, mac: string): PendingMap {
  const out = { ...map };
  delete out[mac];
  return out;
}

export function newestPending(map: PendingMap): PendingRecord | null {
  return Object.values(map).sort((a, b) => b.startedAt - a.startedAt)[0] ?? null;
}

/** What we know about Glizzy on the board after the probe and the header read. */
export type Found =
  | { kind: "version"; version: string } // probe or known_apps gave the version
  | { kind: "unknown" } // Glizzy, version unknown (kept for future signals)
  | { kind: "none" } // both signals negative
  | { kind: "unsure" }; // probe silent and readFlash errored

export function combineSignals(probe: string | null, header: AppHeader | null): Found {
  if (probe) return { kind: "version", version: probe };
  if (header?.kind === "glizzy") return { kind: "version", version: header.version };
  if (!header || header.kind === "error") return { kind: "unsure" };
  return { kind: "none" };
}

export type Relation = "older" | "same" | "newer" | "tooOld";

export interface ModeDecision {
  found: Found;
  relation?: Relation;
  preselect: FlashMode;
  /** null = enabled */
  updateDisabled: null | "none" | "installOnly" | "tooOld" | "layout";
  /** Update offered without proof Glizzy is there ("Only if Glizzy is already on it.") */
  updateUnsure: boolean;
  /** an interrupted flash of this release on this board (same MAC): "Finish the …" */
  finishing?: FlashMode;
}

/**
 * Partition table at 0x8000 vs the release's: "ok", "foreign" (another layout: an app at
 * 0x10000 wouldn't boot), "unknown" (couldn't read it), null (manifest has no hash: not checked).
 */
export type Layout = "ok" | "foreign" | "unknown" | null;
export const PARTITIONS_ADDR = 0x8000;
export const PARTITIONS_LEN = 0xc00;

/**
 * FLASHER_FLOW §2.2, with the review's precedence: live evidence (a Glizzy version from the
 * probe or the app header) beats the pending record; install_only, too-old and a foreign or
 * unreadable partition table always switch Update off. `pending` must already match this MAC.
 */
export function decideMode(board: GlizzyBoard, offered: string, found: Found, pending?: PendingRecord | null, layout: Layout = null): ModeDecision {
  const installOnly = !!board.install_only;
  let d: ModeDecision;
  if (found.kind === "version" || found.kind === "unknown") {
    const v = found.kind === "version" ? found.version : null;
    const relation: Relation | undefined = v
      ? board.min_update_from && compareVersions(v, board.min_update_from) < 0
        ? "tooOld"
        : (["older", "same", "newer"] as const)[compareVersions(v, offered) + 1]
      : undefined;
    if (installOnly) d = { found, relation, preselect: "install", updateDisabled: "installOnly", updateUnsure: false };
    else if (relation === "tooOld") d = { found, relation, preselect: "install", updateDisabled: "tooOld", updateUnsure: false };
    else d = { found, relation, preselect: "update", updateDisabled: null, updateUnsure: false };
  } else if (found.kind === "none") {
    d = { found, preselect: "install", updateDisabled: "none", updateUnsure: false };
  } else {
    d = installOnly
      ? { found, preselect: "install", updateDisabled: "installOnly", updateUnsure: false }
      : { found, preselect: "install", updateDisabled: null, updateUnsure: true };
  }
  // §3.3: an interrupted Update leaves a garbage header; the record keeps Update on so looks survive.
  // Only when the board shows no Glizzy version: a live answer wins over the record.
  if (pending && pending.board === board.id && (found.kind === "none" || found.kind === "unsure")) {
    const mode: FlashMode = pending.mode === "update" && installOnly ? "install" : pending.mode;
    d = { ...d, preselect: mode, finishing: pending.version === offered ? mode : undefined };
    if (mode === "update") d = { ...d, updateDisabled: null, updateUnsure: false };
  }
  // Update writes only the app: it needs this release's partition table on the board.
  if (layout === "foreign" || layout === "unknown") {
    if (d.updateDisabled === null) d = { ...d, updateDisabled: "layout" };
    d = { ...d, preselect: "install", updateUnsure: false, finishing: d.finishing === "update" ? undefined : d.finishing };
  }
  return d;
}

/* ------------------------------------------------------------------ baud */

export const BAUDS = [921600, 460800, 115200] as const;
export const ROM_BAUD = 115200;
export function nextBaud(b: number): number | null {
  const i = BAUDS.indexOf(b as (typeof BAUDS)[number]);
  return i >= 0 && i < BAUDS.length - 1 ? BAUDS[i + 1] : null;
}
export function startBaud(saved: string | null): number {
  const n = Number(saved);
  return (BAUDS as readonly number[]).includes(n) ? n : BAUDS[0];
}

/* ------------------------------------------------------------------ guard */

export type Guard =
  | { ok: true }
  | { ok: false; code: "E_WRONG_CHIP"; chip: string }
  | { ok: false; code: "E_WRONG_BOARD"; cap: number }
  | { ok: false; code: "E_FLASH_SIZE"; needMb: number; foundMb: number };

/** "16MB" / "512KB" -> MB (undefined when esptool couldn't map the flash ID) */
export function flashMb(s: string | undefined): number | undefined {
  if (!s) return undefined;
  const m = /^(\d+)\s*(KB|MB)$/i.exec(s.trim());
  if (!m) return undefined;
  return m[2].toUpperCase() === "MB" ? Number(m[1]) : Number(m[1]) / 1024;
}

export function guardBoard(board: GlizzyBoard, chipName: string, psramCap: number | null, flashSizeMb: number | undefined, levels: PinLevels): Guard {
  if (chipName !== board.chip) return { ok: false, code: "E_WRONG_CHIP", chip: chipName };
  if (psramCap !== board.psram_cap || !pinsMatch(board, levels)) return { ok: false, code: "E_WRONG_BOARD", cap: psramCap ?? -1 };
  if (flashSizeMb !== undefined && flashSizeMb < board.flash_mb)
    return { ok: false, code: "E_FLASH_SIZE", needMb: board.flash_mb, foundMb: flashSizeMb };
  return { ok: true };
}

/* ------------------------------------------------------------------ errors */

export type OpenFailure = "busy" | "permission" | "retry" | "other";

/** Classify a SerialPort.open() rejection (FLASHER_FLOW §1.3 E_PORT_BUSY / E_PERMISSION). */
export function classifyOpenError(e: unknown, platform: "linux" | "chromeos" | "mac" | "windows" | "other"): OpenFailure {
  const name = (e as { name?: string })?.name ?? "";
  const msg = String((e as { message?: string })?.message ?? e);
  if (name === "InvalidStateError" || /already open/i.test(msg)) return "retry";
  if (name === "SecurityError" || /permission|access denied/i.test(msg)) return "permission";
  if (name === "NetworkError" || /failed to open/i.test(msg)) return platform === "linux" ? "permission" : "busy";
  return "other";
}

/* ------------------------------------------------------------------ progress */

export function mb(bytes: number): string {
  return (bytes / 1e6).toFixed(1);
}

/** Seconds left from bytes/s, only after 3 s of data (performance.now() deltas). */
export function etaSeconds(done: number, total: number, elapsedMs: number): number | null {
  if (elapsedMs < 3000 || done <= 0 || done >= total) return null;
  const rate = done / elapsedMs;
  return Math.max(1, Math.round((total - done) / rate / 1000));
}

export function roundEta(s: number): string {
  if (s < 60) return `about ${s < 10 ? s : Math.round(s / 5) * 5} s left`;
  const m = Math.round(s / 60);
  return `about ${m} min left`;
}

/** Quarter steps for the screen-reader announcements: 0, 25, 50, 75, 100. */
export function quarter(pct: number): number {
  return Math.floor(pct / 25) * 25;
}

export function maskMac(mac: string): string {
  const p = mac.split(":");
  return p.length === 6 ? `••:••:••:••:${p[4]}:${p[5]}` : mac;
}

/* ------------------------------------------------------------------ MD5 (WebCrypto has none) */

const S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);

/** MD5 of bytes as lowercase hex (esptool-js calculateMD5Hash). */
export function md5Hex(data: Uint8Array): string {
  const n = data.length;
  const padLen = (((n + 8) >> 6) + 1) << 6;
  const buf = new Uint8Array(padLen);
  buf.set(data);
  buf[n] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(padLen - 8, (n * 8) >>> 0, true);
  dv.setUint32(padLen - 4, Math.floor(n / 0x20000000), true);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const M = new Uint32Array(16);
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) M[i] = dv.getUint32(off + i * 4, true);
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F: number, g: number;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) & 15; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) & 15; }
      else { F = C ^ (B | ~D); g = (7 * i) & 15; }
      F = (F + A + K[i] + M[g]) >>> 0;
      A = D; D = C; C = B;
      B = (B + ((F << S[i]) | (F >>> (32 - S[i])))) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  const out = new Uint8Array(16);
  const ov = new DataView(out.buffer);
  [a0, b0, c0, d0].forEach((w, i) => ov.setUint32(i * 4, w, true));
  return hex(out);
}

export async function sha256Hex(data: Uint8Array): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", data as unknown as ArrayBuffer);
  return hex(new Uint8Array(d));
}

/* ------------------------------------------------------------------ environment */

export type Unsupported = "phone" | "browser" | "blocked";

export interface EnvInfo {
  ua: string;
  hasSerial: boolean;
  mobileHint?: boolean;
  maxTouchPoints?: number;
}

/** null = Web Serial is usable. Phones and tablets always get "open this on a computer". */
export function unsupportedReason(env: EnvInfo): Unsupported | null {
  const ua = env.ua;
  const ipad = /Macintosh/.test(ua) && (env.maxTouchPoints ?? 0) > 1;
  const phone = env.mobileHint || ipad || /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua);
  if (phone) return "phone";
  if (env.hasSerial) return null;
  const chromium = /Chrome\/|Chromium\/|Edg\/|OPR\//.test(ua) && !/Firefox\//.test(ua);
  return chromium ? "blocked" : "browser";
}

export function platformOf(ua: string): "linux" | "chromeos" | "mac" | "windows" | "other" {
  if (/CrOS/.test(ua)) return "chromeos";
  if (/Windows/.test(ua)) return "windows";
  if (/Macintosh|Mac OS X/.test(ua)) return "mac";
  if (/Linux/.test(ua)) return "linux";
  return "other";
}
