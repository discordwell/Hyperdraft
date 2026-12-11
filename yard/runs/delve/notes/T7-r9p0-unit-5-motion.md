# T7 r9 p0: unit-5-motion, notes

- 07:00 Read worker.md, the brief, the architect's report, late notes LN1 to LN111 (no row past LN111). Lane:
  yard-trunk-lanes/words. My paths: games/delve/client/beats.tsx, games/delve/client/test/beats.test.tsx.
- Scratch: yard-trunk-lanes/delve/scratch/T7/r9/p0/unit-5-motion.
- Base: 6 of 15 beats tests fail: `firstWork` lays the old starter's Cairn (LN109 took it out).
- Found: the `beside` and `loosed` events carry no `about` (port.ts emitAbout does not pass it to emitMech; LN38 asked
  A1 for it). Only `fired` names its card and block (block -1 beside the course).
- Plan: beside -> card beat block:<at> to ZONE.beside (about if given, else the k-th row card that goesBeside);
  fired at -1 -> its own hold, a strike from it thrown from where Wren stands; loosed -> a hold on the lit Lode block,
  the ring after it folded in; HOLD.lastFall goes (LN49); tests on LN109's starter + Struck Lode.
- 07:10 Done. beats.tsx: `beside` -> card beat block:<at> to beside (k-th row card that goesBeside, under the run's
  tuning); a fire at -1 throws what it strikes; `loosed` holds 240 ms, the `rang` after it holds nothing; HOLD.lastFall
  and `lastFall` gone. Tests: 18 of 18 green; 4 of them red on the old cue table. tsc: no error in my two files.
- Late notes re-read: LN1 to LN111, no new row.
- Left for the fight unit: draw the ore shaken loose on Struck Lode's lit block during the hold (course.tsx).
