# T4 r1 p0 unit-7-debt-hub notes

Lane: yard-trunk-lanes/only-skating/gameplay at e6b091188. Scratch: yard-trunk-lanes/only-skating/scratch/T4/r1/p0/unit-7-debt-hub.
Paths: mechanics/debt/{run,hub,weigh,value}.ts, test/{hub,weigh,debt-value}.test.ts.

- Read worker.md, brief, architect report, late notes (LN257..LN361, 50 rows, none new at start).
- 18:31 Wrote weigh.ts (fightsLeft from the map: each row's fights as their share of reachable stops; healthAhead; chance720; bailiffCost; weighGift as sim7 `weigh`; weighedTakes), hub.ts (offerPlace: a Rest kind, or Act 1 row 0 once its fight is closed; shownAt by key gods/a<act>/<stop> over the five, less held; menu by debt.offer; apply), run.ts (init; close writes debtRunOfFight back and closes the offer; carried "debts: N"), value.ts (weighing's terms; told/queued at full cost; standing at none; Winded next turn at a card; Speed's energy). tsc: my files clean.
- Decision: `unasked` gives its gift through the hub (one act, no Walk on), not run.close: no module hook runs as the run reaches a Rest.
- fightCost rule checked against T3 final-{dev,confirm}.json smart_runs: plain 4.6-4.8 / 7.3-7.5 / 10.7-11.5; A1 boss 26.6-27.8; hard 3.3-14.3. Stated in weigh.ts.
- Next: tests (hub, weigh, debt-value), waiting on line-turn's fixture and the pack.
- 18:40 Tests written: weigh.test.ts (8 pass: map reading, table, sim7 `weigh` reference on 13 planted runs via scratch simweigh.py, 720, Air, Bailiff, second gift), debt-value.test.ts (11 pass, incl. the Ask Them behaviour: T2 without the debt's value plays it, with it does not), hub.test.ts (13 fixture tests pass; 3 pack tests wait on the pack: content/keys.ts `fight("a1-knees")` is not a valid CaseId).
- value.ts: bailiffCost reads fight.ts `bailiffSize` hit; an unread bail (line.bails > bailsSeen) prices the oldest uncollected debt as coming.
- 18:55 Defect found by playing the lookahead on a patched copy of the pack (scratch copy/, fight ids with "-" made "_"): the gifts shown were drawn from run.seed; a public sample redraws the seed, so the sample's menu listed other gifts and step refused the rollout's "take:<gift>" ("lookahead option mech was rejected"). Fix: draw from a hash of the act's map (public, laid by the seed). Regression test in hub.test.ts ("shows a searching player's public samples the gifts the truth shows ..."): fails with run.seed (sample listed take:air for take:speed), passes now.
- weigh.ts: `weighTerms` reads the deck and the map once per call (value at every leaf). value.ts prices the three debt parts on line/value.ts `A_FIGHT`/`FOE_HP` (the line leaves them to the debt: no double count).
- Patched copy: pack-level hub tests pass; T2 whole runs 1-8 s, lookahead (hub kinds) ~4 s; 20-seed sweep 3.4 min, passes.
- 19:10 Sweep on the patched copy (20 dev seeds 1000-1019, 236 s): run policy 12 of 168 gifts taken (refusing 0.93; by act 90/100, 56/58, 10/10 left); lookahead (kinds hub) 2 of 176 (0.99). Probe offers.ts: at all 94 offers the deck could not turn a 720 (decks of 8 to 12 cards), so p = pBlind everywhere; only Nerve at the stash and a few late-act gifts weigh over 0. Open item for T5 (drafted populations), not a code fault.
- mechanic.contract on the patched copy (line's Pay Wagon load fault silenced in the copy only): pass, probe clean. My 35 fast tests pass on the copy; in the lane the 3 pack tests fail at the pack's import (keys.ts fight ids).
- Lane gate: `pnpm yard check --stage T4` stops at the pack's import (invalid CaseId "a1-knees").
- Writing the report.
- 19:15 Report written: results/T4/r1/p0/unit-7-debt-hub.md. Late notes at last read: 50 rows, unchanged.
