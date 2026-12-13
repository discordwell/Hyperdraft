# A1 r2 p0: fixer

Stage A1 (rules and engine) of `delve`, round 2, the fix round. I worked in the gameplay lane (`yard-trunk-lanes/gameplay`)
at 3953ef0b3, on top of the fix seat's uncommitted work, and left everything uncommitted for the stage's end. Paths are
from the lane's `yard/` folder. Scratch: `yard-trunk-lanes/delve/scratch/A1/r2/p0/fixer` (logs in `logs/`, tools in
`tools/`, a clone copy of the lane in `copy/`).

**In one line.** I mended the verifier's nine findings at their causes and added a test for each. 27 deliberate breaks
of the mended code are all caught. The gate passes 9 of 9 in the lane.

## What was done

1. **The pictures over a fight no longer come back on a lay or a lift** (finding 1). `client/slice.tsx` `onStep` keeps
   the count of pictures gone through when the step is the client's own staging (a lay or a lift). A lay or a lift
   keeps the pictures themselves (`DelveState.seam`, the core's row scenes), so the count stays with them. Every step
   of the pack's still starts its pictures from the first.
2. **The trader takes out only what the engine takes out** (finding 2). `client/views.tsx` `Trader` reads the
   removal row from the engine's legal `removeCard` actions and keeps no rule of its own. Hard's Rubble is never drawn
   for removal. Each price is a `costs` claim on gold, and each removal is also a `leaves` claim on its card.
   `client/facts.tsx` `where` places the deck's cards at the trader. The gate now holds the trader page to the engine's
   step: page.says-true read 110,049 claims, against 110,024 before.
3. **Tests press the panel's own CONTINUE and play two steps on one store** (finding 3). The tests call the scene
   panel's `onGo`, the handler its CONTINUE button runs. They read every picture in turn, with its place and its
   count. One test plays a pack step that comes to new pictures on a store that has already gone through earlier ones.
4. **The trader's heading says what is true now** (finding 4). `traderLine`:
   - after a removal: "Buy a card with gold.";
   - while the gold does not reach the removal: "Buy a card with gold. Taking one out of your deck costs N gold.";
   - otherwise the line as before.
5. **A rest's heal is said on whatever page it goes on to** (finding 5).
   - `restedOf` now reads the stops the step took (`throughRest`) instead of the `travel` key. So a rest passed on the
     way also counts, for example a trader's leave that goes through the bunk into the boss.
   - The heal is drawn on the run bar beside the health (`client/bar.tsx` `Rested`, "+N" with the sentence as its
     tooltip). It shows on the run page and on the fight a rest goes straight on to. The run page's own mark is gone,
     so the heal is said in one place.
   - A fight the run went straight on to through a rest opens with its name (`wentStraightOn`), because the player
     chose the rest, not the fight.
6. **The smaller missed breaks** (finding 6) are now held by tests. These cover the harder mark: its stops, its place,
   its tooltip and its glyph. They also cover the "here" mark, narrated lines, the scene pictures' stand-in, and the
   removal tooltip's price.
7. **The text game says a relic-only prize by the game's word** (finding 7). `packages/protocol/src/text.ts` `paySays`
   treats a pay with no gold and no "0 gold" clause as having no money clause.
8. **The measures are read again** (finding 8). See below.
9. **LN154 is reported** (finding 9). See below.

## Regression tests

| Test | Holds | Breaks caught |
|---|---|---|
| `client/test/map-run.test.tsx` "brings no picture back when a card is laid or lifted, and keeps the place of one not yet gone on from" | finding 1 | F1 |
| map-run "goes on through each picture in turn by the panel's own CONTINUE, its count saying how many, and leaves the page after the last" | finding 3 | V19, V28, V29 |
| map-run "plays a later step's pictures from the first, on the same store" | finding 3 | S03 |
| map-run "draws for her removal only the cards the engine takes out: never a Junk card that never leaves" | finding 2, and its claims held with the sweep's own `heldTo` | T1, T4, T5, T6, T7, V21 |
| map-run "says what she does now: after her removal only her sale, and with too little gold the removal's price" | finding 4 | T2 |
| map-run "draws the trader: each card she sells and each card the engine would take out, ..." (updated) | the heading while the removal is open | T3 |
| map-run "a rest > says what it mended on the run bar of whatever page it goes on to, until the next step" | finding 5 | S01, S04, R1, R2 |
| map-run "a rest > is said of the step that went through it alone, never of a later step of the act" | finding 5 | R3 |
| map-run "a rest > is said on the reward before it when the reward's choice goes through it into the act's last fight" | finding 5 | V11 |
| map-run "draws a narrated line said by no one, and a spoken line by its speaker" | finding 6 | S02 |
| map-run "stands in for each picture the run plays with no final as a story panel, never the missing box" | finding 6 | A01 |
| `client/test/run-page.test.tsx` "hangs Harder just under each harder stop still ahead, open or not, its tooltip saying what it pays, and none on a stop behind" | finding 6 | G03, G06, G07 |
| run-page "draws a harder stop by a glyph of its own, never a plain fight's" | finding 6 | G01 |
| run-page "marks the stop Wren stands on with her name" | finding 6 | G08 |
| `packages/protocol/test/game-words.test.ts` "says a prize of no money's relic by the game's word" | finding 7 | P07 |

**Breaks.** Each break changes one string in one file of a clone copy and runs the client's tests (or the protocol's).
The list is `tools/breaks.json`, run by `tools/breaks.py`, and the results are in `logs/breaks-results.jsonl`.

