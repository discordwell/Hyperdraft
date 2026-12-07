# Wave 2a integration notes (N1, S2, M1)

2026-12-07. The integrator's working notes, appended as I go. The result is `notes/harness-wave-2a.md`.

## Start

- No `notes/owner-late-notes.md` at the start.
- Base: trunk fecdac57. The builders' work is uncommitted in the worktree: 84 untracked paths, no tracked file changed.

## Step 1: paths sorted (09:55 local)

- Every new path belongs to one unit. N1: `harness/graph.ts`, `harness/run/{state,journal,decisions,bill}.ts`,
  `harness/cmd/advance.ts`, `harness/test/dryrun/**`. S2: `harness/checks/screen/**`, `harness/plants/screen/**`,
  `harness/readers/**`, `loops/resize.ts`. M1: `tools/art/check/**`, `harness/cmd/art.ts`, `harness/checks/art/**`,
  `harness/plants/art/**`. Plus each unit's notes file. No orphan path; no tracked file changed.
- Base state: `tsc -p harness`, `loops`, `tools/art/check`, `tools/art` clean. Screen tests 40 pass (0.9 s). Art tests
  13 pass, 10 skip without the art run (1.7 s). H1's tests 57 pass. Dry run 25 pass (51 s, load about 18 from the
  retune's soak in yard-core2).
- `yard ledger check` before binding: exit 0, 13 checks and 22 plants registered, pending 175 (N1 14, S2 11, M1 4).

## N1

- My plant: readyStages' lane test removed (`busy` always undefined). All 25 dry-run tests stayed green; G2 and G5 ran
  side by side in the graphics lane. Fixed with a regression test: the stub session records, at every step, any lane
  two busy stages hold (`sharedLanes`) and how many steps held a stage for its lane; the test "a lane runs one stage at
  a time" fails on the plant ("graphics: G2, G5") and passes without it. BOUND halts in the theme phase, so the
  non-vacuity half reads the four scenarios that reach Act 1. 26 tests, 58 s.

## S2

- Check rerun: 40 screen and reader tests pass; `yard check --stage G4` on the trunk into a scratch runs folder:
  clipping pass (1830 pages), glyphs pass, words-at-rest pass (advisory), pending-choice fail (FOLLOW), words-at-rest-fight
  fail (31 against 30), resize-sweep fail (reward 5, Study 1), first-look fail (examined 0 of a least of 5). As S2 said.
