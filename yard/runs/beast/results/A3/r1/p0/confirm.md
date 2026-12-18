# A3 r1 p0 confirm: the referee's gate findings, read again

Seat `confirm`, stage A3 (the pool) of `beast`, round 1, part 0, shape `several`. Lane: the gameplay lane of beast
(branch `yard/beast/A3`, base `be1a998f6`), with the synthesis's and the fixer's edits uncommitted in
`yard/games/beast/bible/plan.ts`, `yard/games/beast/test/plan.test.ts` and `yard/games/beast/test/scales.test.ts`. This
seat changed no file in the lane. Notes: `run/notes/A3-r1p0-confirm.md`.

Read: the referee's report (`run/results/A3/r1/p0/referee.md`), the fixer's report and notes, the synthesis's sections
the findings name, and the lane's diff. The referee's gate findings are F1 to F10 (its section 2; its notes say "F1-F10
gate"). O1 to O7 are the owner's and T1 to T4 are A6's, so this seat does not read them.

**What the result is now.** The pool is still a design. A3 works as `several` and then `author`
(`yard/harness/graph.ts`), so this part's mends are amendments to the synthesis. The fixer wrote them in its own report,
section by section, and the author part builds them in place of the synthesis's words. The synthesis's file is unchanged,
because the fixer could write no other seat's report. The author part reads this round's earlier parts. F6 is in the
lane itself.

**Run in the lane** (outputs in this seat's scratch):

- `tsc -p games/beast/tsconfig.json` is clean.
- vitest on plan, promises, census-routes, scales, story, rules, pilot, game, rules-file and dare: 10 files, 229 tests
  pass.
- `pnpm yard check --check mechanic.contract --game beast` passes (examined 8).

## Finding by finding

| Finding | Worst | Verdict | Where | The test that holds it |
|---|---|---|---|---|
| F1. The caps list is incomplete | 2 | Mended | Fixer F1, amending synthesis 2. Removed, each with its own number: Mixed Bag (16), Folding Chairs (17), The Stick of Chalk (18), Special Guest N (19), On Camera N (20), Premiere Night no longer used up (21). Kept, each with its reason: Starstruck at one share, five used-up readers (Squeeze In, Bury the Tape, Empty the Warehouse, Solid Gold Bars, Training Montage), and Sticky Note's one card. Item 15 is reworded. Every spelling the referee listed is placed. | No test can hold a design list. The tests come with the cards: P-trophies (Mixed Bag, Folding Chairs, the Stick of Chalk, Collector's Shelf), P-crowd (two Plus Ones count three heads), P-show (two Thumbnail Faces give Hype 2). The built Mixed Bag and Stick of Chalk keep their caps until P-trophies rebuilds them. |
| F2. Promise 17 would be false for fourteen readers | 2 | Mended | Fixer F2, amending synthesis 5, 9 and 12.2. Each of the fourteen readers the referee named gets a floor in its own coin. The four misnamed converters are now called readers. Carry the Set spends the Block it reads. The reader, converter and multiplier roles are defined. | `yard/games/beast/test/rules.test.ts` `promise17`, which P-rules extends with the floors. It pins today's list of readers, so a new reader fails it until the example plays that reader at no count. Today's promise and example hold for the probe's pool and pass. |
| F3. Status words that the pool makes false | 2 | Mended | Fixer F3, amending synthesis 7 and 10. The notes for Cornered, Starstruck and Counted name their answers, rendered from the pack's lowering operations (`uncorner`, `unstar`, `uncount`, `unbonus`). | Two tests, each written in the same edit as its card: the contract seat's `cage.check` rule with its planted break (There, There with the old note), and P-marks' test that plays each answer card and reads the note. None of the four answer cards is in the lane yet, so today's notes are true. |
| F4. The new powers' copy rule is not stated | 2 | Mended | Fixer F4, synthesis 9, new item 16: every power adds per copy, with no exception. All eleven powers the referee listed are named, and The Front Row's Block is times its copies. | The contract seat makes every `Powers` field a number, so the types refuse a switch, and writes the two-copies test. That test fails on the probe's `amp` and `scaffold` until B2 and B5 are built, so it lands with them. |
| F5. The Build's named count is not what its readers read | 2 | Mended | Fixer F5, amending synthesis 8.1, and the plan's archetypes comment (`yard/games/beast/bible/plan.ts`). The count is "your bars", and its keepers are named. The starter fills about one turn's worth, 9 bars. The five readers have a first reading at 9 bars. If `discover:routes` calls a Build reader self-starting, the named mend is to re-point it to a `kept` count. | This is a design reading, so `discover:routes` and `bold.spike-proved` read it on the built pool. The first-reading numbers follow from the faces in 5.8: Double Up at 9 bars puts up 3, then doubles, so 24. |
| F6. Seven things have no operation, yet the plan counts them in | 2 | Mended | `yard/games/beast/bible/plan.ts` has `WAITING` (three cards and four trophies, each with its ask) and `DECIDED`. The counts derive from the two: cards 122, relics 56, scalers 55. Fixer F6 replaces synthesis 12.1's "written with its data". | `yard/games/beast/test/plan.test.ts`: "counts out what waits on an ask, and the pack holds none of it" and "break: a stub of Instant Replay or Tea Cosy in the pack, caught by the waiting list". Both pass. The fixer's planted plan, with the cards counted back in, fails the first. The counts match 12.1's rarities: the three cards are rare (33 to 30), and of the four trophies two are boss (11 to 9) and two are the shelf's (2 to 0). |
| F7. Not You does nothing as written | 2 | Mended | Fixer F7, amending synthesis 5.8 and 9. The least pusher goes out at half its nerve. Its panic is gone, it is not Cornered, no escape is counted, and the release is not a burst. On an empty cage nothing goes out. The card's words are given. | P-build's Not You test, written with the card, with four named assertions: released at half its nerve, the other stays in, both unchanged after the card's Loud step, a Surprise! to its nerve runs it in. |
| F8. `players/census.ts` has no owner in the split | 1 | Mended | Fixer F8, amending synthesis 12.3. P-rules owns `yard/games/beast/players/census.ts`, and the six decks are listed. Every key in them is a row of the synthesis. | `yard/games/beast/test/census-routes.test.ts` holds `censusRoutes` equal to `ROUTES`, so it fails once the contract seat sets six routes, until the six decks are in. `yard/games/beast/test/plan.test.ts` holds `plan.archetypes` equal to `ROUTES` once `POOL_IN` is true. |
| F9. A used-up card that opens like Surprise! | 1 | Mended | Fixer F9, synthesis 5.2. The faces are `unbonus, scare 8, star` and `unbonus, scare 11, star`, so the words open with the card's answer. | P-marks' words test reads the first clause, and `page.look-alike` reads it at the gate. |
| F10. The Padded Cage changes its act, not only its cap | 1 | Mended | Fixer F10, synthesis 6.2. The reason is stated as the mend asked (LN85). The burst's Cornered is what makes a repeat cost more (B5.29-fights-end, LN152, LN154), so the trophy softens the burst and keeps the escalation. Its price is stated too. | A stated reason needs no test. The Padded Cage's own test comes with its rebuild. |

## Late notes

`run/late-notes.md` held 131 rows (LN6 to LN416, S1-Q1, S1-Q2) at the start, at each append to the notes and before
this report. No row came while this seat worked.

| Row | | How, or why not |
|---|---|---|
| LN30 | taken | No name was added or changed after the referee checked all 181 pool names against the filled titles list. F9 reorders Cut to Black's words only. |
| LN176, LN183 | taken | F1 and F2 keep every card and add depth on the existing parts: Special Guest and On Camera gain numbers, and fourteen readers gain floors. |
| LN247 | taken | The plan counts 122 cards, 56 trophies and 55 scalers, held by `test/plan.test.ts` (passing). That is well past the probe's 53 kinds and 15 trophies. |
| LN256 | taken | F5 names the Build's count and its keepers. F8 gives the Build's and the Crowd's census decks to P-rules, held by `test/census-routes.test.ts`. |
| LN152, LN154 | taken | F7: Not You lets a thing out at half its nerve, so it stays out. F10: the burst's Cornered, the rising cost, is kept. |
| LN172, LN174, LN229 | taken | F1 gives Special Guest and On Camera a number, a sentence and a `CountDef`. F3 makes the status notes name their answers. |
| LN177, LN189 | taken | F1 keeps five used-up readers as the Giveaway's price and moves section 11's used-up row to 40. |
| LN179, LN180 | taken | F1 keeps Starstruck's softening at one share, so it is no safe wait. F5 names the Build's banking turn for `fights.safe-wait`. |
| LN7, LN12, LN194, LN195 | taken | Caging stays the only way to win a fight: Not You only lets a thing out of the cage (F7). The hundred is untouched. |
| LN14 | taken | The floors are adders, and no reader's `scales` changes. `test/scales.test.ts` passes. |
| LN384 | taken | Nothing is discarded: this seat changed no file and keeps the fixer's result as it stands. |
| LN385 | taken | This is the second read of the one fix round. All ten gate findings are mended, and none goes to a look round. |
| LN412 | taken | No rule, finding or question about a name. |
| LN364 | not mine | The opening's ten trophies wait on ask `A3-nan-draw`, the author part's work. No gate finding bears on it. |
| LN153 | not mine | No gate finding bears on it. Duck stays kept (synthesis 9.7). |
| LN170, LN171, LN173, LN175 | not mine | The owner's readings (referee O1 to O3). The cage has no pot. |
| LN10 | not mine | The owner's reading (referee O6). |
| LN246, LN252 | not mine | T4's and T5's twins of LN247 and LN256, which are taken above. |
| LN6, LN9, LN178, LN188 | not mine | T1's: the theme and the research. |
| LN8, LN11, LN15, LN18, LN19, LN21, LN192, LN196, LN197, LN198 | not mine | T2's: the story. |
| LN13, LN31, LN32, LN33, LN35, LN199, LN201, LN386 | not mine | T3's mechanic rounds. |
| LN36, LN38, LN232, LN248, LN249 | not mine | T4's module. |
| LN37, LN41, LN42, LN250, LN251, LN253, LN254, LN255, LN354 | not mine | T5's slice and its tuning data. |
| LN16, LN17, LN22, LN23, LN24, LN25 | not mine | T6's style and screen. |
| LN26, LN27, LN28, LN29, LN34, LN40, LN43, LN115, LN116, LN119, LN124, LN127, LN151, LN155, LN156, LN160, LN163, LN165, LN169, LN181, LN182, LN184, LN185, LN193, LN200, LN203, LN204, LN205, LN206, LN207, LN208, LN230, LN356, LN367, LN383 | not mine | T7's screens, art and client. |
| LN39, LN125, LN161, LN415 | not mine | A1's. |
| LN44, LN293 | not mine | A2's. |
| LN388, LN390 | not mine | A6's tuning. |
| LN389 | not mine | F3's. |
| LN126, LN399, LN400, LN401, LN402 | not mine | G2's and G4's screens. |
| LN403, LN416 | not mine | G1's and G3's art. |
| LN202 | not mine | G5's audio. |
| LN231 | not mine | W1's wiki. |
| LN20, LN186, LN187 | not mine | The harness's and the run's. |
| S1-Q1, S1-Q2 | not mine | The owner's questions on the licence and the hook. |

## Decided in this seat

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A design mend whose test is named for the part that builds its card counts as mended (F2, F3, F4, F7, F9) | Hold each open until its card and test are in the lane | A3 works as `several` then `author`, and none of these cards is built, so no test can play them yet. The fixer's brief asks for a test "wherever one can hold it". F4's test would be red on today's `amp` and `scaffold`. | Open a look round in the author part for any of the five whose test is missing when its card lands |
| F1 to F10 are read as the referee's gate findings | Read the owner's readings (O) or the tuning data (T) too | The referee's notes ("F1-F10 gate, O1-O7 owner, T1-T4 tuning to A6") and its section 2 heading. No structured result is on disk. | Name any O or T item as of the gate, and it gets its own read |
| `T5-second-route` is left open for the author part | Answer it or decline it here | It closes on a reading of the built pool on the trusted player. This seat fixes nothing. | Answer it with synthesis 14's design, or decline it to A6 |

## Done and open

**Done.** I read all ten of the referee's gate findings against the fixer's report and the lane as it stands. All ten are
mended: F6 in the lane with two tests, F8 by an existing test, and the other eight as amendments to the synthesis for the
author part. The plan's tests, its dependents, tsc and `mechanic.contract` pass. Nothing is open from this read.

**Open.** No gate finding. `T5-second-route` stays open for the author part's reading of the built pool.

**Left.**

- The author part builds every amended row, each in the same edit as its test: F2's floors and the promise 17 example,
  F3's `cage.check` rule and notes, F4's `Powers` type and two-copies test, F7's Not You test, F9's words, and the
  F1 trophies.
- A3's integrator sets `POOL_IN` to true in `yard/games/beast/test/plan.test.ts` once the pool is in.
- The seven waiting things wait on asks `A3-replay`, `A3-tier-up`, `A3-spend-money` and `A3-run-trophies`.
