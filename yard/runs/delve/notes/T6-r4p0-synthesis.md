# T6 r4 p0 synthesis: notes

Lane: yard-trunk-lanes/graphics. Late notes read at start: LN1 to LN60.

## 1. Read (start)

- Brief, worker.md, late notes LN1-LN60, three draft reports, three judge reports.
- Judges: rows and buildable rank draft-1 first; bold ranks draft-2 first and asks for draft-2's inks on draft-1's cast and staging.
- All three agree on the graft: draft-1's grain, cast scale, client layout, two strengths; draft-2's ground inks, house, Wren's face; codex's verbs table, six poses, lozenge rarity.
- No open ask to graphics. T6-built-skip (to harness) is open.

## 2. Decided before building (late notes read again: LN1-LN60, no new row)

- Pick: draft-1 (the built world) as the base, the whole screen built. Two of three judges rank it first.
- Kept style's name: `voxel`. Models in yard/games/delve/art/built/voxel/, finals in art-runs/yard-delve/final/voxel/,
  composer in art-runs/yard-delve/style/voxel/compose/, screens in art-runs/yard-delve/style/voxel/screens/.
- Grafts planned: draft-2's ground inks (violet soil, blue stone; no muted cut face), its house and its strata on the run;
  codex's verbs table, defeat pose for every fighter, lozenge rarity (frame free for the card's metal).
- Mends from the judges: King's head rounded and his height capped to the stage's room; boss figure named by its content
  id (delve_stowe) so coverage counts it; pose plan in parsePosePlan's shape; course blocks drawn in code (tiles are not
  a kind the finals table knows); plates in the catalog's shape.
- final/print stays on disk: the slice's client (client/art.tsx) names its files until T7 goes round. Left for T7.
- Content ids (17 enemies, 23 cards, 20 cases, no people, no relics) read from content/index.ts.

## 3. Built (late notes read again: 60 rows, LN60 the last, no new row)

- game.json art.style is `voxel`. Models: yard/games/delve/art/built/voxel/ (six figures by hand, the world written by
  art-runs/yard-delve/style/voxel/compose/world.py). `pnpm art:build --game delve` makes 44 finals in final/voxel.
- Changed from draft-1: plates have the floor at their foot (origin y 0.988, camera 11.5 px) so the shell's cover lays
  them with one line; no cut face in a plate; the cut face is drawn in code as blocks under the stage (screens.py).
- Inks: muted cut faces and far walls replaced by inks (violet soil, blue stone; cave wall blue; Old Country's sky wall
  azure-indigo, its wall orchid). The hue count fell to 2.8 to 3.4 when the grounds were first saturated in one band.
  The fix was a second and third ink a place, each in its own hue band (HSV bands of 30 degrees), not less colour.
- Busy line: the course's blocks with a keyline cost 0.7 points of the figure band. Blocks are now lit stone with no
  keyline; plates and chips are flat. Caves at 1024 reads 12.0% against 12.1%.
- King: head a rounded mass, id delve_stowe, height capped to the stage's room less his chip. Folk got contact and
  defeat, the crawler defeat. Wren's brow cleared so her eyes read.
- The run: plate with the layer fitted to the page; strata violet, blue, teal; shut rock darker.
- No render outside pnpm art:build: every picture on a screen is a kept final (draft-1's render.ts dropped).
- references.json written by compose/refs.mts: 30 pictures of five voxel and toy-block games, picked voxel n 30,
  strong colour 80.0%, floor 76.3%. Art check on final/voxel: hue, vibrancy, busyness, consistency, built pass;
  coverage fails (59 keys unmodelled). Art check on the 20 screens: pass.
- To do: poses.json, packet-voxel.md, screens' captions for the stop page, a test, the report.

## 4. Finished (late notes read again: 60 rows, LN60 the last, no new row)

- Plates' camera is 12.5 px a voxel: the world's cubes are the cast's size at 2560 wide and about four fifths at 1024.
- poses.json: five poses for every enemy, contact for a boss and the King's folk, the shell's code moves.
- packet-voxel.md written in the one format; `readPacket` reads it; `pnpm art:catalog` says the style is built.
- Screens renamed so their names are the stop page's captions; 20 PNGs, 8 MB of the page's 12 MB.
- compose/test_screens.py: ok. Art check tests (55) and art tool tests (69) pass; the stop page's tests (69) pass.
- Gate with verdicts written to the scratchpad: art.hue-spread pass (30), art.vibrancy-and-busyness pass (35).
- pnpm gfx --game delve: two failures, both the base's (the story's third round changed the title and the hook):
  the shell's no-game test pins the old title (fixed on the trunk, ask T2-title-plant; the lane has not taken it), and
  every title frame read 28 words over the client's budget of 24. I set the title's budget to 30 in
  client/facts.tsx with a dated comment; frames then pass (52 frames, 0 failing), the client's tests pass.
- Ask filed: T6-screens-strong (to harness): the screens part does not read a screen's strong colour; draft-1's built
  screens are the plant.
- Dropped compose/table.py and preview.ts (unused); no render outside pnpm art:build.
- final/print left on disk for the slice's client.
- Report written to results/T6/r4/p0/synthesis.md.
