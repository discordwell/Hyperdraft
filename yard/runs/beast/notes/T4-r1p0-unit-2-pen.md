# T4 r1 p0 unit-2-pen: notes

Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/harness
Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T4/r1/p0/unit-2-pen
Paths (architect unit 2): mechanics/pen/{index,port,data,value}.ts, test/{pen,pen-check,value}.test.ts, test/helpers/pen-fixture.ts

- Read worker.md, brief, architect report, late notes LN6..LN40.
- Wrote data.ts (parse, check), port.ts (penPort over core verbs; viewOf, shownHit, stacksOf), index.ts (every member), value.ts (penValue, runners). tsc clean on my files.
- Decision: endTurn.name has no fight, so it cannot say the head count: name passes 0 heads to doorName; ask T4-door-heads to file.
- Decision: Riled is cleared at turnStart (not turnEnd), so a shown intent never carries last turn's bonus.
- Decision: the Porter's `open` burst is written in index.ts (burstNow): press.ts exports no burst. Integrator: share one.
- Value: catch = full room + own (LN38); held = 0.8 of a catch while something is loose or a wave to come, else its hit.
- Late notes reread: LN6..LN40, no new rows.
- Siblings landed (press, fright, hand, words, scales). Switched to press.ts `burstPen` (Porter's open) and `runners`, `holdsOf` (menu, value). doorName("shut", 0) says "End turn: shut the door".
- pen.test.ts (28) and pen-check.test.ts (11) pass; each break checked in scratch to fail for its own reason.
- Next: value.test.ts (LN38 last door; held moth for a days deck).
- value.test.ts (7) passes: t2 shuts the wave fight's last door with value and holds it without (LN38); holds a moth for a days deck, shuts it for the starter. Held-door reason is something loose only (a wave to come is no reason).
- Found: the sim leaf reads the classic four statuses by key, NaN without them (ask T4-leaf-statuses, already filed by the pack unit). Fixture states grit/exposed/bleeding applied by nothing; penCheck's status rule narrowed to an overTime status a card or thing puts on a thing.
- Filed ask T4-door-heads (endTurn.name has no fight).
- Contract probe on the fixture: cannot walk a run (leads, no boss day): the progress plant's probe catch is the pack's (unit 5's game.test).
- Defect from the pack unit's soak: the opening's swap broke Tier 0's fold. Fixed: the Block card moves up; regression in pen.test (fails with the swap) beside game.test's.
- After You on an empty pen does nothing (no burst 0, bars stand); test added. Riled one-turn test added.
- All 15 beast test files pass (237 + 1 expected fail); tsc clean; the T4 gate's five checks pass in the lane.
- Late notes reread at the end: LN6..LN40, none new. Writing the report.
