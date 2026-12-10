# Harness unit HK-B (the built art route): progress notes

Goal: a second art route beside painting, for any game whose style says
"built": voxel models as data in the game's art folder, one command renders
every final, the output is what the painted route gives the rest of the
harness. Worktree yard-hk-b.

## Log

- 2026-12-09: started. Read worker.md, poteto-mode. Prototypes already
  committed in full (126 files). Their reports are notes.md (the session
  refused report.md). Judges: M (raster) first in all three rankings.
- Route chosen: M (raster). Judges' points M 3+3+3 firsts; best upkeep too (Node
  alone, no Blender, no browser, byte-identical, 4.9 s from nothing). Blender
  runs headless only through an APFS clone without the quarantine flag
  (`$TMPDIR/yard-blender/Blender.app/.../Blender -b --factory-startup
  --version`, 0 s, exit 0, checked 2026-12-09 under `perl -e 'alarm 90'`).
- Built route: yard/tools/art/built/ (model.ts, render.ts, png.ts, image.ts,
  look.ts scenes, build.ts the command `pnpm art:build`, record.ts). It renders
  raw + matte into the art run's raw/<style> and hands them to makeFinals
  (finals.ts got two optional overrides: heights and feet). Stamps in
  raw/<style>/built.json: only what changed renders. Finals get built.json.
- Example style yard/tools/art/built/example: the raster prototype's five
  subjects with the judges' grafts (miner idle/attack/hit acting, slung pick in
  the walk; beast lunge flat and a hit; boss glow seams, three-tick mouth, a
  slam that lands, a hit; glowing six-block row on the ground).
- Art check built part (check/built.ts, built.py, rules.ts `built`): baseline
  from the model, pose-vs-idle from the finals, recolour twins from the finals.
  It caught the prototype's own miner floating 117 px on its pick (a real
  defect: regression plant art.built-off-baseline). Harness check art.built
  (G1, G3, F1) + three plants; 11 tests pass (68 s).
