# T3 r3 p0 draft-3 notes

- Started. Lane: the gameplay lane of only-skating. Scratch: the seat's scratch folder (pnpm yard stage scratch T3 --game only-skating --round r3 --part p0 --seat draft-3).
- Late notes read at start: 53 rows (LN257..LN373).
- Step-back reason (journal step-back|T5>T3|1): a ride never risks a bail; every foe hit is shown before she ends her turn; the plan must place an unknown at the choice. Settle on the strongest player's bails a run and ride share.
- Writes: docs/yard/only-skating/mechanic/draft-3.md (lane), run/results/T3/r3/p0/draft-3.md, this file. Sim in scratch.
- Read: contract (X4-contract.md), synthesis r2 (the line as decided), story synthesis (parties, run, stops, hand-off to T3), research findings 1-9, copy checks (section 7), engine costs, mechanic-share floors (6.7% strict / 12% wide / 3 relics each; 14.7% / 24% together).
- Core has: toDrawTop, toDiscard, addJunk to drawTop or discard, scry and the window (seen cards on top, rule 85), public-sample redraws hidden piles for search. So a top-of-pile check is module S.
- Design chosen (one, committed): keep the line (tricks into one line, land or ride), change the bail. A riding line is CAUGHT at her next turn by the top of her own draw pile: one card for each turn it has ridden; a trick turned joins the line free, any other card is a slip and the line bails (a Hold keeps it through one). The unknown is her pile's order; the visible answers are the pile's makeup, scouting (the window), Hold. No closing in, no Ridden count, no breath. Debts: a Bailiff after any bail while owing, at a hard fight, at the boss; a 720 lets the oldest go.
- Late notes re-read: 53 rows, unchanged.
- Sim written in the seat's scratch (sim.py; job.sh and lease.ts hold one slot of the worker lock a job; battery.txt lists the jobs). Story's cases from round 2's table; dev seeds 1000+, confirm 50000+; 200 runs an arm.
- Found while sizing, each with its cause (kept for the page):
  - A free trick off the top is most of what a ride pays: a Grip that turned one card FEWER cut wins 16 -> 4 of 60 (fewer rides, no free card). Grip now turns one card MORE and holds its first slip: 16 -> 28 of 60 free.
  - Slate Grip Tape as "1 Hold every new line" made every first catch certain (559 of 697 rides at p = 1.0): it removed the unknown. Now it adds 1 Hold to each grab.
  - The boss collecting debts taken in its own act made every last-Rest gift worthless (refused ~always). Debts now come due at the NEXT act's boss (the last boss takes all), plus after a bail and at a hard fight.
  - Called It (+5 a card caught) cleared the growth line among random cards (2.59x, 8 seeds): it reads riding, which any deck does. Out of the pool; fork called-it.
  - Nerve as 3 Block a turn was the strongest free gift (34 of 60 against 16): now 2 Block (28).
- Battery launched (30 jobs). Late notes re-read: 53 rows, unchanged.
