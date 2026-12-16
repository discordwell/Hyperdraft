# Harness unit IB, the checker (an attempt to refute the builder's claims)

Brief 5.46 and 5.47. The builder's report: `harness-IB.md`. My plants: `packages/discover/test/ibck-plants.test.ts` and
`packages/discover/test/ibck-stamp.test.ts`. The plants' pool plays no game. A run's score is its seed's shared part,
the card's effect and a noise drawn from (noise seed, arm, seed). The noise's spread is delve's own: 2.6 fights a run
between a card's arm and the dead card's, the median over 83 cards read whole on 2026-12-14. A new noise seed gives a
new census.

Branch yard-ib at 17a9c222f. It holds origin/yard-trunk at 782e8c7f1, merged twice: a373608ae and 8b6e574a2, with no
conflict either time.

## Defects found and mended, each red before and green after

The red runs used the builder's sources at c27c8901a under my tests: 4 of 11 failed. The green run: 11 of 11 passed.

1. **A write between passes said the measure "ended at the budget".** This happened with no budget, and with most of a
   budget left. Each pass's write used `out()`, which names an ending. The fix: a pass's write now says `running`, and
   only the write after the last pass names how the passes ended (`breadth.ts`). Test: "says a write between passes is
   under way".
2. **A status retuned moved no chunk's key.** `Game.statuses` stands beside the content ("stating it moves no content
   hash", core rules.ts). Delve writes its statuses in `content/statuses.ts`, which is in the pack's own folder. The
   code stamp leaves that folder to the content key, and the content key does not read statuses. So a chunk played on
   the old status table was read back as one played on the new table. The fix: `chunkSalt` now takes the game and adds
   a hash of its status table (`bin/budgeted.ts`, `bin/census.ts`, `bin/growth.ts`). A game with no status table keeps
   its salt. Test: "sends a game's chunks cold when a status is retuned".
3. **A restart after a stop said the cache was wrong and remade every reading.** This happened on delve. When
   `ArmStander.replayKept` holds kept readings to the tree, it plays again two kept arms. It picked arms that had no runs
   yet, which a result written part way through a pass holds. Played again, such an arm differs from its empty record,
   so the stander decided that "a kept reading played again on this tree came out otherwise" and remade every reading.
   Delve's second start logged exactly that for `expert:base`. Chunks are read from the chunk cache, so the cost was one
   needless chunk, but the making lines were false. The fix: only an arm that holds its first block is replayed
   (`arm-standing.ts`). Test: "goes on from a result written part way through a pass".
4. **A dud could not be called on the second machine's budget.** The grown decks were read in the pool's order. On
   delve's budgeted census (below), 7 of 34 grown decks were read, and none of them belonged to the three cards whose pay
   was settled below the line. A dud needs its grown deck, so no dud could be called. The fix: the failing cards are
   sorted by pay, the lowest first (`census-read.ts censusWants`). On that result the order puts the three cards
   (Moonstone, Ore Cart, Fault Line) among the first six of the 34. Test: "reads first, when the budget ends among the
   grown decks, the grown deck of the card furthest below the line".

## Refuted and not mended here (the fix is in the checks, outside this unit's folders)

5. **A budgeted census makes the stage's win count fail on a sample too small to reach it.** `players.wins-through` and
   `nobodyWins` (dud-census, growth-pays) read `measure.least-wins` as a count: 5 runs won, a number set for the census's
   200 runs. Delve's starter wins 7 of 200 on the full census. On the budgeted census it wins 1 of its 20 base runs. So
   the next gate would fault `players.nobody-wins` ("wins 1 of 20 ... under the 5") and would read the dud census as
   untrusted. Both conclusions say more than 20 runs can. The rule must read a share with its interval. The exact
   lines are below (for the session, item 4).

## Claims tried

