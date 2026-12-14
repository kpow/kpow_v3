#!/usr/bin/env node
// publish-glizzy-firmware — copies one Glizzy release into the site.
//
//   node scripts/publish-glizzy-firmware.mjs 1.2.3 [--notes "One line for the flash page"] [--from <dir>]
//
// The glizzy repo is private and its source never goes public. Its release
// script (glizzy: tools/release_kaleido.py) writes dist/glizzy/<version>/ with
// manifest.json and, per board, an -install.bin (merged, 0x0) and an
// -update.bin (app only, 0x10000). This checks every file against the manifest
// (size, sha256, md5, ESP image magic, the app inside the install image) and
// writes them to firmware/glizzy/, replacing the previous release.
// Commit and ship it like any change: merging to main redeploys kpow.xyz, and
// kpow.xyz/glizzy/flash offers the new release at once.

import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "firmware", "glizzy");

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const notes = opt("--notes");
const version = args.find((a, i) => !a.startsWith("--") && !["--notes", "--from"].includes(args[i - 1]));
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('usage: node scripts/publish-glizzy-firmware.mjs X.Y.Z [--notes "…"] [--from <release dir>]');
  process.exit(1);
}
const SRC = resolve(opt("--from") ?? join(homedir(), "projects", "glizzy", "dist", "glizzy", version));

const hash = (algo, buf) => createHash(algo).update(buf).digest("hex");

function check(name, part) {
  if (!part?.file || part.file.includes("/")) throw new Error(`${name}: no plain file name in the manifest`);
  const bin = readFileSync(join(SRC, part.file));
  if (bin.length !== part.size) throw new Error(`${part.file}: ${bin.length} bytes, manifest says ${part.size}`);
  if (hash("sha256", bin) !== part.sha256) throw new Error(`${part.file}: sha256 doesn't match the manifest`);
  if (hash("md5", bin) !== part.md5) throw new Error(`${part.file}: md5 doesn't match the manifest`);
  if (bin[0] !== 0xe9) throw new Error(`${part.file} doesn't start like an ESP32 image`);
  return bin;
}

try {
  if (!existsSync(join(SRC, "manifest.json"))) throw new Error(`no manifest.json in ${SRC}`);
  const manifest = JSON.parse(readFileSync(join(SRC, "manifest.json"), "utf8"));
  if (manifest.product !== "glizzy") throw new Error("manifest.product isn't glizzy");
  if (manifest.version !== version) throw new Error(`manifest says ${manifest.version}, you asked for ${version}`);
  if (!manifest.boards?.length) throw new Error("manifest has no boards");

  const live = manifest.boards.filter((b) => b.status === "live");
  if (!live.length) throw new Error("manifest has no live board");
  const files = [];
  for (const b of live) {
    const install = check(`${b.id} install`, b.install);
    const update = check(`${b.id} update`, b.update);
    if (b.install.offset !== 0) throw new Error(`${b.id}: install image must flash at 0x0`);
    const app = install.subarray(b.update.offset, b.update.offset + update.length);
    if (!app.equals(update)) throw new Error(`${b.id}: the install image doesn't hold the update image at 0x${b.update.offset.toString(16)}`);
    files.push(b.install.file, b.update.file);
  }

  if (notes !== undefined) manifest.notes = notes;
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) if (f.endsWith(".bin") || f === "manifest.json") rmSync(join(OUT, f));
  for (const f of files) copyFileSync(join(SRC, f), join(OUT, f));
  writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

  console.log(`\nglizzy ${manifest.version} is in firmware/glizzy/:`);
  console.log(`  manifest.json  notes: ${JSON.stringify(manifest.notes ?? "")}`);
  for (const b of live) {
    console.log(`  ${b.install.file}  ${b.install.size} bytes`);
    console.log(`  ${b.update.file}  ${b.update.size} bytes${b.install_only ? "  (install only)" : ""}`);
  }
  console.log("\nNext: commit it on a branch and open a PR. Merging to main redeploys kpow.xyz.");
} catch (e) {
  console.error(`\npublish failed: ${e.message}`);
  process.exitCode = 1;
}
