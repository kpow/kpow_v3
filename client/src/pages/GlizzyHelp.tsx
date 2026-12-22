import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { SEO } from "@/components/global/SEO";
import { GlizzyShell, useHashScroll, useLiveBoards } from "@/components/glizzy/GlizzyShell";
import { MEDIA } from "@/components/glizzy/art";
import { Shot, Toc, type TocItem } from "@/components/glizzy/doc";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ContactForm } from "@/components/ContactForm";
import { ControlsReference } from "@/components/glizzy/Controls";
import { SIZES, STATUS } from "@/content/glizzy-overview";
import { PREVIOUS_INSTALL_URL } from "@/lib/glizzy";
import "@/components/glizzy/help.css";

// /glizzy/help: the controls reference (Controls.tsx), troubleshooting, then contact. Design: docs/comps/glizzy-section/
// comp-help.html (words: COPY.md §4). Every question has an id so the flasher's error
// screens can link straight to it (FLASHER_FLOW.md: /glizzy/help#<id> opens it).

const TOC: TocItem[] = [
  { id: "controls", label: "Controls" },
  { id: "flashing", label: "Installing" },
  { id: "after", label: "After installing" },
  { id: "using", label: "Using it" },
  { id: "phone-page", label: "Phone page" },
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

/** Turning it on differs per board (glizzy docs/design/SITE_FACTS.md, "On and off"). */
const TurnOn = () => (
  <>
    <p>
      <b>1.28:</b> hold BOOT about 1 s. A quick press won't wake it.
    </p>
    <p>
      <b>1.69:</b> hold PWR until the screen lights.
    </p>
    <p>
      <b>1.75C:</b> hold PWR for 2 s.
    </p>
  </>
);

/** Which boards the installer takes follows the manifest. */
function WrongBoard() {
  const live = useLiveBoards();
  return (
    <>
      <p>
        Picked the wrong one? Press <b>Switch to the…</b> in the installer, then connect again. Glizzy is made for these three:
      </p>
      {SIZES.boards.map((b) => (
        <p key={b.id}>
          <b>{b.board}</b>
          {live.size > 0 && !live.has(b.id) ? ` (${STATUS.soon})` : null}
        </p>
      ))}
      <p>Versions without touch, the 1.75 without the C and other ESP32 boards aren't supported.</p>
      <p>Nothing was changed on your board.</p>
    </>
  );
}

const GROUPS: { id: string; title: string; qs: Q[] }[] = [
  {
    id: "flashing",
    title: "Installing",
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
                "Windows with a 1.28: install the CH343 driver (below), then restart Chrome.",
                "Unplug, wait 3 s, plug back in, press Connect again.",
              ]}
            />
            <Shot src={`${MEDIA}/build/all-cable.jpg`} alt="A data cable, where the board shows up, beside a charge-only one, where nothing does" ratio="3 / 2" />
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
                  <a className="link" href="https://www.wch-ic.com/downloads/CH343SER_ZIP.html" target="_blank" rel="noopener noreferrer">
                    CH343 driver
                  </a>
                </>,
                "Run it, then unplug and replug the board.",
                "Close every Chrome or Edge window, then reopen the installer.",
              ]}
            />
            <p>Only the 1.28 needs it, and only on Windows. The 1.69 and the 1.75C use their chip's own USB.</p>
            <Shot src={`${MEDIA}/build/all-windows.jpg`} alt="Device Manager before the driver, with an unknown device, and after, with a serial port" ratio="16 / 10" />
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
        a: <p>Close any serial monitor, Arduino IDE, PlatformIO, Thonny or other installer tab, then press Connect.</p>,
      },
      {
        id: "no-answer",
        q: '"The board isn\'t answering"',
        a: (
          <>
            <p>Start it in install mode by hand:</p>
            <Steps
              items={[
                "Unplug the cable. If a battery is connected, unplug that too.",
                <>
                  Hold <b>BOOT</b>. On a bare 1.28 it's the button on the back; in its case, the U-shaped flap on the lid. On the 1.69 and the 1.75C,
                  PWR won't do it.
                </>,
                "Plug in, then let go. Press Connect.",
              ]}
            />
            <p>Easier on a bare board: install first, close it up after.</p>
            <Shot src={`${MEDIA}/build/128-button-plug.jpg`} alt="A finger holding the flap on the back of the pendant while the cable goes in" ratio="1 / 1" style={{ maxWidth: 260 }} />
          </>
        ),
      },
      {
        id: "wrong-board",
        q: "It says the board is wrong",
        a: (
          <>
            <WrongBoard />
            <Shot src={`${MEDIA}/build/all-three.jpg`} alt="The three boards side by side: 1.28, 1.69 and 1.75C" ratio="3 / 2" />
          </>
        ),
      },
      {
        id: "partway",
        q: "Install stopped partway",
        a: (
          <>
            <p>Nothing is broken. The chip's loader can't be overwritten, so you can always install again.</p>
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
    title: "After installing",
    qs: [
      {
        id: "dark-after-flash",
        q: "The screen stays dark",
        a: (
          <>
            <Steps
              items={[
                "Wait 5 s.",
                "On a 1.28, unplug the cable. The computer can hold it in reset.",
                <>
                  Still dark? It may be off.{" "}
                  <a className="link" href="#wont-turn-on">
                    Turn it on
                  </a>
                  .
                </>,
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
                  <img
                    src={`${MEDIA}/screen-launcher.png`}
                    alt="The launcher: the glizzy wordmark over two overlapping round windows, Rolly lit in front and Wavy dim behind"
                    loading="lazy"
                  />
                </div>
                <figcaption className="cap">launcher</figcaption>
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
      {
        id: "previous-version",
        q: "A new version gave you trouble?",
        a: (
          <>
            <p>
              You can go back:{" "}
              <Link href={PREVIOUS_INSTALL_URL} className="link">
                install the previous version
              </Link>
              . It erases saved looks and settings.
            </p>
            <p>
              Then tell me what went wrong with the{" "}
              <a className="link" href="#stuck">
                contact form
              </a>{" "}
              below.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "using",
    title: "Using it",
    qs: [
      {
        id: "launcher",
        q: "It shows two circles and nothing starts",
        a: (
          <p>
            That's the launcher: tap Rolly or Wavy.{" "}
            <a href="#modes" className="link">
              More on the launcher
            </a>
          </p>
        ),
      },
      {
        id: "wont-turn-on",
        q: "It won't turn on",
        a: (
          <>
            <TurnOn />
            <p>Nothing? Charge it with USB-C for 10 minutes, then try again.</p>
          </>
        ),
      },
      {
        id: "switched-off",
        q: "It switched itself off",
        a: (
          <>
            <p>
              Charge it, then{" "}
              <a className="link" href="#wont-turn-on">
                turn it on
              </a>
              . When the battery is empty it saves your looks and switches off.
            </p>
            <p>Holding BOOT for 2 s switches it off too. On the 1.69, so does PWR.</p>
          </>
        ),
      },
      {
        id: "touch",
        q: "Touch does nothing",
        a: (
          <>
            <p>Peel off the screen's protective film, if it's still on.</p>
            <p>
              Tap three times. If it says <b>Locked</b>, touch lock is on: press BOOT twice, or PWR once on the 1.75C.
            </p>
          </>
        ),
      },
      {
        id: "menu",
        q: "The menu won't open",
        a: <p>Tap three times, quickly, on the same spot. Slow taps, or taps that wander, don't count.</p>,
      },
      {
        id: "grey-row",
        q: "Part of the menu is grey",
        a: (
          <p>
            Read the line under it: it says what's in the way. <b>Not with Cathedral</b> means pick another look first.
          </p>
        ),
      },
      {
        id: "smudge",
        q: "My finger smears the picture; I want to slide it",
        a: (
          <p>
            Turn <b>Smudge</b> off: in Rolly, tap three times, then tap Smudge. A drag then slides the picture.
          </p>
        ),
      },
      { id: "smudge-none", q: "Smudge does nothing on some looks", a: <p>Cathedral and Acid Bloom don't take it.</p> },
      { id: "empty", q: "The screen goes almost empty for a second", a: <p>Normal between some looks. It fills back in.</p> },
      {
        id: "shake",
        q: "Shaking doesn't do anything",
        a: <p>Shake harder: it takes five quick back-and-forth swings. It does nothing while the menu is open or touch is locked.</p>,
      },
      {
        id: "button",
        q: "The button feels stuck, or does nothing",
        a: (
          <p>
            In the 1.28's case, the flap on the lid presses the button. Loosen the ring and screw it back on. Lid crooked? Reseat it with the pin in the
            bigger hole.
          </p>
        ),
      },
    ],
  },
  {
    id: "phone-page", // "phone" is the card in the controls (Controls.tsx)
    title: "Phone page",
    qs: [
      {
        id: "no-network",
        q: "I can't find the glizzy network",
        a: (
          <Steps
            items={[
              <>
                On Glizzy, open <b>Settings → Phone page</b> and wait for the code. Scan it to join.
              </>,
              "Joining by hand? If you named it, look for that name instead of glizzy-XXXX.",
              "Turn it on again after a restart. Going into or out of Rolly is a restart too.",
              "Two phones at most. Disconnect one.",
            ]}
          />
        ),
      },
      {
        id: "try-later",
        q: 'Phone page says "Try again later"',
        a: (
          <p>
            In Rolly, pick a look other than Cathedral or Acid Bloom, then turn it on again. Those two use memory the Wi-Fi needs. Still the same? Turn
            Glizzy off and on, and try again.
          </p>
        ),
      },
      {
        id: "rename",
        q: "I named it, but the network has the old name",
        a: (
          <p>
            Turn the phone page off and on: <b>Settings → Phone page → Turn off</b>, then tap <b>Phone page</b> again. The network takes the new name
            when it starts.
          </p>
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
          <>
            <p>
              Type the whole address, with <code>http://</code>: <b>http://192.168.4.1</b>. The code on the screen only joins the Wi-Fi.
            </p>
            <p>Turn off a VPN if you use one.</p>
          </>
        ),
      },
      {
        id: "photo",
        q: "My photo won't load",
        a: (
          <>
            <p>
              Use <b>Choose a photo</b>, with a picture your phone can open. A pasted link needs the internet, which Glizzy's network doesn't have.
            </p>
            <p>It holds 8 pictures. If it's full, remove one first.</p>
          </>
        ),
      },
      {
        id: "photo-gone",
        q: "My photos and captures are gone",
        a: <p>Send the photo again. Photos and captures last until Glizzy restarts, so save the captures you want to your phone.</p>,
      },
      {
        id: "slower",
        q: "Rolly got slower after I used the phone page",
        a: <p>On the 1.75C, some looks run slower once it has been on. Turn Glizzy off and on again.</p>,
      },
      {
        id: "snap",
        q: "I can't find Snap, or my snaps",
        a: (
          <p>
            In Rolly, turn on <b>Settings → Phone page</b>, then open it again: Snap is in that list. Snaps land under <b>Captures</b> on the phone page.
            Wavy has no Snap.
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
            Write to me with your computer, browser, board and what the installer said. A screenshot helps.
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
              <DialogTitle>Still stuck?</DialogTitle>
              <DialogDescription>Your computer, browser, board and what the installer said.</DialogDescription>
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
            <h1>How to Glizzy</h1>
            <p className="lead">How to play it, then how to fix it. Most problems are the cable.</p>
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
            <section className="dsec" id="controls" aria-labelledby="h-controls">
              <h2 id="h-controls">Controls</h2>
              <ControlsReference />
            </section>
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
