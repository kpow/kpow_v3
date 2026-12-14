import { useEffect, useState, type ReactNode } from "react";
import { SEO } from "@/components/global/SEO";
import { GlizzyShell, useHashScroll } from "@/components/glizzy/GlizzyShell";
import { MEDIA } from "@/components/glizzy/art";
import { Fpo, Tbc, Toc, type TocItem } from "@/components/glizzy/doc";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ContactForm } from "@/components/ContactForm";
import "@/components/glizzy/help.css";

// /glizzy/help: troubleshooting first, then contact. Design: docs/comps/glizzy-section/
// comp-help.html (words: COPY.md §4). Every question has an id so the flasher's error
// screens can link straight to it (FLASHER_FLOW.md: /glizzy/help#<id> opens it).

const TOC: TocItem[] = [
  { id: "flashing", label: "Flashing" },
  { id: "after", label: "After flashing" },
  { id: "using", label: "Using it" },
  { id: "phone", label: "Phone page" },
  { id: "stuck", label: "Still stuck" },
];

const Steps = ({ items }: { items: ReactNode[] }) => (
  <ol className="steps">
    {items.map((s, i) => (
      <li key={i}>
        <span>{s}</span>
      </li>
    ))}
  </ol>
);

type Q = { id: string; q: string; a: ReactNode };

