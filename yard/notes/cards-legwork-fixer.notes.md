# cards-legwork-fixer notes

Key: cards-legwork-fixer. Scope: bible part 4 §2 (Legwork) and §4 (Fixer).
Files: packages/content-noir/src/cards/legwork.ts, fixer.ts; test packages/content-noir/test/cards-legwork-fixer.test.ts.

- 2026-12-03: read bible §2, §4, §10; samples already in cards/rewards.ts: canvass, paper_trail (legwork); pick_the_lock, inside_man, grease_palm, ace_in_the_hole, master_plan (fixer). Grease Palm's sample upgrade is the old one (cost 0, draw 1); part 4 changes it to cost 1, draw 2.
- Wrote legwork.ts (11 cards: shoe_leather, peephole, stakeout, follow_the_trail, tip_off, dragnet, long_way_round, eyes_open, ahead_of_the_story, crime_scene, case_board) and fixer.ts (8: sleeve_card, jimmy, inside_job, under_the_table, rainy_day_fund, marked_bill, double_dealing, the_fix_is_in). Exports legworkCards, fixerCards; not registered in index.ts (integrator's job).
- Every base and upgraded text renders exactly as part 4 prints it (upgradeText adds "Costs N."). No wording differences. Nothing left out.
- Test packages/content-noir/test/cards-legwork-fixer.test.ts: 97 pass (text, slot lint, behaviour per branch). tsc -p tsconfig.test.json clean for these files.
- For the integrator: Grease Palm sample in rewards.ts still has the old upgrade (cost 0, draw 1); part 4 §0/§4 wants cost 1, "Draw 2 cards".
