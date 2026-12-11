# T4 r1 p0 unit-2-pen: the pen module over the fight

The lane is `yard-trunk-lanes/harness` (`pnpm yard stage where T4 --game beast`). Every path below is from its root.
Nothing is committed: the integrator commits.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/beast/mechanics/pen/index.ts` | `pen: Mechanic`, every member filled: 16 rules of section 2; `init` (an empty pen, `written` from the board and every written wave, the opening's quiet Block card); `run` (cells to the block, the square of each head count paid, twice for a mixed cell under Mixed Bag; the run line "cells 3, one at a hundred days"); `turnStart` (last turn's Riled off, the rattle, the scarecrow, Shaken, Indoor Voice's count); `turnEnd` (the press on the payload's door with the run's `PressRules`); `cardOp.apply`, one case each of `PEN_CARD_EVS`; `enemyOp` (`open` bursts a pen with someone in it through press.ts `burstPen`, `cut`, `shut`); `endTurn`; `draw`; `intentHidden`; `progress`. |
| `yard/games/beast/mechanics/pen/port.ts` | `penPort(es, pen?)`: `PressPort` over core (`loseHp`, `healEnemy`, `hesitate`, `changeStacks`, `defeatEnemies(..., "caged")`, `emitMech` with `about.foe`). Riled is stacks of half the shown attack, rounded up. Also `viewOf`, `shownHit`, `stacksOf`. |
| `yard/games/beast/mechanics/pen/data.ts` | `parseThing`, `parseCard`, `thingOf`, `cardDataOf`, `penOps`, `loudOf`, and `penCheck` as its comment lists. |
| `yard/games/beast/mechanics/pen/value.ts` | `penValue`, in the leaf's unit, at the leaf's prices (`FOE_HP` 0.6, `FOE_STANDS` 4) and `sim.py`'s sizes where the words leave one open. |
| `yard/games/beast/test/helpers/pen-fixture.ts` | The scaffold's chassis with the 32 kinds, no energy, `playedStaysOut`, `shakenBps` 7500, and things of its own (a moth, the eyes, a hider, the Porter, a Hall Monitor that shuts, a guard that cuts). Its risk module is a stub that counts bets. It does not import the pack. |
| `yard/games/beast/test/pen.test.ts` | Promises 1, 2, 9 (the carry), 10, 11, 12, 13, 14, 15, 19, 20, 21, 23, and the door, the draw, the block, an enemy's words, Riled for one turn. |
| `yard/games/beast/test/pen-check.test.ts` | `penCheck` clean on the fixture, and each of its faults planted as JSON. |
| `yard/games/beast/test/value.test.ts` | The value read-only and finite; a cage above the full room that walks in after it (LN38); the searching player's doors. |

## Breaks, each shown caught

Each break runs the promise's example on a planted copy and expects it to throw. I checked in my scratch folder that
each fails for its own reason, not on the way.

| Break | Caught by |
|---|---|
| A thing at zero removed as killed (`atZero` taken off) | promise 1: the moth leaves the board at its nerve |
| A room cleared around a held thing | promise 12: the fight is won with the door held |
| `progress` that counts the held and falls at a burst | promise 20: 1 where a third stays |
| Megaphone on a card with no target (fork `megaphone`'s other arm) | promise 15: Put Up Bars frightens 5 more |
| A plan before the press that leaves out a runner | promise 11: the plan says `burst:3` where the press says who ran |
| A card played and shuffled back in the same turn (`playedStaysOut` off) | promise 23: the shuffle holds a Read Me the Rules |
| Pay that reads the days on a door, or the turns a fight took | promise 19: 14 where 11 |
| An unknown event; an aimed card with no `aimed`; a power not used up; a core `damage` on a card; a status that lowers a thing's health | `penCheck` (pen-check.test.ts) |

`mechanic.contract`'s probe does not walk the fixture (it has no boss day, so the run ends on "the last act"). The
probe's catch of a falling `progress` is shown on the pack, where `game.test.ts` runs the check.

## A defect, fixed

The pack unit's soak found it: the opening (promise 13) swapped the hand's last card with a quiet Block card below it.
The swapped card then sat deep in the draw pile where the shuffle's event said it was next, so Tier 0's fold read
another pile than the fight's. The opening now moves the Block card up, and the pile below the hand keeps the shuffle's
order. Regression: pen.test.ts, "the opening keeps the shuffle's order below the first hand". It fails with the swap.
The pack unit's own regression is in game.test.ts.

## Verification

- `npx tsc -p games/beast --noEmit`: clean.
- `vitest run --project game games/beast/test`: 15 files, 237 tests pass, 1 expected fail (another unit's).
- `pnpm yard check --stage T4 --game beast` in the lane: all five gates pass (`content.map-made`,
  `engine.promise-examples`, `mechanic.contract`, `mechanic.scales`, `mechanic.scales-said`), and both advisories pass.
  The verdicts went to the game's scratch.
- `belongs.py check` and `entries.py check` on my eight files: exit 0.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The door's name passes 0 heads: "End turn: shut the door". Filed ask `T4-door-heads` | Put the head count in the payload ("shut:2") | `EndTurnPayloads.name` is given no fight. The architect set the payload to the door alone, and other units send `endTurn:shut` | When the ask lands, `name` reads the heads |
| Riled comes off at the next turn's start | Off at the turn's end, before the press (the architect) | Riled ticks one stack a side's end, so stacks of 3 would linger and the next turn's intent would show the bonus | Move the loop in `turnStart` to `turnEnd` |
| A catch is worth the full room (standing, caught and still to come) and its own price, at the leaf's prices | The thing's own price; ten times its nerve | LN38. With it the searching player shuts the wave fight's last door. Without the pen's value it holds | `penValue`'s cage term |
| A held thing is worth 0.8 of a catch while something loose is left; with nothing loose, only its hit | `sim.py`'s 0.7 of a caught one; a wave still to come as a reason | value.test: holds a moth for a deck of day cards and shuts it for the starter. With a wave counted as a reason, the player held the last moth to keep the wave out | `HELD_SHARE` and `reason` in value.ts |
| `penCheck` refuses an over-time status that a card or a thing puts on a thing | Refuse every over-time status in the table | The leaf is NaN without Bleeding in the table (ask `T4-leaf-statuses`). The pack and the fixture state it, applied by nothing. The architect's words: "overTime on things" | `penCheck`'s status loop |
| After You on an empty pen lets no one out and leaves the bars standing | A burst of nothing that takes the bars | Promise 21 names the held pen only. A burst is things pushing out | `enemyOp.apply` |
| Megaphone's other arm is heard on a card's first word to the pen. Indoor Voice reads core's `turnState.played` | A count of the pen's own | A card with no pen word (Duck) reaches no module | A3's cards, or a core hook |
| `progress` is cells' heads over the board's things and every written wave's, counted at `init` | Counting arrivals as they come in | A fixed denominator cannot fall | `writtenOf` |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40. No row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. |
| LN7 | taken | The press locks at the tuning's `hundred`. The run line counts cells shut at it ("one at a hundred days"). No number is mine. |
| LN8 | not mine | T2's. |
| LN9 | not mine | T1's. |
| LN10 | taken | My player-visible words (rules, enemy words, run line) pass `belongs.py` and `entries.py`. |
| LN11 | not mine | T2's. |
| LN12 | taken | (3): `atZero: "stays"`; a thing leaves only by a cage (promise 1); `penCheck` refuses a core `damage` on a card and an over-time status on a thing. The fixture's keys carry no title word. |
| LN13 | not mine | A3 and the routes measure read the routes. |
| LN14 | not mine | Unit words wrote `scales.ts`; the module wires it. |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. My scratch files are in my seat's own folder. |
| LN17 | not mine | T6's. |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | not mine | The map unit's and the pack's. |
| LN22 | not mine | T6's. |
| LN23 | not mine | T6's. |
| LN24 | taken | The play control says what it does ("End turn: hold the door", "End turn: shut the door"). The head count waits on `T4-door-heads`. |
| LN25 to LN29 | not mine | T6's and T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's round 2. |
| LN32 | not mine | T3's round 3. |
| LN33 | not mine | The map unit's. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | taken | Every scare and Loud number reaches `cardOp.apply` and goes through `fright.ts` `frighten`, which lowers nerve through the port's `loseHp` and keeps the rest as panic. |
| LN37 | not mine | T5's. |
| LN38 | taken | `atZero: "stays"`; one `defeatEnemies(es, cell, "caged")` a press through the port; `cardOp`; `value` prices a cage above the full room that walks in after it (value.test: the searching player shuts the last door). |
| LN39 | not mine | The map unit's. |
| LN40 | not mine | T7's. |

## Done

- Wrote the pen module's members, its port over core, its data and check, its value, the fixture and three test files.
- Proved 13 promises through the engine and showed 8 breaks and 5 check faults caught.
- Fixed the opening's defect, with its regression.
- Filed ask `T4-door-heads`. The pack unit had filed `T4-leaf-statuses`, which my fixture works around in the same way.

## Open, worst first

1. **The search's leaf is NaN without the classic four statuses** (ask `T4-leaf-statuses`). The fixture and the pack
   state Grit, Exposed and Bleeding, applied by nothing, so the reference player can read a leaf.
2. **The play control cannot name the head count** (ask `T4-door-heads`).
3. **Indoor Voice's "his last is one louder"** is not built: no card's play knows it is the last.
4. **`mechanic.contract`'s probe cannot walk the fixture**, so its catch of a falling `progress` is shown on the pack only.
