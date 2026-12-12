// Copies the vizMac fleet drawings (client/src/components/vizmac/FleetArt.tsx)
// into cards.html as one plain SVG, for the drawn /vizmac share card: the Mac,
// the keyboard, the desk controller and vizMac mini, placed like
// docs/comps/vizmac-fleet/og.html. Real device screens stay as /images/… hrefs;
// cards.html inlines them before drawing. Run it after changing the drawings,
// then redo the card:
//
//   npx tsx scripts/og-cards/vizmac-svgs.tsx
//   node scripts/og-cards/serve.mjs   ->  http://localhost:5199/?only=vizmac
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// the app's tsconfig keeps JSX for Vite, so tsx compiles it to React.createElement
(globalThis as { React?: typeof React }).React = React;
const { MacArt, KeyboardArt, ControllerArt, MiniArt } = await import("../../client/src/components/vizmac/FleetArt");

// what vizmac.css does on the page, inlined (an <img> SVG has no page CSS)
const STYLE = "<style>.ring{fill:none;stroke:none}</style>";
const W = 644;
const H = 446;
const h = React.createElement;

const fleet = renderToStaticMarkup(
  h(
    "svg",
    { xmlns: "http://www.w3.org/2000/svg", width: W, height: H, viewBox: `0 0 ${W} ${H}` },
    h(MacArt, { label: "", box: { x: 40, y: 0, width: 330, height: 227 } }),
    h(KeyboardArt, { label: "", box: { x: 0, y: 262, width: 430, height: 179 } }),
    h(ControllerArt, {
      label: "",
      screen: "/images/vizmac/fleet/ctl-modes-keys.jpg",
      leds: "/images/vizmac/fleet/leds/np.png",
      box: { x: 418, y: 58, width: 150, height: 220 },
    }),
    h(MiniArt, {
      label: "",
      screen: "/images/vizmac/fleet/mini-top-np.png",
      hue: "#B18CFF",
      box: { x: 540, y: 178, width: 102, height: 190 },
    }),
  ),
).replace(/(<svg[^>]*>)/, `$1${STYLE}`);

const file = join(dirname(fileURLToPath(import.meta.url)), "cards.html");
const html = readFileSync(file, "utf8");
const line = /^const VIZMAC_SVGS = .*;$/m;
if (!line.test(html)) throw new Error("cards.html has no `const VIZMAC_SVGS = …;` line");
writeFileSync(file, html.replace(line, () => `const VIZMAC_SVGS = ${JSON.stringify({ fleet })};`));
console.log("cards.html: VIZMAC_SVGS updated");
