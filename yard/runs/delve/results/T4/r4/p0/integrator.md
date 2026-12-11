# T4 r4 p0 integrator: the three roads, joined

The lane is `yard-trunk-lanes/gameplay`, branch `yard/delve/T4`, from `28e5cf211` to `6d5fb4f52`. Paths are from the
lane's root, and paths with no folder are under `yard/games/delve/`. Scratch:
`yard-trunk-lanes/delve/scratch/T4/r4/p0/integrator`.

## Joined

The contract and the six units' work are committed one checkpoint each, through `pnpm yard stage checkpoint`, in the
architect's order:

| Commit | What |
|---|---|
| `c84d805ef` | contract: `mechanics/types.ts`, `course/kinds.ts`, `tuning.ts`, `standing.ts`, `scales.ts`, `content/seeds.ts`, `bible/plan.ts`, `bible/forks.json` |
| `a496dccbd` | unit course: `course/index.ts`, `data.ts`, `port.ts`, `words.ts`, `forecast.ts`; `test/course.test.ts`, `course-check.test.ts`, `scales.test.ts`, three `probes-*.test.ts` |
| `c1d3af01c` | unit work: `course/work.ts`; `test/work.test.ts`, `first-minute.test.ts`, `helpers/fake-port.ts`, `helpers/first-minute.ts` |
| `69091ecbe` | unit player: `course/value.ts`; `test/value.test.ts` |
| `4f8e4f7b2` | unit pack: `content/index.ts`; `test/pack.test.ts`, `variants.test.ts`, `promises.test.ts` |
| `388f3a10a` | unit forks: `players/runs.ts`, `forks.ts`, `measures.ts`, `decks.ts`, `record.ts`; `test/forks.test.ts`, `runs.test.ts` |
| `73f3cc028` | unit docs: `docs/yard/delve/mechanic/synthesis.md` |
| `72a3a0b20` | the trunk into the lane, through the harness's own `trunkIntoHeld` (the merge the gate makes) |
| `d6c662ff7` | integrator: LN94's `scalesSaid` in `bible/plan.ts` |
| `0258255bb` | integrator: the join's fixes (below) |
| `6d5fb4f52` | integrator: the readings in the document |

No unit's work broke the loop. Before the trunk came in, one test failed: LN94's case in `course.test.ts`, which
reads core's `firstMoveShown` from harness unit HR. After the merge it passes.

## What I changed at the join

- **LN94's plan part.** `plan.scalesSaid`, keyed by `SCALES`, read off the cards' words at every tier. The trunk's new
  T4 gate `mechanic.scales-said` failed `scales-unsaid` without it and passes with it: 22 cards, 7 state a count.
