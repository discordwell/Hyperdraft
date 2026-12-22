# notes, figures: skin/pool/worms.ts
- Preview tool (not in the repo): /tmp/worms-tool/look.ts; `node /tmp/worms-tool/look.ts <key>...` writes /tmp/worms-tool/<key>.png (poses at one scale, the fight's low-detail version, the flat drawing, the outline alone).
- The fight never sends `sink`; it holds coil at .62 (tense) and strike at .72 (reach), so both must look good held.
- Plan: bomber_worm (sacs fly forward on the strike), bone_worm (stalk whips, plumes close; hit: shuts into the bone), ventworm (lunges out of its tube; hit: back in), swimming_cucumber (veil sweeps back), splitting_star (tears along the fissure), sea_pigs (rear up and stampede).
- Done: all six made, two to three rounds each, first commit in. Next: look at the 1024 px pictures one by one, polish, run the skin tests.
- All six finished and committed (a8b3c766e). Art tests 13 of 13, typecheck clean. Nothing left in this file.
- For a shared file: page.ts renders `leave` only for foes; cast.ts's fight never sends `sink`, so the deaths made here show only through `pose('defeat')`.
- After the outside look: swimming_cucumber made again (long clear body, gut laid in the skin by `inlay`, low hood, small tail web; strike throws the hood ahead, a hit sheds glowing flakes), sea_pigs (legs swing in pairs from hips inside the belly; strike is a gallop with the feelers down), ventworm (straight lunge, gills laid back, straight already at the fight's held .72), bomber_worm (a stalk to every sac), bone_worm (roots join and sink into the bone). splitting_star untouched.
- For a shared file: sculpt.ts outlineHull puts the shell at world z -260 in the still camera, so in a 1024 px picture any part further back than that (about 26 units at that scale) is drawn as flat outline colour. That was the "purple rods". Kept clear of it here with `j.position.z`.
- Tools: /tmp/worms-tool/thumbs.sh <out> <key>... lays idle, attack and hit at 100 px on both waters.
