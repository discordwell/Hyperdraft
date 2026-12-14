"""This draft's image jobs: the style's blocks, and every picture asked of the image tool, in three stages.

  python3 jobs.py            writes ../jobs/stage1.json to stage5.json (a stage already run is kept)
  python3 jobs.py packet     prints the blocks in the packet format (yard/tools/art/packets.ts), for the document

Each stage is run by the image tool alone: `python3 yard/tools/art/codex_image.py batch ../jobs/stageN.json`. Stage 1
needs nothing; stage 2 takes the model sheets and the first idles of stage 1 as references; stage 3 takes the sheets and
the idles for the cards and the two story pictures; stages 4 and 5 ask again five cards and a panel stage 3 got wrong (section 12). A prompt is its blocks joined by newlines, in the packet's order:
what the picture is, the pose or the scene, who is in it, the core block, the closing, the background or framing line.

No word in any block names a game, a studio, a comic, a magazine, a band or an artist (the belongs rows of
docs/yard/only-skating/research/belongs/, section 3 of the document).
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
JOBS = HERE.parent / "jobs"

# ---- the blocks -------------------------------------------------------------------------------------------------

CORE = (
    "Style: an ink drawing printed in flat colour, like a page of a cheap 1980s science-fiction comic crossed with a "
    "photocopied punk skate zine: a bold, confident black brush-and-pen line of varied weight, a little rough at its "
    "ends, drawing everything grotesque, gothic and full of character. Shadow is drawn in ink, never painted: a few "
    "spotted solid blacks and a little short black hatching on the shade side of a figure, and nowhere else. Colour is "
    "printed, not painted: each part is one flat area of clear ink inside the black line, with at most one flat second "
    "tone of the same ink for its shade, no gradients, no airbrush, no soft modelling, no glow and no texture but the "
    "line. The ground of the print is cool white paper, and faces and hands are left the white of the paper, drawn in "
    "black line only, as a two-colour comic leaves them. The game's own spot ink is a hot fluorescent rose (a dayglo "
    "magenta-pink like a highlighter pen, never coral, never salmon, never red), and it belongs to the skaters. The "
    "dark gods' power is 'dark light': a jagged black crack glowing at its edges in electric ultraviolet (a deep "
    "violet, never pink, never blue). The light of the world is cold and white: bare paper where a lamp or the sky "
    "falls. No orange, no red, no scarlet, no gold, no copper, no brown, no tan, no sepia and no warm light anywhere; "
    "nothing is lit by fire."
)

# Stages 1 to 3 were asked with CORE_V1. Four of its six cards came back with the gods' violet light where no one had
# asked for it, and three with hooded skeleton statues as ornament, one of them a skeleton on a throne (section 12):
# CORE says the dark light is drawn only where a picture's own lines ask for it, and that no skull, skeleton or hooded
# statue is an ornament. Everything in stage 4 is asked with CORE.
CORE_V1 = CORE
CORE = CORE_V1.replace(
    "The dark gods' power is 'dark light': a jagged black crack glowing at its edges in electric ultraviolet (a deep "
    "violet, never pink, never blue).",
    "The dark gods' power is 'dark light': a jagged black crack glowing at its edges in electric ultraviolet (a deep "
    "violet, never pink, never blue), drawn only where this picture's own description asks for it, and nowhere else.",
).replace(
    "nothing is lit by fire.",
    "nothing is lit by fire. No skull, skeleton or hooded statue is an ornament anywhere: the only skeletons are the "
    "lord's servants, where a picture names them.",
)
assert CORE != CORE_V1

FIGURE_CLOSING = (
    "Big clear shapes: a silhouette that reads at a glance from across a room, one flat ink on each large part, black "
    "line round everything, hatching only in the shade and never over the whole figure. A figure's own inks are the "
    "ones its description names; nothing else is coloured."
)

CARD_CLOSING = (
    "A few large flat shapes, wide calm areas of paper and of one flat ink for the sky and the ground, and the figure "
    "big and clear in front of them; hatching only in the shade; nothing small and busy across the picture. The place "
    "takes its ink from its own ground, sky and stone, as its line says."
)

OBJECT_CLOSING = (
    "One object alone, drawn whole and centred, seen slightly from above and to the side, in black line with flat ink "
    "and a little hatching in its shade; no hands, no figure and no scenery."
)

RELIC = "A board part for a grim far-future skateboarding card game, an object drawn for its card. Object:"

SPRITE = "One 2D game sprite of one full-length figure, the whole figure in frame with clear margins on every side, filling about 85% of the canvas height."

SPRITE_BACKGROUND = "Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection, glow, smoke, dust, speed lines or motion lines."

OBJECT_BACKGROUND = "Background: fully transparent. Only the object, with no backdrop, table, shadow, reflection, glow or smoke."

SHEET_BACKGROUND = "Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters."

FRAMING = "The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no speech balloons, no captions, no text, no letters, no numbers, no signs with writing, no signature."

CARD = "A card picture for a grim far-future skateboarding card game, wider than it is tall (3:2). The scene:"

PANEL = "A full story picture for a grim far-future skateboarding game, wide (16:9), seen like a comic's big opening panel. The scene:"

# ---- who --------------------------------------------------------------------------------------------------------

SCUFF = (
    "Scuff, the hero: a small, thin teenage girl skater of about fourteen, wiry and quick, always on her skateboard. "
    "Messy short black hair with a straight blunt fringe; a narrow, cheerful, stubborn face left white paper, a small "
    "sticking plaster on her chin, a few freckles; scabs on both elbows. She wears an oversized parka in the hot "
    "fluorescent rose ink, worn open with its sleeves shoved up past her elbows, patched all over with square patches "
    "of black and of white held on with big safety pins; a plain white T-shirt under it; black leggings ripped at both "
    "knees; white high-top sneakers. A grey canvas bag hangs across her back on a strap, and a fat, battered paper zine "
    "sticks out of it. Her skateboard: a battered deck painted white, its edges chipped, with a crude black ink star "
    "drawn on it, pale grey trucks and four plain white wheels."
)

VELVET = (
    "Velvet, the dark gods' salesman: a tall, thin, elegant skater, a young unlined face left white paper with old, "
    "tired, heavy-lidded eyes and a small easy smile; long straight black hair to his shoulders. He wears a long coat of "
    "black velvet to his shins, drawn as a solid black mass whose worn shine at the elbows, shoulders and folds is "
    "picked out in flat pale violet; a white shirt open at the neck; narrow black trousers; old black sneakers. His "
    "board is old and beautifully kept: a black deck with pale grey trucks and four white wheels, and it never touches "
    "the ground: it floats a finger's width above it on a thin line of ultraviolet light."
)

WHEELS = (
    "Wheels, an old woman skater and trader: small, sharp and wiry, a lined, shrewd face left white paper, short "
    "spiky white hair, a long scarf. She wears a cyan-teal mechanic's jacket with the sleeves rolled up over strong "
    "forearms, pockets stuffed with spanners, and grey work trousers cut off at the knee. Below each knee her legs are "
    "two thin steel struts ending in a skate truck with two hot rose wheels, so she stands and rolls on four wheels "
    "like a skate. She pulls a small two-wheeled cart behind her, stacked with skateboard decks."
)

TROOPER = (
    "A trooper of the Levy, the empire's conscript infantry: a thin, tired young conscript in a long grey-olive "
    "greatcoat far too big for him, its hem dragging, a dented round steel helmet that does not match his coat, "
    "puttees and huge boots; an empty canvas sack tied to his belt; a long plain bolt-action rifle with a long bayonet. "
    "His face is left white paper, thin and hungry, with a hopeful grin. No mask, no breathing hose, no goggles, no "
    "badge, no emblem and no skull anywhere on him; his coat and his steel are dull grey and grey-olive, never brown."
)

KNIGHT = (
    "One of the Unbending, the empire's armoured knights: a giant twice a man's height in tall, narrow plate armour of "
    "pale stone-grey steel, shaped like a cathedral pillar, all long vertical plates; slim sloping shoulders like a "
    "steeple's slates, with no big round shoulder plates; a tall smooth helm shaped like an upturned church bell that "
    "covers the whole head, with no eyes, no eye slit, no grille and no beak; a long plain grey surplice hanging to "
    "the knees with no badge, emblem, skull, eagle, wing, numeral or heraldry on it, and nothing on his back. He holds "
    "a long two-handed hammer whose head is a small iron church bell. He stands bolt upright and stiff, as if he "
    "cannot bend."
)

BRUTE = (
    "A brute of the Greedyguts, the green brutes of No Man's Land: huge, round-bellied, twice a man's height and nearly "
    "as wide, with skin of flat acid-green ink and a darker green second tone in its shade; a small bald head sunk into "
    "huge hunched shoulders, tiny hungry eyes, and a very wide jaw like a letterbox full of square flat teeth, with no "
    "tusks; a white cook's bib tied round its neck, a few plates of pale grey scrap iron strapped to its arms with "
    "rope, grey patched trousers and bare green feet. It carries a long iron fork like a pitchfork with three prongs. "
    "No fungus, no horns, no glyphs, no checks, no paint marks, no rust and no red anywhere on it."
)

ATTENDANT = (
    "An Attendant, one of the lord's servants: a tall, very thin skeleton made of polished silver metal, its skull "
    "smooth with two small round dark eyeholes and a calm, polite tilt; it wears a long museum guard's coat in a deep "
    "plum ink, buttoned to the throat with small pale lemon-yellow buttons, a plum peaked cap with a pale lemon band, "
    "and white cotton gloves. It carries a long soft broom and a folded polishing cloth. No glowing eyes, no green "
    "light, no weapons and no symbols anywhere on it; its silver is pale grey ink with bare paper for its shine."
)

LORD = (
    "Lord Alabaster, the collector: a very tall, very thin silver skeleton, polished pale silver-grey with bare paper "
    "for its shine, in a long dark plum frock coat with a high stiff collar, a white cravat and white cotton gloves; a "
    "small round lens on a fine chain held up to one eyehole; upright, fastidious and calm. No crown, no glowing eyes, "
    "no green light, no symbols."
)

# ---- the places -------------------------------------------------------------------------------------------------

PLACE = {
    "city": (
        "Holy Ground, the cathedral city: black gothic spires and buttresses and stairs a mile long of wet grey slate, "
        "iron handrails and bell towers, under a cold haze printed in flat cobalt-blue ink with a pale blue second tone; "
        "searchlight beams through the haze are bare white paper; the stone is grey ink and black line; no orange lamps"
    ),
    "front": (
        "No Man's Land, the front: trenches as deep as half-pipes and shell craters like bowls in pale grey concrete and "
        "dried grey mud, coils of wire, a wrecked tank, under a flat white overcast that is bare paper; a white flare "
        "hangs in the sky as a black ink star burst on white; the concrete is a pale grey ink and the mud a grey-green "
        "second tone; the brutes' acid green is the loudest thing in it"
    ),
    "dome": (
        "The Deep End, Lord Alabaster's dome: a painted noon sky inside the dome in one flat clear azure-blue ink, "
        "cloudless and shadowless, over sun-bleached pale concrete left as white paper with a pale grey second tone; "
        "pools, plazas and stair sets stand on grey stone plinths behind ropes of plum velvet on lemon-yellow posts"
    ),
}

# Story pictures and cards refer to the people by these words after their reference sheets.
REF_SHEET = "The reference image is the model sheet of this {who}. Draw that same {who} exactly, with the same face, hair, clothes, colours and board, in the new pose below."
REF_POSE = "The reference image is this same {who}. Draw it exactly the same, with the same build, clothes and colours, in the new pose below."
REF_PEOPLE = "The reference images show {list}. Draw those same characters exactly, with the same faces, clothes, colours and boards, in the scene below."


ACTIVE = [CORE_V1]  # the core block the stage being built is asked with


def j(*parts):
    return "\n".join(p for p in parts if p)


def sprite(out, pose, who, refs=(), ref_line=""):
    return {"out": f"../raw/{out}.png", "prompt": j(ref_line, SPRITE, f"Pose: {pose}", who, ACTIVE[0], FIGURE_CLOSING, SPRITE_BACKGROUND), "transparent": True, **({"refs": list(refs)} if refs else {})}


def sheet(out, what, who):
    return {"out": f"../raw/{out}.png", "prompt": j(what, who, ACTIVE[0], FIGURE_CLOSING, SHEET_BACKGROUND), "transparent": False}


def card(out, scene, place, refs=(), ref_line=""):
    return {"out": f"../raw/{out}.png", "prompt": j(ref_line, f"{CARD} {scene} The place: {PLACE[place]}.", ACTIVE[0], CARD_CLOSING, FRAMING), "transparent": False, **({"refs": list(refs)} if refs else {})}


def panel(out, scene, place, refs=(), ref_line=""):
    return {"out": f"../raw/{out}.png", "prompt": j(ref_line, f"{PANEL} {scene} The place: {PLACE[place]}.", ACTIVE[0], CARD_CLOSING, FRAMING), "transparent": False, **({"refs": list(refs)} if refs else {})}


def relic(out, what):
    return {"out": f"../raw/{out}.png", "prompt": j(f"{RELIC} {what}", ACTIVE[0], OBJECT_CLOSING, OBJECT_BACKGROUND), "transparent": True}


THREE_VIEWS = "A character model sheet of one {who}: three full-length views side by side of the same {who}, the same size and the same clothes in each: from the front, in three-quarter view facing right, and in profile facing right."

ACTIVE[0] = CORE_V1
STAGE1 = [
    sheet("sheet.player", THREE_VIEWS.format(who="girl standing on her skateboard"), SCUFF),
    sheet("sheet.villain", THREE_VIEWS.format(who="man standing on his floating skateboard"), VELVET),
    sprite("char.trooper.idle", "standing in three-quarter view facing screen-left, the rifle held across his body with its bayonet up, the empty sack at his hip, leaning forward eagerly as if he has just spotted something worth taking.", TROOPER),
    sprite("char.brute.idle", "standing in three-quarter view facing screen-left, hunched forward, the long fork held upright like a staff, its wide jaw hanging open and drooling, licking its lips.", BRUTE),
    sprite("char.attendant.idle", "standing very straight in three-quarter view facing screen-left, the broom held upright at its side like a guard's pike, the cloth folded over its other arm, head politely tilted.", ATTENDANT),
    sprite("char.knight.idle", "standing bolt upright facing screen-left in three-quarter view, the bell-headed hammer planted head-down on the ground before him, both gauntlets on its handle.", KNIGHT),
    sprite("char.wheels.idle", "standing on her wheeled struts in three-quarter view facing screen-right, one hand on her hip and the other on the cart's handle behind her, looking ahead with a shrewd half-smile.", WHEELS),
    relic("relic.marble_wheels", "four skateboard wheels turned from pale grey marble veined with thin black lines, on a short steel axle, as taken from the floor of a cathedral nave."),
    relic("relic.bell_truck", "one skateboard truck of dark grey iron cast in the shape of a small church bell, its kingpin a bell's clapper, with two white wheels."),
    relic("relic.ration_grip", "a square sheet of black skateboard griptape cut from a ration tin's lid, its corners curling, with a hot rose star drawn on it in marker."),
]

S_PLAYER = ["../raw/sheet.player.png"]
S_VILLAIN = ["../raw/sheet.villain.png"]

STAGE2 = [
    sprite("char.player.idle", "riding her skateboard toward screen-right, side-on, knees bent, weight low and balanced, arms loose, looking straight ahead with a cheerful, set grin; all four wheels on the ground.", SCUFF, S_PLAYER, REF_SHEET.format(who="girl")),
    sprite("char.player.attack", "at the top of an ollie toward screen-right, the board snapped up level under her feet in the air, knees tucked high, arms flung out for balance, her parka flying, at the moment of the trick.", SCUFF, S_PLAYER, REF_SHEET.format(who="girl")),
    sprite("char.player.hit", "knocked back toward screen-left off balance, one foot on the board as it skids away, arms windmilling, eyes squeezed shut, her bag swinging.", SCUFF, S_PLAYER, REF_SHEET.format(who="girl")),
    sprite("char.villain.idle", "standing at ease on his floating board in three-quarter view facing screen-right, arms folded, weight on one hip, looking down with a warm, knowing smile; the board floats a finger's width above where the ground would be.", VELVET, S_VILLAIN, REF_SHEET.format(who="man")),
    sprite("char.trooper.attack", "lunging toward screen-left with the bayonet thrust out at full length and the empty sack held open in his other hand, mouth open in a shout, at the moment of the thrust.", TROOPER, ["../raw/char.trooper.idle.png"], REF_POSE.format(who="trooper")),
    sprite("char.trooper.hit", "knocked back toward screen-right, his helmet flying off, the rifle flung up, the sack flapping, eyes squeezed shut.", TROOPER, ["../raw/char.trooper.idle.png"], REF_POSE.format(who="trooper")),
    sprite("char.brute.attack", "lunging toward screen-left and stabbing the long fork down at full reach, its huge jaw wide open to bite, at the moment the fork strikes.", BRUTE, ["../raw/char.brute.idle.png"], REF_POSE.format(who="brute")),
    sprite("char.brute.hit", "rocking back toward screen-right, belly first, its bib flapping, the fork flung up, jaw clamped shut, tiny eyes squeezed tight.", BRUTE, ["../raw/char.brute.idle.png"], REF_POSE.format(who="brute")),
    sprite("char.attendant.attack", "stepping toward screen-left and sweeping the long broom low and hard across the ground at full stretch, at the moment of the sweep, still perfectly polite.", ATTENDANT, ["../raw/char.attendant.idle.png"], REF_POSE.format(who="attendant")),
    sprite("char.attendant.hit", "knocked back toward screen-right, its cap jolted askew, the broom flung up, one silver hand raised in polite protest.", ATTENDANT, ["../raw/char.attendant.idle.png"], REF_POSE.format(who="attendant")),
]

PEOPLE_SCUFF = REF_SHEET.format(who="girl").replace("in the new pose below", "in the scene below")

STAGE3 = [
    card("card.ollie", "Scuff, the small teenage skater in the hot rose parka, ollies off the top step of an enormous grey slate stair a mile long, high in the air over the steps, the board under her feet; far below, a column of conscripts in grey-olive greatcoats looks up with empty sacks.", "city", S_PLAYER, PEOPLE_SCUFF),
    card("card.grind", "Scuff, the small teenage skater in the hot rose parka, grinds down a long iron cathedral handrail on her board's trucks, arms out, past a black gothic buttress; a searchlight beam crosses the haze behind her.", "city", S_PLAYER, PEOPLE_SCUFF),
    card("card.kickflip", "Scuff, the small teenage skater in the hot rose parka, kickflips across a deep trench, the board spinning under her feet in mid-air; below in the trench a huge acid-green brute in a white bib reaches up after her with a long fork, too late.", "front", ["../raw/sheet.player.png", "../raw/char.brute.idle.png"], REF_PEOPLE.format(list="Scuff, the girl skater (the first), and a green brute (the second)")),
    card("card.carve", "Scuff, the small teenage skater in the hot rose parka, carves round the wall of a huge round shell crater as if it were a bowl, leaning hard into the turn, a long curved line of black ink trailing behind her wheels; a white flare hangs in the overcast.", "front", S_PLAYER, PEOPLE_SCUFF),
    card("card.drop_in", "Scuff, the small teenage skater in the hot rose parka, stands on the coping of a drained pool raised on a stone plinth, the tail of her board over the edge, about to drop in; behind her a tall silver skeleton Attendant in a plum coat holds up one white-gloved finger, about to ask her to step off.", "dome", ["../raw/sheet.player.png", "../raw/char.attendant.idle.png"], REF_PEOPLE.format(list="Scuff, the girl skater (the first), and a silver Attendant (the second)")),
    card("card.seven_twenty", "Scuff, the small teenage skater in the hot rose parka, high in the air above a deep, wide, pale drained pool, spinning two full turns with her board under her feet, the turns drawn as two bold curved black ink spin-lines round her; far below, a faded '720' on the pool's far wall is shown only as a smudge, with no readable writing.", "dome", S_PLAYER, PEOPLE_SCUFF),
    # Asked again: the first griptape came back with a pentagram on it, an occult mark nobody asked for (section 12).
    relic("relic.ration_grip", "a square sheet of pale grey skateboard griptape cut from a ration tin's lid, its corners curling up, with a crude hot rose arrow pointing forward drawn on it in marker; no star, no pentagram and no other symbol."),
    panel("panel.intro_1", "The city at its full height: black gothic spires, bell towers and a stair a mile long climbing into the haze. On every bridge marches a long column of small conscripts in grey-olive greatcoats; on the high city wall stands a rank of the Unbending, four armoured knight-giants in tall stone-grey plate with smooth bell-shaped helms and no faces, all alike, as still as statues, holding bell-headed hammers. High above all of them, on a thin iron handrail against the haze, one small figure on a skateboard in a hot rose parka balances and looks out. Searchlight beams cross the haze.", "city", ["../raw/sheet.player.png", "../raw/char.knight.idle.png"], REF_PEOPLE.format(list="Scuff, the girl skater (the first), and one of the Unbending, the armoured knights (the second)")),
    panel("panel.act1_lift", "A whole city square of grey slate ledges and handrails is lifting out of the street on four great iron chains that come down out of the haze, tilting as it rises, a velvet rope of plum already hung round its ledges. In the middle of it Scuff, the small skater in the hot rose parka, rides off the square's rising edge toward the rooftops, mid-air. In a high iron gallery in the haze above, Lord Alabaster, a very tall thin silver skeleton in a dark plum frock coat, watches through a lens on a chain; an Attendant, a silver skeleton in a plum coat and cap, stands at the square's edge with a velvet rope. Where the square has left the street there is a clean square hole.", "city", ["../raw/sheet.player.png", "../raw/char.attendant.idle.png"], REF_PEOPLE.format(list="Scuff, the girl skater (the first), and a silver Attendant in a plum coat (the second); the lord is drawn after this description") + f"\nLord Alabaster: {LORD}"),
]


ACTIVE[0] = CORE
STAGE4 = [
    card("card.kickflip", "Scuff, the small teenage skater in the hot rose parka, kickflips across a deep trench, the board spinning under her feet in mid-air; below in the trench a huge acid-green brute in a white bib reaches up after her with a long fork, too late. Far off in the white sky hangs a flare: a small round white ball with a short trail of grey smoke, no rays and no star.", "front", ["../raw/sheet.player.png", "../raw/char.brute.idle.png"], REF_PEOPLE.format(list="Scuff, the girl skater (the first), and a green brute (the second)")),
    card("card.grind", "Scuff, the small teenage skater in the hot rose parka, grinds down a long iron cathedral handrail on her board's trucks, arms out, past a black gothic buttress; a searchlight beam crosses the haze behind her.", "city", S_PLAYER, PEOPLE_SCUFF),
    card("card.carve", "Scuff, the small teenage skater in the hot rose parka, carves round the wall of a huge round shell crater as if it were a bowl, leaning hard into the turn, a long curved line of ink trailing behind her wheels; the crater is dry grey concrete and grey mud, with no puddles and no cracks of light; a small round white flare hangs in the overcast.", "front", S_PLAYER, PEOPLE_SCUFF),
    card("card.drop_in", "Scuff, the small teenage skater in the hot rose parka, stands on the coping of a drained pool raised on a stone plinth, the tail of her board over the edge, about to drop in; behind her a tall silver skeleton Attendant in a plum coat holds up one white-gloved finger, about to ask her to step off. Behind them only plinths, stair sets and plum ropes under the flat azure noon; no statue, no throne and no seated figure.", "dome", ["../raw/sheet.player.png", "../raw/char.attendant.idle.png"], REF_PEOPLE.format(list="Scuff, the girl skater (the first), and a silver Attendant (the second)")),
    card("card.seven_twenty", "Scuff, the small teenage skater in the hot rose parka, high in the air above a deep, wide, pale drained pool, spinning two full turns with her board under her feet, the turns drawn as two bold curved ink spin-lines round her; the dome's flat azure noon behind her, plum ropes on lemon posts round the pool's edge, and nothing else: no statue, no throne, no figure but her, and no writing.", "dome", S_PLAYER, PEOPLE_SCUFF),
]


# The Lift asked again: the first put the gods' crack in the sky and a guard's cap on the lord, so he read as one of
# his own Attendants (section 12).
STAGE5 = [
    panel("panel.act1_lift", "A whole city square of grey slate ledges and handrails is lifting out of the street on four great iron chains that come down out of the haze, tilting as it rises, a velvet rope of plum already hung round its ledges. In the middle of it Scuff, the small skater in the hot rose parka, rides off the square's rising edge toward the rooftops, mid-air. In a high iron gallery in the haze above, Lord Alabaster watches through a lens on a chain: he is bare-headed, his silver skull uncovered, with no cap and no hat, taller and thinner than his servants, in a long frock coat. An Attendant, a silver skeleton in a plum coat and a plum peaked cap, stands at the square's edge with a velvet rope. Where the square has left the street there is a clean square hole. The sky is haze and searchlights only.", "city", ["../raw/sheet.player.png", "../raw/char.attendant.idle.png"], REF_PEOPLE.format(list="Scuff, the girl skater (the first), and a silver Attendant in a plum coat (the second); the lord is drawn after this description") + f"\nLord Alabaster: {LORD}"),
]


def packet():
    out = []

    def block(head, text):
        out.append(f"### {head}\n\n```\n{text}\n```\n")

    block("Core block", CORE)
    block("Figure closing", FIGURE_CLOSING)
    block("Card closing", CARD_CLOSING)
    block("Object closing", OBJECT_CLOSING)
    block("Frame line for sprites", SPRITE)
    block("Frame line for cards", CARD)
    block("Frame line for story pictures", PANEL)
    block("Frame line for relics", RELIC)
    block("Background line for sprites", SPRITE_BACKGROUND)
    block("Background line for objects", OBJECT_BACKGROUND)
    block("Background line for model sheets", SHEET_BACKGROUND)
    block("No-text line for pictures", FRAMING)
    out.append("## Character inks\n")
    for name, text in (("Scuff", SCUFF), ("Velvet", VELVET), ("Wheels", WHEELS), ("A trooper of the Levy", TROOPER), ("One of the Unbending", KNIGHT), ("A brute of the Greedyguts", BRUTE), ("An Attendant", ATTENDANT), ("Lord Alabaster", LORD)):
        out.append(f"- **{name}**: {text}")
    out.append("\n## Place lines\n")
    for k, text in PLACE.items():
        out.append(f"- **{k}**: {text}")
    return "\n".join(out)


def main():
    if sys.argv[1:] == ["packet"]:
        print(packet())
        return
    JOBS.mkdir(parents=True, exist_ok=True)
    for i, stage in enumerate((STAGE1, STAGE2, STAGE3, STAGE4, STAGE5), 1):
        f = JOBS / f"stage{i}.json"
        if f.exists() and "--all" not in sys.argv:
            print(f"jobs/stage{i}.json: kept, the record of what ran")
            continue
        f.write_text(json.dumps(stage, indent=1) + "\n")
        print(f"jobs/stage{i}.json: {len(stage)} jobs")


if __name__ == "__main__":
    main()
