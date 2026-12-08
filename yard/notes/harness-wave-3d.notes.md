# Wave 3d integration notes (D2, L1)

2026-12-07. The integrator's working notes, appended as I go. Base: trunk de8dadf0 (wave 3c's record), equal to
origin/yard-trunk. No `notes/owner-late-notes.md` at the start.

## Sorting the tree

- L1: loops/{README.md,game.ts,soak.ts,shared-worker.ts}, vitest.config.ts, packages/content-noir/test/lints.test.ts,
  packages/lock/{src/index.ts,test/lock.test.ts,test/pools.test.ts,test/fixtures/step.ts},
  packages/sim/test/{fork-meter,lead-board}.{test,soak.test,suite}.ts, notes/harness-L1.notes.md.
- D2: packages/lint/**, harness/checks/story/**, harness/plants/story/**, games/four-dollars/bible/story.ts,
  notes/harness-D2.notes.md.
- `yard ledger check` before any change: exit 0, pending 135 (D2 15), 11 rows ready to bind to story checks.

## Lines added (18:30)

- package.json `typecheck`: `tsc -p packages/lint`. loops/game.ts: "story check tests" step, and "lint" in the tsc list.
- check-files.txt: `packages/lint/src/story/**` only; `harness/checks/**` and `harness/plants/**` already cover the
  story checks and plants D2 also listed.
- `pnpm install --offline`: the lock gains `packages/lint: {}`.
- rows.json: the 15 D2 rows bound. 11 to the checks `yard ledger check` listed ready; B5.14-hook to
  `story.hook-object` (planned `story.hook-fits-tone`; DESIGN 9 says "a reader on story defaults 11 and 12");
  L14, L15, B5.14-optional-list as briefs with the observation D2's checks print (a test holds the printed counts).
  `yard ledger check`: exit 0, pending 120.

## D2 rerun (18:28)

- Story tests 35 + 1 skipped in 1.7 s; with YARD_ART_RUNS (the art run of another worktree on this machine) 36 in 20 s.
- `yard check --check story.<id>` one by one on four-dollars: gates pieces, spine-must, dates pass; one-face (9
  faults: Dot on two figures, six names on another's painting, two sandhogs with no painting) and no-text-says-no-effect
  (band.ts:235) fail on the trunk's content, as the owner found. Advisory lists: cast-wants, seams, optional pays,
  refrains.
- My plant: an Act 1 pool case (a1.smoke) where Lottie is introduced by Nell Pacek, whom only Act 2 introduces. Rule 1
  stayed green: it read names and speakers, not who makes an introduction. Fixed in pieces.ts `leansOn` (the
  introducer is leaned on, as a speaker is); the bible still passes; regression test in packages/lint/src/story/
  story.test.ts, which fails with the old line and passes with the fix. On the plant now: fail, 823 of 1000 runs.

## L1 checks (18:34)

- Broken-lint plant: incomingFast skips the fill on turn 1 (an off-by-one in fast fills; the sweep is soak-only now).
  `vitest run lints.test.ts --project 'game*' --tags-filter '!sweep'` (pnpm game's own filter): fails "sees two Yard
  Bulls that come when a step fills". Restored.
- bench at 18:35: load 113, 2.75 times slower: not ordinary load; timing waits.
- L1's own tests: lock (with the keep-alive regression), fork-meter and lead-board samples: 34 pass in 9 s.
- Shared-worker guard, planted: a core test file that sets a variable and changes folder. Fails with the guard's
  message naming both. Removed.
- Not a plant, a class: a shared file that mutates a shared module's object (noir.content) would reach later files
  in that worker; the guard reads only env and cwd. No test assigns into shared content today (grep), and L1's two
  shuffled orders pass. Listed as open.
- BUILD.md: L1's row in wave 3 (and section 1); D2's row says done in wave 3d. lanes.ts' comment: the wiki checks run
  in pnpm game's fast tests now (L1 dropped the wiki:check step). README: the story step and tsc -p packages/lint.
- Story checks on the other games: anchor pieces pass, one-face fails on the same borrowed paintings (its pictures
  are the first game's), words pass (no client strings read for it); probe pieces undecided, so the gate fails (no
  story: right by DESIGN 2.6; a story stage never runs on probe).

## The loops at the merged head (18:36 to 18:52)

- Stage tests (game:soak's step), run directly: 25 pass, 78 s, load 124 falling to 77.
- Dry run (game:soak's step), run directly: 28 pass, 441 s, load 77 to 52.
- `pnpm game --workers 4`: green in 107.7 s, 3397 fast tests in 177 files and every other step, story check tests 36 +
  1 skipped. Bench 1.68 before, 1.90 after (load 60 rising to 214): not ordinary load.
- Planted run, both plants at once: fast fills skip turn 1 (incoming.ts) and the wiki's coverage baseline holds rule 1,
  which has no example (as if it lost its example; wiki:check was the dropped step). `pnpm game` red in 150 s: lints'
  "sees two Yard Bulls", and build.test.ts' "passes every check" ("rule 1 had a worked example and has none now") and
  its report test. Both restored; `git diff` on the two files empty.
- A bench-gated script (scratchpad wait-and-time.sh) polls the bench each minute and times `pnpm game --workers 4` when
  it reads 1.10 or less.

## Commits and timing (18:53 to 19:41)

- L1 1ed0812c, D2 d2e69ebd, split through the index (hash-object, update-index) so the working tree stayed as tested.
  Pushed to origin yard-trunk. No private paths or names in the diff (grep).
- Timed run at ordinary load: 19:09, bench 1.02 before and 1.41 after, `pnpm game --workers 4` green in 81.8 s, CPU
  300 s. The bench polled each minute from 18:50 to 19:40 read 1.30 to 3.55 at every other minute; I stopped there.
- No `notes/owner-late-notes.md` at the finish.
