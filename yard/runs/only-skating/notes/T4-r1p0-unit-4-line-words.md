# T4 r1 p0 unit-4-line-words: notes

- Lane: yard-trunk-lanes/only-skating/gameplay. Scratch: yard-trunk-lanes/only-skating/scratch/T4/r1/p0/unit-4-line-words.
- Paths: games/only-skating/mechanics/line/{words,scales}.ts, test/{words,scales}.test.ts.
- Late notes read at start: LN257 to LN361 (50 rows).
- Read: brief, worker.md, architect's report, synthesis 2, 3, 4.1, 5 to 8, 11, 13; types.ts, cards.ts, plan.ts, keys.ts;
  checks scales-said, card-words, look-alike, text-from-data, player-text-words; last-train's words/scales as pattern.
- Plan: words from each card's `mech.line` data and face ops; kind as its own sentence after the trick's ("A flip.",
  "A spin of two half turns.", "A grab with 1 Hold."); reader clause in the plan's scalesSaid words; core ops worded
  by core's own text; parts' says from tuning; rules from 2.1 to 2.4 and the promises, numbers from tuning.
- 18:35 Built words.ts (cards, parts, rules) and scales.ts (readerAt: one reading of a reader under tuning; SAID; GRABS).
  Tests on line-turn's fixture: words.test.ts (13) and scales.test.ts (8). 20 of 21 pass in the lane.
- The one red: fork quick-line `seven` arm. Words say Roll Away 7 a flip; line-turn's landing.ts trickWorth reads the
  card's `per` only (15, words 17). In a scratch mirror, landing reading `readerAt(...).per` makes all 21 pass. Needs
  the integrator (landing.ts is line-turn's). freeFlip arm has no rule anywhere; words read it as built.
- Late notes re-read 18:35: still LN257 to LN361, none new.
- 18:45 Tests moved onto line-turn's fixture; the real page.look-alike check passes on it and catches the planted
  Heelflip-exhausts pair. Split the quick-line seven case into its own (red) test. 21 of 22 pass.
- Gate in the lane: the pack is mid-build (invalid CaseId "a1-knees" at load); my checks are read in my tests.
- Report written: run/results/T4/r1/p0/unit-4-line-words.md. Late notes re-read: 50 rows, none new.
