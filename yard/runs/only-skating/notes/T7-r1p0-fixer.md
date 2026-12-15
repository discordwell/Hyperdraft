# T7 r1 p0 fixer: notes

- Lane: graphics of only-skating, at df9abd44e when I started. Clean tree.
- Late notes read at start: LN257 to LN373 (53 rows).
- Inputs: verifier (12 findings), integrator (open list), cold-read list.

## Plan

1. Wide foes off the stage (verifier 1): `table.tsx layoutOf` by width too.
2. Bare home page (verifier 2): draw ART.home, mentor, villain.
3. screen.glyphs (verifier 3): ask T7-onoff-count; check whether the client can do it.
4. Stage contract frame 0 (verifier 4): find the cause.
5. Client suite gaps (verifier 5, 6, 8): tests for M29, M30, M16, M20, M27, M10, M03, M19, M41, M24, M49, M50, M52, M22.
6. Cold-read list (verifier 7): 187 entries.
7. Stand-ins as trope (verifier 10), sticker during replay (11), run page skyline/shop ink (12).

## Log
- 22:00 Late notes reread: 53 rows, none added.
- Layout: client/spans.ts (written by art/spans/measure.mjs) gives each figure's reach either side of its feet; table.tsx layoutOf sizes foes' rooms by it and scales the cast down by one share when too wide (least 0.6 of the room for the tallest). Client suite 136/136 after.
- Sticker: fight.tsx draws the page's turn (finding 11).
- Drops: line.tsx landingAt, fight.tsx playAt (pure, for M16 and M20 tests).
- Shop wheel rose only when open (grid.tsx StopFace); HARD words "card", "can't be removed" (hard.ts).
- Home: views.tsx Home draws bg/city/rail dark, Wheels idle, Velvet sit on the opening stash.
- Next: tests for the breaks; words; run page skyline; loops.
- 22:25 Late notes reread: 53, none added.
- Tests: client/test/seen.test.tsx (18), ahead (hard ring/size, Shop ink), beats (540 pose), words (HARD). Each break checked by a scratch mutation runner: all caught.
- Words: chip tips without the name they open with; debt, gift, seized, Bailiff tips reworded; "N damage, twice"; heals; landing title "Land on X: N damage"; trick chip "adds N to the line"; spot "This fight's spot"; gift "+1 debt"; shop part spacing; ending "You won"/"You lost"; HARD "card", "can't be removed". "Ride on" kept (decision).
- Run page: cathedralCity skyline for Act 1; map page drawn at its own size (art.tsx standIn), sky band MAP_SKY 0.15.
- Asks filed: T7-cold-words (gameplay), T7-tip-cut (harness).
- gfx loop running (gfx-1.log): frames 0 failing.
