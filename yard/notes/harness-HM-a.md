# Harness unit HM-A: several games at once

Three games are built side by side, and the harness made them wait on each other. A lane was the machine's, so one
game's story stage held the gameplay lane and another game's could not start (`lane.held`). The seats of two games
shared one scratch folder. A seat's check left a file in its lane that the stage's end refused. And the runner's own
step back dropped the owner's words from a stage that was following his send-back. HM-A fixes all four, for any game.
Progress log: `harness-HM-a.notes.md`.

## What now exists

### 1. A set of lanes for each game

| | |
|---|---|
| A lane | Keyed by game and kind. Its record, `<common>/yard/lanes/<game>/<lane>.json`, is the lane: its worktree's path, and the stage that holds it or the last that ended there. Only that game's runner writes it. |
| Where it is | `<folder>/<game>/<lane>`, a sparse worktree (`yard/`, `docs/yard/`, and the game's own art run in its graphics lane). The stage's branch is `yard/<game>/<stage>`, as before. |
| `lanes.json` | The machine's settings, and `folder`, where lanes are made. It names no worktree. |
| Spares | `<common>/yard/spare/<name>.json`: a worktree no game holds. A game that needs a lane takes one before it makes a new one. |
| When made | At the start of the game's first stage that needs the lane (`run/game-lanes.ts` `ensureLane`). Refused with nothing made when the volume lacks room (`lane.disk`). Installed from its lockfile (`installIfStale`); a failed install is `lane.install`. `yard new` writes the config only. |
| One game, one stage a lane | As before: `readyStages` within the game, and `stage start` refuses a lane its game's other stage holds (`lane.held`). |
| The trunk | One. `trunk.lock` serialises every stage end's fast-forward and every run record's commit. An end fast-forwards only to a head that holds the trunk as it is; one that finds the trunk moved merges it again and loops again. The lock did not hold, and now does (below). |
| `pnpm yard stage lanes` | Lists every game's lanes, then the spares, the folder and the renewal. `--install` covers every lane of every game. |
| Every lane taken with its game | `stage where/start/end/gate/checkpoint/park/drop`, `reap stage`, `back`, `bench` (every game's lanes), advance's scrubber and STATUS lanes line (the game's own), and the brief's lane line ("the gameplay lane of `beast`"). |

The design, the disk and what I rejected are in DESIGN 2.3, "Each game's lanes".

**Disk.** Measured on the live lanes (du counts pnpm's clones whole; they share blocks here, so the real cost is
lower): the tracked checkout is 131 MB; a gameplay lane 0.6 GB, words 0.5 GB, harness 0.3 GB, graphics 0.8 GB bare and
1.7 GB with the second game's art run (473 MB) and screen cache (272 MB). A game uses three lanes, and the harness
lane only for a `harness:` stage: about 2.8 GB a game, 8.4 GB for three, against 3.1 GB for the four shared lanes. The
four stay where they are, as lanes or spares, so the nine lanes the three games reach need five more, about 5.3 GB,
made one at a time as each game's stages need them. The machine had 46 GB free.

**Adopting the live files.** This code reads the trunk's files as they stand: a shared lane a stage holds is that
game's lane, and a free one is a spare. `pnpm yard stage lanes --adopt` writes that once. It changes no worktree, branch
or held record, so it is safe while a lane is held. Run again, it does nothing. Any lane record write (a stage's start
or end) adopts first, so the runs carry on with no step by hand. The live files at 03:55, read with `--adopt --dry`
from this branch (nothing was written):

```
would: the shared gameplay lane is free, last beast T2: it stays where it stands as a spare, ...
would: the shared graphics lane, held by delve T6 on yard/delve/T6, becomes delve's graphics lane where it stands, still held
would: the shared words lane is free, last beast T1: it stays where it stands as a spare, ...
would: the shared harness lane is free: it stays where it stands as a spare, ...
would: lanes.json names no shared lane from now on; a game's lanes are made in <lanes folder>/<game>/ when ...
would: the shared records lanes/gameplay.json, lanes/graphics.json, lanes/words.json are removed: ...
```

(beast T2 ended at 03:55, after the task was written, so the gameplay lane is free.)

### The trunk lock let two ends in (found by this unit's test)

The test of two games' ends reaching the trunk together failed four runs in four, with `trunk.checkout`: "cannot
lock ref 'HEAD': is at X but expected Y". Both ends had fast-forwarded the trunk at once, inside the one lock. The
cause had two parts:
- A waiter read the lock file after its holder created it and before the holder wrote its id. It took the empty file
  for a dead holder's, removed it, and went in.
- A holder's release removed whatever lock was there, another holder's too.

The same code guarded the lanes lock and a job's lock. All three now use one primitive (`run/lanes.ts` `tryLock`,
`createWhole`, `unlock`):
- A lock is written aside and linked into place, so it is never read empty. It holds its holder's id and a token.
- A dead holder's lock is broken only under a breaker lock, and only while it still holds what was read.
- A release removes only its own lock.

Before this, three processes that each took the trunk lock four times were inside together 1 to 8 times a run. Now
they never are. Old lock files, holding an id alone, still read.

### 2. A scratch folder for each seat

- Each seat has its own folder, outside every checkout: `<folder>/<game>/scratch/<stage>/r<round>/p<part>/<seat>`
  (`run/scratch.ts`). It sits beside the game's lanes. Without lanes, it is under the OS temp folder.
- `writeBriefs` makes each named seat's folder with its brief. A fanned seat's name is known only when it runs, so its
  folder is made then.
- Every brief has a "Your scratch folder" section. It names `pnpm yard stage scratch <stage> --game <id> --round r<n>
  --part p<n> --seat <name>`, which prints the folder and makes it, and it says every scratch file goes there. A
  tracked brief names no folder of this machine, as for the lane (DESIGN 2.3), so it names the command, not the path.
- The outside-model draft's duty (`brief/roles.ts` `draft-codex`) puts its brief, event stream, exit code, error
  stream and last message in that folder. It takes the run as finished only by a marker that carries its own process
  id, or by its own thread's turn ending, and it reads only its own thread's lines.

### 3. A seat's check in a lane (T2-lane-verdict)

`yard check` with no `--runs`, run in a lane, writes its verdicts to `<folder>/<game>/scratch/checks/`
(`run/scratch.ts` `verdictsHome`). It still reads job results from the lane's `yard/runs`. Run anywhere else, it
writes to `yard/runs` as before. The gate always names its run folder. Every brief's gate line now says where a lane's
check writes, and where the gate's own verdicts are.

Of the ask's three options, this is the one that keeps a lane's tree to the stage's work alone:
- Telling seats to pass `--runs` works only for a seat that follows the text.
- Leaving `runs/` out of `dirtyFiles` makes the end blind to a run folder a seat really changed.

### 4. The runner's own step back

- `RunState.sentBack` holds the owner's send-back until every stage it moved is done. For each such stage it records
  how the stage goes round, its base, the round the send-back opened, and which send-backs' words it carries.
- Every round of those stages, from the one the send-back opened, carries "## Sent back". That includes a fix round
  and a round the runner's own step back opens. A later round says the stage already went round on his words, and its
  base is the last of those rounds.
- `reopen` and `stepBack` send a following stage round as `following`, so a kept panel draws no drafts.
- A second send-back folds its words into a moved round that has not launched (as HK's check fixed).
- A state written before this field existed reads it from the journal, so the second game's running send-back (LN48)
  keeps its sections.

## Tests (each fails without its fix)

| Test | Holds |
|---|---|
| `test/stage/game-lanes.test.ts` "two games each hold their gameplay lane at once; ..." | Both start, in two worktrees. The second stage of one game is `lane.held`. `stage lanes` lists both games. |
| same, "a game's lane is installed when it is made, and its graphics lane holds the game's art run" | (e), and the per-game art cone. |
| same, "two games' stage ends reaching the trunk together lose no commit ..." | Two `yard stage end` processes run at once, with overlapping loops. Both merge, both stages' commits are on the trunk and the remote, the trunk moved by two fast-forwards, and the later end's head holds the earlier's. |
| same, "the shared four of a machine set up before HM" (three tests) | Today's lanes.json and records, copied, read under this code. `--adopt --dry` writes nothing. `--adopt` adopts in place while held. Run twice, it changes no file. The held stage ends where it was. The other game takes a spare. An end with no adoption run adopts by itself. |
| same, "the trunk lock and the lanes lock let one process in at a time" | Three processes take each lock four times, and no two are inside at once. It fails on the old lock, as does the two-ends test. |
| same, "a seat's scratch folder" | Two games' `draft-codex` in T2 r1 get two folders, outside every worktree. Another round gets another folder. |
| same, "a seat's check in a lane" | The check's default in a lane is outside it, and the stage's end merges. Written where it was before (with run folders tracked), the end refuses `lane.dirty`. |
| `brief/test/briefs.test.ts` "names its seat's own scratch folder ..." | Every brief of every seat of every round a stage can run names its own `stage scratch` line, so a new stage text cannot leave it out. |
| same, "makes each named seat's scratch folder with its brief" | |
| `test/back.test.ts` "the runner's own step back while a send-back follows" | T4, following, steps back to T3 (kept). T3 opens as `following` with no drafts, and T3, T4 and T5 carry the section. A state with no `sentBack` reads it from the journal. With every moved stage done, it clears. Run against the old `back.ts` and `state.ts`, it fails (`[3, 'step-back']`). |

## Results at the head

Run at `535c0e127`, the trunk merged in. Run again at `a32267259`, after the words build reached the trunk (the merge
was clean): typecheck clean, harness 311, briefs 76, dry run 29, `pnpm game` ok for the first game in 272 s and for the
stub in 284 s. `TMPDIR` was this unit's scratch folder, so no test wrote to /tmp.

| Run | Result |
|---|---|
| `pnpm typecheck` | 31 projects clean |
| harness (`harness/test/vitest.config.ts`) | 311 passed (310 at the base, and the scratch-folder test) |
| stage | 62 passed (52 at the base; 10 in `game-lanes.test.ts`) |
| lanes-run | 24 passed |
| briefs | 76 passed |
| dry run | 29 passed |
| machine | 42 passed |
| `pnpm game --game four-dollars --workers 2` | ok, 38 of 38 steps, 240 s |
| `pnpm game --game stub --workers 2` | ok, 34 of 34 steps, 248 s |

The first run of both `pnpm game` loops failed one step, the art check tests. They read the first game's accepted
screens, which were art-store pointers in this sparse worktree. `git lfs pull --include
"art-runs/yard-noir/review/b-quiet/**"` fetched them, and both loops ran again.

Two brief tests failed at the base because of the tests themselves:
- They compared worker.md's line with the raw path, while the brief writes it home-relative. This shows when the temp
  folder is under the home folder. Fixed in `briefs.test.ts` and `runner.test.ts`.
- One asked the first game's briefs for the third game's LN12 rows. The trunk fixed it in `b10507d21`, and the merge
  took the trunk's version.

## On the trunk after the merge

From the trunk checkout's `yard/` folder, once:

```sh
pnpm yard stage lanes --adopt --dry   # read the plan: delve's graphics lane adopted in place, the free ones spares
pnpm yard stage lanes --adopt         # safe while delve T6 holds its lane; run twice, it does nothing
pnpm yard stage lanes                 # each game's lanes, the spares, where new lanes are made
pnpm yard ask --game beast --answer T2-lane-verdict --by "harness unit HM-A" --how "yard check run in a lane with no --runs writes its verdicts outside the lane, under the game's scratch (<lanes folder>/<game>/scratch/checks), and reads the lane's run folder as before; the gate names the run folder; every brief's gate line says so (harness/run/scratch.ts verdictsHome, cmd/check.ts; test harness/test/stage/game-lanes.test.ts)"
```

Skipping `--adopt` loses nothing: the next stage start or end adopts. A lane a stage holds keeps its folder, so its
agents find it with `pnpm yard stage where`. The next stage of a game that lacks a lane takes a spare, or makes one
in `<lanes folder>/<game>/<lane>` and installs it. Expect a pnpm install in the start's lines.

## Not built

- **Pruning the seats' scratch.** Folders stay until removed. `yard reap` does not prune them yet.
- **Two games writing one shared file.** Two games' stages that change one shared package now run at once. The later
  end's merge conflicts, is undone, and fails as `merge.conflict`, which goes to a fix round. Nothing warns earlier.
- **Releasing a finished game's lanes.** No command turns a finished game's lanes into spares. Spares come only from
  adoption.
- **Left to the other builder** (item 5): `harness-HK.md` "What is not built" and `T6-built-skip`'s second half.

## For the checker

- Files outside this unit's list: none. Tests touched outside the stage and brief suites: `test/back.test.ts`,
  `test/new.test.ts`, `test/machine/{bench,reap}.test.ts`, `test/dryrun/{dryrun.test.ts,session.ts}` and
  `test/lanes-run/{repo.ts,back.test.ts,lanes-run.test.ts}`, each for the new lane API or the brief's new words.
- `harness/run/disk.ts` (in `run/`) changed in its comment and its plan item names only.
- A test that runs `yard check` in a lane end to end needs a game manifest and a registry in a scratch lane. The test
  calls `verdictsHome` and `writeVerdictFile`, the two steps `cmd/check.ts` takes.
