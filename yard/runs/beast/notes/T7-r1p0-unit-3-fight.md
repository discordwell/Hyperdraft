# T7 r1 p0: unit-3-fight notes

Unit "fight" of the architect's plan. Paths: `games/beast/client/table.tsx`, `fight.tsx`, `pen.tsx`, `gestures.tsx`,
`test/fight.test.tsx`. Lane: `yard-trunk-lanes/graphics`. Scratch: `yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-3-fight`.

- Read worker.md, the brief, the architect's report, late notes LN6 to LN44 (start).
- table.tsx written (layout, scene, hand, faces, plates, intents). framedOf moved here; sceneOf reads DRESS lazily; sceneWith(dress) for views.
- pen.tsx, fight.tsx, gestures.tsx written; tsc clean on my files. The dress unit's Dress has `endTurn` (disc drawing, inside the control, 44px: I scale it to the disc spot) and `byEndTurn` (the joke, beside, outside): wired so.
- Cycle: dress.tsx imports BAR_H from table.tsx at module init, so table.tsx must not import dress.tsx (TDZ crash when table loads first). table.tsx keeps a stage-dress slot (`stageDress`) that fight.tsx fills with DRESS on load; `sceneOf` reads it; `sceneWith(dress)` for an explicit dress.
- Asks for the report: PenView `cellsShut` (heads, days per cell) for the cage tally; PenTurn `played` (uids out this turn) for the played pile's count.
- Intent chips and status glyphs aligned with the frames unit's facts (held thing: rattle chip in the intent row; grit -> "counted").
- test/fight.test.tsx: 30 tests green (layout at 5 sizes x dressed/undressed, figure size, gestures on two turns, pen numbers, disc, door switch, caged from a save, one window, load order).
- Built into scratch (vite --outDir scratch/dist) and shot frames at 1024x768 and 1440x900: page renders; caged moth drawn idle on frozen pages only. Cause: shell director.snap() resets every rig to rest pose. Filed ask T7-snap-down (harness).
- Layout: pen column 312 (plate on top; door switch + hits left; disc + label centre; the dress joke over the disc with its arrow down; undo right); HAND_X 80, so a hand of five stands side by side at 1024x768 in the video's window (tested at every size).
- Things sized by art.tsx figureScale beside the Beast (moth 0.56, eyes 0.81, boss 1.01), clamped under the caption.
- Previews: one-play cards preview on hover; an aimed card shows each target's own preview on its plate until a thing is chosen.
- M3/M5/S21 shown where the module unit's PenView gives them (shutKeepsBars, barsNext/pushNext/cutNext/rattleNext, burstsSoFar), read defensively.
- Words: "press" taken out of player strings (understood cold). Colour lint: my files clean; dress.tsx and test/dress.test.tsx fail it (dress unit's).
- 36 tests green; tsc client and test projects clean on my files.
- Report written: run/results/T7/r1/p0/unit-3-fight.md. Late notes at last read: LN6..LN44.
