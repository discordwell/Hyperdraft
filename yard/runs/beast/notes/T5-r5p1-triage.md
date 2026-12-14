# T5 r5 p1 triage notes

- 2026-12-13: started. Lane = yard-trunk-lanes/harness (branch yard/beast/T5). Scratch = yard-trunk-lanes/beast/scratch/T5/r5/p1/triage.
- Read: worker.md, brief, late-notes (LN6..LN256, 109 rows), job chunks (25), lab (strength, tiers, census, growth, boss, player-cause, fight-ends), six player reports, gate verdicts at 2fee7ea33 (player-model-b's run, scratch/checks/beast/verdicts/T5.json: blocking fights.every-fight-ends; counts-explained band fail on Hype, Cornered, big noise, dares).
- Job: door-price careless 2/20/0, ref 17/34/13; cell-bars careless 2/16, ref 17/28, hpLostWon 15.2/13.18; hype-rule show 5/2, makers 0/0; push show 5/0 plain 0; left rise -2.60/-2.18/-1.42/-2.27, ref 17/0/0/0; draw-back draw3/better 0/0.44; gate overShow 0/.33/.125, routes show .125/.15/.2 (floor .3 unmet every arm).
- Fork plan: all closed at the first arm (players 6/6 agree on each); gate floor unmet -> finding (routes), not the gate's arm.
- player-cause by beam (sim:cause, measuring flags, 200 dev runs): b10 (job) 7.8% turns beaten, runs +.065 sig; b20 5.8%, +.020 ns; b30 4.9%, +.020 ns. Line 2%. "End turn" with a full hand (+997 HP, seed 1000220 f5 t1) at every beam: node cap 120 binds. Running b60 and b30 n360.
- Gate (model-b's run at 2fee7ea33): blocking fights.every-fight-ends = 2 first-timer losses read as locks: Counting Man (work-undone on push, which the cage empties by rule) and the Gym (trapOf `healthy` against the fight's start hp 13 -> rule 3). Ask T5-loss-read-as-lock (harness, open) covers both; I add the healthy cause.
- b60 (nodes 120): 9.5% turns beaten, runs .355 -> .440 (+.085 sig): worse than b30. Beam alone cannot make the player trusted: the node cap binds.
- Forks written: all seven closed on the first arm (forks.json settled, by "T5 r5 triage"); plan.ts comment; variants/as-decided.ts comment; variants.test.ts asserts every fork settled.
- cell-bars guard probe (scratch cellbars-noise.ts): every vs needed hp lost a won fight 15.2 vs 13.18, paired +2.02 [1.64, 2.39] over 320 fights: past the noise; closed on every anyway (decision).
- Tests: games/beast/test/probes-r5.test.ts, 12 tests (F1-F11, F10 two), all fail for their reasons at 2fee7ea33.
- b30 with --max-nodes 360 reads identical to b30/120 (171 of 3500): node cap not binding. No beam trusted -> search.json not written. Asks filed: T5-lock-healthy, T5-end-turn-full-hand (harness).
- tsc clean; fast suite: 12 failed (mine) | 437 passed | 1 expected fail.
- Next: report.
- Gate at 2fee7ea3371f+dirty (my work; scratch gate.log, gate-T5.json): blocking fights.every-fight-ends; counts-explained band fail; growth-pays, boss-threatens, dud-census untrusted; rest pass. Same as model-b's run.
- Late notes re-read: 109 rows, LN6..LN256, none added.
- Writing report now.
- Report written: run/results/T5/r5/p1/triage.md. Late notes at last read: 109 rows (LN6..LN256), none added. Done.
