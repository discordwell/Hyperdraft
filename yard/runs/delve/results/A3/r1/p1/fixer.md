# A3 r1 p1: fixer

Seat `fixer`, stage A3 (the pool) of `delve`, round 1, part 1. Lane `yard-trunk-lanes/gameplay`, branch `yard/delve/A3`,
from the integrator's head `8750004aa`; the changes are uncommitted in the lane (the stage's end commits them). Notes:
`run/notes/A3-r1p1-fixer.md`. Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p1/fixer/` (every log, run and probe named
below).

## 1. In short

- **Nine defects mended at their cause**, each with a test that fails without its fix (section 2). Four were in the
  harness's players and tools inside the gameplay lane's paths (the census, the leaf, the turn search), two in the
  rules (the noise, Light the Room), one a tuning step (Temper), one a client look.
- **The fire census reads the game now.** It counted no laid card as played and its searching player took no delve
  reward. With both mended it lists 25 cards never played, where it listed all 102, and one keepsake (section 3).
- **Fights that never ended.** The King fell and his folk came on for ever; the searching player honed a wall for 100
  turns; it sat 60 Works one noise short of a mark; and its search ran out of memory on a wide course. Each is mended.
  On 500 Regular runs of the census's player, stalls went from 39 to about 13, and wins from 29 to about 65.
- **Temper** steps 1 a worked edge (LN167 R1's first step). `bold.far-stronger` still reads it carrying the starter at
  tier 2: +34.0 a fight, 1.9 times Cairn, against the bound of 1.6 (was +40.5, 2.2 times).
- **Light the Room** is no light now, so its copies no longer count each other. It reads only the lights a deck sets.
- **Loops at the head:** the delve suite passes (1135 tests), the client passes (394), and `tsc` is clean. Of the gate's
  checks run in the lane, these pass: `engine.text-from-data`, `engine.player-text-words`, `engine.promise-examples`,
  `content.owner-numbers`, `content.card-words`, `content.map-made`, `content.rare-pity` and `page.says-true`.
