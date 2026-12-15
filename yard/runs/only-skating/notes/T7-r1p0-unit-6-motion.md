# T7 r1 p0: unit-6-motion (notes)

- Lane: yard-trunk-lanes/only-skating/graphics. Paths: yard/games/only-skating/client/beats.tsx, client/test/beats.test.tsx.
- Read late notes at start: LN257..LN373, 53 rows.
- Read: architect report, shape.tsx, template beats.tsx, delve beats + test, shell timeline/timing/director, line/debt mechanics. Probed seed 7: a trick is play[hand->resolving, energy, mech trick, resolving->discard]; a landing is endTurn[landed, spun?, hit/hp/defeated per foe, then debt turnEnd]; a bail is enemyAct[closing -N x foes, bailed, gold, paid, hit, hp] (bail and loot come before their hit in the log).
- Decisions so far: riders (bailed, held, saved, line paid) ride the hit they belong to; negative status beats dropped (dead time); actor of an enemyAct from at.before (justIn skipped); swing from the act's `how`; trick `as` "attack" (Scuff's pop), other cards `as` "idle" (no "play" pose in this game's stage).
- Late notes re-read at this append: LN257..LN373, unchanged.
- Built client/beats.tsx (cues) and client/test/beats.test.tsx (15 tests, green). Regression test for the dead wind-up (negative status beats): fails without the fix (640 ms vs 100).
- Scratch soak: 60 random runs, 1124 steps laid, 45 acts checked against the riders' about.foe, 0 mismatches, no negative status beat.
- Cross-unit: table.tsx (fight unit) has its own weightOf (role + size); mine is by role, as the architect's plan says. Report asks the integrator for one rule.
- Late notes re-read: LN257..LN373, 53 rows, unchanged.
