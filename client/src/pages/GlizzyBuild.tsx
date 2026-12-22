import type { ReactNode } from "react";
import { Link } from "wouter";
import { SEO } from "@/components/global/SEO";
import { GlizzyShell, useHashScroll } from "@/components/glizzy/GlizzyShell";
import { Draw, MEDIA } from "@/components/glizzy/art";
import { Callout, FinePrint, Fpo, JumpSelect, StackTable, Tbc, Toc, icons, type TocItem } from "@/components/glizzy/doc";
import cases from "@/content/glizzy-cases.json";
import "@/components/glizzy/build.css";

// /glizzy/build: parts, print files, assembly. Design: docs/comps/glizzy-section/
// comp-build.html (words: COPY.md §2). Facts: ~/projects/3d/glizzy/ASSEMBLY.md (case v6).

const CASE = `${MEDIA}/case`;

const TOC: TocItem[] = [
  { id: "parts", label: "What to buy" },
  { id: "print", label: "Print the case" },
  { id: "first", label: "Install it first" },
  { id: "assemble", label: "Put it together" },
  { id: "charge", label: "Charging" },
];

const Part = ({ name }: { name: string }) => (
  <span className="part">
    <span className="thumb" aria-hidden="true">
      B11
    </span>
    <b>{name}</b>
  </span>
);

const PARTS: ReactNode[][] = [
  [
    <Part name="Waveshare ESP32-S3-Touch-LCD-1.28" />,
    "1",
    <>
      The <b>Touch</b> version. 240 × 240 round screen, ESP32-S3 with 2 MB PSRAM
    </>,
    <>
      <a className="link" href="#">
        Buy
      </a>{" "}
      <Tbc>link</Tbc>
    </>,
    `The plain "ESP32-S3-LCD-1.28" has no touch and won't work.`,
  ],
  [
    <Part name="LiPo battery" />,
    "1",
    <>
      3.7 V, <b>500 mAh</b>, with a protection circuit, size 103020 (30 × 20 × 10 mm), <b>MX1.25</b> 2-pin plug
    </>,
    <>
      <a className="link" href="#">
        Buy
      </a>{" "}
      <Tbc>link</Tbc>
    </>,
    <>
      Check the red wire goes to + before you plug it in. <Tbc>confirm cell</Tbc>
    </>,
  ],
  [
    <Part name="Printed case" />,
    "1 set",
    "Case, carrier, ring and lid. Files below.",
    <a className="link" href="#print">
      Print it
    </a>,
    "I use PETG.",
  ],
  [
    <Part name="Cord" />,
    "1",
    "Up to 4 mm thick",
    <>
      <a className="link" href="#">
        Buy
      </a>{" "}
      <Tbc>which cord</Tbc>
    </>,
    "",
  ],
  [
    <Part name="USB-C cable" />,
    "1",
    <>
      A <b>data</b> cable, not a charge-only one
    </>,
    "You probably have one",
    "",
  ],
];

// Written by glizzy tools/builds.py release (boards by id: 128, 169, 175). Don't edit by hand.
interface CaseFiles {
  version: string;
  zip: string;
  files: { file: string; what: string; size: number }[];
}
const CASES = cases as Record<string, CaseFiles | undefined>;
const PENDANT = CASES["128"]!;
const OTHERS = ([["169", "1.69"], ["175", "1.75C"]] as const).filter(([id]) => CASES[id]);

function CaseDownloads({ c }: { c: CaseFiles }) {
  return (
    <>
      <div className="files">
        {c.files.map(({ file, what }, i) => (
          <div key={file} className={`card file${i === 0 ? " main" : ""}`}>
            <span className="ic">{icons.cube}</span>
            <span>
              <code>{file}</code>
              <p>{what}</p>
            </span>
            <a className={`btn ${i === 0 ? "btn-pri" : "btn-sec"}`} href={`${CASE}/${file}`} download aria-label={`Download ${file}`}>
              Download
            </a>
          </div>
        ))}
      </div>
      <div className="dlrow">
        <a className="btn btn-pri" href={`${CASE}/${c.zip}`} download>
          {icons.download}
          Download all (.zip)
        </a>
        <span className="pill">case {c.version}</span>
      </div>
    </>
  );
}

const ASM: [string, ReactNode, string, string][] = [
  ["Board in, glass first", "From the back, screen facing out. The flat tab goes in the pocket by the USB-C slot.", "B3", "the board sliding into the case, USB-C lined up with the slot"],
  [
    "Plug in the battery",
    <>
      Into the <b>BAT</b> socket. Red wire to +.
    </>,
    "B4",
    "close-up of the plug going in, polarity mark visible",
  ],
  ["Carrier in", "Legs toward the board, key tab over the USB side. Battery wires through the slot in its floor.", "B5", "carrier going in, wires through the slot"],
  [
    "Battery into the lid",
    "Sit the battery in the lid's fence. Lower the lid in, pin first: it goes in the bigger hole, by the button.",
    "B6",
    "lid lowered in, pin lined up with its hole",
  ],
  ["Screw on the ring", "Turn until the flange meets the case. The notches take a screwdriver tip.", "B7", "thumb turning the ring"],
  ["Check the button", "Press the U-shaped flap on the back. The screen should change.", "B8", "back view, finger on the flap, the screen changing in a mirror"],
];

