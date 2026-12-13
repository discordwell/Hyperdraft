"""This draft's image jobs: the style's blocks, and every picture asked of the image tool, in three stages.

  python3 jobs.py            writes ../jobs/stage1.json, stage2.json and stage3.json
  python3 jobs.py packet     prints the blocks in the packet format (yard/tools/art/packets.ts), for the document

Each job is run by the image tool alone: `python3 yard/tools/art/codex_image.py batch ../jobs/stageN.json`. Stage 1
needs nothing; stage 2 takes the model sheets and the first poses of stage 1 as references; stage 3 takes stage 1's
sheets and the engine. A prompt is its blocks joined by newlines, in the packet's order: what the picture is, the pose
or the scene, who is in it, the core block, the closing, the background or framing line.
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
JOBS = HERE.parent / "jobs"

# ---- the blocks -------------------------------------------------------------------------------------------------

CORE_V1 = (
    "Style: a painted illustration for a Western horror comedy, in broad flat planes like a moonlit oil sketch "
    "simplified to poster shapes: big simple shapes, a few confident strokes, no fine texture, no hatching, no grain. "
    "Every figure and machine is drawn in full and reads as one solid shape, with a thin deep bottle-green contour line, "
    "and the edges that face the moon (its top and its left side) carry a thin bright rim of lime-green moonlight. "
    "The light is a huge lime-green moon, a yellow-green halfway between lemon and leaf green: it lays a cool "
    "yellow-green on every lit top and edge. The shade is deep bottle green or deep plum, and nothing is black: the "
    "darkest tone is a deep bottle green. Hell's fire burns cold: the stolen engine's firebox, lamps and sparks burn "
    "lime-white, and the Devil's branding fires and furnaces burn blue-white. The one warm colour is a deep raspberry "
    "rose (a cool crimson-pink leaning to magenta, never scarlet, never orange), and it marks only what the Devil owns: "
    "his tags, his brands, his danger flags and the driving wheels of his engine. No orange, no gold, no brass, no "
    "copper, no yellow-orange, no red-orange and no warm brown light anywhere."
)

# Stage 1's first pictures were asked with CORE_V1. Opened and measured, they failed two ways. The engine and the Devil
# came back dark green, since "nothing is black" left no black for the things the story calls black (synthesis 13), and
# with the cars and the stoker green too the cast was one family of hue. And the tool painted every shade far darker
# than asked: the cars, the hound and the machine read 31% to 42% near-black, the cast 32% (the art check), so the
# figures were dark shapes and a treatment led by near-black is one the stage fails. CORE keeps the shade light and
# coloured, gives the Devil's own black back as a dark charcoal plum, and asks for clear colour where the moon falls.
# Everything but Daisy's sheet (3% near-black) was asked again with it (stages 2 and 3); the first pictures are kept
# in the draft's scratch, out of the lane.
CORE = (
    "Style: a painted illustration for a Western horror comedy, in broad flat planes like a moonlit oil sketch "
    "simplified to poster shapes: big simple shapes, a few confident strokes, no fine texture, no hatching, no grain. "
    "Every figure and machine is drawn in full and reads as one solid shape, with a thin deep bottle-green contour line, "
    "and the edges that face the moon (its top and its left side) carry a thin bright rim of lime-green moonlight. "
    "The light is a huge lime-green moon, a yellow-green halfway between lemon and leaf green: it lays a clear "
    "yellow-green on every lit top and edge. Shade is light and soft, never deep: a shadow side is a dusky sage green or "
    "a dusky mauve at a middle value, so every part keeps its own colour in shadow, and only the thin contour line is "
    "dark. Nothing is black. The Devil's own black (his coat, hat and boots, his horse, and his engine's iron) is a dark "
    "charcoal plum with lighter plum-grey planes where it turns, and the lime on its edges. Colours are clear where the "
    "moon falls. Hell's fire burns cold: the stolen engine's firebox, lamps and sparks burn lime-white, and the "
    "Devil's branding fires and furnaces burn blue-white. The one warm colour is a deep raspberry rose (a cool "
    "crimson-pink leaning to magenta, never scarlet, never orange), and it marks only what the Devil owns: his tags, his "
    "brands, his danger flags and the driving wheels of his engine. No orange, no gold, no brass, no copper, no "
    "yellow-orange, no red-orange and no warm brown light anywhere."
)

FIGURE_CLOSING = (
    "One flat colour on each large part with one step of shade and the lime rim; hair, cloth and hide are a few big "
    "shapes, never many small locks or folds. A figure's own colours are the ones its description names; the moon "
    "only lights them."
)

CARD_CLOSING = (
    "A few large flat shapes and wide calm areas of sky and ground; nothing small and busy. The place takes its colour "
    "from its own ground, sky, smoke and stone under the lime moon; where it is dark, the dark is a dusky bottle green, "
    "plum or iron blue at a middle value, never black. The rose is only on what the Devil owns."
)

OBJECT_CLOSING = (
    "One object alone, drawn whole and centred, seen slightly from the side, with its lime rim; a few flat planes; no "
    "hands, no figure and no scenery."
)

SPRITE_BACKGROUND = (
    "Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection, "
    "glow, smoke, steam, dust or motion lines."
)
OBJECT_BACKGROUND = (
    "Background: fully transparent. Only the object, with no backdrop, table, shadow, reflection, glow or smoke."
)
SHEET_BACKGROUND = (
    "Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in "
    "frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters."
)
FRAMING = (
    "The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no "
    "numbers, no signs with writing, no signature."
)
SPRITE = (
    "One full-body 2D game character sprite, one figure only. Full body in frame, top to bottom, centred, filling about "
    "70% of the canvas height, with clear margins."
)
CARD = (
    "A card illustration for a Western horror comedy card game set in Cow Hell, wide landscape format, with everything "
    "that matters in the middle of the picture, inside the middle two-thirds of its width and the middle half of its "
    "height, which is all the card shows:"
)
PANEL = "A story picture for a Western horror comedy set in Cow Hell, wide landscape format, shown whole on the screen:"
RELIC = "An object for a Western horror comedy card game set in Cow Hell, a fitting bolted onto a stolen steam engine. Object:"

# The places, from the story's own ground, light and dark (story synthesis 5.2 and 13).
PLACE = {
    "cab": (
        "inside the cab of the stolen locomotive at night: black-green iron walls with pale steel rivets, the round "
        "firebox door open on a lime-white fire, the iron footplate, a coal shovel, gauges with pale steel rims, the "
        "whistle cord, and a long black frock coat on a hook; through the cab window the violet dusk of Cow Hell and the "
        "lime-green moon"
    ),
    "low": (
        "the Low Country at the bottom of Cow Hell: grey fence pens in rows to the horizon, dead range of grey-green "
        "grass, bone-pale dust, black-green wire fences and dry creek beds, under a violet dusk that never ends, with a "
        "huge lime-green moon high in it lighting the grass tops lime; small blue-white branding fires far off; the "
        "shadows are deep plum"
    ),
    "works": (
        "the Steerworks on the slag flats: blue-grey slag, gunmetal iron, cinder roads, foundries, cranes and chimneys "
        "stacked like haystacks, under a sky of iron-blue smoke; furnace mouths glow blue-white, white steam rises, and "
        "a huge lime-green moon sits on the horizon behind the steam and lights it lime; the shadows are iron blue"
    ),
    "high": (
        "the high range over the moon: pale ash-grey grass and violet rock canyons crossed by tall wooden trestles, the "
        "line so high that a huge lime-green moon hangs below it and lights everything from beneath; burning trestles "
        "flame lime-white and lemon, never orange; far ahead along the rim the first light is pale rose and lemon; the "
        "shadows are deep bottle green"
    ),
}

# The people, as the style paints them (story synthesis 4 and 13, "To T6, the look").
DAISY = (
    "Daisy, a dairy cow: a real cow's shape on four legs, never standing upright, never a mascot: a long body, a deep "
    "chest, a straight back with a bony hip, thin legs with cloven hooves, a long face with a broad muzzle, big dark "
    "eyes, ears held out sideways and two short curved pale horns. She is white with big irregular patches of dark, "
    "cool coffee brown: one over her left eye and ear, a big one on her side and one on her rump. Her muzzle is pale "
    "grey-pink. In her left ear is a plain flat rectangular tag, a tab shape and never round, of deep raspberry rose "
    "with no writing on it. No brand, no collar, no bell, no clothes. She is plain, dry and set on getting out: a level "
    "gaze, never cute."
)
DEVIL = (
    "the Devil as a courteous cattleman: very tall and thin, long-legged, in a long black frock coat to his knees, a "
    "black waistcoat, a white shirt with a thin black string tie, black trousers and tall black riding boots, and a "
    "wide flat-brimmed black hat with a low crown and a deep raspberry-rose hatband; two short curved horns of pale bone "
    "come up through two holes cut in the brim. His skin is the pale grey of cold ash, never red; a long narrow face "
    "with high cheekbones, a neat pointed black beard and a thin moustache, pale lime-green eyes and a small polite "
    "smile. Long thin pale-grey hands. His coat, waistcoat, trousers, boots and hat are the Devil's own black, a dark charcoal plum with plum-grey planes where the cloth turns, never green."
)
HORSE = (
    "his horse: a magnificent black horse, the Devil's own dark charcoal plum with plum-grey planes on its muscles, huge, long-legged and powerful, its long mane and tail streaming, its eyes "
    "pale lime-green, with a black saddle and bridle and a deep raspberry-rose saddle cloth"
)
CLINKER = (
    "Clinker, the Devil's stoker: a small imp about as tall as a cow's knee, soot-grey: a dusky charcoal grey with a faint plum cast, never green, paler grey on his belly, "
    "round-bellied, with thin arms and legs, big flat feet, a big round head with two stubby horns, pointed ears, big "
    "round pale eyes, a wide mouth and a thin tail ending in a tuft. He wears a little peaked cap of grey-and-white "
    "ticking stripes and a grey neckerchief. He holds a coal shovel taller than he is, with a few lime-white coals "
    "glowing on its blade. He is a small creature, not made of fire."
)
HAND = (
    "one of the Devil's brand crew: a lanky devil cowhand, thin as a rail, with long arms and legs, in a battered "
    "wide-brimmed grey hat with two short black horns through holes in its brim, a dusty grey-green shirt with rolled "
    "sleeves, a canvas apron, chaps of grey canvas and boots with spurs. His skin is the pale grey of ash; a long thin "
    "face with a mean grin and a thin pointed tail. He carries a long iron branding iron whose head, the Devil's own "
    "mark (a plain ring with two short horns on top), glows blue-white hot."
)
MACHINE = (
    "a machine of the Company Town's own make: a tall narrow riveted iron boiler standing on two thick jointed iron "
    "legs with flat round feet, a short smokestack on top, a pointed Gothic-arch grille in its chest through which a "
    "blue-white furnace glows, and two long jointed iron piston arms ending in heavy iron clamps. Its iron is gunmetal "
    "blue-grey at a middle value with lighter steel-blue planes where it is lit, riveted, with pale steel pistons, and a small raspberry-rose plate with the Devil's mark (a "
    "plain ring with two short horns on top) is bolted on its chest. It has no face and no eyes: its front is a furnace "
    "grille."
)
HOUND = (
    "one of the Devil's hounds: a long, lean, long-legged hound like a coyote stretched thin, with a narrow head, big "
    "pointed ears, a long thin muzzle, a ragged ridge of hair along its spine and a thin tail. Its coat is ash grey with "
    "soft mauve shadow, its eyes small and pale lime-green, never red; a small raspberry-rose tag hangs from the ring of "
    "its plain grey collar."
)
ENGINE = (
    "the Devil's own steam locomotive, a long tall nineteenth-century American engine, with its tender coupled behind "
    "it: four big driving wheels, a tall flared smokestack with a crown of iron spikes, a big square headlamp, a "
    "pointed cowcatcher of iron bars at the front, a long high boiler with two domes, a bell and a whistle, and a tall "
    "cab with a curved roof and a big open side window with nobody in it. Its iron is the Devil's own black, a polished "
    "dark charcoal plum with plum-grey planes where it curves, never green, with pale silver-grey steel trim, never brass and never gold: the boiler bands, the handrails and the long connecting rods "
    "are pale steel. The four driving wheels are painted deep raspberry rose with pale steel rims and spokes. The "
    "firebox under the cab glows lime-white through its grate and the headlamp burns lime-white. Gothic iron: pointed "
    "arches over the cab window and a row of small iron spikes along the cab roof. The tender is a low iron box heaped "
    "with coal glowing faintly lime between the lumps, on its own small wheels. No face on the front of the smokebox, "
    "no eyes and no legs."
)
CARS = (
    "railroad cars for the same train, in a row with wide empty gaps between them, each seen exactly side-on from its "
    "left side, all at the same scale with the same wheel size and nearly the same length, each on its own two "
    "four-wheeled trucks with an iron coupling at each end. All are built of weathered silver-grey wood planks and "
    "mid sage-green iron with pale steel fittings, never brass: they are lighter than the engine they are coupled to. From left to right:"
)

# Story pictures and cards refer to the people by these short words after their reference sheets.
REF_SHEET = (
    "The reference image is a character model sheet showing one {who} from the front, in three-quarter view and in "
    "profile. Draw that same character, matching the face, horns, hat, clothes, markings, colours and proportions "
    "exactly. This is a new image, not an edit of the reference."
)
REF_POSE = (
    "The reference image shows this same {who}. Draw the same {who}, matching its shape, face, clothes, colours and "
    "proportions exactly, in the new pose below. This is a new image, not an edit of the reference."
)
REF_PEOPLE = (
    "The reference images show {list}. Draw those same characters and that same engine, each matching its shape, face, "
    "markings, clothes and colours exactly unless the scene below says otherwise. This is a new image, not an edit of "
    "the references."
)


def j(*parts):
    return "\n".join(p for p in parts if p)


def sprite(out, pose, who, refs=(), ref_line="", core=None):
    return {"out": f"../raw/{out}.png", "prompt": j(ref_line, SPRITE, f"Pose: {pose}", who, core or CORE, FIGURE_CLOSING, SPRITE_BACKGROUND), "transparent": True, **({"refs": list(refs)} if refs else {})}


def card(out, scene, place, refs=(), ref_line=""):
    return {"out": f"../raw/{out}.png", "prompt": j(ref_line, f"{CARD} {scene} The place: {PLACE[place]}.", CORE, CARD_CLOSING, FRAMING), "transparent": False, **({"refs": list(refs)} if refs else {})}


def panel(out, scene, place, refs=(), ref_line=""):
    return {"out": f"../raw/{out}.png", "prompt": j(ref_line, f"{PANEL} {scene} The place: {PLACE[place]}.", CORE, CARD_CLOSING, FRAMING), "transparent": False, **({"refs": list(refs)} if refs else {})}


def relic(out, what):
    return {"out": f"../raw/{out}.png", "prompt": j(f"{RELIC} {what}", CORE, OBJECT_CLOSING, OBJECT_BACKGROUND), "transparent": True}


def villain_sheet(core):
    return {"out": "../raw/sheet.villain.png", "transparent": False, "prompt": j(
        "A character model sheet of one man: three full-length views side by side of the same man standing, the same size and the same clothes in each: from the front, in three-quarter view facing right, and in profile facing right.",
        DEVIL, core, FIGURE_CLOSING, SHEET_BACKGROUND)}


def engine_job(core):
    return {"out": "../raw/char.engine.idle.png", "transparent": True, "prompt": j(
        "One 2D game sprite of a whole steam train engine and its tender, seen exactly side-on from its left side, heading to screen-right: the tender on the left, the engine on the right with its cowcatcher at the right edge, the whole of both in frame, filling about 90% of the canvas width, with clear margins.",
        ENGINE, core, FIGURE_CLOSING, SPRITE_BACKGROUND)}


# Stage 1 as first asked, with core. jobs/stage1.json is its record and is not written again; each raw picture's
# provenance file beside it holds the exact prompt it was made from. The engine and the Devil's sheet were asked again
# in stage 2 with CORE; the first two are kept out of the lane, in the draft's scratch.
def first_jobs(core):
    """Stage 1's nine jobs, with the core given."""
    return [
        {"out": "../raw/sheet.player.png", "transparent": False, "prompt": j(
            "A character model sheet of one cow: three views side by side of the same cow standing on four legs, the same size and the same markings in each: from the front, in three-quarter view facing right, and in profile facing right.",
            DAISY, core, FIGURE_CLOSING, SHEET_BACKGROUND)},
        villain_sheet(core),
        engine_job(core),
        {"out": "../raw/sheet.cars_a.png", "transparent": True, "prompt": j(
            f"One 2D game sprite sheet of three {CARS} "
            "1. a coal car: an open iron hopper heaped with coal whose cracks glow lime-white, a big coal shovel stuck upright in the heap; "
            "2. a hammer car: a flatcar carrying a tall sage-green iron steam hammer in an iron frame, its heavy head raised high on its piston rod; "
            "3. a dining car: an open-sided flatcar with a roof on four thin posts and no walls, holding one small table with a white cloth and a lamp burning lime-white, and two empty chairs.",
            core, FIGURE_CLOSING, "Background: fully transparent. Only the three cars, with no backdrop, rails, ground, shadow, smoke or steam.")},
        {"out": "../raw/sheet.cars_b.png", "transparent": True, "prompt": j(
            f"One 2D game sprite sheet of three {CARS} "
            "1. an empty flatcar: a bare plank deck with a low row of iron stakes along its edge, and nothing on it; "
            "2. a boiler car: a flatcar carrying a big round iron boiler bound with iron straps, with a pressure gauge with a pale steel rim and a safety valve on top, its seams glowing lime-white; "
            "3. a caboose: a small wooden car with a little lookout cupola on its roof, an open platform with an iron railing at its left end, a lantern hanging there, and its small windows lit lime-white.",
            core, FIGURE_CLOSING, "Background: fully transparent. Only the three cars, with no backdrop, rails, ground, shadow, smoke or steam.")},
        sprite("char.hand.idle", "standing in three-quarter view facing screen-left, the long branding iron resting on his shoulder, weight on one hip, grinning.", HAND, core=core),
        sprite("char.machine.idle", "standing square in three-quarter view facing screen-left, its arms hanging, its furnace glowing.", MACHINE, core=core),
        sprite("char.hound.idle", "standing in profile facing screen-left, head low, hackles up, lips drawn back over thin teeth, tail held straight out.", HOUND, core=core),
        sprite("char.stoker.idle", "standing in three-quarter view facing screen-right, the big shovel planted beside him, one hand on his hip, looking up with a proud, sooty grin.", CLINKER, core=core),
    ]

