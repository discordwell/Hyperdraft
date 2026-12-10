# hk-proto/webgl: progress notes

Prototype of an art route: voxel models written by hand as text, built into
instanced cubes in three.js, rendered in Playwright's headless Chromium, keyline
pass, PNG out. Folder is the only thing this unit writes. No commits (the
builder who follows commits the winner).

## Log

- 21:09 start. Read worker.md, poteto-mode SKILL.md, BRIEF 5.3, 5.24, 5.25.
  Folder created. three.js 0.169.0 vendored from the npm tarball (integrity
  sha512 checked against `npm view`): `vendor/three-0.169.0.module.min.js`
  (687 KB, self-contained, MIT, licence beside it). No `timeout` binary on
  this machine.
- Plan: text model format (parts of boxes/lines/balls, pivots, poses as part
  rotations) parsed in Node; page in Chromium (new headless, GPU, as
  packages/shell/gfx/browser.ts) builds one InstancedMesh per part; custom
  face shading (cool moon, cool sky, one warm light); keyline pass from an
  alpha + part-id + depth buffer at 3x, box-downsampled.
- 21:40 pipeline works end to end: fig.ts (parser/builder), page.js (three.js
  renderer, keyline pass), render.ts (Playwright driver). GPU WebGL2 in new
  headless Chromium (channel "chromium"). ~15 ms render, ~70 ms wall per
  picture. Playwright resolved from packages/shell's node_modules.
- 21:55 miner modelled: 3 poses, about 25 min including 4 look-and-fix rounds
  (crescent pick head; hit pose pick away from the face; swing as the top of
  the arc). Two-segment arms added: one-segment arms could not hold the pick.
- 22:30 beast modelled (3 rounds, ~20 min): ears in place of horns (horns
  read as a ladder of boxes), longer neck, moss mane, ore spine and tail tip.
- 22:50 boss modelled (4 rounds, ~30 min): a stepped hill with turf on each
  step, face on the front, ore in the chest, arms of blocks. Slam as the
  fists raised overhead: the impact version put the near arm across the face
  and read as a collapsing pile. Model files renamed .fig -> .cubes (.fig is
  Figma's; the Read tool refused it as binary).
- Next: dense-grid builder (the hillside is millions of cells), base64 voxel
  transfer, then the ground and the card.
- 23:20 dense-grid builder (Uint16 box per part) and base64 transfer: boss
  load 2.4 s -> 0.1 s; miner pixels identical before/after. Coincident-face
  check added (two parts drawing the same face flicker): it found real
  overlaps in all three figures (scarf/tail, beast legs/jaw/tail, boss turf
  and roar); all fixed, all models clean.
- 23:40 ground (4 rounds, ~35 min): the hill rows first ran back to z -200 and
  their tops filled the sky; rows made shallow, darker going back, sky band
  teal at the ridge. Card (4 rounds, ~25 min): first two compositions failed
  (pick in front of the wall cannot bite; a neon seam); now a rock edge in
  section with the point buried in the seam. Whole render: 3.3 s.
- Next: subject order on the sheet, miner walk (4 poses), boss fists, tests,
  report.
- 00:10 boss turned 14 degrees (at 26 the near arm covered the body), bigger
  eyes, leaf on the steps. Miner walk (walk1..4, 27 lines, ~8 min; the first
  try hid the stride behind the pick, now carried on the shoulder).
  scene-check.png: the figures stood on the ground at the cast scale; the
  baselines meet the floor. Flipping enemies flips their light (not fixed).
- Tests: node --test fig.test.ts, 6 pass (each check with a plant; every
  model clean of coincident faces). tsc strict (yard base config, Playwright
  types mapped from packages/shell): clean.
- Timings (two full runs, 3.27 s / 3.29 s wall from nothing, 28 pictures +
  sheet + scene check): figure at cast scale 8-12 ms wall, at 96 px 6 ms,
  boss 61-66 ms, ground 129 ms, card 21 ms. Browser start dominates.
- Lines: miner 65 model + 60 poses (7 poses); beast 62 + 27; boss 71 + 19;
  ground 88; card 42. Format grammar is the header of fig.ts.
- The harness refused report.md (subagents may not write report files); the
  report went back to the parent as text.
