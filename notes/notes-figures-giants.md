# Figures: skin/pool/giants.ts (black_swallower ocean_sunfish giant_oarfish greenland_shark megamouth sixgill_shark whiptail_gulper)

- render.ts does not build at this head (mechanics/fall imports say.ts, rival.ts, cardop.ts, ink/bill.ts, which are not on this branch). Look tool outside the repo instead:
  `/tmp/fig-giants/tools/big.sh <key>...` = the renderer's 1024 px idle/attack/hit with small copies (POSES=, SIZE=) -> /tmp/fig-giants/s/big.png
  `/tmp/fig-giants/tools/look.sh <key>...` = the fight's look, every posture, flat drawing -> /tmp/fig-giants/s/<key>.png
  `node /tmp/fig-giants/tools/sheet.ts /tmp/fig-giants/s shapes [keys]`, `... sound <keys>` (from the yard folder)
- Strikes: swallower gapes and swells; sunfish cartwheels its fin down; oarfish rears and lances, hit drops a piece of tail; greenland bites and rolls; megamouth balloons its lips; sixgill snaps up from below; whiptail hangs its own tail light before its mouth, then the tail whips straight and the jaws clap.

## Done
All seven, committed in skin/pool/giants.ts (three to five rounds each). No type error in the file, every posture returns to rest, the eye rule of art/skin.test.ts passes on them (run alone, outside the repo).
In the fight: 10 to 54 draw calls and 4400 to 8500 triangles each (snipe_eel 46 calls, bomber_worm 72).

## For shared files (nothing changed)
- render.ts and art/skin.test.ts cannot load at this head: they reach content/index.ts through skin/ui.ts, and the rules module there is half landed.
- The still renderer puts the ink shell at z -260, so a tail far behind the body shows as ink in the 1024 px hit pictures of greenland_shark, megamouth and sixgill_shark. The fight is not affected.
- palette.ts has no brown and no light silver: sixgill uses '#8a6d55' and '#65493f', the oarfish '#becad5' (already a local in blue.ts).

## Next
Nothing open.

## Round 2 (after a stranger's look): done, commit d859c07b7
- megamouth: all but shut at rest, full round gape in the strike. oarfish and whiptail: one skin bent each frame (`supple` + `line` in giants.ts); the oarfish tapers to a tip and still drops it when hit; the whiptail's strike curls the tail over its back, so the head stays large in the frame.
- also: sunfish hem slivers gone; sixgill's six slits stay apart in the strike; Greenland shark has upper teeth and a joined mouth lining. black_swallower untouched.
- Cost of a pose: oarfish .24 to .31 ms, whiptail .12, megamouth .05 (busy machine); draw calls oarfish 54 -> 18.
- One browser for everything: `/tmp/fig-giants/tools/all.sh <key>...` (the browser slot is shared, so batch).
- render.ts still does not build at this head.
