// Drives GlizzyFlasher through its states with a fake Web Serial port and a fake ESPLoader.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
// Repo root: these run from any checkout (npx tsx scripts/glizzy-flasher-checks/<file>).
const W = fileURLToPath(new URL("../..", import.meta.url)).replace(/\/$/, "");
const { GlizzyFlasher, getFlasher } = await import(W + "/client/src/lib/glizzy-flasher.ts");
const manifest = JSON.parse(readFileSync(W + "/firmware/glizzy/manifest.json", "utf8"));
const F128 = (({ install, update }) => ({ install: install.file, update: update.file }))(manifest.boards.find((b: any) => b.id === "glizzy128"));
const prevManifest = JSON.parse(readFileSync(W + "/firmware/glizzy/previous/manifest.json", "utf8"));
const files: Record<string, Uint8Array> = {};
for (const f of [F128.install, F128.update]) files[f] = new Uint8Array(readFileSync(W + "/firmware/glizzy/" + f));
for (const bb of prevManifest.boards) for (const k of ["install", "update"]) files["previous/" + bb[k].file] = new Uint8Array(readFileSync(W + "/firmware/glizzy/previous/" + bb[k].file));
let corrupt = 0, fetches = 0, noPrevious = false; const urls: string[] = []; const slow = new Map<string, number>(); const fetched: string[] = [];
(globalThis as any).fetch = async (url: string) => {
  fetches++; fetched.push(url.split("/").pop()!); urls.push(url);
  const dly = slow.get(url.split("/").pop()!); if (dly) await new Promise((r) => setTimeout(r, dly));
  if (url.endsWith("/previous/manifest.json")) return noPrevious ? new Response("not found", { status: 404 }) : new Response(JSON.stringify(prevManifest));
  if (url.endsWith("manifest.json")) return new Response(JSON.stringify(manifest));
  const name = (url.includes("/previous/") ? "previous/" : "") + url.split("/").pop()!;
  if (!files[name]) return new Response("not found", { status: 404 });
  const d = files[name].slice();
  if (corrupt > 0) { d[1000] ^= 0xff; }
  return new Response(d);
};
const enc = new TextEncoder(), dec = new TextDecoder();

class FakePort extends EventTarget {
  readable: ReadableStream<Uint8Array> | null = null; writable: WritableStream<Uint8Array> | null = null;
  ctrl: ReadableStreamDefaultController<Uint8Array> | null = null;
  signals: any[] = []; opens = 0; openFail: any = null; app: string | null = manifest.version; rts = false;
  async open() {
    if (this.openFail) throw this.openFail;
    if (this.readable) throw Object.assign(new Error("The port is already open."), { name: "InvalidStateError" });
    this.opens++;
    this.readable = new ReadableStream({ start: (c) => { this.ctrl = c; } });
    this.writable = new WritableStream({ write: (chunk) => { if (dec.decode(chunk).includes("version") && this.app && !this.rts) this.ctrl?.enqueue(enc.encode(`kaleido: version ${this.app}\r\n`)); } });
  }
  closeErrors = 0;
  async close() {
    if (this.readable?.locked || this.writable?.locked) { this.closeErrors++; throw Object.assign(new Error("Failed to execute 'close' on 'SerialPort': Cannot cancel a locked stream"), { name: "TypeError" }); }
    try { this.ctrl?.close(); } catch {} this.readable = null; this.writable = null; this.ctrl = null;
  }
  async setSignals(s: any) {
    this.signals.push(s);
    if (s.requestToSend === true) this.rts = true;
    if (s.requestToSend === false && this.rts) { this.rts = false; if (this.app) setTimeout(() => { try { this.ctrl?.enqueue(enc.encode(`ESP-ROM...\r\nkaleido: ready, glizzy ${this.app} (pendant)\r\n`)); } catch {} }, 300); }
  }
  getInfo() { return { usbVendorId: 0x1a86, usbProductId: 0x55d3 }; }
}
class FakeSerial extends EventTarget { constructor(public port: FakePort) { super(); } async requestPort() { return this.port; } async getPorts() { return [this.port]; } }

