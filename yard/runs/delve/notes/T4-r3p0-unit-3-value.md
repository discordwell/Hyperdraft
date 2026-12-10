# T4 r3 p0 unit-3-value: notes

Lane: yard-trunk-lanes/gameplay. Paths: yard/games/delve/mechanics/course/value.ts, yard/games/delve/test/value.test.ts.
Scratch: yard-trunk-lanes/delve/scratch/T4/r3/p0/unit-3-value.

- Read worker.md, the brief, the architect's report, late notes LN1 to LN66 (none added at start).
- Read 6.1, 16.1 to 16.3, r4 probe.patch's value.ts hunk (the term and the cap), standing.ts.
- value.ts: STAND_CAP 0.5, DRIVE_TERM 0.25, `Leaf` and `LEAF`, `courseValue(es, c, oreShare = 1, leaf = LEAF)`; the term
  is `horizon * driveTerm * driveShare * FOE_HP * (risingTimes(standingCount(c)) - 1) * m` (the sum of risingAdds), the
  cap `paid + min(stands, standCap * FOE_HP * foeHp)`. tsc clean on my files.
- The read's trace (seed 1000024, wall first, beam 60, ore 3, the read's leaf) on this tree: the run ends at fight 17,
  never reaching fight 18. Built the state by hand on the pack (scratch stall.ts): at full foe health even the read's
  leaf hits (horizon at its top); at Mender 150 / Folk 60 / 60 the read's leaf and the no-cap leaf lay nothing, the
  mended leaf lays Grain, Drive, Swing, Chisel.
- Grid probe (scratch grid.ts, 8380 random checks on the pack): the mended value never falls by more than 0.6 a point
  of damage; with no cap 5300 fail.
- Term probe (scratch term.ts, fixture): the Tor at 999, two walls standing, hand Cairn, 2 Chisels, 3 Braces, Drive
  Home in the draw pile: mended lays Cairn, Chisel (leaf -537.3 vs -541.9); term 0 lays two Chisels; the Tor at 10:
  two Chisels (the win).
- value.test.ts: 17 pass. The whole fast suite of the game: 21 files, 376 pass (11:3x).
- Report written: run/results/T4/r3/p0/unit-3-value.md. Re-ran value + first-minute tests and tsc; late notes still LN1 to LN66.
