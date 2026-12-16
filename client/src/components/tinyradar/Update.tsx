// The update pages' shared parts: the file card for one radar, read from the
// live manifest. A radar's page only ever reads its own key (manifest.ts
// buildFor), so the round file never shows on the touch page and the other way
// round.

import { Download, ShieldCheck } from "lucide-react";
import { FILE_STEPS, UPDATE_SAFE, type Build, type DeviceId, type Fix, type Manifest } from "@/content/tinyradar";
import { formatSize } from "@/lib/vizbot";
import { Bl, Fixes, Ol, Rich } from "./Doc";
import { fileHref } from "./manifest";

export function FileCard({ m, b, forThis, notes = true }: { m: Manifest; b: Build; id: DeviceId; forThis: string; notes?: boolean }) {
  return (
    <div className="file">
      <p className="eyebrow">latest</p>
      <p className="file-v tnum">v{m.version}</p>
      {notes && m.notes ? <p className="notes">{m.notes}</p> : null}
      <a className="btn btn-acc" href={fileHref(b)} download>
        <Download aria-hidden="true" /> Download v{m.version}
      </a>
      <p className="file-meta">
        {b.url.split("/").pop()}, <span className="tnum">{formatSize(b.size)}</span>
        <br />
        md5 {b.md5}
      </p>
      <p className="body">
        <Rich text={forThis} />
      </p>
    </div>
  );
}

export function FileLoading({ error }: { error: boolean }) {
  return error ? (
    <div className="callout" role="note">
      <p>Couldn't load the update info. Try again in a minute.</p>
    </div>
  ) : (
    <div className="file" aria-busy="true">
      <p className="eyebrow">latest</p>
      <div className="h-[30px] w-[140px] animate-pulse rounded-md bg-gray-200" />
      <div className="mt-4 h-[48px] w-[200px] animate-pulse rounded-xl bg-gray-200" />
    </div>
  );
}

/** "Install from a file", under the file. */
export function FromFile({ note, rd }: { note: string; rd?: boolean }) {
  return (
    <>
      <Ol items={FILE_STEPS} rd={rd} />
      <div className="callout" role="note">
        <ShieldCheck aria-hidden="true" />
        <p>
          <Rich text={note} />
        </p>
      </div>
    </>
  );
}

export function Safe({ keeps, failed, fixes, rd }: { keeps?: string; failed?: string; fixes: Fix[]; rd?: boolean }) {
  return (
    <>
      <Bl items={UPDATE_SAFE} rd={rd} />
      {failed ? (
        <p className="body">
          <Rich text={failed} rd={rd} />
        </p>
      ) : null}
      {keeps ? <p className="body">{keeps}</p> : null}
      <Fixes items={fixes} rd={rd} />
    </>
  );
}
