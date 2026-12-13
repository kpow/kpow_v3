#!/usr/bin/env node
// publish-vizbot-firmware — copies one vizBot release into the site.
//
//   node scripts/publish-vizbot-firmware.mjs v3.13.1
//
// The vizpow repo is private, so neither the site nor a visitor can read its
// GitHub releases. With your `gh` login this:
//   1. downloads the release's update (.bin) and USB (-factory.bin) files for the
//      boards the pages offer (BOARDS below), checks each one's size and sha256
//      against GitHub, and that it starts like an ESP32 image;
//   2. writes them to firmware/vizbot/, replacing the previous release's files;
//   3. rewrites firmware/vizbot/releases.json: every published release's name,
//      date and notes (for the history list), with files only on this one.
// The server serves both (server/routes/vizbot-routes.ts):
//   GET /api/vizbot/releases           -> releases.json
//   GET /vizbot/firmware/<file>.bin    -> the files
// Commit and ship it like any change: a push to main redeploys kpow.xyz.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = "kpow/vizpow";
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "firmware", "vizbot");
const URL_BASE = "/vizbot/firmware/";

// Filename token -> board id the pages use. Only these boards get files: the
// 1.3 is off the pages (none running), and vizMini updates go through Kevin.
const BOARDS = [
  ["stackchan", "stackchan"],
  ["m5cores3", "cores3"],
  ["esp32s3-lcd169", "lcd169"],
];

const tag = process.argv[2];
if (!tag || !/^v\d+\.\d+\.\d+$/.test(tag)) {
  console.error("usage: node scripts/publish-vizbot-firmware.mjs vX.Y.Z");
  process.exit(1);
}
const version = tag.slice(1);

const boardOf = (name) => BOARDS.find(([token]) => name.toLowerCase().includes(token))?.[1] ?? null;
const kindOf = (name) => (name.toLowerCase().endsWith("-factory.bin") ? "factory" : "ota");
const ghJson = (...a) => JSON.parse(execFileSync("gh", a, { encoding: "utf8", maxBuffer: 64 << 20 }));

const tmp = mkdtempSync(join(tmpdir(), "vizbot-fw-"));
try {
  const all = ghJson("api", `repos/${REPO}/releases?per_page=100`).filter((r) => !r.draft);
  const rel = all.find((r) => r.tag_name === tag);
  if (!rel) throw new Error(`${tag} isn't a published release of ${REPO}`);

  // The plain update file and the -factory file per board, named for this version.
  const wanted = rel.assets.filter(
    (a) => boardOf(a.name) && (a.name.endsWith(`-v${version}.bin`) || a.name.endsWith(`-v${version}-factory.bin`)),
  );
  for (const [, board] of BOARDS) {
    for (const kind of ["ota", "factory"]) {
      if (!wanted.some((a) => boardOf(a.name) === board && kindOf(a.name) === kind)) {
        throw new Error(`${tag} has no ${kind} file for ${board}`);
      }
    }
  }

  const files = [];
  for (const a of wanted) {
    execFileSync("gh", ["release", "download", tag, "-R", REPO, "-p", a.name, "-D", tmp], { stdio: "inherit" });
    const bin = readFileSync(join(tmp, a.name));
    if (bin.length !== a.size) throw new Error(`${a.name}: ${bin.length} bytes, GitHub says ${a.size}`);
    const sha = createHash("sha256").update(bin).digest("hex");
    if (a.digest && a.digest !== `sha256:${sha}`) throw new Error(`${a.name}: sha256 ${sha}, GitHub says ${a.digest}`);
    if (bin[0] !== 0xe9) throw new Error(`${a.name} doesn't start like an ESP32 image`);
    files.push({ name: a.name, size: a.size, sha });
  }

  const releases = all.map((r) => ({
    tag: String(r.tag_name),
    name: String(r.name ?? r.tag_name),
    publishedAt: r.published_at ?? null,
    // Links into the private repo would 404 for visitors: keep the words, drop the link.
    body: String(r.body ?? "").replace(/\[([^\]]*)\]\(https?:\/\/github\.com\/kpow\/vizpow[^)]*\)/g, "$1"),
    htmlUrl: "", // the repo is private: no GitHub link for visitors
    prerelease: !!r.prerelease,
    assets:
      r.tag_name === tag
        ? files.map((f) => ({
            name: f.name,
            size: f.size,
            url: URL_BASE + f.name,
            board: boardOf(f.name),
            kind: kindOf(f.name),
          }))
        : [],
  }));

  for (const f of readdirSync(OUT)) if (f.endsWith(".bin") || f === "releases.json") rmSync(join(OUT, f));
  for (const f of files) copyFileSync(join(tmp, f.name), join(OUT, f.name));
  writeFileSync(join(OUT, "releases.json"), JSON.stringify(releases, null, 2) + "\n");

  console.log(`\nvizBot ${tag} is in firmware/vizbot/ (${releases.length} releases in releases.json):`);
  for (const f of files) console.log(`  ${f.name}  ${f.size} bytes  sha256 ${f.sha.slice(0, 12)}…`);
  console.log("\nNext: commit it on a branch and open a PR. Merging to main redeploys kpow.xyz.");
} catch (e) {
  console.error(`\npublish failed: ${e.message}`);
  process.exitCode = 1;
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
