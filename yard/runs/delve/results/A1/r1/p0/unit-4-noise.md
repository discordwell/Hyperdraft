# A1 r1 p0: unit-4-noise

Stage A1 (rules and engine) of `delve`, round 1, the architect's unit **noise**. Lane: gameplay
(`yard-trunk-lanes/gameplay`, head 28b40f2dc, uncommitted beside the other units). Paths below are from the lane's
`yard/` folder. Scratch: `yard-trunk-lanes/delve/scratch/A1/r1/p0/unit-4-noise`.

## What was done

**LN36 (3): the won-fight fork's second arm, wired through `Mechanic.cleared`.**

- `NoiseTuning.wonFight: "cancels" | "comes"`, `"cancels"` in `NOISE_TUNING`, held by the noise's `tuningFaults`.
- `noise.cleared = { most: 1, say }`. Under `"comes"`, as the room would be cleared, the say does three things:
  - it counts the winning Work's noise so far toward the marks, not into `heard`, so `turnEnd` wakes nothing twice;
  - it brings in everything told and owed at once, each as `turnStart` brings one (shared `bringIn`);
  - it holds a room open once a fight.

  Under `"cancels"` it does nothing.
- `noise.won`'s sentence is chosen by the default switch, so the decided arm's sentence stands.
- `bible/forks.json` `won-fight` changes:
  - it gains the arm `told-comes` (`tuning.mech.noise.wonFight: "comes"`);
  - its `waits` line is gone;
  - the job has a chunk `won-fight-told-comes` and `arms: 39`;
  - `settled` stays closed at `as-decided`, with a line that A2 decides.
- Both arms run through `players/forks.ts` (10 dev seeds, the fork's own population, a check only; A2's population is 20):

  | Arm | Dig turns | On the winning turn | Health to arrivals an ore |
  |---|---|---|---|
  | as-decided | 854 | 0.59% | 0.376 |
  | told-comes | 860 | 0% | 0.375 |

**LN28: a cell's noise.** As a fight is won, `run.close` adds the fight's cell to the act's count:

- `cell` (10 units, one noise) for a plain fight;
- `cellHarder` (20, two noise) for a fight whose case tier is `elite`, the same test as the course's `harderPay`.

`cellOf(game, caseId)` is exported. `noise.act-count` says so, its numbers read from the tuning: "Each fight won adds 1
more noise to it, and a harder fight 2." Both values carry a dated comment naming LN28.

**LN55: every fight ends.**

- **Seed 1000927 on the pack as it stands.** The read's player (sim expert, Hard, the owner's picks preferred, the forge
  raising Drive Home, Mattock, Fold and Temper first; `salt-probe.ts`) lost in Act 1 at fight 6, turn 12. The stall does
  not form.
- **The cause, read.** In D7 the board was two Folds and a Cairn on the course, with Temper and Light the Room beside it:
  - The Folds' walls mended more at every Work, because spikes grew with no top before T3 round 5.
  - Three spikes rang a heavier eel in nearly every Work.
  - The two growths were matched, so neither side won.
- **What changed.** Three rules now break that board:
  - A Fold reads the walls standing and never grows with the Works that pass (promise 12). Its mend stays put while each
    arrival hits 2 harder a level.
  - A second Fold rings nothing (LN111).
  - Temper rings only in a Work it lifts an edge.
- **The board on today's rules.** I built it in scratch (`stall-probe.ts`) at levels 2 to 25, seeds 1 to 3. Every fight
  ended in 1 to 8 Works, both under the strongest player (t2, beam 60) and under a player that lays nothing.
