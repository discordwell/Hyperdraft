# T7 r9 p0 unit-4-look: notes

- Started 2026-12-11. Lane: yard-trunk-lanes/words (yard/). Unit paths: client/art.tsx, client/skin.tsx, client/glyphs.tsx,
  client/test/look.test.tsx, docs/yard/delve/style/packet-voxel.md.
- Scratch: yard-trunk-lanes/delve/scratch/T7/r9/p0/unit-4-look.
- Late notes read at start: LN1 to LN111.
- Read: architect report, shape.tsx, my 5 files, packet-voxel.md, compose/screens.py (furniture inks, GROUND strata,
  block and vein), the voxel finals (44 webp, named by content id), the shell's StageTable/ArtTable/Skin, director
  pose use (recover after hit, defeat pose, contact), the wired check (client loaded via vite runnerImport, so
  import.meta.glob works in build, vitest and node tools).
- Plan: skin = voxel inks (no near-black, nothing in red/orange band at C*>=20), keep ink names others read (key, paper,
  azure, roseLight, gemLight, slateLight) and add --game-metal-<tier>, --game-<place>-under; art = FINALS by glob,
  plates as backdrops (look.backdrop -> bg/<plate> key), panel/relic/run stand-ins, cube-built figure stand-ins,
  code cubes for course/built/rings, cutFace(place, block) export for the strata (fight wires it: request);
  glyphs redrawn per packet 8; test rewritten.
- Wrote skin.tsx (voxel inks, id "voxel", fonts Arial Rounded MT Bold display with ROUND overrides + Avenir Next body,
  --game-metal-*, --game-<place>-under/course/lip/sky), glyphs.tsx (all 57 names, packet 8 intents), art.tsx (FINALS by
  import.meta.glob: vite already types it; plates as backdrops via look.backdrop -> bg/meadow/night etc.; ALIAS bg/run;
  cube stand-ins per family grid; built kinds; rings with part arcs; cutFace(place, block) export). hallSun, FLOOR_PX,
  materialOfMetal and PLACE_MATERIAL removed (no code-drawn room or sun now). tsc -p client: clean.
- Next: look.test.tsx, then run it, then the packet's catalog proof and packet lines.
- look.test.tsx written (30 tests); first run green. Looked at every drawing by eye (Quick Look sheets in scratch):
  vein redrawn in its metal with a keyline and shadow (lake-iron vanished on the Stair's teal), temper wheel keyed,
  Digger's eyes shut. Built unit's batch landed mid-run (59 finals: intro_dusk, intro_night, tor, thaw): glob served
  them; added tor 0.783 and thaw 1.253 aspects. Colour lint (packages/shell theme.test) green. tsc both projects clean.
- Late notes re-read: LN1 to LN111, nothing new.
- Next: packet-voxel.md furniture lines, report.
- Packet: section 8 gains "What the slice's client adds"; the intro line now says the client draws this packet.
  Catalog proof: scratch packet-proof.log (style voxel, packet-voxel.md, recipe voxel) and the look test's packet case.
- Scratch vite build of art.tsx: 57 finals emitted hashed, the bundle names them (glob proven in a build).
- Filed ask T7-card-metal (to harness): the shell strokes an uncommon/rare face in its rarity ink over --card-frame.
- Writing the report.
- Planted LN108 fault (light-room drawn as lamp): 3 of 30 fail; restored: 30 of 30.
- Report written: run/results/T7/r9/p0/unit-4-look.md. Final late-notes read: LN1 to LN111, nothing new. Done.
