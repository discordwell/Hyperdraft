# T7 r10 p0 architect: notes

- 2026-12-15 start. Lane: yard-trunk-lanes/graphics. Scratch: the stage scratch for T7/r10/p0/architect.
- No notes file before this one. r9 (look-fix) was orphaned when the owner sent the run back to T1/T3; its lane work stays on the lane branch. r10 carries an older patch (run/results/T7/r10/carried.md: T7 r8 records, 27 art files).
- Read: late-notes (115 rows LN6..LN383), brief, harness-X5 recipe, combo-plan (Beast section), r1 architect report, r8 premise.
- Findings so far:
  - The trunk (lane at 51f0d2431) holds no beast client: the combo join (a8e760e0b) dropped all 37 v0.5 client files because 14 import the pen. game.json names no client. art/screens.ts and the readers were dropped too.
  - The v0.5 client stays at d6710594b (release pin, tag beast-v0.5). skin/{world,cast,theatre} are pen-free (LN367 says take them).
  - The cage module (mechanics/cage) is on trunk; CageView in words.ts. T5's lane (yard/beast/T5) is ahead: CageView.chalk, DoorForecast.holdOff/takes, IdleWhy, content/intro.ts (core Content.intro). Client must follow the module's types, not copy them.
  - Carried patch (LN383): 27 composed pngs/json of the pen-era page. Plan: drop whole (the page they show no longer exists; the round composes its own).
- Art handoff written: run/art-handoff.{json,md} (pnpm art:handoff --game beast --out run/): 176 keys, 46 with a final, 130 with nothing; no handoff before it.
- Recipe steps 1-3 done in the lane: template copied to games/beast/client, game.json names the client, tsc clean on client and client/test.
- Wrote client/shape.tsx (the cage contract), client/test/shape.test.tsx (3 pass), vitest alias adds three, intro.ts falls back to round 1's screens while the trunk's pack has no content.intro (so the copy loads).
- Copied template on beast's pack: frames.test fails only on "rest" (beast's Rest is an either-kind stop): the frames unit's.
- Decisions: no door staging (two pack ends, each a control); carried patch dropped whole; v0.5 finals (21 added, 9 changed, manifest, tables, catalog) restored by the look unit from d6710594b; fallen data in games/beast/art/fallen.ts.
- Report written: run/results/T7/r10/p0/architect.md (12 units, 10 decisions). Late notes at the last read: 115 rows, LN6..LN383, unchanged since the start.
- Open: CageView.chalk not on the trunk's module (T5 lane). Left: every unit, recipe steps 4-9, screens, stage sample, handoff again, gate, cold read, lookers.
