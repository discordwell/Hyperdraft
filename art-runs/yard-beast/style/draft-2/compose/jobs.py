"""This draft's image jobs, in the catalog's own prompt shape, for `yard/tools/art/codex_image.py batch`.

  python3 jobs.py        writes ../jobs/stage1.json and ../jobs/stage2.json

The style's words are read from the draft's document (docs/yard/beast/style/draft-2.md), which is written in the one
packet format (yard/tools/art/packets.ts): each block is the first fence under its `###` heading, and each figure's
colours are its line under "## Character colours". The shapes and poses below are this draft's art table. Every
picture the kept style already holds (art-runs/yard-beast/raw/gloss) is carried, not painted again; the Beast's and the
Porter's model sheets from there are passed by path, so the new pictures are the same two people.

Stage 1 is what needs no new picture as a reference; stage 2 is painted from stage 1's idles.
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
LANE = HERE.parents[4]
DOC = LANE / "docs/yard/beast/style/draft-2.md"
JOBS = HERE.parent / "jobs"
RAW = "../raw"  # this draft's raw pictures, from the jobs folder
GLOSS = "../../../raw/gloss"  # the kept style's raw pictures, from the jobs folder

text = DOC.read_text()


def block(heading):
    m = re.search(r"^### " + re.escape(heading) + r".*?\n```\n(.*?)\n```", text, re.S | re.M)
    if m is None:
        raise SystemExit(f"{DOC.name} has no block under ### {heading}")
    return m.group(1).strip()


def colours(name):
    m = re.search(r"^- \*\*" + re.escape(name) + r"\*\*: (.*)$", text, re.M)
    if m is None:
        raise SystemExit(f"{DOC.name} has no colour line for {name}")
    return m.group(1).strip()


CORE = block("Core block")
FIGURE = block("Figure closing")
CARD = block("Card closing")
SPRITE_BG = block("Background line for sprites")
NO_TEXT = block("No-text line for pictures")
WORLD = "a comic horror game set in a secret site that keeps monsters in cells"
GAME = "a comic horror card game set in a secret site that keeps monsters in cells"
LEFT = "three-quarter view facing screen-left"

CAMERA = "a small plain cream-white security camera of the bullet kind, with a round slate-blue lens and its short steel wall bracket broken off at the end and still on it"

BEAST = {
    "name": "The Beast",
    "kind": "the Beast, a huge shaggy monster who loves cages",
    "look": "A huge, shaggy, round-shouldered monster, broad as a wardrobe and a head taller than a doorway. His head is one big round mop of fur with no neck: no horns, no ears and no nose show. Two small round eyes peek out from under the fringe, and a very wide, delighted grin of big flat square teeth splits the fur from side to side, with no fangs. Long heavy arms hang to his knees and end in enormous four-fingered hands with short blunt nails; short thick legs and big flat furry feet. He wears a boilersuit far too small for him: its sleeves stop above his elbows, its legs stop at his knees, its front strains across his belly, and fur bursts out at the collar and at every cuff. He is plainly a monster, not a person: no human face, no human skin, no hairstyle, no beard",
    "sheet": f"{GLOSS}/sheet.player.png",
}

# The two old things that dread him (LN19), and how each is held off the wiki's own figures (story section 10).
COUNTER = {
    "name": "The Counting Man",
    "kind": "the Counting Man, a huge stooped thing that counts the way a child counts for hide and seek",
    "look": "A huge, heavy, stooped thing, broader than a wardrobe and a head taller than a doorway, hairless and soft. A great rounded hump of a back and round heavy shoulders that rise above its small head. Its head is small, bald and round, set low and forward between the shoulders, with two small round eyes and a small round mouth, and no nose and no ears. Long thick arms that hang past its knees, ending in big, soft, heavy hands with blunt fingers; short thick bowed legs and wide flat bare feet. It wears nothing and has no clothes. It is read by its silhouette: a great humped back, a small low head, long heavy arms",
}
RUNNER = {
    "name": "The Thing from the Bottom",
    "kind": "the Thing from the Bottom, the biggest and oldest thing in the site, a heap of hide and eyes",
    "look": "A huge, low, wide heap of thick loose hide, much wider than it is tall, like an enormous sack that has been dropped, with no head, no neck, no jaws, no teeth, no scales, no claws and no tail. Far too many eyes, more than a dozen, of different sizes, are open all over the front of the heap. Two short, thick, trunk-like folds of hide reach out from its sides like stubby arms. It moves by squeezing along on its flat underside. It is read by its silhouette: a low wide heap, many eyes, two stubby arms",
}

CAGED_WORDS = "The cage is a flat steel base, a flat steel top and four thick upright bars of pale silver-grey steel across its front, with wide gaps between the bars so the figure shows between them, and one thick ink line round every bar and round the base. A hot magenta pink paper tag (a cool bluish pink, never red, never coral) hangs on a string from the top of the cage. The cage is part of this picture and is drawn whole"

SHEET_LEAD = "The reference image is a character model sheet showing one monster from the front, in three-quarter view and in profile. Draw that same character, matching the face, hair, hat, clothes, props, colours and proportions exactly. This is a new image, not an edit of the reference."
IDLE_LEAD = "The reference image is a full-length figure of this person. Paint the same person, matching the face, hair, hat, clothes, colours and proportions exactly, now in the pose below. This is a new image, not an edit of the reference."
SPRITE_TALL = "One full-body 2D game character sprite, one figure only. Full body in frame, top to bottom, centred, filling about 70% of the canvas height, with clear margins."
SPRITE_WIDE = "One full-body 2D game character sprite, one figure only. Full body in frame, top to bottom, centred, filling about 70% of the canvas width, with clear margins."


def sprite(who, file, pose, lead=None, refs=(), wide=False):
    body = f"A character from {WORLD}: {who['kind']}. {who['look']}. {colours(who['name'])}"
    lines = ([lead] if lead else []) + [SPRITE_WIDE if wide else SPRITE_TALL, f"Pose: {pose}.", body, f"{CORE} {FIGURE}", SPRITE_BG]
    return {"out": f"{RAW}/{file}.png", "prompt": "\n".join(lines), "transparent": True, **({"refs": list(refs)} if refs else {})}


def people_lead(names):
    order = ["first", "second", "third", "fourth"]
    said = "; ".join(f"the {order[i]} shows {n}" for i, n in enumerate(names))
    return f"The reference images show the people in this picture: {said}. Draw those same people, each matching that person's face, hair, build, clothes and colours exactly unless the scene below dresses them otherwise. This is a new image, not an edit of the references."


def card(file, subject, cast=()):
    names, refs = zip(*cast) if cast else ((), ())
    lines = ([people_lead(names)] if cast else []) + [
        f"A card illustration for {GAME}, wide landscape format, with everything that matters in the middle of the picture, inside the middle two-thirds of its width and the middle half of its height, which is all the card shows: {subject}",
        f"{CORE} {CARD}",
        NO_TEXT,
    ]
    return {"out": f"{RAW}/{file}.png", "prompt": "\n".join(lines), "transparent": False, **({"refs": list(refs)} if refs else {})}


def panel(file, scene, cast=()):
    names, refs = zip(*cast) if cast else ((), ())
    lines = ([people_lead(names)] if cast else []) + [
        "A full-frame story illustration for a game, wide 16:9 landscape, wider than tall.",
        scene,
        f"{CORE} {CARD}",
        NO_TEXT,
    ]
    return {"out": f"{RAW}/{file}.png", "prompt": "\n".join(lines), "transparent": False, **({"refs": list(refs)} if refs else {})}


def beast_colours_only():
    return colours("The Beast")


BEAST_REF = ("the Beast, a huge shaggy monster", BEAST["sheet"])
PORTER_REF = ("the Porter, a small neat old porter in a long coat and peaked cap", f"{GLOSS}/sheet.villain.png")
COUNTER_REF = ("the Counting Man, a huge stooped hairless thing", f"{RAW}/char.boss_1.idle.png")
RUNNER_REF = ("the Thing from the Bottom, a low wide heap of grey hide and many eyes", f"{RAW}/char.runner.idle.png")
MOTH_REF = ("a hall moth, a moth as big as a dog", f"{GLOSS}/char.hall_moth.idle.png")

STAGE1 = [
    # The host: he looks out of the picture at whoever is watching (LN18). In a fight his camera is set down, so
    # his idle is a host's hello, not a camera in his hand.
    sprite(BEAST, "char.player.idle", "standing in three-quarter view facing screen-right, his head turned to look straight out at the viewer with a huge delighted grin, one enormous hand raised high and open in a big wave at the viewer, the other arm held out toward screen-right with its palm up, as if presenting what is over there", SHEET_LEAD, [BEAST["sheet"]]),
    sprite(BEAST, "char.player.host", f"standing in three-quarter view facing screen-right, holding {CAMERA} out at arm's length in his right fist, high and in front of him, with its lens turned back toward his own face; he grins into it, and his other hand gives a big thumbs-up", SHEET_LEAD, [BEAST["sheet"]]),
    # The Counting Man counts with its face to the wall, and peeks at the one thing that will not hide.
    sprite(COUNTER, "char.boss_1.idle", f"standing stooped, its back half turned, its forehead resting on its raised bent arm the way a child counts against a wall in hide and seek; its small eyes peek out over the arm toward screen-left, wide and dismayed, and a drop of sweat runs down its head; {LEFT}"),
    # The Thing from the Bottom: a frightened thing that still bites.
    sprite(RUNNER, "char.runner.idle", "cringing away toward screen-right, the whole heap squeezed back and up into itself, both stubby arms held up in front of it to fend something off, every one of its many eyes wide open and staring toward screen-left in terror, two drops of sweat flying off it; facing screen-left", wide=True),
    card("card.keep_a_camera_on_it", f"seen from across a long bright hall of cells, {CAMERA} sits on top of a small square cage of thick pale steel bars, its lens pointed down at a hall moth as big as a dog inside the cage, who glares up at it, miserable; a hot magenta pink paper tag hangs from the cage. Behind them the Beast, grinning, waves at the camera with both hands. The hall has pool-tile cyan walls to shoulder height with pale institutional green gloss paint above, a grey concrete floor, slate-blue steel cell doors, and white strip lights", [BEAST_REF, MOTH_REF]),
    card("card.shut_the_door", "in an office under flat, shadowless white strip lights, a row of slate-blue steel shelter doors along a cream wall, each with a small square screen on the wall beside it, and every screen shows the same grinning plum-furred monster in a teal boilersuit waving; at the nearest door two frightened office clerks in grey cardigans pull their own door shut from the inside, peeking out at the screen. A grey-blue carpet, loose paper everywhere", [BEAST_REF]),
    card("card.back_to_your_cells", "at night in the rain at the top of a hill, seen from a distance, a crowd of strange creatures of many shapes run across wet concrete toward an open chain-link gate striped in pale lemon yellow and slate blue, and every one of them looks back over its shoulder in fright at a big grey loudspeaker horn on a floodlight pole in the foreground. White floodlights with rain falling through their beams, a deep night-blue sky, and far below the small pale lights of a town. There is no pink anywhere in this picture"),
]

STAGE2 = [
    sprite(COUNTER, "char.boss_1.attack", f"the moment of contact: turned right round, lunging toward screen-left with both long arms flung forward and its big hands spread to grab, its small mouth wide open; {LEFT}", IDLE_LEAD, [COUNTER_REF[1]], wide=True),
    sprite(COUNTER, "char.boss_1.hit", "rocked back toward screen-right, both big hands thrown up in front of its chest with the palms out, never over its face, its eyes squeezed shut, its back hunched; still facing screen-left", IDLE_LEAD, [COUNTER_REF[1]]),
    sprite(COUNTER, "char.boss_1.defeat", f"caught: sitting hunched on the floor of a square cage that fits closely round it, its face turned to the cage's back corner and its forehead resting on its bent arm, counting to itself, sulking. {CAGED_WORDS}; {LEFT}", IDLE_LEAD, [COUNTER_REF[1]], wide=True),
    sprite(RUNNER, "char.runner.attack", "lashing out in panic toward screen-left, one thick stubby arm swung hard and far forward, every eye squeezed shut, the whole heap lurching forward after it; facing screen-left", IDLE_LEAD, [RUNNER_REF[1]], wide=True),
    sprite(RUNNER, "char.runner.hit", "squashed back flat toward screen-right as if struck, its hide rippling, its stubby arms flung up, its many eyes rolled and dizzy; still facing screen-left", IDLE_LEAD, [RUNNER_REF[1]], wide=True),
    sprite(RUNNER, "char.runner.defeat", f"caught: squeezed into a square cage far too small for it, its grey hide bulging out between the thick bars on every side, a few of its many eyes peeking out unhappily between the bars, sulking. {CAGED_WORDS}; facing screen-left", IDLE_LEAD, [RUNNER_REF[1]], wide=True),
    # The intro's third picture: the camera comes off the wall in his hand (story 8, LN18).
    panel("panel.intro_3", f"A long block of cells at night, seen from just inside a cell's open doorway, dim, lit only by pale green-white emergency strips along the foot of the walls; every slate-blue steel cell door down the block stands open. Far up the block, small, a neat old man in a long deep blue-violet porter's coat and peaked cap walks away with his back to us, holding one more cell door open with one hand, and beside that door a huge, hunched, hairless pale bone-cream thing stands with its forehead resting on its arm against the wall. In the front of the picture, close and large, an enormous plum-furred four-fingered hand with hot magenta pink chalk on its fingertips lifts {CAMERA} off its steel wall bracket high in the corner. The dark is a deep green.", [BEAST_REF, PORTER_REF, COUNTER_REF]),
    # Act 1's close: the fear, in one picture (story 5.5 and 8, LN19).
    panel("panel.act1_close", f"A block of cells under white strip lights, one of them flickering. In the middle, inside an open cell, a huge, hunched, hairless pale bone-cream thing sits in a square cage of thick pale silver-grey steel bars with a hot magenta pink paper tag, its face turned to the corner and its forehead on its arm; {CAMERA} is set on top of the cage. The Beast crouches at the cell's door, grinning, chalking one hot magenta pink tally mark on it. A young woman with dark hair in a low ponytail, in a slate-blue cardigan over a pale staff shirt, sits on the floor with a fat cream binder open on her knees. At the far end of the block the stair door stands open, and something enormous, a heap of grey hide covered in far too many eyes, is jammed in the narrow stairwell, squeezing itself up it, every eye wide with fear and looking back at the Beast.", [BEAST_REF, COUNTER_REF, RUNNER_REF]),
]


def main():
    JOBS.mkdir(parents=True, exist_ok=True)
    for name, jobs in (("stage1", STAGE1), ("stage2", STAGE2)):
        (JOBS / f"{name}.json").write_text(json.dumps(jobs, indent=1) + "\n")
        print(f"wrote jobs/{name}.json: {len(jobs)} jobs")


if __name__ == "__main__":
    main()
