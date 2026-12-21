# T6 r3 p0 judge-buildable: can each treatment be built in this engine and proved by its checks

Judge of stage T6 (style) of `only-skating`, round 3, 2026-12-19. Paths are from the lane's root, or the run folder
(`run/`). A line number after a report's name is a line of that draft's report in `run/results/T6/r3/p0/`.

**Verdict, through this lens.** draft-2 (*Vigil*) first, draft-1 (*Iron Haze*) second, draft-codex (*Bell Brass*)
third.

**By eye alone** the order is draft-1, draft-2, draft-codex. The two orders differ for one reason: Iron Haze makes its
dark and its back-light on a 2D canvas after the 3D draw, which the engine's stage cannot do, and Vigil is written to
the engine's own plug and comes through it nearly as rendered.

## The engine a look has to fit

- **The plug.** A game's 3D stage is a `Cinema` handed to `makeStage` (`yard/packages/shell/src/cinema/scene.tsx`,
  `stage.tsx`): `makeCast(key)` gives `{root, animate(time, attack, hit)}`, `makeWorld(backdrop, title)` gives
  `{root, animate(time)}`, with three colours. Every 3D game in the yard plugs in this way (beast, delve, mothlight).
  The stage draws a sky scene through a perspective camera and the figures through an orthographic one, straight to
  the canvas. It has no pass over the frame, and it never tells the cast which pose a figure is in.
- **The proof.** The stage contract (`yard/packages/shell/gfx/stage-contract.ts`: a replay draws the same twice,
  nothing moves without a beat, the 2D stage draws where WebGL2 is missing) is read on `makeStage`'s own probe. A look
  plugged through `makeStage` is proved by it. A stage of the game's own would have to answer it itself.
- **The typecheck.** `yard/games/only-skating/look/` is in no TypeScript project today. Once the kept code moves under
  the client (LN526 point 6) it is read by `yard/games/only-skating/client/tsconfig.json`, the yard's strict options.
- **The art check** reads a batch by its file names: `char.<id>.<pose>`, `bg.<place>.<name>`, `screens/`, `scenes/`.

## What I ran

- Opened every composed screen and scene of the three drafts at 1024 by 768 and at 2560 by 1440.
- `pnpm yard art check` again, in the lane, on each draft's pictures and on its screens.
- **A probe.** Each draft's cast and world drawn by the shell's own `world()`, placed as `stage.tsx` places figures,
  at 1024 by 520 in software GL, with the browser slot held. No draft's frame pass ran. draft-2 needed no adapter.
  draft-1 and draft-codex have no plug, so I wrapped their figure builders to one unit of height and scaled each world
  to the shell's sky camera; their pictures from the probe are a floor, not a measure. The probe is in the seat's
  scratch folder (`probe/`).
- The client's typecheck on each TypeScript look, by a scratch project that extends the client's `tsconfig.json`.
- One screen and one figure rendered again with draft-1's and draft-2's own scripts, compared pixel for pixel.

## Side by side

| | draft-1 *Iron Haze* | draft-2 *Vigil* | draft-codex *Bell Brass* |
|---|---|---|---|
| Language | TypeScript | TypeScript | JavaScript, untyped |
| Plug to the shell's 3D stage | none | `theatre.tsx`: `makeStage(vigil)` | none |
| Cameras | one perspective camera of its own | the shell's two | figures photographed to flat films; the world on the shell's sky camera |
| Where the finish is made | on a 2D canvas after the draw | in the materials, and one shader pass over the frame | a 2D canvas painting in a fixed 1600 by 1000 space |
| How a figure moves | built again for each pose; no `animate` | one rig, `pose(move, time, attack, hit)` | built again for each pose |
| Poses as data | `poses.json`, 57 poses | tables in `poses.ts` | tables in `riders.js` and `foes.js` |
| Plates, hand, controls | canvas 2D | SVG and HTML strings | HTML and CSS |
| The client's typecheck | 107 errors in 12 files | 1 error | cannot be read |
| Drawn by the shell's stage | reads; Acts 2 and 3 come out lighter | reads as rendered, less its haze | a stair and two piers in a black void |
| Stage lightness, render then shell (Acts 1, 2, 3) | 33.7 to 32.3; 34.7 to 38.9; 30.3 to 40.4 | 35.3 to 29.7; 36.0 to 29.6; 50.0 to 54.9 | about 30 to 36, then 9.6 to 12.1 |
| Meshes in a fight (a draw call each) | 1,900 to 5,000 | 1,800 to 3,900 | 760 to 890 |
| Art check, pictures | pass | pass (`render/final`) | fails one part (`r3/figures`) |
| Art check, screens, scenes, outline | pass | pass | pass |
| Renders again the same | yes, 2 of 2 tried | yes, 2 of 2 tried | by its seat's compare, 70 of 70 |
| Render folder ignored by git | yes | yes | no |

