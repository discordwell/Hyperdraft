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
- 23:10 Late notes reread: 53, none added.
- gfx-1 green; gfx:input: 42 pass, stage-contract fails (frame 24). Probe (scratch probe/contract.ts): replays equal without tracing, 3 edge pixels differ with Playwright tracing on (plate e1's hp bar, the line's edges): compositing changes on the first replay. Fix: plates and line on their own layer (fight.tsx OWN_LAYER, line.tsx willChange); probe equal 3 of 3 with tracing. Test: seen.test "stand on their own layers".
- Stand-ins: Unbending after the painted design (tabard, planted hammer, fits its box), Pay Wagon war wagon (pennants, stack, ram, chests). Spans measured again.
- Art handoff rewritten to run/results/T7/r1/p0/fixer-handoff/: no change.
- Next: gfx, gfx:input, stage sample, gate, cold read.
- 00:05 Late notes reread: 53, none added.
- gfx-2 green; gfx:input-2 green (43 pass, stage contract passes). Gate-1: fails screen.glyphs (75, harness) and screen.pending-choice (110): my sticker-from-page's-turn change made a disabled sticker mid-replay. Reverted to the newest turn; finding 11 left open with that reason; seen.test now holds the sticker live mid-replay.
- Game tests: 486 pass, 2 fail (T7-lookalike-fixture, the base's).
- Cold read run 1: 261 answers on file, 118 lines left. Loops 3 queued after it; then the stage sample, the home's busy reading, the gate, cold read run 2.
- Report drafted at results/T7/r1/p0/fixer.md.
- 00:50 Late notes reread: 53, none added.
- spans tool now fails on a drawing cut by its box: it found the Captain's helm (fixed by the Unbending redraw) and ten props; PERSON_W 220, wagon box 400, Mummer's slapstick in. Spans written again; suite 158/158.
- gfx-3 green (pre-widening); input-3 stopped (stale build). gfx-4 green on the final client; input-4 running; then stage sample, gate-2, cold read 2.
- 01:40 Late notes reread: 53, none added. gfx-4 and input-4 green on one build; gate-3: only screen.glyphs blocks; cold read done (945 on file), list 176. Home at 1024: band 9.7% (under 12.1%), hues 3.59 (under 3.83). Report written.
