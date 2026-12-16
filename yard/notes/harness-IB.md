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
- The code a census run loads: the closure of runtime imports from the worker that plays the chunk (worker.ts, which
  loads every job's module and the sim's whole index), the pack's mechanics, the parts file, the files the players'
  specs name, and packages/sim/policy. For delve: 243 files (core 101, mechanics 22, sim 64 of 67, protocol 15, discover
  13, delve's mechanics and its run-policy.json), where the old key read 522 through the game's whole players folder
  (forks.ts, runs.ts and the other measuring tools, which import harness/jobs/T5.job.ts and every sim file).
- Two first cuts were wrong. One put the pack's content files in the code stamp: over the trunk's last 150 commits that
  key went cold 32 times to the old's 29, since a card retuned sent every arm cold; the pack's own folder is content,
  keyed arm by arm, and outside its mechanics it is no code here. The other rooted the closure at census.ts with the sim
  imported by path (23 sim files): the worker loads the sim's whole index through jobs.ts, so that was not what a run
  loads. Rooted at the worker: the old key cold 33 times in 150 trunk commits, the new 29; of the old key's colds the new
  kept, 18 files were content (each arm whose own cards and shared content stand keeps its chunks) and 1 a file no
  census run loads.
- Timing the by-path imports against the index on the box gave 7 s against 70 s one way and 62 s against 9 s the other,
  the runs byte-identical (digest 47fc94f92e80): the box's load on a niced job, not the code. A slow test run there is
  not a slow measure.
- Delve's two lane merges, replayed (scratch lane-keys.mjs): 23:59Z still cold under the new key (core observe.ts,
  render.ts, mechanic.ts, days.ts, off-duty.ts; census.ts; sim drafter.ts, policy.ts, task.ts, offers.ts; protocol
  narrate.ts, text.ts), with content.ts and state.ts changed only in comments and types; 06:55Z still cold (core
  observe.ts, fence.ts; protocol narrate.ts, text.ts; sim fight-ends-read.ts, soft-lock.ts, which the worker loads),
  with content.ts and words.ts only comments and types. Not narrowed: code a run loads and executes changed in both, and
  whether it changes a run is known only by playing it (128 of 128 came out the same).
- Defects found and mended, each with a test red before and green after (test/ib-stamp.test.ts, run at f5006fdb2's
  census.ts: red): the players' stamp left out packages/sim/policy, whose tables the players read. The old key also missed packages/protocol/src, which the players load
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

## For the session (lines in IA's folders, and what to run)

1. `harness/jobs/estimate.ts`, `estimateChunks`, right after `if (runs === null) return flat(c);` (with `spawnSync` from
   node:child_process and `dirname` from node:path imported, and `"budget"` added to `ChunkEstimate["from"]`):

   ```ts
   // A measure on a budget (harness unit IB, item 4): its bin prints what a start would spend now, its budget less what
   // earlier starts spent on this content, engine and players, or less where its cache holds most of the full sample.
   if (c.lab === "census" || c.lab === "growth") {
     const r = spawnSync(process.execPath, [...c.cmd.slice(1).map((a) => a.replace("{workers}", "1").replace("{out}", "/dev/null")), "--estimate"], { cwd: dirname(runs), encoding: "utf8" });
     const e = r.status === 0 ? (JSON.parse(r.stdout.trim().split("\n").at(-1) ?? "null") as { readonly threadSeconds: number | null; readonly source: string } | null) : null;
     if (e !== null && e.threadSeconds !== null) return { id: c.id, measure: c.measure === true, threadSeconds: e.threadSeconds, from: "budget", source: `${e.source} (pnpm discover:${c.lab} --estimate)` };
   }
   ```

2. `harness/checks/content/dud-census.check.ts`: `const { budgetLine } = await import("../../../packages/discover/src/breadth.ts");`
   beside its other imports; in the count line add `, ${j.open.length} not settled`; and after it in `lines`:

   ```ts
   j.open.length === 0 ? "every card offered is settled at the line" : `not settled at the line on the runs read, so listed for tuning and faulted nowhere (harness unit IB): ${j.open.map((c) => `${c.name} ${est(c.pay)} on ${c.runs} runs`).join(", ")}`,
   ...(m!.budget === undefined ? [] : [budgetLine(m!.budget)]),
   ```

3. `harness/checks/balance/growth-pays.check.ts`, the drafters' evidence line becomes:

   ```ts
   ...(j === null ? [] : j.drafters.filter((d) => d.drafter !== "none").map((d) => `${d.drafter} against none ${est(d.byEnd)} on ${d.runs} runs${d.beats ? ", beats it" : d.open ? ", not settled: listed for tuning, faulted nowhere" : ""}`)),
   ```

4. The runner (IA): a lane takes the trunk between rounds, not between starts of one round's gate job while its measures
   are unfinished. Delve's 128 chunks played again under the new code came out the same; the new key still goes cold on
   29 of the trunk's last 150 commits, each a change to code a census run loads. Pinned, a restart reads its cache whole.
