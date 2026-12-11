# T4 r4 p0 unit-4-pack: the content and the whole game's tests

The lane is `yard-trunk-lanes/gameplay` at `28e5cf211`. Paths below are under `yard/games/delve/`. Nothing is
committed. Scratch: `yard-trunk-lanes/delve/scratch/T4/r4/p0/unit-4-pack`.

## What I wrote

| Path | What changed |
|---|---|
| `test/pack.test.ts` | A new block, "the roads' seeds and the growing spikes' offer". Promise 31: the seeds' data. Promise 31's choice: an `it.todo` that waits on A1. Promise 33: the offer over 1,200 reward rolls on each difficulty, with its break. Promise 33: Struck Lode played through the engine as round 5 built it. Promise 34: an `it.todo` that waits on T5. |
| `test/variants.test.ts` | `OPENED_FOR_T5` names the three forks that T4 round 4 opened: `mason-blow`, `temper-step` and `light-room`. Every other fork must be settled. The rest of the rule is kept: at most two forks stay open, and each says what settles it. |
| `test/promises.test.ts` | The plan makes 34 promises, `plan.counts.promises` is their count, and `plan.promises` is `PROMISES`. |
| `content/index.ts` | LN94: `firstMoveShown: true`, with a dated comment. |

## The examples

- **Promise 31, the data.** `SEEDS` is a Drive Home, Raise the Fold and Temper, in that order, one for each road.
  Each seed card's archetype is its road, and one of its operations reads its road's count (`cairn`, `wall`,
  `worked`). A seed comes at the starter's tier, as core's `foundTier` gives every card a run finds.
- **Promise 33, the offer** (LN92 (1), LN78, LN80). `offered(g, difficulty)` rolls `rollCardOffer` 1,200 times on one
  run's state, a third each at a fight's, an elite's and a boss's tier. On Regular and on Hard, Light the Room and
  Struck Lode are each offered.
- **Break: round 6's withdrawal.** The same example runs on a copy of the pack whose two spikes have core's `special`
  rarity. It reads 0 offers for each card on each difficulty. This is LN92 (1)'s regression test.
- **Promise 33, Struck Lode plays as round 5 built it** (section 3; LN80). On the Great Tor's fight, Struck Lode is
  laid on block 1 and the row is then left empty for two more Works. After Work w, its number is w and its loose ore
  is w, every hit on a foe is 3w, and it rings once. A scratch probe (`lode-probe.ts`) printed the same Works.
- **Promise 34** is an `it.todo`. It names LN84's whole-run reading and LN75, and waits on T5.

## LN94 (added while I worked)

Its content half is in my path, so I took it: `firstMoveShown: true` in `content/index.ts`. The member is core's from
harness unit HR (`7c8d0c516`). It reached the trunk in `35ea5240b`, after the lane's base. The gate merges the trunk
before it reads the checks (`trunkAtGate`). T4 round 3's fixer took `movesShown` the same way.

- **In the lane alone:** `tsc` flags the field in `content/index.ts`. Unit `course`'s LN94 case in `course.test.ts`
  fails, because the lane's core does not read the flag yet.
- **On a merged copy** (the trunk at `9cbd0289a`, with the lane's `games/delve` and `docs/yard/delve` laid over it; the
  trunk changes nothing under either since `28e5cf211`): `tsc -p games/delve` is clean. Every delve fast test passes:
  22 files, 493 pass, 3 todo.
- The plan's `scalesSaid` is in `bible/plan.ts`, a contract file. It is the integrator's.

## Checks

