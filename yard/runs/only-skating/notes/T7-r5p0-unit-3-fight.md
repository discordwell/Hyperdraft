# T7 r5 p0: unit-3-fight (notes)

- Started 2026-12-20. Late notes read at start: 239 rows, LN257 to LN669.
- Lane: the graphics lane of only-skating. Paths: client/table.tsx, fight.tsx, line.tsx, gestures.tsx, engine.tsx, turn.tsx, slice.tsx, beats.tsx and their tests (fight, hand, engine, seen, beats).
- Base: my five suites pass at the lane's head (78 pass, 7 skipped: the aim tests wait on a pool card that takes a foe).
- Found: shape.tsx `placeOfFight` compares the case id with `PARK` ("a4-park"), but a case's id is "a4_park" (content/keys.ts `fight` swaps dashes), and the park case is dealt in act 3: the Last Park drew Act 3's place. Worked round in table.tsx (`placeIn`), asked of the integrator.
- Found: gestures.tsx sent `endTurn:skate:<uid>` to the kicktail's click; the control is Skate with her (`[data-action-key]`).
- Plan: layoutOf on SET (packet 4's heights, perches pinned), sceneOf (place, heroArt, phone), click to play, aim raised + ringed + put back by a click off it, terms on the line, upgradesOf, beats for Velvet/the Receiver, tests.
- Done in code (tsc clean on my files): table.tsx layout on SET (packet heights, perches by arrangement, the place from the case), sceneOf (place plate, heroArt, phone layout); fight.tsx click to play (`clickOnCard`), card picked up raised and ringed at plate and feet, put back by a click off a foe; gestures.tsx click for a no-target play, skate on its own control; line.tsx term anchors (`useTermTip`, `featTerm`), counter by Words; turn.tsx `upgradesOf`; beats.tsx Velvet's hang and the Receiver's coming.
- Late notes re-read: still 239 rows, LN669 last.
- Next: tests (scales to packet, layout on every set, click play, aim on a test copy of the pack, upgradesOf, beats, terms).
- Tests written: fight.test (set on every place, four foes at 1024, the park's set and plate, Scuff's gods, click play of Pressure Flip, click/drag/tap rules, terms on the line, featTerm, skate gesture), hand.test (aim on a copy of the pack where Carve takes a foe: raised, rings at plate and feet, drag, drop, Escape), engine.test (upgradesOf), beats.test (Velvet's hang, the Receiver's coming), seen.test (boss sizes to the packet; the home without the dark veil).
- Pips under each kind's count (packet 6), absolutely placed so a long line's chips keep their room (looked-r2 held it).
- Late notes re-read: 239 rows.
- Removed the old AIMING-skipped block in fight.test; its checks (the aim control, Enter's key) moved into hand.test's pack-copy tests, which run.
- Asks filed: T7-rise-in-place (harness), T7-park-place (integrator).
- Final: my five suites 101 pass; whole client suite 25 files, 351 pass, 1 skipped (looked.test, pages'); tsc clean on client and client/test.
- Report: run/results/T7/r5/p0/unit-3-fight.md. Late notes at last read: 239 rows, LN257 to LN669.