1. **Held: a stop at any point leaves a whole result.** On the plants, I stopped the census during the first pass, after
   the first pass, and at the budget (test "is whole on disk wherever it stops"). Each time the file on disk parses and
   names every arm with its runs, its full sample and its interval. An interval is null under 2 runs. The judgement
   reads the same interval the file holds. Every dud's pay and grown deck lie wholly below the line, and every card that
   is not settled is listed and faulted nowhere. On delve, I stopped the first start by its process id 41 minutes into
   its first pass. Its result (24 arms at 10 runs, 172 at 0) parsed whole, and the judgement read 11 cards that pay, 0
   duds and 85 not settled. The budgeted end (below) is whole too.
2. **Held: a card far below the line is a dud early, and one near it is a dud only on a larger budget.** On five noise
   seeds, the far card (4 below the line) was a dud on a small budget every time. The near card (0.8 below) was open on
   the small budget at least 4 times of 5 and a dud on the full sample at least 4 times of 5. A card that changes no run
   is open at 10 runs and a dud at 200.
   - The false alarm on the plants, twenty noise seeds of ten cards at each true pay: a sound card at line+0.5 or
     line+1.0 read below the line at 10 runs in 0 of 200 readings, and 0 were called duds. A card exactly at the line
     read below in 1 of 200 readings, and 0 were called duds, since a dud needs its grown deck as well.
   - The false alarm on real runs: delve's cache of 2026-12-14 holds 81 card arms read whole. Split into 20 seed sets
     of 10 runs, 0 of 780 readings of a card that was above the line at 200 runs read below at 10. The miss rate is the
     cost: of cards below at 200, 72 of 460 readings settled below at 10 runs (16%), and 66 of 230 at 20 runs (29%).
   - The pass size is right. A larger first pass cannot lower an alarm rate that is already 0; it only buys reach. The
     spread floor (`PRIOR_RUNS`) is what keeps 10 runs safe.
3. **Held: a stop and a start spend one budget.** On delve, the first start spent 0.682 thread-hours and the second
   started at "0.68 spent by earlier starts". Its estimate was 11,946 s (14,400 less 2,454). The budget file records 2
   starts on one key. On the scaffold through the bin (box, `ibck-e2e.sh`):
   - a start after a file of another game changed (beast's `cards.ts`) read 2 of 2 chunks from the cache on the same
     budget key;
   - a start after core's `fence.ts` changed made all 7 arms again and said why: "the engine changed (cb46db8dea47f6b6
     to 3a57cb7dc476157e)". It started a fresh budget key.

   No live game's key reads another game's files (`ibck-stamp.mjs`: delve 256 files, beast 240, last-train 244,
   only-skating 250, four-dollars 225).
4. **Held: HZ's standing readings keep their shape.** My test retunes three of six cards. The census plays only those
   three arms again. The kept arms keep their runs and their `read.on` of the old content, and the page shows "(read on
   content ...)". HZ's `standing.test.ts` passes.
5. **Partly held: the budget's wall time and what it buys.** The run: delve's census on the A3 lane's pack (8220ab6d2
   laid over a scratch checkout, put back after), a fresh copy of its lab, LIMITS' 4 thread-hours, on the box.
   - The first start had 1 worker: the box's lock gives 1 slot, its fast cores less 4. The second start had 2 workers
     (`YARD_LOCK_SLOTS=2`).
   - The two starts took 41 min and 107 min of wall time and spent 4.139 thread-hours, 3.5% over the budget. A chunk
     cost about 96 s at a load of 2 to 6. The builder measured 296 s at a load of 5 to 8.
   - Scaled: 4 thread-hours take 2.0 h at 2 workers and 1.0 h at 4.
   - What it read: all of the strongest player's 96 cards at 10 runs, 16 arms at 20. 32 cards settled above, 3 below
     (Moonstone -3.49 [-5.96, -1.03], Ore Cart -1.61 [-2.93, -0.28], Fault Line -1.60 [-2.72, -0.47]) and 61 open.
     33 of 36 dealt-first arms were read, and no rule lowers. 7 of 34 grown decks were read. No expert card was read.
     0 duds, 64 cards listed as not settled.
   - Not held: "a gate's whole measures for the slowest live game end within about two hours on four workers". The
     player's cause is not on a budget (the builder's item 5, not built). Delve's cause costs 6.8 thread-hours, so its
     gate is about 14 thread-hours, about 3.5 h on 4 workers.