interface Board { cap: number; chip: string; flash: Map<number, Uint8Array>; noSync?: boolean; failWrite?: number; lose?: () => void; mac: string; fallback115?: boolean; readErr?: boolean; pins?: Record<number, 0 | 1> }
const writes: any[] = [];
/* Pins the board pulls up, as read on real ones. A board not told otherwise is a 1.75C. */
const PINS_169 = { 10: 1, 11: 1, 13: 1, 14: 1 }, PINS_175 = { 11: 1, 14: 1, 15: 1 };
const regs = new Map<number, number>();
function makeLoader(b: Board) {
  return (o: any) => ({
    chip: { CHIP_NAME: b.chip, getPsramCap: async () => b.cap, readMac: async () => b.mac },
    main: async (mode: string) => { o.terminal.writeLine(`Connecting (${mode})… MAC: ${b.mac}`); if (b.noSync) throw new Error("Failed to connect with the device"); o.transport.baudrate = b.fallback115 ? 115200 : o.baudrate; return "ESP32-S3"; },
    detectFlashSize: async () => "16MB",
    // a pin reads high when the board pulls it up, once it is an input with the pull-down on
    readReg: async (a: number) => a === 0x6000403c
      ? Object.entries(b.pins ?? PINS_175).reduce((v, [p, on]) => (on && regs.get(0x60009004 + 4 * +p) === 0x1a80 ? v | (1 << +p) : v), 0)
      : regs.get(a) ?? 0x901,
    writeReg: async (a: number, v: number) => { regs.set(a, v); },
    readFlash: async (addr: number, size: number) => { if (b.readErr) throw new Error("Timed out waiting for packet"); const d = b.flash.get(addr); return d ? d.slice(0, size) : new Uint8Array(size).fill(0xff); },
    writeFlash: async (opts: any) => {
      writes.push({ baud: o.transport.baudrate, erase: opts.eraseAll, files: opts.fileArray.map((f: any) => [f.address, f.data.length]) });
      for (let i = 0; i < opts.fileArray.length; i++) {
        const f = opts.fileArray[i];
        const md5 = opts.calculateMD5Hash(f.data);
        assert.equal(md5, createHash("md5").update(f.data).digest("hex"));
        for (let k = 0; k <= 4; k++) { opts.reportProgress(i, k * 100, 400); await new Promise((r) => setTimeout(r, 5)); if (b.failWrite && k === 2) { b.failWrite--; throw new Error("Timed out waiting for packet"); } if (b.lose && k === 2) { const l = b.lose; b.lose = undefined; l(); await new Promise((r) => setTimeout(r, 20)); throw new Error("NetworkError: The device has been lost."); } }
        b.flash.set(f.address, f.data);
      }
    },
  });
}
function storage() { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m } as any; }
const MACUA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
function setup(b: Board, port = new FakePort(), st = storage(), extra: Record<string, unknown> = {}) {
  const f = new GlizzyFlasher({ env: { ua: MACUA, hasSerial: true }, serial: new FakeSerial(port) as any, storage: st, createLoader: makeLoader(b), ...extra });
  return { f, port, st };
}
/** init, then past Which board? (every visit starts there when >1 board is live) to Plug in */
async function start(f: any) {
  await f.init();
  const s = await waitFor(f, ["PICK_BOARD", "PLUG_IN"]);
  if (s.state === "PICK_BOARD") { f.continueFromPick(); await waitFor(f, ["PLUG_IN"]); }
}
async function waitFor(f: any, states: string[], ms = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (states.includes(f.getSnapshot().state)) return f.getSnapshot(); await new Promise((r) => setTimeout(r, 20)); }
  throw new Error(`timeout waiting for ${states} (at ${f.getSnapshot().state})\n` + f.logText());
}
const lastSig = (p: FakePort) => p.signals[p.signals.length - 1];
const PT = files[F128.install].slice(0x8000, 0x8c00);
const glizzyFlash = () => new Map([[0x8000, PT], [0x10000, files[F128.update]]]);
const pendMap = (st: any) => JSON.parse(st.m.get("glizzy.flash.pending") ?? "{}");
let n = 0; const ok = (s: string) => { n++; console.log("ok", s); };

