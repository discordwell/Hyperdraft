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

### 2026-12-14 05:00 UTC: the proof of sameness (HX-2, before anything else)

Theory: the census is seeded and single-threaded per job, so every number is the same on both machines; only the
timing (`threadHours`) and the summary's own path differ; the cache rows are the same lines.

Commands (the box through the scratch helper `remote.sh <worktree> hx-a '<cmd>'`, at `ff3579dd6`; the box's lock and
temporary folders set under its root):

    node packages/discover/bin/census.ts --game stub --runs 4 --workers 1 --out <dir>/census.json --summary <dir>/summary.json

here into `yard-hx-scratch/a/same1/` (11 s, load 12) and on the box into its scratch folder (31 s), the box's copied
back to `yard-hx-scratch/a/same1-box/`.

Read: `census.md` and `lift.json` byte for byte the same; `census.json` the same but `threadHours` (0.003 here, 0.008
there: timing); `summary.json` the same but its `file` (the out path) and `threadHours`; the 14 cache rows' values
byte for byte the same (`jq -cS .v | sort`), **but every cache key differs**. Wrong in one point: the keys.

Why (found, B's file): `gameRefOf` (`packages/discover/src/game.ts`) gives `{ module: packUrl(m) }`, a `file://` URL
of the game's pack by absolute path, and every pool job's input (so `DiskCache.key([salt, kind, input])`) holds it.
A cache is keyed by the checkout it was made in: one made on the box is never read here, one made in a lane never in
the trunk's checkout, and the reverse. No number of the measure differs; its cache is not portable.

**For B**: key the cache by the pack's path from `yard/` (or by the game's id with the content hash the salt already
holds), never by its absolute URL, with a test that two checkouts at one commit make the same keys. Every live
game's lab cache goes cold once at that change (their next measure plays every chunk again); say so in B's report.
Until then A's remote runner keeps the box's cache on the box, in the job's own folder there, so a lost connection
still continues from it; the cache brought back here is read here only once B's key lands.

### 2026-12-14 ~06:00 UTC: HX-1 built (lock kinds, job measures, stage end reads, machine hold)

