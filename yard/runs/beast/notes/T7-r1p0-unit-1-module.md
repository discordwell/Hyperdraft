# T7 r1 p0: unit-1-module notes

Lane: yard-trunk-lanes/graphics (branch yard/beast/T7). Paths: games/beast/mechanics/**, content/statuses.ts,
content/relics.ts, games/beast/test/**, docs/yard/beast/mechanic/synthesis.md.
Scratch: yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-1-module.

## Log

- Start. Read worker.md, brief, architect report, late notes (LN6 to LN44), T5 r4 looker-screen (S21-S29) and
  looker-first-timer (M1-M12).
- Baseline: beast fast tests 335 passed + 2 expected fails (21 files) at the lane's base, under one lock slot.
- S21 reproduced at the lane's base: seed 1001515 Hard, t2 walk, step [123] is "play Put Up Bars #5" in Cell Nine
  (rats 20/19, hands 10/10, bars 18, push 19). Board saved as scratch s21-board.json. t2 from it, base rules: 30 turns,
  30 bursts, 0 health lost, unended (91 s).

## S21 theory (written before any change)

A fight closes only on a cage or on his fall. Under `stays` a burst keeps Fright, and Fright never falls, so the push
of what bursts never falls; on the S21 board it is past every bar one hand can raise (20 bars against 19 + 2 for each
loud bars card), so no cage can come. His fall needs the room's hits past his Block, and the burst's hits are the same
every turn (half again, once), which this deck's Block covers. So the loop has no exit.
- Arm "hits harder": the k-th burst of a fight lets each thing out riled by k halves of its shown hit. The hits grow
  every burst without limit, so any Block is overrun after a few bursts and he falls: the fight ends, lost, as LN43
  wants ("a deck that cannot cage loses"). The first burst is as now, so a fight with one burst is unchanged.
- Arm "holds harder": the k-th burst adds k to each let-out thing's push (it is harder to hold: synthesis 2.1, "class is
  how hard a thing is to hold"). The push was already past every hand, so it changes nothing on the S21 board; the hits
  stay covered and the loop goes on. Predicted: unended.
- S21 readings (scratch sim.ts; s21-arms.txt, fights-*.txt), each arm a temporary switch:
  - S21 board, t2, 30 turns: hits = lost in 5 turns (6 bursts, 60 health); holds = unended, 30 bursts; none = unended.
  - Ordinary fights, Act 1, Hard, the 8 fight keys x dev seeds: t2 (starter, days; 3 seeds) and greedy (starter, days,
    pot; 5 seeds) burst 0 times, so no arm touches them (48 and 120 fights, identical).
  - Plays-everything (starter, days; 4 seeds; 64 fights): none 5 won, 57 lost, 2 unended at 60 turns, 740 turns;
    hits 5 won, 59 lost, 0 unended, 254 turns; holds = none exactly.
  - Picked: hits. Holds is the theory's prediction: the push was already past every hand.
- S21 built (hits): PenState.bursts, PressPort.rile(uid, halves), PenView.burstsSoFar, value.ts prices each burst's riled
  hit by the bursts so far; rule `burst` and Riled's note say it. Experiment switch removed.
- Built the words and menu: S22 (penView counts the things' shown cuts before the rattle: walksOut, scareNext 0 when it
  walks out, new walk words), S23 (menu shut alone at a lock), S24/M11 (Riled note), S25 (PressPort.emit's `by` names the
  Biscuit Tin, Bullhorn, Padlock, Tally Stick in their lines; Double or Nothing in the dare's line), S26 ("Dare won."),
  S28 (count-up chalk under ten days), S29 (payload END for "end turn"), M1 (row says push at nerve and 1 a Fright past;
  pen-rules note from the first screen), M2 (burst note), M3 (shut note, padlock), M4 (pot/Hype lines), M5 ("Then, held"
  line: cutNext, rattleNext, barsNext, pushNext), M6 (forced shut line with nothing in the pen; "as your next turn ends";
  intent text), M10 (dare card stakes).
- Six old tests asserted the old words; moved to the new lines (words, dare, probes-r2, probes-r3). Beast suite green.
- Late notes re-read: LN6 to LN44, no new row.
- Regression tests: test/probes-t7.test.ts (29, fast), test/fight-ends.soak.test.ts (S21 played by t2, 10 s), board
  builder test/helpers/t7-boards.ts, fake room records riledHalves. Each LN43 item's test fails on a base copy of the
  lane (git archive HEAD into scratch base/) and passes in the lane; the soak test fails at base (unended, 26 s).
- Added: leaf-price test (value after two bursts lower), Mixed Bag named before the gold (new PenEvent "paid", words
  only; gold told once), M5 line reworded to a plain sentence ("If you hold the door, ...").
- synthesis.md 2.4: as-built note for S21 with the readings; step 3 says the burst grows.
- Fast suite 364 passed + 2 expected fail; tsc beast, client and client tests clean. Soak rerun on the final code.
- Late notes re-read: LN6 to LN44, no new row.
