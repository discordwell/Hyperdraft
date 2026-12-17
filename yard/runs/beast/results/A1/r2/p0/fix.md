# A1 r2 p0: fix

Stage A1 (rules and engine) of `beast`, round 2, a fix round. Lane: the gameplay lane of `beast`, branch
`yard/beast/A1`, at 8de16b18b. Paths are from the lane's root. Nothing is committed: the stage's end commits the round.

**In one line.** The one fault that held the stage, `client.over-budget` at the stage's end, is mended at its cause:
the client's `test/sweep-sample.test.tsx` drew the whole sweep twice. It now reads each option on one card kind in two
places. The client's typecheck and suite take 16 s, down from 204 s.

## The fault and its mend

Every check of the gate passed (`run/verdicts/A1.json`). The stage's end failed twice on `client.over-budget`: the
beast client's typecheck and suite ran past 121 s and 126 s. LN415 names the cause. Measured at the base (load 7 to 24
on 16 cores): the suite took 204 s wall. `sweep-sample.test.tsx` took 203 s of that, and no other file took more than
17 s. Both typecheck projects take under 1 s.

The test drew `sweep(client, game, { whole: true })`, 25,731 pages, and then every case by name, 12,906 pages. The
unit sweep is 594 pages. `yard/games/beast/client/test/sweep-sample.test.tsx` now holds the same claims as follows:

| Claim | How it is held now |
|---|---|
| By default, every card kind is read in one place at one size | the unit sweep, as before. `kinds` equals the pack's card count, and `places` is 1 |
| Named places are read as named | one card kind in the first two places: `places` is 2 |
| `whole` reads every size of those places | the same kind and places with `whole`: more pages than at one size |
| `whole` with no place named reads every place | `kinds: []`, so nothing is drawn: `places` equals `placesOf(game)`, 25. The default is 1 |
| A sample of places and sizes, never of cards (the guard) | neither the named reading nor the `whole` reading draws more pages than the unit reading |

The gate's page checks still read the sweep whole (`page.every-card-renders`, `page.says-true`: 25,731 pages).

**Regression test.** `yard/games/beast/client/test/sweep-sample.test.tsx` "the sweep, as a unit test and whole > draws
no more pages in a reading of places and sizes than in the unit reading of every kind". I ran it against the old
readings in a scratch probe, and it fails: "expected 12906 to be less than or equal to 594", after 205 s. The guard
counts pages, not seconds, so a loaded machine cannot make it flaky.

## Checks

| What | Result |
|---|---|
| `sweep-sample.test.tsx` alone | 4 of 4, 10.2 s |
| The client step as the stage end runs it (`tsc -p games/beast/client`, `tsc -p games/beast/client/test`, then `vitest run --config games/beast/client/vitest.config.ts`) | clean, then 295 of 295. 16 s wall and 80 s of CPU at load 8 to 10, against a budget of 120 s. Before: 204 s wall and 286 s of CPU |
| `pnpm yard check --check mechanic.contract --game beast` | pass (6 examined) |
| `yard/games/beast/test/rules-file.test.ts`, `yard/games/beast/test/examples.test.ts` | 65 of 65 |

`pnpm game --game beast` runs the same client tests beside the others (`yard/loops/steps.ts` `clientSteps`). Its stage-end
log shows about 250 s spent running failed tests again alone, which matches this file timing out under load. I did not
run the whole-game loop or the gate again: the change is one client test file, which neither content hash covers. The
stage's end and the gate run them.

## The promises: rule, example, test

