# T4 r4 p0 unit-5-forks: whole runs for the three new forks

The lane is `yard-trunk-lanes/gameplay`. Every path below is under `yard/games/delve/`. Nothing is committed.

## What I built

| Path | What changed |
|---|---|
| `players/runs.ts` (new) | The whole-run driver. A run starts from the starter and its road's seed (`content/seeds.ts`) at the starter's tier, plus Hard's Rubble. Its plan grants `kind@tier` after fight N won, forges in a set order with an optional cap on worked edges, and takes no other card. The player is shown no card to take, buy or remove, and no raise. The strong player is `STRONG` (`t2` at beam 60) with ore at `STRONG_ORE` (3) times the leaf's price. `oreAt` moved here from `forks.ts`. |
| `players/runs.ts`, the record | A run's result, acts cleared, the grants, the raises, and anything taken outside the plan (empty while the plan holds). For each fight: case, name, act, boss, won, stalled at 60 Works, health, noise heard, deck at its start, and health taken off foes by the kind of card whose fire took it. For each Work: what stood on the course and beside it by kind, the walls standing, the row, worked edges laid, free blocks, the blocks the row took, layable cards, and `held` (a card left in hand with no free block). |
| `players/forks.ts` | `Unit` is now `FightUnit` or `RunUnit`. A population can hold `plans` and `hard`, play `player: "strong"`, and give grants through a control. `ROAD_PLANS` and `SMITH_EVERY_EDGE` are new. There are populations for `mason-blow`, `temper-step` and `light-room` as `bible/forks.json` words them. The forge orders are 13.15's (`synthesis/r6/probe/y.sh`). A whole run's seed is the pool's seed, so every road, arm and control plays the same seeds. `runChunk` takes an optional player, which only tests pass. |
| `players/measures.ts` | `masonBlow`, `temperStep`, `lightRoom`, `damageShares`, `noiseAnAct` and `roadOfKind`. Each road's row prints runs won, acts cleared, stalls, each boss felled on its first Work (LN84: every road, no cap), its own cards' share of the health and each card's share. `blocksBind` and `handShort` take the four counts alone. |
| `players/decks.ts` | `PlaceArchetype` (the four settled archetypes' per-fight decks, kept as they were) and `seedDeck(road, tier)`. |
| `players/record.ts` | `workRules` passes `starterTier` (core's). `rowFacts` is shared by both recorders, so a fork's turn and a run's Work count a row alike. `courseOf` is exported. |
| `test/runs.test.ts` (new) | 16 tests. |
| `test/forks.test.ts` | The new measures on made-up runs, the populations, one chunk of each whole-run fork, and a sweep over every arm. 50 tests and 1 sweep. |

## How each fork is played

- `mason-blow`: the three roads on each seed. The cairn road gets Cairns and the mason gets Drystone Walls after fights 3 and 6 won. The smith's forge works two edges at most. (a) is the mason's runs won. (b) is the share of the mason's Works that began with three or more walls standing (the Fold and drystone walls, not flat) and laid nothing. (c) is the mason's runs won less the larger of the other two roads'.
- `temper-step`: the same, except that the smith works every edge the ore allows. (a) is the smith's runs won. (b) is the share of the smith's runs in which each boss fell on its first Work, with the runs that reached it. (c) is noise an act for each road.
- `light-room`: each road as in `mason-blow`, without the card and with Light the Room given at the starter's tier after fight 3 won. (a) is runs won with it less without, by road, with the seeds gained and lost, and `aSum`. (b) is the share of the Works that began with it standing, on the course or beside it, in which a card was held. (c) is its share of the health.

## Verification

- `npx tsc -p games/delve --noEmit`: no error in my files. One error is left, in `content/index.ts`, which is unit `pack`'s.
- `vitest --project game` on my two files: 66 passed. The sweep, every whole-run arm once on dev seed 0 with the greedy player (45 runs), passed in 7.5 s.
- The game's fast tests at my last run: 489 passed and 1 failed. The failure is in `course.test.ts`, which is unit `course`'s.
- Every whole-run arm ran once on dev seed 0 through the chunk command with the strong player, Hard, under the worker lock at 1 slot. All 13 arms ran, at 1.3 to 2.6 s a chunk, about 0.45 s a run. Outputs are in this seat's scratch folder, `arms/*.json`. As-decided on that seed: `mason-blow` a 1, b 0.52, c 0. `temper-step` has no boss felled on its first Work, and its arm `whole` fells the Great Tor on its first Work. In `light-room`, (b) reads 0.83, 0.67 and 0.50 as decided, against 0.88, 0.50 and 0.71 for keeps-its-block. One seed shows that the job runs. It settles nothing.

## For the integrator (the contract)

1. **Arm `topple-fold` of `mason-blow` cannot differ from `as-decided`.** No deck in the population holds a Topple: the starter has none, the mason's seed is the Fold, its grants are walls, and no reward is taken. On dev seed 0 its measures match as-decided exactly. Either the mason's plan gains a Topple (a grant in `ROAD_PLANS.mason`, and the population's words in `bible/forks.json`), or the arm is dropped. I left both files as the contract words them.
2. **`job.chunkThreadSeconds` is 15**, but a 20-seed chunk measures about 28 s for `mason-blow` and `temper-step` and about 52 s for `light-room`. The value is only the bill's estimate, not a timeout.
3. The `fired` event names its card only in its words. `runs.ts` `firedKind` reads `about.card` first and falls back to the card name in the line. If unit `course`'s port passed `about: { card, block }` on `fired`, the attribution would not depend on words.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| In `mason-blow` and `light-room`, the smith "with its kind" means two edges worked at the forge (cap 2). In `temper-step`, it means every edge. | Cap none in `light-room` | `mason-blow`'s own words; `temper-step`'s population says "every edge" | `ROAD_PLANS.edge.workedCap` in `players/forks.ts` |
| The forge orders are 13.15's: the cairn road raises the wall and then Drive Home, the mason the Fold and then the wall, the smith the wall and then its edges | The module's own order | The footing that 13.15's numbers were read on | `FORGE_CAIRN`, `FORGE_MASON`, `FORGE_SMITH` |
| The walls in (b) of `mason-blow` are the Fold and the drystone walls standing, not flat | Drystone walls alone | 2.4: "the Fold is a second wall that mends and strikes" | `masonBlow`, or the `walls` count in `workOf` |
| "The Works after it is set" means the Works that began with Light the Room on the course or beside it | The Works after the one that laid it, in that fight | The same Works under both arms, read from what stood | `lightRoom` |
| A fight is called a stall at 60 Works, which ends the run as "stalled" | 30 (`record.ts` `TURN_CAP`) | `drive.ts` `STALL`, and 13.15's arms | `WORK_CAP` |
| Grants and the cap use the starter's tier from core's `starterTier` | `?? 1` | One source for the tier | `runs.ts` `granted`, `forgeChoice` |
| The fast tier runs each whole-run fork's as-decided arm once. The test of every arm is tagged `sweep` (`pnpm game:soak`). | Every arm in `pnpm game` (7.5 s) | The tiers' rule (`vitest.config.ts`): many runs are a sweep with a fast sample | Drop the tag |
| `oreAt` moved to `runs.ts`, and `forks.ts` imports it | Keep it in `forks.ts` and import back, a cycle | The strong player needs it, and the populations need runs | Move it back and break the cycle elsewhere |
| Every road's row prints its bosses felled on a first Work | The smith's alone, as (b) of `temper-step` words it | LN84: "read and printed for each route" | Drop `bossFirstWork` from `roadRow` |

## Carried and dropped

- **Carried from round 3:** every settled fork's population, measure and deck as it was, `fightStart`, `playFight`, the order and beam probes, `forged`, and dig-price's policies. `oreAt` is unchanged except for where it lives.
- **Dropped:** `Player` as `{ bot }` alone (it is a `BotSpec` now), `REFERENCE` as the default for every population (whole runs default to the strong player), and the test that read one chunk an arm. That test now checks that each arm's chunks start at 0 with no gap and no overlap, and that the whole-run arms end at 200.

## Late notes

As `run/late-notes.md` stood at my last read: 94 rows, LN1 to LN94. LN94 was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | The acts' structure. |
| LN2 | not mine | The turn's rules. |
| LN3 | not mine | The mechanic's rules. |
| LN4 | not mine | The theme. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | No name is added. Only keys and existing card names are used. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's. |
| LN10 | not mine | The mechanic's shape. |
| LN11 | not mine | T1's. |
| LN12 | taken | No identifier carries the title or the hook. |
| LN13 | not mine | A story draft's shape. |
| LN14 | not mine | The story. |
| LN15 | not mine | A style draft. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | The new forks run in the lane through the job's own chunk command (`players/forks.ts`), not by hand. |
| LN18 | not mine | T6's. |
| LN19 | not mine | T3's drafts. |
| LN20 | not mine | T3's judgment. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | The art plan. |
| LN23 | taken | Each new fork's measure is computed as `forks.json` words it, and its direction is left for T5 to read. |
| LN24 | taken | Built on the contract, with nothing worked round. Two contract gaps are reported above. |
| LN25 | not mine | T7's client hooks. |
| LN26 | not mine | X4b's stand-ins are wired elsewhere. |
| LN27 | not mine | T5's round 2. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. The settled forks' chunks are kept. |
| LN30 | not mine | A3's pool. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | My files write no string a player reads. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. |
| LN41 | not mine | A4's. |
| LN42 | not mine | A2's reading of the owner's runs. |
| LN43 | not mine | A2's. |
| LN44 | taken in part | The whole runs print each road's own share of the health and each card's, so a road that wins by itself shows. The rules are other units'. |
| LN45 | not mine | A4's and unit `course`'s first hand. |
| LN46 | not mine | A1's. |
| LN47 | not mine | G1's. |
| LN48 | not mine | The names and the starter. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | not mine | T3's. |
| LN51 | not mine | T3's and A3's. The strong player here is the read's player (beam 60, ore at 3). |
| LN52 | not mine | A2's first hand. |
| LN53 | not mine | The light's rules. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's fix. The runner counts a stall at 60 Works and ends the run there. |
| LN56 | taken | The whole runs are played by the strong player, not the shipped expert. |
| LN57 | not mine | `scales` is unit `course`'s and the architect's. |
| LN58 | taken in part | The whole runs forge, so they read a raised card. The routes measure is A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | T3's fence. |
| LN63 | not mine | A3's. |
| LN64 | not mine | Unit `player`'s leaf. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |
| LN67 | not mine | Unit `pack`'s content. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | taken in part | (c) of `mason-blow` prints the mason's lead over the other roads. The check LN70 asks for is the harness's (ask `LN70-holder`). |
| LN71 | taken in part | Each road's share of the damage is printed in whole runs. |
| LN72 | taken | As LN84 changes it. |
| LN73 | taken | Rival roads are measured side by side on the same seeds. No count of routes is asked. |
| LN74 | taken | A first-Work boss kill is read and printed, never capped, and every road's row has it. |
| LN75 | taken | No measure reads copies of a road's own kind. |
| LN76 | not mine | T1's. |
| LN77 | not mine | T5's starter. |
| LN78 | taken in part | `light-room`'s runner and measure. The card's retune is T5's. |
| LN79 | not mine | T5's measure. |
| LN80 | not mine | Unit `pack`'s offer. |
| LN81 | not mine | T5's. |
| LN82 | taken in part | As LN78. |
| LN83 | not mine | T5's. |
| LN84 | taken in part | First-Work boss kills are printed for each road. The whole-run test of rewards against the seed alone is unit `pack`'s promise 34 and T5's. |
| LN85 | not mine | T5's. |
| LN86 | taken | (b) of `light-room` (the held block) and (c) of `mason-blow` (the lead) are recorded and computed. |
| LN87 | taken in part | `light-room`'s (b) counts the held blocks in the Works it stood through. The regression test is units `work`'s and `course`'s. |
| LN88 | taken in part | As LN87: the place it holds is weighed against a card held for want of a block. |
| LN89 | not mine | Unit `player`'s leaf. |
| LN90 | not mine | Unit `player`'s. No cairn-road number is read here. |
| LN91 | taken in part | As LN87. |
| LN92 | taken in part | The runners for (2) and (4): forks `light-room` and `temper-step`. |
| LN93 | not mine | T5's play rounds. |
| LN94 | not mine | `content/index.ts` is unit `pack`'s, `course.test.ts` is unit `course`'s, and `plan.ts` is the contract's. |

## Open, worst first

1. Arm `topple-fold` of `mason-blow` plays as `as-decided` by construction: no deck in the population holds a Topple. The fix is in the contract: `ROAD_PLANS.mason` and `bible/forks.json`'s population. Ask: none. Band: none.

## Not done

- The job itself is not run. That is T5's.
- `chunkThreadSeconds` in `bible/forks.json` underestimates the whole-run chunks by 2 to 4 times. The file is the contract's.
- `fired` names its card only in words (`about` absent). That is unit `course`'s port.
