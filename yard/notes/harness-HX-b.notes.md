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
