# T3 r5 p0 referee: notes

Seat `referee`, stage T3 (mechanic) of `only-skating`, round r5, part p0.

## Log

- Started. Read the brief and the synthesis report and notes. No earlier notes of this seat.
- Read `run/late-notes.md` whole: 211 rows, last LN639. Read the page `docs/yard/only-skating/mechanic/synthesis.md`
  (gameplay lane, 19 sections) whole. The gate's words (`yard/harness/graph.ts`, T3): contract fits; three or more
  growth systems; the risk module writes none of the defining module's state.
- To check: the contract members against `yard/packages/core/src/mechanic.ts`; that the probes' files exist and their
  numbers are the page's; the story's "To T3" list; rows whose numbers are in the ledger; the six questions kept open.
- The probes were run: the synthesis seat's scratch holds `osk5.py`, `patch5.py`, three batches' rows (12,000 rows in
  `main3.jsonl`, no error rows, 150 dev + 150 confirm seeds a cell). I recomputed batch 3's table from the rows: base
  51.0 / 45.7, judge +4.0 ±2.7 / +7.3 ±4.9, all -51.0 / -45.7, even mix 79.0 / 3.7, one kind 43.0 / 64.0, never rides
  -28.0 / -45.7. They are the page's numbers. `secret` is 0 in every cell.
- Core has the members the page names: `afterHit`, `afterDraw`, `keepsBlock`, `cardOp`, `atZero`, `counts`,
  `hub.leave.worth`, `endTurn.forecast` (`yard/packages/core/src/mechanic.ts`).
- Late notes re-read at this append: 211 rows, last LN639, unchanged.
- Read from the synthesis seat's rows (not on the page):
  - Session arm, at its own level (health factor 0.20): the starter alone, no card after, beats Lord Alabaster in
    71.7% of runs, and the starter with one 540 in 100% (`main1.jsonl`, `S.G.starter`, `S.G.540alone`). The page's
    540 table starts at 0.4. So Acts 1 to 3 ask nothing at that level and each session reading is a reading of the
    Receiver. Plain fights last 1.0, 1.4 and 2.2 turns by act.
  - Session arm: runs that land no 720 win 10.6% (104 runs), runs that land one 72.4%. Strict one-kind decks: spin
    100%, grind 37%, Hands 24%, flip 0%. Codex: 31.4% against 61.7%; strict spin 76, Hands 66, grind 32, flip 0.
  - The judge takes a blessing in Act 1 (134), Act 2 (15), Act 3 (3), Act 4 (0) in the session arm; 126, 110, 0, 0 in
    the codex arm. No judged run holds more than three. The judge is a hand rule (`decide_blessings` in `osk5.py`):
    it refuses in Acts 3 and 4 by its own rule, and in the codex arm takes only three of the twelve blessings.
  - Park cells, codex arm: all 600 placed runs end on turn 1 of the park with the judge's line missed. She arrives
    with 22 most health (eight blessings at 6 each) and a missed line costs 20 a debt.
- My probe (`waiter.py` in my scratch, on a copy of `osk5.py`, the decided rules of batch 3, 100 dev seeds a cell, one
  process): a scripted waiter that never lands. Grind waiter, health lost by turn, session Act 2: 0.6, 2.0, 5.0, 9.5,
  21.3, 52.6, 122.6, 253.0. Hands waiter under Dead Hang: 4.3, 5.1, 5.4, 5.9, 5.6, 8.3, 7.1, 8.8, with 473 held by
  turn 8; her line would fell every foe of a plain fight by turn 5 in 99% (session Act 2) and 100% (codex Acts 2
  and 3), and that landing pays none of what is held. So a Hands lead rides at a flat price and the doubling hit
  never lands on it where the line can end the fight. Session Act 3 hard: the line never fells the room in 8 turns.
- Core's coin for a fight is one number a tier (`Economy.gold` in `yard/packages/core/src/content.ts`) and the shop
  draws its cards at a reward's odds (`run/fence.ts`): a coin range (promise 34) and cards sold only at the shop
  (promise 35) need core, and the page's 9.3 lists neither. No ask exists. I file one.
- Promise 36 (a fix is never a number alone) against the page's own pack: ten fixes are a number alone (Scout,
  Mixtape, Wind Up, Carve, Rail Ride, Dig In, Grinder's Due, Hold Tight, Late Grab, Showboat).
- Promise 32 and section 3's row for question 5 disagree under the session arm: `skate` is listed only while Velvet
  stands at 1 and the line holds the 8x4, and the session arm's 8x4 is in the landing that puts her to 1.
- Promise 38 (nothing counts down) against the Teeming ("the spot's bonus is eaten after two turns") and the codex
  arm's line of five hands at most (judge-buildable's item 8, which the page does not answer).
- Filed ask `T3-coin-shop` (to harness) in `run/asks.jsonl`: a coin range a tier and cards sold only at the shop.
- Checked the example fights' arithmetic (7.1 to 7.3) and the promise fixtures: they hold.
- Verdict forming: no part of the gate's own words fails. Tuning and readings are many; the report lists them.
- Wrote the report: `run/results/T3/r5/p0/referee.md`. List 1 (the gate's own words) is empty. List 2 has 19 items for
  T5, T4 and A3. Eleven readings for the owner. One ask filed. No code or harness path touched; nothing committed.
- Late notes re-read at the finish: 211 rows, last LN639, unchanged.
