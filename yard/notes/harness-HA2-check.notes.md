# HA2 check notes (the checker and integrator for HA and HA2)

Running notes, appended as I go. Continue from here if this file exists.

## 2026-12-08 start

- Read worker.md, BUILD.md section 0, HA's and HA2's notes.
- Worktree yard-ha at 88fccc3a (merge of origin/yard-trunk 99032af4 over efde838c = HA). HA2 uncommitted.
- Suites at HA2's head, first pass: art check 31 pass/12 skip (42/1 with YARD_ART_RUNS on yard-noir), brief 61,
  intake+stop 66, harness 104 (44 s, 2 workers).
- Paths sorted: every HA2 path is in its BUILD row but docs/yard/harness/{BUILD,DESIGN}.md (no unit lists docs; HA
  did the same). HA's commit also holds yard/notes/owner-late-notes.md (the maintainer's 11:40 note): no unit's path.
- Found by reading: (a) a lane's gate and job run the lane's own code (gateInLane, launchOf), and nothing merges the
  trunk into a held lane before stage end, so HA2's fixes cannot reach T6's job or gate until the trunk is merged into
  the graphics lane; HA's regate reads the lane's stale checks again ("at the current trunk" in DESIGN 2.6 is false
  for a fix to a check). (b) With the lane's game.json as is (bare delve.json) and the new code, vibrancy reads
  undecided, the band is frozen, and afterGate's endListed ends T6 "listed": the stage that picks the style would
  merge without reading vibrancy against its pick.

## Committed HA2 as built: ee4bdd06 (paths by name)

## Plants (scratchpad plant.py: one edit, the check, the edit removed, the file equal to HEAD after)

All caught: HA2 refs-from-manifest (references.test), pose coverage, partial read in the CLI verdict and at the gate
(check.test), strongest seats (shapes.test), job fixed+seeds (jobs.test), ask rule (asks.test), plant folder
(check.test, with YARD_ART_RUNS); HA stop page order (intake suite: 3 tests), chronology (story suite), places from
the manifest, parity, stage texts (T6.judge.md removed), older-build reader: engine linked to the live tree, and a
lost commit (on-build.test), regate: changed lane accepted, ceiling not given back (regate.test).
(A first run of the gate partial-read plant with `-t registered` filtered out the controls test: rerun whole, caught.)

## Fixes

- HA regate: harness/run/stage.ts trunkIntoLane (end's step 2 moved into it) and mergeTrunkForRegate; advance.ts
  regate merges the trunk into the lane before its gate. Test: regate.test.ts "reads the gate again on the check the
  trunk fixed" (scripted check `needs` a file the trunk commits; dryrun registry.ts/session.ts gain `needs`). Fails
  without the merge ("failed again"), passes with it.
- HA2 gate: harness/checks/art/run.ts: vibrancy undecided (references with no pick) is fault art.no-pick at a gate;
  ArtCtx.refs lets a test hand references. Test: check.test.ts "fails vibrancy at a gate whose references record no
  picked style" (fails without: 'undecided').

## Commits so far

- ee4bdd06 HA2 as built; 1fe6b221 the regate fix (HA); 720a9c12 the no-pick fix (HA2) with T6.revise.md.

## The proof on the real game (scratch: this tree's yard/ + the lane's game.json, docs/yard/delve, art run's final,
## plants, style/packet, synthesis, draft-2/raw; a copy of the trunk's runs/delve)

- `yard check --stage T6 --game delve` as gateInLane runs it:
  A0 (HA2 as built, lane's game.json as is): hue pass vs 15.7% (T1's 43), vibrancy-and-busyness UNDECIDED.
  afterGate on a copy of state.json (scratchpad proof/after-gate.ts): T6 done, outcome listed, merge row: the stage
  would end with the floor never read.
  A (with the fix): v&b FAIL art.no-pick -> round 3, role band, "bands open: art.vibrancy-and-busyness 1 out".
  B (game.json names docs/yard/delve/style/references.json): hue pass 1.2% vs 14.2% (23 pictures of direction B);
  vibrancy pass chroma 28.3 in 11.7 to 33.7, strong colour 72.2% vs floor 66.7%; busyness pass, busiest plate 3.6%
  (bg.salt.ground) vs 6.6%, 0 of 3 over -> T6 done, passed. No ask blocks T6 under the new rule.
- `yard job T6 --game delve --round 2`: done, fixed 31, one chunk (waited on the worker lock: 8 of 8 held by others).
- The gate reads plates (bare grounds), not composed screens: the referee's F2 (Salt 11.9%, Noon Hall 14.7% on the
  composed fights) is read by no check (T6-screens open).
- Later stages on delve in the scratch: T3, T4, T5 no check registered; T7 six screen checks fail examined 0; T8
  players.c0 advisory pass; T5 job refuses without forks.json; stop 1 opens on title, hook, villain.
- pnpm game at 4 workers: green, 187.7 s wall, bench 1.55x (load 13 on 16 cores, all from outside; the fast tests
  waited on the worker lock, 8 of 8 held by other runs; their own step 73 s). To run again when the lock is freer.
- Plant: `yard art check --measure` ignored (art.ts exit): no HA2 test ran the CLI; added jobs.test.ts "its command
  exits 0 on a batch that fails, and the same command without --measure exits 1"; the plant is caught by it.
- Soak steps: stage 25 pass (50 s), lanes-run 8 (48 s), machine 39 (41 s); dry run running. Ledger check ok.
- Report drafted: yard/notes/harness-HA2.md.
- Dry run 28 pass (330 s). Plant: the old ask rule at advance.ts's gate call: caught by the dry run's ask test.
- 34ffb563: the --measure test. pnpm game second run: green, 325.8 s wall (fast tests waited from 0 slots; own 86.8 s),
  bench 1.55 before, 2.25 after (scale capped at 2).
- The report's 13 `yard ask` lines and the `yard note` line run clean on a scratch copy of delve's run: 13 closed,
  T1-parity, T6-outline, T6-screens, T6-finals open; LN18 placed at T6 (a placed row is never red).
- `advance --regate T6` on a scratch copy (fake repo, so no lane is touched): refused, T6 is running at round 2.
