# T7 r1 p0: unit-2-engine (the engine unit)

Stage T7 (the slice) of `beast`, round 1. Lane: graphics (`yard-trunk-lanes/graphics`). My changes are uncommitted.
Paths are from the lane's `yard/` folder.

## What was done

I built the engine to the architect's contract (`games/beast/client/shape.tsx`). Four paths are mine:

- **`games/beast/client/turn.tsx`** exports `turnOf: TurnOf` and the helpers the engine uses (`waits`, `menuOf`,
  `inForce`, `planOf`, `previewsOf`, `turnFrom`).
  - `menu` is the pack's legal end-turn keys, in the pack's order.
  - `door` is the player's setting when the menu offers it, else the menu's first door.
  - `plans` come from core `endTurnPlan` for each offered door, read from its `mech` events: `ran`, `lured` and `held`
    by `about.foe`. `caught` is everything in the pen once the plan says `shut` or `locked`. `clears` is the plan's
    `closes`.
  - `previews` hold each legal play stepped on a copy: the pen's numbers and his Block after it, and nothing else. A
    card that draws shows nothing of what it would draw.
- **`games/beast/client/engine.tsx`** exports `engine: Engine<Shape>`.
  - `schema` is `SCHEMA * 100 + 1`.
  - `observe` gives the pack's observation, untouched, plus `door` and `turn`. The observation is made once and
    `turnFrom` reuses it.
  - `legal` in a fight turn: the pack's plays, `door:<d>` for each offered door other than the one in force, and one
    press, `endTurn:<door in force>`. Elsewhere it is the pack's legal list as it is.
  - `step` reads every key again against the state. A press whose door is not in force is refused.
  - A door event folds into nothing. `narrate` adds one line for a door step.
  - `undoable` and `own` both take the door step.
  - `pack.route` is described under "Choices made" below.
- **`games/beast/client/slice.tsx`** exports `slice: Slice<Shape>`. It is the template's slice with no dug rows and no
  `kept`. `restOf` opens the rest page when the player travels to a stop whose kind is a rest, with what it healed.
- **`games/beast/client/test/engine.test.tsx`** holds 16 tests, all passing.

**What the play disc says (`DoorPlan.name`, for the cold read).** This meets ask T4-door-heads on the screen. The ask
stays open for the text game.

| Case | Name |
|---|---|
| hold | "End turn: hold the door" |
| shut | "End turn: shut the door on two" (from words.ts `doorName`) |
| the lock, with either door | "End turn: the door locks on two" |
| a burst | "End turn: the pen bursts" |

The other new strings:

- The two door settings are named "Hold the door" and "Shut the door".
- A door step's log line is "You'll shut the door when you end the turn." or "You'll hold the door when you end the
  turn."

None of these strings names a real person, product or site.

**Tests** (`node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/engine.test.tsx`: 16
passed). `tsc` is clean on my four files in both `games/beast/client` and `games/beast/client/test`. What the tests
check:

- Each offered door's plan is what its press does: who runs, who is lured, caught and held, a burst, the lock, a
  cleared room, and the health lost when nothing is unknown. This holds on:
  - the worked example's first turn (synthesis 9: held, the moth runs in and is held; shut, it is caught alone);
  - a burst;
  - two caught at once;
  - the hundred days' lock;
  - a press that catches the last thing.
- Every preview on the worked example's first turn equals the pen and his Block after that play.
- A door step undoes, reveals nothing and folds to the same view.
- The press offered is always the door in force.
- `pack.route` makes the pack's turn by this engine's keys and reaches the same state:
  - for a shut that the pen offers only after the turn's plays;
  - for a hold played under the Hall Monitor's forced shut.
- A new run opens on Regular and on Hard with plays and the press.
- A t2 run's keys (plays, a door, presses, a stop, a reward) replay from `newRun` to the same final state, and each
  step's shown log folds to its state's view.
- A Rest stop opens the rest page with what it healed.

**Measured.** Over three t2 runs (335 steps), `engine.observe` took 2 ms a step on average and 9 ms at most, with
previews included.

## Defects found, each with a regression test

1. **The contract's door rule was a trap.** `shape.tsx` says that after every step that is not a door step, the door is
   "hold" again. So a player who set Shut and then played a card held the door at the press, with the switch flipped
   back behind his back.
   - The fix: a play keeps the player's setting while the pen still offers it. A setting the pen stops offering goes
     back to "hold". The press, and any step that leaves the turn, set the door back to "hold".
   - Tests: "keeps the player's setting through a play…" and "goes back to hold when a play leaves the pen nothing but
     the hold".
2. **A door step left the row's scenes standing.** Core passes a row's scenes only inside its own `step`, at the
   player's next action, and a door step never calls core. The slice counts scene pictures from 0 after every step, so
   a door set after the scene was gone through showed the scene again.
   - The fix: a door step passes the row's scenes, as any action of the player's does (`setDoor`).
   - Test: "passes the row's scenes, as any action of the player's does".

I took each fix out once and checked that its test fails, then restored the fix.

## Changes asked of `shape.tsx` (the integrator's)

- **`BeastState`'s comment.** Replace "After every step that is not a door step it is the pen's own, "hold"" with:
  "A play keeps the player's setting while the pen offers it. A setting the pen stops offering, the press, and any
  step that leaves the turn set it back to "hold"" (defect 1).
- **`DoorPlan.hits.unknown`.** Its comment says "a hidden intent". The engine sets it when any part of the hits cannot
  be known (core `PlanUnknown`: a hidden intent, or a card not yet seen), as core's `incoming.unknown` does. Change
  the comment to say so.

## Choices made

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The door survives the turn's plays (defect 1) | The contract's text: reset to "hold" after every step that is not a door step | The reset silently undoes a choice the player made. Any key script that is valid under the reset (a door step just before the press) is valid here too. | In `engine.tsx` `doorAfter`, return "hold" for every action |
| `pack.route` steps the keys through the engine as it routes. Before a press whose door is not in force it puts `door:<d>`, judged on the state the earlier keys leave. A door the pen does not offer is pressed as the door in force | The architect's rule: insert `door:<d>` judged on the state at the turn's start | A play can open the shut: at the turn's start the menu is `["hold"]`. A forced shut, and after S23 the lock, offer the shut alone, so `door:hold` would be illegal. The pack plays a hold there as that shut (test: Hall Monitor). | Route from the turn's start state |
| The lock and a burst name what the press does, not the door | `doorName` for every door | Synthesis 2.4: "the triangle names what it will do". A held press that bursts is not a hold. | `pressName` in `turn.tsx` |
| A Rest stop opens the rest page even when it heals 0 | Open the page only on a heal | The template opens it on every rest, and the rest page draws the plan under it, so it is not a page with one choice | `restOf` returns null when `heal === 0` |

## Open

Nothing of my own.

## Left

- The other units' files that were copied from the template still import `Shape`, `Model`, `Cell` and `Dug` from
  `engine.tsx`. These come from `shape.tsx` now, so `tsc -p games/beast/client` fails on those files until each unit
  lands. Getting the whole project clean is the integrator's.
- The two `shape.tsx` comment changes above.
- The module unit's mends (S21, S23 and the rest) are still in progress in the lane. My tests passed on the lane as it
  stands. Every plan test reads the plan against the press, so a mend changes no assertion except the worked example's
  facts (the moth runs in on turn one). The lock test passes whether or not S23 drops the hold.
- `pnpm gfx`, `pnpm gfx:input`, the gate and the cold read of the new strings are the integrator's.
