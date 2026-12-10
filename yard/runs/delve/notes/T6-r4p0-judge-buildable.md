# T6 r4 p0 judge-buildable: notes

Lens: can each draft be built in this engine and proved by its checks.

- Start. Lane: yard-trunk-lanes/graphics. Late notes read: LN1 to LN60.
- Drafts read: draft-1 (the built world), draft-2 (the Diorama), draft-codex (Fernlight). All three are built by the built route; none spent the image plan.
- Opened every composed screen: draft-1 20 (built and figures strengths, 2560x1440 and 1024x768), draft-2 10, draft-codex 30 (three sizes, two strengths). Large built screens one by one; the lesser strengths and 1440x900 in sheets I tiled in the scratchpad.
- By eye: draft-1 clearest figures, client-like layout (plates, course with laid cards, Work, hand); draft-2 richest ground, own layout (laid cards float over the course, hand in a tray); draft-codex muted, Wren unreadable (limbs and face merge), its two strengths differ only in a header band, laid cards drawn as text chips.
- `pnpm yard art check <screens> --game delve`: all three PASS (screens, outline). Thin margins: draft-1 caves 11.9% of 12.1% at 1024 and 10.4% of 10.7% at 2560, weakest outline 15.8 of 14.5; draft-2 10.5% of 10.7%, outline 22.0; draft-codex old-country 3.84 hues of 3.83, kings-stair 10.6% of 10.7%, outline 14.0% under of 14.6%.
- Same check on finals: all three pass hue, vibrancy, busyness, consistency, built; fail only coverage (a style draft's). Codex least-moved pose 6.6% (line 5.0%).
- `pnpm art:build --game delve <draft> --raw <scratch> --out <scratch>`: all three render from nothing (41, 33, 46 pictures in 43 s, 45 s, 69 s at -j 2) and every final is byte-identical to the draft's. Codex: 4 plates not the catalog's shape, 2 busts touch the canvas edge (warnings).
- No draft changed a file outside its own three paths (git status in the lane).
- Catalog note for all three: the catalog plans places as bg.case.delve_fight_N and no draft names a place that way.
- Late notes re-read before this append: still LN1 to LN60.
- Engine facts read in the lane: the shell's stage takes a backdrop as a picture or a drawing (packages/shell/src/game.ts StageTable.backdrop); a picture covers the stage rect and stands on its foot (stage/backdrop.ts). Delve's stage rect ends 8 px under the feet (client/table.tsx line 201). The shell draws a contact shadow under every figure (stage/actors.ts) and shows a recover pose and any named pose a beat asks for (director.ts). The slice's composed screens are photographs of the real client (games/delve/art/screens.ts), so a draft's composer is a mock.
- draft-1: composer ports fightLayout; place rendered per screen size by compose/render.ts through look.ts renderScene, not the bg plate; course tiles in tiles/ are outside art:build (41 finals, no tile); plates 1672x941 with the floor near the foot (fits today's stage rect); King's intent chip tucks under the run bar at both sizes; keys player, villain, smith (coverage still wants delve_stowe); references.voxel.json in the check's shape, all three casts pass against it.
- draft-2: composer crops one 16:9 plate a place (raw 2560x1440, deep floor plane), own furniture layout in a 1440-high design scaled down (status chip numbers about 8 px at 1024x768); fights show two foes and one told; keys player, smith, delve_stowe; own test passes by reading (not run: reads only, but left alone).
- draft-codex: plates 1800x900 and 1800x940 (off the catalog's shape, 4 warnings), busts touch the canvas edge (2 warnings), keyline outer 0.16 voxel and no inner line; hero key wren, bystander keld; course drawn as text chips; six poses a fighter.
- Rank through my lens: draft-1, draft-2, draft-codex. Writing the report.
- draft-1's poses.json names `built` where parsePosePlan wants `painted`, and lists defeat both for figures and under code: the reader throws on both.
- Report written: run/results/T6/r4/p0/judge-buildable.md. Late notes at the last read: LN1 to LN60. Nothing left open of mine.