Counted the same way, beast's fight is about 60 meshes (world 36, figures 6 to 11) and delve's about 30.

## draft-2, *Vigil*: first

It is the only treatment written to the engine. The probe drew its Act 1 through `world()` with nothing added: the
stair, the rose sky, the cathedral and the three figures stand where its own render has them, and the knight keeps a
rose rim from its material alone.

**Take.**
- The plug and the camera pair (draft-2 line 12; `look/draft-2/theatre.tsx`; `look/draft-2/stage.ts` lines 5 to 9).
  It is beast's `client/skin` in shape: `cast.ts`, `world.ts`, `theatre.tsx`.
- The rig (`look/draft-2/cast.ts` line 305; `poses.ts`). `animate(time, attack, hit)` is a pure function of its
  arguments, so a replay draws the same twice, and attack and hit blend as the shell's floats ask. The probe's blow
  frame showed her popped with the board tilted.
- The key table and the plain stand-in (`cast.ts` lines 24 to 28 and 119; draft-2 line 257). The game's own keys
  (`hero`, `trooper`, `sergeant`, `knight`, `lord`, `brute`, `cook`) reach a figure, and a key it has not built draws a
  plain figure in place of throwing. A throw sends the whole stage to its 2D fallback.
- Plates, intents, hand, Energy, End turn and the run page as SVG and HTML (draft-2 lines 28 to 30; `ui.ts`, `map.ts`):
  the nearest of the three to the client's React page.
- The render script's layout (`final/`, `screens/`, `screens/masks/`, `scenes/`) and its `.gitignore` (draft-2 line 14).

**Drop, or mend at the pick.**
- The frame pass as the carrier of the look (`stage.ts` `expose`, line 42 on: rim from the depth silhouette, bloom,
  blur, haze strips at fixed places on the screen, vignette, grain). The shell cannot run it. Drawn without it Acts 1
  and 2 are darker by about 6 and lose the haze bank; that is still inside grimdark, so the look survives. draft-2
  line 258 names only the shell's fixed colours (`T6-cinema-colours`); the pass is the larger gap (ask
  `T6-cinema-pass`, filed here).
- The import `three/addons/geometries/RoundedBoxGeometry.js` (`materials.ts` line 2): the one error under the client's
  options. The same file by `three/examples/jsm/...` resolves. draft-2 line 55 calls the typecheck clean; it is clean
  under the options its seat used.
- The count of meshes: about 60 times beast's. The world's solids share a small library of materials, so they merge
  to a few dozen draws; a figure merges by joint.
- Act 3 at a lightness of 50, the palest fight of the three drafts, in its render and in the shell alike (LN518).
- The Levy's lime coat (draft-2 line 252).

## draft-1, *Iron Haze*: second

The best finish to the eye, and its code is the farthest of the two TypeScript looks from the engine.

