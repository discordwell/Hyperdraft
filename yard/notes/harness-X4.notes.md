# X4 notes (the mechanic contract)

Progress log, appended as work goes. Continue from the last entry.

## 2026-12-08 start
- No prior notes. Read: worker.md, BUILD X4 row, DESIGN 6.1, design-generic A.2, ask T3-contract (8 items), T3-plan-path,
  synthesis sections 1-2, 6, 11, 16-19, LN20.
- Baseline full text digest (carries the behaviour lines) at 8e0fca85: scratchpad x4/text-before.txt (101 items, 872 s on 3).
- Decisions: Rules = { ops, goals (the case's beats/steps, shared), mechanics { defining, risk? } }. Noir: `case` defining
  (spend payload "4,9:opt"), `drink` risk. Action endTurn = { t, payload: string } so keys stay "endTurn:4,9:opt".
  spendLimit + spend payload helpers moved into core (chassis). Module state enc.mech / run.mech, absent for noir.
  Dropped A.2's legal/apply/won/progress/features/frameTags and three hooks (no reader). Item 5 = no engine path.
- Contract doc written: docs/yard/harness/X4-contract.md.
- core typechecks with mechanic.ts, step/turn/encounter/damage/forecast/plan/observe/intents wired.
- Merged origin/yard-trunk (X5 shell) at 2b6ef653 before touching sim. Payload change reached the client (mechanical
  compile fixes: action.spend -> parseSpendPayload(action.payload); seven cue tables gained "mech"); the template client
  treats payload "" as the plain END TURN. Whole typecheck green.
- Part 1 committed f1885dc6 (contract, payload, noir behind it; pnpm game green). Part 2: tiers (schema 13, migrateSave,
  client loader reads old saves through it). Full text digest vs baseline running for part 1.
- Part 1's full text digest (behaviour lines in it) is the same as the baseline's (21.7 min on 3).
