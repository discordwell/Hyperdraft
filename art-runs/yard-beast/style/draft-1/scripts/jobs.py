#!/usr/bin/env python3
"""The prompt blocks of beast's style draft-1 ("Tiled"), and the image jobs built from them.

  jobs.py <stage> > ../jobs/<stage>.json     print one stage's jobs for yard/tools/art/codex_image.py batch
  jobs.py --check                            fail on a word that pulls another game's look or a real person

Every prompt is STYLE + one subject block + one framing block, so the image tool gets the same look each time.
Outs are relative to the jobs folder (codex_image.py resolves them against the JSON file's folder).
"""
import json
import re
import sys

STYLE = (
    "Flat gouache illustration with crisp, simple, chunky shapes that read at a small size. Every figure and object "
    "has one thick, even outline in deep green-teal, the colour of deep pool water, never black. Each colour is a flat fill with one darker shade step "
    "and one small highlight; no soft gradients, no airbrush, no photographic texture, only a faint dry-brush grain. "
    "The light is flat and even, like strong overhead tube light: shadows are small and sit straight under things. "
    "The palette is cool and clean: pool-tile cyan, aqua-green, mint, cream, warm white and pale grey-green, with deep "
    "green-teal for every dark (deep blue only for a night sky). There is no black, no orange, no brown and no red anywhere. Nothing is written "
    "anywhere: no letters, no numbers, no logos."
)

# The Beast's one bright colour, on his things only (story 5.2): lemon, kept off gold.
LEMON = "bright lemon yellow (a cool, greenish lemon, never gold)"

HERO = (
    "THE BEAST: a huge, shaggy, round-shouldered monster, far taller and wider than a doorway. Long cream-white "
    "shaggy fur in thick locks covers him. His head is one big round mop of fur with no neck; two small round deep-"
    "teal eyes peek out, and a very wide grin of many flat, square white teeth splits the fur from side to side. Long "
    "arms hang to his knees; enormous hands with four thick fingers and short blunt pale-grey claws; short thick legs "
    "and big flat feet. He wears a pale aqua boilersuit far too small for him: the sleeves stop at his elbows, the legs "
    "stop at mid-shin, the zip strains, and fur bursts out at every cuff and at the collar. On his chest is a plain "
    "rectangular patch painted over in solid deep teal. A fat stick of " + LEMON + " chalk is tucked into the fur at "
    "the side of his head. He is a monster, not a person: no human face, no human skin, no hairstyle, no beard."
)

VILLAIN = (
    "THE PORTER: a small, neat, very old man, a head shorter than an ordinary adult, thin and very upright. A long "
    "hall porter's coat in deep violet reaching below his knees, two rows of round silver buttons, a stiff high "
    "collar and white cuffs; a matching deep violet peaked cap with a short shiny visor. His old hands are bare, "
    "thin and long-fingered. Polished dark blue-grey shoes. A narrow, clean-shaven, kindly "
    "wrinkled face with pale cool-toned skin, white eyebrows and a small, polite, closed-mouth smile. He looks at the "
    "door beside him, never at the viewer."
)

KEEPER = (
    "RUTH: a young woman, a junior clerk of the facility, slight and tired, about twenty-five. A pale sea-green "
    "cardigan over a white blouse, grey-green trousers, flat shoes, a lanyard with a blank pale card. Dark hair tied back in "
    "a short low ponytail, a round face with pale cool-toned skin and a few freckles, a steady, unimpressed look. She "
    "hugs a fat cream-coloured ring binder to her chest with both arms."
)

MOTH = (
    "A HALL MOTH: a moth as big as a large dog. A fat, furry, barrel-shaped body in pale lilac-grey; two huge dusty "
    "wings in pale mint-grey, each forewing with one big round eye-spot in deep teal and cream; feathery antennae like "
    "two ferns; six thin dangling legs; two big round glassy pale-cyan eyes. It is a creature, read by its silhouette: "
    "wide wings, fat body, fern antennae."
)

