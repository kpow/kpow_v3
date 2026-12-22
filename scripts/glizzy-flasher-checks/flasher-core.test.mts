import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
// Repo root: these run from any checkout (npx tsx scripts/glizzy-flasher-checks/<file>).
const W = fileURLToPath(new URL("../..", import.meta.url)).replace(/\/$/, "");
const core = await import(W + "/client/src/lib/glizzy-flasher-core.ts");
const { compareVersions } = await import(W + "/client/src/lib/glizzy.ts");
const m = JSON.parse(readFileSync(W + "/firmware/glizzy/manifest.json", "utf8"));
const F128 = (({ install, update }) => ({ install: install.file, update: update.file }))(m.boards.find((b: any) => b.id === "glizzy128"));
let n = 0; const ok = (name: string, f: () => void | Promise<void>) => Promise.resolve(f()).then(() => { n++; console.log("ok", name); });

const b = m.boards[0];
await ok("selectBoard default", () => { const c = core.selectBoard(m, null)!; assert.equal(c.board.id, "glizzy128"); assert.equal(c.fellBack, undefined); });
await ok("selectBoard ?board=glizzy175 (live) picks it", () => { const c = core.selectBoard(m, "glizzy175")!; assert.equal(c.board.id, "glizzy175"); assert.equal(c.fellBack, undefined); });
await ok("selectBoard ?board= a board that's not live falls back", () => { const mm = { ...m, boards: m.boards.map((x: any) => (x.id === "glizzy175" ? { ...x, status: "soon" } : x)) }; const c = core.selectBoard(mm, "glizzy175")!; assert.equal(c.board.id, "glizzy128"); assert.equal(c.fellBack!.id, "glizzy175"); });
await ok("selectBoard unknown param", () => { assert.equal(core.selectBoard(m, "nope")!.board.id, "glizzy128"); });
await ok("selectBoard no live", () => { assert.equal(core.selectBoard({ ...m, boards: [{ ...m.boards[1], status: "soon" }] }, null), null); });
/* What the loader read on real boards (glizzy tools/board_id.py, 2026-12-21/22). 13 floats. */
const READ_169 = { 10: 1, 11: 1, 14: 1, 15: 0 }, READ_175 = { 10: 0, 11: 1, 14: 1, 15: 1 };
const B175 = m.boards.find((x: any) => x.id === "glizzy175");
const B169 = { ...B175, id: "glizzy169", board: "Waveshare ESP32-S3-Touch-LCD-1.69", pins: { high: [10, 11], low: [15] }, known_apps: {} };
const three = { ...m, boards: [m.boards[0], B169, B175] };
await ok("pinsToRead: none for the 1.28, every pin the 8 MB boards need", () => {
  assert.deepEqual(core.pinsToRead(three, 2), []); assert.deepEqual(core.pinsToRead(three, 1), [10, 11, 14, 15]); assert.deepEqual(core.pinsToRead(three, null), []);
});
await ok("findBoard tells the 1.69 from the 1.75C", () => {
  assert.equal(core.findBoard(three, 1, READ_169)!.id, "glizzy169"); assert.equal(core.findBoard(three, 1, READ_175)!.id, "glizzy175");
  assert.equal(core.findBoard(three, 2, {})!.id, "glizzy128"); assert.equal(core.findBoard(three, 0, {}), undefined);
  assert.equal(core.findBoard(three, 1, { 10: 0, 11: 0, 14: 0, 15: 0 }), undefined, "some other 8 MB board");
});
await ok("a manifest from before 1.3.0 (no pins, no 1.69) still refuses a 1.69", () => {
  const { pins: _p, ...bare } = B175; const old = { ...m, boards: [m.boards[0], bare] };
  assert.deepEqual(core.pinsToRead(old, 1), [10, 14, 15]); assert.equal(core.findBoard(old, 1, READ_169), undefined); assert.equal(core.findBoard(old, 1, READ_175)!.id, "glizzy175");
  assert.equal((core.guardBoard(bare, "ESP32-S3", 1, 16, READ_169) as any).code, "E_WRONG_BOARD"); assert.deepEqual(core.guardBoard(bare, "ESP32-S3", 1, 32, READ_175), { ok: true });
});
await ok("guard: the 1.69's and the 1.75C's images never cross", () => {
  assert.deepEqual(core.guardBoard(B169, "ESP32-S3", 1, 16, READ_169), { ok: true }); assert.equal((core.guardBoard(B169, "ESP32-S3", 1, 16, READ_175) as any).code, "E_WRONG_BOARD");
  assert.equal((core.guardBoard(B175, "ESP32-S3", 1, 16, READ_169) as any).code, "E_WRONG_BOARD"); assert.equal((core.guardBoard(B169, "ESP32-S3", 1, 16, {}) as any).code, "E_WRONG_BOARD", "no reading");
});

