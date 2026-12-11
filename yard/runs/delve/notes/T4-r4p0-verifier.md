# T4 r4 p0 verifier notes

- 2026-12-10: started. Late notes read: LN1..LN94 (94 rows). Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/T4/r4/p0/verifier.
- Read architect.md and integrator.md. Lane head per integrator: 6d5fb4f52.
- breaks1 started (standing.ts, work.ts); results in logs/breaks1.jsonl
- breaks1: 44 of 44 caught (standing.ts, work.ts). breaks2 launched (leaf, first hand, parse, words, data, tuning, scales, forks pop).
- breaks2 partial: survivors V6 (no Fold term), V8 (Fold road bonus w/o wall), V11 (no Temper term), V15/V16 (leaf blind to beside things), I2 (last spike first)
- breaks2 done: survivors V6 V8 V11 V15 V16 I2 D6; all else caught. Copy restored. Launching first-minute.soak run.
- Late notes re-read 22:27: still 94 rows (LN1..LN94).
- first-minute.soak at this head: fails its two line tests (Regular 44.33%, Hard 42.54% vs 44.8%); the other two pass. Matches integrator.
- tsc -p games/delve: clean. Gate on copy: all 5 gates pass (map-made examined 0: no map until A1).
- Probe running: routes measure with the one-partner-once line removed (copy only), to test integrator's T4-routes-copies cause.
- routes probe (copies allowed, one line): Fold arranged 4.51 w/ 3 walls (0.81 without); Drive Home 14.55 w/ 3 Cairns, still pool-fed 16/96; LR/Lode self-starting; Temper, Topple dead. Confirms integrator's T4-routes-copies cause. routes.ts restored.
- breaks3: FC1 B1 M1 M3 M4 R1 R2 caught; M2 (first-Work fall on a lost fight) survived (nit).
- Probe (scratch test, copy only, saved as bin/zz-verifier.test.ts.txt): leaf V16 (blind to beside) flips the player's row at one free block: real sets Light the Room, blind lays Pick/Chisel (9 of 9 positions). Leaf value of a position with LR beside: real 117, V16 0, V15 99.
- Lane client tsc: fails (follow; edgeTier.at; foldMend.per) - graphics asks T4-road-ops, T4-drive-op.
- Next: write report.
- report written: run/results/T4/r4/p0/verifier.md
