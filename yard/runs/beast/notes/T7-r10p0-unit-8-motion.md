# T7 r10 p0: unit-8-motion, notes

Unit "motion" of the architect's plan (run/results/T7/r10/p0/architect.md). Paths: `yard/games/beast/client/beats.tsx`,
`yard/games/beast/client/test/beats.test.tsx`. Delivers `cues: CueTable<Shape>`.

## Start

- Read worker.md, the brief, the architect's report, shape.tsx, round 1's beats.tsx and its test (d6710594b), the
  cage's rules, port and index, the packet's sections 9 and 10, synthesis 2.4 to 2.8.
- Late notes read at start: 115 rows, LN6 to LN383 (as the launch list). None names the motion unit; LN28, LN165 (1),
  LN367, LN193, LN200 bear on what the beats feed (poses, the 3D stage, no new pictures).
- Probed real steps of beast's pack (seed 7, Regular): a scare's Fright is core `hp` of cause bleeding with the card as
  `by`; panic past the nerve is the cage's `panicked`; the run-in's `ran` follows the card's Loud volley; a press that
  shuts tells `shut` then the `defeated` caged events; a held door tells the player's `hp` then `held` (n the price);
  a burst tells each thing's heal and its Cornered status, then `burst`. Played cards move resolving to discard inside
  the play (playedStaysOut keeps them out of the shuffle).

## Built

- `yard/games/beast/client/beats.tsx`: the cue table on the cage. Round 1's Fright reading is kept (a blow of his per
  own landing, a volley for a Loud number), now read by board order: the Loud's volley is the last run of landings on
  things left to right, its number read from its other landings (Louder!, Make Some Noise!, The Bullhorn change what
  lands), the card's written number only for a volley of one. Echo after a run-in is a volley of its own. Each
  `CageEvent` has its entry in a typed table, so a new event is a type error here.
- `yard/games/beast/client/test/beats.test.tsx`: 19 tests; real steps of a new run for the scare, the Loud, the run-in,
  the held door, the burst and the shut; logs by hand for the rest; a property test over 20 random runs.
- Ran the tests against the template's table (copied into the scratch folder with its imports pointed at the lane):
  all 19 fail. Its defects on beast: no beat for a Fright, none for a held door's price, the count stamped "grit", a
  status lost held the replay.
- Fuzz in scratch (60 runs, 1487 steps): every Fright popped once, every fall one defeat, every held door one hit; a
  play lasts 0.87 s at light (p50), 1.4 s (p95).
- Late notes re-read at this append: 115 rows, the same as at the start.
