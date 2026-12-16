// What both set-up pages share: step 3, telling the radar where it is (the
// same web page on both radars), and the small framed screens the steps and
// keys use.

import type { ReactNode } from "react";
import { LOCAL_NOTE, LOCATION_STEPS, LOCATION_TOUCH_EXTRA, MAP_CREDIT, PASTE_NOTE, type DeviceId } from "@/content/tinyradar";
import { Callout, DSec, Ol, Rich } from "./Doc";
import { PhoneArt, RoundScope, TouchScreen, type ScopeOpts, type WinOpts } from "./RadarArt";

/** A touch screen in its hairline frame. */
export function WinFrame(o: WinOpts & { label?: string }) {
  return (
    <div className="scr-frame">
      <TouchScreen label="" {...o} />
    </div>
  );
}

/** A round screen in its round frame. */
export function ScopeFrame(o: ScopeOpts & { label?: string }) {
  return (
    <div className="scr-frame round">
      <RoundScope label="" {...o} />
    </div>
  );
}

/** A phone with a small label under it. */
export function Phone({ state, lbl, width }: { state: "camera" | "pick" | "saved" | "local" | "settings"; lbl?: string; width?: number }) {
  return (
    <div className="ph" style={width ? { width } : undefined}>
      <PhoneArt state={state} />
      {lbl ? <span className="lbl">{lbl}</span> : null}
    </div>
  );
}

export function LocationSection({ id, num, lead }: { id: DeviceId; num: number; lead: string }) {
  const rd = id === "round";
  const steps: ReactNode = <Ol items={LOCATION_STEPS} rd={rd} />;
  return (
    <DSec id="location" num={num} title="Tell it where it is" lead={lead} rd={rd}>
      <div className="two">
        <div>
          {steps}
          {id === "touch" ? (
            <p className="body">
              <Rich text={LOCATION_TOUCH_EXTRA} />
            </p>
          ) : null}
        </div>
        <div className="step-v" aria-hidden="true">
          <Phone state="local" lbl="tinyradar.local" width={130} />
        </div>
      </div>
      <Callout>
        <Rich text={LOCAL_NOTE} rd={rd} />
      </Callout>
      <h3 className="sub">Paste coordinates instead</h3>
      <p className="body">
        <Rich text={PASTE_NOTE} rd={rd} />
      </p>
      <p className="cap">{MAP_CREDIT}</p>
    </DSec>
  );
}
