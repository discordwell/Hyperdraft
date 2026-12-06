"""Style A prompt builder. Writes one batch JSON per step into ../jobs/.

Usage: python3 prompts.py <step>   (sheet | detective | hoodlum_idle | hoodlum_attack | act3 | cards | backgrounds)
Every prompt is assembled from the blocks in style.md, word for word.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

INKS_HERO = ("Only two flat colours: solid black ink (#0F0D0C) and warm cream paper (#EFE4CB). "
             "Skin, shirt and coat are all cream paper; there is no other colour on this figure.")
SPOTS = {"amber": "sodium amber (#E8931C)", "red": "blood red (#A3161A)", "green": "absinthe green (#8FC43A)"}


def inks(spot, where):
    return (f"Only three flat colours: solid black ink (#0F0D0C), warm cream paper (#EFE4CB) and one spot colour, "
            f"{SPOTS[spot]}, used only on {where}.")


STYLE = ("Style: stark graphic-novel ink illustration. Big solid black shadow masses with hard, angular, carved edges, "
         "lit by a single lamp high overhead, so shadow pools under brims, jaws, arms and folds. Bold black brush "
         "outlines of varying weight. Black clothes and dark objects are solid black ink, with their folds, seams "
         "and the edges between overlapping parts cut out of the black as thin cream highlight shapes. No gradients, no grey tones, no soft shading, no hatching or crosshatching, "
         "no paper texture, no rim light, no glow.")
BG_ALPHA = ("Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, "
            "reflection or glow.")
BG_GREY = ("Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing "
           "else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.")
FULL_FRAME = ("The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, "
              "no letters, no signature.")

DETECTIVE = (
    "The detective: a lean, tall man in his forties with a long, hollow-cheeked face, a strong jaw covered in dark "
    "stubble, a slightly crooked nose and tired, heavy-lidded eyes with dark bags under them; short dark hair "
    "showing at the temples; a black fedora with a black band, its brim pulled low; a long cream trench coat worn "
    "open and unbelted, with wide lapels, the collar turned up, shoulder epaulettes, and the coat belt's two loose "
    "ends hanging at his hips; underneath, a rumpled cream shirt with the top button undone and a black tie loosened "
    "and pulled askew toward his left shoulder; black trousers; scuffed black shoes; a plain black wristwatch on his "
    "left wrist only, his right wrist bare.")

REF_SENTENCE = (
    "The reference image is a character model sheet showing one detective from the front, three-quarter and side. "
    "Draw that same character, matching his face, stubble, eyes, hat, coat, belt ends, shirt, tie, wristwatch, "
    "trousers, shoes, colours and proportions exactly. This is a new image, not an edit of the reference.")

SPRITE_FRAME = ("One full-body 2D game character sprite, one figure only. Full body in frame, hat to shoes, centred, "
                "filling about 70% of the canvas height, with clear margins.")

HOODLUM = (
    "The hoodlum: a thickset, broad-shouldered dockside thug in his thirties with a flattened boxer's nose, a heavy "
    "unshaven jaw and small mean eyes under a heavy brow; a black flat cap; a black wool pea coat worn open over a "
    "fisherman's sweater with bold horizontal cream and black stripes; a sodium-amber neckerchief knotted at his "
    "throat; black trousers rolled at the ankle over heavy black work boots; a black leather glove on his right "
    "hand only; a lead pipe, cream with black shadow, gripped in his right hand.")
HOODLUM_INKS = inks("amber", "his neckerchief")

HOODLUM_REF = (
    "The reference image shows this same dockside hoodlum standing. Draw that same character, matching his face, "
    "cap, coat, striped sweater, neckerchief, glove, boots, pipe, colours and proportions exactly. This is a new "
    "image, not an edit of the reference.")

CULTIST = (
    "The cultist: a tall, gaunt elderly gentleman of the city's ruling class, a member of an occult secret society; "
    "a black hooded ceremonial robe hangs from his shoulders and falls open down the front to show white-tie evening "
    "dress beneath: a starched cream shirt front, a cream bow tie and a black tailcoat; the deep hood is up, and "
    "inside it his face is hidden by a smooth, featureless cream porcelain mask with two narrow black eye slits; an "
    "absinthe-green sigil, a circle crossed by three wavy lines, is painted on the mask's forehead; long cream hands "
    "with a heavy signet ring on the right hand.")
CULTIST_INKS = inks("green", "the sigil on his mask and the sigil on the book's cover")


def job(name, prompt, refs=None, transparent=False):
    j = {"prompt": prompt, "out": f"../raw/{name}.png"}
    if refs:
        j["refs"] = [f"../raw/{r}.png" for r in refs]
    if transparent:
        j["transparent"] = True
    return j


def sheet():
    p = "\n".join([
        "Character model sheet for a 2D game: the same film-noir private detective drawn three times side by side at "
        "the same scale and height, left to right: front view, three-quarter view facing screen-right, right-facing "
        "profile view. Full body in every view, hat to shoes, standing straight with arms relaxed at his sides, "
        "evenly spaced with clear gaps between the views.",
        DETECTIVE, INKS_HERO, STYLE, BG_GREY])
    return [job("detective_sheet", p)]


def detective_pose(name, pose):
    p = "\n".join([REF_SENTENCE, SPRITE_FRAME + " Pose: " + pose, DETECTIVE, INKS_HERO, STYLE, BG_ALPHA])
    return job(name, p, refs=["detective_sheet"], transparent=True)


def detective():
    return [
        detective_pose("detective_idle",
                       "a weary fighter's guard, three-quarter view facing screen-right, standing with feet apart and "
                       "weight on the back foot, both fists loosely raised in front of his chest, shoulders a little "
                       "hunched, chin down."),
        detective_pose("detective_punch",
                       "throwing a hard straight punch toward screen-right, three-quarter view facing screen-right: "
                       "his right arm fully extended at shoulder height ending in a closed fist, his left fist pulled "
                       "back beside his chin, his body twisted into the blow, front foot planted in a long step, the "
                       "open coat flaring out behind him."),
        detective_pose("detective_examine",
                       "examining a clue, three-quarter view facing screen-right: bent forward at the waist and "
                       "leaning in, holding a round magnifying glass in his left hand up close to his eye and peering "
                       "through it at something low in front of him, his right hand resting on his right knee."),
    ]


def hoodlum_idle():
    p = "\n".join([SPRITE_FRAME + " Pose: standing hunched and menacing, three-quarter view facing screen-left, the "
                   "lead pipe hanging low in his right hand, his bare left hand curled into a fist, head lowered, "
                   "glaring.", HOODLUM, HOODLUM_INKS, STYLE, BG_ALPHA])
    return [job("hoodlum_idle", p, transparent=True)]


def hoodlum_attack():
    p = "\n".join([HOODLUM_REF, SPRITE_FRAME + " Pose: attacking toward screen-left, three-quarter view facing "
                   "screen-left: lunging forward in a long step and swinging the lead pipe in his right hand down "
                   "from high over his head in a vicious overhead blow, his bare left arm thrown out for balance, "
                   "teeth bared.", HOODLUM, HOODLUM_INKS, STYLE, BG_ALPHA])
    return [job("hoodlum_attack", p, refs=["hoodlum_idle"], transparent=True)]


def act3():
    p = "\n".join([SPRITE_FRAME + " Pose: standing tall and very still, three-quarter view facing screen-left, his "
                   "left hand raised before him with long fingers spread in a summoning gesture, his right hand "
                   "holding a closed black book against his chest.", CULTIST, CULTIST_INKS, STYLE, BG_ALPHA])
    thing = "\n".join([SPRITE_FRAME.replace("hat to shoes", "top to bottom") + " Pose: looming in a still, menacing "
                       "idle, three-quarter view facing screen-left, its long clawed arms spread low and wide.",
                       "The summoned thing: a horror from beyond, called up by the cult; taller than a man; a hunched, "
                       "boneless body of thick black ropy tentacles that coil up from the ground and knot into a narrow "
                       "torso; long thin black arms ending in hooked cream claws; in place of a head, a smooth pale "
                       "cream skull-like mask split by a vertical mouth full of needle teeth; a crown of seven round "
                       "absinthe-green eyes set around the mask; a few loose tentacles curl in the air around it.",
                       inks("green", "its seven eyes"), STYLE, BG_ALPHA])
    return [job("cultist_idle", p, transparent=True), job("summoned_idle", thing, transparent=True)]


def cards():
    hay = "\n".join([
        "A card illustration for a noir detective card game, wide landscape format: a haymaker punch, seen close up. "
        "A big bare fist in a cream trench-coat sleeve swings in from the left and smashes into the jaw of a "
        "thickset thug on the right; the thug's head snaps back, his black flat cap flies off, spit and sweat spray "
        "as hard black droplets. Behind the moment of impact, a jagged flat starburst shape in sodium amber.",
        inks("amber", "the starburst behind the impact"), STYLE, FULL_FRAME])
    rye = "\n".join([
        "A card illustration for a noir detective card game, wide landscape format: a glass of rye whiskey on a bar. "
        "A short, heavy tumbler with two fingers of rye and one ice cube stands on a dark wooden bar top in a hard "
        "pool of lamp light; behind it, a bottle half swallowed by black shadow and an ashtray with a resting "
        "cigarette; the bar's edge runs across the bottom of the picture.",
        inks("amber", "the whiskey in the glass"), STYLE, FULL_FRAME])
    return [job("card_haymaker", hay), job("card_rye", rye)]


def backgrounds():
    alley = "\n".join([
        "A 2D game battle background, wide 16:9 landscape: an empty rain-wet alley at night, seen straight on from "
        "eye level like a stage set. Brick walls rise on both sides with fire escapes, drainpipes and shuttered "
        "back doors; garbage cans and wooden crates sit against the walls; at the far end a single sodium street "
        "lamp hangs over the alley's mouth. The heaviest black masses sit at the top and the left and right edges "
        "of the picture. The middle band, where characters will stand, is open and uncluttered: wet cobbles in the "
        "lower third catch the lamp as flat amber and cream reflections, and the far wall behind that band is lit, "
        "so dark figures standing in front of it will read clearly. Rain falls as thin straight cream streaks. "
        "No people, no figures, no animals, no signs or writing.",
        inks("amber", "the street lamp's light, the lit far wall and the puddle reflections"), STYLE, FULL_FRAME])
    lodge = "\n".join([
        "A 2D game battle background, wide 16:9 landscape: the empty ceremonial hall of a secret society of the "
        "city's elite, seen straight on from eye level like a stage set. A tall symmetrical chamber: black marble "
        "columns on both sides, heavy black curtains, a black-and-cream checkerboard floor, and at the back a "
        "low dais with a carved stone altar between two short black candle stands whose flames are flat cream "
        "shapes. High on the back wall, entirely in the top third of the picture, hangs a circular occult sigil, a "
        "circle crossed by three wavy lines ringed with strange glyphs. The heaviest black masses sit at the top "
        "corners and the far left and right edges of the picture; the columns stand only at the outer edges. The "
        "middle band of the picture, where three characters will stand side by side, is open floor, and behind "
        "that band the back wall is plain, flat, lit absinthe green across most of the picture's width, with "
        "nothing drawn on it, so dark figures standing in front of it will read clearly. No people, no figures, "
        "no animals, no writing.",
        inks("green", "the great sigil, the glyphs and the light it throws on the back wall"), STYLE, FULL_FRAME])
    return [job("bg_alley", alley), job("bg_lodge", lodge)]


STEPS = {"sheet": sheet, "detective": detective, "hoodlum_idle": hoodlum_idle, "hoodlum_attack": hoodlum_attack,
         "act3": act3, "cards": cards, "backgrounds": backgrounds}

if __name__ == "__main__":
    step = sys.argv[1]
    out = ROOT / "jobs" / f"{step}.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(STEPS[step](), indent=1) + "\n")
    print(out)
