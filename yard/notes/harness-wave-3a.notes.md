# Wave 3a integration notes (N2, N3)

2026-12-07. Integrator's working notes. Base: trunk 47025553.

- No `notes/owner-late-notes.md` at the start.
- Untracked paths at the start: N2's `harness/run/{lanes,stage,guard,push,pin}.ts`, `harness/cmd/stage.ts`,
  `harness/test/stage/**`, `notes/harness-N2.notes.md`; N3's `harness/shapes/*.js`, `harness/brief/**`,
  `harness/head.md`, `harness/cmd/{brief,note}.ts`, `notes/harness-N3.notes.md`. No tracked file changed.
- Owned by no unit: `harness/test/stage/**` (N2's tests; N2 lists it as a departure).

## Step 1 (done)

- `node harness/brief/integrate.ts apply`: 13 edits to `harness/cmd/advance.ts`; `check` says they are in.
- `loops/game.ts`: "harness shapes and briefs" (N3). `loops/soak.ts`: "stage tests" (N2). `loops/README.md` says so.
- `check-files.txt`: N2's five run files, N3's shapes.ts, prefix.js, generate.ts, late-notes.ts.
- rows.json: 13 rows bound (N2 seven, N3 six), all defaults but P7 (a brief line with an observation). Ledger check
  ok, pending 138 (was 151).
- `pnpm install --offline`: lock unchanged.
- At the merged tree: `tsc -p harness` clean; N3 suite 56 pass (2 s); H1 58 pass; N2 21 pass (56 s); N1 dry run
  26 pass (75 s, load 13, run beside N2's suite).
- Found: `advance` never calls N2's `stage start`, `gateInLane` or `endStage`; its merge is still N1's stub
  (records this tree's HEAD). No unit's paths include advance.ts for it. Open, large.

## Step 2: checks and plants

- N3: `node harness/brief/shapes.ts check`: 9 shapes pass; prefix.js equals the skill's block (diffed by hand too).
  The suite holds the other four lines (runner.test.ts with the skill's own wf_revive.py).
- Fidelity of N3's stub runtime, checked against real records on this machine: the journal rows (launched,
  started, result, failed) and the record's fields advance reads (result, status, durationMs) and wf_revive reads
  (scriptPath, script, args) match. Real journal rows also carry `key`, which neither reader uses.
- My N2 plant: the guard read only a rename's new path. 21 of 21 stayed green. A check file moved aside (git mv
  words.ts words-old.ts) merged. Regression test added (stage.test.ts): fails on the plant ("merged"), passes
  without it. The code was right; the test was missing.
- My N3 plant: the brief wrote worker.md's folder as passed, not under `~`. 56 of 56 stayed green: every test's
  worker.md lives in the temp folder, so `homeRelative` never ran on a home path. On a real machine the brief, which
  git tracks, would carry the account name. Regression test added (briefs.test.ts): fails on the plant (the
  absolute path), passes without it. Code right, test missing.

## Steps 3 and 4

- cast.ts's copy of workFor replaced by state.ts's export (N3's open item). tsc clean, N3 57 pass.
- Final tree: N2 22 pass (55 s), dry run 26 pass (65 s), `pnpm game --workers 4` green in 109 s at load 15 to 19.
- Shared files (README, check-files, rows.json) split by unit for the commits, then restored; the head equals the
  tested tree byte for byte (cmp).
- Commits: N2 493074d8, N3 e6529f25. Record: notes/harness-wave-3a.md.
- Also found: no lane holds docs/yard/<game>/ (T1's research), yard/loops/, package.json or the lock.
- No `notes/owner-late-notes.md` at the end.