{ // 1. blank board: install
  const { f, port, st } = setup({ cap: 2, chip: "ESP32-S3", flash: new Map(), mac: "68:ee:8f:c2:ab:64" });
  port.app = null;
  await start(f);
  f.connect(); let s = await waitFor(f, ["DETECTED"]);
  assert.equal(s.detected.decision.found.kind, "none"); assert.equal(s.mode, "install"); assert.equal(s.detected.decision.updateDisabled, "none");
  assert.equal(writes.length, 0);
  f.go(); await waitFor(f, ["CONFIRM_ERASE"]); f.cancelErase(); await waitFor(f, ["DETECTED"]); assert.equal(writes.length, 0);
  f.go(); f.confirmErase();
  s = await waitFor(f, ["SUCCESS", "SUCCESS_UNHEARD"]);
  assert.equal(writes[0].erase, true); assert.deepEqual(writes[0].files, [[0, files[F128.install].length]]);
  assert.equal(s.state, "SUCCESS_UNHEARD"); // fake board has no app reply (app=null)
  assert.equal(st.m.get("glizzy.flash.pending"), undefined); assert.equal(st.m.get("glizzy.flash.baud"), "921600");
  assert.deepEqual(lastSig(port), { dataTerminalReady: false, requestToSend: false }); assert.equal(port.readable, null);
  assert.ok(!f.logText().includes("68:ee:8f:c2"), "MAC masked in log");
  ok("blank board -> install -> verified write, port closed + released, MAC masked");
  f.dispose();
}
{ // 2. same version: update, heard on boot
  writes.length = 0;
  const { f, port } = setup({ cap: 2, chip: "ESP32-S3", flash: glizzyFlash(), mac: "68:ee:8f:c2:ab:64" });
  await start(f);
  f.connect(); let s = await waitFor(f, ["DETECTED"]);
  assert.equal(s.detected.decision.relation, "same"); assert.equal(s.mode, "update");
  f.go(); s = await waitFor(f, ["SUCCESS", "SUCCESS_UNHEARD"]);
  assert.equal(s.state, "SUCCESS"); assert.equal(writes[0].erase, false);
  assert.deepEqual(writes[0].files, [[0xe000, 0x2000], [0x10000, files[F128.update].length]]);
  assert.deepEqual(lastSig(port), { dataTerminalReady: false, requestToSend: false }); assert.equal(port.readable, null);
  ok("Glizzy 1.0.0 on board -> update (otadata blank + app), boot line heard -> SUCCESS");
  f.dispose();
}
{ // 3. wrong board
  writes.length = 0;
  const { f, port } = setup({ cap: 1, chip: "ESP32-S3", flash: new Map(), mac: "11:22:33:44:55:66" });
  await start(f); f.connect();
  const s = await waitFor(f, ["E_WRONG_BOARD"]); assert.equal(s.error.foundBoard.id, "glizzy175"); assert.equal(writes.length, 0); assert.equal(port.readable, null);
  ok("PSRAM cap 1 -> E_WRONG_BOARD (1.75C), nothing written, port closed");
  f.dispose();
  const t = setup({ cap: 0, chip: "ESP32-C3", flash: new Map(), mac: "11:22:33:44:55:66" });
  await start(t.f); t.f.connect(); assert.equal((await waitFor(t.f, ["E_WRONG_CHIP"])).error.chip, "ESP32-C3"); t.f.dispose();
  ok("ESP32-C3 -> E_WRONG_CHIP");
}
{ // 3b. the 1.69 and the 1.75C: same chip, memory and USB; the pins decide
  writes.length = 0;
  const m175 = manifest.boards.find((x: any) => x.id === "glizzy175"), saved = JSON.stringify(manifest);
  for (const k of ["install", "update"]) files[m175[k].file] ??= new Uint8Array(readFileSync(W + "/firmware/glizzy/" + m175[k].file));
  const b169 = { ...m175, id: "glizzy169", name: "Glizzy 1.69", board: "Waveshare ESP32-S3-Touch-LCD-1.69", pins: { high: [10, 11], low: [15] }, known_apps: {} };
  const go = async (id: string, pins: any, status: string) => {
    manifest.boards = [...JSON.parse(saved).boards.filter((x: any) => x.id !== "glizzy169"), { ...b169, status }]; regs.clear();
    const t = setup({ cap: 1, chip: "ESP32-S3", flash: new Map(), mac: "11:22:33:44:55:69", pins });
    t.port.app = null;
    await t.f.init(); await waitFor(t.f, ["PICK_BOARD"]); t.f.pickBoard(id); t.f.continueFromPick(); await waitFor(t.f, ["PLUG_IN"]); t.f.connect();
    const s = await waitFor(t.f, ["DETECTED", "E_WRONG_BOARD", "E_UNEXPECTED"]);
    if (s.error?.foundBoard?.status === "live") { // "Switch to the …": the right board, ready to connect
      const found = s.error.foundBoard.id; await t.f.startOver(found);
      const p = await waitFor(t.f, ["PLUG_IN"]); assert.equal(p.board.id, found); t.f.connect();
      const d = await waitFor(t.f, ["DETECTED", "E_WRONG_BOARD", "E_UNEXPECTED"]); assert.equal(d.state, "DETECTED"); assert.equal(d.board.id, found);
    }
    t.f.dispose();
    assert.ok([...regs.values()].every((v) => v === 0x901), "pins put back");
    return s;
  };
  let s = await go("glizzy175", PINS_169, "live"); assert.equal(s.state, "E_WRONG_BOARD"); assert.equal(s.error.foundBoard.id, "glizzy169");
  s = await go("glizzy175", PINS_169, "soon"); assert.equal(s.state, "E_WRONG_BOARD"); assert.equal(s.error.foundBoard.status, "soon");
  s = await go("glizzy169", PINS_175, "live"); assert.equal(s.state, "E_WRONG_BOARD"); assert.equal(s.error.foundBoard.id, "glizzy175");
  s = await go("glizzy169", {}, "live"); assert.equal(s.state, "E_WRONG_BOARD"); assert.equal(s.error.foundBoard, null);
  s = await go("glizzy169", PINS_169, "live"); assert.equal(s.state, "DETECTED"); assert.equal(s.board.id, "glizzy169");
  s = await go("glizzy175", PINS_175, "live"); assert.equal(s.state, "DETECTED"); assert.equal(s.board.id, "glizzy175");
  assert.equal(writes.length, 0); Object.assign(manifest, JSON.parse(saved));
  ok("1.69 / 1.75C: each accepted as itself, refused as the other (also while the 1.69 is 'soon'), nothing written");
}
{ // 4. write fails once -> retry at 460800
  writes.length = 0;
  const b: Board = { cap: 2, chip: "ESP32-S3", flash: glizzyFlash(), mac: "68:ee:8f:c2:ab:64", failWrite: 1 };
  const { f, st } = setup(b);
  await start(f); f.connect(); await waitFor(f, ["DETECTED"]); f.go();
  let s = await waitFor(f, ["E_WRITE_FAILED"]); assert.equal(s.error.lastBaud, false); assert.ok(pendMap(st)["68:ee:8f:c2:ab:64"]);
  f.retry(); s = await waitFor(f, ["SUCCESS", "SUCCESS_UNHEARD"]);
  assert.deepEqual(writes.map((w) => w.baud), [921600, 460800]); assert.equal(st.m.get("glizzy.flash.baud"), "460800");
  ok("write fails -> E_WRITE_FAILED (pending kept) -> Try again at 460800 -> success, baud remembered");
  f.dispose();
}
{ // 5. unplugged mid-update -> E_DISCONNECTED -> reconnect -> Finish the update
  writes.length = 0;
  const port = new FakePort(); const st = storage();
  const b: Board = { cap: 2, chip: "ESP32-S3", flash: glizzyFlash(), mac: "68:ee:8f:c2:ab:64" };
  b.lose = () => { b.flash.set(0x10000, new Uint8Array(256).map((_, i) => i)); /* garbage header */ port.dispatchEvent(new Event("x")); (f as any).serial.dispatchEvent(Object.assign(new Event("disconnect"), {})); };
  const { f } = setup(b, port, st);
  // dispatch disconnect with target = port: emulate by calling onLost via the event on serial with a target override
  (f as any).serial.dispatchEvent = function (e: Event) { Object.defineProperty(e, "target", { value: port }); return EventTarget.prototype.dispatchEvent.call(this, e); };
  await start(f); f.connect(); await waitFor(f, ["DETECTED"]); f.go();
  let s = await waitFor(f, ["E_DISCONNECTED"]); assert.equal(s.error.mode, "update");
  const rec = pendMap(st)["68:ee:8f:c2:ab:64"]; assert.equal(rec.mode, "update");
  port.app = null; // half-written board: no app answers
  f.retry(); s = await waitFor(f, ["DETECTED"]);
  assert.equal(s.detected.decision.finishing, "update"); assert.equal(s.mode, "update"); assert.equal(s.detected.decision.updateDisabled, null);
  ok("unplug mid-update -> E_DISCONNECTED, pending record -> reconnect preselects 'Finish the update'");
  f.dispose();
}
{ // 6. no sync, 7. busy, 8. broken download
  const a = setup({ cap: 2, chip: "ESP32-S3", flash: new Map(), mac: "aa:bb:cc:dd:ee:ff", noSync: true });
  a.port.app = null;
  await start(a.f); a.f.connect(); await waitFor(a.f, ["E_NO_SYNC"]); assert.equal(a.port.readable, null); a.f.dispose();
  ok("no answer -> E_NO_SYNC, port closed");
  const p = new FakePort(); p.openFail = Object.assign(new Error("Failed to open serial port."), { name: "NetworkError" });
  const c = setup({ cap: 2, chip: "ESP32-S3", flash: new Map(), mac: "aa:bb:cc:dd:ee:ff" }, p);
  await start(c.f); c.f.connect(); await waitFor(c.f, ["E_PORT_BUSY"]); c.f.dispose();
  ok("open NetworkError -> E_PORT_BUSY");
  writes.length = 0; corrupt = 1;
  const d = setup({ cap: 2, chip: "ESP32-S3", flash: new Map(), mac: "aa:bb:cc:dd:ee:ff" }); d.port.app = null;
  await start(d.f); await new Promise((r) => setTimeout(r, 200));
  assert.equal(d.f.getSnapshot().download.status, "error");
  d.f.connect(); await waitFor(d.f, ["DETECTED"]); d.f.go(); d.f.confirmErase();
  const s = await waitFor(d.f, ["E_DOWNLOAD"]); assert.equal(s.error.variant, "broken"); assert.equal(writes.length, 0);
  corrupt = 0; d.f.dispose();
  ok("damaged download -> retried with reload -> E_DOWNLOAD 'broken', nothing written");
}
const CH = "ESP32-S3";
const garbage = () => new Uint8Array(256).map((_, i) => i);
{ // fix1: two boards, one slot each
  writes.length = 0;
  const st = storage();
  const A: Board = { cap: 2, chip: CH, flash: glizzyFlash(), mac: "aa:aa:aa:aa:aa:01" }; A.flash.set(0x10000, garbage());
  st.setItem("glizzy.flash.pending", JSON.stringify({ [A.mac]: { mac: A.mac, board: "glizzy128", mode: "update", version: manifest.version, startedAt: Date.now() - 1000 } }));
  const fb = setup({ cap: 2, chip: CH, flash: glizzyFlash(), mac: "bb:bb:bb:bb:bb:02" }, new FakePort(), st);
  await start(fb.f); fb.f.connect(); await waitFor(fb.f, ["DETECTED"]); fb.f.go(); await waitFor(fb.f, ["SUCCESS", "SUCCESS_UNHEARD"]); fb.f.dispose();
  assert.ok(pendMap(st)[A.mac], "A's record survives B's flash"); assert.equal(pendMap(st)["bb:bb:bb:bb:bb:02"], undefined);
  const pa = new FakePort(); pa.app = null;
  const fa = setup(A, pa, st); await start(fa.f); fa.f.connect();
  const s = await waitFor(fa.f, ["DETECTED"]); assert.equal(s.detected.decision.finishing, "update"); assert.equal(s.mode, "update"); fa.f.dispose();
  ok("fix1: board B's flash keeps board A's record; A reconnects to 'Finish the update'");
}
{ // fix2: foreign partition table (or unreadable flash) never offers Update
  writes.length = 0;
  const st = storage(); const mac = "cc:cc:cc:cc:cc:03";
  const fl = new Map([[0x8000, new Uint8Array(0xc00).fill(0xaa)], [0x10000, garbage()]]);
  st.setItem("glizzy.flash.pending", JSON.stringify({ [mac]: { mac, board: "glizzy128", mode: "update", version: manifest.version, startedAt: Date.now() } }));
  const p = new FakePort(); p.app = null;
  const { f } = setup({ cap: 2, chip: CH, flash: fl, mac }, p, st);
  await start(f); f.connect();
  let s = await waitFor(f, ["DETECTED"]); assert.equal(s.detected.layout, "foreign"); assert.equal(s.mode, "install"); assert.equal(s.detected.decision.updateDisabled, "layout");
  f.chooseMode("update"); assert.equal(f.getSnapshot().mode, "install"); f.dispose();
  const p2 = new FakePort(); p2.app = null;
  const u = setup({ cap: 2, chip: CH, flash: new Map(), mac: "cc:cc:cc:cc:cc:04", readErr: true }, p2);
  await start(u.f); u.f.connect();
  s = await waitFor(u.f, ["DETECTED"]); assert.equal(s.detected.decision.found.kind, "unsure"); assert.equal(s.detected.decision.updateDisabled, "layout"); assert.equal(writes.length, 0); u.f.dispose();
  ok("fix2: foreign layout + pending Update -> Install only; unreadable flash -> Update off");
}
{ // fix4: leaving during WAIT_FILE cancels; leaving mid-write disposes after the error
  writes.length = 0; slow.set(F128.update, 1500);
  const st = storage(); const port = new FakePort();
  const { f } = setup({ cap: 2, chip: CH, flash: glizzyFlash(), mac: "dd:dd:dd:dd:dd:05" }, port, st);
  await start(f); f.connect(); await waitFor(f, ["DETECTED"]);
  f.go(); await waitFor(f, ["WAIT_FILE"]); f.release();
  await new Promise((r) => setTimeout(r, 2500));
  assert.equal(writes.length, 0); assert.deepEqual(pendMap(st), {}); assert.equal(port.readable, null); assert.ok(f.isDisposed);
  slow.clear();
  const p2 = new FakePort();
  const g = setup({ cap: 2, chip: CH, flash: glizzyFlash(), mac: "dd:dd:dd:dd:dd:06", failWrite: 1 }, p2);
  await start(g.f); g.f.connect(); await waitFor(g.f, ["DETECTED"]); g.f.go();
  await waitFor(g.f, ["FLASHING"]); g.f.release(); assert.ok(!g.f.isDisposed, "write keeps running after unmount");
  await waitFor(g.f, ["E_WRITE_FAILED"]); await new Promise((r) => setTimeout(r, 100));
  assert.ok(g.f.isDisposed); assert.equal(p2.readable, null);
  ok("fix4: unmount in WAIT_FILE writes nothing and closes; unmount mid-write disposes on E_WRITE_FAILED");
}
{ // fix5: Cancel during the probe closes the port; reconnect works
  const port = new FakePort(); port.app = null;
  const { f } = setup({ cap: 2, chip: CH, flash: glizzyFlash(), mac: "ee:ee:ee:ee:ee:07" }, port);
  await start(f); f.connect(); await waitFor(f, ["CONNECTING"]);
  await new Promise((r) => setTimeout(r, 400)); assert.ok(port.readable, "probe has the port open");
  await f.cancelConnect(); assert.equal(f.getSnapshot().state, "PLUG_IN"); assert.equal(port.readable, null, "port closed after Cancel");
  await new Promise((r) => setTimeout(r, 300)); assert.equal(f.getSnapshot().state, "PLUG_IN");
  port.app = manifest.version; f.connect(); const s = await waitFor(f, ["DETECTED", "E_UNEXPECTED", "E_PORT_BUSY"]); assert.equal(s.state, "DETECTED");
  f.dispose(); await new Promise((r) => setTimeout(r, 50)); assert.equal(port.readable, null);
  ok("fix5: Cancel mid-probe closes the port (reader released); Connect again reaches DETECTED");
}
{ // fix6: switching boards mid-download writes the new board's image
  writes.length = 0; slow.set(F128.install, 1500);
  const up = manifest.boards[0].update;
  const B2 = { ...manifest.boards[0], id: "glizzyB", board: "Waveshare ESP32-S3-Touch-LCD-1.28 B", install: { ...up, offset: 0, erase: true } };
  const saved = JSON.stringify(manifest); manifest.boards.push(B2);
  const { f } = setup({ cap: 2, chip: CH, flash: glizzyFlash(), mac: "ff:ff:ff:ff:ff:08" });
  await start(f); assert.equal(f.getSnapshot().download.status, "loading");
  f.changeBoard(); f.pickBoard("glizzyB"); f.continueFromPick(); f.connect();
  await waitFor(f, ["DETECTED"]); f.chooseMode("install"); f.go(); f.confirmErase();
  await waitFor(f, ["SUCCESS", "SUCCESS_UNHEARD", "E_DOWNLOAD", "E_UNEXPECTED", "E_WRITE_FAILED"]);
  assert.equal(f.getSnapshot().state.startsWith("SUCCESS"), true);
  assert.deepEqual(writes[0].files, [[0, files[F128.update].length]], "wrote board B's install image");
  f.dispose(); slow.clear(); manifest.boards.pop(); assert.equal(JSON.stringify(manifest), saved);
  ok("fix6: board switched mid-download -> B's own image, no cross-board promise");
}
{ // fix7: esptool-js fell back to 115200 inside main(): honest baud + times
  writes.length = 0;
  const st = storage();
  const { f } = setup({ cap: 2, chip: CH, flash: glizzyFlash(), mac: "12:12:12:12:12:09", fallback115: true }, new FakePort(), st);
  await start(f); f.connect(); const s = await waitFor(f, ["DETECTED"]);
  assert.equal(s.detected.baud, 115200);
  f.go(); await waitFor(f, ["SUCCESS", "SUCCESS_UNHEARD"]);
  assert.equal(writes[0].baud, 115200); assert.equal(st.m.get("glizzy.flash.baud"), "115200");
  f.dispose();
  ok("fix7: link fell back to 115200 -> card times use it, 921600 not saved as good");
}

