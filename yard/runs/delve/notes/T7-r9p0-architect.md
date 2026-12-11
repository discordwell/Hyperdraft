# T7 r9 p0 architect: notes

- Started 2026-12-11. Lane: yard-trunk-lanes/words (branch yard/delve/T7, at 36e952401, holds the trunk's code).
- Scratch: yard-trunk-lanes/delve/scratch/T7/r9/p0/architect.
- Late notes read at start: LN1 to LN111.
- Base: T7 r7 (look-fix, merged at dc5860f0 / trunk 9fb60486). No r8 results exist.
- Lane state at start: `tsc -p games/delve/client` fails 6 errors, all in table.tsx opLine (`follow` gone; edgeTier/foldMend
  shapes). Client suite: 68 failed of the 7 files (4 files fail). Cause: T3/T4/T5's mechanic (ops, beside, plain starter
  LN109), the story (T2 r3, The King Below) and the style (T6 r5, voxel; client still draws print).
- 14 open asks to graphics, none with a stage named: T3-moves-order, T3-lamp-beside, T4-drive-op, T4-pack-names,
  T4-tier-names, T5-alone-line, T5-ring-half, T4-road-ops, T4-beside, T5-lightroom-leaves, T5-frames-starter,
  T5-beside-marks, T5-loosed-beat, T5-fold-chip.
- New gates since r7: screen.dress, figure-size, harder-way, intro-pictured, map-shows-ahead, scene-shown (+ research.*).
  delve has no map and no scenes (content.map undefined). harder-way: delve's elites pay nothing seen beyond a plain
  fight (probe: payOf seen() all 0 but card choice 1 for every normal and elite) -> fails on content; ask to gameplay.
- Voxel finals: player, wolf, crawler, household, stowe(King), smith idle, 5 bgs, 5 cards, panel.intro_meadow,
  panel.the_door, relic.horn, relic.keystone. Missing Act 1: stone, noonman, bear, thaw (elite), tor (boss).
- Plan: 9 units as r1 (engine, fight, pages, look, motion, frames, words, screens, built). Writing shape.tsx now.
- shape.tsx written: Outcome.onFace, Idle alone.right, Beside, Scale, CourseTurn.beside/scales, Pay + Cell.pays,
  VALUE.besideN/scale, glyphs light-room/cairn/edge/shut/relic, COMPOSED meadow/stair/old-country/old-country-8/run,
  FRAME ids, INTRO_PANELS + panelKey, TierName/Material (voxel), BuiltLook + light-room/temper/lode, Look.rings(heard).
  shape.tsx typechecks; the 41 errors left are in units' files (art, facts, glyphs, grid, table, turn).
- Filed ask T7-elite-pay (to gameplay), assigned to A4 (LN45 (3)).
- LN69's 64 files are all under art-runs/yard-delve/style/draft-1 and draft-2: the built unit runs the fix there.
- Late notes re-read: LN1 to LN111, no new rows. Writing the report next.
- Added RUN_ART ("bg/run") to shape.tsx for the run page's picture (pages and look agree on it). tsc: shape clean, 41
  errors all in units' files.
- Report written: run/results/T7/r9/p0/architect.md. Final late-notes read: LN1 to LN111, nothing new.
