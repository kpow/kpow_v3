// Copies the tinyradar drawings (client/src/components/tinyradar/RadarArt.tsx,
// the port of docs/comps/tinyradar-section/art.js) into cards.html as plain
// SVG, for the drawn share cards (tinyradar, tinyradar-round, tinyradar-touch),
// set like docs/comps/tinyradar-section/og.html. No photo, so no home map.
// cards.html adds the screen fonts (Nunito, Slackey, Roboto) before drawing.
// Run it after changing the drawings, then redo the cards:
//
//   npx tsx scripts/og-cards/tinyradar-svgs.tsx
//   node scripts/og-cards/serve.mjs   ->  http://localhost:5199/?only=tinyradar (and -round, -touch)
import * as React from "react";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// the app's tsconfig keeps JSX for Vite, so tsx compiles it to React.createElement
(globalThis as { React?: typeof React }).React = React;
const { TR, withArt } = await import("../../client/src/components/tinyradar/RadarArt");

// what tinyradar.css does on the page, inlined (an <img> SVG has no page CSS)
const STYLE = "<style>.ring{fill:none;stroke:none}</style>";
// width and height from the viewBox, so the <img> keeps the drawing's shape
const svg = (key: string, f: () => string) => {
  const out = withArt(`og${key}`, false, f);
  const [, , w, h] = out.match(/viewBox="([^"]+)"/)![1].split(" ").map(Number);
  return out
    .replace(/^<svg class="[^"]*"/, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"`)
    .replace(/(<svg[^>]*>)/, `$1${STYLE}`);
};

// the same flight on both, as on the overview's hero
const svgs = {
  trRoundDusk: svg("a", () => TR.round({ label: "", scope: { look: "dusk" } })),
  trTouchDusk: svg("b", () => TR.touch({ label: "", win: { theme: "dusk", sel: "SWA2614" } })),
  trRound: svg("c", () => TR.round({ label: "", case: "black", trim: "lime", cap: "green", scope: { look: "green" } })),
  trTouch: svg("d", () => TR.touch({ label: "", win: { theme: "light", sel: "SWA2614" } })),
};

const file = join(dirname(fileURLToPath(import.meta.url)), "cards.html");
const html = readFileSync(file, "utf8");
const line = /^const TINYRADAR_SVGS = .*;$/m;
if (!line.test(html)) throw new Error("cards.html has no `const TINYRADAR_SVGS = …;` line");
writeFileSync(file, html.replace(line, () => `const TINYRADAR_SVGS = ${JSON.stringify(svgs)};`));
console.log("cards.html: TINYRADAR_SVGS updated");
