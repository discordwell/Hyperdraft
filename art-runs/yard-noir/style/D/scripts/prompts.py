#!/usr/bin/env python3
"""Build every style-D prompt from the blocks in style.md and write one jobs file per stage.

  python3 prompts.py <stage> [--tag NAME] [--only out1,out2]

Writes prompts/jobs_<stage>[_<tag>].json, with paths relative to prompts/.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROMPTS = ROOT / "prompts"

CORE = ("Style: shadow theatre. Everything is flat cut paper, like a 1920s silhouette puppet film. Characters and props "
        "are solid flat black (#0D0B0A) cutouts drawn in strict profile wherever possible, with crisp scissor-cut edges, "
        "elegant tapering shapes and fine detail cut into the outline itself: fingers, hat brims, coat hems, stray hairs, "
        "stubble. A few small details are cut through the black to show cream paper (#F1E6CC) or a single spot colour; "
        "nothing else carries colour inside a figure; all the black in a figure is the same flat black. Stage every "
        "figure so its silhouette reads on its own: hands, arms and props are held clear of the body wherever "
        "possible, and where a hand or arm must cross in front of the body it stays solid black and is separated from "
        "the body by a thin cut gap. No outlines, no interior shading, no gradients inside a shape, no texture, no rim "
        "light, no glow.")

SPRITE_BG = ("Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, "
             "reflection or glow.")

SHEET_BG = ("Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else "
            "in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.")

RAMPS = {
    1: ("#F6DCA4, #E0A65A, #A8682E, #5A3518, #0D0B0A", "sodium amber (#E3A23B)"),
    3: ("#E4EDB4, #B4CC62, #6E8A34, #2F3F1A, #0D0B0A", "absinthe green (#A8C64A)"),
}


def scenery(act):
    ramp, spot = RAMPS[act]
    return ("The scene is a backlit cut-paper diorama: four or five flat paper planes stacked in depth, each plane one "
            "flat tint, palest at the back light and darker toward the viewer, the nearest plane solid black (#0D0B0A). "
            "Light falls through unseen venetian blinds as long parallel bands of paler tint across the planes. "
            f"Palette: {ramp}, with {spot} as the only accent colour.")


def ref_sentence(who):
    return (f"The reference image is a character model sheet showing one {who} from the side, the front and in a "
            "close-up of the head in profile. Draw that same character, matching his face, hat, coat, collar, tie, "
            "hands, shoes, cut-out details, colours and proportions exactly. This is a new image, not an edit of the "
            "reference.")


DETECTIVE = (
    "The detective: a lean, slightly stooped man in his forties, tall and narrow-shouldered, with a long straight nose, "
    "a heavy brow, a firm chin and a strong jaw rough with stubble, and tired, heavy-lidded eyes. He wears a black "
    "fedora with a pinched crown and the brim snapped down at the front, with a cream hatband; a long black trench coat "
    "falling to mid-calf, with wide lapels, the collar turned up and a belt tied loosely at the waist with its loose end "
    "hanging; a cream shirt collar open at the throat; a loosened sodium-amber (#E3A23B) tie, its knot pulled down and "
    "hanging slightly askew; black trousers and plain black shoes. In silhouette his face reads through its profile "
    "edge: the nose, the brow, a short bristly fringe of stubble cut along the jaw and chin, and one small cream cut-out "
    "eye, a narrow drooping slit under a heavy lid, with a thin cream bag line beneath it. Cream appears only in the "
    "hatband, the shirt collar, the eye and the bag line. Amber appears only in the tie.")

HOODLUM = (
    "The hoodlum: a burly dockside thug in his thirties, thick-necked and barrel-chested, with a broken boxer's nose, a "
    "heavy jutting jaw, a stubbled chin and a cauliflower ear cut out in cream. He wears a flat newsboy cap pulled low "
    "with a button on top; a short double-breasted wool peacoat with the collar turned up and two rows of three small "
    "round cream buttons; a cream neckerchief knotted at the throat with its two points hanging down; trousers rolled "
    "up in wide cuffs above heavy laced work boots with small cream eyelets. A cream cigarette stub hangs from his lip. "
    "He carries a two-foot lead pipe in his right hand: the pipe is black, with one thin cream highlight along its "
    "length and a cream threaded collar at its end. In silhouette his face reads through its profile edge and one small "
    "cream cut-out eye, a mean narrow slit under a low brow. Cream appears only in the ear, the buttons, the "
    "neckerchief, the cigarette, the eye, the boot eyelets and the pipe's highlight and collar. He has no spot colour.")

THING = (
    "The summoned thing: a towering, gaunt shadow about twice a man's height, hunched forward. Its head is a long, "
    "narrow, skull-like mask crowned with branching antlers like bare winter trees. A column of five small cream eyes "
    "runs down the middle of its face. It has four long thin arms with many-jointed spidery fingers spread like lace, "
    "two arms raised and two hanging. Its body is a tattered cloak of long black paper ribbons that ends in a tangle of "
    "curling tendrils instead of legs. Delicate lace-like filigree is cut through its chest and cloak in a pattern of "
    "concentric rings and many-pointed stars, and every one of those cut-outs is filled with flat absinthe green "
    "(#A8C64A). Cream appears only in the eyes. Green appears only in the filigree.")

FRAME = ("One full-body 2D game character sprite, one figure only. Full body in frame, head to feet, centred, filling "
         "about 70% of the canvas height, with clear margins.")


def sheet(who_line, block):
    return "\n".join([who_line, block, CORE, SHEET_BG])


def pose(who, block, pose_text):
    return "\n".join([ref_sentence(who), f"{FRAME} Pose: {pose_text}", block, CORE, SPRITE_BG])


DET_POSES = {
    "det_idle": "standing at rest facing screen-right in strict profile, weight on the back foot, shoulders a little "
                "hunched, his left hand in his coat pocket and his right hand hanging loose and half-closed.",
    "det_punch": "throwing a hard straight right punch toward screen-right in strict profile, body twisted into the "
                 "blow, right arm fully extended at shoulder height in one unbroken piece from the shoulder to a "
                 "clenched fist, left arm pulled back behind him with its fist by his hip, back foot pushing off, coat "
                 "tails swinging out behind him.",
    "det_examine": "bent forward at the waist facing screen-right in strict profile, peering closely through a round "
                   "magnifying glass held in his right hand at something low in front of him, his left hand resting on "
                   "his knee. The magnifying glass has a black handle and rim, and its lens is a cream disc.",
}

HOOD_POSES = {
    "hood_idle": "standing facing screen-left in strict profile, feet planted wide, shoulders hunched forward, the lead "
                 "pipe held low in his right hand against his leg, his left hand balled into a fist.",
    "hood_attack": "bringing the lead pipe down in a hard overhand swing toward screen-left in strict profile, caught "
                   "as the pipe passes in front of his face, his body lunging forward onto the front foot, his left arm "
                   "flung back for balance.",
}

STAGES = {
    "det_sheet": [{
        "out": "../raw/det_sheet.png",
        "prompt": sheet(
            "Character model sheet for a 2D game: the same film-noir private detective drawn three times side by side, "
            "left to right: a full-body view in right-facing profile, a full-body front view, and a large "
            "head-and-shoulders close-up in right-facing profile. The two full-body views are at the same scale and "
            "height, hat to shoes, standing straight with arms hanging slightly away from the body so both hands show in "
            "silhouette, evenly spaced with clear gaps between the views.",
            DETECTIVE),
    }],
    "det_poses": [{"out": f"../raw/{k}.png", "refs": ["../raw/det_sheet.png"], "transparent": True,
                   "prompt": pose("detective", DETECTIVE, v)} for k, v in DET_POSES.items()],
    "hood_sheet": [{
        "out": "../raw/hood_sheet.png",
        "prompt": sheet(
            "Character model sheet for a 2D game: the same film-noir dockside hoodlum drawn three times side by side, "
            "left to right: a full-body view in left-facing profile, a full-body front view, and a large "
            "head-and-shoulders close-up in left-facing profile. The two full-body views are at the same scale and "
            "height, cap to boots, standing straight with arms hanging slightly away from the body so both hands and the "
            "pipe show in silhouette, evenly spaced with clear gaps between the views.",
            HOODLUM),
    }],
    "hood_poses": [{"out": f"../raw/{k}.png", "refs": ["../raw/hood_sheet.png"], "transparent": True,
                    "prompt": pose("dockside hoodlum", HOODLUM, v)} for k, v in HOOD_POSES.items()],
    "thing": [{
        "out": "../raw/thing_idle.png", "transparent": True,
        "prompt": "\n".join([
            "One full-body 2D game enemy sprite, one figure only. The whole figure in frame, antlers to tendrils, "
            "centred, filling about 70% of the canvas height, with clear margins. Pose: looming at rest facing "
            "screen-left in profile, hunched forward over its prey, raised arms spread wide, tendrils curling beneath it.",
            THING, CORE, SPRITE_BG]),
    }],
    "cards": [
        {"out": "../cards/card_haymaker.png", "refs": ["../raw/det_sheet.png", "../raw/hood_sheet.png"],
         "prompt": "\n".join([
             "The first reference image is the model sheet of a detective and the second is the model sheet of a "
             "dockside hoodlum. Draw those same two characters, matching their faces, hats, clothes, cut-out details, "
             "colours and proportions exactly. This is a new image, not an edit of either reference.",
             "A landscape 3:2 card illustration with no border, no frame and no text. In a night alley, the detective "
             "throws a huge looping right haymaker that lands square on the hoodlum's jaw. The detective is on the left, "
             "facing right; the hoodlum is on the right, facing left, his head snapping back, his cap flying off and "
             "his lead pipe spinning away out of his hand. A burst of jagged cream cut-paper shards marks the point of "
             "impact. Both figures are black cutouts in strict profile, large in the frame, standing in front of the "
             "palest part of the scene so their outlines read clearly.",
             DETECTIVE, HOODLUM, CORE, scenery(1)])},
        {"out": "../cards/card_rye.png",
         "prompt": "\n".join([
             "A landscape 3:2 card illustration with no border, no frame and no text. A still life on a bar counter "
             "late at night: a heavy cut-glass tumbler of rye whiskey stands in the centre, large in the frame. The "
             "tumbler is a black cutout whose facets are cut through as thin cream slivers, and the whiskey inside it "
             "is one flat window of sodium amber. Beside it stand a half-empty bottle and an ashtray holding a "
             "cigarette, whose smoke rises as one thin curling ribbon of cream cut paper. The counter is a black plane "
             "across the bottom of the frame. Behind the counter, in silhouette against the back light, are shelves "
             "of bottles and the arched top of a bar mirror. The tumbler stands in front of the palest part of the "
             "scene so its outline reads clearly.",
             CORE, scenery(1)])},
    ],
    "bgs": [
        {"out": "../bg/bg_alley.png",
         "prompt": "\n".join([
             "A wide 16:9 landscape game background with no characters, no people and no text. A rain-wet city alley "
             "at night, seen side-on like a stage. At the far end, beyond the alley mouth, a sodium street lamp fills "
             "the fog with pale amber light; this back light is the brightest part of the picture and sits behind the "
             "middle of the frame. In front of it stand rooftops and a water tower, then brick alley walls with fire "
             "escapes, a drainpipe, a hanging laundry line and a single street lamp, each a flat silhouette plane in a "
             "darker tint. A lit window high on the left wall throws long diagonal bands of light, as if through "
             "venetian blinds, across the right wall and the ground. Rain falls as fine thin diagonal cream lines. The "
             "wet cobblestones reflect the back light as broken horizontal strips of pale amber. The nearest plane is "
             "solid black framing at the left and right edges only: a dumpster and crates on one side, a fire-escape "
             "ladder on the other. The lower middle of the frame is an open, empty, pale stretch of wet ground where "
             "characters will stand, with nothing in it. Keep everything important away from the top and bottom "
             "eighths of the frame.",
             CORE, scenery(1)])},
        {"out": "../bg/bg_lodge.png",
         "prompt": "\n".join([
             "A wide 16:9 landscape game background with no characters, no people and no text. The great hall of a "
             "secret society's lodge where the city's elite hold their rites, seen side-on like a stage. At the back, "
             "a huge round window of occult tracery, an eye inside a many-pointed star inside concentric rings, glows "
             "pale absinthe; this back light is the brightest part of the picture and sits behind the middle of the "
             "frame. In front of it, tall gothic arches and columns, a balcony with a carved balustrade, heavy "
             "drapes, hanging lamps and a raised altar dais with tall candles, each a flat silhouette plane in a darker "
             "tint. Tall slatted shutters throw long bands of light, as if through venetian blinds, across the floor. "
             "A pale ritual circle with a star inside it is inlaid in the floor. The nearest plane is solid black "
             "framing at the left and right edges only: a drape and a column. The lower middle of the frame is an "
             "open, empty, pale stretch of floor where characters will stand, with nothing in it. Keep everything "
             "important away from the top and bottom eighths of the frame.",
             CORE, scenery(3)])},
    ],
}


def main():
    stage = sys.argv[1]
    tag = sys.argv[sys.argv.index("--tag") + 1] if "--tag" in sys.argv else ""
    only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None
    jobs = [j for j in STAGES[stage] if only is None or Path(j["out"]).stem in only]
    path = PROMPTS / f"jobs_{stage}{'_' + tag if tag else ''}.json"
    path.write_text(json.dumps(jobs, indent=1) + "\n")
    print(path, len(jobs))


if __name__ == "__main__":
    main()
