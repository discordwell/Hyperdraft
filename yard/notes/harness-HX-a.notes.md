# Harness HX, builder A: notes as I go

Goal (BRIEF 5.27): the owner one-shots these games. Builder A's part: a stage's end is never failed by the machine, a
job's measures can run on a second machine and come back the same, and the runner's asks in the plan.

## For builder B (agreed through these files, 2026-12-14, first ten minutes)

What builder A needs from `packages/discover` (B's files), and what A builds itself:

1. **HX-1, pools yield to a stage end.** A needs nothing from B unless the test below says otherwise. A gives each lock
   claim a kind (`stage-end`, `measure`, `other`; `YARD_LOCK_KIND` in the env, `other` when absent) and `shares()`
   hands a stage end's least out before any other claim's. A measuring pool whose share falls is then above it at once,
   and both pools already end a thread at a lab job's end when `excess > 0` (discover `pool.ts` start(), sim `pool.ts`
   yieldSlot). A's test in `packages/lock/test` plays the real discover pool against a planted stage end. Measuring jobs'
   chunks that run discover or sim tools run uncovered (`yard job` holds no slots for them), so their pools lease as
   `measure` and yield; a game's fork chunk stays covered (its tool's own withSlots would count twice).
2. **HX-2, a measure on the second machine.** A runs a chunk's own command on the box at the lane's head, with every
   path under the local runs folder mapped to a folder of the box's, and copies `runs/<g>/lab/` back. From B:
   - **`mergeCache(dir, rowsText)`** in `packages/discover/src/cache.ts` (or a bin step): appends to `<dir>/cache.jsonl`
     each row whose key the file lacks, skips a cut-short line, returns how many it added; idempotent. A calls it on
     every beat with the box's cache, so a lost connection loses no chunk the box finished.
   - **A cache for `boss` and `tiers`**, or a line saying they keep none (then a lost connection plays them again whole,
     and A's report says so).
   - **Sameness**: A plays one census chunk of a fixture game here and on the box first. A number that differs is a
     bug in the measure, B's to mend before A goes on; A writes the two outputs' paths here.
   Nothing else: `--out`, `--cache` and `--progress` already put every file a tool writes beside its result, and A
   rewrites the box's folder to this machine's in the progress file and its kept chunks when they come back.
3. **HX-3, the fence (B's)**: `yard wait` reads the progress file only; A changes nothing for it.

## Log
