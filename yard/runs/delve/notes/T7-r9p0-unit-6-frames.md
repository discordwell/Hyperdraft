# T7 r9 p0: unit-6-frames, notes

- Lane: yard-trunk-lanes/words. My paths: yard/games/delve/client/facts.tsx, yard/games/delve/client/test/facts.test.tsx.
- Late notes read at start: LN1 to LN111.
- Scratch: yard-trunk-lanes/delve/scratch/T7/r9/p0/unit-6-frames.
- Probed on LN109's starter (scratch probes): a new run opens on Wolves at the Door; seed 1000292's first hand is Wall,
  Lampstone, Mattock, 2 Picks, Brace (1000290's has no Mattock). 9.1's example on its own deck at 1000290 keeps "the
  wall at 16 less the bite" (8); at 1000292 the wolf howls. So: RUN_SEED 1000292 for new runs, EXAMPLE_SEED 1000290 for
  entered fights.
- Full row on 1000292: T1 Wall, Lampstone, Pick, Pick(face) -> lit, wolf 3 shies (fell-lit); T2 Brace@1, Mattock@2 digs
  the rest -> told, wall holds (fell-told); fill -> wall breaks; fill -> told wolf arrives and shies (fell-broken).
- run-elite: board act 1 day 3 offers an elite lead beside two plain ones (Regular and Hard).
- moves: Under the Floor (fight 3) turn 2: front Digger read with next, back one unread with no next.
- beside: fight 5 deck lamp/temper/lightroom: all three beside after W1, Light the Room n 1 then 2.
- two-folds: fight 9 deck fold x2, wall x2: both Folds and both walls stand at turn 2.
- Tor spikes: deck temper, fold, 2 picks, mattock, chisel: the Fold lies flat at turn 2, stands at the next Work.
- facts.tsx written: RUN_SEED/EXAMPLE_SEED, intro frames from introScreens(INTRO), FRAME and COMPOSED frames, truth with
  besideN and scale. script() reaches all 58 frames, missed [] under both variants; tsc clean on facts.tsx.
- compose:run is on run-elite (the fullest run page). Next: facts.test.tsx.
- facts.test.tsx rewritten: 21 of 21 pass; tsc shows no error in facts.tsx or facts.test.tsx (the 138 left are art.tsx,
  grid.tsx and look.test.tsx, other units' work in progress).
- For the integrator: rendered.test.tsx:1683 still reads compose:hall-8 (now old-country-8), the fight unit's file.
- Done; report next. Late notes re-read: LN1 to LN111, none new.
