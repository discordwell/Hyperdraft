# T4 r1 p0 integrator: the pen and the dare, joined

The lane is `yard-trunk-lanes/harness`, branch `yard/beast/T4`, head `bb63807ae`. Every path below is from its root.
The tree is clean.

## What was joined

One checkpoint a result, in the architect's order, each naming its paths:

| Commit | Unit |
|---|---|
| `74bfa7fa3` | architect: the plan, the forks file, the shared types, both tunings, the 32 kinds, the keys |
| `263d0b56a` | unit 1, press |
| `2d800edf5` | unit 3, words |
| `81a32895c` | unit 2, pen |
| `6ed4218d1` | unit 4, dare |
| `f49e4f6e7` | unit 6, map |
| `f16183c6c` | unit 5, pack |
| `ae3595ba6` | unit 7, forks |
| `6a695db4b` | unit 8, docs |
| `297dd7aa2` | integrator: the pen reads the hiders a case lists |
| `f43dfb1f9` | integrator: the contract changes the units asked |
| `7502f06f6` | integrator: the breaks of synthesis 19.3 that no test made |
| `bb63807ae` | integrator: the docs notes as built |

No unit's work broke the loop: `pnpm game --game beast` passed at the units' join (`6a695db4b`, 108.6 s).

## What I changed at the join

