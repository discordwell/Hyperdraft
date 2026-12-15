# Harness HX, builder A: the runner and the machines

The owner wants to one-shot these games (BRIEF 5.27), and a stage stopped by a gap in the harness is unblocked in the
harness (5.18, 5.20). Builder A's part: a stage's end is never failed by the machine and never opens a round for it, a
job's measures can run on the second machine and come back the same, and the runner's asks the plan gave A. Branch
`yard-hx-a`; log `yard/notes/harness-HX-a.notes.md`; plan `yard/notes/harness-HX-plan.md`. The trunk was merged at
`96a05db13` (`2a313eb6d`).

## What was built, item by item

| Item | What | Commits |
|---|---|---|
| 1. HX-1, a stage's end and the machine | **The grant.** A lock claim says what it is for (`stage-end`, `measure`, `other`; `YARD_LOCK_KIND`, absent `other`), and `shares()` hands a stage end's least out before any other claim's, whenever it asked. A measuring pool is then above its share at once and both pools end a thread at the next lab job's end, so the stage end has its workers within one job's time and nothing is killed or restarted. **The measures.** `yard job` claims as a measure and runs at nice 19 (so does everything it starts); a chunk whose tool takes its own slots (`slots: "tool"`: every chunk the harness makes for T5's and a gate's measures) runs uncovered, so its pools yield; a game's fork chunk stays covered and yields at its chunk's end. **The budget.** The bench before a stage end's loop counts every load but the stage's own lanes as the machine's, other games' jobs included. **The readings.** A loop past its budget on a machine the bench did not read as at fault is read once more; past it twice on a thin grant is `machine.lock-grant`. `pnpm game --stage-changed <file>` (the stage end passes it) runs again alone a step whose worker was killed by a signal (whole, or the files vitest names), a failing file the stage did not change, and a timeout; that time is noted (`a+`/`a-`) and not counted; a step killed again with no failing test makes the loop exit 75, read as `machine.worker-signal`. A failing test in a path every game's lane declares is the stage's only when the stage changed shared code. **The hold.** A machine's refusal holds the stage at its gate (`MACHINE_HOLD`), halts nothing, opens no round, and the end is read again by itself by an advance ten minutes or more later by the run's clock (two advances in a row change nothing). `--regate` still reads it at once. | `998cbabab`, `38d92fe4d`, `c1d840cba`, `ff16c93f4`, `ade26b137`, `ee3c25f68` |
| 2. HX-2, measures on a second machine | `harness/run/machines.ts` reads the machines file outside the repository; `harness/jobs/away.ts` runs a measure's chunk there (below); `slots-run.ts` covers a game's fork tool there; `yard job` routes each chunk marked `measure: true` (T5's and the gate's) when the file names a machine. With no file, nothing changes. | `5ff25bcfa`, `ff16c93f4`, `22046204f`; B's cache keys and merge cherry-picked as `87f324062` |
| 3. HX-4, the two tests | `job.test.ts` 13 of 13: a job's progress file stands beside its chunks' folder (`<chunks>.progress.json`), so the folder's `.json` files are its chunks and a chunk named `progress` cannot overwrite it. The loop reads a file whose hook timed out as timed out though a later hook threw on what it never made (vitest 5's own output pinned), so it runs it again alone. | `38d92fe4d`, `3306d19c7` |
| 4a. T4-forks-lift | T5's job runs the census first: it writes `lab/lift.json`, which a game's fork chunks draft by. | `38d92fe4d` |
| 4b. HW-NH7 | A job's plan names its folders from its own file (`./`, `../`); a plan an older runner wrote reads the same. The machines file keeps every host out of the repository. | `fe6212b94` |
| 4c. HW-NH3 | An open item names the band faults it covers in `fault` (code, or code and path; the nine shapes and the brief say so). A band waits on the harness only when every fault it read is named; a fault no item names opens the band round at once, its why naming it. | `8eb3bd048` |
| 4d. HX-7, A's part | `T7.md` says how a game takes a 3D stage built outside its round: the 2D fallback, the `RENDERER` slot, the scaffold's beats, `stage-sample.json`, a stage commit merged. 499 words (the limit is 500). | `77d38a6d8` |
| 4e. HX-intake2 | The five binds as HW bound its rows, generated with `intake/rules.ts readersOf` and the carry file (commands below), run twice on copies of the two run folders: the second changes nothing; the ledger check ok. | none (commands) |

