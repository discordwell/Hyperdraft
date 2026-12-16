# T7 r10 p0: unit-11-screens (the screens unit)

Lane: graphics (`yard-trunk-lanes/graphics`). Scratch: `yard-trunk-lanes/beast/scratch/T7/r10/p0/unit-11-screens`.

Paths: `games/beast/art/screens.ts`, `games/beast/art/tsconfig.json`, `games/beast/art/vitest.config.ts`,
`games/beast/art/art.test.ts`, `art-runs/yard-beast/final/gloss/screens/**`, `art-runs/yard-beast/final/gloss/scenes/**`,
`docs/yard/beast/style/references.json`.

## Log

- Read worker.md, the brief, the architect's report, round 1's screens report and notes, late notes (115 rows, LN6 to
  LN383).
- Ported `games/beast/art/{screens.ts,tsconfig.json,vitest.config.ts,art.test.ts}` from `d6710594b` (the last version;
  r1 to r7 changed only the tests). `tsc -p games/beast/art` clean on the current harness.
- `art.test.ts`: 6 pass, 5 fail. The 5 are LN28's prompt words, which the catalog reads from the packet's "Character
  colours" (the Counting Man, the Thing from the Bottom, the Thing with a Thousand Eyes). The trunk's packet lacks
  round 1's lines; the packet unit owns that file. Not mine to edit.
- The 3D stage: with `renderer: Theatre` the WebGL page draws the cinema stage, whose probe gives square boxes; masks
  from the 2D pictures would not fit its figures, and the references are the 2D gloss style's. Plan: the tool composes
  the shell's 2D stage (WebGL2 taken from the page, as the stage contract's `nowebgl2` case does).
- Carried patch (LN383): its 27 files change screens and scenes the trunk does not hold (the pen's page at r8). Dropped,
  as the architect's decision 3 says.
- LN29 and LN34 recorded from the lane's root (round 1's three record.ts lines): picked.screens 16 screens, floor
  28.1%; accepted.scenes carried (22.21% at 1024 to 27.77% at 2560); picked.scenes 2 scenes, 4.48 hues. Same numbers
  as round 1, stamped with today's method (`reads:17dd7cdd3f4e`). No other block of the file moved.
  `tools/art/check` methods and references tests: 22 pass.
- screens.ts: `--dist <build>` (a proof on another build, with `--out`); the browser launched inside the try; screens
  composed on a page with WebGL2 taken (`flat`), scenes on the page as served; a screen where the game's 3D stage still
  drew is a problem. art.test.ts: three tests of `jobsOf`/`sceneOf`. tsc clean; 14 of 14 pass (the packet unit's
  restored Character colours made the 5 LN28 tests pass).
- Late notes re-read: 115 rows, LN6 to LN383, none new.
- Waiting on the machine's one browser slot (another game's verifier holds it) for the 2D probe and the proof.
- 2D probe (stub-frame's build with `?theatre=boxes`): as served, the cinema canvas draws and the probe gives square
  boxes (276 by 276); with WebGL2 taken, no cinema canvas, the shell's 2D stage draws, and the boxes fit the pictures
  (70 by 300). Pictures in scratch: probe-2d-served.png, probe-2d-taken.png.
- Proofs, all into scratch, all exit 0, no browser or server left:
  - template build (stub-frame, built into scratch): `--list` 43 frames, 0 compose:, 0 scene:; `--id fight` 5
    screens, 2 figures each, masks fit (proof-template-overlay.png); `--tag intro --scene` 15 scenes.
  - round 8's beast build, still in the lane's dist: the default path, 25 screens of 5 frames and 20 scenes of 4,
    masks fit (proof-r8-overlay.png). Its readings are round 8's: figure band 10.8 to 18.9% over the line, 11 of 20
    scenes under 4.48 hues.
  - `--dist` without `--out` is refused; `final/gloss/screens` and `scenes` stay unmade for the integrator's build.
- Lane client build into scratch failed on a neighbour's half-written file (dress.tsx imports PALETTE from skin.tsx):
  not mine; the integrator builds.
- Late notes re-read: 115 rows, none new. Report next.
- Report written: run/results/T7/r10/p0/unit-11-screens.md. Late notes re-read before finishing: 115 rows, none new.