1. **The pen ignored the map's hiders** (found by units 6 and 7). The map lists a room's hiders on its case
   (`mech.pen.hides`), and the pen read only a thing's own data, so nothing in the pack hid and fork `hidden` measured
   fights with no hider. `mechanics/pen/data.ts` now has `parseCase` and `hidersIn` (a thing's own `hides`, or its
   case's list). The pen's `aimed` and `intentHidden` read it. `penCheck` refuses a case whose hiders are not in its
   room. `players/record.ts`'s copy is gone, and its callers import the pen's. `types.ts` gains `CaseData`.
   - Regression: `game.test.ts` "promise 14: the coat rack's chair, a hider by its case's list, hides its intent until
     a card is aimed at it". It and the forks test's hider test fail without the fix.
   - Fork `hidden` at one dev seed now reads 36% of intents hidden in the hiders' fights. Before the fix it read none.
2. **The units' contract asks.**
   - `port.ts` passes `penSayIn` as `emitMech`'s `say`, so each line names its things ("The door shuts on two: Office
     Chair 1 and Office Chair 2.", read in a real fight of the pack).
   - `walked` is a new `PenEvent`: the High Ceiling's walk-out is told. `rattle` emits it, `penSay` words it, and
     `press.test.ts` reads it.
   - `DareState.mat` is in the contract, and the `bestShut` comment says what the dare reads. `DareFight` is gone.
   - Unit 1's `burstNow` ask was already done: `enemyOp` `open` calls `burstPen`. The pack's `people` was already set.
3. **Synthesis 19.3's breaks.** Three had no test.
   - A hand smaller the turn after a card that draws: `pen.test.ts` gains promise 22 through the engine. Its break is
     `draw` read from the draw pile alone, which fails "expected 3 to be 8".
   - A day card that chalks on an empty pen: `pen.test.ts` gains a promise 9 example with A Week Goes By. Its break is
     round 1's `days: "any-pen"`.
   - `progress` that falls at a burst, by `mechanic.contract`'s probe: **not caught.** Promise 20's example catches it.
     The probe's walks read 119 fight states on the pack, and none has a thing held. Every pen starts with no bars, so a
     thing that runs in on a held door bursts out in the same press. Filed ask `T4-probe-held`. The test is an
     `it.fails` named by the ask in `game.test.ts`, and it flips when the probe reaches a held pen.
4. **The docs notes** (unit 8's open item). Section 11's and 20's notes now give the three status stand-ins for the
   leaf, the `walked` event, the door's name without a head count (`T4-door-heads`), and hiders on the case.

## Verification

- `pnpm game --game beast` at `bb63807ae`: ok. Fast tests: 4567 passed, 2 expected fail, 22 skipped. It took 530 s,
  waiting on worker slots under load, against 108.6 s at the units' join.
- `vitest --project game games/beast/test`: 15 files, 242 passed, 2 expected fail. The two are `T3-map-rules` (unit 6)
  and `T4-probe-held`.
- `vitest --project soak games/beast/test/game.soak.test.ts`: 4 passed in 78 s.
- `pnpm yard check --stage T4 --game beast` at `bb63807ae`: all five gates pass (`content.map-made` 500,
  `engine.promise-examples` 25, `mechanic.contract` 6, `mechanic.scales` 32, `mechanic.scales-said` 32). Both advisories
  pass. The verdicts are in the game's scratch (`yard-trunk-lanes/beast/scratch/checks/beast/verdicts/T4.json`).
- The new lines pass `belongs.py check` and `entries.py check`.
- The plan is `bible/plan.ts`. `bible/screens.json` was already there. `bible/forks.json` holds 7 forks and 19 arms, and
  its job parses through T5's (`forks.test.ts`).

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A thing hides by its own data or by its case's list, read in one place (`pen/data.ts` `hidersIn`) | Hiders on the thing only, as `types.ts` had it, with a hiding thing added to `things.ts` | Synthesis 8: only the hider hides, and the chair hides at the coat rack but not in Two Chairs. The map and the runner already wrote the case's list | Drop the case list and add a hiding kind of thing |
| The walk-out under the High Ceiling is the event `walked`, n the things that walk | No event (unit 1's build) | Unit 1's ask. Without it no line or screen says the pen emptied | Remove `walked` from `PEN_EVENTS` and `rattle` |
| The probe's break is an `it.fails` named by ask `T4-probe-held` | Walk a held pen into a burst by hand in the test | The probe is the harness's (B5.18): a gap in it is an ask, never hand work | Answer the ask; the test flips |
| The run's other changes stayed as the units built them (the opening's order, Riled off at the turn's start, the dare's "gold" words) | Undo them to the architect's words | Each is argued in its unit's report, with tests | Each unit's "How to overrule" |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40. No row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. |
| LN7 | taken | The hundred is `PEN_TUNING.hundred` with its dated comment. No number moved. Fork `hundred-days` measures both arms. |
| LN8 | not mine | T2's. |
| LN9 | not mine | T1's. |
| LN10 | taken | The joined names keep section 3's. My new lines pass the research lists. |
| LN11 | not mine | T2's. |
| LN12 | taken | (3): a thing leaves a fight only by a cage (promise 1, `atZero: "stays"`). No key carries a title word (`story.test.ts` passes). |
| LN13 | taken | Three routes in `plan.archetypes`, each scaler stated through `scales`. |
| LN14 | taken | `pen/scales.ts` is joined with the module. `mechanic.scales` and `mechanic.scales-said` pass. |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. My scratch files are in my seat's folder. |
| LN17 | not mine | T6's. |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | taken | The pack travels the Site's plan (`content.map`), and `content.map-made` passes on 500 maps. |
| LN22 | not mine | T6's drawing. |
| LN23 | not mine | T6's. |
| LN24 | taken | The play control says what it does ("End turn: hold the door"). The head count waits on `T4-door-heads`. |
| LN25 | not mine | T6's. |
| LN26 | not mine | T7's. |
| LN27 | not mine | T7's. |
| LN28 | not mine | T7's. |
| LN29 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's round 2. |
| LN32 | not mine | T3's round 3. |
| LN33 | taken | The map's `from: { hard: 6 }` with its dated comment is joined, and `content.map-made` passes. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | taken | Every scare and Loud number is the pen's event. The pen lowers nerve through `loseHp` and keeps panic. Promise 24's example passes. |
| LN37 | not mine | T5's. |
| LN38 | taken | All of its members are joined: `atZero`, one caged `defeatEnemies` a press, `cardOp`, `scales`, `value`, `caged` and `beat`, `playedStaysOut` and `scalesSaid`. |
| LN39 | taken | The map's `counts: { hard: { least: 3, most: 3, ways: 2 } }` is joined, and `content.map-made` passes. |
| LN40 | not mine | T7's. |

## Done

- Read the brief, the late notes, the architect's and the eight units' reports.
- Joined the eight units and the contract in thirteen checkpoints, each naming its paths.
- Fixed the pen's hiders, with a regression test. Made the four contract changes the units asked for.
- Made the three 19.3 breaks that had no test. Two are caught. The third is filed as `T4-probe-held`.
- Corrected the docs notes. The loop, the soak and the gate pass at `bb63807ae`.

## Open, worst first

1. `T4-probe-held`: `mechanic.contract`'s probe never reaches a held pen, so it cannot catch a `progress` that falls
   at a burst. Promise 20's example catches it.
2. `T4-leaf-statuses`: the pack states Grit, Exposed and Bleeding, which nothing applies, only so the search's leaf is
   not NaN.
3. `T4-fright-say`: the text game says each scare as "loses N to Bleeding".
4. `T4-door-heads`: the play control cannot say "shut the door on two".
5. `T4-owed-line`: the run line still shows a forfeit for the fight in which it was paid.
6. `T4-relic-words`, `T4-hero-health`, `T4-money-words`, `T4-map-act-leads`, `T4-hero-speaker`: words and stand-ins
   for the harness.
7. Indoor Voice's "his last is one louder" (7.3) is not built. Its words leave it out.
8. The two power cards end "Exhaust." where the rules say "used up". This is core's keyword word.
9. `T3-map-rules`: a Rest room cannot offer both rest and a page. It is an `it.fails` in `map.test.ts`.
