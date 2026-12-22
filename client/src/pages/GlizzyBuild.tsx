import { Link, useSearch } from "wouter";
import { SEO } from "@/components/global/SEO";
import { GlizzyShell, useHashScroll } from "@/components/glizzy/GlizzyShell";
import { Draw, MEDIA } from "@/components/glizzy/art";
import { Callout, FinePrint, JumpSelect, Md, Shot, StackTable, Toc, icons, type TocItem } from "@/components/glizzy/doc";
import cases from "@/content/glizzy-cases.json";
import { BUILDS, type BuildBoard } from "@/content/glizzy-build";
import "@/components/glizzy/build.css";

// /glizzy/build?board=<id>: parts, print files, assembly, one board at a time.
// Words and pictures: content/glizzy-build.ts. Files: content/glizzy-cases.json.

const CASE = `${MEDIA}/case`;

// Written by glizzy tools/builds.py release (boards by id: 128, 169, 175). Don't edit by hand.
interface CaseFiles {
  version: string;
  zip: string;
  files: { file: string; what: string; size: number }[];
}
const CASES = cases as Record<string, CaseFiles | undefined>;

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

function BoardTabs({ on }: { on: string }) {
  return (
    <nav className="btabs" aria-label="Board">
      {BUILDS.map((b) => (
        <Link key={b.id} href={`/glizzy/build?board=${b.id}`} replace aria-current={b.id === on ? "page" : undefined}>
          {b.tab}
        </Link>
      ))}
    </nav>
  );
}

const tocFor = (b: BuildBoard): TocItem[] => [
  { id: "parts", label: "What to buy" },
  { id: "print", label: "Print the case" },
  { id: "first", label: "Install it first" },
  ...(b.build ? [{ id: "assemble", label: "Put it together" }] : []),
  { id: "charge", label: "Turn on, charge" },
  ...(b.build ? [{ id: "fit", label: "If it doesn't fit" }] : []),
];

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <div className="tw">
      <table className="kv">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>
                <Md text={v} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Print({ b }: { b: BuildBoard }) {
  const p = b.build;
  const files = CASES[b.key];
  if (!p)
    return (
      <section className="dsec" id="print" aria-labelledby="h-print">
        <h2 id="h-print">Print the case</h2>
        <p className="lead">Not yet. The case is still being tested. Its files and the steps go here once it fits.</p>
      </section>
    );
  return (
    <section className="dsec" id="print" aria-labelledby="h-print">
      <h2 id="h-print">Print the case</h2>
      <p className="lead">{files ? p.print : p.noFiles}</p>
      <Shot src={p.exploded.img} alt={p.exploded.alt} ratio="16 / 9" style={{ marginTop: 18 }} />
      {files ? <CaseDownloads c={files} /> : null}
      <h3 style={{ marginTop: 30, fontSize: 20 }}>Settings</h3>
      <Rows rows={p.settings} />
      {p.tips.map(([h, t]) => (
        <Callout key={h}>
          <b>{h}</b> <Md text={t} />
        </Callout>
      ))}
      <Shot src={p.printed.img} alt={p.printed.alt} ratio="21 / 9" style={{ marginTop: 18 }} />
      <p className="cap" style={{ marginTop: 10 }}>
        The skull is from{" "}
        <a className="link" href="https://tabler.io/icons" target="_blank" rel="noopener noreferrer">
          Tabler Icons
        </a>{" "}
        by Paweł Kuna, MIT license.
      </p>
    </section>
  );
}

export default function GlizzyBuild() {
  const want = new URLSearchParams(useSearch()).get("board");
  const b = BUILDS.find((x) => x.id === want) ?? BUILDS[0];
  const toc = tocFor(b);
  useHashScroll();
  return (
    <>
      <SEO />
      <GlizzyShell>
        <header className="doc-hero">
          <div>
            <p className="eyebrow">{b.eyebrow}</p>
            <h1>Build a Glizzy</h1>
            <p className="lead">{b.lead}</p>
            <div className="chips">
              {b.tags.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>
            <BoardTabs on={b.id} />
          </div>
          <div className={`hero-media${b.hero.ratio === "1 / 1" ? " sq" : ""}`}>
            <Shot key={b.id} src={b.hero.img} alt={b.hero.alt} ratio={b.hero.ratio} eager />
          </div>
        </header>

        <JumpSelect key={`jump-${b.id}`} items={toc} />
        {/* keyed: the contents list watches this board's own sections */}
        <div className="doc" key={b.id}>
          <Toc items={toc} />
          <div>
            <section className="dsec" id="parts" aria-labelledby="h-parts">
              <h2 id="h-parts">What to buy</h2>
              <StackTable
                head={["Part", "Qty", "What to look for", "Notes"]}
                rows={b.parts.map((p) => [
                  <span className="part">
                    <img className="thumb" src={p.img} alt="" width={52} height={52} loading="lazy" decoding="async" />
                    <b>{p.name}</b>
                  </span>,
                  p.qty,
                  <Md text={p.look} />,
                  p.note ?? "",
                ])}
              />
              <p className="cap" style={{ marginTop: 10 }}>
                {b.build ? "Any cord up to 4 mm thick. " : ""}I'm not paid for these links.
              </p>
              <Callout>
                <Md text={b.polarity} />
              </Callout>
            </section>

            <Print b={b} />

            <section className="dsec" id="first" aria-labelledby="h-first">
              <div className="callout" style={{ padding: 22, display: "grid", gap: 14, gridTemplateColumns: "minmax(0,1fr)" }}>
                <h2 id="h-first" style={{ fontSize: 26 }}>
                  Install it first
                </h2>
                <p className="body">
                  {b.install}
                  {b.key === "128" ? (
                    <>
                      {" "}
                      Windows may need{" "}
                      <Link className="link" href="/glizzy/help#windows-driver">
                        a driver
                      </Link>
                      .
                    </>
                  ) : null}
                </p>
                <div>
                  {/* new tab: the build steps stay open while you install */}
                  <a href={`/glizzy/install?board=${b.id}`} className="btn btn-pri" target="_blank" rel="noopener">
                    Open the installer {icons.external}
                  </a>
                </div>
                <p className="body">When the screen shows two round windows, it worked. Unplug it.</p>
              </div>
            </section>

            {b.build ? (
              <section className="dsec" id="assemble" aria-labelledby="h-asm">
                <h2 id="h-asm">Put it together</h2>
                <p className="lead">{b.build.tools}</p>
                <ol className="asm">
                  {b.build.steps.map((s) => (
                    <li key={s.title} className="card">
                      <Shot src={s.img} alt={s.alt} ratio="4 / 3" />
                      <h3>{s.title}</h3>
                      <p>
                        <Md text={s.text} />
                      </p>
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
            ) : null}

            <section className="dsec" id="charge" aria-labelledby="h-ch">
              <h2 id="h-ch">Turn on, charge</h2>
              <Rows rows={b.power} />
            </section>

            {b.build ? (
              <section className="dsec" id="fit" aria-labelledby="h-fit">
                <h2 id="h-fit">If it doesn't fit</h2>
                <Rows rows={b.build.fixes} />
              </section>
            ) : null}

            <FinePrint />
          </div>
        </div>
      </GlizzyShell>
    </>
  );
}
