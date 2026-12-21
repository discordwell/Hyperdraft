# A5 r2 p1 solo: getting good, Delve!

This is the seat's report and the certificate the tuning stage reads. Every run is on Hard. "Won" means the whole run was won. "Reached the final boss" means the run met The King (act 3) or won. Intervals are 95%: Wilson for a rate, and paired by seed for a difference. Certificate readings use the confirm seeds the ladder job played, confirm[0..300). Probes and the drafter check use dev seeds. No frozen seed was used.

## Short version

- **LN748 is mended.** The rollouts player (C3) had no bound on the work of one decision. On confirm 2000759, one decision made 3,367,742 engine steps. C3 now bounds each rollout turn's search, and it starts no new round of rollouts once a decision has made its steps (`packages/sim/src/encounter-search.ts`). Two regression tests fail without the mend and pass with it. The four seeds now end on one thread in 103 to 228 s. Before, they ran past 15 minutes.
- **The job ran again from the lane and is complete:** 30 of 30 chunks, 8.2 thread-hours. I read the whole measure, below.
- **Every rung beats the one below where it can, and random wins nothing.** The reference won 153 of 300 runs (51.0%) and the rollouts rung 206 (68.7%). The reference beats the search rung by +58.0 points [+52.3, +63.7] on reaching the final boss. The C3 margin is 15, so this passes. `players.ladder` passes on this result.
- **The reference is r1's, run for run.** The job's reference rung plays the committed drafter, and its 300 runs are the same as r1's confirm reference runs. The r1 lab, drafter, strategy file values and ablation all still apply to this reference. Only the strategy file's ladder is new.
- **The certificate still falls short on dead content.** `content.fire-census` fails with 20 faults: 19 cards and 1 relic. LN417 asks for each one to be fixed or explained. Each one is explained below. At seed 2 the lab reads 17 of the 19 cards as worth less than nothing a copy, 14 of them with the whole interval below zero. They are content to tune at A6, not cards the player fails to take. For two of them, Lamp Niche and Anvil, the lab reads a gain, but the drafter prices them low. Taken whenever offered, neither gains in whole runs (section 4).

## LN748: why the rollouts rung's runs did not end

I traced it on one thread for each seed (scratch probes `slow.ts`, `phases.ts`, `dist.ts`). The index is the job's seed order (confirm `from 100`).

| seed | before | what made it slow | now (one thread) |
|---|---|---|---|
| 106 (confirm 2000745) | ended in 716 s (won) | A 768-health boss fight (Stowe), 516,858 to 876,184 steps a decision for nine turns (61 to 95 s each). One Miners decision took 1,278,014 steps (190 s) | won in 117 s |
| 108 (confirm 2000759) | did not end | One Miners decision took 3,367,742 steps (300 s). Its rollouts reach a turn with one foe at 40 health and 13 cards in hand. There every row wins, and the course's growth walks the orders of those rows until it has scored 200,000 payloads (`GROW_MOST`), in every rollout of every candidate | lost in act 3 in 138 s |
| 113 (confirm 2000794) | did not end | the same kinds | won in 228 s |
| 117 (confirm 2000822) | did not end | the same kinds | won in 103 s |

**The cause.** A C3 decision runs width x rollouts x horizon turn searches: 4 x 8 x 12, up to 384. Nothing bounded them. Each rollout turn ran the course's whole payload growth. The turn search's own bound on a decision (`T2Params.maxSteps`) is off unless a spec states it, and the rollouts rung states none. The r1 change that gave C3 the best ends as candidates (`topPayloads`) multiplied the work by up to four. On five ordinary seeds (index 100 to 103 and 105), the 392 decisions take 4,051 steps at the median and 44,600 at most. A sixth (index 104, confirm 2000731) has six decisions of 90,044 to 361,958. Rollout turns take 27 steps at the median and 484 at most, over 867 sampled.

**The mend** (`packages/sim/src/encounter-search.ts`):
- The rollout policy's turn search has its own bound, 10,000 steps (`C3_DEFAULTS.rollout.maxSteps`), on a counter of its own. A turn past it plays its best row so far. At beam 4, a full row of eight blocks and thirteen cards grows in about 5,000.
- A decision plays its rollouts round by round, every candidate on sample r. It starts no new round past 200,000 steps (`C3_DEFAULTS.maxSteps`). The first round is always played, and a round once started is played whole, so every candidate is valued on as many samples as every other.
- A candidate whose plan leaves sample r in a state that another candidate already left it in takes that rollout's value. A rollout depends only on the state it starts from (the state is plain JSON, 7 KB), so this changes no value. On delve, the four best ends were often one row laid in other orders.
- Below both bounds, C3 plays as it did. The heaviest decision of 2000759 now takes 84,445 steps. Without the reuse it takes 207,914, and the round bound bites.

