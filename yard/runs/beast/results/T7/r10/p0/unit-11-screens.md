# T7 r10 p0: unit-11-screens (the screens unit)

Stage T7 (the slice) of `beast`, round 10, the architect's unit "screens". Lane: graphics (`yard-trunk-lanes/graphics`).
Nothing committed. Paths are from the lane's `yard/` folder unless they start with `docs/`, `art-runs/` or `run/`.

## What I wrote

- **`games/beast/art/screens.ts`**: round 1's tool from `d6710594b` (its last version; rounds 2 to 7 changed only the
  tests beside it), made to run on the current harness. It typechecks as it stood. What changed:
  - **Screens are drawn on the shell's 2D stage.** The composed page is opened with WebGL2 taken from the window, as the
    stage contract's `nowebgl2` case does, so the shell draws its 2D stage in place of the game's own 3D one (LN367,
    `client/skin/theatre.tsx`). Scenes are photographed from the page as a player's browser draws it. A screen where the
    game's 3D stage still drew is listed as a problem, and the tool then exits 1. Decision 1 says why.
  - **`--dist <build>`** serves another build for a proof. It needs `--out`, so it can never write into the final
    folder.
  - **The browser is launched inside the `try`**, as delve's tool now does, so a browser that will not start still
    closes the server.
  - Kept as round 1 had them: `compose:<name>` to `screens/` with masks, `scene:<name>` to `scenes/`, the template's
    `scene:<n>` left out, `--list`, `--tag`, `--id`, `--scene`, `--hide` (LN151's probe), the records `screens.json`
    and `scenes.json`, the removal of stale files, and the art check's readings.
- **`games/beast/art/tsconfig.json`**: round 1's, with the DOM types. **`vitest.config.ts`**: round 1's.
- **`games/beast/art/art.test.ts`**: round 1's LN28 tests, kept, plus three tests of the tool's frame picking
  (`jobsOf`, `sceneOf`). The tests cover:
  - a `compose:` frame becomes a screen and a `scene:` frame becomes a scene;
  - the template's `scene:<n>` is not composed;
  - two frames under one name are refused;
  - a proof picks frames by tag.
- **`docs/yard/beast/style/references.json`**: LN29 and LN34, from the lane's root, with round 1's three `record.ts`
  lines:
  - `picked.screens`: 16 of the kept style's screens, floor 28.1%;
  - `accepted.scenes`: carried from the first game. The figure band is at most 22.21% at 1024 wide and rises to 27.77%
    at 2560;
  - `picked.scenes`: 2 scenes, at least 4.48 hues.

  These are round 1's numbers, now stamped with today's method (`reads:17dd7cdd3f4e`). No other block of the file
  moved. The old file is in my scratch as `references.before.json`.
- **`art-runs/yard-beast/final/gloss/screens/**` and `scenes/**`**: not written. Those folders come from this round's
  build, and the lane's client does not build yet. When I tried a build, it stopped on a neighbour's half-written file.
  The integrator's step 2.4 writes them.

## LN383: the carried patch

It is dropped, as the architect's decision 3 says. Its 27 files are screens and scenes of the pen's fight page at
round 8. They change files the trunk does not hold, and the page they show is gone. Nothing of it is applied.

## Proof

Everything went into my scratch (`yard-trunk-lanes/beast/scratch/T7/r10/p0/unit-11-screens`). Every run exited 0, and
no browser or server is left running.

- **The 3D question, probed.** The probe ran on the template's own 3D stage (stub-frame's `?theatre=boxes`).
  - As served, the cinema canvas draws, and the stage's probe gives each figure a square box (276 by 276), which fits
    no picture.
  - With WebGL2 taken, the shell's 2D stage draws, and each box fits its picture (70 by 300).
  - The pictures are `probe-2d-served.png` and `probe-2d-taken.png`.
- **The template's build** (stub-frame, built into scratch):
  - `--list` gives 43 frames, none tagged `compose:` or `scene:`;
  - `--id fight` gives 5 screens with 2 figures each, and each mask sits on its figure (`proof-template-overlay.png`);
  - `--tag intro --scene` gives 15 scenes.
- **The default path on a build with the tags.** Round 8's beast build is still in the lane's `dist`. With `--dist` and
  `--out`, the tool wrote 25 screens of 5 frames and 20 scenes of 4, and each mask fits its figure
  (`proof-r8-overlay.png`). Its readings are round 8's own:
  - the figure band is 10.8 to 18.9%, over the line;
  - 11 of 20 scenes are under 4.48 hues.

  So the 2D path reads what the old path read on a build with no 3D stage.
- **The refusal.** `--dist` without `--out` is refused, and `final/gloss/` is left untouched.
- **Checks:**
  - `tsc -p games/beast/art` is clean;
  - `vitest --config games/beast/art/vitest.config.ts` passes 14 of 14 (the LN28 five need the packet unit's restored
    "Character colours", which the lane now holds);
  - the `tools/art/check` methods and references tests pass 22 of 22.

## For the integrator

- Add `"screens": "yard/games/beast/art/screens.ts"` to `art` in `games/beast/game.json`. The gate then makes the screens
  again when they are not of the build it gates.
- After `pnpm client:build --game beast` and the drawing loops, run `node games/beast/art/screens.ts` (no `--out`). It
  writes `final/gloss/screens/` and `scenes/` and prints `art.screens`'s readings. A screen problem stops it with exit 1.
- The frames' tags are `shape.tsx`'s `COMPOSED` and `SCENES_SHOWN`, unchanged from round 1. The tool's `COMPOSE` and
  `SCENE` constants are those names. Tag the intro frames `scene:intro-<n>`, never `compose:`.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Composed screens are photographed on the shell's 2D stage (WebGL2 taken from the page). Scenes are photographed as served | Photograph the 3D stage a player's browser draws | The 3D probe's boxes are cubes that no picture mask fits. The references the band reads (`picked.screens`, `accepted.screens`, `accepted.outline`) were read on the 2D gloss style. LN193 has the 3D redone outside this run. The shell's `Theatre` doc says the screen checks read the 2D stage | In `main`, compose screens on the `served` page and drop `flat`; the masks then stop fitting their figures |
| 2 | LN29 and LN34 are recorded on the kept style's own screens and scenes, the same pictures as round 1 | Record the accepted screens with caged figures (LN169 (2)'s other mend) | The architect gives round 1's lines. The band is read first on this round's cage screens | Run `record.ts --style-screens` on other screens |

## Asks

None filed. Nothing in my paths waits on another lane or the harness.

## Late notes

I read the file at the start, at each append to my notes and before finishing. It held 115 rows, LN6 to LN383, each
time, and no row was added while I worked.

- **Taken:**
  - LN29 and LN34: the records above;
  - LN160: its screens-floor half (the record again);
  - LN383: the patch dropped and why;
  - LN12, B5.26 send-up: nothing the tool or its records write names a real person, site or picture;
  - LN193 and LN200: no picture is made, and the screens draw the pictures the game has;
  - LN367: the screens read the 2D stage beside the 3D one.
- **Not mine:** every other row. Each belongs to another unit of this round or another stage, as listed in my result.

## Done

- The screens tool on the current harness, with the 2D stage for screens and `--dist` for proofs. Proved on a template
  build and on a tagged build, into scratch.
- Its tsconfig, vitest config and tests (14 pass).
- LN29's and LN34's records.
- The carried patch dropped.

## Open

- This round's screens and scenes in `final/gloss/` are not made yet. The integrator's build writes them, and the band
  `art.screens` is read on them.
