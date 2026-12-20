# T6 r3 p0 judge-buildable: notes

- Start. Read worker.md, the brief, the three reports (draft-1 Iron Haze, draft-2 Vigil, draft-codex Bell Brass),
  late notes LN257 to LN597 (169 rows). Lens: can it be built in this engine and proved by its checks.
- Governing rows for the lens: LN526 (code treatment, render script, measures, pick moves code + poses.json),
  LN527 (slice imports the kept look), LN329/LN369 (shell's cinema stage, Theatre renderer), L61, B5.27.
- The engine's 3D contract: `Cinema` in `yard/packages/shell/src/cinema/scene.tsx` (`makeCast(key)` gives
  `{root, animate(time, attack, hit)}`, `makeWorld(backdrop, title)` gives `{root, animate(time)}`, plus rim, key,
  accent colours); `makeStage(Cinema)` is every yard 3D game's Theatre (beast, delve, mothlight, stub-frame). Figures
  draw in an orthographic scene over a perspective sky scene. No frame pass, no pose name to the cast.
- draft-2 (Vigil): TypeScript, exports `makeCast`, `makeWorld`, `theatre.tsx` with `makeStage(vigil)`: the contract's
  shape. Its renders do not go through `makeStage`: `stage.ts` `expose` runs its own full-frame shader pass (rose rim
  from the depth silhouette, bloom, depth of field, haze strips at fixed screen places, vignette, grain). The shell
  has none of that. Rig poses are continuous (`pose(move, t, attack, hit)`), so the shell's attack and hit floats fit.
- draft-1 (Iron Haze): TypeScript, strict tsconfig of its own. Draws to a 2D canvas: one perspective camera for world
  and figures, then canvas blur, a per-pixel tone curve in JS (`airPrint`, getImageData), back-light as 2D gradients
  placed by a fixed lineup with per-figure special cases, shadow by canvas transform, rain strokes, grade. UI is
  canvas 2D too (`interface.ts`, `zine.ts`). `figure(id, pose)` builds a figure for one pose from `poses.json`
  (baked joint angles, 57 poses, written by `keyframes.py`); no `animate`. No Cinema plug.
- draft-codex (Bell Brass): plain JavaScript modules, no types. Figures are 3D, photographed to a 2D film and placed
  on a 2D canvas at hand-set places; the fight's ground and ledges are canvas 2D drawings in a fixed 1600 by 1000
  space; UI is HTML and CSS (`ui.js`, `style.css`). `makeWorld(act)` returns `{root, animate: () => {}}`; `forge.js`
  exports `light = {rim, key, accent, float}` in Cinema's field names. No Cinema plug, no pose data file.
- No ask covers the two gaps every draft meets in `makeStage`: the cast never learns the pose's name (so no pop,
  spin, grab, grind, land on the 3D stage), and there is no frame pass. `T6-cinema-colours` covers halo, flash and
  hemisphere colours and the dimming only.
- Opened every composed screen and scene of the three drafts at 1024 by 768 and at 2560 by 1440 (copies in the
  seat's scratch, `view/`). By eye: draft-1 first (the darkest and most of one piece), draft-2 second (rose sky and
  massive knight; lime Levy coats; Act 3 pale), draft-codex third (toy figures on a flat painted set).
- Art check run again here, in the lane: draft-1 `r3` PASS (pictures) and `r3/screens` PASS; draft-2 `render/final`
  PASS and `render/screens` PASS (`render/` itself reads 0 pictures: the pictures are one folder down); draft-codex
  `r3/screens` PASS, `r3/figures` FAIL on one fault, `busyness read nothing`: it has no place drawn alone. `r3`
  itself reads only the four contact sheets as its cast.
- Probe (the seat's scratch, `probe/`): each draft's cast and world drawn by the shell's own `world()` of
  `cinema/scene.tsx`, placed as `cinema/stage.tsx` places them, 1024 by 520, software GL, the browser slot held.
  draft-2 needed no adapter. draft-1 and draft-codex have no plug: I wrapped `figure()` and `makeFigure()` to one
  unit of height and scaled each world to the shell's sky camera (draft-1 by 5 over its framed height; draft-codex
  by one two-hundredth, its own camera being the shell's 53.13 degrees at z 1000).
  - Mean lightness and near-black share of the stage, draft's render against the shell's draw: draft-1 Act 1 33.7
    and 21% against 32.3 and 25%; Act 2 34.7 against 38.9; Act 3 30.3 against 40.4. draft-2 Act 1 35.3 and 12%
    against 29.7 and 26%; Act 2 36.0 against 29.6; Act 3 50.0 against 54.9. draft-codex Acts 1 to 3 about 30 to 36
    and 31% to 39% against 9.6 to 12.1 and 79% to 83%: its 3D world is a stair and two piers in a black void.
  - Meshes (one draw call each) and triangles: draft-2 worlds 532 to 2,871 meshes, figures 226 to 509; draft-1
    worlds 1,186 to 4,377, figures 124 to 310; draft-codex worlds 117 to 209, figures 145 to 383. Counted the same
    way, beast's world is 36 meshes and its figures 6 to 11; delve's world 4 and figures 8 to 9.
  - The shell adds its own motes in the look's accent, a glow behind each figure, a pale gold ring and flash on a hit.
  - draft-1 logs `THREE.Color: Unknown color 526f87` (and 657682, 486780): `haze()` is called with hex strings that
    lack `#` at seven places (camera.ts 72, 136, 138; places.ts 227; scenes.ts 124; world.ts 68, 166), so the haze
    colour never changes from white.
- Typecheck under the client's own options (a scratch tsconfig that extends `yard/games/only-skating/client/
  tsconfig.json`; `look/` is in no project today): draft-2 one error, the import `three/addons/...` (the same file
  by `three/examples/jsm/...` resolves); draft-1 107 errors in 12 files (index reads that may be undefined, type-only
  imports), clean only under its own looser `tsconfig.json`; draft-codex is JavaScript.
- No `Math.random`, network load or binary file in any look. draft-1 `r3` and draft-2 `render` carry a `.gitignore`
  of `*`; draft-codex `r3` does not.
- `StageFigure.feet` is a point for each figure, so figures on different levels (draft-codex's staging, the story's
  section 12) are the engine's already. The stage contract (`packages/shell/gfx/stage-contract.ts`: a replay draws
  the same twice, nothing moves without a beat, the 2D stage where WebGL2 is missing) is read on `makeStage`'s own
  probe, so a look plugged through `makeStage` is proved by it and a stage of the game's own would have to answer it.
- No check or target holds the 3D stage's frame cost.
- Rendered again with each draft's own script into the seat's scratch: draft-1 and draft-2, the Act 1 fight at 1024
  by 768 and the knight's attack, each identical pixel for pixel to the kept render. draft-codex's script refuses any
  folder but its own `r3`, so I did not run it; its seat's own compare found all 70 identical.
- Filed `T6-cinema-pose` and `T6-cinema-pass` (to harness). `T6-cinema-colours`, `T6-sandbox-render` and
  `T6-look-near` were filed by the draft seats and stand.
- Rank through the lens: draft-2, draft-1, draft-codex. By eye: draft-1, draft-2, draft-codex.
- Report written to `run/results/T6/r3/p0/judge-buildable.md`. Late notes read again before it: 169 rows, LN257 to
  LN597, each named once in the report. No browser or server of mine is left running.
