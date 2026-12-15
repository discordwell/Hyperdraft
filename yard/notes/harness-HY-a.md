# Harness HY, builder A: the runner and the machines

The owner wants to one-shot these games (BRIEF 5.27), and a stage stopped by a gap in the harness is unblocked in the
harness (5.18, 5.20). Builder A's part: no long measure is made in line inside `pnpm yard advance`; a job's estimate
comes from the last finished run of the same measure; each machine has a measured speed and a bound on jobs at once,
and a job runs where it would finish first; a run's record names no machine; and the runner's asks the plan gave A.
Branch `yard-hy-a`; log `yard/notes/harness-HY-a.notes.md`; plan `yard/notes/harness-HY-plan.md`; the session's
commands `yard/notes/harness-HY-a.commands.sh`.

## What was built, item by item

| Item | What | Commits |
|---|---|---|
| T5-away-runs-live | `harness/test/machine/away-runs.test.ts` names the fixture games `stub` and `stub-map`; `live-games.test.ts` was red on its five lines, green after. | `4b50999f3` |
| HY-1a | A gate's measures job that ends with no result on each of its starts (2; 6 when each ran past its wall budget, or could not start) holds the stage at its gate (`MEASURES_FAILED_HOLD`, at-gate) and halts the run for the machine, naming the job's log (from the repository's root) and its last three lines, with the one command: `pnpm yard advance --game <g> --regate <S> --why "<what mended the measure>"`. No check reads anything and no round is opened. A regate starts the job again with its starts counted afresh. A lane whose `harness/jobs/gate.ts` throws holds the same way, naming what it printed (`a8a3409d4`). Every gate check run by `advance` runs with `YARD_NO_INLINE_MEASURE=1` (`run/verdict.ts NO_INLINE_MEASURE`, `inlineMeasureBarred`); builder B's readers then make nothing and read `verdict.harness-unread` (B's `ce1ea69d6`). No measure stays in line: a short one fails twice the same way, and the flag is one rule. | `54154e8c1`, `a8a3409d4` |
| HY-1b | `harness/jobs/estimate.ts`: each chunk priced in this machine's thread-seconds from B's `lastTiming` (the tool's timing file, else a done progress file's quartiles) for a lab tool's chunk (`JobChunk.lab`), else from its own chunk file in an earlier job of the game (`ChunkFile.machine` now says where it ran), else the spec's flat figure, said so; a time made elsewhere scaled by the two machines' speeds. The wall budget of a start is twice the estimate where the job runs, at least 0.5 h, once any chunk is priced from a run; else the spec's own. | `6fbcadb0b` (B's `6f6b82ad8` cherry-picked as `fbc7bb959`) |
| HY-1c, HX-NH2 | The machines file gains `here: { jobs, speed }`, each machine's `jobs` and `speed: { seconds, measured, by }`, and `measures` may list several. `pnpm yard machines --measure` plays the sim's step bench on the stub game on one worker here and on each machine under its rules and writes the speeds; `pnpm yard machines` lists them with the jobs running at each (`run/jobs-at.ts`: each `yard job` records itself at its place for its life, outside the repository). Each place is priced by its speed a worker and the even share of its workers beside the jobs running there; the job prints `where: here about … h (…); box about … h (…): box would finish first` before its first chunk and runs there, or here when that machine runs its most jobs already, said. The ladder's chunks (A5, F2) and A2's pilot chunks are `measure` now, so they go too; `away.ts` passes `YARD_MACHINE` so a tool's timing names where it ran. | `6fbcadb0b` |
| HY-2 | `run/record-path.ts`: a record's path is from the repository's root, `lane:` (a lane's root), `scratch:` (the lanes' folder), `~`, or `<a session's scratchpad>`; `recordText` writes every path of this machine under a known root (every checkout and lane git lists, the lanes' folder, the home folder, an old checkout's path by the repository's own folders) and nothing else; `readRecordPath` and `treePath` read every form and the old absolute one. Writers: `advance` writes a workflow's result in the form (each seat's `report` from the repository's root); the commit of a run's folder (`run-folder.ts`) writes the form into its changed files, never into a signed result or a job's plan, and refuses an absolute folder, this machine's host name, a machine file's ssh alias or an address by `file:line (kind)`; the brief tells seats to name files from the lane's root or `run/`. Readers: `parseResult`'s shrinks read every form; job plans already read their own. `pnpm yard records --relative [--game] [--runs]` rewrites the committed records. Plant: `harness/plants/records/machine-names.txt` (seven lines and this machine's own name, each refused). The folder of `worker.md` is named as its seat reads it (a second machine's test run keeps it outside the home folder). | `1a37cc8f9`, `042534b0c`, `a2efa09bc` |
| HY-3, A's part | T7.md: write `pnpm art:handoff --game <game>` first and after any round that changes content, the report names it and its changes beside `stage-sample.json`; where a late note gives the pictures to another model, paint none. Held under the page at 499 words with every HG guard and a new one for the line. | `a778dfca8` |
| T5-strength-credit, A's part | `harness/stop/balance.ts walkStep` credits the damage after a module's event to the cards its `about.shares` names, by share, as B's `creditNamedLoss` does. | `8a42fe21f`, `02fdaf056` |
| LN323, LN324, A's part | `GATE_MEASURES` makes the census for `content.players-weigh-an-offer-census` and `balance.taking-everything-loses` (B's lines). | `8a42fe21f` |

## Each ask, in one sentence

- **T5-away-runs-live** (only-skating): answered; the test names fixture games, so `pnpm game` is green at every lane's
  base again (the commands file closes it).
- **HY-1a**: a gate whose job failed holds with its log and the regate line and makes nothing in line; theory before
  the plant: today's code returns "go" after two failed starts and the checks read pass inside advance; right (the
  plant's cells read pass), and after the change no cell is read and the run halts at round 1.
- **HY-1b**: a tool with a known last run is priced from it, said with its source, and the budget follows; on the plant
  the census's 300 chunks at 10 s read 3,000 thread-seconds and the budget 2 × 2,400 s.
- **HY-1c, HX-NH2**: a job prints where it would finish first and runs there, a full machine sends it here, and the
  slower machine's estimate and budget are longer by its speed (1 / 0.75 on the plant); the ladder and the pilot now
  go too. Measured: the step bench reads this machine at 11.7 to 12.6 µs an action under a load of 14 to 26, the box at
  30.3 and 30.6 under its rules: 0.40 of this machine's speed a worker (theory 0.4 to 0.5: right). The census's 0.25
  also carried the box's other load, so an estimate there is about 1.6 times short, inside the wall budget's margin of 2.
- **HY-2**: on scratch copies of delve and beast from the trunk's `03b502a93`: 224 files named the account before, 0
  after; 163 and 61 files changed, the second run none; 739 lines changed and 739 removed, each line kept; 752 word
  pairs, all prefixes (524 to the repository's root, 112 `lane:`, 79 `scratch:`, 31 a session's scratchpad, 6 job
  plans to their own relative form); left, read: one `/tmp/x` in a seat's note. `yard status`, the stop page and
  `advance` on each copy in a scratch repository with lanes of its own read them, and its commits went through.
- **Gap 4** is B's (census) and the game's (the weigher); A's part was none.

## For the checker

- B's `6f6b82ad8` is in this branch as `fbc7bb959` (the estimate reads `lastTiming`); the merge sees it twice.
- B's lines in A's files are done here (`GATE_MEASURES`, `walkStep`).
- C's T7 line is taken with the tool's own folder (the run folder), not `--out <report folder>`: the handoff reads the
  one it replaces from there, so a fix round's change list is against the last round's; the report names it.
- HX-NH1 is built by neither A nor C: it needs a record kind `stage` in `harness/run/records.ts` and `loops/client.ts`
  (A's folders) whose plan runs the stage contract's browser spec at the gate, which C's report designs. T7.md keeps
  "the input loop holds both"; once built, its 3D paragraph says the gate checks the contract (the page is at 499
  words: trade a word).
- HY-3: the lines to write the handoff again in `A1.md`, `A3.*.md` and `A4.md` are B's.
- HY-2, B's part: a check that reads a path out of a run record (`checks/content/lab-result.ts`, a fixer's items)
  reads it with `readRecordPath` or `treePath` (`harness/run/record-path.ts`).
- `parseMachine` now refuses the name `here`; a machine's name must not be its ssh alias (the commit refuses the alias).

## Suites

On the second machine at `169313846` (two workers, the box shared): `pnpm typecheck` 45 projects clean; `pnpm yard
ledger check` ok; `harness/test/machine` 67 of 67; `harness/brief/test` 89 (6 skipped); `harness/test/stage` 87 of 87;
`harness/test/lanes-run` 59 of 59; `harness/test/dryrun` 43 of 43; `harness/intake/test` 141 of 142 and `harness/test`
607 of 614, each red only in a file that reads pictures or runs the research tools' Python picture library
(`stop/test/story.test.ts`, `research.test.ts`), as at HX; alone on this machine they pass, 8 of 8 and 19 of 19.

## The first game

Nothing under `games/four-dollars`, `packages/content-noir` or `packages/client` changed, and A changed nothing in
core, sim or players; the only sim change in this branch is B's timing file (`progress.ts`, which no play reads). Its
trace and text digest cannot move from A's changes.

## Not built

- HX-NH1's record at the gate (above): the stage contract still runs only in the input loop.

- A job's own fence over its chunks (HX-NH3's A part): a chunk past its estimate is not named stuck; the tools'
  fences still name theirs.
- A stage job's plan (`results/<S>/r<n>/p<k>.job.json`) keeps its lane folder as a path from the plan's own folder
  (`../../…/<the lanes' folder>/…/yard`): no account and no host, but not a `lane:` form.

## Each live game at the merge

The session runs `bash yard/notes/harness-HY-a.commands.sh` from the trunk's `yard/` (its step 3 only with no advance
in flight). Then:
- **last-train (T5 gate, then T7)**: its gate job is priced from its last census and holds, never measures in line, if
  it fails twice; T7 writes the art handoff by the tool and reads its change list against the hand-made one.
- **only-skating (T5 gate)**: the same at its gate; its landing's event names its cards by share for the balance page.
- **delve (A3)**: its gate's `sim:cause` job is priced from its last finished run and holds if it fails.
- **beast (T5 r7)**: the same; nothing it plays changes.
- **Every game**: its committed records are rewritten once by step 3, and each later commit of its records refuses a
  machine's path.
