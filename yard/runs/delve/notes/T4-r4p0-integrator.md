# T4 r4 p0 integrator: notes

Lane: `yard-trunk-lanes/gameplay` (branch `yard/delve/T4`, base `28e5cf211`). Scratch:
`yard-trunk-lanes/delve/scratch/T4/r4/p0/integrator`.

## Start

- Read worker.md, the brief, the architect's report and the six units' reports, late notes LN1 to LN94 (LN94 is new
  since the architect: firstMoveShown, course.test's unlit case, and the plan's `scalesSaid`).
- The lane holds every unit's work uncommitted. Join order: contract, course, work, player, pack, forks, docs.
- Items for the join, from the units:
  - LN94: `scalesSaid` in `bible/plan.ts` (mine). `firstMoveShown` and course.test's case need the trunk's HR core
    (`35ea5240b`), which the lane lacks.
  - Fork `mason-blow` arm `topple-fold` cannot differ from as-decided: no deck in its population holds a Topple.
  - `chunkThreadSeconds` 15 underestimates the whole-run chunks (28 s to 52 s measured).
  - `fired` carries no `about.card` (runs.ts reads the card from words).
  - Asks `T7-spike-words`, `T7-wall-mend-words` answered by unit course's words.
  - Docs' as-built lines to read against the joined tree.

## Joined (checkpoints)

- `c84d805ef` contract; `a496dccbd` course; `c1d3af01c` work; `69091ecbe` player; `4f8e4f7b2` pack; `388f3a10a` forks;
  `73f3cc028` docs. Each through `pnpm yard stage checkpoint`, naming its paths.
- `72a3a0b20`: the trunk into the lane, through the harness's own `trunkIntoHeld` (as the gate does), so LN94's core
  member is in. After it: `tsc -p games/delve` clean; delve fast tests 22 files, 493 pass, 3 todo.
- Late notes re-read: LN1 to LN94, nothing new.

## LN94's plan part

- `scalesSaid` in `bible/plan.ts`, keyed by `SCALES`, read off the cards' words at every tier (scratch `words.txt`).
  After the trunk merge the gate holds `mechanic.scales-said`: it failed `scales-unsaid` before, and passes now
  (22 cards, 7 state a count). All five T4 gates pass (gate-2.txt).

## The join's own changes (checkpoint "integrator join")

- `port.ts`: `fired` carries `about: { card, block }`, so `runs.ts` credits a fire's hits by uid, not its words.
  `course.test` asserts it on the beside-the-course fire.
- Fork `mason-blow`: the mason is granted a Topple after fight 6 (`MASON_WITH_TOPPLE`, mason-blow only), so arm
  `topple-fold` reads. Regression test in `forks.test`: every whole-run arm's switch is read by a card some deck of its
  population holds; it fails with `plans: ROAD_PLANS` (shown), passes now. On dev seeds 0 to 4 the arm now differs
  from as-decided (Topple 8% of the mason's damage as decided, 19% under topple-fold; Works at height 103 against 84).
- `forks.json`: mason-blow's measure and population words; `chunkThreadSeconds` 15 to 30 (whole-run chunks: about
  6 s for 5 seeds of mason-blow, 11 s for light-room, so 20-seed chunks of about 24 s and 44 s; weighted over the 156
  chunks about 29 s).
- synthesis: 16.1 items 8 and 11, 16.4's mason-blow row, 17.2's scalesSaid words.
- Fast suite: 22 files, 494 pass, 3 todo. tsc clean.

## The loop, the first minute, the routes

- `pnpm game --game delve`: ok in 81.8 s (fast tests 267 files, 4451 pass). Log `game-loop.txt`.
- First minute (fork fell-turn's runner, 20 dev seeds, 1 slot): Hard order 42.5% budget 1.8%; Regular 44.3% / 1.5%.
  The order line is under 44.8% on both (round 3 read 46.2% and 50.0%). `first-minute.soak.test.ts` fails its two
  line tests (the other soak tests pass). Probes: the leaf's new terms are not the cause (none of the three: Hard
  41.6%); planting walls that also count for Drive Home (round 4's wider count) gives Hard 48.2%, Regular 49.7%. Cause:
  Drive Home counting Cairns only (LN44, round 5). T5's by LN65.
- Routes (`--runs 0`, seed 1, 2 workers): 0 arranged routes. The Fold "rides" (1.45 with one wall); Drive Home
  pool-fed (16 of 96; 3.99 with one Cairn); Temper and Topple dead; Light the Room and Struck Lode self-starting.
  The same module on the pre-merge tool (scratch worktree at 73f3cc028, removed): 1 arranged route, the Fold 6.03 with
  three walls; Drive Home 17.75 with three Cairns. Cause: d6967fb5f takes each partner once. Ask `T4-routes-copies`.
- Asks answered: `T7-spike-words`, `T7-wall-mend-words`. Filed: `T4-routes-copies` (harness).
- Late notes re-read: LN1 to LN94; nothing new.

## End

- Synthesis 16.1 item 12 and 19 items 7 and 8 written (`6d5fb4f52`). Gate at `6d5fb4f52`: five gates pass. Lane clean.
- Sweeps pass; the small fire census on delve passes (no crash, invariant or endless run).
- Report: `results/T4/r4/p0/integrator.md`. Late notes at the last read: LN1 to LN94.
