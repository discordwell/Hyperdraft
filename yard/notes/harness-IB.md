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

## 2026-12-15: item 3, what a chunk rests on (src/code-stamp.ts, arm-standing.ts armContent)

- The chunk key is now the tool, the code a census run loads read as a run reads it (types and comments out), the job,
  and the content its arm plays (`base` and the arm's own cards, standing.ts's split). The result's stamps (engine and
  players, which the checks compare) are unchanged but for the defect below.
- The code a census run loads: the closure of runtime imports from census.ts (which now imports the sim's files by path,
  not its index), the pack's mechanics, the parts file, the files the players' specs name, and packages/sim/policy. For
  delve: 207 files (core 101, mechanics 22, sim 23 of 67, discover 5, delve's mechanics and its run-policy.json), where
  the old key read 522 through the sim's index and the game's whole players folder (forks.ts, runs.ts and the other
  measuring tools, which import harness/jobs/T5.job.ts and every sim file).
- A first cut put the pack's content files in the code stamp: over the trunk's last 150 commits the new key went cold 32
  times to the old's 29. The pack's own folder is content, keyed arm by arm: outside its mechanics it is no code here.
  After: the old key cold 33 times in 150 trunk commits, the new 27; of the old key's colds the new kept, 18 were
  content (each arm whose own cards and shared content stand keeps its chunks), 3 files no census run loads, 1 a change
  of comments or types only.
- Delve's two lane merges, replayed (scratch lane-keys.mjs): 23:59Z still cold under the new key (core observe.ts,
  render.ts, mechanic.ts, days.ts, off-duty.ts; census.ts; sim drafter.ts, policy.ts, task.ts, offers.ts; protocol
  narrate.ts, text.ts), with content.ts and state.ts changed only in comments and types; 06:55Z still cold (core
  observe.ts, fence.ts; protocol narrate.ts, text.ts), with content.ts and words.ts only comments and types, and sim
  fight-ends-read.ts and soft-lock.ts no longer read. Not narrowed: code a run loads and executes changed in both, and
  whether it changes a run is known only by playing it (128 of 128 came out the same).
- Defects found and mended, each with a test red before and green after (test/ib-stamp.test.ts, run at f5006fdb2's
  census.ts: both red): the players' stamp left out packages/sim/policy, whose tables the players read; the chunk key
  read the sim's index and so every sim file. The old key also missed packages/protocol/src, which the players load
  through sim runlog.ts (protocol's narrate.ts and text.ts changed at both merges); the new closure reads it.

## Theory before step 5 (written before running it)

Delve's census on the box, a scratch copy of its lab (its cache's 1,799 rows are under the old key, so all cold), 2
workers, a budget of 2 thread-hours. A chunk of 10 runs cost 34 s at the median and 68 s on the mean on the Mac; the
box plays about 0.8 of the Mac's speed a worker and is loaded, so about 100 s a chunk: some 70 chunks, an hour of wall
time. The first pass goes the strongest player's base and dead card, the expert's, then the strongest player's 96
cards: it ends inside those cards, about 66 of them read at 10 runs, none widened, no expert card read, no grown deck
(made once every card has its first pass), so no card is a dud. Of the cards read, by the 83 read whole on 2026-12-14
and the spread's floor: about a third settled above, a few below the line by their pay (open for want of their grown
deck), the rest open. Then a second start on the same budget plays nothing and writes the same result.

## 2026-12-15: items 2 and 4, growth, and the order of widening

- Growth (bin/growth.ts, src/growth.ts `measureGrowth`): the same passes and budget (`measure.budget`'s second value,
  1 thread-hour). Its readings: each drafter against taking none by the read act's end, at zero, deciding the fault;
  the next cards' cost against taking none, listed.
- A reading that decides a fault (the strongest player's card, its grown and route decks, a rule dealing a card first,
  a drafter) is widened before one only listed (the expert's cards, for the flips; a card's parts; the offer rules).
- The estimate (item 4): `--estimate` on either bin prints one line of JSON, the budget less what earlier starts spent
  on the same content, engine and players, or less where the cache holds most of the full sample (bin/budgeted.ts
  `estimate`; test/ib-breadth.test.ts). The job reads it once IA's line lands (for the session, below).
- Step 5 first ran on the box's own checkout and read 22 cards, 48 arms: the trunk's delve. The live A3 census is the
  A3 lane's pool (96 cards, 196 arms), whose players also run the lane's sim turn-search.ts. Stopped (by its process
  id) after 104 s, and run again with the lane's games/delve and turn-search.ts laid over the box's scratch checkout
  from 8220ab6d2, put back after.