5. The player's cause (`harness/jobs/cause-chunk.ts`, sim `readRunsCause`): it keeps no cache and plays all its base
   runs, then all its wider runs. It needs its seeds in blocks, base and wider side by side, the reading written after
   every block pair, an end when the headline's interval excludes zero or the beaten share is settled against
   `turnShare`, and LIMITS `measure.budget`'s third value (1 thread-hour) with what it spent kept beside its output.
   Not built.
6. Ledger, from the trunk's yard/ once IB is merged (as HZ bound its rows; the command writes the row and its intake
   carry):

   ```
   pnpm yard note --game delve --bind LN378 --held "default:packages/discover/src/standing.ts | example:after a fix round a census, growth or strength reading whose own cards and shared content are unchanged is kept and marked with the content it was read on, and only the changed content's readings are made again; a census or growth chunk is kept under the content its arm plays and the code its runs load read without types or comments, so a card retuned leaves every other arm's chunks to be read (packages/discover/test/standing.test.ts, packages/discover/test/ib-stamp.test.ts)"
   ```

   LN385 is IA's now (harness/checks/registry.ts, merged into the trunk before this unit's end): what IB builds of it
   (an arm not settled faults nothing) is told in LN378's example and the census's and growth's judgements, and its row
   is left as IA bound it. LN377 and LN382 stay as HZ bound them (harness/run/measured.ts, harness/run/play-copy.ts):
   nothing here moves what holds them.
7. Delve's live gate: nothing in its job's spec changes. Once IB is in the trunk and the lane takes it, the next start
   (`pnpm yard advance --game delve`) runs the same `packages/discover/bin/census.ts --game delve ...` command, which
   plays breadth first on 4 thread-hours by default; its cache goes cold once (the key changed), and the 1,799 rows under
   the old key are dead and may be deleted. `pnpm discover:census --game delve --estimate` prints what a start would
   spend.

## Step 5 read: delve's census on its A3 lane's pack, on a budget of 2 thread-hours at 2 workers

Run on the box from this branch with the lane's games/delve and sim turn-search.ts laid over the scratch checkout
(8220ab6d2), on a fresh copy of delve's lab (its 1,799 cached rows are under the old key, so all cold), and put back.

- 196 arms wanted (two players, 96 cards). The first start took 4,354 s of wall time and spent 2.386 thread-hours, 19%
  over its 2: the last two chunks in flight ran 600 and 745 s. A chunk cost 296 s on the mean there (8,588 s over 29),
  at a load of 5 to 8, against 68 s on the Mac's cache of 2026-12-14.
- It read 29 arms at 10 runs: both players' base and dead card and 25 of the strongest player's 96 cards; 167 arms at 0
  runs, the expert's cards among them; none widened. Of the 25 cards: 11 settled above the line (Lode +5.70 [3.92,
  7.47], Prop, Temper, Cairn, Swing, Hone, Guide, Muffle, Grain, Sledge, Dazzle), 14 not settled, none below, no dud: no
  card settles below at 10 runs here (Light the Room -2.09 [-4.45, +0.26]), and no grown deck was read, which a dud
  needs. After the pass a rule dealing cards first was found (18 arms wanted, none read).
- The second start on the same key: 16 s, nothing played, the 29 arms kept exactly and played again on 10 runs for the
  proof (both base arms, read from the cache), budget.json 8,588 s over two starts: one budget.
- Where the theory was wrong: a chunk cost three times what I took (296 s, not 100), so 25 cards were read, not 66; a
  larger share settled above (11 of 25, not a third), none below (not a few).
