# Wave 3b integration notes (N6, N5, X2, E1)

2026-12-07. Integrator's working notes. Base: trunk ef2f9562.

- No `notes/owner-late-notes.md` at the start.
- Untracked and changed paths at the start, sorted: N6 the tracked edits to `harness/{cmd/advance,cmd/stage,run/stage,
  run/lanes,run/guard,brief/generate,brief/late-notes,head.md}`, `harness/test/lanes-run/**`, docs BUILD.md (its row)
  and DESIGN.md 2.3; N5 `harness/intake/**`, `harness/stop/**`, `harness/cmd/{go,direction,stop,restart}.ts`; X2
  `packages/sim/{src/behaviour-digest,bin/digest}.ts`, `packages/protocol/src/runlog/convert-frames.ts`,
  `loops/picture-diff.ts`; E1 `packages/lock/**`, both `pool.ts`. Each unit's notes file.
- Owned by no unit's list (findings, each a departure its builder named): N6's edits to N1's, N2's and N3's tests
  (`harness/test/dryrun/{session,dryrun.test,walk}.ts`, `harness/test/stage/stage.test.ts`,
  `harness/brief/test/{late-notes,runner}.test.ts`); X2's tests (`packages/sim/test/behaviour-{digest.test,
  digest.soak.test,plants}.ts`, `packages/protocol/test/convert-frames.test.ts`, `loops/picture-diff.test.ts`).
  Each goes in with the unit whose change needs it.
- Builders' full reports read from the workflow journal (the task text cut their lines short).

## Step 1

- `node harness/intake/integrate.ts apply` (after N6's files): 4 files edited, `check` exits 0, `tsc -p harness` clean.
- Loop lines added: `loops/steps.ts` runs a step with `slots` under `withSlots` (E1's spec); `vitest()` holds its
  workers plus `inner`; `loops/game.ts` gets `tsc packages/lock` and N5's step "intake, stop page, restart job";
  `loops/soak.ts` gives the slow tests `inner = trace` and the census 1 slot, and adds N6's "lanes-run tests";
  `vitest.config.ts` adds "lock" to GAMEPLAY and `loops/*.test.ts` to the game project; `package.json` gets
  `typecheck ... && tsc -p packages/lock`, `lock`, `sim:digest`, `gfx:pictures`. `pnpm install --offline`: the lock
  gains `packages/lock: {}`.
- Mine, beside E1: `loops/steps.test.ts` (a step runs on its grant less `inner`, covered, slots back). Planted a
  step that ignores its grant: fails ("--maxWorkers=6", wanted 1); restored.
- X2's core fix (`clone.ts`: `bothDead` copied). X2's 2 regression tests failed before it (decisions 13 and 22 of
  expert 7300001 changed the state) and pass after. Added a class test in core (`step.test.ts`: a copy shares no
  object but the readonly ones, the forced rolls, the cards and the defs); it failed before the fix on
  `turnState.bothDead` alone. Trace re-recorded on 2 workers, 60 s: one line moved, `encounter expert 7300001`, same
  result and 30 actions.
- `export *` lines for behaviour-digest (sim) and convert-frames (protocol runlog): tsc clean.
- rows.json: L63 bound to `harness/cmd/go.ts`, L138 to `harness/cmd/direction.ts` (defaults). Ledger ok, pending 136.
- check-files.txt: `harness/intake/{rules,fixtures}.ts` (N5's ask) and `packages/lock/src/**` (mine: it holds
  `slots.sim-workers`, which targets.ts says the lock holds).
- Docs: BUILD.md 1 lists N6 in wave 3; Y1 needs N1 to N6 and the lanes made. DESIGN 1.4 has the timing rule. DESIGN
  2.3 checked against stage.ts: "resets the lane's branch" was wrong (a branch of its own, parked and resumed, never
  reset); step 1's late-note line now the timing rule; step 4 reaps what the end left, and sim output is not pruned by
  stage end (N4's disk plan). N6's paragraph rewrapped to the document's width.
- README: the lock, the new steps, the dry run's time, the refactor tools with their real arguments.

## Step 2: checks and plants

- Harness soak steps side by side at load 13 to 120 (another run's sims): stage tests 22 pass 51 s, lanes-run 6 pass
  60 s, dry run 27 of 28 in 322 s. The one failure is the integration: N5's advance edit points the stop at
  `stops/<n>/index.html`, and N1's stops test wanted `page.md`. Test updated to expect index.html and to read the page
  at each stop of both scenarios.
- N5's suite after `apply`: 1 of 59 red. "Without the edit the ledger check refuses it" imported the real check.ts,
  which carries the edit once applied. Now it imports `withoutEdits(check.ts)` written beside the mirror's. 59 pass.
- X2 plant: `frameLoads` without its content-hash line. 8 of 8 stayed green. Regression test added (a frame saved on
  other content at this schema does not load); fails on the plant, passes without.
- E1 plant: `readHolders` counts only this process's holders. 6 of 26 fast tests fail (the two-process cap, the
  killed holder, the covered child, the pool waiting on another process). Caught. Restored.
- N6 plant: gate.log and stage-end.log written unscrubbed. 6 of 6 stayed green: the T6 test held the verdicts,
  journal and state free of the lanes root and the home folder, but not the logs, and not the run folder (in a test
  the run folder is in the temp folder, not under home). The logs held `wrote <run folder>/verdicts/T6.json`.
  Regression: the logs join the list, and the run folder joins the forbidden folders. Fails on the plant, passes
  without.
- N5 plant: the page's `esc` the identity. 58 of 59 stayed green (the 59th was the ledger-edit test above). Regression
  test: an agent's question holding `<script>` is escaped. Fails on the plant, passes without.
- X2's digest fast test and picture-diff test: 23 pass, 54 s on 2 workers.
- X2 on real pictures: two software takes of every frame (328 recorded and 38 of the client's) from one build,
  349 s and 360 s, two browsers each: `diff` clean, 365 the same, 1 unsteady (careless hard 1056024 action 148, the
  frame X2 named). Planted: a 160 x 70 box of one picture moved 2 px right in take B: "6481 pixels differ in x
  602..762, y 400..470 ... B is A shifted by (2, 0)", exit 1. Restored: clean again. Takes deleted (724 MB); no
  browser left. (My first try meant to take four frames; zsh passed the ids as one word, so it took all.)
- My plant on my own `runStep` (grant ignored): `loops/steps.test.ts` fails. Restored.

## Steps 3 and 4

- `pnpm game --workers 4`: green, 174.5 s at load 69 to 208 (another run's sims): 3404 fast tests, intake 60, harness
  58, shapes and briefs 57, screen 42, art 14 (10 skipped), play server 5, every tsc, wiki:check, ledger check.
- Harness soak steps on the final tree: dry run 28 pass 346 s, stage tests 22 pass 59 s, lanes-run 6 pass 70 s, at
  load 197 falling to 34. Budget kept (6 min): under it at ordinary load; N4's bench scales for outside load.
- Leftovers: 5 empty `yard-n5-*` temp folders from my `-t`-filtered runs (a filtered run skips afterAll) removed.
  Older leaks from other suites (yard-session 3830, yard-art 4183 and others) predate this wave. No lock holder, no
  worktree, no `yard/` branch, no browser left.
- `yard ledger check`: ok, pending 136 (138 before; L63 and L138 bound). Nothing was pending on N6, X2 or E1.
- Commits, shared files split with a script from base ef2f9562 then restored and compared: X2 175837cc, E1 3ac30ba3,
  N6 32891768, N5 0729ed65. One comment in `packages/lock/vitest.config.ts` updated after the test run.
- No `notes/owner-late-notes.md` at the end.
