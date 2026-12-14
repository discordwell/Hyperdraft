# T4 r1 p0 unit-3-line-foes notes

Unit `line-foes`. Paths: `mechanics/line/foes.ts`, `test/foes.test.ts`, `test/helpers/foes.ts` (under `yard/games/only-skating/` in the gameplay lane).

- Read worker.md, the brief, the architect's report, late-notes (50 rows, LN257..LN361).
- Read the synthesis (2.1-2.6, 3, 4, 4.1, 11, 13, 14), types.ts, state.ts, every line stub, core mechanic.ts, ops.ts, damage/statuses/zones, last-train's foes.ts, delve's ends.test playOut, sim7.py's foe table and acts.
- Siblings have not written yet (all stubs at 18:13). Fixture (line-turn) missing: my engine tests wait on it.
- Decisions so far: riding = tricks non-empty in their turn; polish/heave take the last n tricks, an emptied line goes through freshLine; the net is a bail through ride.ts `bail` (Hold does not save it); seize moves the top trick of the discard pile to the exhausted pile until its Wright falls; penance deals its own hit of n x tricks (tricksThisTurn read in their turn); load takes coin and puts floor(took/5) stacks of a new hitBonus status `strongbox` on the Wagon (contract ask); loot needs a caller in ride.ts beforeBlock (`takeLoot`, contract ask).
- Contract faults found: ride.ts header says lineTurnStart ends Roped: that kills the rope (set in their turn, cleared before she plays). Roped must end at her turn end, as Whistled. LineState has no strongbox; STATUS has no hitBonus that lasts (closing is cleared at a landing).
- Built foes.ts (all 12 words, 3 hit words, intentHidden, settleFoes, takeLoot, foesCheck, STRONGBOX_STATUS), helpers/foes.ts (18 test foes, fights), foes.test.ts (25 tests). Siblings wired takeLoot (ride.ts) and foesCheck (index.ts check); line-turn ends Roped at turn end.
- foes.test.ts: 24 pass; promise 30 on the pack waits on the pack (content/index.ts throws: invalid CaseId "a1-knees" from keys.ts `fight` on the story's hyphenated keys; the pack's, not mine).
- Found: the pack's STATUSES lacks strongbox (the Wagon's load throws; foesCheck flags line.strongbox); act1.ts's "Load the Strongbox" says load before its hit, so its hit deals 2 more than shown (foesCheck flags line.load-before-hit; test shows the class).
- Late notes re-read: 50 rows, unchanged.
- foesCheck extended: line.load-before-hit (a load said before a hit of the same act deals more than shown). Test + break added; 24 of 25 pass.
- Report written: results/T4/r1/p0/unit-3-line-foes.md. Late notes at last read: 50 rows, unchanged. Done.
