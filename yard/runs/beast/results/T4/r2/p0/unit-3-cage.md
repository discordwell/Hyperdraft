# T4 r2 p0 unit-3-cage: the cage module over the engine

The lane is `yard-trunk-lanes/harness`. Every path below is from its root. Nothing is committed: the integrator commits.

## What I built

| Path | What it is |
|---|---|
| `yard/games/beast/mechanics/cage/port.ts` | The real `CagePort`. Fright goes through core's `loseHp` with the card as its source (LN36, LN115). A burst's half nerve is `healEnemy`. A door is one `defeatEnemies(es, uids, "caged")`. Cornered and the count are `hitBonus` stacks; Starstruck is one stack of `dealsLess`; a prize is `hesitate`. A held door is `loseHp` on the player, past Block. `row()` is the story's row on the map, 0 off it. `things()` gives each thing's push at `pushBps`, its class, whether it hides here, its count, and its shown move's largest hit and times. |
| `yard/games/beast/mechanics/cage/data.ts` | The parsers (`readThing`, `readCard`, `readCase`, `parseThing`, `parseCard`), `thingDataOf`, `cardDataOf`, `caseDataOf`, `cageOps`, `hidersIn`, `trophiesOf`, `undoBounds` and `cageCheck`. |
| `yard/games/beast/mechanics/cage/index.ts` | `cage: Mechanic` with every member the architect named, wired to `rules.ts` through `cagePort` and `ruleCtx`. |
| `yard/games/beast/test/helpers/cage-fixture.ts` | The fixture: all 53 kinds, no energy, `playedStaysOut`, `shakenBps` 7500, the three statuses of `keys.ts`, and six things of its own (moth, guard that cuts, hider, the eyes, the Counting Man, a boss that calls). Its risk module is a stub that counts bets. It does not import the pack. |
| `yard/games/beast/test/cage.test.ts` | Promises 1, 2, 9, 10, 11, 12, 13, 15, 16, 18, 22 and 23 through the engine, each written as a function of the game, with its breaks. Also tests for the control, the held door's price, the opening state, a guard's cut, and a lost fight's cells. |
| `yard/games/beast/test/cage-check.test.ts` | `cageCheck` is clean on the fixture (promise 25) and on the pack (promise 18). Each check fault is shown by a JSON plant. The test also covers the parsers and section 9's bounds. |
| `yard/games/beast/test/cards.test.ts` | Replaces round 1's file. Each of the 53 kinds is played through the engine at both faces. A card's numbers are read from its kind, so A3's numbers keep the examples. The file also tests eleven trophies as cards play and doors shut. |

The three test files hold 129 tests. All pass on the lane against the siblings' code as it stands now. `tsc` reports nothing in my files, with `--noUnusedLocals` as well. The fixture's things and fights are its own, so the examples hold whatever numbers the pack uses.

## What I kept from round 1, and why

- **The opening (promise 13).** Round 1's `openingBlock` moves the first quiet Block card up to the hand's last place and keeps the shuffle's order below it. Its regression test is kept too. The earlier swap broke Tier 0's fold.
- **The shape of the check.** It parses at the boundary and names a path for each fault. It still refuses core `damage` on a card and an over-time status put on a thing.
- **The shape of the fixture and the tests.** These are `fightOf`, `edit`, `act`, the plan-against-real walk of promise 10, and examples written as functions of the game, so each break runs the same example on a planted copy.

Everything that was the pen's is gone with the pen (LN186, LN187).

## Breaks shown, and what catches each

For each break, I ran its planted copy in my scratch folder and read the thrown message. Each one fails for its named cause.