- **Fork `mason-blow`'s arm `topple-fold` was dead** (unit forks' finding). No deck in its population held a Topple,
  so the arm played as `as-decided` by construction. The mason in `mason-blow` is now granted a Topple after the sixth
  fight won, in every arm (`MASON_WITH_TOPPLE`, `players/forks.ts`; the fork's words in `bible/forks.json`). The other
  two forks keep 13.15's mason. Regression test in `forks.test.ts`: every whole-run arm's switch is read by a card some
  deck of its population holds. It fails with the old plans and passes now. On dev seeds 0 to 4 the arm now differs:
  Topple takes 8% of the mason's damage as decided and 19% under `topple-fold`.
- **`fired` names its card.** `port.ts` passes `{ card, block }` (core's `MechAbout`) on each fire, so `runs.ts` credits
  a fire's hits by uid and not by its words (unit forks' note). `course.test.ts` holds it on a fire from beside the
  course (`block` -1).
- **`job.chunkThreadSeconds`** 15 to 30. Five seeds took 6 s for `mason-blow` and 11 s for `light-room` at one worker.
  Weighted over the 156 chunks, a chunk is about 29 s. The value is the bill's estimate only.
- **The document.** 16.1 items 8 (`row.ts` is unchanged), 11 and 12 (the routes reading), 16.4's `mason-blow` row,
  17.2's `scalesSaid` words, and 19 items 7 and 8 (the two findings below).

## Checks

| Run | Result |
|---|---|
| `tsc -p games/delve` | clean |
| delve's fast tests | 22 files, 494 pass, 3 todo |
| `pnpm game --game delve` | ok in 81.8 s: 267 files, 4451 pass, 23 skipped, 3 todo (`game-loop.txt`) |
| `pnpm yard check --stage T4 --game delve` at `6d5fb4f52` | all five gates pass: `content.map-made` (0), `engine.promise-examples` (34), `mechanic.contract` (7), `mechanic.scales` (22), `mechanic.scales-said` (22); both advisories pass |
| delve's two soak files, 2 slots | `game.soak` passes; `first-minute.soak` fails its two line tests (below) |
| delve's sweeps, 1 slot | pass (every whole-run arm runs once) |
| the small fire census on delve | no crash, no broken invariant, no run that never ends |

## Each new fork's job runs

Through `players/forks.ts`, the strong player, Hard, dev seeds 0 to 4, one slot (`arms/*.json`). Five seeds settle
nothing.

- `mason-blow` as decided: (a) 1, (b) 0.48, (c) 0.4. The mason won 5 of 5, the cairn road 3, the smith 2.
- `mason-blow` `topple-fold`: (a) 1, (b) 0.48, (c) 0.4; Works at three walls 84, against 103 as decided.
- `temper-step` as decided: (a) 0.6; the Mason fell on its first Work in 1 of 5 smith runs, the other bosses never.
- `light-room` as decided: (a) -0.2, -0.4 and -0.2 by road; (b) 0.72, 0.70 and 0.54.

## The first minute (LN30)

Fork `fell-turn`'s runner, 20 dev seeds, the reference player, one slot (`first-minute.log`):

| | Order beats a random order | A budget turn could stand in | Round 3's join |
|---|---|---|---|
| Hard | **42.5%** | 1.8% | 46.2%, 4.6% |
| Regular | **44.3%** | 1.5% | 50.0%, 4.5% |

The budget line holds. The order line is under 44.8% on both, so `first-minute.soak.test.ts` fails its two line
tests. No first fight is won on turn 1, and the careless-Tor test passes. Round 5's probe read 40.5% (13.15).

The cause, tested by two probes in this process only (`leaf-probe.log`, `count-probe.log`):

- The leaf's new terms are not the cause. With the road, place and wave terms all off, Hard reads 41.6%.
- Drive Home's narrower count is. With walls counting for Drive Home too, as round 4's count did, Hard reads 48.2% and
  Regular 49.7%. The meadow's mason deck fell most (45.9% to 36.5% on Hard): its walls no longer feed Drive Home.

This is T5's (LN65: where the line is under, the first foes ask for an order).

## The routes measure

`pnpm discover:routes --game delve --runs 0`, the tool's seed 1, 2 workers (`routes/routes.md`):

- No arranged route. Raise the Fold rides: 1.45 with one wall, 4 of 48 hands.
- Drive Home is pool-fed: 16 of 96 hands, 3.99 with one Cairn.
- Temper and Topple read dead. Light the Room (6.65 alone) and Struck Lode read self-starting.

13.15 read one arranged route. The same module on the tool before the trunk merge reads 13.15's shape, in a scratch
worktree at `73f3cc028`, since removed (`routes-pre/routes.md`): the Fold is arranged at 6.03 with three walls, and
Drive Home reads 17.75 with three Cairns. The cause is the trunk's harness commit d6967fb5f, which came in with this
join. It takes each partner card once (`routes.ts`: "Each is taken once"). Delve's roads count copies of a kind, so the
tool reads each road with one partner. Filed as ask `T4-routes-copies` to the harness. Seeds 1 to 12 are A3's (LN63).

## Asks

- **Answered:** `T7-spike-words` and `T7-wall-mend-words`, by unit course's words.
- **Filed:** `T4-routes-copies` (harness), above.
- **Open from the architect and the last round (graphics):** `T4-road-ops`, `T4-beside`, `T4-drive-op`,
  `T4-pack-names`, `T4-tier-names`.

## Carried and dropped

- **Carried:** every unit's work as it stood, and round 3's base the architect kept (the names, the leaf's mend and term,
  `light.order` and `movesShown`, the Lampstone's place, the meadow's sizes, `scales`, the settled forks).
- **Dropped:** the units' own pieces of the old rules, listed in each unit's report. At the join I dropped nothing.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Take the trunk into the lane at the join, through the harness's `trunkIntoHeld` | Leave the merge to the gate | LN94's test and the gate's `mechanic.scales-said` need the trunk's HR. The gate makes the same merge once the work is committed | The merge is `72a3a0b20`; the gate would have made it |
| `scalesSaid` is keyed by `SCALES`; Temper's and `turns` words are patterns | HR-C's phrases (`yard/notes/harness-HR-c.md`), read before this round's words | Those phrases name round 4's counts, and no card says them now | `scalesSaid` in `bible/plan.ts` |
| The mason in `mason-blow` gets a Topple after fight 6; the other forks keep 13.15's mason | Drop the arm, or grant the Topple in every fork | The arm is round 5's decision (16.4), and it read nothing without the card. Round 5's mason took a Topple | `MASON_WITH_TOPPLE` in `players/forks.ts` and the fork's words |
| `fired` carries `{ card, block }` | Credit hits by the card's name in the line | The measure then does not move when a card's words change | Drop the sixth argument in `port.ts` |
| `chunkThreadSeconds` 30 | 15 | Measured above | `bible/forks.json` |
| The first minute's order line is reported, not mended | Retune the meadow's first foes, or widen Drive Home's count, here | LN65 places it at T5. The cause is LN44's rule, which the owner asked for | Send it to this stage by name |
| Answer `T7-spike-words` at T4 (it is placed at A1) | Leave it to A1 | The architect's word, and the words no longer say "its number" | `pnpm yard ask` to reopen it |

## Late notes

As `run/late-notes.md` stood at my last read: 94 rows, LN1 to LN94. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place, unchanged. |
| LN2 | taken | The course's turn stands. Three cards' counts changed, and three things stand beside the course. |
| LN3 | taken | A road counts one kind by `feeds`. No block asks for a kind. |
| LN4 | taken | Building (Cairns, walls) and forging (worked edges) are the roads' counts. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | No name added. The Topple granted is a pack card. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's. |
| LN10 | taken | Built things keep their block. The three things set beside the course hold it for one Work. |
| LN11 | not mine | T1's. |
| LN12 | taken | No key carries the title. `story.test` passes in the loop. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Each place's dark and light stand. Light the Room lights from beside the course in every place. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Joined, gated and measured with the harness's own tools. The tool's gap is ask `T4-routes-copies`. |
| LN18 | not mine | T6's. |
| LN19 | taken | The course stands, and every spike rings. |
| LN20 | taken | The base stands. Its (1): the first minute is read and reported. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | Painting. |
| LN23 | taken | The forks carry measure and direction. `mason-blow`'s dead arm now reads, and the job parses. |
| LN24 | taken | Only contract members. `fired`'s `about` is core's `MechAbout`. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No stand-in. Each `it.todo` names what it waits on (A1, T5). |
| LN27 | taken | The first minute read on 20 dev seeds with the fork's runner under the lock. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. The settled forks keep their chunks. |
| LN30 | taken | The two lines read: the budget line holds, and the order line is under. The tested cause goes to T5 (LN65). |
| LN31 | not mine | T7's. |
| LN32 | taken | No first fight is won on turn 1, and a careless row loses the Tor (the soak tests pass). |
| LN33 | not mine | T7's intro. |
| LN34 | taken | The units' strings follow WORDS.md. `T7-spike-words` and `T7-wall-mend-words` are answered. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | taken | In part: its asks `T7-spike-words` and `T7-wall-mend-words` are answered. The rest are A1's. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | The meadow's sizes are unchanged. |
| LN44 | taken | Three roads, each a count the player builds, stated by `scales` and held to the cards' words. The routes reading is reported. |
| LN45 | taken | Its (2): a spike first in the opening hand (promise 20). Its (1) and (3) are A4's. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | taken | The rules stand. No name moved. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | taken | The starter's scaler counts Cairns, as round 5 decided. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's (LN66). |
| LN53 | taken | `light.order` stands. The Lampstone and Light the Room leave their block. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. The whole runs count a stall at 60 Works. |
| LN56 | taken | The new forks are read with the planning player. |
| LN57 | taken | `scales` states every count. `mechanic.scales` and `mechanic.scales-said` pass. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. No process of mine outlives the seat, and the scratch worktree is removed. |
| LN62 | not mine | T3's fence. |
| LN63 | not mine | A3's. I read the routes measure at the tool's seed only. |
| LN64 | taken | The leaf's mend and term stand (`value.test`). |
| LN65 | not mine | T5's. The order line and its tested cause are handed to it. |
| LN66 | not mine | A2's. |
| LN67 | taken | `movesShown` stays true. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | taken | This stage's part: fork `mason-blow`'s (c) reads the mason's lead, and every road prints its damage shares. The check is the harness's (ask `LN70-holder`). |
| LN71 | taken | The mason's and Temper's roads are built as rounds 5 and 6 decided. Drive Home counts Cairns. |
| LN72 | taken | As LN84 and LN92 change it. |
| LN73 | taken | Three roads, and no fourth. |
| LN74 | taken | No rule forbids a first-Work kill. `temper-step` prints each road's first-Work bosses. |
| LN75 | taken | Promise 34 is an `it.todo` for T5. No test fails a road on copies. |
| LN76 | not mine | T1's research. |
| LN77 | not mine | The starter is unchanged. T5's (LN93). |
| LN78 | taken | Light the Room is offered and leaves its block. Fork `light-room` reads it. Its retune is T5's. |
| LN82 | taken | As LN78. |
| LN79 | not mine | T5's measure. |
| LN83 | not mine | T5's. |
| LN80 | taken | Struck Lode is offered and plays as round 5 built it (promise 33). |
| LN81 | not mine | T5's measure. |
| LN84 | taken | Promise 34 waits on T5. Both spikes are offered. First-Work kills print for each road. |
| LN85 | taken | The round is kept. Light the Room's block rule is settled, and its retune is T5's. |
| LN86 | taken | Each of my two findings comes with a tested cause: Drive Home's narrower count, and the tool's one-copy partners. |
| LN87 | taken | Found and held: Light the Room leaves its block in every place and every way it is set (`work.test`, `course.test` promise 33, with the break). The `beside` event shows it go. |
| LN91 | taken | As LN87. |
| LN88 | taken | It holds a block only for the Work it is set. Fork `light-room` weighs the place. |
| LN89 | taken | `value.test`: Cairn, Cairn, Drive Home. |
| LN90 | taken | The leaf's place term and finding 7's rule. No cairn-road number is read here. |
| LN92 | taken | Its five changes, each built and tested by a unit. |
| LN93 | not mine | T5's play rounds. |
| LN94 | taken | `firstMoveShown` (unit pack), `course.test`'s unlit case (unit course), and `scalesSaid` (here). They pass after the trunk merge, and so does `mechanic.scales-said`. |

## Done

- Joined the contract and six units in seven checkpoints, took the trunk, and committed three of my own.
- Wrote LN94's `scalesSaid`. Fixed `mason-blow`'s dead arm, with its regression test. Made `fired` name its card.
  Corrected the job's chunk estimate.
- Ran `tsc`, the fast tests, the loop, the gate, the soak files, the sweeps and the census. Ran each new fork's arm
  through its runner.
- Read the first minute and the routes measure, and tested a cause for each.
- Answered two asks and filed one.

## Open, worst first

1. The routes measure counts no arranged route on the trunk's tool: it takes each partner card once. Ask:
   `T4-routes-copies`. Band: none.
2. The game's client fails `tsc` on the roads' op shapes, and does not draw what stands beside the course. Asks:
   `T4-road-ops`, `T4-beside`, `T4-drive-op`. Band: none.
3. The client's names and tier words are the old ones. Asks: `T4-pack-names`, `T4-tier-names`. Band: none.

## Not done

- The first minute's order line is under LN30's line, and `first-minute.soak.test.ts` fails its two line tests until
  it is mended. T5's (LN65).
- The three new forks' job (130 chunks) is T5's. So are Light the Room's retune, Temper's step and promise 34 (LN93).
- Drive Home's reading at seeds 1 to 12, once `T4-routes-copies` is settled, is A3's (LN63).
- The T3 round 6 referee's finding 8 (the cairn seed is nearly blank) is given to no stage. Synthesis 19 holds it.
- Promise 31's choice and promise 32's deck-manipulation case wait on A1.