const GROUPS: { id: string; title: string; qs: Q[] }[] = [
  {
    id: "flashing",
    title: "Flashing",
    qs: [
      {
        id: "empty-list",
        q: "The list of devices is empty",
        a: (
          <>
            <Steps
              items={[
                "Try another USB-C cable. Charge-only cables are the usual cause.",
                "Plug straight into the computer, not a hub or a monitor.",
                "Windows: install the CH343 driver (below), then restart Chrome.",
                "Unplug, wait 3 s, plug back in, press Connect again.",
              ]}
            />
            <Fpo id="H1" ratio="3:2" className="r32">
              A data cable beside a charge-only cable, and how to tell them apart.
            </Fpo>
          </>
        ),
      },
      {
        id: "windows-driver",
        q: 'Windows: no COM port, or "Unknown device"',
        a: (
          <>
            <Steps
              items={[
                <>
                  Get the CH343 driver from WCH, the chip's maker:{" "}
                  <a className="link" href="#">
                    CH343 driver
                  </a>{" "}
                  <Tbc>official link</Tbc>
                </>,
                "Run it, then unplug and replug the board.",
                "Close every Chrome or Edge window, then reopen the flasher.",
              ]}
            />
            <p>Macs and Linux don't need it.</p>
            <Fpo id="H3a-b" ratio="16:10" className="r1610">
              Device Manager before (unknown device) and after (the serial port listed).
            </Fpo>
          </>
        ),
      },
      {
        id: "linux",
        q: 'Linux: "Permission denied" or the board won\'t open',
        a: (
          <Steps
            items={[
              <>
                Add yourself to the <code>dialout</code> group: <code>sudo usermod -aG dialout $USER</code>
              </>,
              "Log out and back in.",
            ]}
          />
        ),
      },
      {
        id: "busy",
        q: '"Something else is using the board"',
        a: <p>Close any serial monitor, Arduino IDE, PlatformIO, Thonny or other flasher tab, then press Connect.</p>,
      },
      {
        id: "no-answer",
        q: '"The board isn\'t answering"',
        a: (
          <>
            <p>Start it in flashing mode by hand:</p>
            <Steps
              items={[
                "Unplug the cable.",
                <>
                  Hold <b>BOOT</b>: the button on the back of a bare board, or the U-shaped flap on the lid.
                </>,
                "Plug in, then let go. Press Connect.",
              ]}
            />
            <p>Easier on a bare board: flash first, close it up after.</p>
            <Fpo id="H2" ratio="1:1 · 4 s" className="r11" style={{ maxWidth: 260 }}>
              The back of the pendant: holding the button while plugging in.
            </Fpo>
          </>
        ),
      },
      {
        id: "wrong-board",
        q: "It says the board is wrong",
        a: (
          <>
            <p>
              Glizzy needs the <b>Waveshare ESP32-S3-Touch-LCD-1.28</b>. The non-touch 1.28, other round boards and other ESP32s won't
              work.
            </p>
            <p>Got a 1.75C? Its Glizzy is coming. Nothing was changed on your board.</p>
            <Fpo id="H4" ratio="3:2" className="r32">
              Pendant and medallion side by side, same light. Drawings until then.
            </Fpo>
          </>
        ),
      },
      {
        id: "partway",
        q: "Flashing stopped partway",
        a: (
          <>
            <p>Nothing is broken. The chip's loader can't be overwritten, so you can always flash again.</p>
            <p>
              Plug straight into the computer, swap the cable if you can, and run <b>Install</b>.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "after",
    title: "After flashing",
    qs: [
      {
        id: "dark-after-flash",
        q: "The screen stays dark",
        a: (
          <>
            <Steps
              items={[
                "Wait 5 s.",
                "Unplug the cable. The computer can hold it in reset.",
                "Still dark? Hold the button about 1 s. It may be off.",
                "Still dark? Charge it for 10 minutes and try again.",
                <>
                  Still dark? Run <b>Install</b> once more.
                </>,
              ]}
            />
            <div className="h5">
              <figure>
                <div className="disc" />
                <figcaption className="cap">off</figcaption>
              </figure>
              <figure>
                <div className="disc" style={{ background: "radial-gradient(closest-side,#1a1c20,#000)" }} />
                <figcaption className="cap">starting</figcaption>
              </figure>
              <figure>
                <div className="disc">
                  <img src={`${MEDIA}/disc-ember.jpg`} alt="" loading="lazy" />
                </div>
                <figcaption className="cap">a look</figcaption>
              </figure>
            </div>
          </>
        ),
      },
      {
        id: "update-wont-start",
        q: "I chose Update and it won't start",
        a: (
          <p>
            Update only works on a board that already has Glizzy. Run <b>Install</b> instead.
          </p>
        ),
      },
      {
        id: "update-erased",
        q: "Update erased my looks",
        a: (
          <p>
            Update keeps them; Install erases them. A release marked <b>Install only</b> has to start fresh.
          </p>
        ),
      },
    ],
  },
  {
    id: "using",
    title: "Using it",
    qs: [
      {
        id: "wont-turn-on",
        q: "It won't turn on",
        a: (
          <>
            <p>Hold the button about 1 s. A quick press won't wake it.</p>
            <p>Nothing? Charge it with USB-C for 10 minutes.</p>
          </>
        ),
      },
      {
        id: "switched-off",
        q: "It switched itself off",
        a: <p>The battery ran out; your looks were saved. Charge it, then hold the button 1 s.</p>,
      },
      { id: "dark-on", q: "It went dark but it's still on", a: <p>It was face down. Pick it up or tap it.</p> },
      {
        id: "touch",
        q: "Touch does nothing",
        a: (
          <>
            <p>Peel off the screen's protective film, if it's still on.</p>
            <p>
              The controls need <b>three quick taps</b>. One tap does nothing, on purpose.
            </p>
          </>
        ),
      },
      {
        id: "smudge",
        q: "My finger smears the picture; I want to slide it",
        a: (
          <p>
            Turn <b>Smudge</b> off: tap three times, then the Smudge pill. Off, a drag slides the picture.
          </p>
        ),
      },
      { id: "empty", q: "The screen goes almost empty for a second", a: <p>Normal between some looks. It fills back in.</p> },
      { id: "shake", q: "Shaking doesn't do anything", a: <p>It needs a hard shake: five quick back-and-forth swings.</p> },
      {
        id: "button",
        q: "The button feels stuck, or does nothing",
        a: (
          <p>
            The flap on the lid presses the button. Loosen the ring and screw it back on. Lid crooked? Reseat it with the pin in the
            bigger hole.
          </p>
        ),
      },
    ],
  },
  {
    id: "phone",
    title: "Phone page",
    qs: [
      {
        id: "no-network",
        q: "I can't find the glizzy network",
        a: (
          <>
            <Steps
              items={[
                <>
                  Turn it on: tap three times, then <b>Settings → Web UI</b>. Wait for the network name.
                </>,
                "It switches off on every restart. Turn it on again.",
                "Two phones max. Disconnect one.",
              ]}
            />
            <p>
              The password is <b>glizzy-glow</b>, on every Glizzy.
            </p>
          </>
        ),
      },
      {
        id: "no-internet",
        q: 'My phone says "no internet" and wants to leave',
        a: (
          <p>
            Expected: Glizzy's network has no internet. Choose <b>stay connected</b> or <b>use without internet</b>, then open{" "}
            <b>http://192.168.4.1</b>.
          </p>
        ),
      },
      {
        id: "wont-open",
        q: "The page won't open",
        a: (
          <p>
            Type the whole address, with <code>http://</code>: <b>http://192.168.4.1</b>. Turn off a VPN if you use one.
          </p>
        ),
      },
      {
        id: "photo",
        q: "My photo won't load",
        a: (
          <>
            <p>Use a JPEG. PNG and some "progressive" JPEGs won't load. A screenshot saved as JPEG works.</p>
            <p>
              <b>Add by link</b> needs the internet, which Glizzy's network doesn't have. Upload from your phone instead.
            </p>
          </>
        ),
      },
      {
        id: "snap",
        q: "Snap doesn't do anything",
        a: (
          <p>
            Snap needs the phone page. Turn on <b>Web UI</b> first; snaps show up there.
          </p>
        ),
      },
    ],
  },
];

const ALL_IDS = new Set(GROUPS.flatMap((g) => g.qs.map((q) => q.id)));

/** The question the URL hash names, if any (the flasher links to /glizzy/help#<id>). */
function useHashQuestion() {
  const read = () => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    return ALL_IDS.has(h) ? h : null;
  };
  const [id, setId] = useState<string | null>(read);
  useEffect(() => {
    const on = () => setId(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return id;
}

function StillStuck() {
  return (
    <section className="dsec" id="stuck" aria-labelledby="h-stuck">
      <div className="card stuck">
        <div>
          <h2 id="h-stuck" style={{ fontSize: 28 }}>
            Still stuck?
          </h2>
          <p className="body" style={{ marginTop: 8 }}>
            Write to me with your computer, browser, board and what the flasher said. A screenshot helps.
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <button type="button" className="btn btn-pri">
              Get in touch
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Glizzy help</DialogTitle>
              <DialogDescription>Your computer, browser, board and what the flasher said.</DialogDescription>
            </DialogHeader>
            <ContactForm />
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}

export default function GlizzyHelp() {
  useHashScroll();
  const target = useHashQuestion();
  return (
    <>
      <SEO />
      <GlizzyShell>
        <header className="doc-hero" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
          <div>
            <p className="eyebrow">help</p>
            <h1>Fix it</h1>
            <p className="lead">Most problems are the cable.</p>
            <nav className="jchips" aria-label="Jump to">
              {TOC.map((t) => (
                <a key={t.id} href={`#${t.id}`}>
                  {t.label}
                </a>
              ))}
            </nav>
          </div>
        </header>

        <div className="doc">
          <Toc items={TOC} />
          <div>
            {GROUPS.map((g, gi) => (
              <section key={g.id} className="dsec" id={g.id} aria-labelledby={`h-${g.id}`}>
                <h2 id={`h-${g.id}`}>{g.title}</h2>
                <div className="qa">
                  {g.qs.map((q, i) => (
                    // uncontrolled: opens for the hash target (or the first question), then the reader decides
                    <details key={`${q.id}-${target ?? ""}`} id={q.id} open={q.id === target || (!target && gi === 0 && i === 0)}>
                      <summary>{q.q}</summary>
                      <div className="a">{q.a}</div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
            <StillStuck />
          </div>
        </div>
      </GlizzyShell>
    </>
  );
}
