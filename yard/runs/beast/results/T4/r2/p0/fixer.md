# T4 r2 p0 fixer: the cage and the dare, mended

The lane is `yard-trunk-lanes/harness`, branch `yard/beast/T4`, base `6e996a13d`. Paths below are from its root.
Nothing is committed: the stage's end commits. No browser or server was started. Scratch:
`yard-trunk-lanes/beast/scratch/T4/r2/p0/fixer`.

## Result

The gate passes. All ten checks pass at `6e996a13d+dirty`, `mechanic.contract` among them (`gate-final.log` in scratch).
Each of the verifier's 16 findings is fixed or filed:

- Finding 1: the gate's one failure, fixed.
- Finding 3: a real defect, fixed.
- Finding 11: one rounding, now `sim.py`'s.
- Findings 2, 4 to 13: covered. Each surviving break now fails a test.
- Findings 14 to 16: lines another lane owns, each held by an ask.

| Check | Result |
|---|---|
| `npx tsc -p games/beast --noEmit` | clean |
| `vitest --project game games/beast/test` | 19 files, 436 passed, 1 expected fail (`T4-held-falls-masked`) |
| `game.soak.test.ts` | 6 of 6 |
| Harness, core and protocol tests that read beast (`fight-ends`, `probe-risk`, `mechanic-contract`, `open-asks`, `packages/core/test`, `packages/protocol/test`, `routes-shape`, `players/test/arm`) | 76 files, 496 passed |
| The breaks, re-run on a copy-on-write clone (`bin/mutate.py`, `muts.json`, `muts.tsv`) | 25 of 25 caught |

The 25 breaks are:
- the verifier's 21 survivors that are still real;
- `i-call-twice` and the Cornered rounding, written again for the fixed code;
- the dare's say put back;
- the close's judging cut.

## What changed

1. **The dare states no `cleared` say** (finding 1). The say brought no one in, so it could not hold a room open. It
   only judged dares before core set the outcome. `run.close` judges the same dares by the same marks as the fight
   closes, before the case pays. The T3 r5 referee's G3 names "its `cleared` say or `run.close`". The money and the
   debt are unchanged: the verifier's G3 script on the real pack still gives +14 prize money and a debt of 10
   (`probe/g3-fixed.txt`). In the text game, the dare's lines now follow "Fight won on turn 1." (`probe/g3-narrate.txt`).
   - `game.test.ts`: the pack's contract test is a plain `it` that passes. The `unsaid` copy is gone, and the plants
     read the pack itself.
   - `dare.test.ts`: the say's own test is now "the run's close judges a slammed door that clears the room as the
     fight closes, and pays it before the case pays". The duplicate run of promise 19 and `withoutSay` are gone.
   - `bible/plan.ts` promise 19 and `synthesis.md` 6, 13.2, 13.4, 13.5, 20.1 and 20.2 now say "as the fight closes,
     before the case pays". The checkpoint must name this amendment (`--amends`).
2. **A boss's call brings each place on its list once** (finding 3, 13.1). `call` refused a call only once the number
   of arrivals reached the list's length. It now keeps the places that came in `CageState.called`
   (`mechanics/types.ts`, `emptyCage`).
3. **Cornered rounds down** (finding 11). 2.6 says "half again as hard" and gives no rounding. The architect's rule
   is to follow `sim.py`, which cuts a hit to a whole. A Cornered 9 now hits 13, not 14. `corneredStacks` uses
   `Math.floor`, and synthesis 8.5 says so. Peer Pressure stays half up, as `sim.py` plays it, and a test now holds
   it.
4. **Regression tests**, each shown to fail on its break:

| Finding | Break(s) | Test |
|---|---|---|
| 1 | `d-say-back` | `game.test.ts` "passes: the plan's two modules are the pack's, they fit the contract, and every walk of the probe runs clean" |
| 1 (LN248) | `d-close-nosettle` | `dare.test.ts` "the run's close judges a slammed door that clears the room as the fight closes, and pays it before the case pays (G3, LN248)", and promise 19 |
| 2 | `p-restore-none` | `cage.test.ts` "promise 7: a burst lets a moth out at half its nerve through core's heal, so a quiet Put Up Bars does not send it back in (LN152)" |
| 3 | `i-call-twice` | `cage.test.ts` "13.1: a boss's call brings each place on its list at most once: ..." |
| 3 | `i-call-arrived-early` | `cage.test.ts` "12.4: a thing a boss calls in counts from the turn after it came: ..." |
| 4 | `p-nerve-nosource` | `cage.test.ts` "Fright lowers a thing's nerve through core's loseHp with its card as the source (LN36, LN115)" |
| 5 | `p-draw-zero` | `cage.test.ts` "Previously On through the engine draws one more for each card a card has drawn this turn (L26)" |
| 6 | `p-push-nobps`, `p-count-one` | `forks.test.ts` "each arm reaches the cage in play, through its port": fork push, fork gate, fork left |
| 7 | `i-block-replace` | `cage.test.ts` "12.2: a won fight's cells join the block after the cells of the run's earlier fights" |
| 8 | `d-from-kept` | `dare.test.ts` "13.2: a dare taken after a slammed door and carried over an empty cage is judged by the next turn's first door", and its planted break |
| 9 | `d-bill-bar` | `dare.test.ts` "promise 21: a forfeit that lands while the bars stand takes none of them, under the engine's own L62 comparison", and its planted break |
| 10 | `r-echo-cage`, `r-lock-nopanic`, `r-doubletake-nerve` | `rules.test.ts` "corners the words leave to the rules": Everybody Back In, A Hundred Days, Double Take |
| 11 | `r-push-floor`, `r-corner-floor-ceil` | `rules.test.ts` the same block: Peer Pressure, Cornered |
| 12 | `i-cut-negative`, `p-hit-times-one`, `p-hit-hesitate` | `cage.test.ts` "12.1: a guard's Cut the Bars takes the bars down to none and no lower, ..." and "a thing's shown hit is its move's largest and how many times it lands, and nothing for a thing holding a prize" |
| 12 | `e-rest-heal`, `p-row-off` | `pack.test.ts` "heals three tenths of his health at a Rest, ..." and "a fight entered from the plan's second row writes its cells on row 2, ..." |
| 12 | `v-cage-cheap` | `value.test.ts` "LN38: a door whose bars hold is worth each thing it shuts in at its standing price, and its cell's prize money" |
| 13 | `co-bars-says-up`, `co-hype-turn` | `counts.test.ts` "LN232: each sentence claims exactly the sources play shows raising and lowering its count, no more and no fewer" |

