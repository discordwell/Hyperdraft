# T7 r1 p0: unit-1-engine

Stage T7 (the slice) of `delve`, round 1, the architect's unit "engine". Lane: graphics (`yard-trunk-lanes/graphics`).
Paths below are from the lane's `yard/` folder. Nothing is committed: the integrator commits.

## What was done

Four files, built to `games/delve/client/shape.tsx` with no change to it:

- **`games/delve/client/engine.tsx`**: `engine: Engine<Shape>` over `DelveState = { inner, row }`, as the bench fixture
  wraps the chassis.
  - In a fight's turn, `legal` offers each lay the pack takes (`lay:<uid>@<at>`), a lift for each laid card, and `work`.
    The pack's `endTurn` keys are never offered there, and `step` refuses them. Every other key is the pack's own.
  - `work` is core `step` with `endTurn` and `payloadOf(row)`. Its log ends with the clearing `RowEvent`. A lay or a lift
    logs one `RowEvent` in a `row` block.
  - `fold` sets the row on a `RowEvent` and counts the course's `fired` events. Every other event folds into `inner`
    with `statusTableOf(game)`, which closes T4-fold-client.
  - `shown` passes the pack's blocks through `playerEvents` together, then the row's blocks.
  - `marks` returns `coreMarks`, plus one `play` mark for each card a Work fires, set before the fight's `fought` mark
    (LN25). `opening` is `coreOpening(first.inner)`.
  - `pack.route` turns the pack's `endTurn:<row>` into lifts of what is laid, a lay for each pair, and `work`.
  - `name`: "Lay Cairn on block 1", "Lift Cairn off block 1", and the Work by `turn.work.name`. Every other action
    takes its protocol name. `narrate` gives the protocol's lines plus "You lay Cairn on block 1." and
    "You lift Cairn off block 1.".
  - `own` and `undoable`: a lay and a lift. `schema` is `SCHEMA * 100 + 2`.
- **`games/delve/client/turn.tsx`**: `turnOf: TurnOf`, plus `waits`, `withCard` and `takes`, which the engine uses.
  - A spot is legal when the pack takes `endTurn:` with that card added to the sorted row. Its `why` is the step's
    `rejected.why`: the course's own words ("Cairn is already on block 1", Hard's Rubble refused).
  - `widths` comes from the course's row view, and from `cardWidth` for a card the course never lays.
  - `fires` is `forecast`. `after` is `forecastWork(...).after` as `observe` shows it: Wren's and each foe's health and
    Guard, `down`, `won`, and the noise.
  - `work.name` is `rowName` with each card's plain name ("Work: Cairn on 1, Drystone Wall on 2").
- **`games/delve/client/slice.tsx`**: `aim` and `drop`. `onStep` keeps `dug` through `grid.tsx`'s `dugOf` and clears
  the pick. `onSettle` drops a pick whose card is no longer a hand card not yet laid, or when no turn is open. `cancel`
  drops the pick, and `kept` writes `dug`.
- **`games/delve/client/test/engine.test.tsx`**: 7 tests, green in 1.4 s, run with
  `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/engine.test.tsx`:
  - a foe that comes in keeps `rise` and `ravenous`, and the fold ends on the state's view (T4-fold-client);
  - a fight's start holds delve's statuses on Wren and every foe;
  - keys from a new run (two lays, a lift, Works, a reward) replay to the same state, and every step's fold ends on
    `present(after)`;
  - a whole run on Regular and on Hard by the sim's greedy player through `pack.route`: every step folds to its
    state's view, and the keys replay to the same state;
  - a Work fires exactly its forecast (`fired` equals `turn.fires.length`), `after.won` matches the step, and each laid
    card is a play mark before `fought`;
  - every lay offered is a row the pack takes, every refused spot has the course's words, and Rubble's spots name
    Rubble;
  - the pack's own row, once routed, reaches the pack's state, with a card already laid lifted first.

**Proof.**

- With `fold` changed back to the template's (no status table), three of the tests fail. The arrival and the fight's
  start get only the classic four statuses, and the replay reports "the presented encounter differ".
- A soak that is not kept played 16 whole runs: Regular and Hard, `as-decided` and `ring-and-a-half`, seeds 1 to 4.
  Every step folded to its state's view, and a step with its observe took at most 7 ms.
- `tsc -p games/delve/client` is clean on my four files. The errors left are in other units' files, which are still in
  progress.

**Asks.** T4-fold-client is answered with `pnpm yard ask --answer` (closed by unit-1-engine).

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The Work's name uses plain card names ("Work: Cairn on 1") | The pack's action names ("Cairn+ #7") through core `endTurnNames` | WORDS.md rule 7: no id reaches the player. `shape.tsx` gives the same example. | Use `endTurnNames` in `turn.tsx`'s `work.name` |
| An inner step that empties a laid row logs the clearing `RowEvent` | Only a Work's log has one | Without it the replay's row and the state's row differ. No inner action exists in delve's fight turn today. | Drop `cleared` in `engine.tsx` `stepOf` |
| `own` also counts the template's inner choice answers | A lay and a lift only (the architect's line) | Delve has no choices, so this is the same today. It is the template's rule if a choice ever comes. | Remove `OWN` |
| The whole-run test plays the sim's greedy player through `loops/player.ts` | A row player written in the test | That is how the whole-game loop plays the engine, so `pack.route` is tested on its real caller | Replace `playUntil` |

## Open

- Course numbers (wall health, the seam, built things) change when a Work settles, not cue by cue. `fold` counts only
  `fired`, because a course event names no block. This is the architect's open item: a looker may see a pop.

## Left

- Recipe steps 5 to 9 and the gate (`pnpm gfx`, `pnpm gfx:input`, the screens, `pnpm yard check --stage T7`) are the
  integrator's.
- Other units' files still fail `tsc` against the contract while they are being written.
- No loop runs the client's tests yet (ask T7-client-tests, to the harness).

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN35, with no new rows.

- **LN25**: taken. `marks` and `opening` are kept, and the plays come from the row.
- **LN31**: taken for part (2), T4-fold-client answered. Parts (1) and (3) belong to the packet and fight units.
- **LN34**: taken for my strings (lay, lift, the Work's name, the log lines, the refusal fallback). Each is a whole plain
  sentence with no ids.
- **LN17**: taken. The engine plays the pack through the shell's contract and the pack's own legality, with no hand
  play in place of the harness.
- Every other row belongs to another stage or unit (see the result).
