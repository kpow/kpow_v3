import type { Router } from "express";
import { timingSafeEqual } from "crypto";

// vizbrain install links. vizbrain (the Mac-side brain for vizBot) is shared by
// invitation: each person gets a link with their own code and pastes one line
// in Terminal:
//
//   bash -c "$(curl -sSL https://kpow.xyz/vb/<code>)"
//
//   GET /vb/:code                             the installer script
//   GET /vb/:code/src/vizbrain-vX.Y.Z.tar.gz  the source the installer installs
//   GET /vb/:code/constraints/vizbrain-vX.Y.Z  its pinned dependency versions
//
// Every path needs a code in VIZBRAIN_INVITES; any other code gets a 404 (and,
// for the script, a one-line shell message). VIZBRAIN_INVITES is a
// comma-separated list of codes, set on the server and never committed (this
// repo is public); removing a code ends that link and its downloads.
//
// The vizpow repo is private, so this server reads it for the installer with
// VIZPOW_READ_TOKEN (a GitHub token that can read kpow/vizpow's contents, and
// nothing else). The installer is vizbrain/install.sh on main. Its VERSION
// picks the tag; the source and constraints come from that tag, through the
// two paths above, so a friend's Mac never talks to GitHub. The served script
// gets three lines after the shebang: its install link (so `vizbrain update`
// can come back) and the two download URLs, which install.sh takes in place of
// its GitHub defaults.
//
// Each reply that gets run is a shell script: a dead link has to say so in the
// Terminal, not hand bash an HTML page. Copies are cached in memory (the
// script 5 minutes, a tag's files for good: tags don't move), and a stale
// script is served if GitHub fails.

const API = process.env.VIZPOW_API_BASE ?? "https://api.github.com/repos/kpow/vizpow";
const LINK_BASE = process.env.VIZBRAIN_LINK_BASE ?? "https://kpow.xyz";
const TTL_MS = 5 * 60 * 1000;
// Long enough that a code can't be guessed, and nothing that needs quoting in a shell.
const CODE_RE = /^[A-Za-z0-9_-]{16,64}$/;
const TAG_RE = /^vizbrain-v\d+\.\d+\.\d+$/;

const shellMessage = (text: string) => `#!/bin/sh\necho "${text}"\nexit 1\n`;
const DEAD_LINK = shellMessage("This vizbrain install link isn't active. Email Kevin for a new one.");
const UNAVAILABLE = shellMessage("The vizbrain installer can't be reached right now. Try again in a few minutes.");

function invited(code: string): boolean {
  if (!CODE_RE.test(code)) return false;
  const given = Buffer.from(code);
  return (process.env.VIZBRAIN_INVITES ?? "")
    .split(",")
    .map((c) => c.trim())
    .filter((c) => CODE_RE.test(c))
    .some((c) => c.length === given.length && timingSafeEqual(Buffer.from(c), given));
}

/** One file or archive from the private repo, as bytes. */
async function fromRepo(path: string): Promise<Buffer> {
  const token = process.env.VIZPOW_READ_TOKEN;
  const res = await fetch(`${API}${path}`, {
    headers: {
      Accept: "application/vnd.github.raw",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "kpow.xyz-vizbrain",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`GitHub ${res.status} ${res.statusText} for ${path}`);
  return Buffer.from(await res.arrayBuffer());
}

let script: { text: string; at: number } | null = null;
let inflight: Promise<string> | null = null;

async function fetchInstaller(): Promise<string> {
  const text = (await fromRepo("/contents/vizbrain/install.sh?ref=main")).toString("utf8");
  if (!text.startsWith("#!")) throw new Error("install.sh isn't a shell script");
  if (!versionOf(text)) throw new Error('install.sh has no VERSION="x.y.z" line');
  return text;
}

const versionOf = (text: string) => /^VERSION="(\d+\.\d+\.\d+)"$/m.exec(text)?.[1] ?? null;

// A tag's source and constraints never change, so each is fetched once per process.
const tagFiles = new Map<string, Promise<Buffer>>();
function tagFile(key: string, path: string): Promise<Buffer> {
  let p = tagFiles.get(key);
  if (!p) {
    p = fromRepo(path).catch((error) => {
      tagFiles.delete(key); // try again next request
      throw error;
    });
    tagFiles.set(key, p);
  }
  return p;
}

export function registerVizbrainRoutes(router: Router) {
  router.get("/vb/:code", async (req, res) => {
    res.type("text/plain");
    res.setHeader("Cache-Control", "no-store");
    if (!invited(req.params.code)) {
      return res.status(404).send(DEAD_LINK);
    }
    if (!script || Date.now() - script.at >= TTL_MS) {
      try {
        inflight ??= fetchInstaller().finally(() => {
          inflight = null;
        });
        script = { text: await inflight, at: Date.now() };
      } catch (error) {
        console.error("[vizbrain] installer fetch failed:", (error as Error).message);
        if (!script) return res.status(503).send(UNAVAILABLE);
      }
    }
    const base = `${LINK_BASE}/vb/${req.params.code}`;
    const tag = `vizbrain-v${versionOf(script!.text)}`;
    // After the shebang line, so the script's own defaults don't replace them.
    const [shebang, ...rest] = script!.text.split("\n");
    const lines = [
      `VIZBRAIN_LINK="${base}"`,
      `VIZBRAIN_SOURCE="vizbrain @ ${base}/src/${tag}.tar.gz#subdirectory=vizbrain"`,
      `VIZBRAIN_CONSTRAINTS="${base}/constraints/${tag}"`,
    ];
    res.send([shebang, ...lines, ...rest].join("\n"));
  });

  router.get("/vb/:code/src/:file", async (req, res) => {
    const tag = /^(.+)\.tar\.gz$/.exec(req.params.file)?.[1] ?? "";
    if (!invited(req.params.code) || !TAG_RE.test(tag)) return res.status(404).type("text/plain").send("Not found\n");
    try {
      const body = await tagFile(`src:${tag}`, `/tarball/${tag}`);
      res.setHeader("Cache-Control", "no-store");
      res.type("application/gzip").send(body);
    } catch (error) {
      console.error("[vizbrain] source fetch failed:", (error as Error).message);
      res.status(503).type("text/plain").send("vizbrain's source can't be reached right now. Try again in a few minutes.\n");
    }
  });

  router.get("/vb/:code/constraints/:tag", async (req, res) => {
    const { tag } = req.params;
    if (!invited(req.params.code) || !TAG_RE.test(tag)) return res.status(404).type("text/plain").send("Not found\n");
    try {
      const body = await tagFile(`constraints:${tag}`, `/contents/vizbrain/constraints.txt?ref=${tag}`);
      res.setHeader("Cache-Control", "no-store");
      res.type("text/plain").send(body);
    } catch (error) {
      console.error("[vizbrain] constraints fetch failed:", (error as Error).message);
      res.status(503).type("text/plain").send("vizbrain's dependency list can't be reached right now. Try again in a few minutes.\n");
    }
  });
}
