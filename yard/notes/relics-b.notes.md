# relics-b notes

## 2026-12-03 session 1

- Scope: bible part 4 §8.3 (13 case and neutral), §8.4 (5 Fence-only), §8.5 (10 boss) as data in src/relics/{neutral,fence,boss}.ts; tests in test/relics-b.test.ts.
- Samples already in src/relics.ts (not duplicated): Press Card (§8.3), Gin Mill and Desk Sergeant's Ledger (§8.5). Gin Mill's sample still sets Drunk 3; part 4 changes it to 4.
- Every shape already has a vocab-text row (vocab-text.test.ts), so the vocabulary covers all 25 new items.
- Wrote 25 relics: neutral.ts (12), fence.ts (5), boss.ts (8). All 25 render the bible's text exactly; no wording differences.
- test/relics-b.test.ts: 55 tests pass (text per relic, rarities, and behaviour per relic with both branches where conditional).
- Mutation check (scratchpad mutate.py): 29 one-number/one-field mutations of the data, each caught by the behaviour tests alone (`-t ^8\.`).
- tsc: my files clean. The only test-config error is in cards-legwork-fixer.test.ts (another unit). That unit's 6 failing tests are also not mine.
- For the integrator: add neutralRelics, fenceRelics and bossRelics to index.ts; change the Gin Mill sample's setDrunk 3 to 4 (part 4 §0/§8.5).