SECURITY = (
    "AN OFFICE SECURITY GUARD of the facility: a stocky man in a pale grey-teal security uniform, a padded dark teal vest, a "
    "peaked cap and a clear plastic face visor, heavy boots. He holds a capture net on a long pole (a steel hoop with "
    "pale mesh) in both hands. A plain, blank, serious face with pale cool-toned skin. Nothing written on the uniform."
)

FENCE_WALKER = (
    "A FENCE WALKER: a stilt-legged creature that walks along the top wire of chain-link fences. Four very long, thin, "
    "many-jointed legs like a wading bird's, in wet slate-teal; a small hunched round body like a folded umbrella, "
    "draped with a torn length of chain-link mesh; a long thin neck that ends in a round, flat, pale-cyan face-plate "
    "with two small dark-teal eye dots and no mouth. It is a creature, read by its silhouette: four stilts, a hunched "
    "small body, a round flat face on a long neck."
)

FIGURE = (
    "One full figure, whole from head to feet, nothing cut off by the frame, centred with clear space all round, on a "
    "plain transparent background. No ground, no floor, no cast shadow, no scenery, no text."
)

FACE_RIGHT = "Side three-quarter view, the figure facing right."
FACE_LEFT = "Side three-quarter view, the figure facing left."

THING = (
    "One object alone, centred, whole, with clear space all round, on a plain transparent background. No hands, no "
    "table, no text."
)

CARD = (
    "A small square picture for a playing card: one clear subject, big and simple, readable when small, a few "
    "flat shapes behind it. No border, no frame, no text."
)

PANEL = (
    "A wide story picture, like a single panel from a picture book, 16 by 9. Comic staging: the people are seen from "
    "across the room, whole, small enough to show what they are doing. No speech bubbles, no captions, no text."
)

# Places (story 5.2, 12): each place's colour from its own ground, dark and light.
BLOCK = (
    "THE DEEP CELLS: the bottom floor of the facility at night. Walls of pale institutional green-cyan glazed tile, "
    "cream tile underfoot, grey concrete. The light comes from pale green-white emergency strips along the floor and "
    "stuttering white strip lights; between them the dark is a deep green-teal, never black."
)
OFFICES = (
    "THE OFFICES: the middle floor. Cream floor tiles, grey-blue carpet, pale cyan-grey steel filing cabinets and desks, "
    "paper everywhere. Every strip light is on full: flat, bright, shadowless light, the brightest place in the "
    "facility. A little pale smoke in the air."
)
YARD = (
    "THE YARD: the top of the facility, at night in the rain. Wet concrete that shines pale cyan under white "
    "floodlights on tall poles, chain-link fence, a deep blue night sky; the rain falls as pale streaks through the "
    "floodlight beams."
)
HOME = (
    "HOME: the Beast's own block of cells. Pale cyan-green tiled walls, cream tile floor, heavy pale aqua cell doors "
    "standing in a row, soft green-white light."
)


def fig(subject, pose, facing):
    return " ".join([STYLE, subject, pose, facing, FIGURE])


def job(out, prompt, refs=(), transparent=False):
    j = {"prompt": prompt, "out": f"../raw/{out}.png", "transparent": transparent}
    if refs:
        j["refs"] = [f"../raw/{r}.png" for r in refs]
    return j


SAME = "Keep the same character as in the reference picture: the same face, shape, colours and clothes."

