# G2 r1 p0, unit-6-look: notes

- Lane: yard-trunk-lanes/words (branch yard/delve/G2). Scratch: yard-trunk-lanes/delve/scratch/G2/r1/p0/unit-6-look.
- Paths (from lane's yard/games/delve/): client/skin.tsx, client/art.tsx, client/glyphs.tsx, client/test/look.test.tsx, art/**, style/**.
- Work: LN121 card.frame 'game'; six new glyphs (depth, stats, hint, house, kit, peek) in packet-voxel section 8 style; art table serves HOUSE_ART from bg.home.day and relic/<id> stand-ins for fixture keepsakes; art/screens.ts composes the new pages.
- Late notes read at start: LN1..LN164 (LN164 new since launch, A2's).
- Read: architect report, shape.tsx, skin/art/glyphs/look.test, screens.ts, packet section 3/4/8. Finals hold bg.home.day, relic.horn, relic.keystone (transparent objects). KEEPSAKES in fixtures.ts still empty (fixtures unit, concurrent).
- LN121: shell's CardSlots.frame lives on Skin.card; 'game' strokes var(--card-frame). Nothing sets --card-frame per card's metal: the card drawers are fight.tsx, course.tsx, views.tsx, peek.tsx (other units). Plan: skin card.frame 'game' + exported cardFrame(tier) style for the drawers; name in report.
- art.screens runs at T7/G1/G3/F1 (not G2); least 3 = fight, run, home. Plan: screens.ts composes FRAME.rest as "home" and the keepsake pages by frame id (COMPOSED is the contract's).
- Done in lane: skin card {frame:'game'} + cardFrame(tier); six glyphs drawn (sheet looked at in scratch glyphs-small.png); art ALIAS HOUSE_ART->bg.home.day, house stand-in, per-id keepsake stand-ins (14 objects named by id words; fixture's waymark/line/band/fleece/rod each its own); screens.ts PAGES {home: rest, meadow-piece: piece-opening} + missingPages; look.test 39 pass.
- 12:17 report written; waiting on browser slot (stand-in sheet) and a one-off client suite run into scratch suite.log
- 12:18 stand-in sheet looked at (art-sheet.png): 13 keepsake objects each its own; house stand-in with hill. Waiting on the one-off suite run.
- 12:23 whole client suite once: 482 pass, 2 red in rendered.test.tsx (Peekable wrapper: fight; won ending's title control: pages), not this unit's. Report final. Late notes re-read: 141 rows, last LN164.
