# T4 r2 p0 integrator: the cage and the dare, joined

The lane is `yard-trunk-lanes/harness`, branch `yard/beast/T4`, head `6e996a13d`. Every path below is from its root.
The tree is clean. No browser or server was started.

## What was joined

One checkpoint for each result, in the architect's order, each naming its paths:

| Commit | Unit |
|---|---|
| `e41fc52ed` | architect: the plan, the forks file, the shared types, both tunings, the 53 kinds, the keys; the pen and its tests deleted (each shrink stated: LN186, LN187) |
| `95a367290` | unit 1, paths |
| `7d904990e` | unit 2, rules |
| `c6b21e739` | unit 5, words |
| `994467635` | unit 4, worth |
| `df795a15d` | unit 3, cage |
| `ca211da82` | unit 6, dare |
| `0c712c4b6` | unit 8, map |
| `62b0183ef` | unit 7, pack (`variants/count-up.ts` deleted, shrink stated) |
| `23610a69f` | unit 9, forks |
| `72f7a5c45` | unit 10, docs (`--amends`: LN248, LN249) |
| `e7e0cb807` | integrator: the contract changes the units asked, and the gate's test |
| `c8a76d7ab` | integrator: a size arm refused by the session |
| `6e996a13d` | integrator: the document's `progress`, `init` and `call` rows as built (`--amends`) |

`bible/forks.json` went in the architect's checkpoint. Its `job` line is unit 9's.

## What I changed at the join

1. **The contract changes the units asked for.** `types.ts` now has `ThingView.star`, `CagePort.count` (units 2 and 3)
   and `CaseData.calls` (unit 3), and the `written` comment counts the call list. The port's stopgap types (`Port`,
   `View`) and the data file's `CaseCage` are deleted, and their callers use the contract's types. The plan's
   `"your bars"` pattern now matches a share of the bars, so Behind the Bars' better face ("three quarters of your
   bars") states its count (unit 5). The scales test's code for that known gap is gone.
