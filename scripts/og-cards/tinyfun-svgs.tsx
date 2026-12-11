// Copies the tinyfun drawings (client/src/components/tinyfun/DeviceArt.tsx)
// into cards.html as plain SVG, for the drawn share cards (tinyfun, tinyfun5).
// Run it after changing the drawings, then redo those cards:
//
//   npx tsx scripts/og-cards/tinyfun-svgs.tsx
//   node scripts/og-cards/serve.mjs   ->  http://localhost:5199/?only=tinyfun5 (and ?only=tinyfun)
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// the app's tsconfig keeps JSX for Vite, so tsx compiles it to React.createElement
(globalThis as { React?: typeof React }).React = React;
const { TinyFun3, TinyFun5 } = await import("../../client/src/components/tinyfun/DeviceArt");

// what tinyfun.css does on the page, inlined (an <img> SVG has no page CSS)
const STYLE = "<style>.ring{fill:none;stroke:none}.hit{fill:transparent}</style>";
const svg = (el: React.ReactElement, w: number, h: number) =>
  renderToStaticMarkup(el)
    .replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)
    .replace(/(<svg[^>]*>)/, `$1${STYLE}`);

const svgs = {
  tf3: svg(React.createElement(TinyFun3, { screen: { kind: "off" }, label: "" }), 200, 274),
  tf5: svg(React.createElement(TinyFun5, { screen: { kind: "off" }, label: "" }), 200, 356),
};

const file = join(dirname(fileURLToPath(import.meta.url)), "cards.html");
const html = readFileSync(file, "utf8");
const line = /^const TINYFUN_SVGS = .*;$/m;
if (!line.test(html)) throw new Error("cards.html has no `const TINYFUN_SVGS = …;` line");
writeFileSync(file, html.replace(line, `const TINYFUN_SVGS = ${JSON.stringify(svgs)};`));
console.log("cards.html: TINYFUN_SVGS updated");
