# Glizzy section: comps

Brief: `glizzy/docs/design/SITE_AND_FLASHER.md` (private repo). Firmware served from `firmware/glizzy/` by `server/routes/glizzy-routes.ts`; publish with `scripts/publish-glizzy-firmware.mjs <ver>`.

| File | Owns | By |
|---|---|---|
| `COPY.md` | Every word: four pages, flasher screens, help, terms, meta | content specialist |
| `ART_DIRECTION.md` | Look: palette, type, motion, hero, explainers, FPO slots, shot list | visual-director |
| `FLASHER_FLOW.md` | Flasher behaviour: states, errors, detection, safety, esptool-js notes, manifest | interaction-designer |

When two disagree: FLOW wins on behaviour, COPY on words, ART on look.

## Decide before the design comp
1. Accent colour: cyan `#3DE8FF` (recommended; tinyFun already owns lime).
2. Page frame: site header + hex background around a true-black card (recommended), or full-bleed black.
3. Hero until the shoot: host render of the real pendant code (needs a small capture tool in the glizzy host tests; recommended), or a crop of `hero.mp4`.
4. A small web kaleidoscope (our own web code) for the "It folds" explainer: recommended yes.
5. Phone-page Wi-Fi password: every pendant shares `glizzy-glow`. Per-device password shown on screen (firmware change, recommended) vs publishing the shared one.

## Needed before launch
- Battery: capacity, size, plug, polarity, buy link, runtime.
- Contact link for /glizzy/help.
- Print: material, time, keep the skull inlay on the lid? Which cord; confirm no screws.
- Terms: is gifting one OK?
- Credits: esp-mosaico copyright holder; full OSS list. Arduino-ESP32 is LGPL-2.1: closed binaries usually offer object files for relinking (check, not legal advice).
- Port-picker screenshots (Mac, Windows), real Install / Update times, does the screen show charging.
- The shoot: who, where, when; releases for recognisable faces.

## Hardware checks (ask the owner first)
- esptool-js `getPsramCap` on the 1.28 returns 2.
- Opening the port doesn't hold the 1.28 in reset (macOS, Windows); Windows CH343 driver.
- Manual boot-mode steps with the battery attached.

## Firmware mismatches found (separate fixes)
- On-device intro says "Hold button: new source", but holding ~2 s powers the pendant off.
- The build log says "pinch to zoom"; the 1.28's touch is one-finger.