**Take.**
- The finish as the eye's target: dark, cold, lit from behind (draft-1 lines 33 to 35). Three parts of it the engine
  can draw as they are: the haze written into every material (`look/draft-1/iron.ts` lines 48 to 51), the rim term in
  the same shader, and the 3D places, which the probe drew whole (the cathedral, the rose window, the wrecked tank,
  the dome's ribs). The back-light behind each figure has a ready carrier too: the shell already draws a glow behind
  every figure, and `T6-cinema-colours` asks that a look set its colour.
- The Unbending as colossi built into Act 1's place (draft-1 lines 37 to 38): world geometry, free in the engine.
- `poses.json` and `keyframes.py` (draft-1 line 17): 57 poses as data, the shape LN526 point 6 asks the pick to write.
- The render script's page contract, `window.__look.jobs()` and `draw(id)` (draft-1 line 18, and its ask at line 74),
  and its file names, which are the art check's own: `r3` and `r3/screens` read with no path changed.
- The glaive, as weapon and as intent token (draft-1 lines 38 to 39).

**Drop.**
- The 2D finish (`look/draft-1/camera.ts`: `airPrint` line 31, a tone curve run in JavaScript over every pixel;
  `grade` line 54; `rain` line 157; `backlight` line 172; `lightCast` line 211). The back-light is placed by a fixed
  lineup with a special case for each figure id, so it fits these three fights and no other. Without these passes the
  shell drew Acts 2 and 3 lighter by 4 and 10.
- The document's split (`docs/yard/only-skating/style/draft-1.md` section 6): it lists the rain and the shafts as
  three-dimensional and the UI as "canvas and SVG". The rain, the figures' back-light and their shadows are canvas
  strokes and gradients, and the look holds no SVG at all.
- The canvas UI and run page (`interface.ts`, `zine.ts`). Their path strings carry over; their text and layout do not.
- `figure(id, pose)` as the rig (`cast.ts` line 254): it builds the figure anew for each pose, some parts from the
  pose's own joint places, so it cannot blend. A key it does not know throws.
- Its own `tsconfig.json`, looser than the client's: clean there, 107 errors under the client's.
- A defect to mend before any reuse: `haze()` is called with a hex string that lacks `#` at seven places (`camera.ts`
  lines 72, 136, 138; `places.ts` line 227; `scenes.ts` line 124; `world.ts` lines 68, 166). three.js logs
  `THREE.Color: Unknown color` and leaves the colour white, so no haze in the renders has the colour its code names.
- Two uniforms shared by every material and switched between passes (`masonry`, `air`): one frame of the engine has
  no place to switch them.

## draft-codex, *Bell Brass*: third

Its screens pass the art check, but what the screens show is mostly a painting. The probe drew its Act 1 world as a
stair, a bell and two piers in black, 79% of the stage near-black: the sky, the windows, the pools of light, the
ledges the figures stand on and the floor are canvas drawings at fixed pixel places (`look/draft-codex/world.js`,
`scenery` line 97 and `landing` line 362), matched by hand to one lineup an act (`fights`, line 411).

**Take.**
- Two habits that cost nothing: its world is built for the shell's own sky camera (`world.js` line 102), and its
  light is named as the plug names it (`forge.js` line 10).
- `photograph` (`look/draft-codex/studio.js` line 25): a 3D figure in a pose made into a flat film. It is a route to
  the `char.<id>.<pose>` pictures the art check and the 2D fallback stage read, from the kept look's own rig.
- The HUD as HTML and CSS with the line's read-out on it (draft-codex lines 17 to 18; `ui.js` lines 52 to 64).
- Figures on different levels (`fights`). The engine has this already: `StageFigure.feet` is a point for each
  figure. The ledge under the feet must then be world geometry, not paint.
- The renderer's closed route (draft-codex lines 56 to 60) and the proof that its own script reproduces every picture
  (lines 96 to 97).

**Drop.**
- The painted world, and JavaScript: it would be ported before the client could import it.
- Its file names (`fight-act1-1024x768.png`) and its lack of a place drawn alone. The art check's `busyness` reads
  nothing on it, which is its one failing part; draft-codex line 36 puts the failure on coverage.
- draft-codex line 16 names tarnished yellow brass as the lead hue. The art check reads its cast as led by azure.
- Its render folder is not ignored by git (draft-codex lines 123 to 124).

## What no draft can do yet

- **Her tricks on the 3D stage.** `makeStage` hands the cast time, attack and hit, never the pose's name. Every trick
  is then one blend into `attack`, raised by its lift: no pop, spin, grab, grind or land, where LN331 sends the played
  card's slug as the pose and LN523 asks a pose for each kind. Filed: `T6-cinema-pose` (harness).
- **A finish over the frame.** Filed: `T6-cinema-pass` (harness). If it is declined, the kept look bakes its finish
  into its materials and its renders are made again without the pass.
- **The shell's own colours** over every look: motes in the look's accent, a glow behind each figure, a pale gold ring
  and flash on a hit. The probe shows them on all three. Already filed by draft-2: `T6-cinema-colours`.
- **The catalog's names.** The kept finals are `char.player`, `char.trooper`, `char.brute`, `bg.city`, `bg.front`,
  `bg.dome`. No draft's batch uses all of them: draft-codex is nearest for the cast, draft-1 for the places.
- **Frame cost.** No check or target holds the 3D stage's cost a frame. I counted draw calls; I did not time frames,
  since software GL's times say little.
- The stage's two band checks read round 1's kept `hot-rose` and fail on its picture count at this base, as each
  draft reports; the pick's own finals replace them.

## Done

- The three treatments ranked through the lens, each with what to take and what to drop, by line.
- Every composed screen and scene opened at both sizes; the art check run again; each look drawn by the shell's own
  stage; the client's typecheck run on the two TypeScript looks; two renders of draft-1 and of draft-2 reproduced.
- Two asks filed to the harness: `T6-cinema-pose`, `T6-cinema-pass`.

## Open

1. No treatment can show her trick poses on the shell's 3D stage until `T6-cinema-pose` is answered.
2. The kept look's finish over the frame has no place in the shell's stage until `T6-cinema-pass` is answered, or
   the look bakes it in.
3. draft-1 and draft-2 draw 1,800 to 5,000 meshes a fight where beast draws about 60, and nothing measures the cost.
4. The probe's pictures of draft-1 and draft-codex rest on my adapters: their framing is near, not exact.
5. I did not run draft-codex's render script: it writes only into its own `r3`, which is not mine to write.

## Late notes

Read at the start, at each append to my notes and before this report: 169 rows, LN257 to LN597.

| Row | Status | How, or why |
|---|---|---|
| LN526 | taken | The row this lens reads by: code under `look/` with no binary (checked), a render script on the SOFTWARE flags (read, and two shots made again), the art check's measures (run again), and what the pick must move (the plug) |
| LN331 | taken | Read as the engine's contract: the played card's slug is the pose; the shell's 3D stage never hands it to the cast (`T6-cinema-pose`) |
| LN369 | taken | Read as the engine's contract: the shell's 3D route and its 2D fallback are what each look was held to |
| LN492 | taken | The probe and the renders ran on the Mac in the browser slot; nothing on Boat was touched |
| LN518 | taken | Stage lightness measured on each draft's render and on the shell's draw of it; draft-2's Act 3 named as pale |
| LN523 | taken | Every kind of trick's pose must reach the stage, not one: the ground of `T6-cinema-pose` |
| LN527 | taken | Each treatment judged as the code the slice's client will import |

Not mine, by lens or by the stage each is placed at:

- The rows the referee and the other judges read at this stage, outside this lens: LN258, LN266, LN267, LN269, LN271,
  LN272, LN281, LN519, LN520, LN524, LN553.
- T0's: LN257. T1's research: LN259, LN260, LN261, LN265, LN270, LN273, LN274, LN525, LN541.
- T2's story and words: LN262, LN264, LN268, LN494, LN505, LN506, LN534, LN535, LN543, LN564, LN567, LN577, LN578,
  LN579, LN580, LN592.
- T3's mechanic: LN263, LN315 to LN327, LN497 to LN502, LN507, LN509 to LN515, LN521, LN522, LN529 to LN533, LN538,
  LN540, LN542, LN544, LN545, LN546, LN551, LN552, LN558 to LN563, LN565, LN566, LN568, LN569, LN572, LN573, LN574,
  LN576, LN581 to LN590, LN594, LN597.
- T4's pack: LN344, LN345, LN495, LN547 to LN550. T5's tuning: LN346 to LN353, LN373, LN557, LN571, LN575, LN591.
- T7's slice: LN282, LN314, LN329, LN343, LN358, LN372, LN404, LN496, LN503, LN508, LN528, LN536, LN537, LN539,
  LN554, LN555, LN556, LN593, LN596.
- Later stages': LN283 (A4), LN361 and LN393 (A1), LN391 and LN504 (A3), LN392, LN396 and LN398 (A6), LN397 (F3),
  LN406 (G2), LN407 (G1), LN410 (J2).
- The draft seats', each of which drove Codex itself; I drew nothing: LN493, LN517.
- Directions to the session: LN516, LN570, LN595.
