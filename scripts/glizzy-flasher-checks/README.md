# Glizzy installer checks

`npm run check:glizzy-flasher` (no browser, no board):

- `flasher-core.test.mts`: the pure logic (board choice, versions, pending records, image checks)
  against the served `firmware/glizzy/` manifests and files.
- `flasher-sim.test.mts`: the installer state machine end to end with a fake serial port and
  loader: install, update, previous version, wrong board, unplug, retries.

File names come from the served manifests, so they keep passing after each release. Run them
before merging any change to `client/src/lib/glizzy-flasher*.ts`; glizzy's `tools/ship_release.py`
publishes new firmware with these files in place.
