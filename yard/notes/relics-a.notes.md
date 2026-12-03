# relics-a: archetype relics (part 4 §8.1) and drinking relics (§8.2)

## 2026-12-03

- Read worker.md, part 4 §8.1-8.2 and §10, core ops.ts, content-noir relics.ts/dsl.ts, verify helpers and vocab tests.
- Samples already in src/relics.ts (not duplicated): Brass Knuckles, Pocket Loupe, Rap Sheet, Matchbook, Little Black Book (archetype); Hip Flask, Iron Liver (drinking).
- Wrote src/relics/archetype.ts (15 relics) and src/relics/drinking.ts (6 relics). Not wired into index.ts (not mine to edit); the test builds its own game over vocabGame.
- Test file: test/relics-a.test.ts.
- Every rendered relicText equals part 4's printed text exactly; no wording differences.
- Tests: 82/82 pass (text per relic, rarity table, passive-slot + triggerFeedsItself lint per relic, behaviour per relic with both branches of every condition). Mutation check: 11 one-token mutations of the data each fail 2-4 tests.
- tsc -p packages/content-noir clean; tsc -p tsconfig.test.json shows one error in cards-legwork-fixer.test.ts (another unit's file), none in mine.
- Design observation: Index Box and Little Black Book (both Scholar) anti-synergise: a wild book counts as no symbol (rules 2, 151), so with the Book a hand needs boot/lens/lips/key plus a 5th symbol it cannot show. Tested as is.
- Integrator: add archetypeRelics and drinkingRelics to index.ts's relics, and move the 7 samples from relics.ts if the set should live by job.
