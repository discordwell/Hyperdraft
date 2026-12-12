# A1 r1 p0 unit-10-examples-noise: notes

- 2026-12-12 start. Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A1/r1/p0/unit-10-examples-noise. My paths: games/delve/examples/noise.ts, games/delve/examples/run.ts.
- Owed ids: noise-heard, noise-mark, noise-bill, one-a-work, noise-level, noise-won, written-wave, act-count (noise.ts); harder-pay, forge-raise, kit-bucket (run.ts).
- Read: worker.md, brief, architect report and notes, core examples/types.ts and run.ts (examples-core not landed yet), rules-file.ts, rules.json, noise module + tuning, course index/work/kinds/tuning/forge, fights, foes, kit, noise/kit/harder-pay tests.
- Explored each fight in scratch (explore.ts, p1..p5): bear (fight 4) for heard/mark/bill, Stair Watch (11, act 2) for one-a-work/level, Diggers (3) for won/forge, eels (8) for written-wave, Crawlers (10) for act-count, Ice Cave (6) for harder-pay, King (20) for kit-bucket.
- Wrote examples/noise.ts (8 examples + helpers exported) and examples/run.ts (3, imports noise.ts helpers). All 11 pass through core runExample (examples-core's runner landed) and in test/examples.test.ts (vitest). Bent every expect check (scratch plant.ts): 89/89 fail, so none passes unread.
- Noise unit landed cell noise (+1 plain, +2 harder) and act-count's new sentence: act-count holds +1 (count 60), harder-pay holds +2 (noise count 60).
- Gap: core `status` check is typed to the first game's four statuses (StatusId), so a delve example cannot name rise/ravenous; dropped my status checks, the +2 is held by the intents (Bite 15 vs 17). spikes.ts hits the same (tsc error at its line 313).
- Text game plays an example: `pnpm play --game delve --example noise-bill` ok.
- Late notes re-read: 136 rows, none new since launch list; none placed on my paths. LN34 applied to titles.
- Report written: run/results/A1/r1/p0/unit-10-examples-noise.md. Final late-notes read: 136 rows (LN1..LN150).
