# T7 r9 p0 unit-9-built: notes

Lane: yard-trunk-lanes/words (graphics lane of delve). Scratch: yard-trunk-lanes/delve/scratch/T7/r9/p0/unit-9-built.
Late notes read at start: LN1 to LN111.

## 1. LN69 paths fix

- `python3 tools/art/paths.py fix ../art-runs/yard-delve`: 157 files read, 64 changed, all under style/draft-1 and
  style/draft-2 (`*.png.json`). A second dry run: would_change 0. git status: 64 modified there, nothing else.

## 2. Figures (late notes re-read: LN1 to LN111, nothing new)

- Scratch tools: `tools/preview.ts` (renders one figure's poses or a scene to PNG with the route's own renderer) and
  `tools/lows.ts` (each part's lowest point per pose, after grounding). Neither writes into the lane.
- `figures/delve_tor.vox`: first try (boxes, long hanging arms, flowers, a head with a nose) read as the founder's
  stone golem: dropped. Second (balls) read noisy: every ball surface creases. Kept: stepped boxes, shoulders two
  boulders above a face that is a brow ledge with the King's gold eyes, short forelimbs, turf on the shoulders, a
  stepped pale peak, rose crack down the middle (a model colour `torcrack`). Six poses (boss role gives contact).
  Idle 0.644 of the plate's height (King 0.729), attack 0.788.
- `figures/delve_thaw.vox`: an ice beast with its hind half still in a block of ice, teal hide, shard ridge, ice
  claws, melt running down the block. Colours of its own in the model (ice, icedeep, iceclear, thawhide, thawdeep,
  thawfur, melt); palette.vox untouched so nothing else renders again. Five poses. Idle 0.508 tall, 0.638 wide.
  Grounding fixed: idle legs straight (a tilted leg lifted the block 0.9 voxel), defeat head kept above the ground.

## 3. The intro's two pictures (late notes re-read: no new rows)

- `props/intro_panels.py` (new, in the built folder, relative paths only) writes `props/panel_dusk.vox` and
  `props/panel_night.vox`: panel.intro_meadow's valley and hill (same blocks, same hole) at dusk and at night,
  importing world.py's pieces read only (`sys.dont_write_bytecode`, so no cache lands beside world.py; the one my
  first run left was removed).
- Dusk: lilac-rose sky (no orange), the crag still in the hole, the house's stone front and door in the hill's foot,
  a lampstone lit by it, the felled tree (stump, log, crown on the grass), Wren with her pick.
- Night: the meadow's night inks, moon and stars; a shelf broken off the hilltop where the Tor got up and stands; the
  King climbing out of the hole (pose contact, reaching over the rim); two wolves coming down the hill; Wren at the
  door by the lampstone. The ground was widened (bx to 61) so no slab edge shows.

## 4. Build and checks (late notes re-read: LN1 to LN111, no new rows)

- `pnpm art:build --game delve`: 13 rendered, 44 unchanged, exit 0. screens/ and scenes/ absent before and after; the
  44 earlier finals, raws and mattes byte-identical; three records only added to. 11 mattes land in matte/voxel (the
  tool's own output, outside the architect's list).
- Art check on the finals: only coverage fails (76 keys, base 87); built part pass (least-moved tor.recover 14.1%).
  Batch alone: hue and vibrancy pass. `yard check --check art.public-paths` and `art.built` pass (into scratch runs).
  world.py --check: 0 differ.
- Report written: run/results/T7/r9/p0/unit-9-built.md. Done.
