import express, { type Router } from "express";
import { readFile } from "fs/promises";
import path from "path";

// vizBot firmware releases and files, for /vizbot/releases and the overview.
//
//   GET /api/vizbot/releases         ->  VizbotRelease[] (every published release:
//                                        name, date, notes; files on the newest)
//   GET /vizbot/firmware/<file>.bin  ->  the update (.bin) and USB (-factory.bin) files
//
// The vizpow repo is private, so nothing here talks to GitHub. Both come from
// firmware/vizbot/, written by `node scripts/publish-vizbot-firmware.mjs vX.Y.Z`
// (uses your `gh` login) and committed. Not in client/public: a vizbot/ folder
// there makes the production static server 301 /vizbot to /vizbot/.
// A missing file is a plain 404, never the app's index.html.

const DIR = path.join(process.cwd(), "firmware", "vizbot");

export type VizbotBoard = "lcd169" | "lcd13" | "cores3" | "stackchan";

export interface VizbotAsset {
  name: string;
  size: number;
  url: string;
  board: VizbotBoard | null;
  kind: "ota" | "factory";
}

export interface VizbotRelease {
  tag: string;
  name: string;
  publishedAt: string | null;
  body: string;
  htmlUrl: string;
  prerelease: boolean;
  assets: VizbotAsset[];
}

// The file only changes with a deploy, so read it once per process.
let releases: Promise<VizbotRelease[]> | null = null;
const load = () =>
  (releases ??= readFile(path.join(DIR, "releases.json"), "utf8")
    .then((text) => JSON.parse(text) as VizbotRelease[])
    .catch((error) => {
      releases = null; // try again next request
      throw error;
    }));

const fileHeaders: express.RequestHandler = (_req, res, next) => {
  res.setHeader("Cache-Control", "no-cache");
  next();
};

export function registerVizbotRoutes(router: Router) {
  router.get("/api/vizbot/releases", async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "public, max-age=300");
      res.json(await load());
    } catch (error) {
      console.error("[vizbot] releases.json unreadable:", (error as Error).message);
      res.status(500).json({ message: "vizBot releases are missing on the server" });
    }
  });

  const files = express.static(DIR, { index: false, fallthrough: false, cacheControl: false, dotfiles: "deny" });
  router.use("/vizbot/firmware", fileHeaders, files);
}
