# A1 r1 p0: unit-8-examples-row notes

- Unit: examples-row (architect unit 7). Paths: games/delve/examples/row.ts only (plus report and notes under run/).
- Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A1/r1/p0/unit-8-examples-row.
- Late notes read at start: LN1..LN150 (LN146..LN150 added after launch). None placed on this unit's paths.
- Examples run on the pack (content/index.ts game) through core runExample; examples-core's runner already reads tier, observed, events, refused (in the lane, uncommitted). Course unit's emitAbout about-on-events is in.
- Scratch runner: scratch/.../real.ts runs ROW_EXAMPLES via runExample and prints failures.
- Pack numbers: Tor hp 123 (not 124: float). Meadow len 4 draw 6; caves 5/7; Old Country 6/8. M stone 5, blue 8, lake 12, roots 24, +10/tier past.
- work-order: Great Tor (Slam 22 then Gather): wall from T1 keeps 6, mends to 11 in T2; event order matches.
- 19 of 20 written and green on the real runner (all but guard-first). Fixes found: a Mattock on blocks 2-3 ends on the face and digs (snap now uses a lake-iron Pick on block 2); full-course's discard is reshuffled by T3's draw, so it checks the next hand.
- Refusal words read off the course as it stands (course unit may still change them; recheck at the end): width, full-course, face-covered.
- guard-first: trying the Mason (reach T1, batter T4) vs Watch on the Shelf (plain T1, reach T2).
- All 20 written and green on core runExample (scratch real.ts: 0 failing). tsc on delve: clean for row.ts (one error in spikes.ts, unit 9's).
- guard-first on the Mason (4 Works: reach T1, call T2, Watch's strike T3, Break batter T4). The battered-wall event (course index.ts strikeWalls, times>1) is emitted by emitMech with no about: "walled:17", "walled:25". Course unit's path; reported, not mine.
- first-hand-shuffle reworked: Temper (2 worked edges) beats the Fold (1 wall), the Lampstone passed over vs one foe (Hone dealt second), the second shuffle deals the Hone where it put it.
- Plants (scratch plants.ts): firstHand 0, wallFlat flat, wallsFirst, drawOver 3, lampFree off, digReach 2, batter 3, stone M 6, magnitudePast 5: each fails the examples of its rule.
- Titles rewritten as plain sentences (the text game prints "Example <title>, with its stated rolls").
- Mutation (scratch mutate.ts): 130 of 130 changed checks fail. vitest test/examples.test.ts: 48/48 green. Report written: results/A1/r1/p0/unit-8-examples-row.md. Late notes re-read at finish: 136 rows, LN148 last; none new.
