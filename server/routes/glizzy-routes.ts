import express, { type Router } from "express";
import path from "path";

// Glizzy firmware, for the web flasher at kpow.xyz/glizzy/flash.
//
//   GET /glizzy/firmware/manifest.json                    {version, notes, boards[].{install,update}}
//   GET /glizzy/firmware/glizzy128-vX.Y.Z-install.bin     merged image, flashed at 0x0 after an erase
//   GET /glizzy/firmware/glizzy128-vX.Y.Z-update.bin      app only, flashed at 0x10000 (keeps saved looks)
//
// The glizzy repo is private: binaries only, never source. The files are
// committed in firmware/glizzy/ by scripts/publish-glizzy-firmware.mjs.
// Not in client/public, for the same reason as tinyfun (a glizzy/ folder there
// makes the production static server 301 /glizzy to /glizzy/).
// The flasher is same-origin, so no CORS. no-cache so a new release shows at once.
// A missing file is a plain 404, never the app's index.html.

const DIR = path.join(process.cwd(), "firmware", "glizzy");

const headers: express.RequestHandler = (_req, res, next) => {
  res.setHeader("Cache-Control", "no-cache");
  next();
};

export function registerGlizzyRoutes(router: Router) {
  const files = express.static(DIR, { index: false, fallthrough: false, cacheControl: false });
  router.use("/glizzy/firmware", headers, files);
}
