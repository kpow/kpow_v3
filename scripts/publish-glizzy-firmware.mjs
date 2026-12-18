#!/usr/bin/env node
// publish-glizzy-firmware — copies one Glizzy release into the site.
//
//   node scripts/publish-glizzy-firmware.mjs 1.2.3 [--notes "One line for the install page"] [--from <dir>]
//   node scripts/publish-glizzy-firmware.mjs 1.1.1 --previous [--from <dir>]
//
// The glizzy repo is private and its source never goes public. Its release
// script (glizzy: tools/release_kaleido.py) writes dist/glizzy/<version>/ with
// manifest.json and, per board, an -install.bin (merged, 0x0) and an
// -update.bin (app only, 0x10000). This checks every file against the manifest
// (size, sha256, md5, ESP image magic, the app inside the install image) and
// writes them to firmware/glizzy/, replacing the release that was there.
//
// One previous release stays on the site, in firmware/glizzy/previous/, so anyone
// can go back with one reinstall (kpow.xyz/glizzy/install?release=previous):
// - publishing a newer version first moves the current release (manifest + bins,
//   checked again) into previous/, replacing what was there;
// - re-publishing the same version leaves previous/ alone;
// - --previous puts the given release straight into previous/ (it must be older
//   than the current one) and leaves the top level alone.
// In previous/manifest.json every live board is install_only: going back erases,
// since saved settings from a newer version may not load in an older one. Its
// known_apps also learn the current release's apps, so the installer can name
// the newer version it finds on a board.
// Commit and ship it like any change: merging to main redeploys kpow.xyz, and
// kpow.xyz/glizzy/install offers the new release at once.

import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "firmware", "glizzy");
const PREV = join(OUT, "previous");

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const notes = opt("--notes");
const asPrevious = args.includes("--previous");
const version = args.find((a, i) => !a.startsWith("--") && !["--notes", "--from"].includes(args[i - 1]));
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('usage: node scripts/publish-glizzy-firmware.mjs X.Y.Z [--notes "…"] [--from <release dir>] [--previous]');
  process.exit(1);
}
const SRC = resolve(opt("--from") ?? join(homedir(), "projects", "glizzy", "dist", "glizzy", version));

const hash = (algo, buf) => createHash(algo).update(buf).digest("hex");

/** -1 / 0 / 1 for X.Y.Z */
function compareVersions(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  return 0;
}

function check(dir, name, part) {
  if (!part?.file || part.file.includes("/")) throw new Error(`${name}: no plain file name in the manifest`);
  const bin = readFileSync(join(dir, part.file));
  if (bin.length !== part.size) throw new Error(`${part.file}: ${bin.length} bytes, manifest says ${part.size}`);
  if (hash("sha256", bin) !== part.sha256) throw new Error(`${part.file}: sha256 doesn't match the manifest`);
  if (hash("md5", bin) !== part.md5) throw new Error(`${part.file}: md5 doesn't match the manifest`);
  if (bin[0] !== 0xe9) throw new Error(`${part.file} doesn't start like an ESP32 image`);
  return bin;
}

/** Check a release folder against its manifest. Returns the manifest, its live boards and their files. */
function verifyRelease(dir, want) {
  if (!existsSync(join(dir, "manifest.json"))) throw new Error(`no manifest.json in ${dir}`);
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  if (manifest.product !== "glizzy") throw new Error(`${dir}: manifest.product isn't glizzy`);
  if (want && manifest.version !== want) throw new Error(`${dir}: manifest says ${manifest.version}, expected ${want}`);
  if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? "")) throw new Error(`${dir}: manifest has no X.Y.Z version`);
  if (!manifest.boards?.length) throw new Error(`${dir}: manifest has no boards`);
  const live = manifest.boards.filter((b) => b.status === "live");
  if (!live.length) throw new Error(`${dir}: manifest has no live board`);
  const files = [];
  for (const b of live) {
    const install = check(dir, `${b.id} install`, b.install);
    const update = check(dir, `${b.id} update`, b.update);
    if (b.install.offset !== 0) throw new Error(`${b.id}: install image must flash at 0x0`);
    const app = install.subarray(b.update.offset, b.update.offset + update.length);
    if (!app.equals(update)) throw new Error(`${b.id}: the install image doesn't hold the update image at 0x${b.update.offset.toString(16)}`);
    files.push(b.install.file, b.update.file);
  }
  return { manifest, live, files };
}

