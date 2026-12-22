# Figures: skin/pool/riders.ts (pilotfish remora anglers_mate tongue_louse pearlfish fire_urchin cloak_anemone)
- My tool (not in the repo): /tmp/fig-riders/tools/{sheet.ts,big.sh}, copied from the fish maker's.
- Plan. pilotfish: C-start, then a dart that leaves its bands behind. remora: upside down on its sucker, claps the sucker forward. anglers_mate: head down, bites, body whips round the bite.
  tongue_louse: sits up like a jockey, folds over like a hand. pearlfish: tail arched over its head, lashes tail first. fire_urchin: flat disc, all spines swing to the foe. cloak_anemone: cape of folds with spots, shoots pink threads.
## State
- started 2026-12-22, first draft of all seven being written
- 2026-12-22 06:55: all seven stand and the first version is committed. render.ts does not build on this branch (mechanics/fall/index.ts imports say.ts, which is not here): my tool draws the same 1024 px pictures (`tools/big.sh <keys>`), and `sheet.ts <out> ride <keys>` puts guests on hosts.
- cloak_anemone is one living surface (`cloth`), redrawn in place each frame; the others are joints. Next: big pictures of the rest, aboard view, tests, polish.
- 2026-12-22: all seven finished and committed (last: the cloak as one living cloth). Fight geometry with the ink: 4,600 to 13,500 triangles, 12 to 46 meshes; posing costs 0.08 ms a frame for the cloak, under 0.01 ms for the rest. Each returns to the same rest after every posture; no part lies over an eye (skin.test.ts's rule, run in my own tool, since that test and render.ts do not load on this branch).
- Nothing open.
- 2026-12-22 07:13: mending after the blind look. fire_urchin: each tuft of spines its own joint with its foot inside the shell. cloak_anemone: anew, wrapped round a whelk shell with a flower of arms (it read as a jellyfish). pearlfish, remora: one continuous skin over the links (cloth). pilotfish: a real bend in the attack. Before pictures: /tmp/fig-riders/before*. Edits by /tmp/fig-riders/tools/m*.py
- 2026-12-22 07:19: mended and committed c35558f8e: fire_urchin, cloak_anemone, pearlfish, remora, pilotfish. tongue_louse and anglers_mate untouched (pictures byte for byte the same). Cloth costs about 0.1 ms a frame each for remora, pearlfish, cloak. Tool gained flat.sh (big flat drawing). Nothing open.
