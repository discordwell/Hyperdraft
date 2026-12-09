# T5 r1 p1 triage notes

- 2026-12-09: started. Late notes read: LN1..LN26. Lane: yard-trunk-lanes/gameplay.
- Read: forks.json, plan.ts, the 26 job chunks, all six player reports (model a-d, first-timer a-b).
- Job summary: fell-turn no arm meets (a)>=44.8 or (b)<8; fell-light only lamp-free beats both controls; spike-bill no arm makes all 4 bills >0 (fold, lightroom negative everywhere); walls guard-first more standing, mason flat; won-fight single arm waits; seam-pay as-decided nearer middle; course-length as-decided wins budget+order, loses beam; draw as-decided binds more, neither "most" at 5,6; dig-price Salt/Hall best = ore-none (degenerate: acts cleared identical across policies).
- Suspicious: fell-light lit-takes-a-tier lowers hpLost in the lamp-never-laid control too (13.05 -> 5.75): check whether litTier applies to foes no light lit.
- Code read: course/index.ts, work.ts, words.ts, forge.ts, kinds.ts, tiers.ts, players/forks.ts, measures.ts, record.ts; synthesis 16.4, 18, 19.
- Leaning: fell-light -> lamp-free (only arm meeting direction); walls -> guard-first (flat on direction, larger swing); seam-pay, course-length, draw -> as-decided; dig-price -> forge-cheaper; won-fight -> close as-decided (alternative has no switch, cannot be a variant); spike-bill -> open (variant ring-and-a-half); fell-turn: measure Pareto-favours flat-wall-leaves (a 16.3, b 24.6) but no arm meets lines; round 2 chose keeps because leaves left 12% budget in the sim, real module reverses it. Probe the combination before writing back.
- Defects confirmed in code: observe reach ignores faceOf (index.ts:172); shy judged after Work (index.ts turnEnd); forge offers raises on kinds with no tier-read number (forge.ts raisable); litTier applies to the Fell's front foe always (arm is a front-foe buff, not a light payoff).
- Probe (scratchpad probe-closed.ts, 20 dev seeds, worker lock 1 slot): closed picks (lampFree, guard-first, forge 3/4/6) Fell (a) 11.3 (b) 28.2 won 91%; +leaves (a) 17.9 (b) 17.5 won 97.9%, mason turns 6.77; +five blocks (a) 17.0 (b) 26.2 won 100%. Salt/Hall wins unchanged (87-89%, 63-64%). Leaves stays Pareto-best on fell-turn's measure with the other picks on.
- Decision: close fell-turn on flat-wall-leaves; spike-bill stays open (variant ring-and-a-half); won-fight closes as decided (no switch for its other arm, so no variant possible).
- The six T5 asks to harness (hub-days, must-follow, board-words, elite-day, row-reason, if-text) name files in packages/core and packages/protocol: lanePaths gives those to gameplay, so they are the fixer's findings, not harness's.
- Baseline: delve tests 249 passed at 5af2e8b98.
- Wrote back: tuning.ts (wallFlat leaves, wallsFirst false, lampFree true, forgeOre 3/4/6), words.ts (wall order/flat and lamp sentences from the tuning), index.ts RULES (course.stands, course.wall-flat, course.guard-first), plan.ts promises 5, 6, 18, 23, forge.ts comments, forks.json `settled` + renamed arms (flat-wall-keeps, lamp-keeps-its-block, walls-first, forge-at-a-seam) and chunks. Updated pinned tests in course.test.ts, pair.test.ts, forks.test.ts. delve tests: 250 passed.
- Next: variants (ring-and-a-half), failing finding tests, report.
- Variants: games/delve/variants/{as-decided,ring-and-a-half,index}.ts, wired as game.tunings; test/variants.test.ts (4 tests, green).
- Findings tests: games/delve/test/probes-findings.test.ts, 12 failing (F1..F9) + 1 twin that passes; delve suite otherwise green; tsc clean. Renamed arms run through forks.ts (1 seed each).
- Next: write the report.
- Report written: results/T5/r1/p1/triage.md. Final: delve suite 12 failed (the finding tests, by design) | 255 passed. Late notes at last read: LN1..LN26. Done.