- **Caught: 27 of 27.** These are this round's 16 breaks (F1, S01, S03, S04, R1 to R3, T1 to T7, V21, P07) and the
  verifier's 11 other missed breaks.
- **R3 and T3** were missed at first. I sharpened two tests, and both are now caught.
- **The control** (a comment changed) was missed, as a control should be.

## The loop and the gate

- **Delve's client suite:** 13 files, 385 passed, 1 expected fail. The base had 372.
- **Fast tests** of `packages/protocol` and `games/delve/test`: 77 files pass.
- **Typecheck:** `tsc` of the client, its tests and the protocol is clean.
- **`pnpm yard check --stage A1 --game delve` in the lane:** every gate check passes (`logs/gate-1.log`):
  - content.board-ways: 390;
  - content.map-made: 1,500;
  - content.owner-numbers;
  - engine.player-text-words: 252;
  - engine.promise-examples: 34;
  - engine.text-from-data: 40;
  - fights.every-fight-ends: 1,119;
  - page.every-card-renders: 9,828;
  - page.says-true: 110,049.
- **`pnpm yard check --check mechanic.contract --game delve`:** pass (7).
- **Not run:** `pnpm game --game delve`. The brief keeps the whole-game loop for the integrator.

## The promises: rule, example, test

No rule, op or example changed this round. The table is round 1's, as fix.md gives it, and its tests pass at this
head. Promise 31 (the first choice) is also held by map-run's first-choice tests. Promise 34 is a todo, a whole-run
reading for A3.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 to 30, 32, 33 | as fix.md lists them | as fix.md lists them | `test/examples.test.ts` |
| 31 | none | none | `pack.test.ts` "promise 31", `map.test.ts`, client `map-run.test.tsx` |
| 34 | none | none | `pack.test.ts` "promise 34" (todo, A3) |

## The three measures

- **Sibling edges.** These are unchanged from round 1. `course.next` against `alone`, `course.full` against
  `course.width`, and `course.draw` against `course.first-hand` are each played by an example.
