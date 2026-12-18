# A3 r1 p1 contract: notes

- Started. Lane: yard-trunk-lanes/harness (branch yard/beast/A3, head be1a998f6), with p0 synthesis/fixer edits uncommitted in bible/plan.ts, test/plan.test.ts, test/scales.test.ts.
- Inputs read: synthesis, referee, fixer, confirm (p0). Delve A3 r1 p1 contract read as precedent.
- Late notes read at start: 131 rows (LN6..LN416, S1-Q1, S1-Q2). A3-placed: LN30, LN176, LN183, LN247, LN256, LN364.
- Baseline: vitest --project game games/beast/test: 30 files, 660 tests pass.
- Design decided: contract = types.ts, cards.ts (join), ops/family.ts + ops/index.ts (registry + points), content/pool/skeleton.ts, test/pool/{contract.test,kit}.ts. Existing words and existing trophies' rules stay with P-rules (rules/words/value/counts/scales/index/port/data/tuning); new words dispatch to family files; new rules hook in at named points wired now in rules.ts/index.ts.
- Parts: P-rules, P-marks, P-show, P-volume, P-dread, P-crowd, P-build, P-giveaway, P-dares, P-trophies. Family-count trophies go to the family's part.
- Built: types.ts widened (POOL_WORDS 63 words by family, six routes, four roles, groups, 13 new scales counts, Powers/louder/megaphone counts held at one copy until P-rules builds B2-B5, CageState.fam, CagePort verbs, PoolEvent, TrophyKey 56). ops/family.ts + ops/index.ts (registry, 22 points). Stub families ops/{marks,show,volume,dread,crowd,build,giveaway}.ts, cage/trophies.ts, dare/cage-side.ts. rules.ts/words/value/counts/scales/index/port/data wired. kind.ts + pool/<part>.ts (probe kinds moved, order kept) + cards.ts join. decks.ts DECK_ROUTES. plan.ts scalesSaid for the 13 new counts.
- Tests: existing suite green but census-routes (F8: P-rules writes six census decks), after updating boolean switches to counts in tests.
- Skeleton written: content/pool/skeleton.ts (122 cards, 56 trophies, 10 statuses/marks, spikes, PARTS), generated from the synthesis tables by the scratch gen/gen.py + emit.py, fixer F1/F2/F7/F9 applied.
- Tests: test/pool/kit.ts, contract.test.ts (skeleton/registry/split pass; 4 pack tests fail by design), one test file a part (161 fail by design, each on "not built" or what is left). Existing suite: 29 of 30 files green, census-routes fails by design (F8, P-rules).
- Checks in lane pass: mechanic.contract, engine.text-from-data, engine.promise-examples, content.owner-numbers, engine.player-text-words, content.map-made, mechanic.scales-said, mechanic.scales, page.look-alike, content.card-words. tsc clean (game, client, client tests); client suite 297 pass. Pack card order unchanged (54 ids).
- Late notes re-read: 131 rows, none new.
- Report written: run/results/A3/r1/p1/contract.md. Late notes re-read before finishing: 131 rows, none new. T5-second-route left open for this stage's integrator.