**Regression tests**, each failing without the mend:
- `packages/sim/test/contract/c3-bound.test.ts`, on the X4 fixture. A decision at `maxSteps` 0 plays one round, and with no bound it plays every round. Without the mend it asks 12 samples where one round asks 3.
- `games/delve/test/c3-bound.test.ts`, on the saved state `games/delve/test/fixtures/a5r2-c3-wide-won.json` (confirm 2000759's 87th decision). At width 1 and 2 rollouts, it makes fewer than 50,000 steps; without the mend it makes 214,054. The rung's own decision there stays under its bound; it made 3,367,742 before.
- `packages/sim/test/c3-horizon.test.ts` (R29) counted a sample whose rollout value was reused as a rollout one turn short. It now counts only samples at least two turns on. A planted rollout one turn short still fails it (checked).
- `c3-lone-end`, `plan-cache` and `hidden.soak` pass, and tsc is clean on `packages/sim` and `games/delve`.

**The job.** It ran again from the lane with `node harness/bin/yard.ts job A5 --game delve --round 2 --out run/results/A5/r2/p0.json`. It ran on this machine and kept its 26 chunks. The other four ran under the bound. rollouts-100, the chunk the two earlier starts could not finish, took 1,524 s on 2 workers. The four slow seeds end in the job as they did in the probes. Nothing else heavy ran while it ran. It finished with 30 of 30 chunks: 8.2 thread-hours measured against 13.7 estimated, and 2.7 h of chunk wall time.

**One thing to know about this measure.** The job keeps a chunk when its command is unchanged, and the mend changes code, not the command. So the rollouts rung's seeds 0 to 99 were played by C3 before its bound and seeds 100 to 299 by the bounded C3. The two differ only on decisions over a bound. Section 3 played seeds 0 to 99 again under the bound, and all 100 runs came out the same, so the rung is the bounded C3's on all 300 seeds.

## The certificate

### 1. Planted content (`pnpm discover:plant`)

This was not run again this round. r1's seed 1 stands: PASS. It found the pair, the spend and the upgrade, and flagged no decoy. Each decoy reads below the median of its peers on the measure its trap targets: loud's card value 1.2 against 5.6, flat's upgrade 0.0 against 2.5, and quiet's spent text 0.5 against 6.0. It cost 47.8 thread-minutes. The plant's second pilot is C3 at 4 rollouts, so the bound can change its readings only where a decision passes 200,000 steps or a rollout turn passes 10,000. Seeds 2 and 3 were not run. "Nothing above noise in the empty pack" still cannot be read, because no empty pack exists (ask `A5-empty-pack`, open).

### 2. The reference beats the rung below by `cert.c3-margin`

The rung below the reference is the search: the one-turn search on the prior run policy. These are the job's rungs on the same 300 seeds.

| | won | reached the final boss |
|---|---|---|
| search | 6 (2.0% [0.9, 4.3]) | 7 (2.3% [1.1, 4.7]) |
| reference | 153 (51.0% [45.4, 56.6]) | 181 (60.3% [54.7, 65.7]) |
| reference minus search, paired over 300 seeds | +49.0 [+43.2, +54.8] | **+58.0 [+52.3, +63.7]** |

The margin is 15 points. **The reference passes it, and the interval is above zero.**

### 3. Every rung beats the one below; random wins nothing

The job, `run/results/A5/r2/p0.json`, on confirm[0..300), Hard:

| rung | won | reached the final boss | reached act 2 | reached act 3 | unended |
|---|---|---|---|---|---|
| random | 0 (0.0% [0.0, 1.3]) | 0 | 0 | 0 | 0 |
| greedy | 0 (0.0% [0.0, 1.3]) | 1 | 2 | 1 | 0 |
| search | 6 (2.0% [0.9, 4.3]) | 7 | 21 | 7 | 0 |
| reference | 153 (51.0% [45.4, 56.6]) | 181 | 227 | 186 | 0 |
| rollouts (C3) | 206 (68.7% [63.2, 73.7]) | 232 | 264 | 236 | 1 stalled |

| step, paired by seed | won | reached the final boss | fights reached a run |
|---|---|---|---|
| greedy minus random | +0.0 [+0.0, +0.0] | +0.3 [-0.3, +1.0] | +2.4 [+2.3, +2.6] |
| search minus greedy | +2.0 [+0.4, +3.6] | +2.0 [+0.2, +3.8] | +0.4 [+0.1, +0.7] |
| reference minus search | +49.0 [+43.2, +54.8] | +58.0 [+52.3, +63.7] | +6.3 [+5.8, +6.9] |
| rollouts minus reference | +17.7 [+12.5, +22.8] | +17.0 [+12.2, +21.8] | +1.4 [+1.0, +1.8] |

- **Random wins nothing (0 of 300).**
- **Greedy beats random only on fights reached** (+2.4 a run), because both win nothing. Greedy is a rung that goes further before it dies, not a player that wins Delve on Hard.
- **The top rung dies** at The King 26 times in 232, The Mason 19 in 255, The Stone Ring 17 in 177, The Great Tor 13 in 277, The Ice Cave 6 in 169, and The Thing in the Lake 4 in 166. By act: 36 in act 1, 27 in act 2 and 30 in act 3.
- **One rollouts run never ended:** confirm 2001326 stalled in act 2. This is the Stone Ring seed where r1's A3 reference stalled behind a wall that grows without bound. The cause in the leaf is still open (see Open).
- **The rollouts rung is the bounded C3's on all 300 seeds.** The job played seeds 0 to 99 with C3 before its bound, so I played them again with the bound (confirm[0..100), Hard, 2,792 s on 3 threads). All 100 runs came out the same in every field but the seconds: the same result, act, fights and HP curve. On these seeds the bound changed no run and halved the time: 5,465 s summed against 10,310 s, and the slowest run took 243 s against 1,007 s.

### 4. Nothing is dead to the reference

The job's reference rung is r1's confirm reference, run for run (300 of 300 rows alike), so r1's reading stands:
- **Every elite and boss is taken.**
- **47 of 48 relics fire.** Lucky Coin is never held: it is a keepsake sold only on the trader's second shelf, and the run policy prices a bought keepsake at -29.9.
- **28 of 119 cards are never played.**

**The fire census** (`run/lab/coverage.json`, r1's, on the content as it stands: hash 239f3722286ff68d both then and now) has **19 cards no player played and 1 relic that never fired**, so `content.fire-census` fails with 20 `content.never-fired`. The census's turn-search runs draft by the committed run policy (`packages/sim/bin/coverage.ts` `censusT2`). The census's random menu lays each of these cards (scratch `probes/menu.ts`: each one in 4 of 21 rows), so random's zero comes from thin sampling: random dies in its first fights. Every one of the 19 also fires in the census's sampled encounters, 154 to 220 times, so its effect works. What is missing is a player that takes it.

**LN417: why each one stands.** "Lab" is the card's first copy in the lab's shell, from r1's two seeds, as HP left at a gauntlet fight's end. Seed 2's shell (worth 53.7) sits further off the HP ceiling than seed 1's (63.7). "Weight" is the card's take weight in the committed drafter.

| card | weight | lab, seed 1 | lab, seed 2 | lab's held claim | why it stands |
|---|---|---|---|---|---|
| Shake Loose | -18.8 | -1.9 [-4.0, +0.2] | -12.5 [-17.1, -7.8] | never play, both seeds | weak: A6's to tune |
| Fault Line | -7.3 | +0.1 [-1.1, +1.3] | -12.1 [-16.7, -7.4] | never play, seed 2 | weak |
| Quarryman's Bar | -14.6 | -0.2 [-1.5, +1.1] | -11.4 [-15.7, -7.1] | never play, both seeds | weak |
| Night Eyes | -10.2 | +0.0 [-1.2, +1.2] | -6.4 [-9.3, -3.4] | | weak |
| Through-Stone | +0.8 | +0.1 [-1.1, +1.3] | -5.6 [-9.2, -2.1] | | weak; trader-only at twice the price |
| Claim Cairn | +0.8 | +0.1 [-1.1, +1.3] | -5.2 [-8.4, -2.1] | | weak; trader-only |
| Hush | -32.0 | -2.2 [-4.3, -0.2] | -4.0 [-6.7, -1.4] | never play, seed 1 | weak |
| Muffle | -20.6 | -1.0 [-3.0, +1.0] | -3.1 [-5.6, -0.7] | never play, seed 1 | weak: it costs a block and pays less than the block (LN417) |
| Wheelbarrow | -6.8 | +0.1 [-1.2, +1.4] | -3.1 [-5.7, -0.6] | | weak |
| Dowsing | -7.6 | +0.0 [-1.2, +1.2] | -2.8 [-4.6, -1.0] | never play, seed 2 | weak |
| Counting Stones | -12.2 | +0.0 [-1.2, +1.2] | -2.7 [-4.9, -0.5] | | weak |
| Read the Stones | -8.4 | +0.0 [-1.2, +1.2] | -2.7 [-4.9, -0.5] | | weak |
| Clear the Rubble | -13.2 | -0.0 [-1.2, +1.2] | -2.6 [-5.2, -0.1] | | weak |
| Cairn Hammer | -1.3 | -0.2 [-1.5, +1.2] | -2.6 [-4.8, -0.4] | | weak; trader-only |
| Look for Flaws | +0.7 | +0.1 [-1.1, +1.3] | -2.2 [-4.8, +0.3] | | at or below nothing; trader-only |
| Split the Stone | -5.1 | +0.1 [-1.1, +1.3] | -2.1 [-4.4, +0.1] | | at or below nothing |
| Take Down a Peg | -7.1 | +0.2 [-1.0, +1.5] | -1.9 [-3.8, +0.1] | | at or below nothing |
| Lamp Niche | -30.0 | +0.1 [-1.2, +1.3] | +4.2 [+0.5, +7.8] | | taken whenever offered, in whole runs: won -2.0 [-5.9, +1.9]; no gain |
| Anvil | -17.8 | -1.1 [-2.7, +0.5] | +3.0 [-1.2, +7.1] | | taken whenever offered, in whole runs: won +0.0 [-3.9, +3.9]; no gain |
| Lucky Coin (keepsake) | buying a keepsake -29.9 | +0.0 a fight: it pays gold, not HP | | | sold only on the trader's second shelf; never bought |

**Lamp Niche and Anvil in whole runs.** The lab reads a gain for each one at seed 2, so I measured the reference taking each one whenever it is offered (`--prefer`). Each arm ran on dev[0..100), Hard, paired by seed with r1's arm of the committed drafter on the same seeds, which won 54.
- With Lamp Niche preferred, the reference took it at all 28 of its offers, bought it 24 times and played it 153 times. 38 of the 100 runs played out differently from the baseline's. It won 52: -2.0 points [-5.9, +1.9]. Reaching the final boss: -3.0 [-7.4, +1.4].
- With Anvil preferred, it took it at all 24 offers, bought it 14 times and played it 146 times. 32 runs played out differently. It won 54: +0.0 [-3.9, +3.9]. Reaching the final boss: +1.0 [-2.4, +4.4].

Neither card shows in whole runs the gain the lab read in its gauntlet fights, so the drafter's low weights stand.

None of these is unfired by design, so none was added to the plan's `unfired`. Making them worth firing is tuning, for A6. Changing the drafter to take cards the lab reads as weak would make the player worse, and it would leave the job's measure of the reference stale.

### 5. People's runs

`players.c0` reads **0 people's runs**. `pnpm yard owner-runs --game delve --strategy yard/games/delve/players/strategy.json` finds none on disk (in `playtests/owner-runs/logs`, `playtests/owner-runs` or `packages/client/.runlog`). Under `cert.c0-runs` this is a reading, not a measurement. The owner's own runs described in LN571 and LN575 are not on disk in this lane.

**The gate in the lane.** I ran `pnpm yard check --stage A5 --game delve --runs <a linked copy of the run folder>`, so the gate's own verdicts were not written. Results: `content.fire-census` fails (20 faults), `players.c0` passes (advisory, 0 runs), and `players.ladder` passes (examined 5). Run in the lane with no `--runs`, `players.ladder` reads the lane's own committed copy of `runs/`, which still holds the halted result, and fails on it.

## The ablation, the lab, the drafter

The reference has not changed since r1, so r1's readings stand (`run/results/A5/r1/p1/solo.md`):
- With noise switched off, the reference wins +21.3 points [+15.4, +27.3].
- With the course's chain switched off, it wins -18.0 points [-23.3, -12.7].
- Delve declares no `secondWay`.

The lab's passes at seeds 1 and 2 and the drafter's calibration were not run again. The bound changes the lab's second pilot (C3 at 4 rollouts) only where a decision passes 200,000 steps or a rollout turn passes 10,000.

## The strategy file

`yard/games/delve/players/strategy.json` was built again with `node packages/discover/bin/strategy.ts --pass <r1's lab> --out ... --with ladder --with bosses --with drafter`. Its uses, values, pairs, builds, claims, bosses and drafter are r1's. Its ladder is this round's whole job. The rung for the A3 fitted drafter is gone from it, because this job did not play that drafter; r1's report keeps that reading. `yard/games/delve/test/strategy-file.test.ts` passes on it.

## Late notes

- **LN748** (the job at 26 of 30): taken. Traced on one thread for each seed, mended with tests that bound a decision and a rollout turn, the job run again from the lane with its chunks kept, and the whole measure read. Nothing else heavy ran while the job ran.
- **LN417** (Muffle and the census): taken. The card table in section 4 says why each card stands.
- **LN670, LN671, LN672** (the title Delve!, the mountain Slop Mountain): already on the trunk. `client/test/title.test.tsx` and `test/mountain.test.ts` pass in this lane.
- **The rows this stage carries or judges by:**
  - LN571 and LN602: the reference plays for a streak. r1's forced-action table shows greed pays: always taking a card is +6.7 points of survival.
  - LN575 and LN237: r1's lab reading, which stands.
  - LN323: the reference leaves offers. It leaves too many cards the lab reads as weak, which is right, and two the lab reads as a gain (section 4).
  - LN626: no endgame player was built (Open).
  - LN681 and LN682: no delve card looks at the pile.
  - LN721, LN733 and LN735 are A6's.

## Decisions

- **The bound's numbers** are 10,000 steps a rollout turn and 200,000 a decision.
  - The alternatives were no bound, or bounding by wall time.
  - The evidence: the bound is in work, as the turn search's own bound is, so a measure reads the same on any machine. 10,000 grows a full row at the widest course met, and no sampled ordinary rollout turn passed 484. 200,000 holds every decision of five ordinary runs (392 decisions, the largest 44,600).
  - To overrule: change `C3_DEFAULTS` in `packages/sim/src/encounter-search.ts`. The target `search.decision-steps` (50,000) is the measuring player's turn search, not C3's, so it was not used.
- **The job kept its chunks, as LN748 says.** So the job's rollouts rung played seeds 0 to 99 with C3 before its bound. Rather than deleting those chunks, section 3 played the seeds again under the bound, and every run came out the same.
- **The drafter is kept.**
  - The alternative was raising the weights of Lamp Niche and Anvil, the two cards the lab reads as a gain.
  - The evidence: taken whenever offered, neither gains in whole runs (section 4), and the lab reads the other 17 below nothing, 14 of them clearly. A change would also make the job's reference and rollouts rungs stale.
  - To overrule: raise the card's weight in `games/delve/players/run-policy.json`, then run the job again.
- **The R29 test was narrowed** to samples at least two turns on, because of the reuse. It still fails on a rollout one turn short.
- **The strategy file's ladder dropped the A3 fitted drafter's rung**, which this job did not play. The alternative was carrying r1's row beside this job's rows, on a reference that no longer exists.

## Seeds and cost

- **Ladder:** confirm[0..300), Hard (the job, 8.2 thread-hours).
- **The bounded C3 again:** confirm[0..100), Hard, 2,792 s on 3 threads.
- **Lamp Niche and Anvil:** dev[0..100), Hard, against r1's arm of the committed drafter on the same seeds; 122 s and 134 s on 3 threads.
- **Probes:** confirm seeds 100 to 108, 113 and 117, one thread each.
- **The lock:** every pool took its threads from the machine's worker lock. Another game held 2 of its 4 slots through most of the round.

## Open, worst first

1. **Dead content: `content.fire-census` fails.** In whole runs no player plays 19 cards, and none holds Lucky Coin. Section 4 says why each one stands. They are tuning, for A6.
2. **The reference can stall behind a wall that grows without bound.** This round it shows in the rollouts rung at confirm 2001326, the Stone Ring seed of r1. The leaf prices the fight yet to come above a hit (r1's Defects). It is the gameplay lane's to mend, with one cap over every term that prices the fight yet to come.
3. **The lab sits at the HP ceiling at seed 1** (r1). Seed 2 reads off it, and that is the reading section 4 leans on.
4. **No empty pack for the plant test.** Ask `A5-empty-pack`, open.
5. **No endgame test player (LN626).**

## Left

- The lab, the drafter's calibration and the ablation were not run again: the reference has not changed since r1.
- Plant seeds 2 and 3 were not run.
- The full sim and discover suites were not run in the lane, which is the stage end's job. The targeted tests named above pass.
