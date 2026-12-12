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