**The second machine, end to end.** For each chunk: the lane's head commit is pushed to `<root>/repo` and checked out
in `<root>/wt/measure-<game>` (packages installed under the machine's rules when the lock file changes); the game's
`lab/` folder is sent to `<root>/runs/<game>/lab/`; the tool starts detached in a process group of its own under the
machine's priority command, its group id in `<root>/jobs/<game>/<chunk>/pid`, with `YARD_LOCK_DIR`, `YARD_LOCK_SLOTS`
(the file's workers), `TMPDIR` and caches under the root; each beat (15 s) its progress files and kept chunks come back
with the machine's folders made this machine's and the process this runner's, and its cache rows are merged by key
(B's `mergeCache`); at exit 0 every lab file comes back and its `{out}` where the job reads it. A lost connection: the
tool runs on, and the next beat reads it. The tool lost there: started again, from its cache there. A job killed here
and started again finds the tool it left running and waits on it. A stopped job (reaped, budget) stops the group there
by its recorded id. Nothing uncommitted is measured, and the job says how many files that leaves out.

**To turn it on**, the session writes `<the repository's git folder>/yard/machines.json` (from the trunk's checkout:
`"$(git rev-parse --git-common-dir)/yard/machines.json"`), or names another file in `YARD_MACHINES`:

```json
{ "measures": "box",
  "machines": [{ "name": "box", "ssh": "<ssh alias>", "root": "/opt/yard-build", "workers": 3,
                 "priority": ["nice", "-n", "19", "ionice", "-c3"], "path": "/opt/yard-build/node/bin" }] }
```

A machine with no root, no worker count or no priority command is refused, and the measures run here, saying why.

## Proofs, each with its theory first (the log has the commands)

- **Sameness, before anything else.** One census of the stub game (4 runs an arm) here and on the box: `census.md` and
  `lift.json` byte for byte the same, `census.json` the same but its thread-hours; the 14 cache values the same but
  **every key differed**: `gameRefOf` put the pack's absolute file URL in every job's input. B mended it (`yard:`
  paths, `87f324062`). Through `yard job` with the machines file after that: the same files the same, `cache.ts same`
  14 keys in both and 0 differ, and `content.dud-census` read on each folder gives the same verdict (untrusted,
  examined 3, the same fault), the evidence differing only in thread-hours.
- **The machine never opens a round** (`harness/test/lanes-run/machine-hold.test.ts`, on the dry run's scratch
  repository): a stage end beside another game's `yard job` whose tool holds 7 of 8 slots merges at round 1; a loop
  that exits 75 holds the stage, halts nothing, is read again past the gap and merges with no round; a loop past its
  budget once merges on its second reading; one past it twice with every worker it asked for opens the fix round
  (L86 still bites). At the branch's base with the same plants: round 2 opened for the busy job and for the loop past
  its budget once, and the crashed worker never held.
- **The sixth game's readings**, each by the rule that now reads it: 21:02 `machine.loaded` (scale capped) holds and is
  read again by itself, no regate; 22:58 SIGILL with 1,875 tests passing: the step runs again whole, passes, or holds
  as `machine.worker-signal`; 23:02 and 23:12, and T4 r1 at 03:15, past budget behind seven cores of other games'
  jobs on a quarter of the workers asked: the stage end is served first, the budget counts those jobs, and a second
  reading passes or holds as `machine.lock-grant`; 23:52 the stuck-chunk test (`packages/discover`, unchanged by the
  stage): run alone, passes, or holds as a test not the game's (the stage changed only its own folders). None opens a
  round.
- **A lost connection, on the box**: a stub census on cold seeds, the job here killed at 2 of 10 chunks; the tool ran
  on there; the job started again attached to the same process and finished. The stand-in tests
  (`harness/test/machine/away.test.ts`, 6) cut the connection, kill the tool there, kill the runner here and stop it.

## Each ask answered (the session runs these from the trunk's `yard/` after the merge)

- `pnpm yard ask --game only-skating --answer T3-jobs-starve-a-stage-end --by "harness HX" --how "harness HX-a (998cbabab, 38d92fe4d, c1d840cba): a stage end's lock claim is served before any measure's, measuring jobs run at nice 19 and their tools yield a thread at each lab job's end, the stage end's budget counts other games' jobs as the machine's load, a loop past its budget is read again, and what still fails by the machine holds the stage with no round"`
- `pnpm yard ask --game only-skating --answer T3-worker-crash-is-machine --by "harness HX" --how "harness HX-a (c1d840cba): a step whose worker was killed by a signal is run again whole (or the files vitest names) once the other steps end; killed again with no failing test, pnpm game exits 75 and the stage holds as machine.worker-signal with no round"`
- `pnpm yard ask --game last-train --answer T4-forks-lift --by "harness HX" --how "harness HX-a (38d92fe4d): T5's job runs the census chunk, which writes lab/lift.json, before the game's fork chunks"` and the same line with `--game only-skating`.
- The binds, then their asks:

```
pnpm yard note --game last-train --bind LN212 --held "judge:T3's referee, T5's players, A2's seat, A3's fixer, A5's seat, A6's mid-check, F2's seat and F3's mid-check read their stage's result against it, row by row | told:This game's balance gets more care than a game's usual share, as cards that fire by themselves every turn are hard to balance." --carry T3,T5,A2,A3,A5,A6,F2,F3
pnpm yard note --game only-skating --bind LN268 --held "judge:T2's referee and W1's lookers read their stage's result against it, row by row | told:The game carries no notice that a character is someone's copyright." --carry T2,W1
pnpm yard note --game only-skating --bind LN272 --held "judge:T1's verifier, T6's referee, T7's lookers, G1's art lookers and G3's art lookers read their stage's result against it, row by row | told:The owner asks for Games Workshop's 1980s style to be copied, which the session declined on 2026-12-13 (BRIEF 5.39), so the style candidate of that decade is drawn from the wider punk-gothic science-fiction and skate-zine illustration of 1980s Britain and no Games Workshop picture or design is copied." --carry T1,T6,T7,G1,G3
pnpm yard note --game only-skating --bind LN321 --held "stop:Questions"
pnpm yard note --game only-skating --bind LN325 --held "judge:T3's referee, A1's verifier, A3's fixer and A4's fixer read their stage's result against it, row by row | told:A thing that is mostly upside is not handed over as take-or-leave: either a hard fight stands in front of it, or it is one of a couple the player picks between." --carry T3,A1,A3,A4
```

  then, for last-train's `LN212-holder` and only-skating's `LN268-holder`, `LN272-holder` and `LN325-holder`:
  `pnpm yard ask --game <game> --answer <id> --by "harness HX" --how "harness HW-a's intake rule (2716fb1db), applied by HX-a: a row no measure reads is held by the seats of the stages that decide it, told to their briefs with the owner's words; the row is bound so"`; for only-skating's `LN321-holder`: `... --how "harness HW-a's intake rule (2716fb1db), applied by HX-a: a verdict is asked again at each stop; the row is bound to the stop page's Questions"`.
- `HX-registry-afterall-hides-timeout` (delve), once the checker has merged C's guard in `registry.test.ts`:
  `pnpm yard ask --game delve --answer HX-registry-afterall-hides-timeout --by "harness HX" --how "harness HX-a (38d92fe4d, 3306d19c7): a job's progress file stands beside its chunks, so job.test.ts passes alone, and the loop reads a file whose hook timed out as timed out though a later hook threw, so it runs it again alone; HX-c made registry.test.ts's afterAll do nothing when its beforeAll made nothing"`.

Gaps that are no ask, answered by commit above: HX-1, HX-2, HX-4, HW-NH3, HW-NH7, HX-7 (A's part), HX-intake2.

## For the checker: other builders' files

- **B**: `87f324062` is B's `81c2ace89` cherry-picked (A's remote runner imports `mergeCache`); merging `yard-hx-b`
  brings the same change. B found and mended the absolute cache key A's sameness proof read.
- **C**: `T7.md` names C's `packages/shell/bin/stage-sample.ts` and the scaffold's `RENDERER` slot (`yard-hx-c`), and
  the delve ask's answer needs C's `registry.test.ts` guard. Merge C before running that answer.
- **Brief tests**: the open-item line in `brief/generate.ts` gains `fault`; a brief snapshot that pins the old line,
  if any, takes the new one.
- **`docs/yard/harness/DESIGN.md`** (no builder's): 2.5's loop row says the bench scales "only for load from outside
  the harness's own process tree" and "A machine the harness itself loaded does not earn a longer budget"; now it
  scales for every load but the stage's own lanes', other games' jobs among it, and a loop slowed by its own tests
  earns none. 2.8's halt list names "a stage's end refused by the machine alone": that one now holds the stage at its
  gate with no halt, read again by an advance ten minutes later or by the regate; a gate that examined nothing still
  halts.

## The first game

Nothing of it moved: no file under core, sim, protocol, players, content-noir, `games/four-dollars` or
`packages/client` changed (`git diff --stat f1c431d71..HEAD` over those paths is empty). The lock, loops and
harness changes decide who runs when and how a failure is read, not what any game plays.

## Not built

- **combo-gfx-skin**: the "skin A" sample is scheduled in `packages/client/gfx/run.ts`, which this unit may not edit.
  For the first game's graphics loop: its schedule drops the skin A sample or draws skin A.
- **HV-NH5** (a recorded run replayed on its own build): what is left is in `harness/checks/fights` (no file of A's)
  and the protocol's replay (C's); `run/on-build.ts` needs nothing new.
- **HW-NH2's job fence**: a job still draws no fence over its own chunks (B's item names it).
- A job started before the merge (the third game's T5 gate measures run now) keeps covering its chunks and writes
  its progress file in the old place, so `yard status` shows it as "no progress file yet" and a measure of it that
  stops on a stuck chunk starts once more before it halts. A job started after the merge reads right.
- Measures run on the box only from the T5 job and a gate's measures; the ladder (A5, F2) and other jobs run here.

## What each live game's session does at the merge

1. **The sixth game (only-skating), first.** Its T4 round 2 is a fix round the machine opened, not launched. After
   its asks are answered (above), read round 1's gate again: `pnpm yard advance --game only-skating --regate T4 --why "round 1's stage end ran past its budget behind three games' measuring jobs on a quarter of its workers; a stage end is now served first, counts other games' jobs as the machine's load and is read again, and the machine's refusal holds with no round (harness HX-1)"`.
   Then `pnpm yard advance --game only-skating`. Its T5 job runs the census first.
2. **Every game**: turn the second machine on with the file above (no restart needed: each job reads it when it
   starts). The next measure of each game plays its chunks again once (B's portable cache keys).
3. **The third game (beast)**: an item its fixer leaves waiting on the harness names the band's faults in `fault`, or
   its band round opens.
4. **The fourth game (last-train)**: its running T5 job is untouched; its next start runs the census first.
5. **The second game (delve)**: nothing by hand beyond the asks.

## Suites (the second machine, at most 3 workers; the box shared with the other two builders, load 12 to 80)

At `695776c14` (the code head; `8f361983c` after it changes a comment of `brief/common.js` and the briefs test's pin,
read again there: `harness/brief/test` 89 passed, 6 skipped):

- `pnpm typecheck` 45 projects clean; `pnpm yard ledger check` ok.
- `harness/test/stage` 81 of 81; `harness/test/machine` 53 of 53; `harness/test/lanes-run` 49 of 49.
- `harness/test/dryrun` 43 of 43 (at `96a05db13`; nothing it runs changed after but wording its tests do not read).
- `harness/test` 584 of 596 there, `harness/intake/test` 140 of 141 there: every failure the box's, each green here run
  alone (one file, one worker): `research.test.ts` 19 of 19 (the box has no `/usr/share/dict/words`),
  `stop/test/story.test.ts` (the box's pictures are pointers), `runs.test.ts` 24 of 24 and `owner-runs.test.ts` 12 of
  12 (timeouts under the box's load). `packages/lock` 45 of 47 there; its two others pass here (the box runs as root,
  which writes any folder, and a timing line under load).
- `loops/steps.test.ts` 14 of 14.
- Not run: a test that reads a picture's pixels (the art check's, `tools/art`'s finals), on the box; the first game's
  trace gate, since no file it reads changed.
