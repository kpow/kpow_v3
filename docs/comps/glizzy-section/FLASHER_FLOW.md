# Glizzy web flasher: interaction flow

`kpow.xyz/glizzy/flash`. A browser page that puts Glizzy firmware on an ESP32-S3 board over Web Serial, using `esptool-js` with our own UI.
Drives the build of the flash page. Copy here is intent, not final microcopy (the copy deck owns wording).

Sources: `glizzy/docs/design/SITE_AND_FLASHER.md` (brief), `kpow_v3/client/src/pages/{VizBotReleases,TinyRadarUpdate}.tsx` (board picker, manifest fetch patterns), `glizzy/ports/kaleido/main/main.cpp` + `components/board_input/board_input.cpp` (boot and power behaviour), esptool-js `src/esploader.ts`, `src/webserial.ts`, `src/targets/esp32s3.ts` (read 2026-12-14).

---

## 0. Principles

1. **Nothing touches the board until the firmware is in memory and verified.** Download and hash-check first (in the background, while the user plugs in). A network error can never leave a half-written board.
2. **One screen, one job, one primary button.** The page is a vertical stepper: the current step is open, done steps collapse to a one-line summary with a check, future steps are dimmed.
3. **The board tells us what it is.** Chip, PSRAM, flash size, and whether Glizzy is already on it are read, not asked. The user only answers what we can't detect.
4. **Every error says what happened, whether the board is OK, and one action.** Three lines max, then a "Details" disclosure with the log.
5. **Half-written is always recoverable.** The ESP32-S3 boot ROM can't be overwritten, so re-running the flasher always works. The page remembers an unfinished flash and offers to finish it.

---

## 1. State machine

### 1.1 Overview

```
LOAD ─┬─> UNSUPPORTED                      (no Web Serial: terminal)
      ├─> RELEASE_ERROR ──retry──> LOAD
      └─> PICK_BOARD ──> PLUG_IN ──Connect──> PICKING ─┬─cancel──> PLUG_IN (hint open)
                           ^   (download runs          └─port────> CONNECTING
                           |    in background)                        │
                           |                       ┌──────────────────┤
                           |                       v                  v
                           |                 E_PORT_BUSY        E_NO_SYNC ──manual boot──> PICKING
                           |                                          │
                           |                                     CHECKING_BOARD ─┬─> E_WRONG_CHIP
                           |                                          │          ├─> E_WRONG_BOARD
                           |                                          │          └─> E_FLASH_SIZE
                           |                                          v
                           |                                       DETECTED  (Install / Update chosen)
                           |                                          │
                           |                  Install ──> CONFIRM_ERASE ──yes──┐
                           |                  Update  ─────────────────────────┤
                           |                                                   v
                           |                                    WAIT_FILE (only if download not done)
                           |                                          │          └─> E_DOWNLOAD
                           |                                          v
                           |                                       FLASHING ─┬─> E_WRITE_FAILED ──retry (lower baud)──> FLASHING
                           |                                          │      └─> E_DISCONNECTED ──replug──> PICKING (resume)
                           |                                          v
                           |                                      RESTARTING ──> VERIFY_BOOT ─┬─> SUCCESS
                           |                                                                  └─> SUCCESS_UNHEARD
                           └──────────── "Flash another board" ────────────────────────────────────┘
```

Any state: unexpected exception -> `E_UNEXPECTED`. The USB `disconnect` event in any connected state before FLASHING -> back to PLUG_IN with "Board unplugged. Plug it back in." (no error styling: nothing was written).

### 1.2 Happy-path states