The cage fixture gained two fights for these tests: `callers` (a list of two places) and `call_counting`.

## Asks

- Filed to the harness: `T4-nan-order` (finding 15: core offers Nan's three things before the home scene in which she
  says "Take one."; seen in the verifier's session) and `T4-incoming-hold` (finding 16: "Incoming: 15" counts the
  burst while the control also offers the hold; seen again on the pack, `probe/held.txt`).
- Finding 14, the Two Guards' close line: ask `T7-close-true` already holds it, to gameplay, stage A1.
- `T4-cleared-stays` stays open for the harness. Its probe still cannot clear a room under `atZero: "stays"` for a
  game with a say. Beast no longer waits on it.

## What I kept from my last result, and why

My base is round 1's fixer result and what it merged. Round 1's pen is gone (LN187) and kept under `beast-v0.5`
(LN186). So nothing of round 1's fixes carries over in code. I kept round 1's method:
- each finding fixed at its cause;
- each defect held by a test shown to fail on its break;
- each chassis line filed to its owner, never written by hand (B5.18).

I kept this round's build as the integrator joined it. Every change is one of the four above.

## Decided in this seat

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| Delete the dare's `cleared` say, so the gate passes now | Keep it, and leave the gate failing on `T4-cleared-stays` | The say brought no one in. G3 allows `run.close`. The pay, the debt and promise 19's nine fights are the same, and a break that puts the say back fails the gate | Put `cleared: { most: 1, say: (es, s) => settle(es, dareOf(s), true) }` back in `mechanics/dare/index.ts`, and make game.test's pass an `it.fails` named by the ask |
| Promise 19 says "as the fight closes, before the case pays" | Keep "before the fight closes" | The close runs after core's `encounterEnded` and before `closeCase`. The cage still marks the door before the fight closes, as LN248 asks | `PROMISES[18]` in `bible/plan.ts` and synthesis 20.2 |
| Cornered rounds down | Keep rounding up | 2.6 gives no rounding. `sim.py` truncates a hit. The architect's rule is to follow `sim.py` where the words leave a case open | `Math.ceil` in `corneredStacks`, and its test |
| Track called places in `CageState.called` | Derive them from the things that arrived | Two places on one list can name one kind, so only the place itself tells them apart | `call` in `mechanics/cage/index.ts` |
| Findings 15 and 16 as asks to the harness | Change `packages/core` or `protocol`, which this lane's paths allow (L2) | Both are lines the chassis prints for every game. This run's chassis lines are answered by harness commits (LN124, LN229). B5.18 | Make the change in core, and close the asks |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN256 (109 rows). No row came while I worked. The result
lists each row: those this stage builds or keeps are `taken`, and the rest belong to other stages.

## Done

- Fixed the gate's one failure, the call that came twice, and Cornered's rounding.
- Added a test for each of the verifier's surviving breaks, and showed it fail on that break: 25 of 25.
- Filed two asks, and amended the synthesis and the plan where the say's removal made a sentence untrue.

## Open, worst first

1. A held door reads "You lose 2 nerve." before "You hold the door, and lose 2 health." (`T4-hero-lost`, harness;
   seen again in `probe/held.txt`).
2. "Incoming" counts the burst while the hold is offered (`T4-incoming-hold`, harness).
3. Spooked and a prize are drawn on no screen (`T4-cage-marks`, graphics).
4. The map's Ahead line says "0 prize money" (`T4-zero-pay`, harness).
5. The enemy row prints "Counted 1" (`T4-row-counts`, harness).
6. Nan's three things come before her line (`T4-nan-order`, harness).
7. The Two Guards' close says "two guards in one cell" when they were caged one at a time (`T7-close-true`, A1).
8. The held-falls plant goes unseen by the probe on this pack (`T4-held-falls-masked`, harness).
9. `page.look-alike` cannot read a card's fate on this game (`T4-look-alike-fate`, harness; advisory).
