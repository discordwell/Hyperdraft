# Harness unit HX, builder B: notes (continue from here)

Worktree `yard-hx-b`, branch `yard-hx-b`. Scratch: `yard-hx-scratch/b/`. Box seat name: `hx-b`.

## For builder A: what packages/discover gives a second machine (gap 2), proposed 2026-12-14

Read this in your first ten minutes; write what you need changed in your notes (`harness-HX-a.notes.md`) and I take it.

1. **Where a tool writes.** Every lab tool that plays chunks through discover's pool (census, growth, strength, tiers,
   routes, boss) takes `--out FILE`, `--progress FILE` and, where it caches, `--cache DIR`, and writes nothing else
   outside `dirname(FILE)`, the cache folder, the progress file and its `<progress>.chunks/` folder (kept jobs) and
   `--summary FILE`. So a remote run is: on the box, `--out <box lab>/<tool>.json --cache <box lab>/<tool>-cache
   --progress <box lab>/<tool>.progress.json --summary <box lab>/<tool>.summary.json`; bring the folder back.
   I will check every tool honours this and add the flags any lacks (boss and tiers take no `--cache` today).
2. **A cache brought back merged by content hash.** `packages/discover/src/cache.ts`: `mergeCache(from: string, into:
   string): { added, same, differ: string[] }` takes each row of `<from>/cache.jsonl` whose key `<into>` lacks; a key in
   both with a different value is a difference (a measure that is not the same on two machines: a bug in the measure),
   listed and never written. The time a row took (`ms`) is the machine's and is not compared. A CLI:
   `node packages/discover/bin/cache.ts merge <from dir> <into dir>` (exit 2 on any difference) and
   `node packages/discover/bin/cache.ts same <dir a> <dir b>` (the sameness proof: every key both hold, value byte for
   byte; exit 2 on a difference). Idempotent: merging twice adds nothing.
3. **The progress file the same here or there.** Version stays 1; one optional field `where: string` (absent = here).
   A tool sets it from the environment `YARD_WHERE` (your remote runner sets it to the machine's name from your
   config file; the progress file is ignored by git since HW's `ba897fc6d`, so the name never reaches the repository).
   A reader checks the writer's pid only where `where` is absent; for a remote file it reads `updated` (the tool
   rewrites it at least every 30 s), so `pnpm discover:chunks status` does not call a live remote writer gone. The
   replay commands are relative to `yard/` and play the same on either machine at the same head.
4. **The fence (gap 3, mine).** The fence is drawn over chunks played by this process only: a chunk answered from the
   cache counts done and adds no time. So a measure continued on the box after a lost connection fences only what
   the box played since; a merged cache never stretches or shrinks a fence.

What I will not do in discover for gap 2: ssh, rsync, the config file, the job's choice of machine (all yours).

### Builder B's answer to builder A's three asks (2026-12-14 05:40), commit on `yard-hx-b` (see `git log`)

- **Keys.** `DiskCache.key` writes every path or file URL under the checkout's `yard/` as `yard:<path from yard/>`
  (`packages/discover/src/cache.ts portable`), so two checkouts of one commit make the same keys; a game read from
  outside `yard/` keeps its absolute key. Test `packages/discover/test/cache-portable.test.ts`. Every live game's lab
  cache goes cold once at this unit's merge, which it does anyway: the cache salts hold the players' hash, which reads
  `packages/sim/src`, and this unit changes the sim.