| State | Enter when | Screen shows | Primary action | Leaves to |
|---|---|---|---|---|
| **LOAD** | page opens | Skeleton of the stepper (no spinner, a static shimmer-free placeholder). | none | `'serial' in navigator` false -> UNSUPPORTED. Manifest 404/5xx/parse error -> RELEASE_ERROR. Else PICK_BOARD. |
| **UNSUPPORTED** | no Web Serial | Panel: "This needs Chrome or Edge on a computer." Why (one line: the browser talks to the board over USB; only Chrome, Edge, Opera on desktop can). **Copy link** button. Below: links to /glizzy, /glizzy/build. No disabled Connect button anywhere. | Copy link | terminal |
| **RELEASE_ERROR** | manifest fetch failed | "Couldn't load the firmware info. Check your connection." | Try again | LOAD |
| **PICK_BOARD** | manifest ok | Two cards (radiogroup, VizBotReleases pattern): **1.28 pendant** (selected, "Available now", photo, latest version + notes) and **1.75C medallion** (disabled, "Soon", `aria-disabled`, still focusable so screen readers hear it). `?board=` param honoured; a `?board=` for a disabled board falls back to 1.28 with a note. With one live board, this step renders pre-completed ("1.28 pendant ✓ change") so the user lands on PLUG_IN. | Continue | PLUG_IN |
| **PLUG_IN** | board picked | Photo: pendant + USB-C cable into a laptop. Three short lines: use a **data** cable (charge-only cables are the #1 failure); plug straight into the computer, not a hub; close Arduino IDE / serial monitors. Windows only (UA sniff, soft): "First time? You may need the CH343 driver" -> /glizzy/help#driver. Firmware download starts now, in the background (status shown only in the Details log; surfaced only if it fails). If a port was granted before (`navigator.serial.getPorts()` non-empty) the button reads **Reconnect**. If a pending-flash record exists in localStorage, a banner on top: "Last flash didn't finish. Plug in that board and we'll finish it." | Connect | PICKING (or straight to CONNECTING when reusing a granted port) |
| **PICKING** | Connect pressed | Browser's own chooser is open. Beside it (our page, visible behind): a picture of what to pick. macOS: "USB Single Serial (cu.usbmodem…)". Windows: "USB-Enhanced-SERIAL CH343 (COM3)". Linux: "ttyACM0". (Exact labels: verify, §6.) Link "Don't see it?" opens the same hints as PLUG_IN plus "Show all ports" (re-opens chooser without the USB filter). | (browser) | port chosen -> CONNECTING. `NotFoundError` -> PLUG_IN with "Don't see it?" hints expanded. |
| **CONNECTING** | port chosen | "Talking to your board…" with an elapsed-seconds counter (no spinner). Sub-steps in the log only: version probe, bootloader, sync, stub, speed up. Typical 3-8 s. | none (Cancel link: closes port -> PLUG_IN) | CHECKING_BOARD, or E_PORT_BUSY / E_NO_SYNC / E_PERMISSION |
| **CHECKING_BOARD** | loader synced | Same panel, line changes to "Checking it's a 1.28 pendant…" (<1 s). | none | DETECTED, or E_WRONG_CHIP / E_WRONG_BOARD / E_FLASH_SIZE |
| **DETECTED** | guard passed | Header: "1.28 pendant found." Second line, one of: "Glizzy v1.0.0 is on it." / "Glizzy is on it (version unknown)." / "No Glizzy on it yet." Then two radio cards: **Update** ("Keeps your saved looks and settings. About 30 s.") and **Install** ("Fresh start: erases the board. About 1-2 min."). Preselection: §2. A disabled card always says why in its own text. Primary button names the action and version: "Update to v1.1.0" / "Install v1.1.0". Same version already on board: "You're on v1.1.0, the latest." Button "Reinstall v1.1.0 (keeps looks)". | Update / Install | Install -> CONFIRM_ERASE. Update -> WAIT_FILE or FLASHING. |
| **CONFIRM_ERASE** | Install pressed | Modal dialog. Title: "Erase this board?" Body (Glizzy found): "Install wipes everything on it, including your saved looks and settings. This can't be undone." Body (no Glizzy found): "Install wipes whatever is on this board now. This can't be undone." Buttons: **Cancel** (default focus) and **Erase and install**. | Erase and install | WAIT_FILE or FLASHING; Cancel/Esc -> DETECTED |
| **WAIT_FILE** | action confirmed but download not done | "Getting the firmware… 62%" (real bytes progress). Board stays connected; nothing written yet. | none | FLASHING, or E_DOWNLOAD |
| **FLASHING** | file verified | Big **"Don't unplug. Keep this tab open."** line, always visible. Phase label + one progress bar. Install phases: *Clearing the board* (indeterminate, elapsed counter, "about 30 s") -> *Writing* (0-100 %) -> *Checking* (indeterminate, a few s). Update phases: *Writing* -> *Checking*. Time-left estimate from bytes/s after 3 s. No cancel button. Wake lock held; `beforeunload` prompt armed; pending-flash record written. | none | RESTARTING, or E_WRITE_FAILED / E_DISCONNECTED |
| **RESTARTING** | write + MD5 check done | "Restarting your Glizzy…" (1-2 s). Pending record cleared here (the write is verified). | none | VERIFY_BOOT (if reset ran) or SUCCESS_UNHEARD (if reset threw) |
| **VERIFY_BOOT** | port released after reset | "Waiting for it to wake up…" up to 8 s, listening for `kaleido: version X.Y.Z` in the boot log at 115200. | none | heard the new version -> SUCCESS. Heard nothing / other version -> SUCCESS_UNHEARD. |
| **SUCCESS** | boot log confirmed | "It's alive. Glizzy v1.1.0." + Update: "Your saved looks are still there." / Install: "Fresh install: start playing." 5 s first-boot clip (poster + play if reduced motion). One line: "Unplug any time. Dark screen? Hold BOOT for 1 second." Buttons: **How to play** (/glizzy#play) and secondary **Flash another board**. | How to play | PLUG_IN (Flash another; firmware stays in memory) |
| **SUCCESS_UNHEARD** | write verified but no boot line heard | Same success header ("Glizzy v1.1.0 is on your board.": the write *was* verified, so this is still success), then: "If the screen is dark: 1. Hold BOOT for 1 second. 2. Still dark? Unplug, plug back in, hold BOOT. 3. Still dark? Run Install again." Link /glizzy/help#dark. | How to play | as SUCCESS |

### 1.3 Error states

Every error panel: **what happened** (one line) / **is the board OK** (one line) / **one primary action**, then "Details" (the esptool log, **Copy log** button) and "Still stuck? /glizzy/help#<anchor>".

| State | Trigger (detect how) | Board state | Screen | Recovery action |
|---|---|---|---|---|
| **Picker cancelled** (not an error) | `requestPort()` rejects `NotFoundError` | untouched | Back to PLUG_IN, "Don't see it?" hints expanded. No red. | Connect again |
| **E_PORT_BUSY** | `port.open()` rejects: `InvalidStateError` (already open in this page: our bug, auto-close and retry once silently) or `NetworkError` "Failed to open serial port" (another app / tab has it) | untouched | "Another app is using your board's port." List: Arduino IDE serial monitor, `pio device monitor`, `screen`, another flasher tab. | **Try again** (reuses the same port handle, no re-pick) |
| **E_PERMISSION** | `open()` fails with access/permission error on Linux | untouched | "Your computer blocked the port." | Help link (/glizzy/help#linux: add user to `dialout`, re-login), then Try again |
| **E_NO_SYNC** | `loader.main()` throws after its built-in retries (both ClassicReset timings, 7 attempts). Causes: chip held in reset by DTR/RTS, wrong port picked, charge-only cable, flat battery + no USB power path, auto-reset circuit not responding. | untouched | "Your board didn't answer." Three checks, in order: right port? data cable? straight into the computer? Then the manual way: **Manual mode** steps with photo: 1. Unplug. 2. Hold BOOT. 3. Plug in, keep holding 2 s. 4. Let go, press Connect. (verify recipe, §6) | **Try again** (first), then **Use manual mode** (reconnects with `main("no_reset")`) |
| **E_WRONG_CHIP** | `loader.chip.CHIP_NAME !== "ESP32-S3"` | untouched (we only read) | "This is an ESP32-C3, not a Glizzy board." (names the detected chip). "Nothing was changed." | **Pick a different port** -> PLUG_IN. No override. |
| **E_WRONG_BOARD** | S3, but PSRAM cap ≠ the picked board's (1.28 needs `getPsramCap() === 2`, 2 MB). Cap 1 (8 MB): "This looks like a 1.75C medallion or another ESP32-S3 board. 1.75C firmware is coming soon." Cap 0: "This ESP32-S3 has no built-in memory chip Glizzy needs. Glizzy runs on the 1.28 pendant board." | untouched | as left, + "Nothing was changed." + photo of the right board. | **Start over** -> PICK_BOARD. No override (a wrong image on the wrong board gives a dark screen and a confused maker). |
| **E_FLASH_SIZE** | `detectFlashSize()` < manifest `flash_mb` (16 MB) | untouched | "This board's storage is too small for Glizzy (needs 16 MB, found 4 MB)." | Start over |
| **E_DOWNLOAD** | fetch fails, size ≠ manifest, or SHA-256 ≠ manifest | untouched (check runs before any write) | "Couldn't download the firmware." / "The download got damaged." "Your board hasn't been touched." | **Try again** (refetch with `cache: "reload"`). Second hash mismatch -> "The file on our site looks broken. We're on it." + contact link. |
| **E_WRITE_FAILED** | `writeFlash()` throws (timeout, bad response, MD5 mismatch after write) | **half-written.** Install: may not boot. Update: app may not boot; saved looks (NVS) are untouched. | "Writing stopped partway. Your board is safe: running this again fixes it." Update adds: "Your saved looks weren't touched." | **Try again** = same mode, next baud down (921600 -> 460800 -> 115200), board still connected. After the 115200 attempt fails: "Unplug, try a different cable or USB port, then Connect." |
| **E_DISCONNECTED** | `navigator.serial` `disconnect` event or read/write `NetworkError` during FLASHING/RESTARTING | half-written (same as above) | "Your board was unplugged mid-write. That's fixable: plug it back in." | **Connect** -> PICKING. On reconnect, MAC matches the pending record -> DETECTED shows "Finish the update / install" with that mode preselected (§3.3). |
| **E_TAB_LOST** (no live state: tab closed, laptop slept, browser crashed) | next page load finds a pending record < 7 days old | half-written | Banner on PLUG_IN (see above). | Connect -> resume as E_DISCONNECTED |
| **E_UNEXPECTED** | anything else | unknown: say so | "Something unexpected went wrong." + error name. | **Start over** (closes port, back to PLUG_IN) + Copy log |

---

## 2. Defaults: Install vs Update

**Rule: preselect Update only when we know Glizzy is on this board and this release can update it. Otherwise preselect Install.** Update is the gentle default for returning users (keeps looks); Install is the only safe choice for a board without Glizzy (an app image alone, on a foreign partition table, won't boot), and that board has no looks to lose.

### 2.1 Detecting Glizzy (two signals, cheap, both read-only)

1. **Version probe (before the bootloader), preferred.** Open the port at 115200, release DTR and RTS at once, send `version\n`, listen ≤1.5 s for `kaleido: version X.Y.Z`. Nothing heard: the board may be asleep or just booting, so pulse a normal reset (EN) and listen to the boot log ≤3 s (the boot log prints the version too: confirm with firmware). Close the port. Worth it: it gives the exact installed version, which drives "Update to v1.1.0", "you're on the latest", downgrade warnings, and `min_update_from`. Costs ≤4.5 s, only in CONNECTING.
2. **App header read (inside the bootloader), fallback.** `loader.readFlash(0x10000, 0x100)`: byte 0 = `0xE9` (image magic), `esp_app_desc_t` magic `0xABCD5432` at +0x20, `project_name` at +0x30 (32 B), `version` at +0x10 (32 B). Glizzy if its `app_elf_sha256` (desc +0x90) is in the manifest's `known_apps` (see §5.5: `project_name` is the same for every Arduino app). Works even when the app is asleep or crashing, so it catches boards the probe missed. ~0.2 s.

Signal 2 depends on the release pipeline setting the app descriptor's project name (and ideally version) to Glizzy's. Verify on a built image (§6).

### 2.2 Decision table

| What we found | install_only release? | Preselected | Other option |
|---|---|---|---|
| Glizzy, version known, older than offered, ≥ `min_update_from` | no | **Update** | Install (enabled) |
| Glizzy, same version | no | **Update**, labelled "Reinstall v1.1.0 (keeps looks)" | Install |
| Glizzy, newer than offered (downgrade) | no | **Update**, with a line "Your board has v1.2.0, newer than this page's v1.1.0. Going back can reset some settings." | Install |
| Glizzy, version unknown (signal 2 only) | no | **Update** | Install |
| Glizzy, version < `min_update_from` | n/a | **Install** | Update disabled: "v0.9 is too old to update. Install starts fresh (saved looks reset)." |
| Glizzy, any | **yes** | **Install** | Update disabled: "This version changes how the board stores things, so it needs a fresh install. Saved looks will be reset." |
| No Glizzy (both signals negative) | any | **Install** | Update disabled: "There's no Glizzy on this board yet. Install puts it on." |
| Couldn't tell (probe silent and `readFlash` errored) | no | **Install** | Update enabled, labelled "Update (only if Glizzy is already on it)" |
| Pending record for this MAC (interrupted flash) | any | **the interrupted mode**, labelled "Finish the update" / "Finish the install" | the other one |

---

## 3. Safety

### 3.1 What is irreversible

| Action | Irreversible? | Confirm? |
|---|---|---|
| Install (chip erase + merged image) | **Yes**: saved looks and settings (NVS) are gone. Whatever other firmware was on the board is gone. | **Yes**, CONFIRM_ERASE modal, Cancel focused. |
| Update (app at 0x10000 + blank otadata) | No: NVS untouched. Old app version is replaced (re-flashing an older release is possible if we keep old files). | No modal. The card text already says "keeps looks". |
| Connect, chip read, version probe, app header read | No (read-only). A reset reboots the board; it doesn't change it. | No |

No "type to confirm": one modal is enough for a maker, and the operation is fully recoverable as far as the board is concerned. The loss is only the user's looks.

### 3.2 During FLASHING

- No cancel button. Stopping mid-write is never better than finishing.
- `beforeunload` prompt armed from first write to RESTARTING.
- `navigator.wakeLock.request("screen")` held, released at RESTARTING (laptop sleep = USB suspend = E_DISCONNECTED).
- "Don't unplug" stays on screen in text, not only an icon.

### 3.3 Making a half-written flash recoverable

1. **The ROM can't be broken.** The ESP32-S3 boot ROM and download mode live in mask ROM. A half-written board always re-enters download mode via auto-reset or the manual BOOT recipe. So **re-running the same mode always fixes it**.
2. **Update interrupted: re-run Update, looks survive.** Update never writes below 0x10000 except otadata, so bootloader, partition table and NVS are intact. But the app header at 0x10000 may now be garbage, so detection (§2.1) says "no Glizzy" and would wrongly default to Install (which wipes looks). The **pending record** prevents that:
   - Written to `localStorage["glizzy.flash.pending"]` when FLASHING starts: `{ mac, board, mode, version, startedAt }`.
   - Cleared at RESTARTING (after the post-write MD5 check passed).
   - On a later connect, if the board's MAC matches and the record is < 7 days old, DETECTED preselects that mode with "Finish the …" and the Update card stays enabled even though detection failed.
   - Different MAC or no record: normal rules.
3. **Install interrupted: re-run Install.** Nothing left to protect.
4. **Post-write verification.** Pass `calculateMD5Hash` to `writeFlash` so esptool-js compares the flash MD5 to the file's. Success is only declared after that passes.
5. **Help page backstop.** /glizzy/help#bricked: "Dark and won't flash? Manual mode, then Install." This always works if the hardware is fine.

---

## 4. Accessibility

### 4.1 Keyboard

- Everything is a native `<button>`/`<a>`. Visible focus ring (`vb-focus`).
- Board and mode pickers: `role="radiogroup"`, roving tabindex, arrow keys move and select (copy the VizBotReleases `BoardPicker`). Disabled cards are `aria-disabled="true"` and stay in the arrow-key order so their reason is heard; arrow keys skip *selecting* them.
- CONFIRM_ERASE: real `<dialog>` (or Radix Dialog): focus trap, **Esc = Cancel**, initial focus on **Cancel**, focus returns to the Install button on close.
- On every state change, focus moves to the new step's heading (`tabIndex=-1`), so keyboard and screen-reader users land on the new content. Exception: progress updates within FLASHING never move focus.
- The browser's port chooser is keyboard-operable by itself; our "what to pick" text must not rely on the picture (the port name is in text too).

### 4.2 Screen-reader announcements

- One polite live region (`role="status"`) for state changes: "Board found. 1.28 pendant with Glizzy v1.0.0. Update is selected." / "Writing firmware. Don't unplug."
- One assertive region (`role="alert"`) for errors only.
- Progress: `role="progressbar"` with `aria-valuenow`, `aria-valuetext="Writing, 40 percent, about 20 seconds left"`. Announce through the polite region **at phase changes and every 25 %**, never every percent.
- Indeterminate phases (Clearing, Checking): `aria-busy="true"` on the step, `aria-valuetext="Clearing the board, 12 seconds"`, announced at start and every 15 s.
- Success: "Done. Glizzy v1.1.0 is installed. Your saved looks are kept." announced politely, focus on the success heading.
- Images (port chooser picture, board photos, first-boot clip) have alt text that carries the instruction ("Choose the port named USB Single Serial").

### 4.3 Reduced motion and flash safety

- `prefers-reduced-motion: reduce`: no shimmer on progress bars or skeletons, no animated checkmarks, first-boot clip shows a poster frame with a Play button instead of autoplaying.
- No spinners anywhere: counters and bars only (also honest about time).
- The first-boot clip itself: ≤3 full-screen flashes/s (same rule as the device), checked before publishing; muted, no autoplay sound.
- Colour is never the only signal: errors have an icon + the words "Didn't work", done steps have a check + "Done".
- Contrast AAA for body text on the page background (site bar).

---

## 5. Technical notes for the builder

### 5.1 esptool-js: pin it

Pin one exact version (Glizzy rule: pin library versions). The API moved between 0.4 and 0.5 (e.g. `fileArray[].data` was a binary *string* in older releases, `Uint8Array` in newer; `readFlash` is newer). Code against the pinned version's `esploader.ts`, not the README.

### 5.2 Calls per state

| State | Calls |
|---|---|
| LOAD | `'serial' in navigator`; `fetch(manifest, {cache:"no-store"})` |
| PLUG_IN | `navigator.serial.getPorts()` (offer Reconnect). Start firmware fetch: `fetch(url)` -> `ArrayBuffer`, check `byteLength === size`, `crypto.subtle.digest("SHA-256")` === `sha256`. Keep `Uint8Array` in memory. |
| PICKING | `navigator.serial.requestPort({ filters: [{ usbVendorId: 0x1a86 /* WCH, CH343 */ }, { usbVendorId: 0x303a /* Espressif native USB, 1.75C later */ }] })`. "Show all ports" = `requestPort()` without filters. |
| CONNECTING: probe | `port.open({ baudRate: 115200 })`; immediately `port.setSignals({ dataTerminalReady: false, requestToSend: false })`; write `"version\n"`; read with a 1.5 s deadline, regex `/kaleido: version (\d+\.\d+\.\d+\S*)/`; if silent, pulse `setSignals({requestToSend:true})` 100 ms then `false` (EN reset, DTR released = normal boot), listen 3 s; `reader.releaseLock()`; `port.close()`. |
| CONNECTING: loader | `const transport = new Transport(port, false)`; `const loader = new ESPLoader({ transport, baudrate: 921600, romBaudrate: 115200, terminal })`; `await loader.main("default_reset")` (detects chip, runs stub, changes baud; logs features). Manual mode retry: `main("no_reset")`. |
| CHECKING_BOARD | `loader.chip.CHIP_NAME === "ESP32-S3"`; `await loader.chip.getPsramCap(loader)` (S3: 0 = none, 1 = 8 MB, 2 = 2 MB; 1.28 needs 2); `await loader.detectFlashSize()` (>= "16MB"); `await loader.chip.readMac(loader)` (pending-record key); `await loader.chip.getChipDescription(loader)` for the log. Fallback Glizzy detection: `await loader.readFlash(0x10000, 0x100)`. |
| FLASHING: Install | `writeFlash({ fileArray: [{ data: merged, address: 0x0 }], flashSize: "keep", flashMode: "keep", flashFreq: "keep", eraseAll: true, compress: true, reportProgress: (fileIndex, written, total) => …, calculateMD5Hash: (img) => md5hex(img) })`. `eraseAll` runs a chip erase first with **no progress callbacks**: show *Clearing* until the first `reportProgress`. |
| FLASHING: Update | `writeFlash({ fileArray: [{ data: new Uint8Array(0x2000).fill(0xff), address: 0xe000 }, { data: app, address: 0x10000 }], flashSize: "keep", …, eraseAll: false, compress: true, … })`. The blank otadata forces the bootloader to boot `app0` (0x10000), so a board that ever booted `app1` can't silently keep running the old app. Glizzy has no OTA today, so this is insurance, not a fix. Take both offsets from the manifest, not constants. |
| RESTARTING | `await loader.after("hard_reset")`; then explicitly `await transport.setDTR(false); await transport.setRTS(false)`; `await transport.disconnect()`. |
| VERIFY_BOOT | `port.open({ baudRate: 115200 })`, release both signals at once, listen ≤8 s for the version line, close. Must equal the version just flashed. |
| all connected states | `navigator.serial.addEventListener("disconnect", e => e.target === port && …)` |

`md5hex`: a small dependency (e.g. `spark-md5`); WebCrypto has no MD5.

### 5.3 Baud rate (CH343)

- ROM sync at **115200** (`romBaudrate`), then the stub switches to **921600**. The CH343 is rated far above that, but 921600 is the rate every OS driver (macOS Apple CDC, Windows usbser / WCH driver) handles reliably.
- On `E_WRITE_FAILED` or a failed `changeBaud` inside `main()`: retry at **460800**, then **115200**. Remember the last good rate in `localStorage` per browser and start there next time.
- Don't try 1.5-2 Mbaud in v1: little gain (the chip erase dominates Install time), more driver variance.

### 5.4 Reset sequence on the 1.28 (DTR/RTS)

The 1.28's USB goes through a CH343 to UART0, with the usual DTR/RTS auto-reset circuit. Asserted DTR/RTS holds the chip in reset (glizzy `CLAUDE.md`).

- Entering the bootloader: esptool-js `ClassicReset` (default for non-Espressif VIDs) toggles RTS (EN) and DTR (GPIO0) and ends with both released. Use `main("default_reset")`; it tries 50 ms and 550 ms timings.
- Leaving: `after("hard_reset")` pulses RTS only (EN) with DTR released (GPIO0 high), which is a normal boot. Then set **both** signals false *before* `disconnect()`, so no OS/driver quirk leaves them asserted while the port closes.
- Every raw `port.open()` (probe, VERIFY_BOOT) must call `setSignals({ dataTerminalReady: false, requestToSend: false })` as its very next line. Opening a port can assert both on some OSes; the brief assertion may reset the board once (harmless: it reboots and prints its version).
- Boot after reset: per `board_input_power_on_check()` (`board_input.cpp:388`), a reset that isn't a wake from deep sleep (EXT0) **starts normally**; only a wake from sleep needs BOOT held ~1 s (`kWakeHoldMs`). So after flashing the screen should light up by itself. The copy still says "Dark? Hold BOOT 1 s" because a user can switch it off, and because the coordinator expects a hold is needed (§6, risk 1).

### 5.5 Manifest fields the flow needs

The real manifest is written by `glizzy/tools/release_kaleido.py` and copied in by `scripts/publish-glizzy-firmware.mjs` (checks size, md5, sha256, `0xE9`, and that the install image holds the update image at 0x10000). Served at `/glizzy/firmware/manifest.json`. Shape (v1.0.0, hashes shortened):

```json
{
  "product": "glizzy",
  "version": "1.0.0",
  "released": "2026-12-14",
  "notes": "First public release",
  "boards": [
    {
      "id": "glizzy128", "name": "Glizzy pendant", "board": "Waveshare ESP32-S3-Touch-LCD-1.28",
      "status": "live", "chip": "ESP32-S3", "psram_mb": 2, "psram_cap": 2, "flash_mb": 16,
      "usb": "CH343 USB-serial bridge (UART0)", "usb_vid": "0x1a86",
      "install": { "file": "glizzy128-v1.0.0-install.bin", "offset": 0,     "erase": true,  "size": 1582960, "sha256": "…", "md5": "…" },
      "update":  { "file": "glizzy128-v1.0.0-update.bin",  "offset": 65536, "erase": false, "size": 1517424, "sha256": "…", "md5": "…" },
      "otadata": { "offset": 57344, "size": 8192 },
      "app_elf_sha256": "fcc8c586…",
      "known_apps": { "fcc8c586…": "1.0.0" },
      "partitions_sha256": "…",
      "install_only": false,
      "min_update_from": "1.0.0"
    },
    { "id": "glizzy175", "name": "Glizzy medallion", "board": "Waveshare ESP32-S3-Touch-AMOLED-1.75C",
      "status": "soon", "chip": "ESP32-S3", "psram_mb": 8, "psram_cap": 1, "flash_mb": 16, "usb": "native USB", "usb_vid": "0x303a" }
  ]
}
```

- `install_only` and `min_update_from` are **per board**; together they decide whether Update is offered (§2.2).
- **App header detection (§2.1 fallback) uses `app_elf_sha256`, not `project_name`.** Every Arduino-ESP32 app has `project_name` = `arduino-lib-builder` and `version` = the core's git hash, so neither identifies Glizzy. Read 32 bytes at `0x10000 + 0x20 + 0x90` (`esp_app_desc_t.app_elf_sha256`) and look it up in `known_apps`: found = Glizzy at that exact version; not found = not Glizzy (or a dev build): Install.
- `psram_cap`, `chip`, `flash_mb` drive the guard, so the 1.75C needs no code change, only its manifest entry going `live`.
- `status: "soon"` renders the disabled card.
- `md5` feeds `calculateMD5Hash` verification; `sha256` checks the download.

### 5.6 Small things that matter

- Keep the downloaded firmware in memory across "Flash another board" (three units).
- Background tabs: Web Serial keeps working, but Chrome throttles timers. The progress estimate should use `performance.now()` deltas, not tick counts.
- Log everything esptool-js prints into the Details panel (`terminal` object with `clean/writeLine/write`), plus our state transitions with timestamps. **Copy log** goes into support emails.
- Don't log or store anything beyond the board MAC in the pending record. Clear it on success.

---

## 6. Open questions and risks to check on hardware

Check on a real 1.28 pendant, macOS Chrome and Windows Edge (brief step 4). **Ask the user before any hardware test.**

| # | Risk | Why it matters | How to check |
|---|---|---|---|
| 1 | **Does the screen light up after the flasher's hard reset?** Code says yes (non-EXT0 reset starts normally); the coordinator says it stays dark until BOOT is held. | Decides the SUCCESS copy: "it lights up by itself" vs "hold BOOT to turn it on". | Flash with esptool CLI using `--after hard_reset`, watch the screen. Also try with battery attached. |
| 2 | **Opening the port asserts DTR/RTS** (probe, VERIFY_BOOT). Could hold the chip in reset or glitch it. | Probe silently fails, or VERIFY_BOOT reports "unheard" for a good flash. | Open/close the port from a test page on macOS and Windows (Apple CDC, usbser, WCH driver), watch for boot logs and the screen. |
| 3 | **ESP32-S3R2 eFuse really reports PSRAM cap 2** (and S3R8 reports 1). | If the pendant reads 0, the guard refuses a real Glizzy. | `esptool.py chip_id` / esptool-js `main()` log "Features: … Embedded PSRAM 2MB". If it fails, make cap 0 a soft warning, not a refusal. |
| 4 | ~~App descriptor contents~~ **Resolved 2026-12-14:** `project_name` = `arduino-lib-builder`, `version` = core git hash in every Arduino build. Detection uses `app_elf_sha256` + manifest `known_apps` (§5.5). | n/a | n/a | n/a |
| 5 | **Manual boot-mode recipe on the cased pendant.** Is BOOT reachable? Is there a RESET? With a battery attached, unplugging doesn't power-cycle the chip, so "hold BOOT, plug in" may not work. | E_NO_SYNC's fallback must be a recipe that works in the case. | Try it with and without the battery. Use the PWR long-hold power-off if needed. |
| 6 | **Windows CH343 driver:** does the inbox driver work at 921600, or is the WCH driver required? What name does Chrome show? | Driver hint wording, port-chooser picture, baud default. | Fresh Windows 11, no WCH driver. |
| 7 | **Chip-erase time on 16 MB** and Install total time. | Time estimates on the cards and in *Clearing*. | Time one Install at 921600. |
| 8 | **Boot log prints the version** (`kaleido: version X.Y.Z`) at start, not only on the `version` command. | Probe fallback (reset + listen) and VERIFY_BOOT depend on it. | Firmware release: confirm, or add one `Serial.printf` at boot. |
| 9 | **esptool-js version pin:** `readFlash`, `getPsramCap`, `Uint8Array` file data, `calculateMD5Hash` signature. | API differs by release. | Pin, then read that version's `esploader.ts` + `targets/esp32s3.ts`. |

Later, not v1: back up NVS before an Install (`readFlash(0x9000, 0x5000)`, 20 KB, ~1 s) and offer to restore it when the partition layout allows. Would make `install_only` releases keep looks.
