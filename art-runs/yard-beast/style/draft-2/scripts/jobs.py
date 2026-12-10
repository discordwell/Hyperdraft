"""Write draft-2's image jobs (Gloss Paint and Chalk, research direction B) for yard/tools/art/codex_image.py batch.

  python3 jobs.py      writes ../jobs/stage1.json (no references) and ../jobs/stage2.json (sheets and idles as refs)

Every prompt is built from one style block, one frame sentence a kind and one appearance block a subject, so the
look is held by construction. check() refuses a prompt that holds a word of the hold list (the document's section 3).
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent

# Words that pull one game's look or a real person's (docs/yard/beast/style/draft-2.md, section 3).
HOLD = re.compile(
    r"\b(rubber.?hose|1930s|cel animation|film grain|watercolou?r|felt puppet|puppet|mascot|pizzeria|animatronic|"
    r"viewfinder|camera feed|night.?vision|vault|thumbs.?up|zipper|plush|jelly.?bean|tracksuit|jumpscare|"
    r"youtube|play button|subscribe|mrbeast|beast burger|feastables|scp-\d+|containment breach|orange jumpsuit|"
    r"lamborghini|brass)\b",
    re.I,
)

STYLE = (
    "Style: a flat-colour cartoon illustration with a clean, even ink line of deep bottle green, the same weight "
    "everywhere, round every shape. Colour is laid in flat areas with one soft step of shade, like gloss paint under "
    "a strip light: the light falls from straight above, flat, cool and a little sickly green-white; no texture, no "
    "grain, no gradients beyond that one step. Simple, chunky shapes with big readable silhouettes and few details; "
    "big expressive faces. Palette: institutional greens (pale mint, sage, bottle green), cream, cool greys, slate "
    "blue and deep plum violet, with one hot magenta pink (a cool bluish pink, never red, never coral) that belongs "
    "only to the Beast's things. No orange, no brown, no red, no yellow-gold, and no black: the darkest tone is a "
    "deep bottle green."
)
SCENE_STYLE = (
    "Style: a flat-colour cartoon illustration with a clean, even ink line of deep bottle green round every shape. "
    "Colour is laid in flat areas with one soft step of shade, like gloss paint under strip lights; no texture, no "
    "grain. Simple, chunky shapes with big readable silhouettes. The place takes its colour from its walls, tile, "
    "concrete, sky and fog: pale institutional green gloss-paint walls, cream tile and grey-green steel indoors; night "
    "blue and white floodlight outdoors. The only hot colour is the Beast's magenta pink (a cool bluish pink, never "
    "red, never coral), on his chalk and his things only, never on the ground. No orange, no brown, no red, no "
    "yellow-gold, and no black: where it is dark, the dark is a deep green or a deep blue. No text, no letters, no "
    "numbers, no signs with writing."
)
FIGURE = (
    "A tall picture of one full figure, from the top of its head to its feet, centred with clear space on every side "
    "and nothing cut off by the edge of the canvas. Transparent background. No ground, no cast shadow, no glow, no "
    "smoke, no dust, no motion lines, no text, no letters, no numbers."
)
OBJECT = (
    "A square picture of one small object, centred with clear space on every side, in three-quarter view. "
    "Transparent background. No ground, no cast shadow, no glow, no text, no letters, no numbers."
)
SHEET = (
    "A wide character model sheet of one figure: the same figure three times side by side at the same scale, from "
    "the front, in three-quarter view facing screen-right, and in profile facing screen-right. Each view shows the "
    "whole figure from head to feet, standing relaxed, with clear space between the views and nothing cut off. A "
    "plain, flat, even pale grey ground. No text, no labels, no letters."
)
CARD = (
    "A square picture for a playing card: one subject, clear, filling the middle of the picture. No frame, no "
    "border, no text, no letters, no numbers."
)
PANEL = "A wide picture for a story panel. No frame, no border, no text, no letters, no numbers, no speech bubbles."
LIKE_SHEET = ("The reference image is a model sheet of this figure from three sides. Draw the same figure exactly as "
              "on the sheet, with the same proportions, colours, face and every detail, in the pose below.")
LIKE_IDLE = ("The reference image is this same figure standing still. Draw the same figure exactly as in the "
             "reference, with the same proportions, colours and every detail, in the pose below.")
LIKE_SCENE = ("The reference image is the Beast's model sheet: wherever the Beast appears, draw him exactly as on the "
              "sheet, with the same proportions, colours, face and every detail.")

BEAST = (
    "The Beast: a huge, bulky, shaggy monster, broad as a wardrobe and a head taller than a doorway, stooping a "
    "little. A round barrel body on short, thick legs and big flat furry feet; long heavy arms ending in huge "
    "four-fingered hands with pale grey palms and short blunt nails. Long shaggy fur of deep plum violet with lilac "
    "tips hangs in heavy locks over his shoulders, down his back and over his brow. A broad, flat-topped head with two "
    "short, blunt, rounded horns of pale grey and two small round furry ears below them. Small round eyes, white "
    "with dark green pupils, under heavy furry brows; a big round nose of dark plum; a very wide mouth in a huge, "
    "delighted grin with a row of big flat square white teeth and no fangs. He wears a jumpsuit far too small for him, "
    "pale cool grey, with a plain dark grey rectangle on the chest where a number has been blacked out; its sleeves "
    "stop at his elbows and its legs at his shins, and fur bursts out at the collar and cuffs. A stick of hot magenta "
    "pink chalk is tucked behind one ear. He is plainly a monster, with no human face."
)
PORTER = (
    "The Porter: a small, neat, very old man, short and slight, standing very straight. A long hall porter's coat of "
    "pale dove grey reaching below his knees, buttoned to the neck with a double row of small round silver buttons, "
    "with a narrow collar and cuffs of slate blue. A peaked porter's cap in the same dove grey with a slate-blue band "
    "and a small plain silver badge. Neat white hair combed flat at the sides, a small clipped white moustache, a "
    "long thin face, pale clean skin, and a small, polite, closed-mouth smile; his eyes are half closed and look "
    "kind. His hands are bare, pale and thin. Polished slate-blue shoes. Everything about him is clean, pressed and "
    "tidy."
)
MOTH = (
    "A hall moth: a moth as big as a dog. A fat, round, furry body of pale mint-grey fur with a fluffy cream ruff at "
    "its neck; two pairs of wide, rounded, powdery wings of pale sage green and cream, each forewing with one large "
    "round eye-spot of bottle green ringed in cream; two big feathery antennae; six thin jointed legs of grey-green; "
    "two big round glossy eyes of deep bottle green. It looks soft and foolish, and much too big."
)
GUARD = (
    "An office security guard of the Site: a stocky man in a slate-blue uniform jacket and trousers, plain pale grey "
    "shoulder flashes with no writing, a round slate-blue helmet with a clear visor pushed up, a pale grey belt and "
    "heavy grey boots. A square jaw, a short moustache and a pale face set in a stern frown. He holds a long-handled "
    "catch net: a pale grey pole longer than he is tall, ending in a wide round hoop of grey-green mesh."
)
DOG = (
    "A kennel dog of the Site: a lean tracking dog standing up on its back legs like a man, a little taller than a "
    "man. A short smooth coat of pale bone white with slate-grey patches on its back and over one ear; long thin legs; "
    "a long narrow head with a long grin that shows far too many small, even white teeth in two rows; small pale "
    "eyes; one ear up and one flopped. A sage-green collar with a round plain silver tag. Its front paws hang in "
    "front of its chest."
)
NAN = (
    "Nan, the oldest thing in the Site: a tiny old woman sitting very upright in a big wing-backed armchair of faded "
    "teal velvet. A soft lavender-grey cardigan buttoned to the neck over a sage-green dress, thick cream stockings, "
    "small grey slippers that do not reach the floor. White hair in a neat bun, round spectacles, a small sharp nose, "
    "a pleasant closed-mouth smile, hands folded on a small handbag in her lap. Something about her is not quite "
    "right: her eyes are pale, flat and unblinking behind the spectacles."
)
RUTH = (
    "Ruth, a young woman in her twenties in a slate-blue cardigan over a pale grey staff shirt with a lanyard, dark "
    "hair in a low ponytail, freckles and sensible grey shoes, carrying a fat cream binder"
)
COUNTING = (
    "the Counting Man, a huge, stooped, grey-green figure, broad and heavy with rounded shoulders, not thin, standing "
    "with its face pressed to the wall and its forehead resting on its bent arm, the way a child counts in hide and "
    "seek; its other arm hangs at its side; only its back and shoulders are seen, never its face"
)
DEEP = (
    "pale institutional green gloss-paint walls, a cream tiled floor, grey cell doors, a row of white strip lights "
    "on the ceiling with one stuttering off, and pale green-white emergency strips along the foot of the walls; "
    "between the lights the dark is a deep green, never black"
)


def fig(desc, pose):
    return " ".join([FIGURE, desc, pose, STYLE])


def jobs():
    s1 = [
        {"out": "../raw/sheet.beast.png", "prompt": " ".join([SHEET, BEAST, STYLE])},
        {"out": "../raw/sheet.porter.png", "prompt": " ".join([SHEET, PORTER, STYLE])},
        {"out": "../raw/char.moth.idle.png", "transparent": True,
         "prompt": fig(MOTH, "Pose: hovering in three-quarter view facing screen-left, wings spread wide, legs dangling, antennae up.")},
        {"out": "../raw/char.guard.idle.png", "transparent": True,
         "prompt": fig(GUARD, "Pose: standing braced in three-quarter view facing screen-left, the net held up across his body in both hands, ready to swing.")},
        {"out": "../raw/char.dog.idle.png", "transparent": True,
         "prompt": fig(DOG, "Pose: standing up on its back legs in three-quarter view facing screen-left, front paws held up, grinning.")},
        {"out": "../raw/char.nan.idle.png", "transparent": True,
         "prompt": fig(NAN, "Pose: seated in the armchair, seen in three-quarter view facing screen-right, the whole armchair in the picture.")},
        {"out": "../raw/relic.trophy.png", "transparent": True,
         "prompt": " ".join([OBJECT, "A small trophy cup for the runner-up: a pale silver cup with two handles on a short stem and a square base of pale grey stone, a hot magenta pink ribbon tied round its stem in a bow. Plain, with no writing.", STYLE])},
        {"out": "../raw/relic.keys.png", "transparent": True,
         "prompt": " ".join([OBJECT, "A ring of keys to nothing: a big round steel key ring holding a dozen old keys of different shapes in pale silver and grey-green steel, with a hot magenta pink paper tag on a string.", STYLE])},
        {"out": "../raw/relic.cap.png", "transparent": True,
         "prompt": " ".join([OBJECT, "A guard's peaked cap of slate blue with a plain pale silver badge, with four hot magenta pink chalk tally marks and a fifth struck across them drawn on its crown.", STYLE])},
        {"out": "../raw/card.counting.png",
         "prompt": " ".join([CARD, f"Close up, at the dark end of a block of cells, seen from behind and from the chest up, its head and huge hunched shoulders filling the top of the picture: {COUNTING}. The wall around it is pale green tile with rows of tally marks scratched into it in pale grey. Its hands are empty; it carries nothing. One strip light flickers above it. The dark around it is a deep green, never black. Dread, seen close. There is no pink and no magenta anywhere in this picture.", SCENE_STYLE])},
    ]
    s2 = [
        {"out": "../raw/char.beast.idle.png", "refs": ["../raw/sheet.beast.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_SHEET, BEAST]), "Pose: standing in three-quarter view facing screen-right, stooped a little, arms loose and hands open, grinning eagerly, ready.")},
        {"out": "../raw/char.beast.attack.png", "refs": ["../raw/sheet.beast.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_SHEET, BEAST]), "Pose: the moment of contact: lunging to screen-right, both huge arms swung forward and down as if slamming a heavy cage door shut, body leaning in, mouth wide in a shout of delight.")},
        {"out": "../raw/char.beast.hit.png", "refs": ["../raw/sheet.beast.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_SHEET, BEAST]), "Pose: rocked back by a blow from screen-right, leaning back on one foot with one arm thrown up, eyes squeezed shut, the grin turned to a wince, fur flung back.")},
        {"out": "../raw/char.porter.idle.png", "refs": ["../raw/sheet.porter.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_SHEET, PORTER]), "Pose: standing very straight in three-quarter view facing screen-left, one arm held out at his side as if holding a door open, the other hand folded behind his back, head tilted, smiling politely.")},
        {"out": "../raw/char.moth.attack.png", "refs": ["../raw/char.moth.idle.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_IDLE, MOTH]), "Pose: diving at screen-left, wings swept back, all six legs thrown forward to grab, antennae flat.")},
        {"out": "../raw/char.moth.hit.png", "refs": ["../raw/char.moth.idle.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_IDLE, MOTH]), "Pose: knocked tumbling backward toward screen-right, wings crumpled, legs curled, eyes squeezed shut.")},
        {"out": "../raw/char.guard.attack.png", "refs": ["../raw/char.guard.idle.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_IDLE, GUARD]), "Pose: swinging the net down hard toward screen-left with both hands, the hoop at the end of its arc, mouth open in a shout.")},
        {"out": "../raw/char.guard.hit.png", "refs": ["../raw/char.guard.idle.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_IDLE, GUARD]), "Pose: knocked back toward screen-right, helmet knocked askew, the net pole bent, one hand flung up.")},
        {"out": "../raw/char.dog.attack.png", "refs": ["../raw/char.dog.idle.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_IDLE, DOG]), "Pose: lunging forward at screen-left on its back legs, jaws wide open, front paws reaching.")},
        {"out": "../raw/char.dog.hit.png", "refs": ["../raw/char.dog.idle.png"], "transparent": True,
         "prompt": fig(" ".join([LIKE_IDLE, DOG]), "Pose: recoiling backward toward screen-right, yelping, ears flat back, eyes squeezed shut.")},
        {"out": "../raw/card.cage.png", "refs": ["../raw/sheet.beast.png", "../raw/char.moth.idle.png"],
         "prompt": " ".join([CARD, LIKE_SCENE, "The second reference is a hall moth.", f"Seen from across a long hall of cells: the Beast slamming a cage down over a hall moth as big as a dog. The cage is a simple square frame with five thick bars of pale grey steel and a hot magenta pink tag hanging from it. The hall has {DEEP}. Comedy, seen from far off.", SCENE_STYLE])},
        {"out": "../raw/card.prize.png", "refs": ["../raw/sheet.beast.png"],
         "prompt": " ".join([CARD, LIKE_SCENE, "In a filing room under flat, shadowless white strip lights: the Beast, grinning, holds out an enormous hot magenta pink prize rosette to a small frightened clerk in a grey cardigan who peers out of an open filing-cabinet drawer. Cream floor tiles, grey-blue carpet, pale mint-green walls, grey-green filing cabinets, loose paper everywhere.", SCENE_STYLE])},
        {"out": "../raw/card.carry.png", "refs": ["../raw/sheet.beast.png", "../raw/char.dog.idle.png"],
         "prompt": " ".join([CARD, LIKE_SCENE, "The second reference is a kennel dog.", "At night in the rain on a road at the top of a hill, seen from a distance: the Beast carries a struggling kennel dog back up the road in his arms, toward an open chain-link gate striped in pale yellow and slate blue. White floodlights on tall poles, rain falling through their beams, a deep night-blue sky, wet concrete shining, and far below the small lights of a town.", SCENE_STYLE])},
        {"out": "../raw/panel.intro.png", "refs": ["../raw/sheet.beast.png"],
         "prompt": " ".join([PANEL, LIKE_SCENE, f"A cell with pale institutional green gloss-paint walls covered in rows of hot magenta pink chalk tally marks, a cream tiled floor and a narrow bunk. The Beast sits grinning on the bunk, far too big for it, a stick of pink chalk in his hand, grinning straight up at a small security camera high in the corner of the ceiling. The cell door stands ajar; it has a plain handle and no lock. In the doorway stands {RUTH} under her arm and a breakfast tray in her hands, looking at him patiently. Flat, even morning light from a white strip light.", SCENE_STYLE])},
        {"out": "../raw/panel.act1close.png", "refs": ["../raw/sheet.beast.png"],
         "prompt": " ".join([PANEL, LIKE_SCENE, f"At the end of a dim block of cells: inside an open cell, {COUNTING}. In the doorway the Beast chalks one hot magenta pink tally mark on the cell door, grinning. {RUTH}, sits on the floor beside him with the binder open on her knees. Beyond them, at the end of the block, a stair door stands open with pale green light spilling out. Dim green light, emergency strips along the floor; the dark is a deep green, never black.", SCENE_STYLE])},
    ]
    return s1, s2


def check(js):
    for j in js:
        m = HOLD.search(j["prompt"])
        if m:
            raise SystemExit(f"{j['out']}: the prompt holds '{m.group(0)}', a word the hold list refuses")


def main():
    s1, s2 = jobs()
    for name, js in (("stage1", s1), ("stage2", s2)):
        check(js)
        (HERE / "jobs" / f"{name}.json").write_text(json.dumps(js, indent=1) + "\n")
        print(name, len(js), "jobs")


if __name__ == "__main__":
    main()
