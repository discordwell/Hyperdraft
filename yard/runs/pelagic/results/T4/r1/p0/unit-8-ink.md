# T4 r1 p0, unit-8-ink: the risk module `ink`

I built the ink to the architect's contract (synthesis 5 and 6.2, promises 15 to 17). It covers the five module files
and the two test files. On the lane's fixture, the ink's 42 tests pass. Four tests in other units' files now fail
because the first ink of a fight is given (see Open).

## What I wrote

| Path | What it holds |
|------|---------------|
| `yard/games/pelagic/mechanics/ink/bill.ts` | `billFor` covers F2's three arms. Built: the draw plus 2 x (n - 1). The draw alone. Or no draw and step x n. Old Shell floors the health at half. Also `nextBill`, `inkGiven` (turn 1, no ink yet, `first: "given"`), `halvedShown` (the fall's `shownStrikes`, each hit halved and rounded down; At glow counts only while the floor glows; a dark strike's hidden number is not counted), `inkRefused` (what the fall's `problem` calls), and the keepsake reader and its check (`ink.keepsake`). |
| `yard/games/pelagic/mechanics/ink/fight.ts` | `turnStart`: the bill owed lands by `loseHp` (never below 1), its draw stays owed, and the round is no longer inked. `turnEnd`: the given or chosen ink; Inked stacks set to the count; Squirt hits each kin by `dealHit` from the relic. A turn end that won bills nothing. `beforeBlock`: halves a foe's strike after the fall's guards. `draw`: one fewer while a draw is owed. `check`: keepsakes, `ink.tuning`, and `ink.status` (Inked exists, changes no hit, has no damage over time and no ticks). |
| `yard/games/pelagic/mechanics/ink/observe.ts` | `inkRules`: one rule a sentence, each F2 arm in its own words. The `inks` count: on the fight, raised by the turn, `costs` at turn-start, `hurts` at card, no core mechanic. `InkView`: inks, inked, owed, next, given, refused. `inkNarrate` and `inkTell`. |
| `yard/games/pelagic/mechanics/ink/value.ts` | `inkValue` at the leaf: minus the bill owed (its health up to her health less 1, plus `DRAW_WORTH` for the draw) and the next bill's rise. 0 at a won leaf. `inkWonValue` is 0. `inkRelicWorth` covers Old Shell and Squirt over `INKS_A_FIGHT`. `DRAW_WORTH` and `FOE_HP` are the leaf's own prices (`EVAL_WEIGHTS.missDraw`, `.enemyHp`), and a test holds them equal. |
| `yard/games/pelagic/mechanics/ink/index.ts` | The member map. `rules` and `counts` are plain members. `wonValue` and `cause` ("the ink's bill") are added. `writes` is `[ink, statuses, hp, enemies]`. |
| `yard/games/pelagic/test/bill.test.ts` | 13 tests. Promise 16: the arithmetic of every arm and of Old Shell. Three inks in a row: no draw, then 2 and 4 by `loseHp`, each shown on the button first. The refusal at its edge (7 refused, 8 taken), with the reason. The bill is no hit while Away is held. The floor. F2's arms played in fights. Break: a bill that lands in full below 1 health, caught by promise 16's floor. |
| `yard/games/pelagic/test/ink.test.ts` | 29 tests. Promise 15: turn 1 inked with no flag (5 becomes 2), `endTurnPlan` with and without the flag, halving after the guards, foe strikes only, and a won turn end inks nothing. Promise 17: ten inks with Old Shell and Squirt and Away held each turn, under the engine's L62 guard and this file's watch; every member runs (init, turnStart, turnEnd, beforeBlock, draw, observe, value, wonValue, the count's read and set). `mechanic.contract` runs on the ink, and the probe's walks run to their end. Breaks: an ink that declares a write to the fall (`mechanic.risk-writes`); a bill that meets Away as a hit (the engine's L62 at turnStart); an ink whose value writes the fall (the watch); an ink that runs the fall's `beforeBlock` (the watch); tuning, status and keepsake faults. Also tests the count, observe, narrate, tell, rules, Squirt, value and relicWorth. |

## Runs

- `npx vitest run games/pelagic/test/ink.test.ts games/pelagic/test/bill.test.ts`: 42 of 42 pass. The slowest test
  is the probe's walks, at about 2 s.
- `npx vitest run games/pelagic/test`: 323 of 327 pass. The 4 failures are in other units' files (Open 1 and 2).
- `npx tsc -p games/pelagic --noEmit`: clean.
- `pnpm yard check --stage T4 --game pelagic`: 9 of 10 pass. `engine.promise-examples` examines 31 promises. The
  gate `mechanic.contract` fails only on `mechanic.load`: the pack (`content/index.ts`) still loads the scaffold's
  `case` and `drink`. Against the fixture, which loads the real fall and ink, the gate finds one fault, which is not
  the ink's (Open 3). With that fault set aside, the gate passes.
- I fixed one fault of my own on the way. My rule `bill-no-hit` said "Block", a word Pelagic has no term for. It
  failed fall-words' real-ink test, and that unit's report named it. The rule now reads "no guard and no Away".

## Decisions

| What | Alternative | Evidence | How to overrule |
|------|-------------|----------|-----------------|
| F2's health arm: no draw, step x n (3, 6, 9) | step x (n - 1), making the first ink free | 14.3 F2 "3 health a step" replaces the draw's unit; a free first ink is the arm F2 already measures as `first: "chosen"` | `billFor` in `mechanics/ink/bill.ts` |
| The ink is given only as turn 1 ends with no ink made | given while no ink is made, on any turn (the fall's `flagsOpen` reads it so) | Synthesis 5: "as her first turn ends the game inks for her" | `inkGiven` |
| The refusal reads only what the screen shows: a hidden dark strike is not counted, and At glow counts only while glowing; guards, Away and the Bite's price are not counted | count the plan's `afterBlock`, or the hidden strike | Promise 16: "halved shown strikes"; a hidden number must not leak through the button | `halvedShown` |
| The value prices the draw at the leaf's own price of a card drawn (1.5) and adds the next bill's rise at full step | T3 simulation's per-ink price (0.9), or only the bill owed | Sized from the game's rules and the leaf's own weights (X4 contract), never fitted | `DRAW_WORTH` and `inkValue` in `value.ts` |
| `wonValue` is 0 | the ink's `value` (core's default at a won leaf) | No bill lands once the fight is won; the ink carries nothing into the run | `inkWonValue` |
| Squirt hits each kin by `dealHit` from the relic, n x the inks this fight, summed over Squirts held | a hit from the module as its source | The relic made the hit; `dealHit` on an enemy runs no member of the fall's | `inkTurnEnd` in `fight.ts` |
| `InkView` gains `given` | the screen reading the tuning and the turn | The button has to say "given" without the screen knowing the rule | `observe.ts` |
| `inkCheck` also checks the tuning (`ink.tuning`) and Inked (`ink.status`: present, changes no hit, no damage over time, never ticks) | check the keepsakes only | Pelagic's Inked uses `takesMore`. With `exposedBps` above 10000, an inked Maren would take more, and the ink would cost more than it saves | `tuningFaults` and `statusFaults` in `fight.ts` |
| A keepsake's worth is read over 2 inks a fight | 1, or one a turn | 14.3: a second ink comes in some fights, not most | `INKS_A_FIGHT` |
| The count's `set` works out a bill already owed again from the new count | leave the bill owed as it was | The bill is set from the count (14.4) | `INKS.set` in `observe.ts` |
| Promise 17's watch lets one member of the fall's run inside the ink's: `intentHidden`, which core's intent reader asks when the refusal reads the fall's `shownStrikes` | the ink works out hidden numbers itself, a second copy of the dark rule | The architect's contract has `problem` call `inkRefused` over `shownStrikes`; the call is a read, and it returns a yes or no | `SCREEN_READS` in `test/ink.test.ts` |
| The probe-walk test sets aside the fall's typed `read` so the walks run to their end | run the gate as it stands, where it stops at the fall's `mechanic.read` | The probe stops at its first fault. Open 3 belongs to the fall | the second test under "mechanic.contract on the ink" |

## Open

1. The fall-play unit's `test/hand.test.ts` (promise 3, both tests) and `test/floor.test.ts` (promise 12) expect a
   draw on turn 2. The given first ink takes that draw: "its bill (the draw of turn 2) comes as any bill does"
   (synthesis 5; LN2069). They were checked with the ink stood in by nothing. Their expectations need the missing
   draw, or a game with `tuning.mech.ink.first: "chosen"`.
2. The fall-round unit's `test/block.test.ts` (promise 10) expects turn 1's strikes whole: Through's 2 and the
   unguarded kin's 1. Turn 1 is inked (synthesis 5 and the example of 15), so they reach Maren as 1 and 0. The ink
   halves after the guards, which `test/ink.test.ts` holds on the same Through case.
3. The fall's typed `read` (`yard/games/pelagic/mechanics/fall/payload.ts`) reads no name of a turn it takes but does
   not list. `mechanic.contract`'s probe fails with `mechanic.read` on "End turn: all wait; ink; bite". The gate
   will fail on it once the pack joins.
4. The fall's `problem` weighs `;ink` against her health before a `;bite` in the same payload is paid. An ink can
   be taken whose bill the floor then cuts to her health less 1. Promise 16's floor holds, but the refusal is softer
   than its words. The fall could pass the Bite's price, or check the Bite first.
5. The fall's `flagsOpen` treats the ink as given whenever no ink has been made. The ink gives it only as turn 1
   ends. In play this is the same (the first turn end always gives it), but the two readings could drift. The fall
   could call `inkGiven` from `mechanics/ink/bill.ts`.

## Late notes

Read at the start, at each notes append, and before finishing: 85 rows, LN2001 to LN2085.

| Id | Status | How |
|----|--------|-----|
| LN2001 | not mine | T2's: the title. |
| LN2002 | not mine | T1's: the theme. |
| LN2003 | not mine | Another unit's: Sources, colours, followers and tricks in one deck, in Magic's rules a player knows, with nothing of Magic's own (`types.ts`, `cards.ts`). |
| LN2004 | not mine | Another unit's: `STARTER` in `keys.ts`. |
| LN2005 | not mine | Another unit's: Basics added and removed between fights: core-asks item 2, `gang.ts`. |
| LN2006 | not mine | Another unit's: The button: `button.ts`, promise 20. |
| LN2007 | not mine | T1's research; `button.ts` follows its rule. |
| LN2008 | not mine | Another unit's: The lean: `lean.ts`, core-asks item 1, F8 and F12. |
| LN2009 | not mine | T7's phone build. |
| LN2010 | not mine | T7's wiki in the game; T4 writes its terms. |
| LN2011 | taken | The ink's rules are one a sentence with fixed ids (ink, first, bill, bill-floor, bill-no-hit, refused, inked) that the ink, Inked and bill terms rest on (`mechanics/ink/observe.ts` `inkRules`). |
| LN2012 | not mine | W1's tutorial. |
| LN2013 | not mine | Another unit's: The pool unit gives every reader makers among the commons. |
| LN2019 | not mine | The King Below's, per LN2022. |
| LN2014 | not mine | Another unit's: Six bridges, Glow and Heat joined by Pyrosome and Hot Light (`NAMED.bridges`). |
| LN2015 | not mine | Another unit's: Unknown ways are two or three forced offers, and none hands over a card (promise 21). |
| LN2016 | not mine | T7's screen. |
| LN2017 | not mine | Another unit's: Promise 31, statics read at use (`floor.ts`). |
| LN2020 | not mine | The King Below's, per LN2022. |
| LN2018 | not mine | T6's look. |
| LN2021 | not mine | The King Below's, per LN2022. |
| LN2022 | not mine | Another unit's: LN2019, LN2020 and LN2021 are listed as not mine. |
| LN2023 | not mine | T1's brief. |
| LN2024 | not mine | T1's research; F1 carries both foes. |
| LN2025 | not mine | T1's references. |
| LN2026 | not mine | T1's list. |
| LN2027 | not mine | Another unit's: Own colours (Glow, Drift, Heat), names and cards (`cards.ts`). |
| LN2028 | not mine | Another unit's: Sources and spells in one deck, colours, and a button (`types.ts`). |
| LN2029 | not mine | Another unit's: F1 with the `rival` unit. |
| LN2030 | not mine | Another unit's: Basics free and the button: core-asks item 2, `gang.ts`. |
| LN2031 | not mine | Another unit's: Stated weights in `lean`, never 0 (promise 21). |
| LN2032 | taken | The rule `bill-no-hit` no longer says "Block", which no Pelagic term covers; the real-ink test of `test/terms.test.ts` passes. |
| LN2033 | not mine | T6's pictures. |
| LN2034 | not mine | T6's comparison. |
| LN2035 | not mine | T7's look in code. |
| LN2036 | not mine | Codex seats'. |
| LN2037 | not mine | T6's way of running. |
| LN2038 | not mine | T7's stage. |
| LN2039 | not mine | Another unit's: GameTerms in `content/terms.ts`, re-exported through `wiki/terms.ts` by ask. |
| LN2040 | not mine | T6's folders. |
| LN2041 | not mine | T3's; the lean and F12 measure it at T5. |
| LN2042 | not mine | Another unit's: `FightDeed` and `deedPays` (`run.ts`). |
| LN2043 | not mine | Another unit's: The pack places Unknowns by the story's counts. |
| LN2044 | not mine | T6's pictures. |
| LN2045 | not mine | T7's screens. |
| LN2046 | not mine | Another unit's: Terms found by path; asked of words. |
| LN2047 | not mine | T6's seats. |
| LN2048 | not mine | T7's frame time. |
| LN2049 | not mine | T7's flat stage. |
| LN2050 | not mine | G1's hues. |
| LN2051 | not mine | G1's models. |
| LN2052 | not mine | T7's cost marks; `ManaCost` gives the data. |
| LN2053 | not mine | Another unit's: Ask `T4-snow-word` to graphics (`skin/ui.ts`). |
| LN2054 | not mine | T7's mark. |
| LN2055 | not mine | T7's browser. |
| LN2056 | not mine | T7's readings. |
| LN2057 | not mine | T3's reading. |
| LN2058 | not mine | T5's probes. |
| LN2059 | not mine | T3's; the synthesis took it. |
| LN2060 | taken | The ink's rules and lines are plain, one rule a sentence, each arm of F2 saying its own bill (`inkRules`, `inkNarrate`, `inkTell`). |
| LN2061 | not mine | T7's screen text. |
| LN2062 | not mine | Another unit's: Practised forms (F10) and the shop lean (F12) as built arms. |
| LN2063 | not mine | Another unit's: The slice whole (pool unit), both tiers as data, the shop and clean-out content set down above, and ranges to verify on the wiki. |
| LN2064 | not mine | T7's slice. |
| LN2065 | not mine | T5's probe. |
| LN2066 | not mine | Another unit's: The core-asks unit, items 1 to 4. |
| LN2067 | not mine | Another unit's: `measures` and `fellToWin`; `strikesFrom` 2. |
| LN2068 | not mine | Another unit's: Catch flat and one shelf, the ranges written down, the reward weight in `yard/packages/core/src/run/rewards.ts`. |
| LN2069 | not mine | T5's reading; the given first ink with its bill (no draw on turn 2) that it reads is built and tested (`inkGiven`). |
| LN2070 | not mine | T5's reading. |
| LN2071 | not mine | T5's. |
| LN2072 | not mine | T5's. |
| LN2073 | not mine | Another unit's: F13 `by-rule` arm and F3's quiet-turns measure. |
| LN2074 | not mine | T5's measure; F2's arms it reads (the first chosen, the draw alone, 3 health a step) are built and tested in test/bill.test.ts. |
| LN2075 | not mine | Another unit's: Vent 4; Hot Plume named (fall-value). |
| LN2076 | not mine | T5's. |
| LN2077 | not mine | T5's; F5 carries the Eel. |
| LN2078 | taken | The `inks` count names no core mechanic (`inkCounts`; test/ink.test.ts). |
| LN2079 | not mine | Another unit's: 56 cards whole, six sources (pool unit). |
| LN2080 | not mine | Another unit's: Feather Star and Pick Through beside Whisk; F9. |
| LN2081 | not mine | Another unit's: The deck foe's ramp rides Bold (`rival.ts`). |
| LN2082 | not mine | A3's keepsake sizes. |
| LN2083 | not mine | Another unit's: Floor 6 (`floor` tuning). |
| LN2084 | taken | An ink is refused against her health after the halved shown strikes, and a bill never takes her below 1 (`mechanics/ink/bill.ts`, `fight.ts`; test/bill.test.ts). |
| LN2085 | not mine | T5's. |

## Done and open

Done: the ink's five files and two test files, built to the architect's contract. Promises 15, 16 and 17 have
examples, and both of the plan's breaks are caught. So are four more: a declared write, an undeclared write in value,
a fall member run inside the ink, and bad tuning, status and keepsake data. Every ink member runs under the engine's
L62 guard and the file's own watch. The gate's probe walks pass with the ink.

Open: four other-unit tests that predate the given first ink (fall-play's hand and floor tests, fall-round's block
test). The fall's typed read, which stops `mechanic.contract`'s probe. Two small points in the fall's payload about
the ink (the Bite's order, `flagsOpen`). `mechanic.contract` on the stage waits on the pack loading `fall` and
`ink`.
