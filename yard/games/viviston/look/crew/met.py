"""Those who are met in signals and are not of the crew. They are drawn over: each keeps the place, the size and the pose of the picture before,
because the game holds them by their palms and their fingers. python3 met.py writes met.json, refs/met-*.png and met-places.json."""
import json
from PIL import Image
from crew import CREW, GROUND, H, HAND

ART = H / "battle/yard/games/viviston/look/art"
# On each sheet: the picture, where its upper left corner lies, and how large it is there.
SHEETS = {
    "met-1": [("army-surgeon", 14, 24, 0.88), ("pilot-holds", 1080, 110, 1.3)],
    "met-2": [("who-sentry", 14, 34, 0.7), ("captain-beaten", 836, 40, 0.69), ("court-child", 850, 680, 0.69)],
    "met-3": [("whole-dock-master", 14, 124, 0.9), ("whole-surgeon", 722, 124, 0.9)],
}
FIRST = """A sheet for a comic's artists, three to two in shape, on one single flat even pale turquoise ground from edge to edge, like coloured paper: no floor, no shadow, no wall, no scene, no texture.

The first reference picture is the layout: keep the place on the sheet, the size, the pose and the outline of everything in it to the point, hands and fingertips above all. But all of it is an older picture in another style: draw everything completely new as a pen drawing, nothing photographic, no modelling, no shine, no lit edges."""
MELK = """The second reference picture shows the people he belongs to, the MELK, who descend from apes that hunted from ambush: leathery grey-green hide on a wide wedge-shaped head, a heavy brow, a flat hard ridge of a nose, two small tusks at the corners of a wide mouth, short pelt on the crown and the nape, hands with three long fingers and a thumb. He is another person than the ones there."""
SAYS = {
    "met-1": """On the left: an ARMY SURGEON, floating in free fall, seen from behind, his face turned to our left in profile: a heavy, skilled, stern man of sixty with dark brown skin, short grey hair and grey stubble. A wide olive-green army coat of heavy cloth, whose skirts spread out round him like a bell, the sleeves rolled up to above the elbows with cream bandage under them, a plain brick-red band round one upper arm. On his back hangs a flat canvas roll with his tools, a saw with a red handle, two clamps, a knife and a roll of white bandage, whose loose end floats away to our right. His bare arms are stretched straight out to both sides, the hands bent up at the wrists, the palms flat outwards, as if he measured the distance between two walls. Dusty brown boots, side by side.

On the right: a PILOT who has lost his ship, very slim, in a plain off-white space suit with pale ochre seams and soft boots, a round helmet with a dark front, so that no face is seen. He hangs by both hands, the gloved fists close together high above his head, from something that is not drawn: nothing is above his fists. His body swings, one knee is drawn up, the other leg trails behind.""",
    "met-2": """On the left: a young SENTRY, who has fallen asleep standing. """ + MELK + """ He is young, lanky and exhausted, with a smooth face, both eyes shut and the mouth a little open, his bare head sunk to one side. From the neck to the ground he is wrapped in two big rough wool blankets, one madder red, one pale blue-grey, wound round him slantwise in broad bands and held at the shoulder by a brass clip, so that he has the outline of a tent. Only the head comes out of it, and one hand, which holds an open square food tin with a spoon standing in it.

At the upper right: the CAPTAIN of a ship that was broken, a Melk as well, stout, old, bald on the crown, deeply offended, seen from the side and facing our left. He sits on an open little craft, a plain iron frame in chipped ochre paint with four dull green tanks strapped into it and a square grey engine funnel at its right end. He wears a worn suit of riveted plates, each still in the old paint of another ship, pale blue, cream, ochre and moss green, over a dark quilted lining, with one brick-red patch on the shoulder, no helmet; the helmet hangs open at his hip. One arm is stretched out straight to our left, and one long finger points; the other hand lies on his knee.

At the lower right: three CHILDREN of the Court, three separate small busts side by side, each ending below in a straight level cut as in the layout. They belong to the same people as the tall grey woman with the mop in the last reference picture: smooth silver-grey skin, high round bare heads without any hair, large pale calm eyes, small noses and mouths, high-collared mantles in grey-violet with fine upright pleats. All three look up to our left at something enormous. The first has the mouth wide open in wonder; the second, a girl with a thin pale violet band round her head, has the lips just parted; the third has pulled the high collar up over the mouth, and only the eyes look out. To the right of the third, by itself, one small raised silver-grey hand with a bit of pleated sleeve, the palm to us, the five fingers spread.""",
    "met-3": """Both are seen from the hips up and are cut off by the lower edge of the picture.

On the left: a DOCK MASTER, a broad, weathered man of sixty-five with thick wavy grey hair and a full short grey beard, who looks up to our right at somebody enormous, friendly and sly, the mouth closed. A heavy open work coat in dusty plum over a dark blue jersey. His right hand is stretched out towards us to shake on a bargain; with the other arm he holds a flat pale grey clipboard against his chest, of which one sees only the plain back.

On the right: a SURGEON who works at the docks, a woman of fifty-five with a lined, lively face and wild short lilac-grey hair, who looks up to our right, proud of what she has brought, smiling with closed lips. A plain moss-green working jacket with a standing collar, closed at the side, the sleeves rolled up to the elbows. On one hand and forearm she carries a flat open case, ochre outside, lined with dark plum, in which a hollow is cut in the shape of a forearm and a hand with five fingers, empty; the other hand is held open towards it: this is what you will get.""",
}
LAST = """The colours are clean, calm, a little faded washes as on an old printed page, two values to a thing.

The last reference picture shows only how it is drawn: people of the same comic in the same pen line, the same hatching, the same thin washes, the same quiet drawn faces. Unlike there, the ground is the flat pale turquoise.

"""
NOT = "\n\nPlain even daylight. No floor, no shadow on the ground, no other people, no lettering, no numbers, no signs, no speech balloon, no border, no signature. Skin, hide and cloth are smooth, their light side stays bare of strokes; no fur of small strokes over everything."

jobs = []
for name, all_ in SHEETS.items():
    s = Image.new("RGB", (1536, 1024), GROUND)
    for what, x, y, k in all_:
        im = Image.open(ART / f"{what}.webp").convert("RGBA"); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); s.paste(im, (x, y), im)
    lay = CREW / "refs" / f"{name}-lay.png"; s.save(lay)
    refs = [lay] + ([H / "people/dhan/dhan-sheet2.png"] if name == "met-2" else []) + [H / "people/later/four-later.png"]
    jobs.append({"prompt": "\n\n".join([FIRST, SAYS[name], LAST + HAND + NOT]), "out": str(CREW / "sheets" / f"{name}.png"), "refs": [str(r) for r in refs], "key": False})
(CREW / "orders/met.json").write_text(json.dumps(jobs, indent=1))
(CREW / "met-places.json").write_text(json.dumps(SHEETS))
print([len(j["prompt"]) for j in jobs])