STAGE1 = first_jobs(CORE_V1)

S_PLAYER = ["../raw/sheet.player.png"]
S_VILLAIN = ["../raw/sheet.villain.png"]
S_ENGINE = ["../raw/char.engine.idle.png"]

STAGE2 = [j_ for j_ in first_jobs(CORE) if j_["out"] != "../raw/sheet.player.png"] + [
    sprite("char.player.idle", "standing on all four legs in profile facing screen-right, head up, looking straight ahead with a level, dry look, ears out, tail hanging.", DAISY, S_PLAYER, REF_SHEET.format(who="cow")),
    sprite("char.player.attack", "lunging toward screen-right, her neck stretched forward and her head held high, mouth wide open in a loud bellow, one foreleg raised and striking forward at the moment it lands, her tail flung up behind.", DAISY, S_PLAYER, REF_SHEET.format(who="cow")),
    sprite("char.player.hit", "jolted backward toward screen-left, her head tossed up and away, eyes squeezed shut, ears flat back, forelegs splayed, staggering.", DAISY, S_PLAYER, REF_SHEET.format(who="cow")),
]

PEOPLE_CAB = REF_PEOPLE.format(list="Daisy, a brown-and-white dairy cow (the first), and Clinker, a small soot-dark imp stoker (the second)")
STAGE3 = [
    sprite("char.hand.attack", "lunging toward screen-left and swinging the glowing branding iron down in a great overhead arc, at the moment it strikes: the iron's head at its lowest, a burst of blue-white sparks at its tip.", HAND, ["../raw/char.hand.idle.png"], REF_POSE.format(who="cowhand")),
    sprite("char.hand.hit", "knocked back toward screen-right, his hat flying off his horns, the branding iron flung up, arms flailing, eyes squeezed shut.", HAND, ["../raw/char.hand.idle.png"], REF_POSE.format(who="cowhand")),
    sprite("char.machine.attack", "stepping toward screen-left and punching one piston arm straight out at full length, its clamp open, a jet of blue-white steam bursting from its elbow.", MACHINE, ["../raw/char.machine.idle.png"], REF_POSE.format(who="machine")),
    sprite("char.machine.hit", "rocking back toward screen-right on one leg, a seam on its boiler burst open with white steam, rivets flying, one arm thrown up.", MACHINE, ["../raw/char.machine.idle.png"], REF_POSE.format(who="machine")),
    sprite("char.hound.attack", "leaping toward screen-left at full stretch, jaws wide open, forelegs reaching, at the moment of the bite.", HOUND, ["../raw/char.hound.idle.png"], REF_POSE.format(who="hound")),
    sprite("char.hound.hit", "knocked tumbling back toward screen-right, yelping, legs splayed, ears flat.", HOUND, ["../raw/char.hound.idle.png"], REF_POSE.format(who="hound")),
    sprite("char.villain.idle", "the Devil riding his horse at a full gallop toward screen-right, seen side-on, sitting tall and easy in the saddle, his head turned back over his shoulder to look toward screen-left with a polite, cold smile, one hand on the reins and the other touching the brim of his hat; the horse in full stride, all four legs clear.", f"{DEVIL} And {HORSE}.", S_VILLAIN, REF_SHEET.format(who="man")),
    card("card.coal_shovel", "Clinker the small soot-dark imp heaves a shovel of glowing lime-white coal into the open firebox door; behind him Daisy the brown-and-white cow stands with all four hooves on the iron floor, never rearing and never on her hind legs, and looks ahead out of the cab window. The fire's lime-white light lies on both of them.", "cab", ["../raw/sheet.player.png", "../raw/char.stoker.idle.png"], PEOPLE_CAB),
    card("card.full_steam", "seen side-on, the stolen black-green engine with its raspberry-rose driving wheels tears past the pens, sparks streaming lime-white from its stack, and Daisy the brown-and-white cow leans far out of the cab window into the wind, ears blown back, eyes on the line ahead; far behind, two small riders on the fence line fall back.", "low", ["../raw/sheet.player.png", "../raw/char.engine.idle.png"], REF_PEOPLE.format(list="Daisy, a brown-and-white dairy cow (the first), and the stolen engine (the second)")),
    card("card.dining_car", "an open-sided dining car of the train rolls across the dead range: a flatcar with a roof on posts and no walls, one table with a white cloth and a lamp burning lime-white; two old brown-and-white cows sit at it eating hay off white plates, and one points her nose at the view. The dining car is seen alone on the line, with no engine and no other figure in the picture.", "low"),
    card("card.steam_hammer", "a flatcar of the stolen train, seen alone with no engine in the picture and nobody driving or riding it, carries a tall sage-green iron steam hammer that slams down onto the head of an iron machine of the Company Town running alongside on the next track, with a burst of lime-white sparks at the moment of contact.", "works", ["../raw/char.machine.idle.png"], REF_POSE.format(who="machine").replace("in the new pose below", "in the scene below")),
    card("card.coupling_rod", "a close side view of the stolen engine's big raspberry-rose driving wheels and the long pale steel connecting rods between them, pumping at full speed over the timbers of a wooden trestle, lime-white sparks flying off the rail where the wheels bite.", "high", S_ENGINE, REF_PEOPLE.format(list="the stolen engine").replace("Draw those same characters and that same engine", "Draw that same engine")),
    card("card.runaway_boiler", "the stolen engine seen side-on races across a burning wooden trestle, its boiler glowing lime-white hot along every seam and its safety valve screaming steam, while Clinker the small imp clings to the top of the tender holding his cap on.", "high", ["../raw/char.engine.idle.png", "../raw/char.stoker.idle.png"], REF_PEOPLE.format(list="the stolen engine (the first) and Clinker, a small soot-dark imp stoker (the second)")),
    relic("relic.headlamp", "a big square locomotive headlamp: a black-green iron lamp box with a round glass lens in a pale steel rim, a lime-white flame inside, and a row of small Gothic iron spikes along its top."),
    relic("relic.bell", "a locomotive bell hanging in its iron yoke: black-green iron with a pale steel rim, a deep raspberry-rose pull cord hanging from its lever."),
    relic("relic.whistle", "a big three-chime steam whistle of pale steel on a short black-green iron pipe, with a lever and a little pull chain."),
    panel("panel.intro_1", "Night. A long dusty road winds down into a canyon toward a violet glow far below. A long line of small cattle walks it nose to tail, driven by enormous dark riders on horses, tall as hills, whose heads and hats are lost in rising smoke, seen only as silhouettes with no eyes. Near the front of the line, Daisy, the brown-and-white dairy cow, turns her head to look back up the road at the last of the light, a thin band of lime-green over the top of the canyon.", "low", S_PLAYER, REF_SHEET.format(who="cow").replace("Draw that same character", "Draw that same cow in the scene below")),
    panel("panel.act3_open", "Side-on: the stolen black-green engine with its raspberry-rose driving wheels, steel connecting rods pumping and lime-white sparks flying from its stack, climbs across a tall wooden trestle high over a canyon; a huge lime-green moon hangs below the trestle and lights everything from beneath; far behind, the trestle burns with lime-white flames. Beside the train, on a high ridge of ash-grey grass level with the track, the Devil gallops his huge black horse, and he and his horse are as tall as the engine, half lost in smoke; he has stopped smiling and rides without a word, looking at the cab. In the cab window Daisy the brown-and-white cow looks straight ahead.", "high", ["../raw/sheet.villain.png", "../raw/char.engine.idle.png", "../raw/sheet.player.png"], REF_PEOPLE.format(list="the Devil (the first), the stolen engine (the second) and Daisy, a brown-and-white dairy cow (the third)") + f"\nThe Devil: {DEVIL} And {HORSE}."),
]


