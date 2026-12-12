# G2 r1 p0 unit-1-fixtures notes

- start. Lane yard-trunk-lanes/words (branch yard/delve/G2). Scratch yard-trunk-lanes/delve/scratch/G2/r1/p0/unit-1-fixtures. Paths: client/engine.tsx, client/fixtures.ts, client/test/engine.test.tsx, client/test/fixtures.test.tsx.
- late notes read: rows LN1..LN164 (141). G2-placed: LN121 (look unit), LN158 (fight unit). LN25 bears on engine.tsx (marks/opening kept).
- design: fixture content applied over the tuned game (gameForRun first, then the fixture), memoized per base game; gameForRun(fixtureGame(id)) under a named tuning drops the fixture (withNamedTuning rebuilds from tunings.base).
- keepsakes: 3 road ones rarity boss (boss's one of three), 2 noise ones uncommon/rare (harder fight's two, a cache's find). Empty passives, words in `says`. Fixture words.relic = "keepsake".
- offers: eliteRelic/bossRelic prepended to a real reward page's queue (core's order: relic before card), only after a harder fight / a boss. prizeRelic: a way ahead on the run page made a cache stop (fixture map kind) and travelled to by core's step (real gold, real leave).
- core gaps: bossRelic/eliteRelic have no leave (rewards.ts rewardActions) -> ask G2-keepsake-leave (harness). prizePay says "a relic" whatever Words.relic (run/map.ts) -> ask G2-relic-word (harness).
- piece: fight 4 Bear in the Hill, story 7.1 table's line (11 words; bible a1.bear's is 13, over core lint 20's 12 and CAPTION_WORDS).
- revised: no cache map kind (views.tsx rewardKind and grid.tsx mapGlyphs read the pack's kinds; the frames unit offers the find on the bench's page). prizeRelic stands on a prize stop's page; eliteRelic after a harder fight; bossRelic after a boss; each prepended to the page's queue (core order). One keepsake with no leave refused (WORDS rule 8). words.relic dropped (core's relicWord unused).
- PIECE.case narrowed to CaseId (the frames unit's facts.tsx indexes by it).
- tests: test/fixtures.test.tsx (10) and engine.test.tsx "a state on a fixture (G2)" (2), green. Mutations: gameForRun(fixtureGame(id)) order fails the named-tuning test; packed dropping the fixture fails the keep test.
- ask filed: G2-keepsake-leave (harness).
- late notes re-read: 141 rows, last LN164. Nothing new.
- packed/relaid simplified ({...s, row}); my two test files green (33 + 1 expected fail). tsc clean on mine (between.test.tsx red is the pages unit's, in progress).
- ask filed: G2-piece-lines (gameplay): 21 of 31 pool openings over 12 words.
- report written: run/results/G2/r1/p0/unit-1-fixtures.md. Waiting on the whole client suite (background) for the facts frames' use of my helpers.
- final: whole client suite 436 pass, 2 red not mine (rendered.test 'way back to the title' red on the base engine too; run-page 'marks the stop' passed on rerun). Late notes 141, last LN164. Done.
