# T5 r8 p0 fix: notes

- Started 2026-12-21. Lane `yard-trunk-lanes/only-skating/gameplay` at 13e655079 (clean; the trunk merged in after
  the r7 gate at 6f310b006). Late notes read: 239 rows, LN257..LN669.
- The gate (`run/verdicts/T5.json`, 2026-12-21T10:03): blocks on `fights.every-fight-ends` (2 soft locks of the
  first-time player: a1_walker seed 1000101 fight 83, Hands "work undone"; a1_boss seed 1000185 fight 157, grind
  "work undone"). Bands failing: `content.count-twice` (each kind does the line's job), `content.counts-explained`
  (9 faults). Advisory: `content.pool-seen-census` fail, `players.growth-use` untrusted.
- Reproduced the gate's first-time player reading in the lane (30 dev seeds, 26 s): 2 soft locks, 11 lost, 17 won
  from turn 2, the same as the gate's.
- a1_walker, seed 1000101: the strongest player lands every turn; every other turn the Cathedral's Stained Glass lays
  10 Block, so a landing of one Hands trick hits Block alone and the fight's progress does not move. The bar is
  emptied by that landing (by rule, as the line is), and the reading calls Hands "work undone". The hero is at 24/70,
  so with the kinds stated as emptied it is a lost position (from the start the strongest wins at 7 of 31).
- a1_boss (Pay Wagon), seed 1000185: a race. From the start the strongest wins in 13 turns at 6 of 52; from turn 2
  (the first-timer's turn 1 dealt 8 where the strongest deals 20) it loses with the wagon at 4 health and 16 Block.
  Stating the kinds as emptied removes its "grind work undone", but trapOf's rule 3 (won from the start, hero healthy)
  still calls it a soft lock: the harness's reading of a lost race (the class of ask T5-ridden-resets, r4).
- Mended: the four kinds state `empties: "turn-end"` (mechanics/line/counts.ts `kindCount`). First-timer reading after:
  1 soft lock (the Pay Wagon, rule 3), 12 lost, 17 won. Tests: test/fixes-t5-r8.test.ts (2, each fails without the
  mend); counts.test.ts's list of emptied counts updated.
- Filed ask `T5-lock-race` (harness): trapOf's rule 3 reads the Pay Wagon's lost race (seed 1000185) as a soft lock.
- Found: G1 (and the first-timer's between-fight choices) draft by the sim's default table, misc 0, so the line's
  card worth reads nothing: 30 of 142 offers taken over the gate's 30 seeds, every one a core-faced card; 0 of 156
  blessing offers taken. Filed ask `T5-g1-blind` (harness): the cause of the starter-deck boss races and of
  counts-explained's grind card claim and unmade debts/blessings.
- Mended: sand states `standsIn: [a3_boss]` (only the lord throws it); test in fixes-t5-r8 fails without it.
- Game typecheck passes; the game's suite running.
- The game's suite: 754 passed, 5 todo of 759; typecheck passes. `content.counts-explained` run in the lane: 8 faults
  (was 9), sand listed apart.
- Report written: `run/results/T5/r8/p0/fix.md`. Late notes at the final read: 239 rows, LN257..LN669, unchanged.