STAGES = {
    # Stage 1: the identity pictures every later job takes as its reference.
    "stage1": [
        job("sheet.player", " ".join([STYLE, HERO,
            "A character sheet: the same monster shown three times side by side at the same size, standing relaxed: "
            "from the front, from the side facing right, and from behind. Whole figures, clear space between them, on a "
            "plain transparent background. No ground, no text, no labels."]), transparent=True),
        job("char.villain.idle", fig(VILLAIN,
            "Pose: he stands very straight beside an unseen door, one hand lifted and open, palm up, as if holding a door "
            "and saying 'after you'.", FACE_LEFT), transparent=True),
        job("person.keeper", fig(KEEPER, "Pose: standing, weight on one leg, hugging the binder.", FACE_RIGHT), transparent=True),
    ],
    # Stage 2: the hero's poses from his sheet, and each act's enemy at idle.
    "stage2": [
        job("char.player.idle", fig(HERO, "Pose: idle. Standing wide and proud, arms loose, grinning, chest out, "
            "about to announce something wonderful. " + SAME, FACE_RIGHT), refs=["sheet.player"], transparent=True),
        job("char.player.attack", fig(HERO, "Pose: attack, the contact frame. A huge lunging stride forward, both "
            "enormous hands slammed down in front of him as if clapping a cage shut on something, fur flying, the grin "
            "wider than ever. " + SAME, FACE_RIGHT), refs=["sheet.player"], transparent=True),
        job("char.player.hit", fig(HERO, "Pose: hit. Knocked back a step, leaning away, one arm up, eyes squeezed "
            "shut, the grin turned to a wince, fur blown back. " + SAME, FACE_RIGHT), refs=["sheet.player"], transparent=True),
        job("char.moth.idle", fig(MOTH, "Pose: idle. Hovering, wings spread wide, legs dangling, antennae up.", FACE_LEFT), transparent=True),
        job("char.security.idle", fig(SECURITY, "Pose: idle. Standing braced, the net held across his body, ready.", FACE_LEFT), transparent=True),
        job("char.fence_walker.idle", fig(FENCE_WALKER, "Pose: idle. Standing tall on its four stilts, neck "
            "craned forward, still, watching.", FACE_LEFT), transparent=True),
    ],
    # Stage 3: the enemies' attack and hit from their idles; cards and relics.
    "stage3": [
        job("char.moth.attack", fig(MOTH, "Pose: attack, the contact frame. Lunging forward and down, wings swept "
            "back, all six legs reaching out in front to grab. Keep the same creature as in the reference picture.", FACE_LEFT),
            refs=["char.moth.idle"], transparent=True),
        job("char.moth.hit", fig(MOTH, "Pose: hit. Knocked back and tumbling, wings crumpled, a puff of pale dust "
            "coming off them. Keep the same creature as in the reference picture.", FACE_LEFT),
            refs=["char.moth.idle"], transparent=True),
        job("char.security.attack", fig(SECURITY, "Pose: attack, the contact frame. Lunging forward, swinging the "
            "net down hard over something in front of him, the mesh spread wide. Keep the same man as in the "
            "reference picture.", FACE_LEFT), refs=["char.security.idle"], transparent=True),
        job("char.security.hit", fig(SECURITY, "Pose: hit. Knocked back off balance, cap knocked askew, the net "
            "pole flung up. Keep the same man as in the reference picture.", FACE_LEFT),
            refs=["char.security.idle"], transparent=True),
        job("char.fence_walker.attack", fig(FENCE_WALKER, "Pose: attack, the contact frame. Its long neck lashes "
            "forward and down like a striking heron, two front stilts stabbing forward. Keep the same creature as in "
            "the reference picture.", FACE_LEFT), refs=["char.fence_walker.idle"], transparent=True),
        job("char.fence_walker.hit", fig(FENCE_WALKER, "Pose: hit. Rocked back, stilts splayed and buckling, the "
            "face-plate tipped up. Keep the same creature as in the reference picture.", FACE_LEFT),
            refs=["char.fence_walker.idle"], transparent=True),
    ],
    "stage4": [
        job("card.chalk_mark", " ".join([STYLE, CARD, BLOCK, "The subject: one heavy pale aqua cell door, shut, "
            "with a neat row of " + LEMON + " chalk tally marks on it in groups of five."])),
        job("card.big_cage", " ".join([STYLE, CARD, HOME, "The subject: a cage built of a thick pale-steel frame "
            "and only four thick bars, standing on the tile; inside it a grumpy hall moth the size of a dog with "
            "crumpled mint-grey wings; a " + LEMON + " paper tag on a string hangs from the cage door."])),
        job("card.paperwork", " ".join([STYLE, CARD, OFFICES, "The subject: a desk knocked on its side and a "
            "storm of white paper in the air; from the right edge reaches one enormous hand with cream-white shaggy "
            "fur and blunt claws, holding a " + LEMON + " paper tag."])),
        job("card.floodlight", " ".join([STYLE, CARD, YARD, "The subject: one white floodlight on a tall pole "
            "lighting an empty cage frame with a few thick bars on the wet concrete, a " + LEMON + " tag on it, "
            "rain streaking through the beam, chain-link fence behind."])),
        job("card.nans_tea", " ".join([STYLE, CARD, HOME, "The subject: inside an open cell, an old mint-green "
            "armchair with a crocheted blanket, a small stool with a pale teapot and two cups; on the tiled wall behind "
            "the empty chair falls a huge, wrong shadow in deep teal, far too big for a little old woman, with long "
            "thin fingers."])),
        job("relic.trophy", " ".join([STYLE, THING, "A small, dented tin trophy cup for second place, plain pale "
            "silver-grey pewter with two little handles on a square cream base. Not gold."]), transparent=True),
        job("relic.chalk", " ".join([STYLE, THING, "A fat stick of " + LEMON + " chalk, worn round at one end, "
            "with a little lemon chalk dust beside it."]), transparent=True),
        job("relic.keys", " ".join([STYLE, THING, "A big pale-steel ring holding a dozen old keys of every size, "
            "keys to nothing, one tied with a scrap of pale aqua ribbon."]), transparent=True),
    ],
    # Stage 5: the story pictures, with the cast's identity pictures as references.
    "stage5": [
        job("panel.intro_1", " ".join([STYLE, PANEL, BLOCK.replace("at night", "in the morning, the strip lights "
            "on"), "The scene: the Beast's cell. Its heavy pale aqua door stands ajar and has no lock, only a plain "
            "handle. The Beast, the huge cream-white shaggy monster in the too-small pale aqua boilersuit, sits on a "
            "narrow bunk far too small for him, holding a stick of " + LEMON + " chalk and grinning straight up at a "
            "small white security camera high in the corner of the ceiling. The tiled wall behind him is covered in "
            "rows of " + LEMON + " chalk tally marks in groups of five. In the doorway stands Ruth, a young clerk in a "
            "sea-green cardigan, with a plain tray of breakfast in one hand and a fat cream binder under her arm, "
            "looking unimpressed. Keep both characters as in the reference pictures."]),
            refs=["char.player.idle", "person.keeper"]),
        job("panel.act3_open", " ".join([STYLE, PANEL, YARD, "The scene: the loading yard seen from far back. A "
            "crowd of strange shapes (giant moths, stilt-legged things, a big stooped grey shape, guards) crosses the "
            "wet yard toward a wide front gate painted in white and deep-blue stripes, which stands open. A small old "
            "man in a long deep violet porter's coat and cap holds the gate open with one hand, smiling at it. Past "
            "the gate a road runs down the hill to a small town's pale cyan and white lights far below. Keep the old "
            "man as in the reference picture."]), refs=["char.villain.idle"]),
    ],
}

