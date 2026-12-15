# T7 r1 p0: unit-3-fight notes

- Started. Late notes read: LN257 to LN373 (53 rows). Unit "fight": client/table.tsx, fight.tsx, line.tsx, gestures.tsx, test/fight.test.tsx, test/hand.test.tsx.
- 18:59 wrote client/table.tsx (layoutOf, sceneOf, slotsOf, plates, intents, faceOf), client/line.tsx (Line, LandMark, Sticker), client/fight.tsx (Fight, fightKeys), client/gestures.tsx. My files typecheck but for `look` from art.tsx (the look unit's, not landed yet).
- Layout: stage BAR_H(36) to bandTop (H-214); feet at 0.62 of the stage; Scuff = room/1.5, foes by party scale (keys.ts FOES party); plates under feet; the line under her plate, x 16 to 0.42W.
- Late notes re-read: LN257..LN373, no new rows.
- 19:10 layout v2: feet set from the band up (0.57 of the screen at 1024x768, 0.63 at 1440x900, near the style's composed fight's 0.61); hero at 0.17W, foes from 0.44W; plates under the feet; the line one row under the plates, 16 to 0.62W, 44 tall; band 200. Sticker 150 wide, off = dark with a dashed rose edge.
- Tests: test/fight.test.tsx (20) and test/hand.test.tsx (3) pass on the real client (look unit's art.tsx landed 19:06).
- Filed ask T7-onoff-count to harness: screen.glyphs faults on/off status chips (no digit) though the shell draws them so since HV-c.
- Late notes re-read: no new rows.
- 19:20 words of the fight's tooltips made plain and true (no rule of the page's own: Energy's "3 each turn" cut; the debt chip says the oldest goes to a bail's Bailiff). Landing marks wait for their foe (presence). Unused export and import dropped from table.tsx.
- Client suite: 107 of 109 pass; pages.test and frame-claims.test fail on Ask Them's cost claim (energy 3 to 5): facts.tsx needs the `paid` hook (mothlight's). Reported for the integrator; not my path.
- Report written: run/results/T7/r1/p0/unit-3-fight.md. Late notes re-read before finishing: LN257..LN373, 53 rows, none new.
