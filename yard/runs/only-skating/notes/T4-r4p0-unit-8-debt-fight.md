# T4 r4 p0 unit-8-debt-fight: notes

- Lane: yard-trunk-lanes/only-skating/gameplay at 16dda6b27. Unit debt-fight: mechanics/debt/{fight,bailiff,run}.ts,
  test/{debt,bailiff,cut}.test.ts, delete test/breath.test.ts.
- Started 2026-12-20. Reading the contract (types.ts, state.ts, debt tuning/index, feats.ts) and the synthesis.
- Late notes read at start: 230 rows, LN257 to LN658. Placed at T4: LN344, LN345, LN495, LN547-550, LN634, LN649-653.
  Mine to act on: LN344 (Frenzy's energy in afterDraw), the debt rows LN262/LN264 (owner's line), LN501 (no debt takes
  line progress, L62), LN577 (each Bailiff in his god's coin).
- Wrote mechanics/debt/bailiff.ts (sizes, doubling by origin turn, walk-in, rails, sendOff, markOut), fight.ts (init
  brings Bailiffs before the first intents so they hit in turn 1 as 7.1; turnEnd settles on Bailiffs as she landed;
  chassis blessings; Sign Here = draw 2 + the Catch's Bailiff walks in, the session attempt 5.5), run.ts (cut through
  core lowerMostHealth with receipts; Regrowth raise/heal). tsc clean on my three files.
- Decisions: Bailiffs come in at init, not turnStart (rule 54 would make a turn-1 arrival sit out turn 1; 7.1 has him
  hit in turn 1). Settlement list = s.standing (as she landed), not the board after the landing (featsInput change asked).
  Up the Sleeve needs a cost hook (ask T4-cost-less). Codex Call rule not built (needs tuning numbers + state).
- Late notes re-read: unchanged.
- Tests written and green on the fixture: test/bailiff.test.ts (23), test/debt.test.ts (33 + 1 todo), test/cut.test.ts
  (6 + 1 todo). test/breath.test.ts deleted (Winded is gone). 7.1 at The Stair plays as the page says.
- Fixed: the check held every Bailiff's face under the raw least hit; the pack's Carver face is 6 (4 x 1.5), so the
  least is per god. A god's Bailiff the room places (Act 3's The Bailiffs) hits at his face: only debt Bailiffs,
  walk-ins and the rails' are sized. debtCheck on the pack: no faults.
- Filed ask T4-cost-less (to harness): a module member that lowers a card's cost, for Up the Sleeve.
- Late notes re-read: 230 rows, unchanged.
- Sign Here's words now open on its own clause ("The Catch's Bailiff walks in for this fight. Draw 2 cards. Exhaust.");
  page.look-alike passes. Gate in the lane: all pass but engine.promise-examples (3, 4, 40, 24, 47, 49: line-view and
  debt-hub's). mechanic.contract passes.
- Report written: run/results/T4/r4/p0/unit-8-debt-fight.md. Late notes re-read before finishing: 230 rows, LN658 last.