| Run | Where | Result |
|---|---|---|
| My nine fast files | the lane | 9 files: 95 pass, 2 todo |
| Every delve fast test, `--maxWorkers=2` | the lane | 22 files: 492 pass, 3 todo, and 1 fail (LN94's case in `course.test`, which waits on the trunk merge) |
| Every delve fast test, `--maxWorkers=2` | the merged copy | 22 files: 493 pass, 3 todo |
| `tsc -p games/delve --noEmit` | the lane | 1 error: `firstMoveShown` in `content/index.ts`, which waits on the trunk merge |
| `tsc -p games/delve --noEmit` | the merged copy | clean |
| `game.soak.test.ts`, one slot of the worker lock | the merged copy | 4 of 4 pass |
| `pnpm yard check --stage T4 --game delve` | the lane | `content.map-made` pass (examined 0), `engine.promise-examples` pass (34), `mechanic.contract` pass (7), `mechanic.scales` pass (22). Both advisories pass. |

The logs are in my scratch folder: `vitest-lane-final.txt`, `vitest-merged-2.txt`, `soak-game.txt` and
`gate-lane.txt`. I did not run `first-minute.soak.test.ts`. Its two lines are the integrator's to read (LN30) and
T5's to judge (LN65).

## Content

The contract asked no other content change. `kinds.ts` gives both spikes the rarity `rare`, so a reward offers them.
`content/seeds.ts` is the architect's. Nothing in `content/`, `mechanics/noise/` or `variants/` reads a name the
contract deleted (`standingCount`, `risingTimes`, the old ops). The variants' titles are unchanged: they are A1's (ask
`T7-variant-titles`).

## Carried and dropped

- **Carried from round 3:** every test the pack had: the ported tables, the names, the meadow's sizes, the dropped
  words, Rubble never forged, LN3, the whole runs in the text game, the soaks, the pair, the kit, the noise, the
  threads and the story. `movesShown` stays.
- **Dropped:** variants.test's rule that every fork is settled. A fork that T4 opens for T5 has no `settled` until T5
  reads it.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Take LN94's content line now, though the lane's core lacks the member until the gate merges the trunk | Leave it to the integrator | LN94 outranks the brief, and `content/index.ts` is my path. Unit `course` wrote its case strict. On the merged copy everything passes. T4 r3's fixer set `movesShown` the same way | Delete the four lines in `content/index.ts` |
| Promise 33's offer is read from `rollCardOffer` on one run's state, 1,200 rolls on each difficulty, split over the normal, elite and boss tiers | Count the offers on the reward screens of whole runs | `rollCardOffer` is what a fight's close calls (`rewards.ts` `rollChoice`). The check is fast and has no player in it | Rewrite `offered` in `pack.test.ts` |
| "Struck Lode still plays as round 5 built it" is shown through the engine on the pack's own fight | Hold its data only | Its numbers come from the section 3 row. The Work's own examples (promises 12 and 22) are unit `work`'s | Delete the test |
| `variants.test` names exactly which forks are unsettled | Allow any unsettled fork that has a measure and a direction | A fork left unsettled by mistake still fails the test | Edit `OPENED_FOR_T5` |
| `promises.test` states 34 | Read the count from the plan alone | A plan that drops a promise together with its test fails | Edit the count |

## Late notes

As `run/late-notes.md` stood at my last read: 94 rows, LN1 to LN94. LN94 was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The pack's three acts stand. |
| LN2 | not mine | The turn is the course's (units `work` and `course`). |
| LN3 | taken | The pack test "no fight of the pack has a step" stands. |
| LN4 | not mine | The theme's verbs are the mechanic's. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | No name was added. The dropped-words test stands. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's. |
| LN10 | not mine | The course's rules. |
| LN11 | not mine | T1's. |
| LN12 | taken | No new key carries the title. `story.test` passes. |
| LN13 | not mine | A story draft's shape. |
| LN14 | not mine | The story stage's. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's. |
| LN17 | taken | Proved through the harness's tests and gate, and the soak ran under the worker lock. |
| LN18 | not mine | T6's. |
| LN19 | not mine | The course's base. |
| LN20 | not mine | T3's round. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | The art plan. |
| LN23 | taken | `variants.test` names the three forks opened with their measure and direction, and keeps the settled rule for the rest. |
| LN24 | taken | No member was worked round. LN94's member waits on the trunk merge, and the merged copy proves it. |
| LN25 | not mine | T7's client hooks. |
| LN26 | not mine | X4b is wired. |
| LN27 | not mine | T5's. |
| LN28 | not mine | A1's. |
| LN29 | not mine | A2's. Fork `spike-bill` stays the variant `ring-and-a-half`. |
| LN30 | not mine | The integrator reads the first minute's soak. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | No string a player reads was added. Test titles only. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. The variants' titles stay for ask `T7-variant-titles`. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. |
| LN41 | not mine | A4's. |
| LN42 | not mine | A2's. |
| LN43 | taken | The content's sizes are unchanged, and the pack test holds them. |
| LN44 | not mine | The roads are the Work's and the contract's. The pack holds their seeds (promise 31). |
| LN45 | not mine | Its (2) is unit `course`'s; (1) and (3) are A4's. |
| LN46 | not mine | A1's. |
| LN47 | not mine | G1's. |
| LN48 | taken | No name moved. The pack's names test stands. |
| LN49 | taken | `open` is empty. Each item would carry `ask` and `band`. |
| LN50 | not mine | The starter is unchanged (the architect's). |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's. |
| LN53 | not mine | `light.order` is unit `course`'s. LN94 adds its first move (below). |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | T5's and A2's. |
| LN57 | not mine | `scales` is the contract's and unit `course`'s. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | T3's. |
| LN63 | not mine | A3's. |
| LN64 | not mine | Unit `player`'s. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |
| LN67 | taken | `movesShown` stays true in `content/index.ts`. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | not mine | The harness's check (ask `LN70-holder`). |
| LN71 | not mine | The roads are the Work's. |
| LN72 | taken | As LN84 and LN92 change it: Light the Room and Struck Lode are offered (promise 33). |
| LN73 | not mine | The roads stand (the contract's). |
| LN74 | not mine | Temper's fork is the contract's and unit `work`'s. |
| LN75 | taken | Promise 34's `it.todo` says that no test fails a road because more copies of its kind do not lift it. |
| LN76 | not mine | T1's. |
| LN77 | not mine | The starter is unchanged. T5 reads it (LN93). |
| LN78 | taken | Light the Room is offered again (promise 33's offer example). Its retune is T5's. |
| LN82 | taken | As LN78. |
| LN79 | not mine | T5's measure. |
| LN83 | not mine | T5's. |
| LN80 | taken | Struck Lode is offered and plays as round 5 built it (promise 33's two examples). |
| LN81 | not mine | T5's measure. |
| LN84 | taken | Promise 34's `it.todo` names its whole-run reading for T5. Promise 33 offers both spikes. |
| LN85 | not mine | The retune is T5's. |
| LN86 | not mine | T5's theories. |
| LN87 | not mine | The block test is unit `work`'s and unit `course`'s. |
| LN91 | not mine | As LN87. |
| LN88 | not mine | The block rule is the contract's. Fork `light-room` is named in `variants.test`. |
| LN89 | not mine | Unit `player`'s. |
| LN90 | not mine | Unit `player`'s. |
| LN92 | taken | Its (1) is promise 33's offer, with round 6's withdrawal as the break. Its (3) is promise 34's `it.todo`. Items (2), (4) and (5) belong to units `work`, `course` and `player`. |
| LN93 | not mine | T5's play rounds. |
| LN94 | taken | Its content half: `firstMoveShown: true` in `content/index.ts`, proved on the merged copy. `course.test`'s case is unit `course`'s and is written. The plan's `scalesSaid` is the integrator's. |

## Done

- Read the brief, `worker.md`, the architect's report, and late notes LN1 to LN94.
- Wrote promises 31, 33 and 34 in `pack.test`, with promise 33's break, plus `variants.test`'s three opened forks,
  `promises.test`'s count, and LN94's content line.
- Ran my files, the game's fast tests on the lane and on a merged copy, the pack's soak under the lock, and the gate.

## Open, worst first

None.

## Not done

- The plan's `scalesSaid` (LN94) is in `bible/plan.ts`. It is the integrator's.
- The trunk merge into the lane is the gate's. After it, `firstMoveShown` typechecks and `course.test`'s LN94 case
  passes, as the merged copy shows.
- Promise 31's choice waits on A1's run layer. Promise 34 waits on T5's whole runs.
- The first minute's soak lines are the integrator's to read (LN30) and T5's to judge (LN65).