/** Replace the release in `out` (only its manifest.json and .bin files; previous/ is a folder and stays). */
function writeRelease(out, fromDir, manifest, files) {
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(out)) if (f.endsWith(".bin") || f === "manifest.json") rmSync(join(out, f));
  for (const f of files) copyFileSync(join(fromDir, f), join(out, f));
  writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
}

/** previous/'s manifest: every live board install only; known_apps learn the newer release's apps. */
function asPreviousManifest(m, current) {
  return {
    ...m,
    boards: m.boards.map((b) => {
      if (b.status !== "live") return b;
      const newer = current?.boards.find((c) => c.id === b.id)?.known_apps ?? {};
      return { ...b, known_apps: { ...newer, ...b.known_apps }, install_only: true };
    }),
  };
}

function readJson(p) {
  return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
}

function printRelease(where, { manifest, live }) {
  console.log(`\nglizzy ${manifest.version} is in ${where}:`);
  console.log(`  manifest.json  notes: ${JSON.stringify(manifest.notes ?? "")}`);
  for (const b of live) {
    console.log(`  ${b.install.file}  ${b.install.size} bytes`);
    console.log(`  ${b.update.file}  ${b.update.size} bytes${b.install_only ? "  (install only)" : ""}`);
  }
}

try {
  const rel = verifyRelease(SRC, version);
  if (notes !== undefined) rel.manifest.notes = notes;
  const current = existsSync(join(OUT, "manifest.json")) ? verifyRelease(OUT) : null;

  if (asPrevious) {
    if (!current) throw new Error("--previous needs a current release in firmware/glizzy/ first");
    if (compareVersions(version, current.manifest.version) >= 0)
      throw new Error(`--previous: ${version} isn't older than the current ${current.manifest.version}`);
    writeRelease(PREV, SRC, asPreviousManifest(rel.manifest, current.manifest), rel.files);
  } else {
    if (current && current.manifest.version !== version) {
      if (compareVersions(version, current.manifest.version) > 0) {
        // the current release becomes the previous one (checked above, copied before it's replaced)
        writeRelease(PREV, OUT, asPreviousManifest(current.manifest, rel.manifest), current.files);
        console.log(`\nglizzy ${current.manifest.version} moved to firmware/glizzy/previous/`);
      } else {
        console.log(`\nnote: ${version} is older than the current ${current.manifest.version}; previous/ left as it is`);
      }
    }
    writeRelease(OUT, SRC, rel.manifest, rel.files);
    // previous/ learns the apps of the release now on top (a re-publish of the same version changes nothing)
    const prev = readJson(join(PREV, "manifest.json"));
    if (prev && prev.version !== version) {
      writeFileSync(join(PREV, "manifest.json"), JSON.stringify(asPreviousManifest(prev, rel.manifest), null, 2) + "\n");
    }
  }

  // read back what's now on disk: both folders must pass the same checks
  const top = verifyRelease(OUT);
  printRelease("firmware/glizzy/", top);
  if (existsSync(join(PREV, "manifest.json"))) {
    const prev = verifyRelease(PREV);
    if (prev.live.some((b) => b.install_only !== true)) throw new Error("previous/: every live board must be install_only");
    if (compareVersions(prev.manifest.version, top.manifest.version) >= 0)
      console.log(`\nnote: previous/ has ${prev.manifest.version}, not older than ${top.manifest.version}`);
    printRelease("firmware/glizzy/previous/", prev);
  }
  console.log("\nNext: commit it on a branch and open a PR. Merging to main redeploys kpow.xyz.");
} catch (e) {
  console.error(`\npublish failed: ${e.message}`);
  process.exitCode = 1;
}
