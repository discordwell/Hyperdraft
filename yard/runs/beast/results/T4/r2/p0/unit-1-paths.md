# T4 r2 p0 unit-1-paths: the core paths, proved first

Lane `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Two paths written, nothing committed:

- `yard/games/beast/test/helpers/paths-fixture.ts`
- `yard/games/beast/test/paths.test.ts`

## What I built

A fixture in the shape of `packages/sim/test/contract/herd.ts`. It uses the scaffold's pack and two throwaway modules
written only against core's mechanic contract. It imports neither the cage nor the pack.

- `box` is the defining module (`atZero: "stays"`). Its card words: `scare` (core `loseHp`, with the card as source),
  `slam` (appends a mark, then core `defeatEnemies(..., "caged")`), `draw` (core `drawCards`, counted), `loud` (noted
  only) and `prize` (core `hesitate`; the next turn's start adds hit-bonus stacks through `changeStacks`). Its enemy
  words: `call` (core `addEnemy`) and `tick`. Its turn's end: `press` or `hold`. `hold` costs health through `loseHp`.
- `bet` is the risk module. Its card word notes how many box marks stand. Its `cleared.say` copies the box's marks from
  that point on. It counts its own turn ends.
- Each module's `run.close` copies its fight state into the run, so a test can read both after the fight ends.
- The moth's one move is a hit plus a box `tick`. The caller's one move is a box `call`. The rooms are normal fights with
  no step: two moths, one moth, and one caller.

## The six paths: all pass on core as it stands

| Test | What it shows |
|---|---|
| path 1 | A card's `mech` word that calls `defeatEnemies` cages at once, in that play. The other thing stands, and the turn goes on (no turn end runs; `endTurn:*` and plays are still legal). |
| path 2 (G3, LN248) | The same card takes the room's last thing, and the fight is won in that play on turn 1 with no `endTurn` block. The risk module's `cleared.say` runs before both `run.close`s and reads the mark that `cardOp.apply` appended before the cage. It hears no turn-end events. Neither module's `turnEnd` runs. Both closes run once. |
| path 2, the order it rests on | The say runs inside `defeatEnemies`, so a mark appended after the cage is one it never reads. A planted box (`lateBox`) shows this. |
| path 3 | An enemy's word that calls `addEnemy` brings a thing in during the enemy turn. It does not act that turn (only the Caller's act is logged). It shows its intent in the state and on the screen, and the next enemy turn it hits. |
| path 4 | A held door's price through `loseHp` takes health past Block. The turn end's log has one `hp` event (cause `bleeding`), no `hit` and no `block`. Block before and after is the same. |
| path 5 | For a card `[box draw, core topdeck, box loud]`, the draw runs (2 cards), then the put-back pauses the card with `loud` not yet run and only `chooseCard:*` legal. After the choice, the chosen card is first in the window, and then `loud` runs with the card as its source. |
| path 6 | `hesitate` skips the whole move: no hit, and the box word inside the move does not run. At the next turn's start the defining module adds the stacks, and the thing's next hit is its base plus the stacks. |

`npx vitest run games/beast/test/paths.test.ts`: 7 passed, about 25 ms. `npx tsc -p games/beast --noEmit` shows no
error in either file. The game as a whole still fails to typecheck until the join, in other units' files, as the
architect said it would. No path failed, so I filed no ask to the harness.

## What the cage and the dare can lean on (units 2, 3, 6)

- **Append the mark before `defeatEnemies`.** Core runs the risk module's `cleared.say` inside `defeatEnemies`, before
  that call returns, so a mark appended after it is never judged. The architect's `TurnMark` order is the right one;
  the plant shows the wrong one failing.
- **A door in the middle of a turn that clears the room runs no turn end of either module.** The dare's `turnEnd`
  never hears that door, and its `cleared.say` gets an empty `heard`. `turnMarks` is the only way the dare learns of
  that door.
- **`hesitate` skips the whole move, operations of a module in it included.** So the Counting Man's count must be
  written by the cage at the turn's start, as LN249 and the architect decided.
- **An arrival in the enemy turn needs no `justIn`.** Core's enemy phase walks the uids it held when the turn began,
  so the arrival first acts on the next enemy turn. Rule 53 then shows its intent.
- **A hold price passed to `loseHp` with no `by` logs as cause `bleeding`.** The text game words it with the table's
  overTime status, if the game has one. Beast's table has none (Cornered, Starstruck, Counted), so it reads "lose N
  health".

## Kept from round 1

Nothing. Round 1 had no paths unit, and this unit's two files are new.

## Late notes

109 rows at my last read (LN6 to LN256), with none added while I worked. Taken: LN36 (path 1's Fright goes through
`loseHp` with the card as source, and the thing stays at 0), LN38 (`atZero: "stays"` and one
`defeatEnemies(..., "caged")` per door, proved on core), LN248 (path 2 proves the core path G3 needs, with its order
as a plant), LN249 (path 6 shows `hesitate` skips a module word inside the move, which is why the cage writes the
count), and LN12 (no real name or title word in the fixture). Every other row belongs to another unit or stage. The
result lists each one.

## Done

- Built the fixture and the seven tests. All pass on core as it stands.
- Showed with a plant that path 2's test catches the wrong mark order.

## Open

None of my own.

## Left

- Nothing in this unit. The architect gave it no deliberate break, and I filed no ask because no path failed.
