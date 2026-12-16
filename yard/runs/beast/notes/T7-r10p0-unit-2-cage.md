# T7 r10 p0: unit-2-cage notes

- Started. Lane: yard-trunk-lanes/graphics. Paths: yard/games/beast/client/cage.tsx, yard/games/beast/client/test/cage.test.tsx.
- Late notes read at start: 115 rows, LN6 to LN383.
- Contract: client/shape.tsx (CagePlateProps, ThingLineProps, EndsProps, CageCountsProps, DareChipsProps).
- Read: shape.tsx, round 1 pen.tsx and fight.tsx thing plate (d6710594b), cage words.ts/counts.ts, dare view, synthesis 2, 5, 9, packet 1-3, 8, 9, WORDS.md, VOICE list (no "containment", "Keter", "Euclid" in game-own words), turn.tsx (engine unit), dress.tsx DiscFace and skin.tsx CHALK (landed).
- Design: count hovers read the module's own CountDef.says (cage counts + dare count), turned to second person, so the screen says what the module declares (LN172, LN174).
- Cornered chip carries data-status="cornered" with the times out (CageThing.out); facts.figures must give cornered as times out for screen.truth, or the chip shows stacks. Report it.
- Ends carry `leaves thing:<uid>` claims (B5.29) for who a press or hold shuts in or lets out.
- Late notes re-read before writing code: still 115 rows (LN6..LN383).
- Wrote yard/games/beast/client/cage.tsx (CagePlate, ThingLine, Ends, CageCounts, DareChips; helpers thingPick, statusesShown, endClaims, PRESS_KEY, HOLD_KEY) and yard/games/beast/client/test/cage.test.tsx (11 tests, green; two mutations each fail a test).
- tsc clean on my two files (client and test projects). Colour lint: my files clean (look.test.tsx line is the look unit's).
- No browser run: slots.browsers is 1 and the drawing loop is the integrator's.
- Late notes re-read before the report: 115 rows.