The trunk merge since r1 (b6d7600e8 to 8de16b18b) changed no file under `yard/games/beast`, so r1's table stands. Every
example runs in `yard/games/beast/test/examples.test.ts`. `test/rules-file.test.ts` holds the rules file against the
pack, the plan and the modules.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 | cage.nerve, cage.door | past-nerve | examples.test.ts |
| 2 | cage.hand, cage.loud | hand-five, loud-everything | examples.test.ts |
| 3 | cage.run-in | run-in | examples.test.ts |
| 4 | cage.push, cage.panic | push-by-class, panic-duck | examples.test.ts |
| 5 | cage.door | door-shuts, empty-keeps | examples.test.ts |
| 6 | cage.short | hold-door, hold-not-offered | examples.test.ts |
| 7 | cage.short, cage.cornered | burst, burst-odd, tenant-burst | examples.test.ts |
| 8 | cage.cornered | cornered-twice | examples.test.ts |
| 9 | cage.their-turn, cage.count | their-turn, prize-move, count-prize | examples.test.ts |
| 10 | cage.door, cage.short | forecast-shut, forecast-hold, forecast-burst | examples.test.ts; end-said.test.ts |
| 11 | cage.win | last-bursts, last-shut | examples.test.ts |
| 12 | cage.hand, cage.put-back | hand-five, played-stays-out, put-back | examples.test.ts; put-back.test.ts |
| 13 | cage.first-hand | first-hand | examples.test.ts |
| 14 | none (the shop) | none | pack.test.ts "promise 14" |
| 15 | cage.hider | hider-found | examples.test.ts |
| 16 | cage.hype | hype-holds, megaphone-turn | examples.test.ts |
| 17 | none (the whole pool) | none | rules.test.ts "promise 17" |
| 18 | cage.picks | hundred-days, hundred-empty, last-one-in | examples.test.ts; refused.test.ts |
| 19 | dare.bet, dare.door, dare.burst, dare.won, dare.lost, dare.cleared | dare-met, dare-held, dare-burst, dare-empty, dare-slam, dare-after-slam, dare-hundred, dare-slam-empty, dare-clears-met, dare-clears-owed, dare-slam-clears, dare-owed-lands, dare-last-fight | examples.test.ts; end-said.test.ts |
| 20 | dare.step, dare.bet | dare-three, dare-used-up | examples.test.ts |
| 21 | none (every dare member the engine calls) | none | pair.test.ts "promise 21" |
| 22 | cage.win | cells-pay | examples.test.ts |
| 23 | none (no example check reads `progress`) | none | cage.test.ts "promise 23" |
| 24 | none (every fight) | none | game.soak.test.ts "promise 24" |
| 25 | none (the whole pack) | none | cage-check.test.ts "promise 25" |

## The three measures

This round changes no rule and no operation, so all three stand as r1 reported them (`run/results/A1/r1/p0/fixer.md`).
Two operations that read the same zone either behave the same at its edge or have an edge sentence that says why.
`stack.second-use` holds in every stacking example: put-back-twice, big-noise-twice, cornered-twice and dare-three.
The fizzle shares are counted by stepping each play's operations again on a copy (no tool counts them).

## Asks

- **Filed:** `A1-sample-template` (harness). The client template's `yard/harness/scaffold/client/test/sweep-sample.test.tsx`
  draws the whole sweep twice, and last-train's copy still matches it. The ask wants the template to read the way
  beast's copy now does. It does not hold beast: beast's copy is mended in its own lane.
- No open ask to gameplay is this stage's to close.

## Decisions

- **`whole` is read on two places, not every place.** LN415 asks the test not to draw every place at every size, and
  the gate's page checks read them whole. The alternative was one kind in every place at both sizes, about 550 more
  pages. To overrule: drop `places: two` from the `whole` reading.
- **Every place is counted with `kinds: []`.** With no kind, the sweep returns its count of places and draws nothing.
  This is the only way to hold "every place when whole" without drawing every place. To overrule: draw one kind in
  every place and compare `places` there.
- **The guard counts pages, not seconds.** Pages are exact on any machine. A lower `testTimeout` in the client's
  `vitest.config.ts` would fail under load and would write the loop's budget into a second place. To overrule: set
  `testTimeout` from `LIMITS["loop.game"]` there.

## Done

- `yard/games/beast/client/test/sweep-sample.test.tsx` rewritten. It holds the same claims plus the page guard, and
  takes 10 s where it took 203 s.
- The client's typecheck and suite: green in 16 s. Filed the ask `A1-sample-template` to the harness.
- No card, relic, foe or place changed, so the art handoff was not written again. No document changed. No file shrank.

## Open

Nothing of the stage's own is left open. The open asks r1 left to other stages still stand: `A1-optional-steps` (A4),
`A1-loops-press` and `A1-map-tries` (harness), and `A1-nine-crowd` (graphics).
