"""The jobs of style draft-1 (*On Air*) for `yard/tools/art/codex_image.py batch`.

  python3 jobs.py            writes ../jobs/a.json (no picture of this draft as a reference) and ../jobs/b.json (poses
                             painted from a's sheet and idles)

The style blocks and each figure's colours are read from the draft's document (docs/yard/beast/style/draft-1.md), from
the first fence under each `###` heading and the "Character colours" list, as the art tool reads a packet. What each
figure is and how it stands is here, as the art tables hold it. Every prompt is checked against the research's list of
what belongs to one work before a job is written (`banned`): no picture is asked for in a real person's, site's or
game's terms (LN12 (1), LN24, B5.26).
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
DOC = ROOT / "docs/yard/beast/style/draft-1.md"
JOBS = HERE.parent / "jobs"
GLOSS_RAW = "../../../raw/gloss"  # the kept style's raw pictures, from the jobs folder

# Words no prompt may hold: every match string of the research's list of what belongs to one work (the real man and
# his companies, the real video site and its marks, the works the look draws near: docs/yard/beast/research/belongs/),
# read as `yard/tools/research/belongs.py check` reads text, and the marks of a camera's view (look-4).
BELONGS = ROOT / "docs/yard/beast/research/belongs"
VIEW = ("viewfinder", "recording dot", "battery")


def norm(t):
    return " " + re.sub(r"[^a-z0-9]+", " ", t.lower()).strip() + " "


def banned(prompt):
    """The first match string the prompt holds, or None."""
    text = norm(prompt)
    for f in sorted(BELONGS.glob("*.json")):
        for row in json.loads(f.read_text())["rows"]:
            for m in row.get("match", []):
                if norm(m) in text:
                    return f"{row['id']} {m}"
    return next((v for v in VIEW if norm(v) in text), None)


def blocks():
    text = DOC.read_text()
    out = {}
    for m in re.finditer(r"^### (.+?)\n(.*?)```\n(.*?)\n```", text, re.S | re.M):
        out[m.group(1).strip()] = m.group(3).strip()
    colours = {}
    sec = text.split("## Character colours", 1)[1]
    for m in re.finditer(r"^- \*\*(.+?)\*\*: (.+)$", sec, re.M):
        colours[m.group(1)] = m.group(2).strip()
    return out, colours


B, COLOURS = blocks()
CORE = B["Core block"]
FIG = B["Figure closing (sprites, model sheets)"]
FEAR = B["Fear closing (the old things)"]
CARD = B["Card closing (card pictures, story panels)"]
OBJ = B["Object closing (trophies)"]
OBJ_FRAME = B["Frame line for trophies"]
BG_SPRITE = B["Background line for sprites"]
BG_OBJ = B["Background line for objects"]
BG_SHEET = B["Background line for model sheets"]
NO_TEXT = B["No-text line for pictures"]

WORLD = "A character from a comic horror game set in a secret site that keeps monsters in cells: "
SPRITE = "One full-body 2D game character sprite, one figure only. Full body in frame, top to bottom, centred, filling about 70% of the canvas height, with clear margins."
TALL = "One full-body 2D game character sprite, one figure only, on a tall portrait canvas. Full body in frame from the top of its head to its feet, centred, filling about 85% of the canvas height, with clear margins."
SHEET = (
    "A character model sheet of one character on a wide canvas: the same figure three times side by side at the same scale, "
    "from the front, in three-quarter view facing screen-right and in profile facing screen-right. Each view shows the whole "
    "figure from the top of the head to the feet, in the character's own stance as described below and holding every prop the "
    "description names, with clear space between the views and nothing cut off by the edge of the canvas."
)
FROM_OLD_SHEET = (
    "The reference image is a character model sheet of this monster. Draw the same character, matching the face, fur, clothes, "
    "colours and proportions exactly, and now also holding the camera the description names. This is a new image, not an edit "
    "of the reference."
)
FROM_SHEET = (
    "The reference image is a character model sheet showing one monster from the front, in three-quarter view and in profile. "
    "Draw that same character, matching the face, fur, clothes, props, colours and proportions exactly. This is a new image, "
    "not an edit of the reference."
)
FROM_IDLE = (
    "The reference image is a full-length figure of this creature. Paint the same creature, matching its shape, face, colours "
    "and proportions exactly, now in the pose below. This is a new image, not an edit of the reference."
)
FROM_INTRO = (
    "The reference picture shows a cell, and in its doorway on the left a young woman holding a tray and a binder. Paint that "
    "same young woman, matching her face, hair, build, clothes and colours exactly, alone. This is a new image, not an edit of "
    "the reference."
)

BEAST = (
    "the Beast, a huge shaggy monster who loves cages and films himself on a small camera. A huge, shaggy, round-shouldered "
    "monster, broad as a wardrobe and a head taller than a doorway. His head is one big round mop of fur with no neck: no horns, "
    "no ears and no nose show. Two small round eyes peek out from under the fringe, and a very wide, delighted grin of big flat "
    "square teeth splits the fur from side to side, with no fangs. Long heavy arms hang to his knees and end in enormous "
    "four-fingered hands with short blunt nails; short thick legs and big flat furry feet. He wears a boilersuit far too small "
    "for him: its sleeves stop above his elbows, its legs stop at his knees, its front strains across his belly, and fur bursts "
    "out at the collar and at every cuff. In one fist he carries a small boxy security camera, the kind that sits on a wall "
    "bracket, about the size of a loaf of bread; it looks tiny in his hand. He is plainly a monster, not a person: no human face, "
    "no human skin, no hairstyle, no beard. "
)
EYES = (
    "the thing with a thousand eyes, an old thing from the isolation room. A small round body on four short stubby legs, from "
    "which rises a tall bunch of eyes on long thin bendy stalks, like a bunch of balloons twice as tall as the body: about "
    "twenty big round eyes, each on its own stalk, each with its own heavy eyelid. No mouth, no arms, no head. It is read by its "
    "silhouette: a small round body and a tall bouquet of eyes on stalks. "
)
CHOIR = (
    "the thing behind every warning, an old thing that sings like a whole choir. A tall narrow figure in a long robe that falls "
    "straight to the floor and hides its feet, like a choir singer's robe, with long wide sleeves and no hands showing. Where a "
    "head should be, seven small round faces sit close together in a tight cluster, like a choir crowded on a step, each with "
    "two small eyes and a round open mouth. It is read by its silhouette: a tall robe with a cluster of round faces on top. "
)
TALLT = (
    "the tall thing, an old thing that keeps very still while it is watched. Very tall, three times the height of a man: long "
    "pale jointed limbs as thick as a man's arm, folded like a carpenter's folding ruler, with extra joints in its arms and legs; "
    "a long narrow body like a folded deckchair; a big round head as wide as a man's chest, with two big round eyes and no mouth; "
    "very long thin fingers. It is a living thing of folded limbs, not a statue and not a skeleton: no stone, no concrete, no "
    "bones, no paint marks, no cracks. It is read by its silhouette: a very tall jointed figure with a big round head. "
)
RUTH = (
    "Ruth, a young junior member of the site's staff, a woman in her twenties. Slight and upright, patient and tired, with a "
    "fat ring binder hugged to her chest and a blank lanyard round her neck. "
)


def fig(shape, colour, *extra):
    return " ".join([WORLD + shape + COLOURS[colour]] + list(extra))


def sprite_job(name, lead, pose, shape, colour, refs=(), fear=False, tall=False):
    parts = []
    if lead:
        parts.append(lead)
    parts.append(TALL if tall else SPRITE)
    parts.append("Pose: " + pose)
    parts.append(fig(shape, colour))
    parts.append(CORE)
    parts.append(FIG + (" " + FEAR if fear else ""))
    parts.append(BG_SPRITE)
    return {"prompt": "\n".join(parts), "out": f"../raw/{name}.png", "refs": list(refs), "transparent": True}


def picture_job(name, kind, scene, refs=(), lead=None):
    head = {
        "card": "A card illustration for a comic horror card game set in a secret site that keeps monsters in cells, wide landscape format, with everything that matters in the middle of the picture, inside the middle two-thirds of its width and the middle half of its height, which is all the card shows: ",
        "panel": "A full-frame story illustration for a game, wide 16:9 landscape, wider than tall.\n",
    }[kind]
    parts = ([lead] if lead else []) + [head + scene, CORE, CARD, NO_TEXT]
    return {"prompt": "\n".join(parts), "out": f"../raw/{name}.png", "refs": list(refs), "transparent": False}


def object_job(name, what):
    return {"prompt": "\n".join([OBJ_FRAME + " Object: " + what, CORE, OBJ, BG_OBJ]), "out": f"../raw/{name}.png", "transparent": True}


SITE_CELLS = "pool-tile cyan walls to shoulder height with pale institutional green gloss paint above, a grey concrete floor, slate-blue steel cell doors"
LEAD_BEAST = (
    "The reference image is a character model sheet of the Beast, a huge shaggy monster with a small camera. Draw that same "
    "character wherever he is in the scene, matching his face, fur, clothes, camera and colours exactly. This is a new image, not "
    "an edit of the reference."
)

A = [
    {
        "prompt": "\n".join([FROM_OLD_SHEET, SHEET, fig(BEAST, "The Beast", "In every view he holds the camera in his right fist, down at his side, its lens facing forward."), CORE, FIG, BG_SHEET]),
        "out": "../raw/sheet.player.png",
        "refs": [f"{GLOSS_RAW}/sheet.player.png"],
        "transparent": False,
    },
    sprite_job("char.thousand_eyes.idle", None,
               "shrunk down low and trembling, every one of its eyes squeezed tightly shut, its stalks drooping and huddled together, as if it hopes that what it cannot see is not there; three-quarter view facing screen-left.",
               EYES, "The thing with a thousand eyes", fear=True),
    sprite_job("char.every_warning.idle", None,
               "standing tall but leaning away toward screen-right, all seven faces turned toward screen-left with wide nervous eyes and small round mouths, its long sleeves drawn up together in front of its chest; three-quarter view facing screen-left.",
               CHOIR, "The thing behind every warning", fear=True),
    sprite_job("char.tall_thing.idle", None,
               "standing bolt upright and stiff as a lamp post, arms pressed flat against its sides, trying very hard to keep still and not be seen, its big round head turned a little toward screen-left, both big eyes wide open and nervous, looking sideways; facing screen-left.",
               TALLT, "The tall thing", fear=True, tall=True),
    sprite_job("char.keeper.idle", FROM_INTRO,
               "standing half turned toward screen-right, hugging the binder to her chest with both arms, looking toward screen-right, patient and a little worried; three-quarter view facing screen-right.",
               RUTH, "Ruth", refs=[f"{GLOSS_RAW}/panel.intro_1.png"]),
    picture_job("panel.act1_close", "panel",
                "The end of a long bright hall of cells at night: "
                + SITE_CELLS
                + ", lit by white strip lights. In the middle, the Beast stoops at a shut cell door, chalking one hot magenta pink tally mark on it, grinning; his small camera sits on top of the door frame, pointed at him. Through the door's barred window, a big stooped grey shape stands inside with its forehead on its arm against the wall. On the floor beside him a young woman in a slate-blue cardigan sits with a fat cream binder open on her knees. At the far end of the hall the stairwell door stands open, and something enormous, a heap of cool blue-grey hide covered in many small white eyes, is jammed in the narrow stairwell, squeezing to get up it, every eye wide with fright and looking back at the Beast over its shoulder. Seen from across the hall.",
                refs=["../raw/sheet.player.png"], lead=LEAD_BEAST),
    picture_job("card.found_you", "card",
                "seen very close, in a dim tiled hall: a huge stooped grey shape with its back to us and its forehead pressed on its forearm against a pool-tile cyan wall, counting; its long grey arm and hunched shoulders fill the picture. The tiles are cyan and the dark around it is a deep green. Frightening, quiet, seen close."),
    picture_job("card.the_prize", "card",
                "seen from across a cell in the old wing with pale green gloss walls and a cream tiled floor: the Beast, beaming, holds out an enormous gleaming pale silver trophy cup with a hot magenta pink ribbon toward a tall slate-blue many-armed thing which has squeezed itself into the far corner of the cell, every arm raised to hide its face, plainly terrified of him.",
                refs=["../raw/sheet.player.png"], lead=LEAD_BEAST),
    picture_job("card.shut_the_door", "card",
                "seen from across a bright open-plan office with cream walls, sage filing cabinets and a grey-blue carpet under flat strip lights: a row of heavy slate-blue shelter doors along the far wall, and beside each door a small screen showing a tiny shaggy plum-violet figure waving. Office workers in pale shirts hurry into the shelters and pull the heavy doors shut behind themselves.",
                refs=[]),
    picture_job("card.back_to_your_cells", "card",
                "seen from far across a wet concrete yard at night under two tall white floodlights, rain falling through their light, a night-blue sky: a loudspeaker on a tall pole, and a crowd of strange creatures of every shape, a moth as big as a car, a stilt-legged thing, a heap of eyes, running away toward an open gate in hazard-yellow stripes, all looking back over their shoulders at the loudspeaker in alarm."),
    object_job("relic.shut_eye_spectacles",
               "A pair of spectacles with a round slate-blue frame holding a whole cluster of small round lenses, about a dozen on each side, like a bunch of grapes made of glass, each lens pale cyan. A trophy from a room of a thing with many eyes. Plain, with no writing."),
    object_job("relic.grease_pencil",
               "A fat wax grease pencil of the kind guards mark plans with: a stub of deep slate-blue wax in a wrapping of cream paper that peels off in a spiral strip, with the paper string hanging loose. Plain, with no writing."),
]

B_ = [
    sprite_job("char.player.idle", FROM_SHEET,
               "standing tall and cheerful, holding the little camera out at arm's length in his right fist with its lens turned back toward his own face, grinning into it as if talking to it, his other hand raised in a big wave; three-quarter view facing screen-right.",
               BEAST, "The Beast", refs=["../raw/sheet.player.png"]),
    sprite_job("char.player.attack", FROM_SHEET,
               "the moment of contact: lunging toward screen-right, his left arm thrust out with the huge hand open flat as if slamming a heavy cage door shut, his right fist with the little camera swung up high to keep it on the action, his grin wide open in a shout of delight; three-quarter view facing screen-right.",
               BEAST, "The Beast", refs=["../raw/sheet.player.png"]),
    sprite_job("char.player.hit", FROM_SHEET,
               "knocked back toward screen-left, shoulders hunched, clutching the little camera to his chest with both hands to keep it safe, eyes squeezed shut, square teeth gritted in a wince; still facing screen-right.",
               BEAST, "The Beast", refs=["../raw/sheet.player.png"]),
    sprite_job("char.thousand_eyes.attack", FROM_IDLE,
               "swollen up tall, every one of its eyes snapped wide open at once in a furious glare toward screen-left, every stalk stretched toward screen-left; three-quarter view facing screen-left.",
               EYES, "The thing with a thousand eyes", refs=["../raw/char.thousand_eyes.idle.png"], fear=True),
    sprite_job("char.thousand_eyes.hit", FROM_IDLE,
               "recoiling toward screen-right, its stalks flung back and tangled, its body squashed flat, every eye screwed shut and wincing; still facing screen-left.",
               EYES, "The thing with a thousand eyes", refs=["../raw/char.thousand_eyes.idle.png"], fear=True),
    sprite_job("char.every_warning.attack", FROM_IDLE,
               "swaying forward toward screen-left, all seven mouths stretched wide open on one loud note, its long sleeves flung wide; three-quarter view facing screen-left.",
               CHOIR, "The thing behind every warning", refs=["../raw/char.every_warning.idle.png"], fear=True),
    sprite_job("char.every_warning.hit", FROM_IDLE,
               "rocking back toward screen-right, both long sleeves thrown up over its faces, the faces that still show screwed up in dismay; still facing screen-left.",
               CHOIR, "The thing behind every warning", refs=["../raw/char.every_warning.idle.png"], fear=True),
    sprite_job("char.tall_thing.attack", FROM_IDLE,
               "folding down suddenly toward screen-left in a sharp zigzag, its long jointed arms reaching out with long spread fingers; facing screen-left.",
               TALLT, "The tall thing", refs=["../raw/char.tall_thing.idle.png"], fear=True, tall=True),
    sprite_job("char.tall_thing.hit", FROM_IDLE,
               "jolted back toward screen-right, its long limbs buckling at every joint like a dropped folding ruler, eyes shut tight; facing screen-left.",
               TALLT, "The tall thing", refs=["../raw/char.tall_thing.idle.png"], fear=True, tall=True),
]


def main():
    JOBS.mkdir(exist_ok=True)
    bad = [(j["out"], b) for j in A + B_ for b in [banned(j["prompt"])] if b]
    if bad:
        sys.exit(f"banned words in prompts: {bad}")
    for name, jobs in (("a", A), ("b", B_)):
        (JOBS / f"{name}.json").write_text(json.dumps(jobs, indent=1) + "\n")
        print(f"wrote jobs/{name}.json: {len(jobs)} jobs")


if __name__ == "__main__":
    main()
