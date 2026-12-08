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
