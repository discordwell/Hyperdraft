# T2 r1 p0, the fixer's notes

- Start. No notes before. Lane: the gameplay lane of pelagic (`pnpm yard stage where`). Scratch from `pnpm yard stage scratch`.
- Late notes read at start: LN2001 to LN2040, 40 rows.
- Referee's findings for the fixer: five (one-way Unknowns; tipped fights and the eel; `## On one page`; two identifiers; three lines). No `of` given, so all five are mine.
- Late notes re-read at this append: LN2001 to LN2040, none new.
- Baseline in the lane: `test/story.test.ts` 28 of 28 pass.
- Plan, finding 1: every Unknown keeps two ways it can always take (cost nothing, health or a fight at once; never catch, a follower, a trick or a tip). The four with no free way get a health-priced third way, so the referee's reading 2 stays as written; the others get a free third way. Test: worst state (no catch, no follower, no trick, no tip) leaves two.
- Plan, finding 2: a tipped fight stands only on the row right below its one tipper (follow-up, day = tipper + 1). Firefly Squid tips Carmine's Biggest (row 8); the net's tip goes. Thick Snow tips A Red Light (row 3). The Warm Water's tip goes (its third way stays Heat followers); The One That Hasn't Eaten stays a plain hard fight. Eel: chart stop `none`, started by a way's `fights`.
- Plan, finding 3: On one page (kindness, Hollis), 6.3 row 1 (the player picks one of three, forced by 6.1's "never only a way forward"), pool comment counts dropped.
- Plan, finding 4: `boss-3.eggs` -> `boss-3.harm`, `afterTheWhale` -> `withGoal`; test reads keys and declared names for the hook objects' words.
- Plan, finding 5: cut Maren's "sitting" line (picture carries boss-1.way), Hollis stops at "every night" (boss-1.tie moves to the boss's opening), "by morning" -> "soon enough", with a test: no line below the Blue speaks of sun or morning.
- Late notes re-read at this append: LN2001 to LN2040, 40 rows, none new. No ask in `run/asks.jsonl` is addressed to gameplay.
- Tests written first: five new tests failed on the bible as it stood (10 Unknowns short in the worst state: the referee's nine and The Warm Water once its tip and follower are both gone).
- Done in the lane: `yard/games/pelagic/bible/story.ts` (ways, tips, eel, two renames, three lines, comments), `yard/games/pelagic/test/story.test.ts` (5 new tests, 33 in all), `docs/yard/pelagic/story/synthesis.md` (On one page, 3, 6.3, 7.1 to 7.3, 7.5, 7.7, 14, 15), `yard/games/pelagic/bible/screens.json` (the Unknown's mark: never one way).
- Ran: story test 33 of 33, game tests 36 of 36; tsc on the game clean; gate 17 of 17 pass; belongs on the bible and screen marks no hit, on the story doc the same ten hits as the referee's; titles on the nine new labels no hit (a control fires). Kit over 1000 routes: 1 to 6 pieces, 31 mixes, as 7.6 says. Reading 2's four Unknowns with no free way are still the same four.
- No tracked file shrunk: the bible, the test and the story doc are new in this stage.
- Late notes re-read before finishing: LN2001 to LN2040, 40 rows, none new. Report written: `run/results/T2/r1/p0/fixer.md`.