/* ---------------------------------------------------------------- previous release (?release=previous) */
const PREV = { release: "previous" };
const p128 = prevManifest.boards.find((x: any) => x.id === "glizzy128");
{ // prev1: 1.28 with the current release on it -> Install only, erase, previous image from /previous/
  writes.length = 0; urls.length = 0;
  const st = storage(); const port = new FakePort(); // answers the probe with the current version
  const { f } = setup({ cap: 2, chip: CH, flash: glizzyFlash(), mac: "71:71:71:71:71:01" }, port, st, PREV);
  await f.init(); let s = await waitFor(f, ["PICK_BOARD", "PLUG_IN", "RELEASE_ERROR"]);
  assert.equal(s.state, "PICK_BOARD", "Which board? first"); assert.equal(s.release, "previous"); assert.equal(s.manifest.version, prevManifest.version);
  assert.ok(s.manifest.boards.every((x: any) => x.install_only === true));
  f.pickBoard("glizzy128"); f.continueFromPick(); await waitFor(f, ["PLUG_IN"]);
  f.connect(); s = await waitFor(f, ["DETECTED"]);
  const d = s.detected.decision;
  assert.equal(d.found.kind, "version"); assert.equal(d.found.version, manifest.version); assert.equal(d.relation, "newer");
  assert.equal(s.mode, "install"); assert.equal(d.updateDisabled, "installOnly");
  f.chooseMode("update"); assert.equal(f.getSnapshot().mode, "install", "Update can't be chosen");
  port.app = prevManifest.version; // after the write it boots the previous release
  f.go(); await waitFor(f, ["CONFIRM_ERASE"]); f.confirmErase();
  s = await waitFor(f, ["SUCCESS", "SUCCESS_UNHEARD", "E_DOWNLOAD", "E_WRITE_FAILED", "E_UNEXPECTED"]);
  assert.equal(s.state, "SUCCESS"); assert.equal(s.result.version, prevManifest.version); assert.equal(s.result.mode, "install");
  assert.equal(writes.length, 1); assert.equal(writes[0].erase, true); assert.deepEqual(writes[0].files, [[0, p128.install.size]]);
  assert.ok(urls.some((u) => u === "/glizzy/firmware/previous/" + p128.install.file), "image from /previous/");
  assert.ok(!urls.some((u) => /\/glizzy\/firmware\/glizzy/.test(u)), "nothing from the current release");
  assert.deepEqual(pendMap(st), {}); assert.deepEqual(lastSig(port), { dataTerminalReady: false, requestToSend: false }); assert.equal(port.readable, null);
  f.dispose();
  ok(`prev1: ${manifest.version} on a 1.28 -> Which board? -> Install only (Update off) -> erase + ${prevManifest.version} from /previous/ -> SUCCESS`);
}
{ // prev2: forced install_only even if the previous manifest didn't say so; same version on it; ?board= preselects
  writes.length = 0;
  const saved = JSON.stringify(prevManifest); prevManifest.boards.forEach((x: any) => (x.install_only = false));
  const port = new FakePort(); port.app = prevManifest.version;
  const { f } = setup({ cap: 2, chip: CH, flash: new Map(), mac: "71:71:71:71:71:02" }, port, storage(), { ...PREV, boardParam: "glizzy175" });
  await f.init(); let s = await waitFor(f, ["PICK_BOARD"]); assert.equal(s.board.id, "glizzy175", "?board= preselects");
  f.pickBoard("glizzy128"); f.continueFromPick(); await waitFor(f, ["PLUG_IN"]); f.connect(); s = await waitFor(f, ["DETECTED"]);
  assert.equal(s.detected.decision.relation, "same"); assert.equal(s.mode, "install"); assert.equal(s.detected.decision.updateDisabled, "installOnly");
  f.dispose(); Object.assign(prevManifest, JSON.parse(saved));
  ok("prev2: install_only forced by the installer too; same version -> still Install only; ?board= preselects at Which board?");
}
{ // prev3: a pending Update for this MAC -> still Install; wrong board guard still holds
  writes.length = 0;
  const st = storage(); const mac = "71:71:71:71:71:03";
  st.setItem("glizzy.flash.pending", JSON.stringify({ [mac]: { mac, board: "glizzy128", mode: "update", version: manifest.version, startedAt: Date.now() } }));
  const port = new FakePort(); port.app = null;
  const fl = glizzyFlash(); fl.set(0x10000, garbage());
  const { f } = setup({ cap: 2, chip: CH, flash: fl, mac }, port, st, PREV);
  await start(f); f.connect(); const s = await waitFor(f, ["DETECTED"]);
  assert.equal(s.mode, "install"); assert.notEqual(s.detected.decision.finishing, "update"); f.dispose();
  const w = setup({ cap: 1, chip: CH, flash: new Map(), mac: "71:71:71:71:71:04" }, new FakePort(), storage(), PREV);
  await w.f.init(); await waitFor(w.f, ["PICK_BOARD"]); w.f.pickBoard("glizzy128"); w.f.continueFromPick(); await waitFor(w.f, ["PLUG_IN"]); w.f.connect();
  const e = await waitFor(w.f, ["E_WRONG_BOARD"]); assert.equal(e.error.foundBoard.id, "glizzy175"); assert.equal(writes.length, 0); w.f.dispose();
  ok("prev3: pending Update -> Install; a 1.75C on the 1.28 path -> E_WRONG_BOARD, nothing written");
}
{ // prev4: no previous release on the site -> RELEASE_ERROR (the page shows its own calm message first); current unaffected
  noPrevious = true;
  const a = setup({ cap: 2, chip: CH, flash: new Map(), mac: "71:71:71:71:71:05" }, new FakePort(), storage(), PREV);
  await a.f.init(); assert.equal((await waitFor(a.f, ["RELEASE_ERROR", "PICK_BOARD", "PLUG_IN"])).state, "RELEASE_ERROR"); a.f.dispose();
  const c = setup({ cap: 2, chip: CH, flash: new Map(), mac: "71:71:71:71:71:06" });
  await c.f.init(); const s = await waitFor(c.f, ["RELEASE_ERROR", "PICK_BOARD", "PLUG_IN"]); assert.equal(s.state, "PICK_BOARD"); assert.equal(s.release, "current"); c.f.dispose();
  noPrevious = false;
  ok("prev4: no previous/manifest.json -> previous flasher stops at RELEASE_ERROR; the current one is fine");
}
{ // prev5: one flasher per release (getFlasher), a running write keeps its flasher
  const env = { ua: MACUA, hasSerial: true }; const serial = new FakeSerial(new FakePort()) as any;
  const a = getFlasher({ env, serial, release: "current" }); assert.equal(a.fresh, true);
  const a2 = getFlasher({ env, serial, release: "current" }); assert.equal(a2.flasher, a.flasher); assert.equal(a2.fresh, false);
  const b = getFlasher({ env, serial, release: "previous" }); assert.notEqual(b.flasher, a.flasher); assert.equal(b.fresh, true); assert.ok(a.flasher.isDisposed);
  assert.equal(b.flasher.channel, "previous"); assert.equal(b.flasher.getSnapshot().release, "previous");
  (b.flasher as any).snap = { ...(b.flasher as any).snap, state: "FLASHING" };
  const c = getFlasher({ env, serial, release: "current" }); assert.equal(c.flasher, b.flasher, "mid-write: same flasher");
  (b.flasher as any).snap = { ...(b.flasher as any).snap, state: "PLUG_IN" };
  const d = getFlasher({ env, serial, release: "current" }); assert.notEqual(d.flasher, b.flasher); assert.equal(d.flasher.channel, "current"); d.flasher.dispose();
  ok("prev5: getFlasher keeps one flasher per release; switching release starts fresh unless a write is running");
}
console.log(`\n${n} scenarios passed`);
process.exit(0);
