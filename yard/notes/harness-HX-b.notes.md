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