| Break | Caught by |
|---|---|
| A thing at zero removed as killed | promise 1 (the moth is gone after the second Hello) |
| A thing in the cage that keeps its place and loses its move (v0.5's held door) | promise 9's walks (`inCage: 2` at an enemy phase) |
| A prize card that comes round again | promise 9 (not used up) |
| A boss whose count waits while he holds a prize | promise 9 (count 1, not 2) |
| A plan before the end of the turn that leaves out a thing its door shuts in | promise 10 (`held:26` without its `shut:2`) |
| A hand of half the deck | promise 12 (a deck of 17 draws 9) |
| Read Me the Rules that puts no card back | promise 12 (no card to choose) |
| Megaphone firing on a card with no target; Megaphone lasting past its turn | promise 16 (Put Up Bars frightens 5; the next Surprise! frightens 11) |
| A card that may be played on one loose thing and not on another (Last One In aimed) | promise 18 (its keys name things) and `cage.check` |
| A pay that grows with the turns | promise 22 (14 and 41, not 11 and 11) |
| `progress` that falls at a burst, or at an arrival | promise 23 |
| An unknown card word; an aimed card with no `aimed`; a power not used up; a core `damage` on a card; a picked word aimed; a status that lasts two turns; a thing that mends its whole nerve; an enemy word A4 has not built | `cage.check`, each a JSON plant in `cage-check.test.ts` |

## Contract changes the integrator should make

1. **`types.ts` `CaseData`: add `calls?: readonly string[]`.** These are the things a case's boss can call. An enemy's `call` n is an index into this list, as the `CageEnemyEv` comment already says, but the type has no such list. `data.ts` reads it as `CaseCage` meanwhile. Each thing on the list comes in at most once a fight, and `written` counts the list from the fight's start. So a call never lowers `progress` (promise 23). The `CageState.written` comment should then say "counted as it starts, the case's call list included".
2. **`CagePort.count` and `ThingView.star`.** The rules unit asks for both. The port already provides them through the intersection types `Port` and `View` in `port.ts`. These type-check now, and they still type-check once `types.ts` adds the members.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A boss's `call` reads the case's `mech.cage.calls`. Each listed thing comes at most once, and `written` counts the list from the start | `written` grows at each arrival, or calls have no limit | With either alternative, `progress` falls at a call, which breaks promise 23 and fails the contract's probe | `data.ts` `readCase`; `index.ts` `call` and `writtenOf` |
| `cage.check` bounds a move's mend by the most Fright the starter's best hand lands on one thing (28), and refuses a mend of the thing's whole nerve. It bounds a move's cuts by the starter's bars (18) | 12.5's "about 14 a turn", an average | Section 9: "than the starter lands", "the starter's three Put Up Bars". 20.3's break is "a thing that mends its whole nerve each turn" | `data.ts` `undoBounds` and the mend rule |
| "Played on one loose thing and not another" is read as a picked word (`runNow`, `lockOne`) that carries a target or sits on an aimed card | A per-card flag | 13.5 and G2: no member refuses a card by its target. An aimed picked word is the only content shape that needs one | `data.ts` `PICKED` |
| Every status ticks `never`, except Starstruck (`dealsLess`, `sideEnd`, no `sparesFresh`). Cornered, Starstruck and the count must all be stated | Check only the statuses a card applies | The classic stand-ins are no longer needed (ask T4-leaf-statuses, closed). Promise 25 | The status loop in `cageCheck` |
| Put Up Bars, Duck and Hello, Everybody! must be in the game and `kept` | Check only the ones present | 2.2: every deck can build, calm and frighten. Promise 14 | `KEPT` in `data.ts` |
| `endTurn.read` reads a typed turn end: "hold..." is hold; "End turn", "shut..." and "the cage bursts..." are press | No `read` | Round 1 had one, and the text game reads it (`protocol/src/names.ts` `typedEndTurn`) | Delete `read` in `index.ts` |
| The port gives `count` and `star` before `types.ts` has them | Wait for the integrator | `rules.ts` calls both, so the join would fail without them | Drop `Port` and `View` once `types.ts` has the members |
| Promise 10's break is worded "leaves out a thing its door shuts in", not "a runner" | The architect's "a runner" | 2.5 and `endOfTurn`: nothing runs in at the turn's end, so the door is what a plan can leave out | The test's title |

## Late notes

When I last read `late-notes.md`, it held LN6 to LN256 (109 rows). None came while I worked.

| Rows | | How, or why not |
|---|---|---|
| LN7 | taken | Promise 18 through the engine reads the hundred from the tuning (100) on a cell A Hundred Days shuts |
| LN12 | taken | Nothing is killed (promise 1). Fixture keys are `fx_`, with no word of the title |
| LN14 | taken | `scales: cageScales` is wired on the module; the statement itself is unit words' |
| LN36, LN115 | taken | Every card word reaches the cage through `cardOp`. The port lowers nerve through `loseHp` with the card as its source. Panic is the cage's |
| LN38 | taken | `atZero: "stays"`; one `defeatEnemies` per door; `cardOp`; `scales`, `value` and `counts` wired; `playedStaysOut` in the fixture |
| LN152, LN153, LN154 | taken | The control always offers the press and offers the held door only when it leaves him alive (promise 11 and the control test). Promise 24's soak belongs to the pack |
| LN179, LN180, LN184 | taken | Promise 9's walks: nothing is in the cage over the things' turn, only a prize takes a move, a prize is used up, and the count counts a lost move |
| LN229 | taken | `run.close` sends a lost fight's cells to the block and pays nothing (tested) |
| LN246 | taken | The fixture carries all 53 kinds, and each is played through the engine at both faces |
| LN248 | taken, in part | The port cages through one `defeatEnemies`, so a door in the middle of a turn that clears the room closes the fight there, after the rules append its mark. Promise 19 belongs to unit dare |
| LN249 | taken, in part | Through the engine: Last One In is picked and refused by the room; A Hundred Days leaves the bars; Slam the Door on short bars shuts nothing and leaves no mark; the count counts a lost move. The rules belong to unit rules |
| LN6, LN8 to LN11, LN13, LN15 to LN35, LN37, LN39 to LN44, LN116, LN119, LN124 to LN127, LN151, LN155, LN156, LN160, LN161, LN163, LN165, LN169 to LN178, LN181 to LN183, LN185 to LN189, LN192 to LN208, LN230 to LN232, LN247, LN250 to LN256 | not mine | They belong to other stages (T1, T2, T3, T5, T6, T7, A1 to A4, G4, G5, W1, the harness), to other units of this round (words, worth, pack, map, forks, docs), or to rounds of v0.5's pen |

## Done

- Built the port, the data and its check, and the module's members.
- Built the fixture and 129 tests: 13 of the promises and every break the architect gave this unit.
- Checked each break's failure message. Ran `mechanic.contract` directly on the pack.
- Timed the pack: greedy plays 12 fights in 0.14 s and t2 in 0.29 s, so the module does not slow the players and needs no data cache.

## Open, worst first

1. **`mechanic.contract` fails on the pack at the gate** with "a cleared room was held open 4 times". The cause is the harness probe `clearedFault`: it fells a room by setting every health to 0 and settling, and under `atZero: "stays"` no one leaves the board. The dare's `cleared` makes the probe run. A sibling filed this as `T4-cleared-stays`. With the dare's `cleared` taken off on a scratch copy, the check passes on the pack, so the cage's own probe (progress, value, plain JSON) is clean. The pack unit's `game.test.ts` fails on it for now.
2. **The contract changes above** are the integrator's to make in `types.ts`.
