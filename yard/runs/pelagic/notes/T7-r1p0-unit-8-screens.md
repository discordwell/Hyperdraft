# T7 r1 p0 unit-8-screens: notes

Unit "screens" of the architect's plan. Paths: `yard/games/pelagic/art/screens.ts`,
`docs/yard/pelagic/style/references.json`. Answers `art.screens` and LN2038's one command.

## Log

- 2026-12-20: started. Read worker.md, the brief, the architect's report, late-notes.md (LN2001 to LN2091, 91 rows).
  No notes before this one. Lane: the graphics lane of pelagic. Scratch: the seat's scratch folder
  (`pnpm yard stage scratch T7 --game pelagic --round r1 --part p0 --seat unit-8-screens`).
- The art run's `final/lime-mat/screens/` and `scenes/` hold T6's style renders (skin/screens.ts) at 1024x768 and
  2560x1440, with no record file. The slice's tool overwrites those of the same name and keeps the rest.
- Wrote `yard/games/pelagic/art/screens.ts` from Only Skating's (the newest of the four), with: software GL launch in
  the browser slot (LN2038; flags copied from loops/picture-diff.ts so the tool's import graph stays small, since the gate
  remakes screens when it changes); a 3D figure mask read from the live three.js canvases (three's devtools hook taps
  each renderer; the last layer drawn again over black and over white, a figure where the two agree), because the
  cinema stage's probe boxes are squares and a flat picture stretched into them is not the 3D figure's outline; the 2D
  path (fallback pictures into probe boxes) kept for a stage drawn in 2D; the stage's frame time (36 redraws, as T6's
  benchmark) per fight screen; a line naming pictures in the folders that are not of this build (T6's renders).
- tsc on `games/pelagic/art` clean. Late notes re-read: 91 rows, none new.
- Proof 1 (2D path): the template build in packages/shell/dist/pelagic (02:07), `--id fight-3 --id intro --size
  1024x768 --size 2560x1440 --out <scratch>/proof-2d`: 2 screens, 2 scenes, masks right (viewed), art check ran (fails
  on the template's stand-ins, as expected). 13 s.
- Proof 2 (3D path): delve's client needs its art run to build, so mothlight's (the same shell cinema stage,
  makeStage) was built into scratch with vite `--outDir`, and the tool run on it with `--dist ... --out`. The matte
  masks are the exact 3D silhouettes (viewed; edges overlaid on the 1440x900 screen). The generic method (Only
  Skating's tool, same frame) gives IoU 0.578 with them and 26.5% of its pixels off the figures: the cinema probe's
  boxes are squares. The title's hero is masked too.
- The cast-only filter: hide sprites, points and additive meshes (the shell actor's shade, flares, sparks; the motes),
  and only the shell's actor groups when the layer holds them. Pelagic's style has `float: 0`, so each figure's shade
  sprite is drawn at 0.96 opacity and was read as figure. After: fight masks lost ~1% (the shade), gained nothing;
  the weakest outline read 12.4 against 1.9 before.
- Frame time only at the smallest and largest size asked (as T6 measured), 36 frames after 5. Under load 13 on 8
  threads, mothlight's stage read 81 to 120 ms at 1024 and 174 to 252 at 2560: a line only.
- Pruned tapped renderers whose canvas got a newer one or left the page (memory over 45 loads).
- references.json: `record.ts --carry-scenes` into a copy gives a byte-identical file; methods current
  (screen reads:17dd7cdd3f4e, picture reads:2bc4891dcaca). No change needed.
- Filed ask T7-cinema-mask (graphics to harness, packages/shell/src/cinema/stage.tsx): the cinema stage's probe boxes
  are squares, so the shell's mask method misreads 3D figures; not blocking.
- Wrote the report, `run/results/T7/r1/p0/unit-8-screens.md`. Late notes re-read before finishing: 91 rows, none new.
