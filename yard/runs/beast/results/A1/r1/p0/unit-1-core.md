# A1 r1 p0: unit-1-core

Stage A1 (rules and engine) of `beast`, round 1. This is unit core of the architect's plan
(`run/results/A1/r1/p0/architect.md`). It works in the gameplay lane of `beast` (branch `yard/beast/A1`, base 7fabe1f15).
All of the work is uncommitted in the lane.

## What was done

**The map.** At the base, `content.map-made` failed on beast's seeds 1 and 466. Each failure read "a route meets 3
forks, fewer than 4".

- Cause: about one try in six meets beast's map rules. These two seeds first pass at tries 40 and 52, and the core gave
  up after 40.
- Fix: the budget is now 120, as `MAP_ATTEMPTS` in `yard/packages/core/src/run/map.ts`. `makeMap` takes an optional
  budget. Each try is keyed by the seed, the act and its place, so a larger budget changes only a map that failed every
  try of a smaller one.
- Probe (in my scratch): beast, delve, only-skating and stub-map, on the gate's seeds 1 to 500 and 300 dev seeds, every
  act. Only beast's seeds 1 and 466 differ between 40 tries and 120, and no map is faulty at 120. On beast's act 1 over
  seeds 1 to 10,000, 10 maps are faulty at 40 tries and none at 120.
- `pnpm yard check --check content.map-made` passes on beast (examined 500), delve (1,500) and only-skating (1,500).

**The example forms' tests.** The architect drafted the `choose` action and the `can` check. Their tests are in
`yard/packages/core/test/examples/module-example.test.ts`. They run on the contract fixture with a put-back card added.
The test module is the cairn with plays allowed and the second dummy out of reach.

- `choose` answers a pending put-back: the chosen card goes on top of the draw pile. The step refuses it when no choice
  is open, and for a card that is not in the hand.
- `can` reads a pending choice: the hand's cards are taken, and no play or end of the turn is taken until the choice is
  answered.
- `can` reads an aimed play the same way the step does. A play at a foe the module keeps out of reach is refused, and
  a play at a foe it lets through is taken and strikes.
- A failing `can` names the action's key (`can chooseCard:4 false`, `can play:2:e1 true`). It also reads the hub
  action on the reward screen.

**A defect in the draft, mended.** The `can` body read only `legalActions`, the listed actions. An end of the turn on a
payload the module takes but does not list (the cairn's stack of two) read false, while the step takes it.

- Mend: `can` now asks core `legalAction`, the same test the step uses (`yard/packages/core/src/examples/run.ts`). The
  doc line in `types.ts` says so.
- Regression test: "reads an end of the turn on a payload the module takes but does not list as the step does: taken".
  It fails without the mend.

**The ask `T7-one-way-rests`: closed.** The lookers read the lane at 5d98ae01. At that build the spacing had no
one-room Rest row. Since T5 r5 it has one: `PLAN.spacing.through` holds `10: "rest"`.

- On all 500 of the gate's seeds, row 11 is one Rest room. It is reached by the one way from the last guard post and
  leads only to the boss.
- A lone way on goes straight on (core `run/days.ts`), so no page offers it as a choice.
- It is held by `yard/games/beast/test/map.test.ts` "gives the Rest row under the stair one bunk room".

**Ask filed: `A1-map-tries`, to harness.** The header of `yard/harness/checks/content/map-made.check.ts` says the core
tries forty times. It should name `MAP_ATTEMPTS` and give no number.

## Tests

- `yard/games/beast/test/map.test.ts`, "with no fault on every seed the gate reads, seeds 1 and 466 among them". This is
  the regression test. It reads seeds 1 to `LIMITS["map.seeds"]`. At 40 tries it fails with exactly seeds 1 and 466, and
  at 120 it passes.
- `yard/packages/core/test/run/map-budget.test.ts`, on the stub-map pack:
  - a seed whose first try is met makes the same map at any budget;
  - no map that forty tries met moves;
  - more tries meet a map that fewer could not;
  - a budget of none makes one try.
- `yard/packages/core/test/examples/module-example.test.ts`: the hub on the reward screen, "the choose action" (2) and
  "the can check" (4), all listed above.

## Checks run

- `tsc` is clean on `packages/core`, `games/beast`, `games/beast/client`, `packages/wiki`, `games/delve` and
  `tsconfig.test.json`.
- vitest passes 3,312 of 3,312 in `packages/core`, `packages/wiki` and `packages/content-noir`. These include the
  first game's examples.
- Every other test that makes a map passes, 153 of 153: harness `map-made`, and the map and probe tests of beast,
  delve, only-skating and stub-map.
- `mechanic.contract` on beast passes (examined 6).

## The three measures

These are the rules unit's (sibling edges, second use, fizzle share). This unit adds no rule and no operation.

## What is open

- `A1-map-tries` (to harness): the check's header names forty tries. Only a comment is wrong, and no check fails on it.

## What is not done

- The promise table and the measures belong to the rules unit, and the examples to the three example units. Promises 3
  and 12 use the `can` and `choose` forms tested here.