- **`mergeCache(dir, rowsText): { added, same, differ }`** in `cache.ts` (exported from discover's index): appends each
  row whose key the file lacks, skips a line cut short, never writes a key held with another result and lists it in
  `differ`; idempotent. Use `.added` for the count. CLI: `node packages/discover/bin/cache.ts merge <from> <into>` and
  `... same <a> <b>` (exit 2 on a difference).
- **Caches.** `discover:tiers` keeps `strength-tiers-cache/` beside its `--out` (no flag; it is always beside FILE).
  `discover:boss` now keeps `boss-cache/` beside FILE (`--cache DIR`, `--no-cache`); its harvest of whole runs is played
  on the main thread before the pool and is played again whole after a lost connection. `discover:pool-seen` (new, item
  5 of my list) keeps `pool-seen-cache/`.
- **Progress.** I add nothing: you rewrite the box's folder in the progress file and its kept chunks as they come back.

## Log

- 2026-12-14 05:00 Item 1, the fence (gap 3, ask T5-fence-from-cache). Theory before reading: the beast's "Q3 0 s" was
  cache rows at 0 s. Read the beast's own files (trunk runs/beast/lab/*.progress.json, read only): its strength
  measure shows 2,275 chunks done, 0 cached, Q3 0.08 s, stop 5.58 s ("stopped past 5 s" of the ask is this measure).
  So I was half wrong: the chunks were played, but each lab chunk is one fight row, and a row plays only the shuffles
  the cache lacks, so its time varies with the cache's hits and with the fight (a boss row against a street row);
  and at 0.08 s a chunk's time is the machine's scheduling (load 20 to 150). Mend: the fence is drawn over chunks
  played whole by this process (a cached chunk is done and untimed; a lab chunk played in part too), no chunk named
  stuck under 60 s nor stopped under 600 s, and with fewer than 3 played no fence: nothing stopped, named stuck only
  past 1 h. Red on 9aaef01af (6 of 6 fail on the box), green at the fix commit; stuck-chunk.test.ts keeps the
  relative rule with the least ages at 0.

- 2026-12-14 05:15 Item 2, the pool census (gap 5). Data shape (packages/discover/src/pool-seen.ts `PoolSeenMeasured`):
  `runs/<g>/lab/pool-seen.json` = the lab stamp (tool, game, content/engine/player hashes, difficulty, players, seeds)
  + `help` (floor, fight turns, revives and closes a run) + `whole`, `ends`, `acts` + `cards: {common, uncommon, rare}`
  and `relics: {other, boss}`, each a `SeenReading` {pool, offers, bySource, distinct, chance, chanceMin, chanceMax,
  chanceAct1, closed (1-(1-1/P)^N), closedByOffer (each offer's drawn different), repeats, twice, alike, poolForLine,
  poolForReference} + `slots` (named slots: a source showing the same list in every run, read apart) + perCard,
  perRelic + spent. The reference is `harness/targets.ts POOL_REFERENCE` (source: notes/pool-seen/sts.md, status.md).
  Checks: `balance.pool-seen` band at A3, A6 (LN332, LN334, LN340, LN233, LN235; game rows LN335, LN234) and
  `content.pool-seen-census` advisory at T5, F3 (LN333). Line `pool.count-on-line` 0.67† (two runs in three).
  Repeats are a reading, never a fault: the reference repeats its commons 63% and LN332 says "again and again".
  Set aside: a relic shown once is gone for the run (the reference's rule) would be a core rule change and move the
  first game's trace; named-slot detection by position inside an offer (Her Mark's elite choice leads with a power).
  THEORY before the runs (300 Hard runs, greedy rung, floor 0.3, dev seeds; the hand measure in status.md):
  four-dollars 84/49/63, relics 44/54: passes. delve (trunk, after the join): the 22-card pool if the join kept it,
  90/89/98 with opening and Bench named slots in 100% and ~60% of runs: fails uncommon, rare and the opening slot;
  no relics. last-train 94/70/98, relics 46%: fails uncommons (70 > 67) and rares. beast 61/37/16, relics 41%, its
  opening relics a named slot in 100% of runs: fails on the slot alone. mothlight 96/92/98, relics 83/100 and its
  opening lanterns: fails everything but commons. only-skating: its trunk has no mechanic; I expect errors or a thin
  reading.

- 2026-12-14 06:00 Item 2 built: discover:pool-seen (src/pool-seen.ts, pool-seen-report.ts, bin/pool-seen.ts), checks
  balance.pool-seen and content.pool-seen-census, plant balance.pool-counted-on, rows bound. First run of four-dollars
  (6 runs) 84/49/62, relics 42/53: the hand measure's numbers. The six games' 300-run readings run on the box (seat
  hx-b-m, out /opt/yard-build/wt/hx-b-out/ps/<game>/).
- Builder A's asks answered (portable keys, mergeCache, boss cache): see the section above. Tests green on the box.
- Item 3, no cruise. Theory: a census arm IS the run with one pick and no later card choice, on the same seeds as
  the starter; a cruise wins far over the band there AND its later fights cost little against its first few, where
  the starter's climb. Built: the census keeps each fight's cost by its place in the run (ArmAgg.cost, costFights);
  src/cruise.ts reads it; balance.no-cruise (band T5, A3, A6; LN296). Wrong first: an absolute "later/early <= 1/3"
  did not name the planted Edge (0.83), because the scaffold's last fight is its boss (the starter's own ratio 4.7);
  read relative to the starter's climb, Edge 0.18 carries and the as-strong Heavy (97% won) 1.04 does not (fixture
  packages/discover/test/fixtures/cruise.ts, 60 runs on the box; soak test cruise.soak.test.ts). Not bound: LN137 and
  LN136 (a route's late decisions), LN224 (decisions under a running engine), LN223 (a late, earned engine: wanted).
- Item 4, the empty turn. Probe (scratch endturn-probe.ts, 60 Hard runs of beast by its measuring rung, 1,183 turns):
  one turn ended with nothing played where a 5x search plays (seed 1000024 fight 7 turn 1, 2 health, 9 plays): all 134
  plans valued -1000 (a loss, health clamped at 0), so they tied and the stable sort kept the first found, the end of
  the turn. My theory held. Mend: under the probes switch (measuring rungs only) a losing leaf is valued by the health
  it would have needed (turn-search.ts leafValue). Test packages/sim/test/loss-plateau-tree.test.ts red then green.
  The first game's trace players set no probes: its trace cannot move by this.
- Asks T4-counts-payers and T4-counts-reading: the counts reading re-reads a count with its makers and payers when the
  plain runs saw no card raise it, met it seldom, or saw it show too little, whatever the turn did (counts-read.ts);
  a boss's own count declares CountDef.standsIn and is listed apart when no run met it; the ruling on a move past the
  next turn's start is written in counts-explained.check.ts. Tests in harness/test/counts-reading.test.ts.

- 2026-12-14 06:20 More asks: T3-hub-refuse (core HubActs.leave; the run policy takes a leavable offer only where the
  module's worth is above 0, the lookahead weighs each against leaving; packages/sim/test/hub-leave.test.ts red on the
  old policy, green now); T4-l62-probe-heat (the contract probe walks two runs whose defining counts are raised above
  their start; mechanic-contract.test.ts red on the old check); T5-run-blind (core Mechanic.cardWorth, weighed by the
  policy; growth-use untrusted without a reading). The empty-turn probe after the mend: 60 runs, 1,183 turns, 4 turns
  ending empty with plays in hand (was 28), 0 beaten by a 5x search (was 1).
- THEORY for delve's Temper before its cruise reading (census of delve_temper, delve_drive, delve_fold by the strongest
  player, 100 Hard runs an arm, on the box): Temper, taken first with no card after it, wins 75% or more and its
  later fights cost a third or less of the starter's climb: named. Drive Home lifts the runs (its work is 30% of the
  starter's damage) and its later fights climb as the starter's: not named. Raise the Fold: not named.

