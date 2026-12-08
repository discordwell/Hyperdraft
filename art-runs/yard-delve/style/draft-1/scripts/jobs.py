#!/usr/bin/env python3
"""Draft-1's image jobs (T6, The Buried Sun): the myth told in prints (research.md 4.2, direction B).

Every prompt is built here from the treatment's blocks, so the style text is the same word for word in every picture.
The blocks are copied into docs/yard/delve/style/draft-1.md; this file is their source.

  python3 jobs.py            writes ../jobs/stage1.json, stage2.json, stage3.json (relative paths, for codex_image.py batch)
  python3 jobs.py --check    fails if any prompt carries a word that pulls one game's look

Run the batches with yard/tools/art/codex_image.py batch <file> -j 3, one stage at a time, after pgrep shows no other
batch running.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
JOBS = HERE / "jobs"

# ---- the treatment's blocks ---------------------------------------------------------------------------------------

STYLE = (
    "Style: a hand-pulled colour relief print from an old book of mountain myths, cut in linoleum and wood and printed "
    "in a few transparent inks on cool white paper. Flat areas of ink with crisp carved edges, overprinted where two "
    "inks meet; the inks are soft and a little chalky, as an old hand-pulled print's are, with the paper's grain and "
    "small gouge marks showing through them. No gradients, no airbrush, no glow, no cast light and no rendered "
    "shading. Form is shown only by a "
    "second, darker ink and by bold carved cut-lines. One deep indigo keyline (#232B5E), carved slightly uneven, "
    "outlines every figure and object; nothing is printed in black. The inks: Prussian blue (#1E4D8C), azure "
    "(#3A8FD6), pale sky blue (#B9D8EE), sea-glass green (#6CCBB0), moss green (#4FBF7A), brine cyan (#3CC6D6), "
    "violet (#6B55B8), lilac (#BCA9E3), and a pale warm flesh tint (#EBD3C2) for faces and hands, on cool white paper "
    "(#EEF2F4) with a faint grain. Bold simple silhouettes, large flat shapes, little interior detail, calm and clear."
)

SUN = "The splinter of the sun is pure white with a tiny touch of soft gold (#E8C35A) at its heart, kept small, with no rays and no glow around it."

ACT = {
    1: "The Fell at night: frost-white turf over blue-grey slate, seams of white quartz, a deep Prussian-blue night sky "
       "with green curtains of light at its edge and a pale moon. The dark is printed in deep indigo and violet, never black.",
    2: "The Salt, the floor of a sea that dried long ago, deep underground: white salt, sea-glass green brine crusts, "
       "lilac shadows, and pools of brine that glow a cold cyan.",
    3: "The Roots, the first floor of the world, deep underground: violet and indigo gem-rock veined with pale metals, "
       "lit by a white noon that falls from everywhere at once, so nothing casts a shadow; crystal breaks the white into violet and green. "
       "There are no tree roots: the Roots are stone.",
}

SPRITE_BG = "Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow."
OBJECT_BG = "Background: fully transparent. Only the object, with no table, surface, backdrop, cast shadow, reflection or glow."
SHEET_BG = ("Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else "
            "in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.")
FRAMING = "The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature."


def reference(who):
    return (f"The reference image is a character model sheet showing one {who} from the front, in three-quarter view "
            f"and in profile. Draw that same character, matching the face, hair, clothes, props, colours and "
            f"proportions exactly. This is a new image, not an edit of the reference.")


def creature_reference(who):
    return (f"The reference image shows one {who}. Draw that same creature, matching its shape, proportions, markings "
            f"and colours exactly, in a new pose. This is a new image, not an edit of the reference.")


FIGURE = "A single full-length figure for a 2D game, about 70% of the canvas height, centred, with clear space all round."

# ---- who: appearance blocks, word for word in every picture of them ---------------------------------------------

WREN = (
    "Wren, a girl of seventeen, a digger's daughter: slim and quick, with a round face, straight dark brows, a small "
    "determined mouth and dark brown hair cut short at the jaw under a close-fitting knitted cap of Prussian blue with a "
    "pale sky-blue band. She wears a hip-length padded wool jacket of faded, chalky azure with a high collar and a row of bone "
    "toggles, a long frost-white scarf wound once round her neck with its end thrown over her LEFT shoulder, dark "
    "slate-blue breeches, thick lilac-grey stockings and laced boots. A belt with a small pale grey canvas pouch on her RIGHT "
    "hip. In her RIGHT hand a short digging pick with a pale ash handle and a steel-blue head. On a cord round her neck "
    "hangs a little iron cage the size of a walnut holding the splinter of the sun, a white sliver of light."
)

STOWE = (
    "Aldous Stowe, a man of seventy, the old master digger: tall, broad-shouldered and a little stooped, with a long "
    "gentle face, deep-set pale eyes under heavy white brows, a short white beard and long white hair tied back. He "
    "wears a long digger's coat of dusky grey-violet wool down to his shins, patched at both elbows in lilac, over a lilac "
    "waistcoat, a wide belt hung with small chisels, and tall slate-blue boots. His LEFT hand is wrapped in a pale bandage where "
    "the splinter burned it, and holds by its handle a lidded tin pail with white daylight showing round the rim of "
    "its lid. His RIGHT hand holds a long-handled master's pick, its head worn bright."
)

KELD = (
    "Agnes Keld, the smith, a woman of fifty: short, very broad and strong, with cropped grey hair, a strong jaw, a "
    "broken nose and forearms like a digger's. She wears a heavy slate-blue leather apron over a sea-glass green work "
    "shirt with the sleeves rolled to the elbow, thick gauntlets tucked into her belt, and heavy boots. In her RIGHT "
    "hand she holds a long pair of forge tongs resting on her shoulder; her LEFT hand is on her hip."
)

STONE = (
    "A risen stone: one of the ridge's standing stones, a night thing that every dawn once turned to stone, now "
    "walking. A tall, tapering, lopsided standing stone of blue-grey slate about twice a man's height, rounded and worn "
    "at the top like an old tooth, leaning forward, with frost-white rime and pale green lichen in patches and a narrow "
    "seam of white quartz running down its face. Near the top, two small round hollows for eyes and a long crack for a "
    "mouth. Two long thin arms of the same stone hang almost to the ground and end in broad flat hands. Its base is "
    "split into two short stumps of rock that it shuffles on. A bold flat organic silhouette, uneven and weathered."
)

EEL = (
    "A salt-eel: a long eel of a sea that dried before the first hill rose, white as salt and as thick as a man's "
    "waist, its body raised in a loose S-curve with its tail coiled beneath it. A blunt rounded head with a wide "
    "underslung mouth of fine pale teeth and small milky eyes, a frill of translucent sea-glass green fin along its "
    "back, crusts of salt crystal flaking off its skin with lilac shadows, and a faintly cyan belly. A bold flat "
    "organic silhouette."
)

HUNGRY = (
    "One of the heat-hungry: a blind crawling thing of the world's first floor, as big as a bear, long and low like a "
    "giant mole crossed with a salamander. Soft pale violet skin; a broad eyeless head whose snout ends in a star of "
    "pale pink-lilac feelers, always sniffing; huge spade-like front claws; a short thick tail; its back ridged with a "
    "crust of violet and indigo gem-rock veined with thin lines of pale metal. A bold flat organic silhouette."
)

# ---- the jobs ----------------------------------------------------------------------------------------------------


def sheet(name, who, block, facing_note=""):
    return {
        "out": f"../raw/sheet.{name}.png",
        "prompt": " ".join([
            f"A character model sheet of one {who}, shown three times side by side at the same height: from the "
            f"front, in three-quarter view, and in profile facing right; full figure, standing in a neutral pose, "
            f"arms relaxed.{facing_note}", block, STYLE, SUN if name == "wren" else "", SHEET_BG]).replace("  ", " "),
    }


def pose(name, who, block, key, facing, words, sheet_ref=True, sun=False):
    parts = [reference(who) if sheet_ref else creature_reference(who), FIGURE, f"Facing {facing}. {words}", block, STYLE]
    if sun:
        parts.append(SUN)
    parts.append(SPRITE_BG)
    job = {"out": f"../raw/{name}.{key}.png", "prompt": " ".join(parts), "transparent": True}
    if sheet_ref:
        job["refs"] = [f"../raw/sheet.{name}.png"]
    return job


def creature(name, who, block, key, facing, words, ref_idle):
    parts = ([creature_reference(who)] if ref_idle else []) + [FIGURE, f"Facing {facing}. {words}", block, STYLE, SPRITE_BG]
    job = {"out": f"../raw/{name}.{key}.png", "prompt": " ".join(parts), "transparent": True}
    if ref_idle:
        job["refs"] = [f"../raw/{name}.idle.png"]
    return job


def picture(key, act, subject, refs=(), sun=False):
    parts = [subject, ACT[act], STYLE] + ([SUN] if sun else []) + [FRAMING]
    job = {"out": f"../raw/{key}.png", "prompt": " ".join(parts)}
    if refs:
        job["refs"] = list(refs)
    return job


def obj(key, subject):
    return {"out": f"../raw/{key}.png", "transparent": True,
            "prompt": " ".join([f"A single object for a 2D game, about 60% of the canvas height, centred, seen from slightly above. {subject}", STYLE, OBJECT_BG])}


POSES_WREN = {
    "idle": "Standing at ease, weight on her back foot, the pick held loosely low in her right hand, her left hand near the caged splinter at her chest, looking ahead, calm and watchful.",
    "attack": "The wind-up of a blow: she has swung the pick high over her right shoulder with both hands, body coiled back, front foot planted, eyes on the target ahead.",
    "contact": "The moment the blow lands: the pick brought down hard in front of her at full stretch with both hands, its head at knee height ahead of her, body leaning into the strike, scarf flying.",
    "hit": "Taking a blow: knocked back a step, shoulders hunched, her left forearm raised before her face, the pick held low and away in her right hand, scarf flung back, eyes squeezed shut.",
}

POSES_STOWE = {
    "idle": "Standing tall and patient, the pail of daylight held a little forward in his bandaged left hand, the long pick upright at his right side like a staff, his face gentle and certain.",
    "attack": "The wind-up of a blow: he lifts the long pick high over his right shoulder in one hand, the pail held back in his left, his face sorrowful and resolved.",
    "contact": "The moment the blow lands: the long pick brought down in a wide arc in front of him, its head striking at ground level ahead, his coat swinging, the pail held back in his left hand.",
    "hit": "Taking a blow: he staggers back, turning his shoulder, the pail clutched to his chest in his bandaged left hand, the pick held low and out to his right, his eyes shut in pain.",
}


def stage1():
    return [
        sheet("wren", "girl", WREN),
        sheet("stowe", "old man", STOWE),
        picture("card.lampstone", 1, "A card picture: a fist-sized lump of lampstone, ripened quartz, pale green-white and lit from within by its own cold light, set down on blue-grey slate at the edge of a tunnel; its light falls on the near rock face and fades into the dark beyond."),
    ]


def stage2():
    jobs = []
    for k in ("idle", "attack", "contact", "hit"):
        jobs.append(pose("wren", "girl", WREN, k, "right", POSES_WREN[k], sun=True))
    for k in ("idle", "attack", "contact", "hit"):
        jobs.append(pose("stowe", "old man", STOWE, k, "left", POSES_STOWE[k]))
    jobs += [
        creature("stone", "risen stone", STONE, "idle", "left", "Standing still, hunched forward, arms hanging to the ground, its eye-hollows turned toward the viewer's left.", False),
        creature("eel", "salt-eel", EEL, "idle", "left", "Swaying in place, raised in its S-curve, head low and watchful, mouth closed.", False),
        creature("hungry", "heat-hungry", HUNGRY, "idle", "left", "Crawling slowly, low to the ground, its feelers spread, sniffing the air ahead.", False),
        {"out": "../raw/keld.idle.png", "transparent": True,
         "prompt": " ".join([FIGURE, "Facing right, in three-quarter view. Standing firm and steady, watching, a little smile.", KELD, STYLE, SPRITE_BG])},
        obj("relic.moss_lamp", "A keepsake: a moss-lamp, a small round glass jar with a wire handle and a cork stopper, full of soft glowing green moss."),
        obj("relic.shell_pearl", "A keepsake: a pearl as big as a plum, glowing a faint cold cyan like a brine pool, resting in a broken curl of white coiled shell."),
        picture("card.bluesilver_pick", 1, "A card picture: a digging pick with a head of bluesilver, the Fell's ore, furred with white rime, striking a seam of white quartz in a wall of blue-grey slate; chips of quartz fly. No person and no hand is in the picture: only the pick, the rock and the chips."),
        picture("card.salt_wall", 2, "A card picture: a low drystone wall of rough-hewn slabs of white salt stacked across a salt tunnel, a cyan brine pool glowing beside it."),
        picture("card.roots_edge", 3, "A card picture: a broad mason's chisel of roots-metal, its edge wide and straight, deep violet metal with pale shining veins, lying on violet and indigo crystal under a white light that casts no shadow."),
        picture("intro.well", 1, "The opening picture, at midnight: Wren, a girl of seventeen in a Prussian-blue knitted cap, an azure jacket and a white scarf, kneels at the stone ring of a village well on a frozen hillside and lifts a wooden bucket from it with both hands. In the bucket lies a splinter of the sun, a white sliver of light, and its white light falls up on her face and the well's stones. Behind her, Amos, an old winder in a long grey-blue coat, leans on the well's windlass. A few cottages with blue-grey slate roofs stand around, their windows lit green by the moss-lamps inside. The bucket and the windlass are of grey weathered wood. Seen from the side, the girl on the left, the well in the middle.", refs=["../raw/sheet.wren.png"], sun=True),
        picture("panel.down_the_throat", 2, "A cutscene panel: a small house of weathered grey-blue planks with a slate roof hangs on a long iron chain inside a deep round well bored straight down through the rock, seen as a cut-away. It goes down past a giant of grey stone, frozen into the wall of the shaft with one great hand still reaching. Below, the shaft opens into a white floor of salt and the cold cyan glow of brine pools. No person is seen anywhere: the house's windows are dark."),
    ]
    return jobs


def stage3():
    return [
        creature("stone", "risen stone", STONE, "attack", "left", "Striking: at the moment the blow lands, both long arms brought down together in front of it, broad flat hands slammed onto the ground ahead, its body bent far forward.", True),
        creature("stone", "risen stone", STONE, "hit", "left", "Taking a blow: rocking back on its stumps, arms flung up and out, chips of slate breaking off its shoulder.", True),
        creature("eel", "salt-eel", EEL, "attack", "left", "Striking: lunging forward at full stretch, jaws wide open, body uncoiled in a straight line toward the left.", True),
        creature("eel", "salt-eel", EEL, "hit", "left", "Taking a blow: recoiling, its body kinked back on itself, head turned away, flakes of salt bursting off its side.", True),
        creature("hungry", "heat-hungry", HUNGRY, "attack", "left", "Striking: reared up on its back legs, one great spade claw swung down and forward at the moment it lands, feelers flared.", True),
        creature("hungry", "heat-hungry", HUNGRY, "hit", "left", "Taking a blow: flinching flat to the ground, curling sideways, claws pulled in, feelers clenched shut.", True),
    ]


BANNED = re.compile(r"\b(block(y|ish)?|voxels?|cubes?|cubic|pixels?|pixelated|minecraft)\b", re.I)


def check(stages):
    bad = [(s, j["out"], m.group(0)) for s, jobs in stages.items() for j in jobs for m in [BANNED.search(j["prompt"])] if m]
    for s, out, word in bad:
        print(f"{s}: {out}: '{word}' pulls one game's look", file=sys.stderr)
    return 1 if bad else 0


def main():
    stages = {"stage1": stage1(), "stage2": stage2(), "stage3": stage3()}
    if "--check" in sys.argv:
        return check(stages)
    if check(stages):
        return 1
    JOBS.mkdir(exist_ok=True)
    for name, jobs in stages.items():
        (JOBS / f"{name}.json").write_text(json.dumps(jobs, indent=1, ensure_ascii=False) + "\n")
        print(f"{name}: {len(jobs)} jobs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
