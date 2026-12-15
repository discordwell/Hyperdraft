# T7 r10 p0: unit-1-engine

The unit "engine" of the architect's plan (`run/results/T7/r10/p0/architect.md`), in the graphics lane. Paths are from
the lane's `yard/` folder. Nothing is committed; the integrator takes the files.

## What the unit delivers

- **`games/beast/client/engine.tsx`**: `engine: Engine<Shape>`, the template's engine over core's state, with no
  wrapper and no `pack` bridge. It re-exports `Model` and `Shape` from `shape.tsx`.
  - `legal`: every legal action of the pack, both end-turn keys included (`endTurn:press`, `endTurn:hold`).
  - `observe`: core's observation, with `turn`, `block`, `inCells`, `wonLast`, `owed` and `fallen` added.
    - `block`: each cell of the cage's run state. A cell's days are the plan's rows climbed since it was shut, plus
      `CageTuning.hundred` for a cell A Hundred Days shut.
    - `inCells`: the heads in his block, plus this fight's caught while the fight runs.
    - `fallen`: `fallenIn(run seed, act, plan row, case)` in a fight. Off a fight it is empty.
  - `name`: protocol `spokenName`, which reads the pack's `endTurnNames`. So each end is named by what it does: "End
    turn: hold the door (take 4)", "End turn: the cage bursts (1 gets out)", "End turn: shut the door on two", or plain
    "End turn" over an empty cage.
  - `schema`: core's `SCHEMA`. A round 1 save (the pen, `SCHEMA * 100 + 1`) is refused as stale and not migrated
    (decision 8 of the architect).
- **`games/beast/client/turn.tsx`**: `turnOf`, and `turnFrom`, which takes an observation already made.
  - `null` off a fight's player turn and during a pending choice.
  - `ends`: one `EndOffer` for each end the pack offers, `press` first. Each offer comes from core's `endTurnPlan`:
    - `does` and `takes` come from the cage's `shut`, `burst` and `held` events.
    - `caught` and `out` are everything in the cage, because nothing runs in as the turn ends.
    - `clears`, `hits` and the dares judged (`won`, `lost`, `owed`) come from the same plan.
  - `previews`: each legal play stepped on a copy, read through the cage's own view and his Block.
    - `runsIn` is the things in the cage after the play that were not in it before, in run-in order.
    - A play that ends the fight has no preview, because no cage is left to read.
  - `played`: core's `turnState.out`.
  - `chalk`: `CageView.chalk` once the module carries it, and 0 until then.
- **`games/beast/client/slice.tsx`**: the template's slice without `dug`, with no `kept`. It keeps `healedBefore`.
  - The Rest room's sleep (`offDuty` rest at the map's either stop, LN125) opens the rest page with its heal.
  - A step that goes straight on through a heal opens it too.

## What was kept, and why

- The template's members are kept as they were: `fold`, `differ`, `shown`, `narrate`, `own`, `undoable`, `ended`,
  `closesChunk`, `marks`, `opening`, `seedIfOver` and `profiles`. Beast's state and keys are now the pack's, so nothing
  of round 1's door is needed:
  - its staging (`door:*` keys, `door` events, the door block in the log);
  - its `pack.route` and `pack.enter`;
  - its own names and lines.
- The template's `healedBefore` is kept, not round 1's `restOf`. The Rest room is now one stop of one thing or another,
  and its sleep is core's `offDuty` rest, which the template's `onStep` reads directly.

## Defect found and mended

- **The template's `legal` dropped every end of the turn whose payload is not `""`.** The cage's payloads are `press`
  and `hold`, so a fight had no end of the turn: the whole-game player would have refused every press, and the frames
  runner would have found no control for it. Beast's `legal` keeps every legal action. Regression test: `the ends of
  the turn > are the pack's own`. With the template's filter put back, the test fails.

## Tests

`games/beast/client/test/engine.test.tsx`, 17 tests, green
(`node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/engine.test.tsx`):

- **The ends of the turn:**
  - they are the pack's own keys: `press` always, and `hold` only while the cage is short;
  - each is named by what it does.
- **Each end's offer is what its press does.** The offer's door, price, caught, out, room cleared, dares and health lost
  are checked against the log and the state after the press, in four cases:
  - a shut on two chairs, with the played cards out until the turn ends;
  - a short cage held;
  - a short cage burst;
  - a dare met.
- **A card's preview is the cage and his Block after the play.** This is checked for every play at three points of the
  worked example's first turn (synthesis 11). The second Surprise! shows both moths running in.
