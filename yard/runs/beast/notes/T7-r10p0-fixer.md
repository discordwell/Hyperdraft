# T7 r10 p0 fixer notes

- Start. Lane `yard-trunk-lanes/graphics` at `5d98ae013` (integrator-cold-read). Late notes read: 115 rows, LN6 to LN383.
- Findings to take (verifier, worst first): (1) fallen re-laid mid-turn, body over a caged thing's plate; (2) bodies in the
  open cage and under the moths (2D and 3D); (3) clipping "SURPRISE!+" on the shop deck row; (4) hand-veiled pick-hundred
  1024; (5) 13 breaks no test catches; (6) cold-read list (57 not passed).
- Asks T3-cage-screen, T3-noise-count: already closed by the integrator (checked).
- Fallen (findings 1, 2): fallen.tsx now lays on the fight's whole floor (every home + intent chips, him, camera, the
  open cage at its largest = keep-out), rows up the floor 0.1..0.4 of his height, smaller further back; ranks clear near
  spot, clear anywhere, else >= SEEN_LEAST (0.5) in sight; else not laid. Carried to other sizes by share + depth
  (`fallenCarried`, out of the cage). Probe (scratch floor-*.jsonl): at 1440 SEEN_LEAST .6/.5/.4/.3 lays 36/47/61 of 125;
  0.5 chosen. Rooms of three tall things (drain, chairs, barricade, crates, lockers, coat rack, mirror) lay none.
- hand-veiled: peekOf in fight.tsx: a narrow aimed card is not peeked (only spines when aimed). Test hand.test.tsx.
- clipping: measured in browser (scratch measure.ts): "Surprise!" upgraded at 96 px, step 1 (15 px): scrollWidth 74 vs
  clientWidth 73 (Card.tsx fit allows +1), walker sidesPast 1.44 > 1 -> cut. Shell's/harness's: ask T7-name-slack.
- 13 breaks: tests added (cage, fight, run-pages, dress); my mutate.py kills all 13 + 4 of mine (scratch mutants/).
- Asks filed: T7-name-slack (harness: Card fit vs walker on name cut), T7-choice-words (harness: protocol "put on top X").
- Cold read: prices apart from names (views.tsx Price unseen ", for "; Sleep +11), shortLine shorter; test in run-pages.
- Client suite: 273/274, sweep-sample timed out under load 55-79; alone it passes. Next: pnpm gfx (gfx-1.log).
- Late notes re-read: 118 rows now (LN384, LN385, LN386 new: owner, placed T3/T5/T3: keep builds, gates hold only for
  unplayable, keep the last playable build served). None placed at T7; read as how to weigh open items (no build thrown
  away; findings left get this one fix round and are carried with their asks).
- gfx-1 running (waits on the machine's browser slot behind other games' loops).
- gfx-1 (build of this tree): typechecks, shell tests, client suite (226 s) pass; frames 1 of 120 fail, fight-hand-7
  at 1440 (the two five-word names, T7-name-five), as the integrator's; facts 26/26 plants. Next: look at the fallen.
- Shots (scratch shots-after, both stages, 1440 and 1024): bodies out of the cage, at the back row over the moths in
  3D and 2D; pick-hundred at 1024 shows A Hundred Days whole in its slot. The frozen 2D fallback draws a wide stand-in
  at half its height's width (bodies ~40 px), pre-existing in the shell: ask T7-standin-wide (harness).
- Next: gfx:input (input-1.log).
