// The Glizzy controls reference: launcher, gestures, buttons, the menus and the
// phone remote. Lives on /glizzy/help#controls (it moved off the overview, which
// now keeps one line per mode). Words: content/glizzy-overview.ts (PLAY, PHONE).

import { useEffect, useState, type CSSProperties } from "react";
import { Draw, MEDIA } from "./art";
import { Rich } from "./Overview";
import { PHONE, PLAY } from "@/content/glizzy-overview";
import "./overview.css";

export function GestureCard({ kind, title, text, screen }: { kind: string; title: string; text: string; screen?: string }) {
  return (
    <li className="card">
      <Draw kind="gesture" gesture={kind} screen={screen} className="gs" />
      <b>{title}</b>
      <p>{text}</p>
    </li>
  );
}

type MenuKey = (typeof PLAY.menu.tabs)[number]["key"];

/** One menu on both shapes of glass, straight from the panels, at their true relative size. */
function MenuShots({ of, label }: { of: MenuKey; label: string }) {
  return (
    <div className="shots">
      <img className="round" src={`${MEDIA}/menu-${of}-round.jpg`} alt={`${label} on round glass`} width={466} height={466} loading="lazy" decoding="async" />
      <img className="slab" src={`${MEDIA}/menu-${of}-slab.jpg`} alt={`${label} on the 1.69`} width={480} height={560} loading="lazy" decoding="async" />
    </div>
  );
}

/** The menus: each one's screen beside what its entries do. All open, so it can be skimmed. */
function Menus() {
  const m = PLAY.menu;
  return (
    <section className="menus" id="menu" aria-labelledby="h-menu">
      <h3 id="h-menu">{m.title}</h3>
      {m.p.map((t) => (
        <p className="body" key={t}>
          <Rich text={t} />
        </p>
      ))}
      {m.tabs.map((t) => (
        <div className="menu-row" key={t.key}>
          <MenuShots of={t.key} label={`${t.label} menu`} />
          <div>
            <h4>{t.label}</h4>
            <dl>
              {t.list.map(([name, what]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>
                    <Rich text={what} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      ))}
      {m.notes.map((t) => (
        <p className="note" key={t}>
          <Rich text={t} />
        </p>
      ))}
    </section>
  );
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1800);
    return () => window.clearTimeout(t);
  }, [done]);
  return (
    <button
      className="cp"
      type="button"
      aria-label={done ? "Password copied" : "Copy the password"}
      onClick={() => {
        void navigator.clipboard?.writeText(text).catch(() => {});
        setDone(true);
      }}
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}

/** Settings → Web UI: network / password / address rows, and the shared password as a feature. */
export function PhoneRemoteCard() {
  return (
    <>
      <div className="card wifi" id="phone">
        <div>
          <h3 style={{ fontSize: 26, lineHeight: 1.1 }}>{PHONE.title}</h3>
          <p className="body" style={{ marginTop: 10 }}>
            <Rich text={PHONE.body} />
          </p>
          <ol className="steps">
            {PHONE.steps.map((s) => (
              <li key={s}>
                <span>
                  <Rich text={s} />
                </span>
              </li>
            ))}
          </ol>
          <p className="cap" style={{ marginTop: 14 }}>
            {PHONE.note}
          </p>
        </div>
        <div className="net">
          {PHONE.rows.map(([k, v]) => (
            <div className="row" key={k}>
              <span>{k}</span>
              <b>{v}</b>
              {v === PHONE.password ? <CopyButton text={v} /> : null}
            </div>
          ))}
          <div className="share">
            <h3>{PHONE.share.title}</h3>
            {PHONE.share.p.map((t) => (
              <p key={t}>
                <Rich text={t} />
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="phone-row">
        {PHONE.row.map((t) => (
          <div className="card" key={t}>
            <Rich text={t} />
          </div>
        ))}
      </div>
          </>
  );
}

/** What each button does, per board (row groups) and mode (columns). */
function ButtonsTable() {
  const b = PLAY.buttons;
  return (
    <div className="btns">
      <h3 style={{ fontSize: 24 }}>{b.title}</h3>
      <div className="tw">
        <table>
          <thead>
            <tr>
              {b.head.map((h, i) => (
                <th key={i} scope="col">
                  {h || <span className="sr">Button</span>}
                </th>
              ))}
            </tr>
          </thead>
          {b.boards.map((bd) => (
            <tbody key={bd.board}>
              <tr className="bd">
                <th colSpan={3} scope="rowgroup">
                  {bd.board}
                </th>
              </tr>
              {bd.rows.map(([k, r, w]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{r}</td>
                  <td>{w}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      {b.notes.map((t) => (
        <p className="note" key={t}>
          <Rich text={t} />
        </p>
      ))}
    </div>
  );
}

/** The whole controls reference: launcher, gestures, buttons, menus, phone remote. */
export function ControlsReference() {
  return (
    <div className="controls-ref">

      <div className="spread modes" id="modes">
        <div className="media">
          <div className="launcher disc">
            <img src={PLAY.modes.img.src} alt={PLAY.modes.img.alt} loading="lazy" decoding="async" />
          </div>
        </div>
        <div>
          <h3 style={{ fontSize: 24 }}>{PLAY.modes.title}</h3>
          {PLAY.modes.p.map((t) => (
            <p className="body" key={t} style={{ marginTop: 10 }}>
              <Rich text={t} />
            </p>
          ))}
        </div>
      </div>

      {/* Rolly's row, then Wavy and Both side by side on wide screens */}
      {[PLAY.groups.slice(0, 1), PLAY.groups.slice(1)].map((row, ri) => (
        <div className="gest-row" key={ri} style={{ "--cols": row.map(([g]) => PLAY.gestures[g].length + "fr").join(" ") } as CSSProperties}>
          {row.map(([g, label]) => (
            <div className="gest-group" key={g} style={{ "--n": PLAY.gestures[g].length } as CSSProperties}>
              <p className="eyebrow">{label}</p>
              <ul className="gest">
                {PLAY.gestures[g].map(([k, t, p]) => (
                  <GestureCard key={k} kind={k} title={t} text={p} screen={g === "wavy" ? MEDIA + "/screen-wavy.jpg" : undefined} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}

      <ButtonsTable />

      <Menus />

      <PhoneRemoteCard />
    </div>
  );
}

