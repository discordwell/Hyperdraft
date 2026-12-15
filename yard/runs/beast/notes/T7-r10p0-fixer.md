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