2. **The log names the thing** (unit 5's optional change). The port passes `cageSay` as `emitMech`'s `say`. A line
   now reads "Hall Moth 1 runs into the cage.", not "A thing runs into the cage.", and a count line gives its new
   total. The regression test is in `words.test.ts` ("the cage's events reach the log in its own words").
3. **The loop's one failure was a real defect.** `packages/players/test/arm.test.ts` still played the pen's forks.
   `session new --arm` refused only an arm with `size`, but fork gate's arms carry `sizes`. So
   `--arm gate:boss-as-rooms` played the game unchanged under the arm's name. On the old code it exits 0.
   `bin/session.ts` now refuses either kind, and the test plays the cage's forks. The regression test is
   "refuses an arm the fork does not have, naming its arms, and a size arm".
4. **The gate's test** (`game.test.ts`). The pack fails `mechanic.contract` on `mechanic.cleared` alone (below). The
   plain pass is an `it.fails` named by the ask. A new test holds that the pack's only fault is that one. Another
   reads the check on the pack with the dare's `cleared` taken out (`unsaid`): it passes, with every walk of the
   probe. The L62 and progress breaks are planted on `unsaid`, so the probe reaches them.
5. **One plant the probe cannot see on this pack.** `mechanic.held-falls` sets progress to the larger of the
   module's own progress and its held count. The probe does reach a held door after two pressed ones (31 times), but
   by then the cage's own progress is already the larger, because each press shuts a door. So the planted progress
   never falls. Filed `T4-held-falls-masked` to the harness, and the break is an `it.fails` named by it. The cage's
   own progress never falls (promise 23, `cage.test.ts`).
6. **The document.** Unit 3 built the call list. Section 13.1's `init`, `enemyOp` and `progress` rows still said an
   arrival is counted as it comes in. They now say the call list is counted as the fight starts.

## Verification

- `npx tsc -p games/beast --noEmit` is clean, and with `--noUnusedLocals` it reports nothing in the game.
- `vitest games/beast/test`: 20 files, 420 passed, 2 expected fail (the two `it.fails` above). The soak file passes
  6 of 6.
- `pnpm game --game beast` at `c8a76d7ab` is ok: 36 steps in 179.6 s, with fast tests at 5424 passed and 4 expected
  fail. The first run failed on `arm.test.ts` (item 3). Its "harness shapes and briefs" step timed out under load and
  passed when run again alone.
- `pnpm yard check --stage T4 --game beast` at `6e996a13d` (verdicts in the game's scratch,
  `checks/beast/verdicts/T4.json`):

| Check | Class | Verdict |
|---|---|---|
| `content.board-ways` | gate | pass, 316 boards |
| `content.map-made` | gate | pass, 500 maps |
| `engine.promise-examples` | gate | pass, 25 promises |
| `mechanic.contract` | gate | **fail**: "a cleared room was held open 4 times" (ask `T4-cleared-stays`) |
| `mechanic.scales` | gate | pass, 53 |
| `mechanic.scales-said` | gate | pass, 53 |
| `content.card-words` | band | pass, 108 faces, within `cards.words` |
| `page.look-alike` | advisory | pass, 54 (it reads no card's fate here: `T4-look-alike-fate`) |
| `research.entries-list`, `research.names-list` | advisory | pass |

The only blocking gate is the harness's. Its probe fells a room by setting every health to 0 and settling. Under
`atZero: "stays"` that removes no one, so any game like this one that has a `cleared` say fails. With the dare's say
taken out, the same check passes in full (the `game.test.ts` test above, and `dare.test.ts` on the fixture).

## Asks

- Closed, with their answers in this round: `T7-post-word` and `T7-call-twice` (unit 8), `T5-nan-take` (unit 7), and
  `T7-burst-half` (the plan's promises 4, 7 and 24 state the cage's rule; the pen's fork is gone).
- Filed: `T4-held-falls-masked` (harness).
- The units filed these, still open: `T4-cleared-stays`, `T4-look-alike-fate`, `T4-hero-lost`, `T4-zero-pay`,
  `T4-row-counts`, `T4-count-same-step`, `T4-gated-makers` (harness), and `T4-cage-marks` (graphics).
- `T4-probe-held` still reads open. Its answer is on the trunk (`667ab7575`, the probe's hold-then-let walk). It is the
  harness's to close.

## What I kept from my last result, and why

Round 1's pen is gone (LN187) and is kept under the tag `beast-v0.5` (LN186). From round 1's join I kept the method:
one checkpoint for each result, every shrink stated, and each probe gap held as an `it.fails` named by its ask, never
worked around by hand (B5.18). I also kept the port passing its own `say`, so each log line names its things. Round 1's
integrator made that fix for the pen, and this round makes it for the cage. The units' reports say what each kept of
round 1's files.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Keep the dare's `cleared` say. The gate fails on it and waits on `T4-cleared-stays` | Delete the `cleared` line so the gate passes now. The run's close then judges the same dares by the same marks, before the case pays | LN248 asks that the dare hear such a door "before the fight closes". Only the say does that. The fault is in the harness's probe, and every other walk passes without the say | Delete `cleared:` in `mechanics/dare/index.ts`, make game.test's `it.fails` a plain `it`, and word promise 19 and 13.2 "as the fight closes, before the case pays" |
| Hold the held-falls plant as an `it.fails` named by a new ask | Drop the test, or write the progress fall by hand | The plant is the harness's measure of its probe (B5.18). The cage's own progress is held by promise 23 | Delete the test |
| Widen the plan's bars pattern to a share of the bars | Bend Behind the Bars' words to "every bar but a quarter" | The words say what the card does. Every face's statement now matches strictly | Put back the pattern in `bible/plan.ts` and `shareOfBars` in words.ts |
| The session refuses an arm with `sizes` as it refuses one with `size` | Play it as the game | A run cannot grow the measure's boss. Played under the arm's name, it reads as the arm it is not | `withArm` in `packages/players/bin/session.ts` |
| Join unit 7's renames: Dead Air is Buffering, Ram is Swivel, Ready or Not is Here I Come | Keep the names LN161 and round 1 used | `titles.py check` lists each as an SCP Wiki entry title, and LN12 bars them. The junk card still states its `says` (LN161) | `BUFFERING` in `content/index.ts`, `things.ts` |

The architect's and each unit's decisions are in their reports (`architect.md`, `unit-*.md`). I joined them unchanged.

## Late notes

When I last read `late-notes.md`, it held LN6 to LN256 (109 rows). No row came while I worked. The result lists each
row.

## Done

- Joined the ten units and the architect, with one checkpoint each, plus three integrator checkpoints.
- Made the contract changes the units asked for, and fixed the one defect the loop found, with its regression test.
- The loop passes. Every gate check but `mechanic.contract` passes, and that one fails on the harness's ask alone.
- Closed four asks and filed one.

## Open, worst first

1. `mechanic.contract` fails at the gate on `mechanic.cleared`. It waits on `T4-cleared-stays`.
2. Three text-game lines are wrong, and each waits on a harness ask. A held door reads "You lose 8 nerve."
   (`T4-hero-lost`). The map's Ahead line says "0 prize money" (`T4-zero-pay`). The enemy row prints "Counted 1"
   (`T4-row-counts`).
3. Spooked and a prize are drawn on no screen until graphics draws the cage's marks (`T4-cage-marks`).
4. The held-falls plant goes unseen on this pack (`T4-held-falls-masked`).
5. `page.look-alike` cannot see a pair that differs only in being used up (`T4-look-alike-fate`). It is advisory.

## Left for later stages

- T5's `content.counts-explained`, read early by unit 4, finds three faults. Hype stands at 3 from The Biscuit Tin in
  fights whose deck nothing reads it with. Cornered is raised and spent in one step (`T4-count-same-step`). The big noise
  is read in too few fights (`T4-gated-makers`). The choice for Hype is A3's (a reader beside the Tin, or the Tin
  priced) or T5's.
- The dare is not simulated. `NEAR_OFF` and `GOLD_WORTH` are draft weights that no measure has read (T5).
- The Hard pieces are not 12.6's "threes with a Keter". Room lines name things their fights do not deal (A1, A4).
- `runWorth` stays at 1 until a person's recorded runs size it.
