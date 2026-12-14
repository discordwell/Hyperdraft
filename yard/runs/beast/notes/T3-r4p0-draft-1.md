# T3 r4 p0 draft-1 notes

- 2026-12-12: started. Lane: yard-trunk-lanes/harness (branch yard/beast/T3). Scratch: yard-trunk-lanes/beast/scratch/T3/r4/p0/draft-1. Late notes read: LN6..LN200 (last row LN200).
- Read: brief, worker.md, late notes LN6..LN200, T3 gate words (graph.ts), X4-contract (A module, HJ, HR-A, order of play, gate check), research.md 1-2, 5, 10 (round 3 depth/threshold/waiting/counts/growth), reference-mechanic-share 6, 8, 9.1, story synthesis 1, 6, 7, 12 (To T3), r3 synthesis (sections 1-10.6), r3 referee head, v0.5 things.ts, MapRules (content.ts).
- Design chosen (one, committed): "One Door". Every card free and Loud (kept). A thing at its nerve runs to the door; at the press the door shuts on ONE (player picks); every other thing at its nerve is Cornered and hits double. No bars, no held door, no pot, no days in the fight, no panic, no burst. Counts: Fright/nerve on things, Hype on the Beast; cages on the stage scare the rest 1 a turn. Cage cards (Shut It!, Everybody Back In!, Squeeze In) are the extra cash-ins. Draw 5, no energy. Dares carried as risk module.
- Next: write sim in scratch (sim.py), players random/all/greedy/search/turtle; then draft doc.
- Sim iterations (scratch sim.py; earlier rule variants kept as sim-onedoor.py, sim-doorpercage.py):
  1. One door a turn (fixed): the door caps caging at one a turn, so offense past that is waste and Block decks win every reading (plain-block/plain-draw top at Act 2 and 3; routes under them). Theory: the cap makes the room's hits fixed by its size, Block the only lever. Rejected.
  2. A door per cage filled: better, still Block-led; cells route late (its count grows only with catches).
  3. Kept: empty cages as a built count. One stands at the start, one more each turn (kept if unused), cards put up more; the press fills one per Cornered thing. Cornered with no cage bites double.
  - Free draw-2 dominated every plain deck (free cards + 5-card hand: +1 card is +1 free play). Plain draw is now a cantrip (Block 3, draw 1); draw-2 lives only on route riders. Plain finds trimmed (Found You! 9, Take Cover 8).
  - Crowd scaler reads noise made this turn (Make Some Noise!): the Loud price turned into the payoff (Exhaust's lesson).
  - Later acts grow by nerve more than hits (Act 2 nerve x1.6 hits x0.8; Act 3 x2.2, x0.9, +1 moth a room).
- Battery started (battery.sh): starter all players, route reads Act 2/3, acts, slow line, single finds, manipulation; dev then confirm.
- Battery done (final rules). Tables in scratch tables.md (analyze.py). Act 3 retuned to nerve x2.6, hits x0.6, +1 moth (theory tested: longer softer fights favour scaling routes; host went 7 -> 12 acts of 40 while plain-draw fell 20 -> 7).
- Findings to report as data: Everybody's Watching and Mixed Company read under the junk card in the starter (Watching corners things with no cage at the press: 0.196 Cornered thing-turns a fight against 0); greedy pilot weaker than the every-card player on bosses (myopic stop); Look Over There! strongest single find (8.6 against 10.4 next).
- Names checked: belongs.py, entries.py, titles.py. Renamed: The Revolving Door -> The Flat-Pack Cages (SCP-1691 title), Behind You! dropped (SCP-2373), junk Dead Air -> Awkward Silence (SCP-3370).
- Next: write docs/yard/beast/mechanic/draft-1.md in the lane, then the report.
- Draft written: docs/yard/beast/mechanic/draft-1.md (lane). Report: run/results/T3/r4/p0/draft-1.md. Final late-notes read: LN6..LN200, 86 rows, none new since start.
- Open: Crowd and Cellmates under the best plain deck at Act 3 acts; Everybody's Watching and Mixed Company under junk in the starter; greedy pilot weaker than every-card on bosses; Look Over There! strongest single find; three cards/bets unsimulated.
