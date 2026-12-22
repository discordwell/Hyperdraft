# T4 r4 p0 unit-9-debt-hub notes

Unit debt-hub. Paths: yard/games/only-skating/mechanics/debt/{hub,weigh,value,observe,blessings}.ts,
yard/games/only-skating/test/{hub,weigh,debt-value,blessings}.test.ts.

- Read worker.md, the brief, the architect's report, late notes (230 rows, LN257 to LN658).
- Lane: yard-trunk-lanes/only-skating/gameplay at 16dda6b27. Read the synthesis (2.6 to 2.11, 3, 4, 9, 11, 12),
  the contract (types.ts, state.ts, feats.ts, both tunings, debt/index.ts), core HubActs/HubOffer/CountDef, the sim's
  run policy, lookahead, offers.ts (HubActs.leave), the contract check's hub probe, round 1's hub/weigh/value/observe.
- Core unit wrote `lowerMostHealth(sim, n, floor, by)` and `raiseMostHealth(sim, n)` (core run/most-health.ts).

## Plan
- blessings.ts: both arms' twelve, words at the tuning's numbers (codex numbers from attempts/codex/rules.json as
  defaults). No blessing named Grip, none says Hold, the energy one is Frenzy (LN637).
- hub.ts: offer at Act 1's stash (row 0 of act 1, its fight won), every Rest, the pump room (a Rest of act 4). Two
  shown she does not hold, drawn by the act's map hash (carried: public samples agree). Places: two an act, eight a
  run, counted on blessings held (a place emptied by handing back can be filled again while its act lasts). Menu:
  blessings (weighed order), Walk on, then the session arm's hand-backs at a Rest. Walk on ends every act at the
  place, so the take-all player never hands back. `leave` set (T3-hub-refuse closure); `worth` by a memo of the last
  menu, since `worth(game, payload)` gets no run: ask the harness for the run.
- weigh.ts: session: the debt's life fight by fight (chance a line holds his god's feat while he stands, from the
  deck's symbols by kind); his hits for bailiffTurns turns doubling, the cut while unpaid; worth = blessing's health a
  fight while awake. Codex: price at taking, toll x (1 - p). fightCost's rule stated; numbers left at draft.
- value.ts: debtValue at the leaf from the same terms; card worth for a card that opens a debt; relic worth 0.
- observe.ts: DebtView (eight places), narration, tells (story strings), counts debts and blessings, rules by arm,
  hit words for due-spin and due-grind.

## Progress (07:00)
- Wrote blessings.ts, weigh.ts, hub.ts, value.ts, observe.ts. tsc clean on my files.
- Tests: blessings (6), weigh (13), hub (19 fast + the sweep + a todo) pass on line-bar's new fixture and the pack.
- Found and fixed: the pack's map stands Rests and a Stash between the first fight and the next, so `answerPassed`
  answers every offer place since the last fight, each once; records carry `stop` (contract change asked).
- Late notes re-read at this append: 230 rows, LN257 to LN658, none new.
- Needs of other units: debt-fight's `debtRunClose` should end with `answerPassed(es.game, es.run, next)` (moving on
  refuses, counted); types.ts: `DEBT_EV.refused`, `offers[].stop`, `Weigh` shares if the integrator wants them tunable.

## Progress (07:10)
- Debt counts: Sign Here calls a Bailiff for no debt (debt-fight), so `debts` claims raisedBy [] as 11.5 has it.
- `debtCardWorth`: a `call` card costs his hits for the fight (no debt, no cut).
- The gods' lines read through `said(...)` under one prefix `GODS_PATHS` (T7-story-ids: the bible's paths stay acts').
- Filed ask T4-leave-worth-run (harness).
- Gate in the lane (07:05): all ten checks pass (board-ways, card-words, map-made, promise-examples, contract,
  scales, scales-said, look-alike, entries-list, names-list).
- The real mechanic.contract run on a planted pack (apply writes the line's state) fails with mechanic.risk-wrote, L62.
- Promise 24's sweep: the greedy and t2 run policies take 0 of the blessings shown on 20 seeds: their decks hold almost
  no symbols at any offer (scratch offers.ts: starter-sized decks, mu 0 to 1 a kind), so the weighing refuses as it
  should. Waits on the run policy drafting tricks. Re-running with the lookahead.
- Late notes re-read: 230 rows, none new.

## Finish (07:06)
- Sweep: the run policy took 0 of 290 shown (145 offers); the lookahead took 2 of 44 on three seeds (scratch
  offers-p4). Promise 24's sweep reads both players with soft expectations, so it logs both before failing.
- Report written: run/results/T4/r4/p0/unit-9-debt-hub.md. Late notes at the last read: 230 rows, LN257 to LN658.
