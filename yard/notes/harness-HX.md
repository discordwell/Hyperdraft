# Harness unit HX: a stage's end the machine cannot fail, a second machine for the measures, what a run shows of its pool

You want to one-shot these games. Against the gaps you named, the harness now:
1. Never fails a stage's end or opens a round for the machine: the end gets its workers first, counts other games'
   jobs as load, and reads a slow loop or a crashed test worker again; what the machine still refuses waits at the
   gate and is read again by itself. A test that crashes its worker every time is still the game's own fault.
2. Runs the long measures on the second machine and brings them back the same: the same numbers to the byte, its
   progress while it runs, through a cut connection. One file outside the repository turns it on.
3. Names nothing stuck in a measure answered from its cache, still stops one that hangs, and fixes the two red tests
   and the measuring player's turn ended with nothing played.
4. Measures what a run shows of its pool, by rarity and relic kind, beside Slay the Spire's numbers, and fails a pool
   stage where a player can count on a given card, or where a run shows the same few cards over and over.
5. Reads whether one early pick carries the run: Temper is named, an honest strong card is not.
6. Gives a new game's client a slot for a 3D stage built elsewhere, the beats it needs, a check of the contract, and a
   file of the layout and one turn's beats for whoever builds it.
7. Answers 38 of the 118 open asks to it; 80 wait.

Still not held: the 3D stage's contract runs only in the input loop, so T7's gate does not hold it; the ladder, the
forks and short tools still measure on this machine; a card that makes every fight free from the first is not read for
cruising; a measure with fewer than ten chunks played stops a hang only after three hours.

---

## For the maintainer

Branch `yard-hx-a`: builder A's commits, B's (`yard-hx-b`, merged with no conflict), C's (`yard-hx-c`, no conflict),
the trunk to `aff694c7a`, and the checker's (the check report: `yard/notes/harness-HX-check.md`; its log:
`harness-HX-check.notes.md`). Builders' reports: `harness-HX-a.md`, `harness-HX-b.md`, `harness-HX-c.md`. The session's
commands at the merge, in order: `yard/notes/harness-HX.commands.sh` (B's own asks: `harness-HX-b.commands.sh`, called
from it).

### What was built, by gap

| Gap | Built | By |
|---|---|---|
| 1, the machine and a stage's end | lock claims by kind (stage end served first), measuring jobs at nice 19 that yield, the budget counting other games' jobs, a loop past budget read again, a crashed worker's step run again, `machine.lock-grant` and `machine.worker-signal`, MACHINE_HOLD read again by the next advance after 10 min; the check: a worker killed again running its own file is that file's failure, and a shared worker's files each run alone to find whose | A; check `de75289b1` |
| 2, the second machine | `run/machines.ts` (the file outside the repository), `jobs/away.ts`, portable cache keys and `mergeCache`; the check: only what this run wrote comes back (`81fdc83dc`), and a beat keeps what came when a chunk's file is gone before the copy (`26fd6c6fb`) | A, B; check |
| 3, the fence | over chunks played whole, floors of 60 s and 600 s; the check: a hang stopped past 3 h where no fence stops (`7b61652c5`) | B; check |
| 4, the red tests | `job.test.ts` (progress beside the chunks), `registry.test.ts`'s teardown, the loop reads a hook timeout under a later throw as a timeout | A, C |
| 5, the pool census | `pnpm discover:pool-seen`, `balance.pool-seen` (band, A3 A6), `content.pool-seen-census` (advisory, T5 F3), `POOL_REFERENCE`; the check: the gate's job makes it (`804b9a8c0`), and the band fails a run shown the same ones again and again (`balance.pool-same-again`, LN332 and LN340) | B; check |
| 6, no cruise | `discover/src/cruise.ts`, `balance.no-cruise` (band, T5 A3 A6, LN296) | B |
| 7, the 3D route | `Theatre`, `StageCue`, the scaffold's `RENDERER` slot and pose beats, `gfx/input/stage-contract.spec.ts`, `bin/stage-sample.ts`, T7's text | C, A |
| 8, the empty turn | a losing leaf valued by the health it needed, under the measuring rungs' switch | B |
| 9, the asks | 38 closed by the commands file | all |

### The first game

Its trace gate read 101 items, 0 differ, at B's `e3e25bd0c`; after it, no file under `games/four-dollars`,
`packages/content-noir` or `packages/client` changed, and the sim changed only in `progress.ts` (a measure's progress
file). Its text digest is among the fast tests. `pnpm game --game four-dollars --workers 3` on the box: every red step
is the box's (pictures as pointers, no Python picture library, root's rights, timeouts), each listed in the check
report.

### What each live game meets at its next stage, and must change

- **delve (A3)**: `balance.pool-seen` fails its trunk pool (uncommons 88%, rares 96%, the opening slot) until its pool
  lane's wider pool lands and the opening draws; `balance.no-cruise` names Temper; its intro moves from
  `client/intro.ts` into its pack's `intro` so a text seat reads it.
- **beast (T5)**: its gate reads `balance.no-cruise` and the pool census (advisory); its pack gains `intro`.
- **last-train (T5, then T7)**: the same at T5; T7 takes the 3D stage by the slot and writes `stage-sample.json`.
- **only-skating (T5)**: its T4 was merged by the session's regate (05:54); at T5 the same as beast; its gifts module
  says `hub.leave` where an offer may be left.
- **Every game**: the census goes cold once (the players' hash reads the sim), and each T5 or gate job started before
  the merge makes its census again at its gate as a job.

### Not built, or not held

1. The 3D stage's contract runs in `pnpm gfx:input`, which a stage's end runs only in the head job (J1, F4, F6); no
   registry check reads it at T7's gate. The shell draws no goal line from `fellToWin` (a game's T7 client's).
2. Only T5's and a gate's measures run on the second machine: the ladder (A5, F2), the forks and `sim` tools run here.
   A tool chunk takes the job's own worker count there, capped by the box's lock.
3. With fewer than ten chunks played (a warm cache), a hang is stopped only past three hours.
4. The cruise reading: a card that makes every fight free from the first is listed as not read, never named; the
   per-turn "a choice that matters" is not read.
5. The pool census: named slots inside an offer are not found; a relic gone for the run once shown (the reference's
   rule) is no game's switch; Her Mark's census was read on 6 runs here, its 300 by the hand measure.
6. 80 asks to the harness stay open (the check report lists them).
