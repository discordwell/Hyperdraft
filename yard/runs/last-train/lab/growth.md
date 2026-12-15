# Whether taking cards pays: last-train

hard, 200 runs an arm on dev seeds from 0, paired by seed, by strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)); content 48bbeb8a158dce89, engine 6eff4424353470e1, players 808f12c4c54bc30f. Read by act 2's boss: the run as it stood at that act's end. The table drafter's worths: the census's pay for strongest, ../../../../yard-trunk/yard/runs/last-train/lab/census.json.

| Drafter | By act 2's end, against taking none | Act 2's boss beaten | Against taking none | Whole run against none | Runs won |
|---|---|---|---|---|---|
| none |  | 0% |  |  | 0% |
| first | +0.83 [+0.56, +1.10] | 1.5% | +1.5 [-0.2, +3.2] | +0.85 [+0.58, +1.13] | 0% |
| random | +0.51 [+0.24, +0.78] | 2.5% | +2.5 [+0.3, +4.7] | +0.56 [+0.27, +0.84] | 0% |
| table | +1.70 [+1.40, +2.01] | 1% | +1.0 [-0.4, +2.4] | +1.73 [+1.42, +2.04] | 0% |

Growing pays: first, random, table beat taking none.

## What the next cards cost

The starter less the starter with cards added (live: clinkers_rake, runaway_boiler, whistle_stop, dead_mans_switch, salvage_crew).

| Cards added | Dead: score | Dead: runs won | Live: score | Live: runs won |
|---|---|---|---|---|
| 1 | -0.01 [-0.16, +0.15] | +0.0 [+0.0, +0.0] | -0.20 [-0.37, -0.04] | +0.0 [+0.0, +0.0] |
| 2 | -0.26 [-0.46, -0.06] | +0.0 [+0.0, +0.0] | +0.07 [-0.13, +0.26] | +0.0 [+0.0, +0.0] |
| 5 | +0.89 [+0.66, +1.11] | +0.0 [+0.0, +0.0] | -0.10 [-0.40, +0.19] | +0.0 [+0.0, +0.0] |

## Where the starter's engine meets

The engine, as the modules state it: none stated, so nothing is read.

- draft:none: not read
- dead:1: not read
- live:1: not read