# Words that pull one existing game's (or a real person's) look, held off every prompt (belongs/look.json, format.json).
BANNED = [
    "fall guys", "bean", "jelly", "cuphead", "rubber hose", "rubber-hose", "1930s", "sepia", "ink machine", "pizzeria",
    "animatronic", "grabpack", "lobotomy", "portal", "inscryption", "balatro", "slay the spire", "muppet", "pixar",
    "claymation", "voxel", "pixel", "mrbeast", "youtube", "thumbnail", "squid game", "tracksuit", "vault boy",
    "thumbs up", "thumbs-up", "scp-", "fazbear", "gremlin", "ghostbusters", "monsters, inc", "yeti",
]


def check():
    bad = []
    for stage, jobs in STAGES.items():
        for j in jobs:
            low = j["prompt"].lower()
            for w in BANNED:
                if re.search(r"(?<![a-z])" + re.escape(w) + r"(?![a-z])", low):
                    bad.append(f"{stage} {j['out']}: {w}")
    print("\n".join(bad) if bad else f"clean: {sum(len(v) for v in STAGES.values())} prompts, {len(BANNED)} words held off")
    return 1 if bad else 0


if __name__ == "__main__":
    if sys.argv[1:] == ["--check"]:
        sys.exit(check())
    print(json.dumps(STAGES[sys.argv[1]], indent=1))
