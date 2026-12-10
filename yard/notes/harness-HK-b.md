# Harness unit HK-B: the built art route

The owner asked for the second game to look like a block world, with figures built of cubes and rendered, not painted
(BRIEF 5.25). The harness had one art route, painting through the image tool. This unit adds a second one, beside it,
for any game whose style is built, and names no game. Branch `yard-hk-b`; progress log `harness-HK-b.notes.md`.

## The route

The raster route (shown to the judges as M) is the route. All three judges put it first (3, 2, 1 points a place: M 9,
R 5, K 4), and it also has the cheapest upkeep: Node alone, no Blender, no browser and no GPU, the same bytes from the
same inputs, under a second a figure picture at its final size on this machine at a load of 20 (measured: 9 figure
pictures 5 s, beside the 13 s the finals step takes for the whole batch either way). The best look and the
best upkeep are the same route, so there was nothing to trade.

From the others, as the judges named: R's acting for the miner (an idle at rest with the pick low in both hands, the
pick fully overhead in the attack, a whole-body recoil in the hit with the square-eyed "o" face kept), R's lunge
stretched flat with the legs reaching, R's slung pick in the walk and R's glowing six-block row on the ground; K's
glowing seams through the boss, K's three-tick mouth, a slam that lands with stone flying, and K's staging of the three
together on the hillside (`hk-b-proof/composite-1920x1080.png`). The other two prototypes stay as notes: their
`notes.md` (the report the session would not let them write) and `sheet.png`.

