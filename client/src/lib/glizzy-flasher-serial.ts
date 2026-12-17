// Glizzy flasher: raw Web Serial (the version probe, the reset, the boot listen) and
// a Transport that releases DTR/RTS on every open. The 1.28's CH343 auto-reset circuit
// holds the chip in reset while DTR/RTS are asserted (FLASHER_FLOW §5.4).
import { Transport } from "esptool-js";
import { parseVersionLine } from "./glizzy-flasher-core";

/* Minimal Web Serial types (the project doesn't load w3c-web-serial). */
export interface GzSerialPortInfo {
  usbVendorId?: number;
  usbProductId?: number;
}
export interface GzSerialPort extends EventTarget {
  readonly readable: ReadableStream<Uint8Array> | null;
  readonly writable: WritableStream<Uint8Array> | null;
  open(o: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  setSignals(s: { dataTerminalReady?: boolean; requestToSend?: boolean; break?: boolean }): Promise<void>;
  getInfo(): GzSerialPortInfo;
}
export interface GzSerial extends EventTarget {
  requestPort(o?: { filters?: GzSerialPortInfo[] }): Promise<GzSerialPort>;
  getPorts(): Promise<GzSerialPort[]>;
}

export function getSerial(): GzSerial | null {
  const n = typeof navigator !== "undefined" ? (navigator as Navigator & { serial?: GzSerial }) : null;
  return n?.serial ?? null;
}

export const RELEASED = { dataTerminalReady: false, requestToSend: false } as const;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** esptool-js Transport whose every open (connect, baud-change reopen) releases both signals at once. */
export class GlizzyTransport extends Transport {
  async connect(baud?: number, serialOptions?: Parameters<Transport["connect"]>[1]): Promise<void> {
    await super.connect(baud, serialOptions);
    this._DTR_state = false;
    await this.device.setSignals(RELEASED);
  }
}

/** Best-effort: release both signals and close. Never throws. */
export async function closeQuietly(port: GzSerialPort | null | undefined): Promise<void> {
  if (!port) return;
  try {
    if (port.readable || port.writable) await port.setSignals(RELEASED);
  } catch {
    /* port may be gone */
  }
  try {
    await port.close();
  } catch {
    /* not open */
  }
}

/**
 * A raw text session at 115200: open, release DTR/RTS as the very next call,
 * collect text, close. Used by the probe and by VERIFY_BOOT.
 */
export class RawSession {
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private text = "";
  private closed = false;
  private loop: Promise<void> | null = null;
  constructor(private port: GzSerialPort, private log: (s: string) => void) {}

  async open(): Promise<void> {
    await this.port.open({ baudRate: 115200 });
    await this.port.setSignals(RELEASED);
    if (this.closed) {
      // closed (Cancel, unmount) while open() was in flight: don't leave the port open
      await closeQuietly(this.port);
      throw Object.assign(new Error("session closed"), { name: "AbortError" });
    }
    this.loop = this.readLoop();
  }

  private async readLoop() {
    const dec = new TextDecoder();
    while (!this.closed && this.port.readable) {
      this.reader = this.port.readable.getReader();
      try {
        for (;;) {
          const { value, done } = await this.reader.read();
          if (done) break;
          if (value) this.text += dec.decode(value, { stream: true });
        }
      } catch {
        if (this.closed) break;
        break;
      } finally {
        try {
          this.reader.releaseLock();
        } catch {
          /* */
        }
        this.reader = null;
      }
    }
  }

  async send(s: string) {
    const w = this.port.writable?.getWriter();
    if (!w) return;
    try {
      await w.write(new TextEncoder().encode(s));
    } finally {
      w.releaseLock();
    }
  }

  /** EN pulse with DTR released: a normal boot (GPIO0 high). */
  async resetToApp() {
    await this.port.setSignals({ dataTerminalReady: false, requestToSend: true });
    await sleep(100);
    await this.port.setSignals(RELEASED);
  }

  /** Wait up to ms for the version line; resend `version` every resendMs if > 0. */
  async waitVersion(ms: number, resendMs = 0): Promise<string | null> {
    const t0 = performance.now();
    let lastSend = t0;
    while (performance.now() - t0 < ms && !this.closed) {
      const v = parseVersionLine(this.text);
      if (v) return v;
      if (resendMs && performance.now() - lastSend > resendMs) {
        lastSend = performance.now();
        await this.send("version\n").catch(() => {});
      }
      await sleep(50);
    }
    return parseVersionLine(this.text);
  }

  /** Wait up to ms for a line matching re (text heard since open); returns its first group. */
  async waitText(re: RegExp, ms: number): Promise<string | null> {
    const t0 = performance.now();
    while (performance.now() - t0 < ms && !this.closed) {
      const m = re.exec(this.text);
      if (m) return m[1] ?? m[0];
      await sleep(50);
    }
    const m = re.exec(this.text);
    return m ? (m[1] ?? m[0]) : null;
  }

  heard(): string {
    return this.text;
  }

  private closing: Promise<void> | null = null;
  /** Idempotent: cancel the reader (releases the stream lock), then release DTR/RTS and close. */
  close(): Promise<void> {
    if (!this.closing) this.closing = this.doClose();
    return this.closing;
  }
  private async doClose() {
    this.closed = true;
    try {
      await this.reader?.cancel();
    } catch {
      /* */
    }
    await this.loop?.catch(() => {});
    await closeQuietly(this.port);
    const lines = this.text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (const l of lines.slice(-12)) this.log("board: " + l.slice(0, 160));
  }
}

/**
 * Version probe (§2.1 signal 1): `version\n` and listen 1.5 s; silent -> EN pulse and
 * listen to the boot log 3 s. Throws only if the port can't be opened.
 */
export async function probeVersion(port: GzSerialPort, log: (s: string) => void, track?: (s: RawSession, active: boolean) => void): Promise<string | null> {
  const s = new RawSession(port, log);
  track?.(s, true); // the owner can close it from outside (Cancel, unmount)
  await s.open();
  try {
    await sleep(80);
    await s.send("version\n");
    let v = await s.waitVersion(1500);
    if (!v) {
      log("probe: no reply, restarting the board to read its boot log");
      await s.resetToApp();
      v = await s.waitVersion(3000, 1500);
    }
    return v;
  } catch (e) {
    log(`probe: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  } finally {
    await s.close();
    track?.(s, false);
  }
}