6. **Held: no new gate, and the first game's records have not moved.** Outside discover, the branch changes only two
   LIMITS entries in `harness/targets.ts`. No check or registry changed. The trace gate loads 190 files, and none of
   them differs from the trunk, so the first game's trace and text digest cannot move. I did not run the trace gate
   itself: it does not end in its time at one worker on the box (the builder's notes).

## Suites (on the box at 17a9c222f, 2 workers)

- Typecheck: 45 projects clean.
- Discover suite: 46 files, 209 tests passed, at 8b6e574a2.
- The check's files with HZ's and the builder's: 32 of 32 passed.
- The harness's census, growth, route-unread, no-cruise, hz-measured, registry and ledger tests: 74 of 74 passed.
- `yard ledger check`: ok.

## For the session

1. `harness/jobs/estimate.ts`: apply the builder's item 1 as written. The anchor `if (runs === null) return flat(c);`
   is at line 117, and `from` at line 38. Import `spawnSync` and `dirname`. The bin's side holds: delve printed 14,400,
   then 11,946 after the stop.
2. `harness/checks/content/dud-census.check.ts` and `harness/checks/balance/growth-pays.check.ts`: apply the builder's
   items 2 and 3. The anchors are at lines 95 and 79.
3. The runner: a lane takes the trunk between rounds, not between starts of one gate's measures (the builder's item 4).
   With the box's 1 lock slot, the second machine needs `YARD_LOCK_SLOTS` set to the workers it is given.
4. The share rule (refuted claim 5). In `harness/checks/content/lab-result.ts` `nobodyWins`, add a parameter
   `full: number = runs`, and in place of `return won >= least ? null : ...`:

   ```ts
   // A measure on a budget (harness unit IB) reads fewer runs than its full sample: there the least wins are a share of
   // the full sample, and a sample whose share's 95% interval reaches it is no proof that nobody wins (the IB check:
   // delve's budgeted census read its starter 1 win of 20 where the full sample read 7 of 200).
   const z = 1.96, p = won / Math.max(1, runs), d = 1 + (z * z) / Math.max(1, runs);
   const hi = (p + (z * z) / (2 * runs) + z * Math.sqrt((p * (1 - p)) / runs + (z * z) / (4 * runs * runs))) / d;
   if (runs >= full ? won >= least : runs === 0 || hi >= least / full) return null;
   ```

   Then pass the full sample at each caller:
   - `dud-census.check.ts` line 89: `nobodyWins(first.won, first.runs, "by the run's end with the starter", m!.seeds.runs)`.
   - `players/wins-through.check.ts` line 39: `if (first !== undefined && nobodyWins(first.won, first.runs, "", m!.seeds.runs) !== null)`.
   - `growth-pays.check.ts` lines 65 to 67: read the best drafter's own runs (`d.runs`) in place of `m.seeds.runs`, with
     `m!.seeds.runs` as `full`.
5. Ledger: the builder's LN378 binding (item 6) is unchanged. Add `packages/discover/test/ibck-plants.test.ts` to its
   example's tests if wanted.
6. Delve's live gate: once IB is in the trunk and the lane takes it, run `pnpm yard advance --game delve`. Its census
   plays breadth first on 4 thread-hours. The 1,799 cached rows under the old key are dead. `pnpm discover:census --game
   delve --estimate` prints what a start would spend.

## Not narrowed

- Beast, last-train and only-skating write their cards in `mechanics/<x>/cards.ts`, which the code stamp reads as code.
  So one card retuned there sends every arm cold, as the old key did: on the box a one-number change moved the stamp in
  all three, while in delve's `content/pool/lode.ts` it moved only the arm's own key. The arm-by-arm keeping holds for
  delve only.
- Delve's `mechanics/course/index.ts` reads every kind's data by import (`KIND_DATA`, `TEMPER_BESIDE`). A pool card's
  data can therefore reach a rule without being in the arm's own cards. I found no case where it changes a run.