- My plant: `visibleCause` takes any `described:` line, drawn or not. All 40 tests stayed green. aria-describedby can
  name an element that is not drawn (a tooltip's body), so that is the tooltip fault in another form. Fixed with a
  regression test: END TURN disabled and described by words not on the page fails; described by words drawn on the
  page passes. It fails on the plant and passes without it. 41 tests.

## M1

- Check rerun with the art run named (2 workers): 23 tests pass (27 s). `yard art check` on raw/B PASS (exit 0),
  raw/B-orange FAIL (hue 62.3%, chroma 41.1), raw/C FAIL (chroma 12.2, strong colour 24.2%); with B and C exit 1. The
  game's finals: FAIL on coverage alone (the 6 keys). Red plus orange printed for every style.
- My plant: a batch folder of 30 Git LFS pointer files named as pictures (the art store never pulled, CLAUDE.md's
  first symptom). `yard art check` printed PASS and exited 0: every picture unreadable, every part "not read", and a
  part not read never failed the batch. An empty folder passed too. The registered checks read it "undecided" (a band
  then says "no change may be made" instead of failing).
- Fixed at the cause: `batchVerdict` fails a batch with an unreadable picture, or one asked for parts that decide that
  read none of them (DESIGN 2.6); `formatReport` says which; `runParts` turns each unreadable picture into an
  `art.unreadable` fault and fails. Regression test on pointers and an empty folder (fails before, passes after); the
  verdict unit test now holds a not-read part beside a read pass as a pass and a batch of not-read parts as a fail.
  Real batches unchanged (B pass; B-orange, C fail; finals fail on coverage alone). 24 tests with the art run.
- Also found in S2: `screen.first-look`'s untrusted evidence says to run the reader stage, and `node
  harness/readers/stage.ts` with no `--root` wrote the scripted readers' answers into this tree's `runs/`, after which
  the gate trusts them as a panel (they pass calibration by design). The stage now refuses this tree's runs folder
  while the pool is the scripted readers (exit 2, says to pass `--root` to a scratch folder). Regression test in
  readers.test.ts: fails without the guard (it wrote `runs/four-dollars/readers`, removed after), passes with it. 42
  tests. I did not add the optional `yard:readers` script: with no model reader it can only refuse.

## Lines added (10:20 local)

- package.json: scripts `gfx:resize`, `art:record`; typecheck gains `tsc -p tools/art/check`. Not added: `yard:readers`.
- `pnpm game`: `screen check tests`, `art check tests`, `tsc tools/art/check`. `pnpm game:soak`: `harness dry run`.
  `pnpm gfx:input`: `resize sweep` after the client frames, before the input tests. loops/README.md says so.
- rows.json: 24 rows bound. N1: 8 edges (L1, L11, L13-story, L13-style, L17, L32, L36, L92), 6 defaults (L3 bill.ts,
  L10 and L113 state.ts, L87 graph.ts, L91 and L96 advance.ts). S2: L60, L74, L100, L108, L140, B5.13-resize. M1: L57,
  L58, L59, L110. Left pending on S2 with a reason: L118, L119, L143 (screen.input), B5.13-record
  (screen.recording-replays), B5.14-rarity-shown (screen.affordances): not built.
- check-files.txt: harness/graph.ts, harness/run/state.ts, harness/readers/**, loops/resize.ts,
  tools/art/check/{rules.ts,measure.py,references/**}.
- `pnpm install --offline`: lock unchanged (no new workspace package).
- `yard ledger check`: exit 0, pending 151 (was 175), prose alone 10.

## pnpm game, and two more finds (10:15 local)

- First `pnpm game` at 4 workers: 1 step failed, H1's ledger test on the real rows: it ran the ledger check with an
  empty registry and no graph, which held only while no row was bound to a check or an edge. It now reads the real
  registry and graph.ts, and checks defaults' paths on disk. 57 tests.
- Second `pnpm game` at 4 workers: green in 87 s (load 11 to 12): fast tests 3343, screen 42, art 14 (+10 skipped),
  harness 57, ledger check ok.
- `yard check --stage G3` with the art run (2 workers): consistency pass (178), coverage fail (341, the 6 keys),
  hue-spread pass (205), vibrancy-and-busyness pass (255), likeness and weather pass with lists (96 faces, 50 places).
- Between units: N1's runner listed an advisory on the page only when it failed. S2's advisory fails while it holds
  entries; M1's weather and likeness pass with theirs, so their lists never reached the page. Fixed in
  `readVerdicts`: an advisory with entries is listed with its count whatever its state. Regression test
  `harness/test/runner.test.ts` (fails before, passes after); harness tests 58.
- `pnpm gfx` (YARD_GFX_PORT=4874, YARD_ART_OUT=final/B): green in 357 s. Frames 151 s (366 frames, 717 pictures, 0
  failing); facts 192 s (366 read, 0 cached: the rebuilt client has a new build id; 1830 pages held to the live checks,
  0 mismatches, 6 of 6 plants); drawn 8 s. No server or browser left.
- The dry run failed once after binding: its L13 test copies the real rows into a toy harness with no checks, so the
  rows now bound to screen and art checks read "not registered". The toy now links the real `checks/` and `plants/`.
  26 of 26 pass, 46 s.
- The resize sweep on port 4874: 14 screens, 3 plants caught, 143 s, exit 1 (reward 5 jumps, Study 1), as S2 found.
  `screen.resize-sweep` reads the new record and fails the same. No server or browser left.
- Final `pnpm game` at 4 workers: green in 117 s at load 15 to 18 (harness 58, screen 42, art 14).
- No `notes/owner-late-notes.md` at the end.

## Commits (10:27 local)

- One commit per unit, the shared files (package.json, loops, README, rows.json, check-files.txt) staged at each
  unit's state from blobs built in scratch, so the working tree never changed under a running loop. Then the record.
- Commits: N1 5d8c6b8d, S2 6a049be2, M1 2502426a.