- 2026-12-14 06:45 Delve's pool census (150 Hard runs, trunk after the join, greedy rung): commons 89%, uncommons 88%,
  rares 96% (the hand measure 90/89/98 with the opening counted in; I read the opening and the Bench apart, so the
  drawn chances fall a point or two: where I was off). Named slots: the opening (Drive Home, Raise the Fold, Temper) in
  100% of runs, the Bench (Cairn, Drystone Wall, Hone) in 67%. balance.pool-seen fails uncommons (a pool of 14 would
  reach the line, it has 7), rares (8 against 4) and the opening slot. Found by reading it: the boss's offers were
  named by its map stop ("stop:last"); fixed and tested (red on the old file).
- More asks: T5-wait-boss-tier (readWait reads a boss from each act's start where the runs reach too few),
  T4-fell-to-win (the contract holds fellToWin, cardWorth and hub.leave.worth to functions; X4-contract.md section
  "What HX-b added"), T3-fixture (T3.draft.md: one population). T5.md and A3.md read the pool census and the cruise.
- Merged origin/yard-trunk at 312dfe0f6 (no conflict; rows LN371, LN372 came in).

- 2026-12-14 07:30 The pool census read (box, greedy rung, Hard, carried at 0.3; 150 runs a live game; re-read from
  the same cache after the slot-only fix), C/U/R and relics (other/boss):
  delve 89/88/96, no relics, slots: opening 100% (fault), Bench 67% (at the line, not over): fails U, R, opening.
  last-train 93/69/97, relics 45%: fails U (69 > 67) and R. My theory (94/70/98, 46%) held.
  beast 62/35/16, relics 26% with one opening relic only the slot shows left out of the pool (24% before the fix):
  fails on the opening slot alone. Theory held; the hand measure's 41% relics counted the opening in.
  mothlight 96/91/98, relics 71% / boss 100%, opening lanterns slot 100%: fails U, R, relics, boss relics, the slot.
  Before the slot-only fix its relics read 62% (I was wrong there for a moment: one lantern only the slot shows sat in
  the pool at 0%).
  only-skating: the trunk's pack has 3 cards and one fight and no mechanic: a thin reading, as said.
  four-dollars: 6 runs read 84/49/62, relics 42/53 (the hand measure's 300 runs 84/49/63, 45/54); the 300-run job was
  stopped to free the box's worker slots for the suites: it passes on both.
- 2026-12-14 08:30 Temper read (census of the three opening cards, 100 Hard runs an arm, read from its cached plain
  arms): taken first with no card after it, Temper wins 95 of 100; the starter, Drive Home and Raise the Fold 0. Its
  fights after the first three cost 14% of the most against 13% before (1.09); the starter's 3.89: 0.28 of its climb,
  under 0.33: carries, named. Drive Home 1.14, Raise the Fold 2.13: not. My theory held. The dry run 43 of 43 (with
  YARD_WORKER_MD pointed at a copy of worker.md on the box). Brief tests: my stage texts had restated "0" and run past
  a page; mended.
- 2026-12-14 09:40 Finish. The trace gate 101 items, 0 differ, identical (box, 5,932 s, at e3e25bd0c). Typecheck 45
  clean; ledger ok; harness/test 84 of 85 (research.test.ts: Python's picture library, the same on the trunk there);
  dryrun 43 of 43; briefs 7 of 7 after three page-length mends; intake 18 of 19 (stop story: art run pictures, same on
  the trunk). pnpm game four-dollars: fast tests 5,941 pass, 32 fail under load near 20: the core rule tests that draw
  on a game with no modules (my draw hook, mended 86fc88137, pass alone), pictures, timeouts that pass alone or time
  out on the trunk too (runlog-read 91 s on both). Merged the trunk again (8c4b48ef8): typecheck clean, my tests pass.
  Every process I started on the box is stopped.
