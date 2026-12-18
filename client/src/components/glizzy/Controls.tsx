// The Glizzy controls reference: launcher, gestures, buttons, Rolly's menu and the
// phone remote. Lives on /glizzy/help#controls (it moved off the overview, which
// now keeps one line per mode). Words: content/glizzy-overview.ts (PLAY, PHONE).

import { useEffect, useState, type CSSProperties } from "react";
import { Draw } from "./art";
import { Rich } from "./Overview";
import { PHONE, PLAY } from "@/content/glizzy-overview";
import "./overview.css";

export function GestureCard({ kind, title, text }: { kind: string; title: string; text: string }) {
  return (
    <li className="card">
      <Draw kind="gesture" gesture={kind} className="gs" />
      <b>{title}</b>
      <p>{text}</p>
    </li>
  );
}

/** The screen with the five control pills in a smile along its bottom edge. */
export function ControlsDisc() {
  const c = PLAY.controls;
  return (
    <div className="pills-disc">
      <div className="disc">
        <img src={c.disc.src} alt={c.disc.alt} loading="lazy" decoding="async" />
      </div>
      {c.pills.map((p, i) => {
        const a = ((205 - i * 32.5) * Math.PI) / 180;
        return (
          <span key={p} className="pl" aria-hidden="true" style={{ left: (50 + 33 * Math.cos(a)).toFixed(1) + "%", top: (50 - 33 * Math.sin(a)).toFixed(1) + "%" }}>
            {p}
          </span>
        );
      })}
    </div>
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

/** The whole controls reference: launcher, gestures, buttons, Rolly's menu, phone remote. */
export function ControlsReference() {
  return (
    <div className="controls-ref">

      <div className="spread modes" id="modes">
        <div className="media">
          <div className="launcher disc">
            <img src={PLAY.modes.img.src} alt={PLAY.modes.img.alt} loading="lazy" decoding="async" />
          </div>
          <p className="cap mock-cap">{PLAY.modes.img.cap}</p>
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
                  <GestureCard key={k} kind={k} title={t} text={p} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}

      <ButtonsTable />

      <div className="spread" style={{ marginTop: 56 }}>
        <div className="media">
          <ControlsDisc />
        </div>
        <div>
          <h3 style={{ fontSize: 24 }}>{PLAY.controls.title}</h3>
          <dl className="ctrl-list" style={{ margin: "18px 0 0" }}>
            {PLAY.controls.list.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd style={{ margin: 0 }}>{d}</dd>
              </div>
            ))}
          </dl>
          <p className="body" style={{ marginTop: 18 }}>
            <Rich text={PLAY.controls.wavy} />
          </p>
        </div>
      </div>

      <PhoneRemoteCard />
    </div>
  );
}

