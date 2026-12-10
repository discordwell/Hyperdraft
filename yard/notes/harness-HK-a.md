# Harness unit HK-A: the owner's "this is wrong, go back"

## Why

The owner played the second game's slice and said the theme and the look are wrong and the mechanic is right (BRIEF
5.25). His words reached only stages still to run: a done stage reads no new note, and the only way back was the
one a stage asks for itself (`stepBack`, bounded). This unit builds the way back, for every game.

## What changed

- **`pnpm yard back`** (`harness/cmd/back.ts`). The owner's command, run by the session on his words:
  `--game <id> --to <stages> --note <rows> [--keep <stages>] [--stands "<words>"] [--why "<line>"] [--dry]`.
  - Each `--to` stage goes round **again**: a new round, full cast, so a panel draws fresh drafts.
  - Every done or running stage after one goes round **following**.
  - A `--keep` stage only follows, even when named.
  - A stage not yet run is left as it is: its brief carries his rows at launch.
  - It prints the plan stage by stage and the launch order. `--dry` writes nothing.
  - Run twice, the second does nothing. A kill between the journal and `state.json` is applied as recorded on the
    next run.
- **The state** (`harness/run/state.ts`: `backPlan`, `backKey`, `sendBack`, and `goRound`, which `reopen` shares).
  - The stops between are reached again, and a finished run is no longer finished.
  - No step-back bound is read or counted.
  - One journal row (`step-back`, `by: the owner`) and one decision say who sent the run back and why.
  - A following stage waits for the stages before it through the graph's needs (`readyStages`, unchanged).
- **A stage caught running.** `yard back` commits what its round left in its lane on its branch, as that round's
  (`checkpoint … sent back`), and says so. Its workflow's result is not read, and its next round resumes the branch.
  The runner's own step back now says the same of a stage it catches (it said only "its result will not be read").
- **The briefs** (`harness/brief/back.ts`, wired into `generate.ts`). A round a send-back opened carries
  "## Sent back".
  - Again: his words, the last result as what is being replaced, and what he did not fault (`--stands`, the kept
    stages, and whatever his words do not name).
  - Following: what changed before it (his rows, and each earlier stage's old result beside its new one), then "your
    last result stands as your base; change what follows from the change, keep everything else, say what you kept
    and why, and show your gate again". A kept stage is also told that its result stands.
  - A panel that follows (`cast.ts`, `roles.ts`) draws no drafts. A `revise` seat (duty `follow`) revises the
    standing synthesis. The judges' lenses sit after it as critics (duty `critic`, reading the stage's judge text),
    with the referee.
  - His words are quoted unless they name a number. No brief restates one.
- **Intake says so** (`intake/cli.ts`, `cmd/note.ts`). A kept row or a complaint of the owner's placed on a done
  stage prints the done stages, the earliest, and the one `yard back` line.
- **The stop page** gets a section on every page, "If something built is wrong": how a go-back is taken, and each
  send-back since the last stop (`stop/read.ts`, `stop/page.ts`).
- **Docs.** DESIGN 1.1, 1.3, 1.4 ("Back to a done stage") and 2.5. The yard skill gains a table of what the owner
  says during a run, with the go-back row.
- **Stage texts.** `T2.revise.md` and `T6.revise.md` each gain one clause: in a following round, what changed before
  it counts as a fault. `brief/test` passes on every round role, `again` and `following` included.

## Verification

Evidence, verbatim: `yard/notes/harness-HK-a-evidence.md`.

- **The fixture run** (`harness/test/lanes-run/back.test.ts`, 7 tests, about 60 s).
  - Setup: `yard new` in a scratch repository with a bare remote and four lanes, runs folder inside it. The real
    shapes run in the stub runtime with stub agents, against the dry run's scripted registry.
  - Through stop 1: T3 drew 5 drafts.
  - Intake of the owner's words printed `bear on stages already done: T2, T6, T3. The earliest is T2.` and the
    command.
  - `yard back --to T2,T6,T3 --keep T3 --dry` printed the plan and wrote nothing. The real run moved T2 and T6
    again and T3 (kept), T4, T5, T7, T8 following; the second run printed `Already sent back`.
  - Launch order: T2, T6, T3, T4, T5, T7, then T8's page after T7's merge.
  - T2 drew 5 fresh drafts. T3 ran `synthesis:revise, referee:critic-rows, referee:critic-buildable,
    referee:critic-bold, referee:referee` with no draft.
  - Stop 1 was reached a second time, and its page lists the send-back.
  - Each moved stage's brief carries its section.
  - A slice caught running had its lane's file committed (`checkpoint(probe T7): T7 r3 sent back`), and the trunk held
    that file once the slice ended again.
