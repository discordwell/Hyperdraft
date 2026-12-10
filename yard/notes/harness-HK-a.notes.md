# Harness unit HK-A notes (the owner's redirect)

Goal: a way for the owner's words to send a run back to a done stage (intake says so; one command; again/following rounds; order; stop page + skill row), proven on a fixture run and a scratch copy of delve.

## Progress
- 2026-12-09: started. Read worker.md, poteto SKILL.md, BRIEF 5.3/5.23-5.26 (from the session worktree; the yard-hk-a BRIEF stops at 5.22).
- Merged origin/yard-trunk (45dadb5fb): delve is now AT STOP 1 (T8 done r1; A1, G1 held by stop 1). T2 r2, T6 r3, T3 r2, T4 r2, T5 r5, T7 r7 done.
- Other units: hi-a edits state.ts (parseResult/readVerdicts/afterGate hunks), advance.ts gate(), generate.ts resultPart, roles.ts FIX, common.js, shapes, DESIGN 2.3/2.5 look-fix row. Keep my state.ts edits at stepBack/reopen, none in afterGate.

## Design (written before building)
- Command `pnpm yard back --game <id> --to T2,T6 --note LN<n>... [--keep T3] [--stands "<words>"]... [--dry]`.
  - Refuses: no run; a --to stage that never ran; a --note row not in late-notes.md, or none by the owner; --keep not after a --to; a stage in both.
  - Plan, stage by stage in graph order: each --to stage "again" (new round, full cast: fresh drafts); every stage after a --to that has run (done, running, gating, failed, or pending a later round) "following" (a --keep stage is following, kept); stages not run yet untouched (their briefs carry the rows at launch). Prints the plan and the launch order (waves by needs). --dry writes nothing.
  - Running/gating stages holding a lane: the lane's uncommitted work is checkpointed on the stage's branch as that round's; the next round resumes the branch. Said per stage.
  - State: nextRound(role again|following, resetLoop); stops written by a moved stage reset (reached again); finished cleared if stop 3. No step-back bound read or counted.
  - Journal: one `step-back` row `by: the owner` with to/keep/notes/stands/stages(from, round, how); a decision row. Key from to+keep+notes: run twice, the second prints "already" and changes nothing.
- Briefs: a round whose (stage, round) is in an owner's send-back carries "## Sent back" section: again = his words (rows), last result path (what is replaced), what he did not fault (--stands, kept stages, anything his words do not name); following = what changed before it (rows; each earlier stage's old result and new once done), "your last result stands as your base; change what follows from the change, keep everything else, say what you kept and why, show your gate again"; kept = his words keep it.
  - Several-shape following cast: synthesis seat `revise` (duty follow) revises the standing synthesis; critics (judge lenses, role referee so they run after it, duty critic) read the revision; referee. No drafts. Again: full cast.
- Intake: `note apply` and `note --placed` print, for kept or complaint rows placed on done stages: the done stages, the earliest, and the one `yard back` command.
- Stop page: a "go-back" section on every page: how "this is wrong, go back" is taken, and send-backs since the last stop. Skill: a table of what the owner says, with the row.

## Built (2026-12-09, evening)
- run/state.ts: backPlan, backKey, sendBack, goRound (shared with reopen; a running stage's fate is said), hasRun/lastRan.
- cmd/back.ts: the command (plan lines, launch order, checkpoint of held lanes, idempotent by journal key + state rounds), backHint.
- brief/back.ts: ownerBacks, backOfRound, backSection (again/following/kept/panel). generate.ts carries it; Seat.text; cast following several = revise(follow) + critics(role referee, text judge) + referee; roles follow, critic.
- intake/cli.ts + cmd/note.ts print backHint. stop/read.ts backs; stop/page.ts go-back section (page tests' section lists updated).
- test/lanes-run/back.test.ts: yard new on a scratch repo (runs inside it, LFS configured), real shapes in StubClaude, scripted registry; through stop 1; intake hint; back --dry; back; twice; to stop 1 again; briefs. PASSES in ~75 s. Report written with YARD_BACK_REPORT.
- Note: T8 is a page advance writes itself: not in launches; proved by its page row after T7's merge.
- stage suite: 49/49 tests pass; its afterAll 'worktree list unchanged' failed because yard-hi-a and yard-hi-b worktrees were removed by others during the run (not mine). Rerun later.
- Suites after the HI merge: tsc clean; unit 28 files / 263 (before the HI merge) and back 12; intake+stop 69; briefs 74; stage 49 (alone; a first run's afterAll failed when yard-hi-a/-b worktrees were removed by others mid-run); machine 42; lanes-run 5 files / 21 (+ back 7); dry run 28 (400 s). pnpm full --game stub green (4 runs, 3 plants, 104 s).
- pnpm game --game four-dollars: 37 of 38 steps green; the art check's accepted screens were LFS pointers in this worktree; after `git lfs pull --include art-runs/yard-noir/review/b-quiet/img/screen_cleared*.jpg` the art check tests pass (47). Rerun whole at the end.
- Blender: `/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --version` (and through /opt/homebrew/bin/blender, a wrapper that execs the same binary) sits at 0% CPU with no output until its timeout (perl -e 'alarm N; exec @ARGV' ...). The app and its binary carry com.apple.quarantine: a launch from a shell blocks on the first-launch check. Clearing it is system configuration on a shared machine: not done. HK-A needs no Blender.
- Final: pnpm game --game four-dollars green 38/38 at c897df77e (art screens pulled from LFS); report written.
