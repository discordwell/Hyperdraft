# T4 r1 p0 unit-1-fire: notes

Lane: yard-trunk-lanes/last-train/gameplay. Scratch: yard-trunk-lanes/last-train/scratch/T4/r1/p0/unit-1-fire.
Paths: games/last-train/mechanics/train/{acts,run,whistle}.ts, test/{acts,run,whistle}.test.ts.

## Log
- 09:59 read worker.md, brief, architect report, late notes (LN209-LN225, LN275-LN290; 30 rows), types, cards, tuning,
  keys, fake port, sibling stubs. Siblings not landed: aim.ts (aimOf) and foes.ts (settleFoes) still throw.
- 10:15 built run.ts, acts.ts, whistle.ts; tsc clean on my files. Siblings landed aimOf, settleFoes, layCost.
  Decisions: chain cap keyed (root, card, car) so loop arm multiplies DS-behind-DS while every chain ends (none arm =
  3.3 as written); Drag holds only the turn's run (coupling fire, played fires, losses outside a run ignore it); every
  train hit is an attack; the whistle settles foes after the coupling fires and after the highball too; a swap with one
  of its two cars fires that one; a coupled `highball` does nothing; doubleHeat credits no heatBy (only `heat` does).
  Events: fire (n dealt), loose/uncouple/hook, couple, highball, throw.
- late notes re-read 10:15: unchanged (30 rows).
- 10:23 tests: acts 29, run 17, whistle 13 = 59 pass (1.1 s); tsc clean on my files; T4 gate in lane: all 10 pass.
  Only value.test.ts failed in the game folder (value unit's own sim, in progress). Events aligned with words.ts
  TRAIN_TELLS (added `run`, `boiler`). Report written: results/T4/r1/p0/unit-1-fire.md.
- late notes re-read 10:23: 32 rows (LN304, LN305 new; both not mine).
- 10:24 final late-notes read: 33 rows (LN307 new, not mine). Report updated.
