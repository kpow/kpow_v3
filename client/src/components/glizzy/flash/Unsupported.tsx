// F-02: no Web Serial. Never a dead Connect button.
import { useState } from "react";
import { Link } from "wouter";
import { Draw, MEDIA } from "@/components/glizzy/art";
import type { Unsupported as Why } from "@/lib/glizzy-flasher-core";
import { T } from "@/content/glizzy-flash";
import { I, StatusDisc } from "./parts";

function CopyLink({ primary }: { primary?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className={`btn ${primary ? "btn-pri" : "btn-sec"}`}
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(location.href.split("?")[0]).then(() => setDone(true));
      }}
    >
      {primary && I.copy}
      <span aria-live="polite">{done ? T.linkCopied : T.copyLink}</span>
    </button>
  );
}

const lace = <Draw kind="lace" plate="web" className="lace" />;

export function Unsupported({ why }: { why: Why }) {
  if (why === "phone")
    return (
      <div className="frame unsup-phone">
        <StatusDisc lace={lace} face={<img src={`${MEDIA}/disc-ember.jpg`} alt="Glizzy's screen showing an orange mandala" />} />
        <h2>{T.phoneTitle}</h2>
        {T.phoneBody.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <div className="acts">
          <CopyLink primary />
        </div>
        <div className="more">
          <Link className="go" href="/glizzy">{T.whatItIs}</Link>
          <Link className="go" href="/glizzy/build">{T.buildOne}</Link>
        </div>
      </div>
    );
  const blocked = why === "blocked";
  return (
    <div className="frame">
      <div>
        <StatusDisc lace={lace} face={<img src={`${MEDIA}/disc-teal.jpg`} alt="" style={{ opacity: 0.55 }} />} />
      </div>
      <div className="cur-body">
        <h2>{blocked ? T.blockedTitle : T.browserTitle}</h2>
        <p>{blocked ? T.blockedBody : T.browserBody}</p>
        <div className="acts">
          {!blocked && (
            <a className="btn btn-pri" href="https://www.google.com/chrome/" rel="noopener">
              {T.getChrome}
            </a>
          )}
          <CopyLink primary={blocked} />
        </div>
      </div>
    </div>
  );
}