await ok("compareVersions", () => { assert.equal(compareVersions("1.0.0", "1.1.0"), -1); assert.equal(compareVersions("1.1.0", "1.1.0"), 0); assert.equal(compareVersions("1.10.0", "1.9.9"), 1); });

await ok("parseVersionLine", () => {
  assert.equal(core.parseVersionLine("junk\r\nkaleido: version 1.0.0\r\n"), "1.0.0");
  assert.equal(core.parseVersionLine("I (312) x\nkaleido: ready, glizzy 1.0.0 (pendant, 2026-12-14)\n"), "1.0.0");
  assert.equal(core.parseVersionLine("kaleido: version 1.2.0-rc1\n"), "1.2.0-rc1");
  assert.equal(core.parseVersionLine("nothing here"), null);
});

await ok("app header: update.bin is this release", () => {
  const bin = new Uint8Array(readFileSync(W + "/firmware/glizzy/" + F128.update));
  const h = core.parseAppHeader(bin.subarray(0, core.APP_HEADER_READ), b);
  assert.equal(h.kind, "glizzy"); assert.equal((h as any).version, m.version);
  assert.equal((h as any).elfSha256, b.app_elf_sha256);
});
await ok("app header: install.bin at 0x10000 is Glizzy too", () => {
  const bin = new Uint8Array(readFileSync(W + "/firmware/glizzy/" + F128.install));
  assert.equal(core.parseAppHeader(bin.subarray(0x10000, 0x10100), b).kind, "glizzy");
});
await ok("app header: erased / foreign / short", () => {
  assert.equal(core.parseAppHeader(new Uint8Array(256).fill(0xff), b).kind, "other");
  const bin = new Uint8Array(readFileSync(W + "/firmware/glizzy/" + F128.update)).slice(0, 256);
  bin[0x20 + 0x90] ^= 1; assert.equal(core.parseAppHeader(bin, b).kind, "other");
  assert.equal(core.parseAppHeader(new Uint8Array(16), b).kind, "error");
});

