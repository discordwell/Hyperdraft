# Notes: figures, skin/pool/claws.ts (branch pelagic/figures)
- My sheet tool (not in the repo): `node /tmp/fig-claws/tool/sheet.ts <out> sheet:<id>:<act> strip:<id>:<act>:attack|hit wall:<name>:<ids> ink:<name>:<ids> count:<ids>`, run from yard/. It draws a figure as the fight does (makeCast, low detail, board/size.ts size).
- Traps: in render.ts pictures anything further back than z = -260/scale hides behind the ink hull; a fish's size in the fight comes from its idle box's area, so long thin feelers shrink the animal; ink round thin parts is 3.5 px at fight size, so close thin parts fuse; coil and strike overlap; the fight never sets `sink` (a dead one is turned over and paled), only pictures do.
## Done (all seven, last commit 4485c781b on pelagic/figures, not pushed)
- cleaner_shrimp, king_crab, barrel_shrimp, yeti_crab, trench_amphipod, snapping_shrimp, deep_mantis_shrimp: looked at in idle, coil, strike, hit, dead, sink, flat and at fight size on the three waters; skin.test.ts passes (9).
- Geometry in the fight, ink hull included: 7,100 to 15,500 triangles, 25 to 48 meshes (the older figures: 3,300 to 19,000 and 6 to 60).
## For a shared file, none of it needed now
- profile.ts draws opaque shapes only, so the barrel's clear wall shows on cards as rims and edge lines without a tint.
- sculpt.ts `outlineHull` puts the ink at a fixed depth in the 1024 px pictures, and hides parts far behind it; the mantis shrimp steps forward for that.
## Second pass, after a stranger looked (done)
- yeti_crab: golden hair (its own colour beside hairy_crab), near arm flung ahead and far arm high in the strike, slivers on the shell gone. king_crab: loose spike set in the palm, small arm rooted in the shell; the dark smudge at the claw was the pictures' ink plane, so the whole crab stands at z = 34. cleaner_shrimp: tail of six links, straight in the strike, balled up at a hit; feelers swept back.
- trench_amphipod grabs with hooked front legs; deep_mantis_shrimp's streaks stop short of bigger clubs; snapping_shrimp's lower finger grows from the palm. `limb` gives every arm and leg a round root.
- Left: barrel_shrimp's design (no fault named). skin.test.ts: 8 of 9 pass, the failure is wreckfish (fish.ts, another maker's).
## Next
nothing
