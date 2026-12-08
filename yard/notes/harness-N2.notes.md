# N2 notes: lanes and `stage end`

2026-12-07. Unit N2 of `docs/yard/harness/BUILD.md` (wave 3). Nothing here is committed.

## Start

- No `notes/owner-late-notes.md` at the start.
- Read: BUILD.md 0 and N2's row; DESIGN.md 2.1 to 2.4, 3.7, 1.4 (the late-notes file), 8.1; `notes/harness-N1.notes.md`,
  `notes/harness-wave-2a.md`; `harness/{graph.ts,run/state.ts,cmd/advance.ts,cmd/check.ts,run/verdict.ts}`;
  `scripts/safety/git-reset-guarded.sh` (read from git: the trunk worktree is sparse and has no `scripts/`).
- My paths: `harness/run/{lanes,stage,guard,push,pin}.ts`, `harness/cmd/stage.ts`, this file.
- Seven ledger rows wait on N2: L83, L86, L93, L97, L98, P11, P12.

## Readings (decided, recorded here)

- Tests are not on my path list. They go in `harness/test/stage/` (no unit claims it), with their own vitest config,
  like N1's dry run. Listed as a departure.
- The machine's lane config and the lane records live in the git common dir (`<common>/yard/`), never in the tree:
  they hold absolute paths, which name the account. All worktrees of the repository share that folder.
- A branch lives for one stage: `stage start` makes `yard/<game>/<stage>` from the trunk with `git switch -c` in a clean
  lane, and `stage end` deletes it with `git branch -d` once the trunk holds it. Between stages a lane sits detached at
  the trunk. No reset is needed, so none is run.
- A stage that holds several lanes (J1, F1, F6) works in its first lane's worktree; the others are held, must stay
  clean, and follow the trunk at its end.
- Every git call goes through one wrapper that refuses stash, reset --hard, clean, rebase, a forced push and a forced
  branch delete (the owner's standing rules as code).

## Progress (2026-12-07)

- Written: `run/lanes.ts` (the lane table, the loops, the machine's config and records in the git common dir, the one
  git wrapper and its never-list), `run/guard.ts` (path, check file, pin, shrink, secrets, late notes), `run/pin.ts`,
  `run/push.ts` (a time-limited push and fetch in a process group of their own, pictures, the token renewal),
  `run/stage.ts` (start, checkpoint, the gate in the lane, end, the trunk's lock, the process scan, `withStageEnd`),
  `cmd/stage.ts`. Tests: `test/stage/{scratch.ts,stage.test.ts,vitest.config.ts}`.
- `tsc -p harness`: clean for these files (N3's `brief/test/runtime.ts` has its own error, not mine).
- 20 tests pass in about 50 s at load about 11 (the process scan's `lsof` is about 0.7 s a stage end).
- Plants, each in the source, each caught, each restored: no check-file fault; no process scan; a start that ignores a
  dirty lane; a rerun of an ended stage that rewrites its record; no retry of a rejected push; a hung push whose
  process group is not killed (the receive hook ran on and the remote moved 60 s later: the test caught the moved
  remote); a checkpoint that commits everything staged. Two first plants were too weak (a second group kill in
  `finish`, and `--only` on the commit, each still held) and were made stronger.
- Aligned with N3 (read only, its files are its own): a result lists late notes as `late_notes: [{ id, status }]`;
  `late-notes.md` rows are `## <id>` blocks with `- at: <iso>`. A row added after the stage's newest result was
  written is not required of it (N3's `unlistedIn` reads it the same way).
- Not written, outside my paths: registered checks for L83, L86, P11 (`harness/checks/run/**`). `stage end` holds
  them as code, and a refused end reaches the runner as the gate `run.stage-end` (`withStageEnd`). The integrator
  binds the seven rows as defaults on these files.
- Found while testing, fixed: (1) a test read the whole process table for the hung push's marker, and my own shell
  command (which grepped for the marker) matched it; the marker is now a fresh id a run. (2) `runTimed` resolved
  right after it sent SIGKILL to the group, so a caller reading the process table at once could still see a dying
  hook under load; it now resolves once the group is gone (at most 5 s). (3) A lane path matched as a substring of a
  command (`/lanes/graphics` in `/lanes/graphics-old`); it now matches as a whole path.
- Added beyond the row: `stage drop` (F4's dropped variant frees its lanes; its branch is kept under
  `yard/<game>/dropped/`), `stagePaths` (a whole-lane checkpoint for a result with no units), `withStageEnd` (a refused
  end as the blocking gate `run.stage-end`, read by N1's `readVerdicts`).

## Finished (2026-12-07)

21 tests pass in about 48 s at load 11 to 18 (`node_modules/.bin/vitest run --config harness/test/stage/vitest.config.ts`).
`tsc -p harness` is clean for N2's files. H1's harness tests: 58 pass. `yard ledger check`: ok. No temp folder or
process of the tests is left. The repository the tests ran from: worktrees, `yard/` branches and remotes unchanged
(asserted in the suite's afterAll). No `notes/owner-late-notes.md` existed at the start or the end.
