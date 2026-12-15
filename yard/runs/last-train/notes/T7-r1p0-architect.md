# T7 r1 p0 architect: notes

- 2026-12-14: started. Lane: graphics lane of last-train (branch yard/last-train/T7, base e063f71d3). Late notes read at start: LN209..LN387 (56 rows). LN387: start from branch last-train-early-slice head 8134389e3.
- 2026-12-15T05:11:54Z imported the early slice's graphics paths from 8134389e3 by git archive: 116 added, 2 changed (game.json, packet-night-line.md), none deleted.
- Client typecheck against the trunk: one error, `carWords` (the early slice's own words.ts change). Shimmed in client/table.tsx with the face's words and a comment naming ask T7-car-words; tsc clean on client, client/test and art.
- Client unit tests against the trunk: 180 pass, 9 fail. Causes: 4 are the early slice's own gameplay edits not on the trunk (Ear Tag words x2, Coupling Rod place words x2); 5 are T5 r1's gameplay work not on the trunk yet (content/seams.ts: 3 seam tests; foes.ts Drag in its act: 1 beats test; tuned card words: faces.json).
- The early slice's build (commit 40da638f) is served by the play server from the shared git folder's yard/play/last-train/build/: the playable build of LN386.
- Started `pnpm gfx --game last-train` (scratch gfx-1.txt).
- Art handoff written (no handoff before it): run/art-handoff.{json,md}: 156 keys, 138 with a final, 18 with nothing (14 bg.case.* fight places, 4 boss contact poses); 51 finals no key names (Codex's car_* pieces and the three logos: LN375's listing is open, art tables + pose plan pieces, LN357).
- Theatre: /tmp stage note names no Theatre commit for last-train yet (last entry 23:55Z): renderer slot stays open (LN342).
- LN275/LN276 still open on trunk (story.ts: a1-late row 10; Cow Tippers row 2; Rodeo Clowns row 4; Bob Wire). LN357 open (measure_refs.py still in docs research; poses.json has no pieces).
- 2026-12-15T05:19:06Z Filed 13 asks in run/asks.jsonl: the early slice's eleven (T7-early-*), T7-car-words and T7-ear-tag-words (to gameplay), each naming commit 8134389e3.
- 2026-12-15T05:19:27Z pnpm gfx on the imported slice: typechecks, build, shell tests green; 93 frames, 109 pictures, 0 failing; facts 93 frames at 5 sizes, 26 of 26 plants; only the client's 9 tests fail (above). Started the gate (scratch gate-1.txt) to scope the units.
- Gate on this build (scratch gate-1.txt): gates failing screen.clipping (13: Ash Hopper's words on the crate and shed at 1024/1280; Cowcatcher's name cut in the hand at 1024), screen.figure-size (35: blow frames of a1_gate, a1_inspector, a2_gang, tallest 18.2-20.5% under 20.8%), screen.resize-sweep (no gfx:input yet); band art.screens fails (chart, home, fights' hues vs the first game's carried anchor; intro scenes); scene-shown examined 0 (no act seams in the trunk's content); every other gate passes.
- Manifest: lanes.graphics widened to bible/story.ts and test/story.test.ts (LN275, LN276); art.screens names art/screens.ts (the gate remakes screens of the build). Parsed clean by core's parseManifest.
- stage-sample.ts on this build: layout and turn real; multi-target and multi-hit 'none' (first fight only): ask T7-sample-reach filed; the early slice's own sample kept beside it as stage-sample-early-slice.json.
- shape.tsx header now names this report as the contract page and the two rules (content-relative tests; waiting tests named by ask).
- 2026-12-15T05:26:49Z Report written: run/results/T7/r1/p0/architect.md (five units: story, look, fight, pages, frames; the integrator's list). Late notes at last read: 56 rows, LN209 to LN387, unchanged.
