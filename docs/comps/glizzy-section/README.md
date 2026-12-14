# Glizzy section: comps

Brief: `glizzy/docs/design/SITE_AND_FLASHER.md` (private repo). Firmware served from `firmware/glizzy/` by `server/routes/glizzy-routes.ts`; publish with `scripts/publish-glizzy-firmware.mjs <ver>`.

| File | Owns | By |
|---|---|---|
| `COPY.md` | Every word: four pages, flasher screens, help, terms, meta | content specialist |
| `ART_DIRECTION.md` | Look: palette, type, motion, hero, explainers, FPO slots, shot list | visual-director |
| `FLASHER_FLOW.md` | Flasher behaviour: states, errors, detection, safety, esptool-js notes, manifest | interaction-designer |

When two disagree: FLOW wins on behaviour, COPY on words, ART on look.

## Decided (owner, 2026-12-14)
1. Accent colour: cyan `#3DE8FF`.
2. Page frame: site header + hex background around a true-black card.
3. Hero until the shoot: host render of the real pendant code (capture tool in the glizzy host tests).
4. "It folds" explainer: a **try-it kaleidoscope in the browser with the same controls as the pendant's phone page** (Picture / Pattern / Captures tabs, Presets, Shape, Colour, prev / next / tour / capture toolbar; source of truth: `glizzy/ports/kaleido/components/kaleido_web/web/index.html`). Our own web code: never ship or port the firmware's kaleido engine.
5. Phone-page Wi-Fi password stays shared (`glizzy-glow`) **as a feature**: you can join and play with any nearby Glizzy. Non-destructive, no personal data, community. Publish it on the page and say so warmly.

## Needed before launch
- Battery: capacity, size, plug, polarity, buy link, runtime.
- Contact link for /glizzy/help.
- Print: material, time, keep the skull inlay on the lid? Which cord; confirm no screws.
- Terms: is gifting one OK?
- Credits: esp-mosaico copyright holder; full OSS list. Arduino-ESP32 is LGPL-2.1: closed binaries usually offer object files for relinking (check, not legal advice).
- Port-picker screenshots (Mac, Windows), real Install / Update times, does the screen show charging.
- The shoot: who, where, when; releases for recognisable faces.

## Hardware checks (ask the owner first)
Passed 2026-12-14, macOS + Chrome, 1.28 pendant (board MAC 68:ee:8f:c2:ab:64), from the local dev server:
- Connect, board check (wrong-board guard let the 1.28 through), flash and restart: the whole flow
  worked end to end. The board went from a pre-version Kaleido build to `kaleido: version 1.0.0`.
- Opening the port with DTR/RTS released restarts the 1.28 once (boot log appears); it comes straight
  back. Harmless, and the version probe reads the boot line anyway.
- macOS lists the board twice (cu.usbmodem… and cu.wchusbserial…, both VID 0x1a86 PID 0x55d3).

Still to check:
- Windows: CH343 driver, port names, flash.
- Manual boot-mode steps with the battery attached and the case closed.
- Real Install and Update times (the cards' "about" times), and whether writes hold at 921600.
- Unplug mid-write, then "Finish the update".

## Firmware mismatches found (separate fixes)
- On-device intro says "Hold button: new source", but holding ~2 s powers the pendant off.
- The build log says "pinch to zoom"; the 1.28's touch is one-finger.
