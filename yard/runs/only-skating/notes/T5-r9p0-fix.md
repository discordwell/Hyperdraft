# T5 r9 p0 fix: notes

- Started 2026-12-21. Lane `yard-trunk-lanes/only-skating/gameplay` at 94b2e4502 (clean; the trunk merged in after
  the r8 gate at 32b6b14f2). Late notes read: 241 rows, LN257..LN750 (LN749, LN750 new: the two bands carried to A6).
- The gate (`run/verdicts/T5.json`) blocks on `fights.every-fight-ends` alone: the Pay Wagon, first-time player seed
  1000185, fight 157, read as a soft lock by trapOf's rule 3 (ask `T5-lock-race`, still open). Bands count-twice and
  counts-explained carried to A6 (LN749, LN750). Ask `T5-g1-blind` still open.
- The trunk merged in since the gate (36 commits) touches sim/encounter-search.ts (C3's horizon) and no game file.
  The gate's first-time reading rebuilt in the lane at 94b2e4502 (30 dev seeds, 26 s): the same 1 soft lock (the
  Pay Wagon, seed 1000185), 12 lost, 17 won from turn 2.
- The Pay Wagon at seed 1000185, played by the strongest player from the fight's start and from the first-time
  player's turn 2 (scratch probe/replay-*.txt): a race. The first-timer's turn 1 landed 8 (Nose Grab, Ollie) where the
  strongest lands 20 (Nose Grab, Ollie Flip+, Ollie: two kinds). From turn 2 the strongest rides to keep its line off
  the wagon's 16 Block, paying 9 health (52 to 43), then plays as from the start; the wagon stays 3 to 12 health
  behind and the hero 9 behind every turn. At turn 12 the hero at 9 meets the 27 cannon; from the start, at 18, it
  rode through it and landed the last blow at 6. Nothing blunts her work: the 9 health of turn 2's ride is the margin.
  No game change: the reading is trapOf rule 3 (ask T5-lock-race), the cause of the bare starter the first-timer's
  draft (ask T5-g1-blind). Both open.
- The user's point relayed with this run (a card's worth depends on the deck it joins and how far the run has gone):
  probed the gate's strongest player's card picks (probe/picks.ts, 4 Hard dev runs): 57 of 57 offers taken; in Acts 2
  and 3, 23 of 32 picks off the deck's lead kind (9 with a lead-kind card beside it); decks of 36 and 37 holding every
  kind; 4 of 4 lost. Filed ask `T5-deck-commit` (harness; class of beast's A3-deck-worth).
- Game suite at the base running (scratch vitest-game.log).
- The game's suite at the base: 754 passed, 5 todo of 759 (45 files); exit 0.
- Report written: `run/results/T5/r9/p0/fix.md`. No file of the lane changed. Late notes at the final read: 241 rows,
  LN257..LN750, unchanged.