- Lock: `kind` on a claim; `shares()` serves stage-end leasts first. Red before (pools.test.ts: the end got 1 of 2), green.
- `yard job`: chunks claim as `measure`, the job at nice 19; a tool chunk (`slots: "tool"`) uncovered (its pools yield
  at each lab job's end; the outer cover cleared, found by my own run under a covering wrapper). T5 census first
  (T4-forks-lift). Job progress file moved beside the chunks folder (HX-4: job.test.ts 2 of 12 red, now 13 of 13).
- Stage end: kind stage-end in the loop's env; bench own = the stage's lanes only; hung once on a machine not at the
  cap is read again; exit 75 (pnpm game: only the machine failed) is `machine.worker-signal`; twice past budget on a
  thin grant is `machine.lock-grant`; a shared-path test is the stage's only when the stage changed shared code.
- `pnpm game --stage-changed FILE`: a crashed worker run again whole, a failing file the stage did not change alone,
  timeouts alone; reruns noted `a+/a-` in the waits file, not counted by the budget.
- Advance: MACHINE_HOLD halts nothing; the end is read again by itself once 10 min have passed by the run's clock (the
  dry run's "advance twice changes nothing" caught a read at every advance).
- Found by the box run: the planted loop's new modes had raw newlines in the template, which broke every lanes-run test.

### 2026-12-14 ~06:40 UTC: HX-2 built and proved on the box

Theory: through `yard job` with a machines file the census comes back the same as here but its timing; the cache rows
the same keys (B's portable keys, cherry-picked `87f324062`) and values; the dud-census check reads both alike.

    YARD_MACHINES=<scratch>/proof/machines.json node harness/bin/yard.ts job T5 --game stub --round 1 \
      --out <scratch>/proof/box/runs/stub/results/T5/r1/p0.json --spec <scratch>/proof/box/spec.json   (76.5 s)
    YARD_MACHINES=<none> ... --out <scratch>/proof/here/... --spec <scratch>/proof/here/spec.json       (10.7 s)

Read: census.md and lift.json byte for byte the same; census.json the same but threadHours (0.014 there, 0.003 here);
`node packages/discover/bin/cache.ts same`: 14 keys in both, 0 differ, 0 only in one; the chunk's summary the same
but its file path and threadHours. `yard check --check content.dud-census --game stub` on each (run on the box): both
`untrusted`, examined 3, the same fault (content.dud-card Scaffold Look), evidence differing only in thread-hours. As
the theory said. The fake-ssh test (harness/test/machine/away.test.ts) plays a lost connection, a tool the box lost
(restarted from its cache there), and a stopped wrapper stopping the group there by its recorded id.

### 2026-12-14 ~07:30 UTC: red before, green after, on the box

- At the branch's base `f1c431d71` with only the new tests and plants checked in (box worktree, put back after):
  the busy-job stage end opened round 2 (`[ 'ready', 2, 1 ]`); the crashed-worker plant never held (300 s, a round);
  the past-budget-once plant opened a round. At the head all four pass (machine-hold.test.ts 4 of 4, machine-halt 5
  of 5). (One slip: I ran `git clean` on a fixture folder in the box's own scratch checkout once; nothing of the
  repository's history or anyone's work was touched, and I did not run it again.)
- A real kill on the box (stub census, cold seeds from 300): the job here killed at 2 of 10 chunks, the tool ran on
  there (pid 729371); the job started again attached to that pid and finished (exit 0). Before the mend the restart
  started the tool again (its command named this start's {out}); it continued from the box's cache.

### HW-NH7, HW-NH3, HX-intake2, HX-4 (loop part), HX-7 (T7 text)

- Job plans name their folders from their own file (`./`, `../`); an old whole-path plan reads the same.
- A band waits on the harness only when every fault it read is named in an item's `fault` (code, or code and path).
- The five binds ran twice on copies of the two run folders on the box: the second changes nothing; ledger check ok.
- A file whose hook timed out is read as timed out though a later hook threw (vitest 5's own output pinned).
- T7.md: the 3D stage built elsewhere, in 30 words (the text's page limit is 500 words; it is at 499).

### 2026-12-14 ~08:30 UTC: the suites on the box at `96a05db13`, and what they found

- typecheck 45 projects clean; ledger check ok; harness/test/machine 52 of 52.
- Mine, mended (`36acd6cd0`, `7f911ca1f`): the shapes' common block lacked the item's `fault` (the nine shapes test);
  my tests named a live game (live-games test); the bench tests pinned the old budget wording and the thin-grant end
  as L86 (now `machine.lock-grant`).
- The box's, not the code's: research tests (no /usr/share/dict/words there: green here, 19 of 19); stop/story test
  (pictures are pointers there: green here); bind.test.ts and runs.test.ts hook timeouts under the box's load (bind
  green here alone); stage.test.ts afterAll saw another seat's worktree appear in the box's shared repository.

### 2026-12-14 ~10:00 UTC: the last trunk merge

The trunk brought the session's own runner change (`fb495e896`: a gate's measures job named by a stamp, no trunk merge
under a running job) and the sixth game's T4 lane merge. It merged with no conflict. At `fcefbddf1` on the box:
typecheck 45 clean; gate-measures, machine-hold, machine-halt and asks-hold 17 of 17; jobs, progress, job-start and
open-asks 75 of 75; ledger ok. The third game's running gate job (started by the trunk's runner) writes its progress
inside its chunks' folder, which `jobProgressAt` reads. No process of this seat is left on either machine; the box keeps
`wt/hx-a`, `wt/hx-a2`, `wt/measure-stub` and `runs|jobs/stub` of the proofs, all under its root.
