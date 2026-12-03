# cards-neutral notes

## 2026-12-03 session 1
- Wrote src/cards/neutral.ts: the 22 neutral cards not already sampled (Bourbon, Bathtub Gin, Smoking Gun stay in rewards.ts).
- junk.ts already held all three Junk cards (Bruise, Hangover, Chalked Palm) with the right `leaves`.
- Rendered every face with core cardText/upgradeText: all 22 base + 22 upgraded texts and the 3 Junk texts match part 4 word for word.
- Next: test/cards-neutral.test.ts, one behaviour test per card (each branch for conditional ones).
- test/cards-neutral.test.ts: 67 tests, all pass. Text for all 22 cards (both faces) and 3 Junk; set totals (25 with the samples: 10/10/5, 8 drinks, 29 symbols, 8 wild); slot lints and no self-feeding trigger; one behaviour test per card, each branch of Brass Tacks, Off the Books, Old Partner, Night Owl (played vs spent), Clear Your Head (chosen vs done early), Beat Him to It (rival vs none), Rotgut by Drunk level, Junk lifetimes and unplayability.
- Mutation check: 8 mutations of neutral.ts (Old Partner threshold, Rotgut's count, delay->if, Clear Your Head's count, Brass Tacks's cond, Night Shift's static, Lucky Break's wilds, Off the Books's target) each fail 2-4 tests.
- junk.ts: added `CHALKED_PALM` export (Act 3 enemies will add it); data unchanged.
- Design-note finding: Sacramental Wine's note says "free from Drunk 0, even from Drunk 1"; the engine (rule 84) costs one spend this turn from Drunk 1 (Drunk 3, limit 1). Data matches the text; only the note overstates.
- Order finding: a drink with a scry (Coffee Royale) adds its Drunk only after the scry is placed, since scry pauses (rule 68). Tested.
- Other agents' cards-legwork-fixer.test.ts fails 6 tests and one typecheck error at this head; not mine.