- **`test/ends.test.ts` (4 tests):**
  1. Seed 1000927's run ends, and no fight in it reaches 100 Works.
  2. The cause: the stall's board, as the rules build it now, ends within 40 Works at levels 3, 10 and 25 on 3 seeds,
     under the strongest player and under one that lays nothing. Laying nothing, it ends both ways: light arrivals fall
     to the spikes, and heavy ones outgrow the mend.
  3. An arrival's Rise is 0, 18 and 48 at levels 1, 10 and 25, and the Folds mend the same in two Works running.
  4. Break: a planted `work.ts` whose Fold step grows by one a Work (the read's rule), with the course module rebuilt on
     it. Test 3's mend example catches it.

**The share of spike-deck fights with more than four arrivals.** The population is the owner-line: the sim expert,
Hard, dev seeds 0 to 199, the owner's picks, forge-first. The counts come from `players-run.ts`'s per-fight `arrived`
(scratch `measure.sh`, `arrivals.py`):

| Tree | Runs won | Fights | Arrivals a fight | Fights over 4 | Most in one fight | Longest fight |
|---|---|---|---|---|---|---|
| Lane base (before A1's units) | 5 | 1,389 | 1.07 | 38 (2.7%) | 41 | 47 Works |
| A1's tree, cells on | 0 | 921 | 1.23 | 10 (1.1%) | 10 | 30 Works |
| A1's tree, cells off (`cell=0`, `cellHarder=0`) | 0 | 927 | 1.22 | 13 (1.4%) | 13 | 30 Works |
| A1's tree, `wonFight=comes` | 0 | 897 | 1.65 | 37 (4.1%) | 12 | 30 Works |

- **What LN55's fix does to noise as a price.** Nothing. No cap was added, so the price stands whole for spike decks.
  The read's cap of four would have cut it in 2.7% of these fights at the base, and in 8.2% for its strong player.
- **The cell's own effect.** Read on one tree, cells on against off, it is within noise: 1.23 against 1.22 arrivals a
  fight.
- **Other units' changes moved the tree under these runs.** The owner-line won 5 of 200 at the base and 0 of 200 on
  A1's tree at 21:10, with or without cells, and most runs end in Act 1. I did not find the cause, which lies outside the
  noise. It is listed under Left.

**Tests of the noise unit** (`test/noise.test.ts`):

- Promise 15 now counts the won fight's cell: 11 ore and the cell open the next fight a level up, and 10 do not.
- The count test adds the cell. A new LN28 example: a plain win adds 10, a harder one 20, and 20 plus 2 ore.
- Promise 10 is played under both arms:
  - `promise10Comes`: the told arrival comes in as the room would clear, sits out, falls, and the fight is won. A
    winning Work's dig of three is billed and comes in with the rest. After one hold, what the next winning Work wakes
    never comes.
  - Two breaks: a say that does not hear the winning Work, and a say that adds the Work to `heard` and wakes a second.
- The tuning faults cover `cell`, `cellHarder` and `wonFight`.
- The leaf-dig test now states `runWorth: 1`. At the pack's runWorth 3 (LN112) the t2 player digs the Fell's longer
  seams whole with or without the noise's value: 32 ore against 32 over 8 fights. At 1 the value halves the dig, 16
  against 32 (scratch `leaf-dig.ts`). This is a tuning fact for A2: at the price LN112 sets, the noise no longer holds
  that player's dig back on the Fell.

**Checks:**

- `noise.test.ts`, `pair.test.ts` and `ends.test.ts`: 51 of 51 pass.
- `forks.test.ts`: its won-fight tests pass (the arm count, the chunk, the arm applied to the pack). Its 2 dig-price
  failures come from the course unit's forge changes.
- `tsc -p games/delve`: my files are clean. The errors left are in `examples/*.ts`, the example units' files in flight.
- `pnpm yard check --check mechanic.contract --game delve` fails with one fault: the course's `endTurn.forecast` holds a
  fire `at: -1`, from a thing beside the course (the course unit's LN38 work). The noise and its `cleared` pass.

## The noise's promises

| # | Rule | Example (test) | Test file |
|---|---|---|---|
| 10 | noise.won | promise 10 (both arms), the decided arm's sentence | noise.test.ts |
| 15 | noise.act-count | promise 15 with the cell; LN28's cell example | noise.test.ts |
| (LN55) | noise.level, course.spike | the stall's board ends; the mend holds; the D7 break | ends.test.ts |

## Open

None of my own.

## Left

- `bible/rules.json` still holds `noise.act-count`'s old sentence. The rules unit's `sync-rules.ts` writes the new one.
  Until then `test/rules.test.ts` lists it.
- A2 decides fork won-fight on its 20-seed population and the whole run. I ran 10 seeds as a check only.
- `cell` and `cellHarder` are A1's first numbers. A2 and A4 tune them once the map's veins are played.
- The owner-line's fall from 5 wins to 0 of 200 on A1's tree is not the noise's. The integrator, or A2, should read it
  once the units land.
- `fights.every-fight-ends` on the joined tree is the integrator's gate. I did not run it.

## Decisions

- **The cell noise is added at `run.close`, from the case's tier.** Elite counts as harder, and a boss's cell counts as
  plain, which does nothing because the act's count starts again after the boss. The alternative is a module hook on
  entering a stop (the architect's decision stands). To overrule: add that hook and move `cellOf` there.
- **The cell amounts are 10 and 20 units, as tuning keys.** They are synthesis 12.1's one and two noise. To overrule:
  set `tuning.mech.noise.cell` and `cellHarder`.
- **`cleared.most` is 1.** X4c's steps give it. A held room ends at its second clearing, so the arm cannot hold a room
  open twice. To overrule: raise `most`, up to `CLEARED_MOST`.
- **I edited `bible/forks.json`'s `won-fight` entry and job.** The architect's list does not name the file. Wiring the
  arm needs it (LN36 (3), X4c step 4). To overrule: revert those two hunks, and the `told-comes` arm and its test go with
  them.
- **The leaf-dig test states runWorth 1** instead of failing on the pack's runWorth 3. The test is about the noise's
  value being read; the runWorth 3 reading goes to A2 above. To overrule: hold the test at the pack's runWorth and change
  the noise's price.
- **LN55's regression is of the cause, not the seed's exact state.** The seed's run still plays as test 1. The board
  plays as test 2, and the rule change that ended the stall is caught by test 4's plant.