// §2.2 decision table, offered = 1.1.0
const B = { ...b, min_update_from: "1.0.0", install_only: false };
const V = (v: string) => ({ kind: "version", version: v } as const);
await ok("2.2 older -> Update, Install enabled", () => { const d = core.decideMode(B, "1.1.0", V("1.0.0")); assert.equal(d.preselect, "update"); assert.equal(d.updateDisabled, null); assert.equal(d.relation, "older"); });
await ok("2.2 same -> Update (reinstall)", () => { const d = core.decideMode(B, "1.1.0", V("1.1.0")); assert.equal(d.preselect, "update"); assert.equal(d.relation, "same"); });
await ok("2.2 newer -> Update (downgrade line)", () => { const d = core.decideMode(B, "1.1.0", V("1.2.0")); assert.equal(d.preselect, "update"); assert.equal(d.relation, "newer"); });
await ok("2.2 version unknown -> Update", () => { const d = core.decideMode(B, "1.1.0", { kind: "unknown" }); assert.equal(d.preselect, "update"); assert.equal(d.updateDisabled, null); });
await ok("2.2 < min_update_from -> Install, Update off", () => { const d = core.decideMode(B, "1.1.0", V("0.9.0")); assert.equal(d.preselect, "install"); assert.equal(d.updateDisabled, "tooOld"); });
await ok("2.2 install_only -> Install, Update off", () => { const d = core.decideMode({ ...B, install_only: true }, "1.1.0", V("1.0.0")); assert.equal(d.preselect, "install"); assert.equal(d.updateDisabled, "installOnly"); });
await ok("2.2 no Glizzy -> Install, Update off", () => { const d = core.decideMode(B, "1.1.0", { kind: "none" }); assert.equal(d.preselect, "install"); assert.equal(d.updateDisabled, "none"); });
await ok("2.2 couldn't tell -> Install, Update on (unsure)", () => { const d = core.decideMode(B, "1.1.0", { kind: "unsure" }); assert.equal(d.preselect, "install"); assert.equal(d.updateDisabled, null); assert.equal(d.updateUnsure, true); });
const P = (mode: "install" | "update", version = "1.1.0") => ({ mac: "aa", board: B.id, mode, version, startedAt: Date.now() });
await ok("2.2 pending update, header garbage -> Finish the update", () => {
  const d = core.decideMode(B, "1.1.0", { kind: "none" }, P("update"), "ok"); assert.equal(d.preselect, "update"); assert.equal(d.finishing, "update"); assert.equal(d.updateDisabled, null);
});
await ok("fix3: probe answer beats a stale pending Install", () => {
  const d = core.decideMode(B, "1.1.0", V("1.0.0"), P("install"), "ok"); assert.equal(d.preselect, "update"); assert.equal(d.finishing, undefined);
});
await ok("fix3: tooOld beats a pending Update", () => {
  const d = core.decideMode(B, "1.1.0", V("0.9.0"), P("update"), "ok"); assert.equal(d.preselect, "install"); assert.equal(d.updateDisabled, "tooOld");
});
await ok("fix3: pending of another version: mode kept, not labelled Finish", () => {
  const d = core.decideMode(B, "1.1.0", { kind: "none" }, P("update", "1.0.0"), "ok"); assert.equal(d.preselect, "update"); assert.equal(d.finishing, undefined);
});
await ok("fix3: install_only turns a pending Update into Install", () => {
  const d = core.decideMode({ ...B, install_only: true }, "1.1.0", { kind: "none" }, P("update"), "ok"); assert.equal(d.preselect, "install"); assert.equal(d.updateDisabled, "none");
});
await ok("fix2: foreign / unreadable layout switches Update off, even with a pending Update", () => {
  for (const layout of ["foreign", "unknown"] as const) {
    const d1 = core.decideMode(B, "1.1.0", V("1.0.0"), null, layout); assert.equal(d1.preselect, "install"); assert.equal(d1.updateDisabled, "layout");
    const d2 = core.decideMode(B, "1.1.0", { kind: "unsure" }, null, layout); assert.equal(d2.updateDisabled, "layout"); assert.equal(d2.updateUnsure, false);
    const d3 = core.decideMode(B, "1.1.0", { kind: "none" }, P("update"), layout); assert.equal(d3.preselect, "install"); assert.equal(d3.finishing, undefined); assert.ok(d3.updateDisabled);
  }
  assert.equal(core.decideMode(B, "1.1.0", { kind: "unsure" }, null, "ok").updateDisabled, null);
});
await ok("fix2: manifest partitions_sha256 = sha256(install.bin[0x8000, +0xC00])", async () => {
  const bin = new Uint8Array(readFileSync(W + "/firmware/glizzy/" + F128.install));
  assert.equal(await core.sha256Hex(bin.subarray(core.PARTITIONS_ADDR, core.PARTITIONS_ADDR + core.PARTITIONS_LEN)), b.partitions_sha256);
});
await ok("fix1: pending map keyed by MAC", () => {
  const now = Date.now();
  const r = (mac: string, t: number, mode: "install" | "update" = "update") => ({ mac, board: "glizzy128", mode, version: "1.0.0", startedAt: t });
  let m = core.withPending({}, r("A", now - 1000), now);
  m = core.withPending(m, r("B", now), now);
  assert.deepEqual(Object.keys(m).sort(), ["A", "B"]);
  m = core.withoutPending(m, "B"); assert.deepEqual(Object.keys(m), ["A"]);
  const legacy = core.parsePendingMap(JSON.stringify(r("L", now)), now); assert.equal(legacy.L.mode, "update");
  assert.deepEqual(core.parsePendingMap(JSON.stringify({ X: r("X", now - 8 * 864e5) }), now), {});
  assert.deepEqual(core.parsePendingMap("{bad", now), {});
  let big = {}; for (let i = 0; i < 12; i++) big = core.withPending(big, r("M" + i, now - i * 1000), now);
  assert.equal(Object.keys(big).length, core.PENDING_MAX); assert.ok((big as any).M0 && !(big as any).M11);
  assert.equal(core.newestPending(m)!.mac, "A");
});
await ok("combineSignals", () => {
  assert.deepEqual(core.combineSignals("1.0.0", null), V("1.0.0"));
  assert.deepEqual(core.combineSignals(null, { kind: "glizzy", version: "1.0.0", elfSha256: "x" }), V("1.0.0"));
  assert.equal(core.combineSignals(null, { kind: "other", reason: "" }).kind, "none");
  assert.equal(core.combineSignals(null, { kind: "error", reason: "" }).kind, "unsure");
});
await ok("pending freshness", () => {
  const r = { mac: "a", board: "x", mode: "update", version: "1", startedAt: Date.now() - 8 * 864e5 };
  assert.equal(core.pendingIsFresh(r as any, Date.now()), false);
  assert.equal(core.pendingIsFresh({ ...r, startedAt: Date.now() - 1000 } as any, Date.now()), true);
});
await ok("guard", () => {
  assert.deepEqual(core.guardBoard(b, "ESP32-S3", 2, 16, {}), { ok: true });
  assert.equal((core.guardBoard(b, "ESP32-C3", null, 4, {}) as any).code, "E_WRONG_CHIP");
  assert.equal((core.guardBoard(b, "ESP32-S3", 1, 16, {}) as any).code, "E_WRONG_BOARD");
  assert.equal((core.guardBoard(b, "ESP32-S3", 0, 16, {}) as any).code, "E_WRONG_BOARD");
  assert.equal((core.guardBoard(b, "ESP32-S3", 2, 4, {}) as any).code, "E_FLASH_SIZE");
  assert.deepEqual(core.guardBoard(b, "ESP32-S3", 2, undefined, {}), { ok: true });
  assert.equal(core.flashMb("16MB"), 16); assert.equal(core.flashMb("512KB"), 0.5); assert.equal(core.flashMb(undefined), undefined);
});
await ok("baud ladder", () => { assert.equal(core.nextBaud(921600), 460800); assert.equal(core.nextBaud(460800), 115200); assert.equal(core.nextBaud(115200), null); assert.equal(core.startBaud("460800"), 460800); assert.equal(core.startBaud("9"), 921600); });
await ok("open errors", () => {
  assert.equal(core.classifyOpenError({ name: "InvalidStateError" }, "mac"), "retry");
  assert.equal(core.classifyOpenError({ name: "NetworkError", message: "Failed to open serial port." }, "mac"), "busy");
  assert.equal(core.classifyOpenError({ name: "NetworkError" }, "linux"), "permission");
  assert.equal(core.classifyOpenError(new Error("Failed to connect with the device"), "mac"), "other");
});
await ok("md5 matches node crypto + manifest", () => {
  for (const len of [0, 1, 55, 56, 63, 64, 65, 1000]) { const d = new Uint8Array(len).map((_, i) => (i * 31) & 255); assert.equal(core.md5Hex(d), createHash("md5").update(d).digest("hex")); }
  for (const k of ["install", "update"]) { const f = new Uint8Array(readFileSync(W + "/firmware/glizzy/" + b[k].file)); assert.equal(core.md5Hex(f), b[k].md5); }
});
await ok("sha256 matches manifest", async () => { for (const k of ["install", "update"]) { const f = new Uint8Array(readFileSync(W + "/firmware/glizzy/" + b[k].file)); assert.equal(await core.sha256Hex(f), b[k].sha256); assert.equal(f.length, b[k].size); } });
await ok("unsupported", () => {
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  assert.equal(core.unsupportedReason({ ua: mac, hasSerial: true }), null);
  assert.equal(core.unsupportedReason({ ua: mac, hasSerial: false }), "blocked");
  assert.equal(core.unsupportedReason({ ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0", hasSerial: false }), "browser");
  assert.equal(core.unsupportedReason({ ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15", hasSerial: false, maxTouchPoints: 5 }), "phone");
  assert.equal(core.unsupportedReason({ ua: "Mozilla/5.0 (Linux; Android 14) Chrome/131 Mobile Safari/537.36", hasSerial: true }), "phone");
});
await ok("eta + quarter", () => { assert.equal(core.etaSeconds(100, 1000, 2000), null); assert.equal(core.etaSeconds(500, 1000, 10000), 10); assert.equal(core.quarter(49), 25); assert.equal(core.maskMac("68:ee:8f:c2:ab:64"), "••:••:••:••:ab:64"); });

/* ---------------------------------------------------------------- previous release (?release=previous) */
const G = await import(W + "/client/src/lib/glizzy.ts");
const pm = JSON.parse(readFileSync(W + "/firmware/glizzy/previous/manifest.json", "utf8"));
await ok("prev: releaseFromSearch / firmwareBase", () => {
  assert.equal(G.releaseFromSearch("?release=previous"), "previous");
  assert.equal(G.releaseFromSearch("?release=previous&board=glizzy175"), "previous");
  assert.equal(G.releaseFromSearch(""), "current"); assert.equal(G.releaseFromSearch("?release=old"), "current");
  assert.equal(G.firmwareBase("previous"), "/glizzy/firmware/previous/"); assert.equal(G.firmwareBase("current"), "/glizzy/firmware/");
});
await ok("prev: asPrevious forces install_only on every board, leaves the input alone", () => {
  const x = G.asPrevious(m); assert.ok(x.boards.every((bb: any) => bb.install_only === true)); assert.ok(m.boards.every((bb: any) => bb.install_only === false));
});
await ok("prev: previous/manifest.json is older, live boards install_only, files match", async () => {
  assert.equal(compareVersions(pm.version, m.version), -1);
  for (const bb of pm.boards.filter((x: any) => x.status === "live")) {
    assert.equal(bb.install_only, true);
    for (const k of ["install", "update"]) {
      const f = new Uint8Array(readFileSync(W + "/firmware/glizzy/previous/" + bb[k].file));
      assert.equal(f.length, bb[k].size); assert.equal(await core.sha256Hex(f), bb[k].sha256); assert.equal(core.md5Hex(f), bb[k].md5);
    }
  }
});
await ok("prev: known_apps name the newer release on a board (header of the current update.bin)", () => {
  for (const cur of m.boards.filter((x: any) => x.status === "live")) {
    const pb = pm.boards.find((x: any) => x.id === cur.id); if (!pb || pb.status !== "live") continue;
    const bin = new Uint8Array(readFileSync(W + "/firmware/glizzy/" + cur.update.file));
    const h = core.parseAppHeader(bin.subarray(0, core.APP_HEADER_READ), pb);
    assert.equal(h.kind, "glizzy"); assert.equal((h as any).version, m.version);
  }
});
await ok("prev: newer / same / older / none / unsure on the board -> Install, Update off (installOnly), no block", () => {
  const pb = G.asPrevious(pm).boards[0];
  for (const f of [V(m.version), V(pm.version), V("1.0.0"), { kind: "unknown" } as const]) {
    const d = core.decideMode(pb, pm.version, f, null, "ok"); assert.equal(d.preselect, "install"); assert.equal(d.updateDisabled, "installOnly");
  }
  assert.equal(core.decideMode(pb, pm.version, V(m.version)).relation, "newer");
  assert.equal(core.decideMode(pb, pm.version, { kind: "none" }).updateDisabled, "none");
  const u = core.decideMode(pb, pm.version, { kind: "unsure" }); assert.equal(u.preselect, "install"); assert.equal(u.updateDisabled, "installOnly"); assert.equal(u.updateUnsure, false);
});
await ok("prev: a pending Update (of either release) still means Install", () => {
  const pb = G.asPrevious(pm).boards[0];
  for (const v of [pm.version, m.version]) {
    const d = core.decideMode(pb, pm.version, { kind: "none" }, { mac: "aa", board: pb.id, mode: "update", version: v, startedAt: Date.now() }, "ok");
    assert.equal(d.preselect, "install"); assert.notEqual(d.finishing, "update");
  }
});
console.log(`\n${n} checks passed`);
