# The Fair Exchange: a second, older freighter from the same yard (asked for so, 2026-12-26). python3 orders8.py -> jobs-x.json
import json, orders3 as O
P = O.KEEP+"""The second reference picture is a finished comic drawing of her younger sister, from the same yard: take from it how hull, segments, joints, roof leaves, doors, ports, the docking ring and the masts are drawn. This one is an OLDER ship of the same make, in other paint, and one sees at once that they are sisters and which of them has had the hard life.

Her hull is faded ochre yellow above and dull brick brown below, parted by one long line at half her height; the ochre has gone pale and chalky, is worn through to grey along the edges of the segments, and has been painted over by hand in places in a slightly different ochre. Many patches: plates of other sizes bolted on, two of them still in bare grey metal, long old scratches along her side, streaks of rust under the ports and under the door hinges, a dent in her bow. Some of the small round ports are blinded with plates.
On the second segment from the bow the roof is MISSING altogether: only the two bare frames stand there with a few torn hinges, the side door hangs down, and one looks into an empty hold with a plain pale wall. On the third segment the roof has stuck half open, its leaves crooked, and the lower doors hang down before an empty hold. All other roofs and doors are shut.
Her eye is made like a port of the ship: a round socket with a plain ring, and in it a large eye that is dark all over; a thick smooth lid in the ochre of her hull has sunk down over nearly all of it, so that only a narrow dark slit is left: she is very tired. One of her masts is broken off half way.

She is no wreck and no monster: a proud old ship with too few people. No bones, no ribs, no skeleton, no teeth, no mouth, no fins. No arms and no hands are drawn. No lettering, no numbers, no flag. Plain even daylight: no glow, no beam, no halo, nothing lights up. The background is completely transparent: nothing is there, no sky, no shadow. She fills the picture as the model does and is cut off by its left edge.

"""+O.HAND
json.dump([{"prompt": P, "out": "other/other-p.png", "refs": ["other/clay.png", "game/open-cut.png", "../../style/ref-0-hand.png"], "key": False, "transparent": True}], open('jobs-x.json', 'w'), indent=1); print(len(P))
