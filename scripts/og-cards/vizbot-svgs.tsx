// Copies the vizBot family drawings (client/src/components/vizbot/BotArt.tsx)
// into cards.html as one plain SVG, for the drawn /vizbot share card: the 1.69,
// CoreS3, StackChan and vizMini, one face on four bodies. Run it after changing
// the drawings, then redo the card:
//
//   npx tsx scripts/og-cards/vizbot-svgs.tsx
//   node scripts/og-cards/serve.mjs   ->  http://localhost:5199/?only=vizbot
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// the app's tsconfig keeps JSX for Vite, so tsx compiles it to React.createElement
(globalThis as { React?: typeof React }).React = React;
const { Lcd169Art, CoreS3Art, StackChanArt, VizMiniArt } = await import("../../client/src/components/vizbot/BotArt");

// what vizbot.css does on the page, inlined (an <img> SVG has no page CSS)
const STYLE = "<style>.ring{fill:none;stroke:none}</style>";
const W = 640;
const H = 440;
const h = React.createElement;

const family = renderToStaticMarkup(
  h(
    "svg",
    { xmlns: "http://www.w3.org/2000/svg", width: W, height: H, viewBox: `0 0 ${W} ${H}` },
    // back row
    h(CoreS3Art, { label: "", scene: "ocean", expr: "wink", box: { x: 0, y: 186, width: 200, height: 195 } }),
    h(StackChanArt, { label: "", expr: "happy", pan: -1, box: { x: 372, y: 40, width: 260, height: 320 } }),
    // front row
    h(Lcd169Art, { label: "", plates: true, scene: "plasma", expr: "love", box: { x: 150, y: 150, width: 230, height: 288 } }),
    h(VizMiniArt, { label: "", expr: "happy", box: { x: 330, y: 262, width: 150, height: 177 } }),
  ),
).replace(/(<svg[^>]*>)/, `$1${STYLE}`);

const file = join(dirname(fileURLToPath(import.meta.url)), "cards.html");
const html = readFileSync(file, "utf8");
const line = /^const VIZBOT_SVGS = .*;$/m;
if (!line.test(html)) throw new Error("cards.html has no `const VIZBOT_SVGS = …;` line");
writeFileSync(file, html.replace(line, () => `const VIZBOT_SVGS = ${JSON.stringify({ family })};`));
console.log("cards.html: VIZBOT_SVGS updated");