- **A choice from the hand** (Read Me the Rules): `turn` is null and no end is offered while it waits.
- **LN155 and LN156's instance on the cage** (The Tenant, Hard, run seed 3919102971):
  - two Surprise! take the moth 4 past its nerve, and Put Up Bars leaves the cage 2 short;
  - both ends are offered with their prices: burst, or hold for 4;
  - Duck's preview shows the moth calmed back to its nerve, with the door then shutting (LN153);
  - after the burst, the moth is loose at half its nerve with no panic, out once and Cornered;
  - the next turn's press does nothing, so there is no second burst from Fright that had already landed (LN156 (1));
  - the sim's player then plays the fight on through this engine and wins it.
- **A save:** this build's save loads through the shell's `openEnvelope`, and round 1's is stale.
- **A new run** on each difficulty opens on a cold open, offering plays and a plain "End turn".
- **A run's keys** replay to the same final state. The run is played by the sim's player, holds the door once, and
  includes plays, both ends, a stop of the plan and a reward. Each step's fold ends on its view. On the reward page,
  `wonLast` is the fight won, and `inCells` counts the block once.
- **His block:**
  - the days are rows climbed, plus a hundred for A Hundred Days;
  - `inCells` counts the block, and the fight's caught while the fight runs.
- **The fallen:** they are `fallenIn`'s, by the plan's row, on 8 seeds' cold opens (people seen), and none are drawn off
  a fight.
- **The slice:** a Rest room's sleep opens the rest page with its heal, and the next step clears it.

The unit also owns `games/beast/client/test/rest-seen.test.tsx`. It is now typed on `BeastObs` without `dug`. It
reads `index.tsx`, the frames and the views, and when this unit finished `index.tsx` could not load: it imports
`gestures.tsx`, which the fight unit had not written yet. So the test is the integrator's to run once the client loads.

`tsc -p games/beast/client` and `tsc -p games/beast/client/test` report nothing on this unit's files.

## For the other units and the integrator

- **The row measure.** The engine and `art/fallen.ts` read one row measure: the stop's row plus one (the bible's row),
  and 0 off the plan. That is the cage port's `row()`, which a cell records. The fallen unit's file says the same.
- **A pending choice.** `turn` is null while a choice from the hand waits (the contract). A fight page that draws the
  cage's plate from `turn` alone loses it during Read Me the Rules' pause. The cage's view is still there at
  `obs.screen.mech.cage`, so drawing the plate from it keeps it steady (B5.13-resize, L100).
- No change to `shape.tsx` is asked.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A cell's days and the fallen's room read the plan's row as the bible numbers it (the stop's row plus one, 0 off the plan) | Core's row, from 0 | The cage chalks `Cell.row` by its port's `row()`, which is this measure, and `art/fallen.ts` documents the same | Change `planRow` in `engine.tsx` and `fallenIn`'s first rooms together |
| 2 | Days are counted within the act: rows now less the cell's row | Record the act on a cell (an ask to gameplay) | A `Cell` holds its row and no act, and the game has one act | File an ask to gameplay for `Cell.act` before Act 2 is built |
| 3 | A play that ends the fight has no preview | A preview that says it clears the room (a shape change) | After such a play no cage is left to read. The page shows the card as it is | Add `clears` to `PlayPreview` in `shape.tsx` and fill it in `previewsOf` |

## Late notes

The file was read at the start, at each append to the notes and before finishing. It held 115 rows each time, LN6 to
LN383. Rows taken here:

- **LN155 and LN156:** the instance test above.
- **LN152 and LN153:** the engine's part. Both ends are offered with their prices, and the fight past the burst plays on
  to a win. Duck's calm is in the preview before it is played.
- **LN171 and LN181:** the data. Each cell of his block carries its days, and the pages unit draws them.
- **LN116:** the engine keeps the pack's state and keys and has no `pack`, so the generated sweep enters every page
  from the pack.
- **LN186:** a round 1 save is refused, and the pinned build plays it.
- **LN208:** the observation carries the room's fallen from the game's data, and no rule reads them.

Every other row is another unit's or another stage's, as the result lists.

## Done and open

Done:

- `engine.tsx`, `turn.tsx` and `slice.tsx` are written to the contract.
- `test/engine.test.tsx` holds 17 tests, all green.
- `test/rest-seen.test.tsx` is ported.
- One defect is mended with a regression test: the template's filter dropped the cage's ends of the turn.

Open:

- `chalk` reads 0 until the gameplay lane's module carries `CageView.chalk` (ask T5-chalk-shown, not yet merged).
- `test/rest-seen.test.tsx` has not run here. It waits on the client loading (`gestures.tsx`).