- Faults the run showed, mended after it (each in test/ib-breadth.test.ts or the census tests): 27 cards meant for a
  route read `unread`, a fault, on no runs at all (now only once their pay is below the line); the second start's
  result said "0 passes" (the count is this start's, and says so); arms with no runs before were "kept reading not
  found"; the second start dropped the 18 dealt-any arms (it now asks its wants again after keeping arms); and the
  expert's first pass, 98 chunks that decide no fault, would have run before the strongest player's grown decks (the
  arms that decide a fault now go first).
- What 4 thread-hours buy on the Mac at 4 workers (inferred from the cache's 68 s a chunk): about 210 chunks, an hour:
  the strongest player's first pass (100 chunks with its references), then the grown decks of the cards that read
  below the line and the dealt-first arms, then widening; the expert's cards come only after. On the box at 2 workers
  the same budget buys about 49 chunks.

## Finish (on the box, 2026-12-15, at 5441d9d36 after the trunk's merge; the box loaded 5 to 16 by other seats)

- `pnpm typecheck`: 45 projects clean.
- `pnpm yard ledger check`: ok. The two bindings for the session (LN378 rebound, LN385 bound) tried there with `yard
  note --bind`: each "rebound in the ledger", the check ok after them; put back.
- The discover and sim suites in one call ran out of their hour: 11 sim files ran, 8 tests failed on their time (365 s
  to 1,833 s each: run-policy, harness-books, runlog-read), every one in a file this unit does not touch (no sim, core
  or mechanics file differs from the base); the discover files never got their turn. Run again alone, below.
- `pnpm game --game four-dollars --workers 2`: stopped at its hour. Every typecheck and the ledger check ok, the wiki
  check ok; failed: the story check, art, art check, audio report, play-server and screen check tests (pictures are LFS
  pointers on the box, and its load), the brief tests and the intake tests (run with the two trial bindings still in the
  box's checkout: the put back had named the files wrong; run again below). The fast tests and the harness tests did not
  report before the hour.
- The trace gate (`YARD_TRACE_WORKERS=2`, soak-trace): both files stopped at their timeouts (2,400 s and 600 s), not at
  a difference. Nothing the trace gate loads changed (sim, core, mechanics, content-noir, protocol, games/four-dollars
  are as the base), so the first game's trace and text digest cannot move.
- Again, on a quieter box: the discover suite alone, 42 of 44 files passed; census-routes.test.ts and census.test.ts
  each stopped at a test's timeout (300 s, 120 s) under load. Alone and back to back they pass in 85 s at this head and
  98 s at the base (66d8d122d): the sampler is no slower. The brief tests pass (8 files, 91 tests). The intake tests
  pass but stop/test/story.test.ts's "read from the head's tree where the checkout does not hold the art run" (it reads
  the art run, which the box has as LFS pointers).
- `pnpm game --game four-dollars --workers 2` again on a quieter box (load 1 to 3), 2,750 s, exit 1. Ok: every
  typecheck, the ledger check, the wiki check, and every step the loop ran again alone after a timeout under load
  (play-server, briefs, screen checks, story checks, art tool, audio report, four-dollars art). Failed, each the box's
  own: the fast tests' lock.test.ts "a folder it cannot write" (the box runs as root, so every folder is writable) and a
  sim runlog-read timeout; the harness tests' research.test.ts (no PIL for its Python tools), runs.test.ts and
  owner-runs.test.ts (timeouts); the intake tests' bind.test.ts (a hook timeout) and story.test.ts (the art run is LFS
  pointers); the art check tests (no PIL). None is in discover, the census, growth, the targets or the ledger; the
  census and growth checks' tests passed among the harness tests' 96 files.
- The trace gate again on the quieter box (load about 2): stopped at its two timeouts once more (TestTimeoutError at
  2,400 s and 600 s), not at a difference. It cannot end on the box in its time at one worker; nothing it loads changed.
- After merging the trunk again (it brought unit IA, which bound LN385 to harness/checks/registry.ts and marked the
  census and growth checks as holding no stage), at d17b32f2a: typecheck 45 projects clean; ledger check ok; test/ib-*,
  standing and census tests 26 of 26; the harness's dud-census, growth-pays, growth-table, route-unread, no-cruise,
  hz-measured, registry and ledger tests 74 of 74.

## Report

The owner's ask, kept to: a gate's measures give a reading at any point and end on a budget, and what was played is
kept where the code it ran on is unchanged.

Built (branch yard-ib):
- `packages/discover/src/breadth.ts`: `sampleArms` plays whole-run measures breadth first. The arms that decide a
  fault get a first pass of `measure.first-pass` runs (10), then each arm whose interval straddles its line is widened
  to twice its runs a pass, up to the full sample (`census.runs`, 200); references widen with the arms read against them;
  the arms only listed (the expert's cards, a card's parts, the offer rules) come after. The result is written whole
  after every pass and every two minutes inside one. `MeasureBudget` ends it on `measure.budget` thread-hours, kept per
  measure in `budget.json` beside its cache; after the budget only cached chunks are read. `settleEst`: an arm's spread
  is read as at least what ten runs of the measure's own spread say, so a sample in which a card changed no run does not
  settle it.
- One shape with HZ's: `StampedArm.sample` (runs, full, reading with its interval, settled), `CensusMeasured.budget` and
  `GrowthMeasured.budget` (`BudgetRead`: spent, before, passes this start, ended, open arms).
- The judgement (`census-read.ts judgeCensus`, `growth.ts judgeGrowth`): a card is a dud only when its pay, every route
  deck that holds it and its grown deck are below the line; `unread` only once its pay is below; any other card is
  `open`, listed in `CensusJudged.open`, faulted nowhere. Growth fails only when every drafter is settled at or below
  taking none; `GrowthJudged.open` lists the rest.
- The bins (`bin/census.ts`, `bin/growth.ts`, `bin/budgeted.ts`): budget from the limits by default, `--budget H`,
  `--no-budget`, `--first N`, `--estimate`; files written whole (moved into place).
- The chunk key: the code the worker loads, read without types or comments (`code-stamp.ts`), the job, and the content
  its arm plays (`arm-standing.ts armContent`). The players' stamp reads `packages/sim/policy` (a defect).
- LIMITS `measure.budget` [4, 1, 1] thread-hours (census, growth, cause) and `measure.first-pass` 10 runs.

Not built: the player's cause on a budget (for the session, item 5); carrying chunks across a change to code a run
executes by playing a sample again (the 128 of 128 say it would have kept delve's cache, but it proves only the runs it
replays); a correction of the interval for looking again after every pass (each arm is judged at 95% up to six times);
the job's estimate, the checks' lines and the runner's pin (IA's folders: for the session, items 1 to 4).