- **The second use against the first** (`stack.second-use`). fix.md had this wrong.
  - **What fix.md said:** `course.tier` fails from lake-iron (+12, then +10) and is left to A3.
  - **What holds at this head:**
    - `mechanics/course/tuning.ts` holds `magnitudePast` 12 and `digPast` 3 (round 1 fixer's mend).
    - From lake-iron, a second gained tier adds +12 M and +3 D, as the first does.
    - `work.test.ts` "promise 4" holds it.
    - `course.count`, `course.spike`, the Fold and Temper also hold.
  - Nothing is left for A3 on this measure.
- **The share that did nothing.** This is unchanged from round 1.
  - `fizzle.share` is null.
  - Round 1 counted it with a patched copy of `work.ts` over 12,576 Works: the tier lift fizzles 4.0%, and every other
    op is near 0.

## LN154: no soft lock

The rule is that no state an enemy can be driven into undoes the player's work every turn with no answer. Delve's
only holder is fights.every-fight-ends, which reads mostly Act 1. So I read all three acts:

- **The gate's reading** (strongest player, Hard, 200 runs): 1,119 fights, and every one ended.
- **The strongest player on Regular**, 100 runs (`logs/ends-regular-p4.json`):
  - 854 fights; none was long or cut, and the longest ran 22 turns;
  - 90 runs reached Act 2, but none won Act 2's boss (0 of 43), so no run reached Act 3.
- **Act 3, carried in** (`tools/act3.ts`, `logs/act3.log`):
  - Each of 10 runs that reached Act 2's boss was carried, on its deck and relics at full health, into every one of
    Act 3's 6 fights.
  - All 60 fights ended; the longest ran 23 turns.
  - This includes the two fights of menders that rebuild walls: A Mender at the Wall and The Menders' Yard.
  - No fight was cut or ran past 25 turns, so no five-times-wide replay was needed.
- **The owner's recorded runs.** The owner's five delve run logs, untracked in another worktree, were played on the lead
  board's content, so they cannot be replayed on the map.

I found no soft lock. The Act 2 boss that the strongest Regular player never beats is a balance reading for A3, not a
soft lock: every one of those fights ended in a loss.

## Asks

- **Filed:** A1-says-unclaimed (harness). page.says-true passes a page whose controls cost or remove and that declares
  no claim. The trader passed that way until this round.
- **Still open from earlier rounds** (the harness's): A1-map-marks, A1-route-carry, A1-fence-one-choice,
  A1-client-follows, A1-loops-blind, A1-map-module-pay, A1-foe-hit-words, A1-forecast-words, A1-story-command,
  A1-text-intro, A1-forecast-bounds, A1-scene-narration, A1-doc-forge-prop.
- **Still open to graphics:** A1-refusal-stop.

## Shrinks

`games/delve/client/grid.tsx` went from 32,689 to 13,756 bytes. This is the fix seat's change in this round: the lead
board's grid of leads went with the board, and the run page draws the map with the shell's RunMap (LN162). I shrank no
file.

## Decisions

- **Where a rest's heal is said: the run bar, beside the health, on every page.**
  - The alternative was the fight's opening card. That card holds one line over the title, and the boss's line ("Act
    one's last fight") would have had to share it.
  - To overrule: draw `Rested` in `fight.tsx`'s opening instead of `bar.tsx`.
- **What the trader draws while the gold does not reach the removal: no deck cards, and the price in her line.**
  - The alternative was the cards she would take out, drawn with no control. The core's `FenceView` does not say which
    cards may go unless the removal is affordable, so the page would need a rule of its own (finding 2's fault) or a
    core change.
  - To overrule: add `removable` to core `FenceView` and draw those cards dimmed.
- **A fight a rest went straight on to opens with its name.** The player chose the rest on the run page, not the fight.
  - To overrule: drop `throughRest` from `wentStraightOn`.

## Open

Nothing this lane can mend is left open.

## Left

- The look of the rest's mark on the bar and the trader's pages is G2's.
- No run of the strongest Regular player passes Act 2's boss (0 of 43). That is balance on the map, for A3.
- Round 1's left (A2 to A4): bread, the house's scenes and G1-story-pictures.
