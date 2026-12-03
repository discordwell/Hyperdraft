# act1-enemies-spine notes

## 2026-12-03 session 1

- Read worker.md, README, story 02 (all), mechanics 01 (rules, 3.3, 5, 6, 8), content-noir src, core content.ts/ops.ts, test helpers.
- Ids: content ids must match `[a-z][a-z0-9_]*` (core/src/ids.ts isContentId), so "kebab-case" is written with underscores. Cases keep a leading "the" (`the_ledger_cage`, as act1-leads does with `the_school_on_cable_street`). Enemies follow the samples' and act1-leads' ids (`peacoat`, `professor`, `ragman`, as The Butler is `butler`), so one id names each enemy.
- Files: src/act1/{enemies,elites,boss,spine}.ts, test/act1-enemies-spine.test.ts (55 tests).
- Samples that exist and are not rewritten (section 6.4): sewer_rat, mugger, pickpocket, goon, big_sal, butler.
- Provisional entries superseded: src/enemies.ts provisionalEnemies (jungle_buzzard, yard_bull, ragpicker, peacoat, professor are byte-identical to the act1 versions; ragman and debtor differ); src/cases/provisional.ts fulton_street_at_dawn_provisional, jungle_under_the_viaduct_provisional, ragmans_loft_provisional; src/acts.ts coldOpens and boss; src/leads.ts A1_MIDPOINT must target the_jungle_under_the_viaduct.
- First pass tuned shared enemies (Ragpicker Hook 4, Buzzard Bottle 3/Swig 1, Peacoat Laugh first, Professor up to 3). Found act1-leads had tuned its cases against the designed numbers by staging arrivals, so reverted all four to the story's numbers and staged arrivals in my cases instead.
- Lint 8 (Act 1 bands normal 4-8, elite 9-14, boss 10-16), measured in the engine over 40 seeds:
  - Her Room: 1 Ragpicker + Scene brings the second at end of enemy turn 1 -> 5, 5, 5.
  - Night Court: Distract's 2 Exposed lands on the Mack's Razor in the same enemy turn; Razor 5 (story 6) -> 4, 7, 6.
  - Fulton Street: 4, 4, 8 (samples, untouched).
  - Midpoint: 1 Buzzard + Scene brings the second on turn 1 (swapped to quiet if Not a bull fills first) -> 0, 7, 7. fire_unanswered's Goon arrives with the yard bulls on turn 3 (Scene flag swap) -> same.
  - Ragman [Debtor, Ragman]: Debtor Shove 3 (story 4), Hooked Pole 10 (story 12), cycle Pole, Foreclose, Call -> 3, 16, 14. Proof that the designed order fails: after Open the Ledger two Debtors stand, so Call adds nothing on turn 2 and needs 5d+P>=30 with 2d+P<=16.
- Lint 1: 5 x Deal 6 + 5 x Gain 5 Block, all one symbol, closes every spine case on 18-20 of 20 seeds per symbol (bosses in 13-18 turns).
- Mutation checks: Razor 6 fails Night Court lint 8 and three pattern tests; the designed Ragman order fails seven tests; removing the midpoint's Not-a-bull swap fails its test.
- Integration: boss.ts and spine.ts import CABLE_STREET_SCHOOL, SORKIN_TICKETS, RAGMAN_WARNED from act1-leads' cases.ts (it owns those flag defs).