- **Unit tests** (`harness/test/back.test.ts`, 12): the plan, the refusals, the stops, the order, the unbound owner,
  a caught stage, the regression for the runner's step back, words not the owner's, dry, twice, a kill, the
  sections, the panel cast, intake's line with two plants (a loose row on a done stage and a kept row on a stage
  still to run both stay silent), and the stop page.
- **The second game, on scratch copies of `yard/runs/delve/`** (at 45dadb5fb, the run waiting at stop 1; never the
  live folder). `--repo` named no repository, so no lane was touched.
  - `yard back --to T2,T6 --keep T3 --note LN48 --dry` prints T2 again (round 3 replaces 2), T6 again (4 replaces 3),
    T3 following kept (no drafts), T4, T5, T7, T8 following, stop 1 reached again, A1 to F8 left, and the order T2,
    T6, T3, T4, T5, T7, T8.
  - Applied on the copy and run again: "Already sent back".
  - The moved stages' briefs, generated from the copy with the real index and stage texts, restate no number. T3's
    seats are `revise, critic-rows, critic-buildable, critic-bold, referee`.
  - Intake of BRIEF 5.25's words replayed on another copy prints the line for T2, T6 and T3.
- **Suites.**
  - tsc for the harness: clean.
  - unit: 29 files, 275 tests, in `pnpm game`.
  - stage: 49 tests, run alone. A first run's afterAll failed because two other units' worktrees were removed while
    it ran.
  - lanes-run: 5 files, 21 tests, then `back` with 7 more.
  - machine: 42. briefs: 74. intake and stop: 69. dry run: 28, in 400 s.
  - `pnpm full --game stub`: green, 4 runs and 3 plants caught.
- **The first game is unchanged.** No file under `yard/packages`, `yard/games`, `yard/loops` or `yard/tools` changed
  (`git diff --stat origin/yard-trunk...HEAD` on those paths is empty). `pnpm game --game four-dollars` is green, 38
  of 38 steps, its fast tests 4071 passed. Before that run, its three accepted screens had to be fetched from the art
  store (`git lfs pull --include`): this worktree held LFS pointers for them.

## Where a merge meets other units

- `run/state.ts`: my hunks are at `reopen` and below it, none in `afterGate`. HI's hunks, already merged, did not
  meet them.
- `brief/generate.ts`: three small hunks (an import, `READS`, `task()`'s names, one line in `briefText`).
- `brief/roles.ts` and `brief/cast.ts`: two new duties, one new cast branch, and `Seat.text`.
- `stop/test/page.test.ts`: section lists gain `go-back`.
- DESIGN.md: 1.1, 1.3, 1.4 and the 2.5 step-back row, three rows from HI's look-fix row.
- yard-hj and yard-hj-b: no shared file. The T3 and A3 texts they own are read by a following round (`T3.revise.md`,
  `T3.judge.md`), with no edit of mine.

## Open

- The live second game is not sent back here: that is the session's act on the owner's word. The line it would run is
  `pnpm yard back --game delve --to T2,T6 --keep T3 --note LN48`, dry first, then `advance`.
- The runner's own step back still reopens later stages as `rerun`, with full casts and no "Sent back" section.
  Making them follow, as the owner's send-back does, changes the dry run's expectations and was left alone.
- Blender: every headless call, including `Blender -b --factory-startup --version` directly and through
  `/opt/homebrew/bin/blender`, sat at 0% CPU with no output until its timeout (`perl -e 'alarm N; exec @ARGV' …`).
  The app carries `com.apple.quarantine`, so a launch from a shell blocks on the first-launch check. Clearing it is
  system configuration on a shared machine, so it was not done. This unit needs no Blender.
