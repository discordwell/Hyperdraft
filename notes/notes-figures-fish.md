# Figures: skin/pool/fish.ts (bristlemouth handsaw_fish snipe_eel coelacanth kitefin_shark vent_skate wreckfish)

- Read: make.ts, index.ts, sculpt, poses, palette, figures, cephalopods, fish, schools, blue, hunters, benthos, profile, cast, client/board/size.
- A tool outside the repo shows a figure as the fight draws it (low detail, wet shader, every posture, true size, flat drawing, black shape):
  `node /tmp/fig-fish/tools/sheet.ts <out dir> <key>...` from the yard folder; `... shapes [keys]` puts black shapes side by side.
- In the fight: a tube whose FIRST knot has radius < 2 gets only 4 sides, so bodies start at 2 or more. `sink` is always 0 there; `coil` .62 and `strike` .72 are held.

## Done
All seven, committed in skin/pool/fish.ts. Typecheck clean, art tests pass, each returns to the same rest after every posture.
- bristlemouth: jaw hangs open, claps shut on the strike; light runs along its lamps.
- handsaw_fish: sail of eleven saw teeth; folds on the coil, stands on the bite. Sail is p.glass, to tell it from the hunter lancetfish (steel).
- snipe_eel: twenty lengths on one curve; whips straight on the strike; beak never closes.
- coelacanth: five limb fins walk; stands on its head, then lifts its skull to bite; dies belly up.
- kitefin_shark: rolls as it bites and shows the lit belly.
- vent_skate: rays sheared by matrix so the ripple has no steps; rears and claps down; dies on its back.
- wreckfish: ivory crown and underbite; gulps.

## For shared files (nothing changed)
- palette.ts has no blue: the coelacanth uses '#637996' (already a local in blue.ts) and '#93a5b8'.
- The still renderer puts the ink shell at z -260, so a part far behind the body shows as ink in a 1024 picture. The fight is not affected.

## Next
Nothing open.

## Second round (an outside look found faults)
Before pictures: /tmp/fig-fish/before{1,2,3}.png. `big.sh <keys>` = idle/attack/hit side by side + small copies.
All seven mended and committed; art tests 13/13, typecheck clean, every posture returns to rest.
- Mouths: each jaw is a joint and carries its own half of the dark lining, short of the lips.
- art/skin.test.ts forbids any stroke or lid over an eye: no brows.
- The fight's shader (cast.ts) knows finishes 0-4 only; 7 is shaded there like 0. The skate's rays use 1 (flat) for that reason.
- Wreckfish browns are local hexes (#8a745c, #5b4637, #c9ad83): palette.ts has no brown.
Nothing open.