What a cast of thirty with four poses costs on this route: modelling, about 25 agent-minutes a figure with its poses
(the prototypes' logs), so about twelve agent-hours; rendering, 120 figure pictures in a minute or two and a place in
about five seconds. Nothing from the image plan.

Blender, for the record: the bare app binary hangs because the app still carries the quarantine flag. An APFS clone of
the app with the flag removed runs headless (`<clone>/Contents/MacOS/Blender -b --factory-startup --version`: exit 0,
under a second, run under `perl -e 'alarm 90'`, since this machine has no `timeout`). The blender prototype's
`find-blender.sh`, in this branch's history, makes the clone. The route does not need it.

## What was built

| Where | What |
|---|---|
| `yard/tools/art/built/` | The route: `model.ts` (the model format, written at its head), `render.ts` (the renderer, with the footing it reads under a figure), `look.ts` (a style's look and the scene format), `build.ts` (`pnpm art:build`), `record.ts`, `png.ts`, `image.ts`, `plant.ts` (planted batches), `built.test.ts` |
| `yard/tools/art/built/example/` | The winning prototype's five subjects in the route's format, with the grafts: miner, prowler, boss, a night hillside, a card |
| `yard/tools/art/finals.ts` | `makeFinals` takes heights and feet from the built route; `finishOfKind` shared; nothing else changed |
| `yard/tools/art/finals.py` | `sheet --hero` (it named the first game's hero) |
| `yard/tools/art/catalog.ts`, `yard/harness/cmd/art-topup.ts` | A built style gets no image jobs and its top-up renders |
| `yard/tools/art/check/` | The built part: `built.py` (the pixels), `built.ts` (the facts), `rules.ts` `built`, read in `check.ts` and `batch.ts` |
| `yard/harness/checks/art/built.check.ts`, `yard/harness/plants/art/built-*.plant.ts` | The gate `art.built` (G1, G3, F1) and its three plants |
| `yard/harness/stages/`, `yard/harness/brief/` | The style stage, the cast stage, the art batch and the slice; the art duties; a fifth art looker |
| `docs/yard/harness/DESIGN.md` section 7 | The route, the line on what belongs to one game, the check |

A built style is a folder, `yard/games/<id>/art/built/<style>/`: `look.json`, `palette.vox`, `figures/<id>.vox`,
`scenes/<file>.scene`. `pnpm art:build --game <id>` renders each picture the catalog plans and each one more the folder
models into `raw/<style>`, writes a cut-out's render as its matte, and runs the finals tool on the game's own table. The
finals are what painting gives: the same keys and poses, one canvas a character with the feet on the baseline and the
anchor, the manifest, the finals folder the client reads and a freeze copies. A figure renders at its final size (the
hero's idle sets the scale), so nothing is resampled; its height is its model's unless the art tables state one; its
feet come from the model. A figure shown facing left renders mirrored with its light, so its face stays lit (a test
holds the left render to the right one's mirror). Only what changed renders: each raw picture's hash is in
`raw/<style>/built.json`, and the raw folder, the finals and the record converge on the models.

## The art check on built pictures

Measured on the three prototypes' pictures and the example's, against the first game's references
(`hk-b-proof/art-check-refs.txt` holds the proof game's):

| Measure | On a built picture |
|---|---|
| Hue spread | Means something: it reads the palette (K 0.1%, M 4.2%, R 4.1%, the example 3.8% red plus orange, all led by azure) |
| Vibrancy | Means something: K's strong colour (20.1%) and R's chroma (14.9) fall under the first game's lines, M's pass |
| Busyness | Reads, but needs a new line: a block ground's edges are regular (K 1.0%, M 2.9%, R 2.0%, the example 5.0% in the figure band, against a painted 6.6%), so its line is a built screen the owner accepts |
| Coverage | Means the same: a key with a picture of its own |
| Consistency | Its matte faults cannot happen to a render, and its baseline always holds (the finals stand the lowest pixel there), so it cannot see a figure float: a new line |
| Likeness | Means nothing for a built cast: it found a face only in M's miner's skin blocks, none in K's or R's miner, none in any beast or boss: a new line |

The new line is the built part (`art.built`, a gate): a figure off its baseline (a loose tool or tail reaching below
its feet, read from the model, which the finals would stand on the baseline: the figure floats), a pose that is its
idle again (under a twentieth of the idle's figure changed; a walk's passing frame changes 13%), and two figures that
are one model with its colours swapped (silhouettes overlapping at least 0.9 and one colour layout at least 0.5; a
recolour reads 1.0 and 0.85 to 0.96, figures built apart at most 0.68 and 0.07). Plants: `art.built-off-baseline`,
`art.built-idle-again`, `art.built-recolour`, each caught (`tools/art/check/built.test.ts`). A painted style's finals
are passed with nothing read, saying so.

## Defects found, each with its test

- The winning prototype's miner idle held its pick below its feet: the finals stood the blade on the baseline and the
  miner floated 117 px. The built part found it; the model is fixed; `art.built-off-baseline` puts the pose back.
- A figure renamed or removed left its pictures in the raw folder, the finals and the record, and the check went
  looking for a model that no longer exists. Fixed; a test in `built.test.ts` fails with the fix taken out.
- The example's figure was first named after a live game's id, which the live-games lint fails. Renamed.

## The proof

In a scratch repository made by `git archive` of this branch (its own git and a stand-in lanes config, so nothing of
the shared repository was touched), `yard new` made a game, `cubeproof`. The example's models went into its
`art/built/cubes/` (the prowler as the scaffold's enemy, the boss stated at 1.75 of the hero's height). `pnpm
art:build` rendered 15 pictures from nothing in 26 s, then 4 changed scenes with 15 unchanged. The art check read the
finals: the built part passed (13 figure pictures, 10 poses, 3 pairs); the colour parts read nothing with no references
(as for any game before its style stage) and passed against the first game's. `yard check --check art.built` passed
with 26 things examined. The scaffold's client, copied as the slice's recipe says and wired to the finals, built, and
a fight placed through its test hooks was photographed at 1440x900 and 1024x768 (`hk-b-proof/fight-*.png`). I read
both: the miner stands on the hillside facing right, the prowlers face him with their intents above, every foot on the
stage's ground line, no page error. At 1024x768 the second prowler's tail runs off the right edge (see below).

## The first game

Its art check reads the same: `pnpm yard art check --game four-dollars` on its kept finals at the trunk's head and at
this head prints the same 36 lines (the same verdict on that art run). The built part is not asked of a painted batch,
`art.built` passes the first game's finals with nothing read, and measure.py is unchanged, so its references are not
stale. `pnpm game --game four-dollars --workers 2` passes all 38 steps at this head (280 s).

## The finish

Typechecks clean: `tools/art`, `tools/art/check`, `harness`. The art tools' tests 69 pass; the art check's 58 pass
and 12 skip (those read the first game's pictures). Run on those pictures, 67 pass and the same 3 fail as at the
trunk's head on the same art run, so the 3 are not this unit's. The briefs suite 74 pass. The trunk has not moved
since the branch.

## Where a merge meets the other units

`yard-hj` touches `docs/yard/harness/DESIGN.md` (sections 2.2 and 5, this unit section 7) and `yard/package.json`
(another script line); `yard-hj-b` touches `yard/package.json` (another line). `git merge-tree` merges both cleanly.
`yard-hi-a` and `yard-hi-b` have nothing past the trunk. This unit's edits to `harness/brief/roles.ts` (the four art
duties) and `brief/cast.ts` (one art looker lens) sit apart from the FIX duty those units touch.

## Open

- The template client names a fight's backdrop `bg/<case>`, while the catalog names a case's plate `bg/case/<case>`:
  a game wiring its plates through the template has to map one to the other (the proof's client does).
- At 1024x768 a wide figure (the prowler) runs off the stage's right edge in the template's fight: the stage sizes an
  enemy by its height, not its width.
- The template's cards draw no picture, so the proof shows the card scene only in the finals.
- A built style's busyness line waits on a built screen the owner accepts (`record.ts --screens`).