export default function GlizzyBuild() {
  useHashScroll();
  return (
    <>
      <SEO />
      <GlizzyShell>
        <header className="doc-hero">
          <div>
            <p className="eyebrow">build one · 1.28 pendant</p>
            <h1>Build a Glizzy</h1>
            <p className="lead">One board, one battery, four printed parts.</p>
            <div className="chips">
              <span className="tag">~2 h print</span>
              <span className="tag">~10 min assembly</span>
              <span className="tag">~5 min to install</span>
              <span className="tag">no soldering</span>
            </div>
          </div>
          <div className="hero-media">
            <Fpo id="B1" ratio="3:2" className="r32" note="photo · shoot E">
              Every part on black velvet, top-down, evenly spaced: board, battery, four printed parts, cord.
            </Fpo>
          </div>
        </header>

        <JumpSelect items={TOC} />
        <div className="doc">
          <Toc items={TOC} />
          <div>
            <section className="dsec" id="parts" aria-labelledby="h-parts">
              <h2 id="h-parts">What to buy</h2>
              <Callout style={{ marginTop: 14 }}>
                <b>Got a 1.69 or a 1.75C?</b> This page is for the 1.28. {OTHERS.length ? "There's no parts list for the other two yet." : "There's no parts list or case for the other two yet."} To install you need only the board
                and a USB-C data cable:{" "}
                <Link href="/glizzy/install" className="link">
                  open the installer
                </Link>
                .
              </Callout>
              <StackTable head={["Part", "Qty", "What to look for", "Buy", "Notes"]} rows={PARTS} />
              <p className="cap" style={{ marginTop: 10 }}>
                No screws needed. I'm not paid for these links.
              </p>
            </section>

            <section className="dsec" id="print" aria-labelledby="h-print">
              <h2 id="h-print">Print the case</h2>
              <p className="lead">One 3MF for Bambu Studio or OrcaSlicer, or four STLs for anything else.</p>
              <Fpo id="B2" ratio="16:9 (cropped here)" className="r219" style={{ marginTop: 18 }} note="stand-in: SolidCraft render of glizzy128-pendant-v6">
                The four printed parts exploded along one axis, labelled. A CAD render on black is fine.
              </Fpo>
              <CaseDownloads c={PENDANT} />

              <h3 style={{ marginTop: 30, fontSize: 20 }}>
                Settings <Tbc>confirm before publishing</Tbc>
              </h3>
              <div className="tw">
                <table>
                  <tbody>
                    <tr>
                      <td style={{ width: "34%" }}>Material</td>
                      <td>
                        <b>PETG</b> <Tbc>or PLA?</Tbc>
                      </td>
                    </tr>
                    <tr>
                      <td>Nozzle · layer</td>
                      <td>
                        <b>0.4 mm · 0.2 mm</b>
                      </td>
                    </tr>
                    <tr>
                      <td>Walls · infill</td>
                      <td>
                        <b>2 · 15 %, grid</b>
                      </td>
                    </tr>
                    <tr>
                      <td>Supports</td>
                      <td>
                        <b>Case only</b>, from the build plate, under the cord loop. Nothing else.
                      </td>
                    </tr>
                    <tr>
                      <td>Orientation</td>
                      <td>As exported. Case back face down, carrier floor down, ring lip down, lid flat with its posts up.</td>
                    </tr>
                    <tr>
                      <td>Print time</td>
                      <td>
                        <Tbc>time</Tbc>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <Callout>
                <b>Ring binds?</b> Reprint it; don't force it. The lid's skull inlay is a second colour: skip it on a single-colour printer.{" "}
                <Tbc>keep the inlay?</Tbc>
              </Callout>
              <Fpo id="printed-parts" ratio="21:9" className="r219" style={{ marginTop: 14 }}>
                The four parts fresh off the plate, in assembly order, back sides up.
              </Fpo>
              {OTHERS.map(([id, name]) => (
                <div key={id} id={`print-${id}`}>
                  <h3 style={{ marginTop: 30, fontSize: 20 }}>Case for the {name}</h3>
                  <CaseDownloads c={CASES[id]!} />
                </div>
              ))}
            </section>

            <section className="dsec" id="first" aria-labelledby="h-first">
              <div className="callout" style={{ padding: 22, display: "grid", gap: 14, gridTemplateColumns: "minmax(0,1fr)" }}>
                <h2 id="h-first" style={{ fontSize: 26 }}>
                  Install it first
                </h2>
                <p className="body">Before it goes in the case, while every button is in reach.</p>
                <div>
                  {/* new tab: the build steps stay open while you install */}
                  <a href="/glizzy/install" className="btn btn-pri" target="_blank" rel="noopener">
                    Open the installer {icons.external}
                  </a>
                </div>
              </div>
            </section>

            <section className="dsec" id="assemble" aria-labelledby="h-asm">
              <h2 id="h-asm">Put it together</h2>
              <p className="lead">You'll need a small flat screwdriver.</p>
              <ol className="asm">
                {ASM.map(([h, p, id, shot]) => (
                  <li key={h} className="card">
                    <Fpo id={id} ratio="4:3" className="r43">
                      {shot}
                    </Fpo>
                    <h3>{h}</h3>
                    <p>{p}</p>
                  </li>
                ))}
              </ol>
              <div className="card done-line">
                <Draw kind="mark" className="gz-mark" />
                <span>
                  <b>That's a Glizzy.</b>
                  <br />
                  <span className="body">
                    Tap Rolly or Wavy to start, or see{" "}
                    <Link href="/glizzy/help#controls" className="link">
                      how you play it
                    </Link>
                    .
                  </span>
                </span>
              </div>
            </section>

            <section className="dsec" id="charge" aria-labelledby="h-ch">
              <h2 id="h-ch">Charging</h2>
              <p className="body" style={{ marginTop: 10 }}>
                Any USB-C charger, into the slot on the bottom. It keeps running while it charges.
              </p>
              <p className="body" style={{ marginTop: 8 }}>
                With a battery connected, its level is beside the <b>Settings</b> title in the menu, and on the phone page. <Tbc>does the screen show charging?</Tbc>
              </p>
            </section>

            <FinePrint />
          </div>
        </div>
      </GlizzyShell>
    </>
  );
}
