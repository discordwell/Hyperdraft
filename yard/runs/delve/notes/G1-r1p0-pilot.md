# G1 r1 p0 pilot: notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/words (delve graphics, branch yard/delve/G1, clean at start, head 28b40f2dc).
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/G1/r1/p0/pilot
- Style is `voxel`, a built style (LN48): modelled, not painted; no image tool.
- Late notes read at start: LN1..LN145 (as listed in brief). Rows placed at G1: LN47, LN69. LN22 (placed G3) says G1 makes the whole recurring cast and every boss.

## 1. Start state (late notes re-read: LN1..LN145, nothing new)
- Gate at start passes (9 of 9 checks) on T7's finals: 73 finals, 11 figures (Act 1 whole, King, King's folk, crawler, Keld idle only).
- LN69: `paths.py fix ../art-runs/yard-delve`: 159 files, 0 changed (T7 fixed them).
- Art check on finals: only coverage fails, 61 keys: 8 enemy kinds of Acts 2-3 in 41 poses (stand-ins), 20 fight places `bg.case.delve_fight_N`.
- Missing for this stage: the Mason (boss, LN22), Tansy, Marl (recurring cast, LN22), Act 1's close and Act 3's ending pictures (LN47; Act 2's `panel.the_door` exists), the packet in yard/games/delve/style, tables.ts, subjects.
- The shell shows no bust and no act-close panel; content has no people; ask T7-act-seam (to gameplay) already holds the seam's scenes.
- Scratch preview tool: tools/preview.ts (the route's own renderer), tools/sheet.py.

## 2. The Mason (delve_maren)
- figures/delve_maren.vox: hunched mauve-stone giant (own colours masonstone/deep/pale, magenta band), King's green apron, square cap, hod of kstair blocks, long iron bar with a blade (the spear). Six poses. Bar shortened so idle reaches no lower than the feet; contact thrust level at chest.

## 3. The people and the closes (late notes re-read: no new rows)
- figures/trader.vox (Tansy): tall, lilac straw hat, azure coat, rose sash, peddler's pack, lantern on a pole in the far hand; brown skin (own colours tanskin etc., chroma under the saturated line). Idle only.
- figures/surveyor.vox (Marl): small, stooped, bald with white fringe and moustache, spectacles, jade patched coat, lamp held out, banded rod. Idle only.
- scenes/bust.{smith,trader,surveyor}.scene: each face is its figure's own head, close (camera turn -48 for a figure faced left).
- props/close_panels.py writes props/panel_rubble.vox (intro valley at dawn, hole widened to 5x3 and open to below the meadow, its walls shutstone, the Tor's blocks heaped) and props/roof_course.vox (the roof's last course).
- scenes/panel.rubble.scene (Act 1's close: Wren and Marl at the hole, the Tor's defeat pose on the shelf) and scenes/panel.the_last_block.scene (the ending: Wren on the finished roof, Keld, Marl, Tansy at the door). Act 2's close is T7's panel.the_door.
- Decision: people go in the tables' `cast` (char.<id>.idle, as Keld already is) plus `people` without a figure (bust.<id>), so no person has two figure files.

## 4. Acts 2 and 3's foes (late notes re-read: 131 rows, no new)
- delve_eel (violet, coiled tail, reared neck, hinged jaw), delve_shell (pale spiral shell with violet bands, azure body, violet pincers, eye stalks), delve_watch (the Mason's mauve stone, iron helm, violet tabard, stair-block shield on the near arm, hooked pike with a lamp in the far hand), delve_serpent (azure, two arched humps, violet frill with rose tips, horns), delve_tender (slate-blue stone, green smock and hood, hammer, tongs, glowing mortar bucket), delve_tender2 (the elder: rose hood, iron shoulders, a yoke of two buckets, bluesilver hammer), delve_hungry (deep teal, long dragging arms, huge pale eyes, eaten lights through its ribs that go out at defeat). Five poses each.
- Fixes found by looking: serpent's humps were full rings standing on the ground (carved below the shore); serpent first painted mustard, Wren's own coat hue, recoloured azure; Watch's pike hid its face (moved to the far hand) and its fallen shield reached 2 voxels under its feet (lifted); Mender's hammer hung upside down in the wind-up.

## 5. Tables, packet, build, check (late notes re-read: 136 rows; LN146 to LN150 are A3's and a question, not mine)
- yard/games/delve/style/packet-voxel.md: the style stage's packet copied whole and amended (section 5's new cast table, the people's faces, the closes, stage lines for Acts 1 to 3, the plates' picture closing, character colours). The catalog now reads it first (client look test changed to say so, and to read the stage lines).
- yard/games/delve/art/tables.ts (`art`): cast (17 foes, Wren, Keld, Tansy, Marl), people (three faces), places (the five built plates), panels (six). subjects/cards.json (23 briefs), relics.json (the kit's five; content has no relics, so they count as unknown).
- `pnpm art:catalog --game delve --plan`: figure 100, face 3, card 23, place 5 made + 20 waiting (the fights' own plates, G3's), panel 6, sheet 21; built, so no jobs and nothing from the image plan.
- `pnpm art:build --game delve`: 48 rendered (336 s), then 6 (the Mason's bar shortened so the King stays the tallest: Mason 0.659 of the stage against the King's 0.729). 121 finals. Warnings: the three busts touch their canvas's foot (a bust is cut at the chest).
- Opened every render (scratch view/finals-a2.png, finals-a3.png).
- `pnpm yard art check` on the finals: hue (red+orange 1.1%), vibrancy (chroma 33.5, strong 83.7%), busyness, consistency (100 figures), built (100 on baselines, 210 pairs, 0 faults) pass; coverage fails on the 20 fight plates only (was 61); likeness lists bust/trader ~ char/smith 0.488 for a reader (Tansy and Keld: different skin, hair and hat).
- client/art.tsx FINAL_ASPECT: ten new aspects measured on the idles (alpha over 16). client/test/look.test.tsx: the stand-in test reads every foe's stand-in (none is missing now); new test: every foe of every act drawn from its final in its plan's poses.
- client/shape.tsx COMPOSED + facts.tsx: seven compose frames for the new cast's fights (11, 12, 13, 14, 17, 18, 19).
- Asks filed: G1-story-pictures (gameplay: story.pictures), G1-seam-pictures (gameplay: the closes' keys for T7-act-seam).

## 6. Screens (late notes re-read: 136 rows, no new)
- `pnpm gfx --game delve`: green in 305 s (71 frames, client tests and typecheck pass, 26 of 26 plants shown).
- First `node games/delve/art/screens.ts`: 60 screens and 15 scenes. Outline: 157 figures on 60 screens, the weakest 21.0, 0 out. Scenes pass. Screens: 7 of 60 under the hue line 3.83: stair-serpent at all five widths (3.50 to 3.63: the azure serpent adds no hue the Stair lacks), stair-mason 1280 (3.74), stair-watch 1280 (3.77).
- Fix at the cause, the packet's own rule (the cast takes inks its ground does not): serpent rose (#e0709e), Mason's and watch's mauve stronger (#b064b4). Rebuilt (16 rendered), then `pnpm client:build --game delve` (the screens serve the built client, which bundles the finals) and the screens again.
- Second compose (serpent rose, Mason and watch stronger): 3 of 60 out, all at 1280x720 (serpent 3.76, Mason 3.80, watch 3.79).
- Serpent scaled 1.15 (height 0.701, under the King's 0.729), Mason's and watch's mauve lighter, watch's tabard rose: still 3.75, 3.81, 3.80. The stage holds a large foe smaller on a short 16:9 screen, so a figure's size and colour move the count little; the deep teal under the hand fills the screen.
- Tried and reverted: the plate's stair in palette violet (world.py): under the teal fog and blue light it reads blue band, the plate's hues 2.09 -> 2.10. world.py and caves_ground.vox are back as they were.
- Fix taken: client/skin.tsx GROUND.salt strata gains one row of the Old Country's violet (#6A4CB4, already the hall's stratum ink) under the caves' green stone; packet section 4 says so. Look test 33 of 33. Client rebuilt, screens composed again.
- Third compose: 0 of 60 out; Stair screens 4.30 to 4.74 at 1280. Serpent aspect re-measured 1.12 (art.tsx).
- `pnpm gfx --game delve` green again (423 s). The art tools' catalog and finals tests: one failure under load while gfx ran, passed alone (25 of 25).
- Gate `pnpm yard check --stage G1 --game delve --record`: built the client from this tree, composed the screens again (42 s), 9 of 9 pass.

## 7. End (late notes re-read: 136 rows, none new since LN150)
- Report: run/results/G1/r1/p0/pilot.md. Left: the 20 fights' plates (G3). Asks: G1-story-pictures, G1-seam-pictures.
