# Harness unit IB: measures usable at any point, on a budget, keeping what was played

Brief 5.46 and 5.47 (rows LN377, LN378, LN382, LN385). The owner, 2026-12-14: "I want to have production results that
aren't being held back by endless rounds of gating and measuring." 2026-12-15: "Be less excessive about the gates."

Progress log; the report is the last section once the unit ends.

## 2026-12-15: the fault, read on delve (read only, the trunk's runs/delve)

- The lane's commits at each start of A3 r1's gate job, from the gameplay lane's reflog: 11:16Z 8827f1ac9, 11:58Z
  5999b0a37, 17:59Z 8ea02f658 (job key bd0aa14626be, three starts); 23:59Z 021cc5877 and 03:17Z 0ba511fb3 (7486f0aeface,
  the second start on the box); 06:55Z 8220ab6d2 (69ecbad83960).
- What the census key holds: the pool's salt `census|<content hash>|<engine hash>|<player hash>`, the engine hash every
  file under packages/core/src, packages/mechanics/src and the game's mechanics, the player hash every file under
  packages/sim/src (but progress.ts), discover's census.ts, game.ts, harvest.ts and the game's players folder.
- Between the three bd0aa starts no hashed file changed: their chunks were read back. At 23:59Z the merge changed
  core (content.ts, mechanic.ts, observe.ts, run/days.ts, run/off-duty.ts, state.ts, text/render.ts, text/words.ts) and
  the players (discover census.ts, sim drafter.ts, index.ts, offers.ts, player-cause*.ts, policy.ts, task.ts); at 06:55Z
  core (content.ts, observe.ts, run/fence.ts, text/words.ts) and sim (fight-ends-read.ts, soft-lock.ts).
- The cache (1,799 rows) holds 1,671 distinct chunks (83 arms of 20) and 128 chunks twice. The 128 second copies are
  the box start of 04:20Z: it played the first arms again under the new key, and every one of the 128 came out the same,
  byte for byte, as its copy under the old key. The code change did not change one of their runs.
- So the death is the key, not the play. Parts of it are wrong: the whole content's hash (a fix round's one card kills
  every arm), comments and types (content.ts at 06:55Z and words.ts changed nothing a run executes), sim files no census
  run loads (fight-ends-read.ts, soft-lock.ts, player-cause*.ts). Part is right and stays: census.ts, drafter.ts,
  policy.ts, observe.ts and fence.ts changed code a census run executes; whether such a change moves a run is known only
  by playing it.
- A defect beside it: the players' stamp names packages/sim/src only, while the players read packages/sim/policy
  (run-policy.json imported, prior.json and newcomer.json by name). A refit there leaves every result and chunk standing.

## Theory before step 1 (written before running it)

On the scaffold with a stop after k chunks, the census as it stands has played the first arms whole (base, dead, the
first card) and no other arm at all, and the cache holds nothing for the rest; no result is written, since the bin
writes only at the end. Started again with the salt's engine part changed, every chunk is a miss.

## 2026-12-15: step 1 read, steps 2 built

- Step 1 at f5006fdb2 (the code before the unit), the scaffold census stopped after four chunks: it had played
  `strongest:base`'s four chunks and no other arm's. The theory held; no result is written before the end.
- Step 2 (src/breadth.ts): `sampleArms` plays every arm's first pass (`measure.first-pass`, 10 runs), then widens the
  arms whose reading straddles its line (twice the runs a pass, up to the full sample), references first, and writes the
  result whole after every pass (bin/census.ts `write`, files moved into place whole). `MeasureBudget` keeps what a
  measure spent beside its cache (`budget.json`) under a key of everything its chunks rest on. The judgement
  (census-read.ts `judgeCensus`) reads the same intervals: a card is a dud only below the line in its pay, every route
  deck that holds it and its grown deck; one not settled is `open`, listed (`CensusJudged.open`) and faulted nowhere.
  Growth: `judgeGrowth.fails` only when every drafter is settled at or below taking none; `open` lists the rest.
- Plants (test/ib-breadth.test.ts, a pool that plays no game): dud a dud from pass 2; strong card one chunk; card at
  the line open at the budget's end, 20 or 40 runs, faulted nowhere; every pass's result parses and judges the same;
  a stop after 7 chunks and a new start play 20 chunks on a budget of 20, the ledger 2,000 s, not 2,700.
