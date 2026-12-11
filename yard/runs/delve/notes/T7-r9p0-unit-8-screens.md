# T7 r9 p0 unit-8-screens: notes

- Started 2026-12-11. Lane: yard-trunk-lanes/words (branch yard/delve/T7). Scratch:
  yard-trunk-lanes/delve/scratch/T7/r9/p0/unit-8-screens.
- Late notes read at start: LN1 to LN111. Mine: LN49 (manifest names the screens tool), LN68 (record the voxel
  style's own screens into references.json). Architect's unit "screens": art/screens.ts, game.json,
  references.json, final/voxel/screens/**, final/voxel/scenes/**.
- screens.ts: intro-screen:<n> frames are scenes, photographed whole at the grid into final/<style>/scenes/ as
  intro-<n>-<WxH>.png (no mask), each checked against the page's intro facts (screen drawn, picture, stand-in);
  --out now names the folder holding screens/ and scenes/ (as final/<style>/); one browser, launched inside try;
  measured() reads scenes beside screens (parts screens+outline+scenes as held). tsc -p games/delve/art clean.
- game.json: art.screens = yard/games/delve/art/screens.ts (LN49). readManifest and records.screensOf read it.
- references.json (LN68): record.ts --style-screens style/voxel/screens -> picked.screens 20 files, floor 71.0%;
  --style-scenes final/voxel/panel.intro_meadow + panel.the_door -> picked.scenes, hues at least 2.47;
  --carry-scenes -> accepted.scenes, the first game's 14 (band at most 22.21% at 1024 .. 27.77% at 2560).
  Diff only adds the three blocks. referencesFor("delve") parses it.
- Built the lane's client (pnpm client:build --game delve, 1.6 s) for the proof. Another game's input loop
  (yard-her-acts, playwright --project=input) holds the one browser slot; waiting for it before the proof.
- measured(): a proof of scenes alone reads the scenes folder by itself. tsc clean.
- Proof 1 (architect's command, --tag page:fight --limit 1 --out <scratch>/proof) first failed: "frames hall-8 and
  hall-8-row are both the screen hall-8" (pre-existing: a proof named pictures by compose name or id, and the limit
  was applied after the name check). Fixed: a proof names each picture by its frame id (unique by checkFrames) and
  takes the limit first. Re-run: exit 0, 5 screens + 5 masks, 4 figures each; art check reads the new floor
  (71.0%): the half-ported client (print look) reads 20-23% strong colour, so every screen fails strong colour, and
  6 of 15 figures fail the outline. That is the look unit's port, not the tool.
- Proof 2 (scenes): the lane's rebuild failed on the other units' half-done files (and emptied dist/delve). So the
  template stub was built into scratch (vite --outDir), and a scratch copy of the tool aimed at it composed its 3
  intro screens into scenes/ at two sizes: each matched its tag, stand-ins named, the art check read them as scenes.
  A second run at one size removed the tool's own stale scenes and kept a hand-made file.
- Filed ask T7-browser-slot to harness (no code holds slots.browsers).
- Report written: run/results/T7/r9/p0/unit-8-screens.md. Final late-notes read: LN1 to LN111, nothing new. Done.
