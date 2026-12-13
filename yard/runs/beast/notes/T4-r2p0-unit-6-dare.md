# T4 r2 p0 unit-6-dare notes

- Started. Lane: yard-trunk-lanes/harness. Paths: mechanics/dare/{index,judge}.ts, test/dare.test.ts, test/helpers/dare-fixture.ts.
- Late notes read: LN6..LN256, 109 rows.
- Read: architect report, types.ts, dare stubs, cards.ts, plan.ts, keys.ts, core mechanic.ts, encounter settle/defeat, waves checkCleared, contract.check probe, v0.5 dare (yard/beast/T7).
- Found: mechanic.contract's clearedFault fells a room by hp=0 + settle; under atZero "stays" nothing is removed, so any `cleared` say on a stays game faults "held open". The dare's `cleared` (architect's contract; the only member that runs before a mid-turn clearing door closes the fight) will trip it. Plan: build to contract, prove on the fixture, file ask to harness.
- Decisions so far: writes [DARE] (13.2); forfeit via dealHit no attacker (v0.5); a dare met/lost mid-turn settles at turn end or clear; forfeit step counts only dares the marks leave open; at a clear, a dare no mark judges is lost (owed).
- Built judge.ts and index.ts; fixture with stub cage (atZero stays, marks, slam, hundred). Smoke: ninth fight judged before encounterEnded.
- Confirmed: check.run(mechanic.contract) on the fixture fails mechanic.cleared with `cleared`, passes without. Filed ask T4-cleared-stays to harness. Kept `cleared` (contract as written); run.close judges leftovers at a win by the same marks so the integrator can drop `cleared` with no behaviour loss.
- Tests written: test/dare.test.ts, 33 pass (judge; promise 19 nine fights + LN249 cases, both with and without `cleared`; promise 20; promise 21; breaks: forgiven forfeit, judged by an earlier door, deaf to mid doors, G3 no-say, v0.5 next-turn rule, not used up, bar taker (watcher + engine L62), no bet; check faults; value; count; view/words/run line). tsc clean on my files. Research word checks clean.
- Late notes re-read: still LN6..LN256 (109).
- Added a test: the real mechanic.contract (probe included) passes on the fixture with `cleared` taken out. 34 tests pass.
- Report written: run/results/T4/r2/p0/unit-6-dare.md. Late notes at finish: 109 rows (LN6..LN256). Done.
