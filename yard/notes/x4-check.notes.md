# X4 independent check: notes

Progress log, appended as work goes. Continue from the last entry.

- 2026-12-08 start. Branch yard-x4 at d686497a. Builder's notes file has 7 uncommitted lines (their final chain); left alone.
- Builder's final chain (x4/final.sh) never ran past "start": text-final.log empty, no process. So the final text digest, trace gate and proof are unrun; I run them.
- Builder's baseline text-before.txt says "8e0fca85-dirty". I record my own at a clean detached worktree of 8e0fca85: scratchpad x4c/base, output x4c/text-base.txt (background).
- Temp copy for the delve first cut: scratchpad x4c/cut (detached at d686497a).
- Delve first cut written in x4c/cut/yard/games/delve (mechanics/course.ts, noise.ts, cards.ts, content/index.ts, bible/plan.ts, test/x4-cut.test.ts). Engine unchanged. 11 tests pass: 10 text-game fights, 10 t2 + 10 greedy fights, draw/opening, order of fire, walls before Guard + Incoming, Fell's dark + lamp, dig -> tell -> arrival 2 turns on, ore + act count in run state, L62 JSON.
- Seen in the cut: the searching players never dig (0 digs in 20 fights) and are identical (no module state reaches the leaf); text game prints Energy 0/0, Drunk, Spend limit, "Clear the room 0 of 99 boot", and every hand card "cannot play: costs 1 energy"; cards have no text (module prints its own hand list); events print "Course: built."; REACH: shy = direct intent.hesitate write, arrival scale = cast readonly maxHp, card/enemy/case data keyed by id (no .mech on defs), tier 0 = slate (no starting tier).
- Engine plants (x4c/plants.py, 16 plants over the 8 points, Study, migration, L62 guard): all 16 caught by the builder's tests (contract.test.ts, save-migrate.test.ts).
- Fixed and committed ce2bccf6 (each regression test fails without its fix, x4c/revert.py, 8 of 8): risk init/observe unguarded (L62 holes); risk turnEnd skipped on the winning Work (delve's act count loses the last Work's digs); EndTurnPlan.mech (price before Work); gate: distinct growth, first game's modules lent by the scaffold refused, probe plays random listed/grown payloads + plain-JSON state. yard/DESIGN.md stale slot names fixed.
- Gate on the delve cut: pass. The doc's deliberate break 1 (noise freezes a block when it bills) planted in the cut: builder's probe PASSES it, the new probe fails it with L62.
- 54e35f2e: `progress` (A.2) added; the probe holds it to never fall inside a fight (delve promise 16, break 2). Test fails without the check.
- Real schema-12 saves made at the base (x4c/tools/saves.ts make: reward, fence, upgraded board, mid-fight) load at head via migrateSave and play 55-71 greedy steps identical to the base build.
- Synthesis re-read at 17:15 (round 2 written; results/T3/r2/p0/revise.md). Section 6 unchanged from what I used; 19.1 says "the contract is not built ... does not fit yet".
- Base text digest at clean 8e0fca85 (x4c/text-base.txt, 1411 s on 3): identical to the builder's text-before.txt. Head digest against it running (x4c/text-head.*), started at 47c9f53b.
- Tier 0 deep (tier0Step, events fold, JSON round trip, forecast held) over the delve cut: 15 fights x random and greedy, 2 greedy runs: no invariant broken.
- ffc9bdd9: the scaffold's tsconfig includes bible/ and mechanics/ (plan.ts was never typechecked: only the harness imports it); a179aeba: Plan may name archetypes, hub, promises (DESIGN 6.1). Recipe step 1 says to add the includes to delve's tsconfig.
- Reverted (kept as a nit): refusing "endTurn:7,6" for the first game; the builder's test asserts problem("2,1") is null on purpose.
- Plants 17-19 (migration of reward offers, Fence, a step that leaves schema 12): first two caught by save-migrate; the third HANGS migrateSave (endless loop) - nit in report.
- yard ledger check: ok. L18 and L62 still `pending` on X4 (then: default ...): flip when X4 lands (report).
- Report draft written: yard/notes/harness-X4-check.md (RESULT-* placeholders for digest, trace, loops).
- Trace: x4c/tools/trace-both.ts plays the gate's items once and hashes both the old shapes (proof vs record) and the plain shapes (the new record). Run after the digest, 3 shards.
- Head text digest (47c9f53b code) against my clean base: "the same text" (101 items, 18 min on 3). The first game's text and behaviour lines are unchanged.
- adbd325f: L18, L62 flipped from pending X4 to default holders; ledger check ok, ledger/marks tests pass.
- Trace: x4c/tools/trace-both.ts running in 3 shards (x4c/trace-*.txt).
- Trace: all 101 items in old shapes == record; new shapes recorded (b190a953), 7 items checked against sim's traceLine. extra-loose record not redone yet.
- pnpm game run 1 (4 workers, bench 1.31): RED, 99 tests of packages/core/test/run threw (world.ts stand-in game has rules {}; initRunMech). Also red at the builder's head d686497a (checked in the cut). Fixed f07ad941. Run 2 waiting on the machine's worker lock (8/8 held by other runs: yard-w5 coverage, an orphan trace --write, frames, one-tuning sim-runs).
- Harness soak steps (stage, dryrun, lanes-run, machine) running: x4c/soak-harness.log.
- Trunk moved twice. Merge 1 (e6825abb, b1301c7d story rewrite): both trace files re-proved (old shapes == trunk's records, 101 + 101) and recorded in new shapes (cc59784b, 324dff41); her-mark.test.ts reads spend via parseSpendPayload. Merge 2 (bd9f7c09, 66d98eb3 HB/X5b/art): planPath replaces planFile; live-game lint made the gate's tests use the scaffold pack, not delve; T4.md one plan paragraph. A pnpm game started before merge 2 was stopped (it would have read a tree mid-merge).
- pre-merge pnpm game run 2: ok (fast tests 113.5 s, harness tests 80.6 s; 1411 s whole, mostly waiting on the worker lock). Harness soak steps: stage (28, suite error under load, green alone), dryrun 28, lanes-run 8, machine 39.
- Delve cut at bd9f7c09: 15 tests pass, T4 gate pass. Final pnpm game running (x4c/game-4.log).
- Final pnpm game at bd9f7c09: ok (bench 1.27; fast 3587 passed 138.4 s; harness 126 in 62.1 s; 1222.6 s total, lock waits). Report complete.
