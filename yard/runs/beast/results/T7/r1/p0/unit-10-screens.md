# T7 r1 p0: unit-10-screens (the screens unit)

Stage T7 (the slice) of `beast`, round 1, the architect's unit "screens". Lane: graphics (`yard-trunk-lanes/graphics`).
Nothing committed. Paths are from the lane's `yard/` folder unless they start with `docs/` or `art-runs/`.

## What I wrote

- **`games/beast/art/screens.ts`**: delve's screens tool, made beast's, with scenes added.
  - A frame tagged `compose:<name>` goes to `final/gloss/screens/<name>-<w>x<h>.png`, with its figure mask in
    `screens/masks/`, at every size of `SIZE_GRID`.
  - A frame tagged `scene:<name>` goes to `final/gloss/scenes/<name>-<w>x<h>.png` at every size, with no mask: no part
    of the art check reads a scene's outline.
  - A `scene:<n>` whose value is a whole number is the client template's own tag (`facts.tsx` `place`: how many of a
    row scene's pictures are gone on from). The tool does not compose it.
  - `--out <folder>` names the folder that holds `screens/` and `scenes/`, as `final/gloss/` does.
  - `--scene` composes the frames that `--tag` or `--id` picks as scenes, so a build without `scene:` tags can prove
    the scene path.
  - Each folder keeps its own record (`screens.json`, `scenes.json`). A name the tool wrote before and does not write
    now is removed, and no other file is touched.
  - It prints the art check's readings: `screens` and `outline` on the screens, `scenes` on the scenes beside them.
  - It closes every browser and server it starts.
- **`games/beast/art/tsconfig.json`**: adds the DOM's types. `tsc -p games/beast/art` is clean, `tables.ts`
  included.
- **`docs/yard/beast/style/references.json`**:
  - LN29: `picked.screens`, the kept style's floor of strong colour on its own screens, 28.1%.
  - LN34: `accepted.scenes` carried from the first game (figure band at most 22.2% at 1024 wide, rising to 27.8% at
    2560), then `picked.scenes`, 4.48 hues at least.
  - No other part of the file changed. The old file is in my scratch as `references.before.json`.

## Proof on the template's build

The build is the architect's (`packages/shell/dist/beast`, index.html 7338…). I did not rebuild it. Logs and pictures
are in my scratch, `yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-10-screens/`.

- `--list`: 108 frames, 0 tagged `compose:`, 0 tagged `scene:<name>`. The row scene's `scene:0` and `scene:1` are
  left out, as they should be.
- `--tag page:fight --limit 1 --out <scratch>/proof-a` (the architect's command): 5 screens, exit 0. The first
  `page:fight` frame is `intro`, the intro drawn over the fight page. Its outline reads 0.0 because the stage's figures
  stand under the intro panel. A frame whose stage is covered must not be tagged `compose:`.
- `--id fight-3 --out <scratch>/proof-b`: 5 screens of a fight, 4 figures each, exit 0. I laid the mask over the
  1440x900 photograph, and each figure's mask sits on its stand-in exactly (`proof-b-overlay.png`).
- `--tag intro --scene --out <scratch>/proof-c`: 15 scenes, 3 frames at 5 sizes, exit 0. They were read against the
  LN34 lines.
- The default run on this build says it has no `compose:` or `scene:` frame, exits 1 and writes nothing:
  `final/gloss/screens/` and `final/gloss/scenes/` are not made yet.
- `jobsOf` and `sceneOf`: a scratch probe checks the number rule, the proof picks, `--scene`, and one frame per name in
  each folder (`jobs-probe.ts`, passing).

The template's stand-ins fail every art line. This is expected for the template, but the client's frames have to clear
these lines on the final build:
- screens: 1.8 hues (the line is 3.83 at least), 3 to 5% strong colour (the floor is 28.1%), and an outline that fails
  (median difference 4.3 against 17.7);
- scenes: 1.6 to 1.9 hues (the line is 4.48 at least).

## For the integrator

- After the client tags its frames: add `"screens": "yard/games/beast/art/screens.ts"` to `art` in `game.json`. Run
  `node games/beast/art/screens.ts` on the build that `pnpm gfx` and `pnpm gfx:input` ran on. The gate runs the same
  command when the screens are not of the build it gates.
- `shape.tsx` needs no change. Its `SCENE_TAG = "scene"` is also the template's `scene:<n>`. The tool tells the two
  apart by the number rule. The template's `place` reads `scene:intro-1` as no step at all (`Number` gives NaN), so
  nothing breaks. If the integrator renames `SCENE_TAG`, the tool's `SCENE` constant must follow it.
- Tag the intro's frames `scene:intro-<n>` only, never `compose:`. Proof a shows why: the figures under the intro would
  give the outline check figures that cannot be seen.

## Asks

- **Filed, T7-style-screens-scenes** (to harness): `record.ts --style-screens` on a folder also counts the scenes
  beside it as screens (`readBatch(…, { screens: true })` reads the scenes folder next to it). Beast's floor was read on
  18 pictures, 16 screens and 2 scenes. The floor does not change (28.1% comes from a screen), so nothing here waits on
  the ask.

## Late notes

I read LN6 to LN44 at the start, at each append to my notes and before finishing. No row was added while I worked.
LN29 and LN34 are taken. LN12 is taken: nothing the tool or its records write names a real person, site or picture.
The other rows belong to other units or stages, as listed in my result.

## Done

- The screens tool, with scenes, proven on the template's build at all five sizes; its tsconfig; LN29's and LN34's
  records.

## Open

- The final screens and scenes in `art-runs/yard-beast/final/gloss/screens/` and `scenes/` do not exist yet. They come
  from the integrator's build once the frames unit tags `compose:` and `scene:` frames. The tool then writes them, and
  `art.screens` reads them.
