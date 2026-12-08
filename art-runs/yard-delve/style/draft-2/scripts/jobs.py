"""Write draft-2's image jobs (Sea-glass and Stone, LN15 direction A) for yard/tools/art/codex_image.py batch.

  python3 jobs.py      writes ../jobs/stage1.json (no references) and ../jobs/stage2.json (sheets and idles as refs)

Every prompt is built here from one style block, one frame sentence per kind and one appearance block per subject,
so the look is held by construction. The prompts never use the words the research bans (LN9, LN15).
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
BANNED = re.compile(r"\b(block\w*|voxel\w*|cube\w*|pixel\w*|minecraft|lego)\b", re.I)

STYLE = (
    "Style: a hand-carved, hand-painted wooden figurine, painted as a soft, clean illustration, as if a small toy "
    "stood on a games table. Smooth, rounded carved forms with softened edges that catch the light; a few large "
    "simple parts and no fine detail. Every surface is painted: matte chalky paint in flat areas of local colour with "
    "soft tonal shading. Worn edges show a pale chalk-white undercoat, never bare wood. Soft, even overcast light from "
    "high upper left, cool white; gentle shading, no hard shadows, no outlines. Each thing keeps its own paint colour "
    "in light and in shade. Palette: sea-glass teal, cyan, chalk white, lilac grey, slate blue and sage green, with "
    "small accents of coral pink and pale lemon. No orange, no brown, no tan, no gold, no bare wood, and no black: the "
    "darkest tone is a deep slate indigo."
)
SCENE_STYLE = (
    "Style: a small tabletop diorama of hand-carved, hand-painted wooden pieces, painted as a soft, clean "
    "illustration and seen from slightly above. Smooth, rounded carved forms with softened edges that catch the light; "
    "matte chalky paint in flat areas of local colour with soft tonal shading; never bare wood. Soft, even, cool white "
    "light; gentle shading, no hard shadows, no outlines. The near and far edges of the scene are softly out of focus, "
    "like a photograph of a miniature, with the subject sharp. Palette: sea-glass teal, cyan, chalk white, lilac grey, "
    "slate blue and sage green, with small accents of coral pink and pale lemon. No orange, no brown, no tan, no gold, "
    "no bare wood, and no black: the darkest tone is a deep slate indigo."
)
FIGURE = (
    "A tall picture of one full figure, from the top of its head to the bottom of its base, centred with clear space "
    "on every side and nothing cut off by the edge of the canvas. Transparent background. No ground, no cast shadow, "
    "no glow, no smoke, no sparks, no debris, no motion lines, no text, no letters, no numbers."
)
OBJECT = (
    "A square picture of one small object, centred with clear space on every side, in three-quarter view. "
    "Transparent background. No ground, no cast shadow, no glow, no text, no letters, no numbers."
)
SHEET = (
    "A wide character model sheet of one carved, painted figurine: the same figure three times side by side at the "
    "same scale, from the front, in three-quarter view facing screen-right, and in profile facing screen-right. Each "
    "view shows the whole figure from the top of the head to the bottom of its round base, standing in a relaxed pose "
    "and holding every prop the description names, with clear space between the views and nothing cut off. A plain, "
    "flat, even mid-grey ground. No text, no labels, no letters."
)
CARD = (
    "A square picture for a playing card: one subject, close and clear, filling the middle of the picture, against a "
    "simple ground of one clear colour. No frame, no border, no text, no letters, no numbers."
)
PANEL = "A wide picture for a story panel. No frame, no border, no text, no letters, no numbers, no speech bubbles."
BASE = "It stands on a thin round base painted chalk white."
LIKE_SHEET = ("The reference image is a model sheet of this figure from three sides. Draw the same figure exactly as "
              "on the sheet, with the same proportions, colours and every detail, in the pose below.")
LIKE_IDLE = ("The reference image is this same figure standing still. Draw the same figure exactly as in the "
             "reference, with the same proportions, colours and every detail, in the pose below.")

WREN = (
    "Wren, seventeen, a digger's daughter from a frozen hill village: slight and straight-backed, with a round face, a "
    "small straight nose, coral-pink painted cheeks, two small dark slate-indigo eyes and short straight brows. Short, "
    "blunt-cut hair of deep slate indigo to the jaw, with a straight fringe. A knitted cap of chalk white with a "
    "sea-glass teal band. A long knitted scarf of sea-glass teal wound twice round her neck, its one long tail hanging "
    "down over her left shoulder to her waist. A quilted coat of lilac grey to mid-thigh, fastened with three "
    "chalk-white toggles and belted with a slate-blue belt. Sage-green trousers tucked into tall felt boots of pale "
    "grey. Fingerless mittens of chalk white. She carries a digging pick with a slate-blue painted handle and a pale "
    "blue-silver head, pointed at one end and flat at the other. On a cord round her neck hangs a tiny wire cage "
    "holding a small white shard, painted pure white with a touch of pale lemon at its tip. Her face and hands are "
    "painted a light warm peach."
)
STOWE = (
    "Aldous Stowe, seventy, the old master digger: very tall, thin and slightly stooped, with long arms. A long, "
    "narrow, clean-shaven face with deep lines, high cheekbones, deep-set pale eyes under heavy white brows, and a "
    "calm, gentle half smile. White hair cropped close to the skull. A long coat to his ankles, painted bleached "
    "chalk white, with wide turned-back cuffs lined in pale lemon yellow, and a pale lemon sash at the waist. Under it "
    "a high-collared smock of pale lilac grey. Soft white boots. His right hand is wrapped in a white bandage from the "
    "knuckles to the wrist. In his left hand he carries a round pail painted pale lemon yellow, with a white cloth tied "
    "over its top. His face and hands are painted a pale, cool peach, as if he has not seen a night in years."
)
KELD = (
    "Agnes Keld, fifty, the smith: short, broad-shouldered and sturdy, with thick strong forearms. A square, "
    "weathered face, a broad nose, steady small slate-indigo eyes and short-cropped steel-grey hair. A long heavy "
    "smith's apron painted slate blue over a sage-green shirt with the sleeves rolled to the elbow. Her left hand "
    "wears a thick quilted mitten of sea-glass teal; her right hand is bare and holds a short smith's hammer with a "
    "slate-blue handle and a pale blue-silver head. Grey trousers and heavy pale-grey boots. Her face and arms are "
    "painted a warm peach with coral-pink cheeks."
)
STONE = (
    "A risen stone of a frozen hill: a standing stone that has got up and walks. A tall, narrow slab of blue-grey "
    "slate, rounded at the top, leaning slightly forward, about twice as tall as it is wide. Two long, heavy stone "
    "arms hang from its upper sides, ending in rounded fists that reach below its middle. It has no legs; it stands "
    "on its own broad, rounded foot. A single seam of white quartz runs diagonally across its front from upper left to "
    "lower right. Two small hollow eyes set high, painted deep slate indigo. A few round spots of pale sage lichen on "
    "its shoulders, and frost-white paint along its top edge."
)
EEL = (
    "A salt-eel of a dried-up sea: a long, thick eel painted salt white, with a soft sea-glass green fin along its "
    "back and a pale lilac belly. Its head is blunt and round, with small, milky, blind pale-cyan eyes. Its body rises "
    "upright in a tall S curve out of a round mound of white salt crust that serves as its base, its tail curled round "
    "the mound."
)
TENDER = (
    "A cage-tender: a made thing of ripened metal from the deepest floor of the world, shaped like a tall wading bird. "
    "A narrow, smooth body like a tall closed bell, painted deep violet with a soft sheen; two long, thin stilt legs; a "
    "long curved neck ending in a head shaped like a pair of tongs, closed to a point. Two thin folded arms at its "
    "sides ending in small pincers. A round, smooth green crystal set in the middle of its chest. Fine bands of pale "
    "lilac at its joints."
)


def fig(desc, pose, base=True):
    return " ".join([FIGURE, desc, BASE if base else "", pose, STYLE]).replace("  ", " ")


def jobs():
    s1 = [
        {"out": "../raw/sheet.wren.png", "prompt": " ".join([SHEET, WREN, BASE, STYLE])},
        {"out": "../raw/sheet.stowe.png", "prompt": " ".join([SHEET, STOWE, BASE, STYLE])},
        {"out": "../raw/char.stone.idle.png", "transparent": True,
         "prompt": fig(STONE, "It stands still, arms hanging, in three-quarter view facing screen-left.", base=False)},
        {"out": "../raw/char.eel.idle.png", "transparent": True,
         "prompt": fig(EEL, "It sways upright, its head turned toward screen-left, mouth closed.", base=False)},
        {"out": "../raw/char.tender.idle.png", "transparent": True,
         "prompt": fig(TENDER, "It stands on both legs, neck curved, in three-quarter view facing screen-left. "
                       "It stands on a thin round base painted pale lilac.", base=False)},
        {"out": "../raw/char.keld.idle.png", "transparent": True,
         "prompt": fig(KELD, "She stands at ease, her hammer resting on her right shoulder, in three-quarter view "
                       "facing screen-left.")},
        {"out": "../raw/card.wall.png", "prompt": " ".join([
            CARD, "A drystone wall: flat stones of blue-grey slate laid without mortar into a low, gently curved wall "
            "standing on frost-white turf, with pale sage lichen on its top stones. Behind it, softly out of focus, the "
            "tall carved shape of a standing stone with long arms. The ground of the picture is a pale lilac-grey "
            "night mist.", SCENE_STYLE])},
        {"out": "../raw/card.knocker.png", "prompt": " ".join([
            CARD, "A knocker of the deep: a small carved folk creature two feet tall, with a round head, large "
            "pointed ears, a long nose, a short cape of sea-glass teal and a chalk-white cap, its face painted pale "
            "lilac-grey with coral cheeks. It taps with a tiny hammer on a wall of white salt crust where a vein of "
            "pale blue-silver ore shows. The ground of the picture is a soft cyan.", SCENE_STYLE])},
        {"out": "../raw/relic.bell.png", "transparent": True, "prompt": " ".join([
            OBJECT, "A small hand bell of pale blue-silver metal with a slate-blue handle wound in sea-glass teal "
            "cord, a little chalk-white paint worn at its rim.", STYLE])},
        {"out": "../raw/relic.lamp.png", "transparent": True, "prompt": " ".join([
            OBJECT, "A small round glass jar with a wire handle and a pale lilac lid, holding a soft cushion of bright "
            "mint-green and sage moss flecked with pale lemon. The glass is clear with a faint cyan tint.", STYLE])},
    ]
    s2 = [
        {"out": "../raw/char.wren.idle.png", "transparent": True, "refs": ["../raw/sheet.wren.png"],
         "prompt": " ".join([LIKE_SHEET, fig(WREN, "Pose: she stands ready, the pick held across her body in both "
                                             "hands, in three-quarter view facing screen-right.")])},
        {"out": "../raw/char.wren.attack.png", "transparent": True, "refs": ["../raw/sheet.wren.png"],
         "prompt": " ".join([LIKE_SHEET, fig(WREN, "Pose: the moment the blow lands. She lunges toward screen-right, "
                                             "front knee bent, swinging the pick down and forward in both hands so "
                                             "its pointed end strikes at the full reach of her arms; her scarf tail "
                                             "flies back.")])},
        {"out": "../raw/char.wren.hit.png", "transparent": True, "refs": ["../raw/sheet.wren.png"],
         "prompt": " ".join([LIKE_SHEET, fig(WREN, "Pose: she has just been struck from screen-right. She rocks back "
                                             "toward screen-left on her base, shoulders hunched, eyes squeezed shut, "
                                             "the pick held up close in front of her.")])},
        {"out": "../raw/char.stowe.idle.png", "transparent": True, "refs": ["../raw/sheet.stowe.png"],
         "prompt": " ".join([LIKE_SHEET, fig(STOWE, "Pose: he stands tall and calm in three-quarter view facing "
                                              "screen-left, the covered pail held low in his left hand, his bandaged "
                                              "right hand open and held out a little, palm up, as if inviting.")])},
        {"out": "../raw/char.stone.attack.png", "transparent": True, "refs": ["../raw/char.stone.idle.png"],
         "prompt": " ".join([LIKE_IDLE, fig(STONE, "Pose: the moment the blow lands. It leans far toward "
                                            "screen-left and brings its right fist down and forward at the full "
                                            "reach of its arm; the other arm swings back.", base=False)])},
        {"out": "../raw/char.stone.hit.png", "transparent": True, "refs": ["../raw/char.stone.idle.png"],
         "prompt": " ".join([LIKE_IDLE, fig(STONE, "Pose: it has just been struck from screen-left. It rocks back "
                                            "toward screen-right, tilted on its foot, both arms flung up.",
                                            base=False)])},
        {"out": "../raw/char.eel.attack.png", "transparent": True, "refs": ["../raw/char.eel.idle.png"],
         "prompt": " ".join([LIKE_IDLE, fig(EEL, "Pose: it lunges, its head thrust far toward screen-left with its "
                                          "mouth wide open, showing a pale lilac mouth with no teeth, its body "
                                          "stretched out in a long low curve.", base=False)])},
        {"out": "../raw/char.eel.hit.png", "transparent": True, "refs": ["../raw/char.eel.idle.png"],
         "prompt": " ".join([LIKE_IDLE, fig(EEL, "Pose: it recoils, its head thrown back toward screen-right and its "
                                          "body bent into a tight curl, mouth shut.", base=False)])},
        {"out": "../raw/char.tender.attack.png", "transparent": True, "refs": ["../raw/char.tender.idle.png"],
         "prompt": " ".join([LIKE_IDLE, fig(TENDER, "Pose: it strikes. Its neck is thrust straight out toward "
                                             "screen-left with the tong head open, one leg stepped forward, its body "
                                             "tipped forward. It stands on a thin round base painted pale lilac.",
                                             base=False)])},
        {"out": "../raw/char.tender.hit.png", "transparent": True, "refs": ["../raw/char.tender.idle.png"],
         "prompt": " ".join([LIKE_IDLE, fig(TENDER, "Pose: it has just been struck from screen-left. Its neck is "
                                             "pulled back, its body tipped back toward screen-right, one leg lifted "
                                             "and both arms flung out. It stands on a thin round base painted pale "
                                             "lilac.", base=False)])},
        {"out": "../raw/card.lampstone.png", "refs": ["../raw/sheet.wren.png"], "prompt": " ".join([
            CARD, "The reference image is a model sheet of Wren; draw her exactly as there.", WREN,
            "She kneels on frost-white turf over blue-grey slate and sets down a lampstone: a rough lump of pale "
            "green-white quartz the size of her two hands, painted pale mint and white. The ground near it is pale "
            "and lit; beyond, a deep slate-blue night, and at its edge the carved shape of a thin wolf painted deep "
            "slate blue. The ground of the picture is deep slate blue.", SCENE_STYLE])},
        {"out": "../raw/card.colour.png", "refs": ["../raw/sheet.wren.png"], "prompt": " ".join([
            CARD, "The reference image is a model sheet of Wren; draw her exactly as there.", WREN,
            "She holds up a lump of pale green lampstone in a hall of white light with walls of violet and indigo "
            "crystal. Where its green light falls, soft violet shadows appear behind her on the white floor. The "
            "ground of the picture is pale violet.", SCENE_STYLE])},
        {"out": "../raw/panel.intro.well.png", "refs": ["../raw/sheet.wren.png"], "prompt": " ".join([
            PANEL, "The reference image is a model sheet of Wren; draw her exactly as there.", WREN,
            "Midnight in a frozen hill village. A round well of blue-grey slate with a chalk-white winding frame and "
            "chain. Wren leans over the well's rim, winding the bucket up; white light pours up out of the well and "
            "lights her face and the frosty slates around it. In the bucket, a small splinter of white light with a "
            "touch of pale lemon. Around the well, frost-white turf and a few small carved cottages with slate-blue "
            "roofs and dark windows; a deep blue night sky with a pale moon and faint green curtains of light at the "
            "sky's edge.", SCENE_STYLE])},
        {"out": "../raw/panel.call.stowe.png", "refs": ["../raw/sheet.stowe.png"], "prompt": " ".join([
            PANEL, "The reference image is a model sheet of Aldous Stowe; draw him exactly as there.", STOWE,
            "He climbs up out of the village well at night, one long leg over its rim, and holds up his pail with "
            "the cloth pulled back: white light spills from it onto the frosty slates and onto three villagers in "
            "lilac-grey and sage coats who lean toward it. The well is blue-grey slate with a chalk-white winding "
            "frame. A deep blue night sky.", SCENE_STYLE])},
    ]
    # Redos. card.colour came back as Wren standing on her base as on the sheet, with no lampstone and no hall: the
    # sheet's pose won over the scene. The redo puts the scene first and names the pose.
    s3 = [
        {"out": "../raw/card.colour.r2.png", "refs": ["../raw/sheet.wren.png"], "prompt": " ".join([
            "A square picture for a playing card, a scene: a vast hall of white noon light with tall walls of violet "
            "and indigo crystal columns. In the middle, seen from slightly above, Wren holds a glowing lump of pale "
            "green lampstone high over her head in her right hand, her left arm out for balance, one foot stepping "
            "forward. Where its green light falls, her long soft violet shadow stretches across the pale lilac floor "
            "behind her, the only shadow in the hall. No frame, no border, no text, no letters, no numbers.",
            "The reference image is a model sheet of Wren; draw her exactly as there, but in the pose above and "
            "without a base.", WREN, SCENE_STYLE])},
    ]
    # The vibrancy trial: the cast measured chroma 10.4, under its references' spread. The chalky, greyed paint words
    # are swapped for clear, saturated ones; one figure with the sheet as reference, one without.
    vivid = (STYLE.replace("matte chalky paint in flat areas of local colour", "clear, saturated satin paint in flat "
                           "areas of strong local colour")
             .replace("Palette: sea-glass teal, cyan, chalk white, lilac grey, slate blue and sage green, with small "
                      "accents of coral pink and pale lemon.",
                      "Palette: strong sea-glass teal, bright cyan, deep slate blue, clear lilac, fresh sage green and "
                      "chalk white, with small accents of coral pink and lemon. Colours are clear and saturated, never "
                      "greyed or dusty."))
    assert vivid != STYLE
    s3 += [
        {"out": "../raw/trial.vivid.wren.idle.png", "transparent": True, "refs": ["../raw/sheet.wren.png"],
         "prompt": " ".join([LIKE_SHEET, fig(WREN, "Pose: she stands ready, the pick held across her body in both "
                                             "hands, in three-quarter view facing screen-right.").replace(STYLE, vivid)])},
        {"out": "../raw/trial.vivid.eel.idle.png", "transparent": True,
         "prompt": fig(EEL, "It sways upright, its head turned toward screen-left, mouth closed.",
                       base=False).replace(STYLE, vivid)},
    ]
    return s1, s2, s3


def main():
    s1, s2, s3 = jobs()
    (HERE / "jobs/stage3.json").write_text(json.dumps(s3, indent=1) + "\n")
    for job in s1 + s2 + s3:
        hit = BANNED.search(job["prompt"])
        assert not hit, f"{job['out']}: banned word {hit.group(0)!r}"
    (HERE / "jobs/stage1.json").write_text(json.dumps(s1, indent=1) + "\n")
    (HERE / "jobs/stage2.json").write_text(json.dumps(s2, indent=1) + "\n")
    print(f"stage1 {len(s1)} jobs, stage2 {len(s2)} jobs")


if __name__ == "__main__":
    main()