def packet():
    """The blocks in the packet format: each in the first fence under its `###` heading."""
    out = []
    def block(head, text):
        out.append(f"### {head}\n\n```\n{text}\n```\n")
    block("Core block, Acts 1 to 3", CORE)
    block("Figure closing", FIGURE_CLOSING)
    block("Card closing", CARD_CLOSING)
    block("Object closing", OBJECT_CLOSING)
    block("Frame line for relics", RELIC)
    block("Background line for sprites", SPRITE_BACKGROUND)
    block("Background line for objects", OBJECT_BACKGROUND)
    block("Background line for model sheets", SHEET_BACKGROUND)
    block("No-text line for pictures", FRAMING)
    out.append("## Character colours\n")
    for name, text in (("Daisy", DAISY), ("The Devil", DEVIL), ("The Devil's horse", HORSE), ("Clinker", CLINKER), ("A brand hand", HAND), ("A Company machine", MACHINE), ("A hound", HOUND), ("The engine", ENGINE)):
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
    for i, stage in enumerate((STAGE1, STAGE2, STAGE3), 1):
        f = JOBS / f"stage{i}.json"
        if i == 1 and f.exists():
            print("jobs/stage1.json: kept, the record of what ran")
            continue
        f.write_text(json.dumps(stage, indent=1, ensure_ascii=False) + "\n")
        print(f"jobs/stage{i}.json: {len(stage)} jobs")


if __name__ == "__main__":
    main()
