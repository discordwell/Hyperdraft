# T7 r1 p0: unit-2-engine (the engine unit) notes

- Started 2026-12-11. Late notes read: LN6 to LN44. Lane: yard-trunk-lanes/graphics. Scratch: yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-2-engine.
- My paths: games/beast/client/engine.tsx, turn.tsx, slice.tsx, test/engine.test.tsx.
- Wrote turn.tsx (waits, menuOf, inForce, planOf, previewsOf, turnFrom, turnOf), engine.tsx, slice.tsx. tsc clean on my three files; other files still import the template's types from engine.tsx (theirs to move to shape.tsx).
- Decision: the door persists through the turn's plays (normalized to "hold" when the pen stops offering it); the press and leaving the turn set it back to "hold". The architect's text said every non-door step resets it: a trap (set Shut, play a card, the press holds). Ask the integrator to update shape.tsx's BeastState comment.
- Found: a door step left core's row scenes standing (core passes them only in its own step), so a door step after the scene panel would show it again (onStep resets scene to 0). Mend: a door step passes the row scenes (setDoor). Needs a regression test.
- pack.route simulates through stepOf, so a door step is put before a press whose door is not in force as the keys before it leave it; a door the pen does not offer is pressed as the door in force.
- Late notes re-read: LN6 to LN44, no new rows.
- test/engine.test.tsx: 16 tests, passing, on the lane as the module unit's mends stand now. Both regression tests (door kept through a play; door step passes row scenes) fail with their fix taken out (checked, then restored).
- engine.observe: about 2 ms a step on average, 9 ms at most, over three t2 runs (335 steps).
- Late notes re-read before the report: LN6 to LN44, no new rows. Writing the report.
- Report written: runs/beast/results/T7/r1/p0/unit-2-engine.md. Late notes at last read: LN6 to LN44.
