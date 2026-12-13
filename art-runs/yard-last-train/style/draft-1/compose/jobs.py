"""The jobs of style draft-1 (*Night Line*) for `yard/tools/art/codex_image.py batch`.

  python3 jobs.py            writes ../jobs/probe.json, ../jobs/a.json (no picture of this draft as a reference) and
                             ../jobs/b.json (poses, cars and story pictures painted from a's pictures)

The style blocks and each figure's colours are read from the draft's document (docs/yard/last-train/style/draft-1.md):
the first fence under each `###` heading, and the "Character colours" list. What each figure is and how it stands is
here. Every prompt is checked against the research's list of what belongs to one work before a job is written
(`banned`), and against the words that pull the barred look (orange on black).
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
DOC = ROOT / "docs/yard/last-train/style/draft-1.md"
JOBS = HERE.parent / "jobs"
BELONGS = ROOT / "docs/yard/last-train/research/belongs"
# Words that pull the barred look or name a game's own thing, beyond the research's match strings.
PULL = ("orange flame", "amber", "copper glow", "fiery orange", "pitch black", "jet black", "darkest dungeon", "monster train")


def norm(t):
    return " " + re.sub(r"[^a-z0-9]+", " ", t.lower()).strip() + " "


def banned(prompt):
    """The first match string the prompt holds, or None. The owner's own words (belongs/own.txt) are not match strings."""
    text = norm(prompt)
    for f in sorted(BELONGS.glob("*.json")):
        for row in json.loads(f.read_text())["rows"]:
            for m in row.get("match", []):
                if norm(m) in text:
                    return f"{row['id']} {m}"
    return next((p for p in PULL if norm(p) in text), None)


def blocks():
    text = DOC.read_text()
    part = text.split("## 2. The prompt blocks", 1)[1].split("## Character colours", 1)[0]
    out = {}
    for m in re.finditer(r"^### (.+?)\n(.*?)```\n(.*?)\n```", part, re.S | re.M):
        out[m.group(1).strip()] = m.group(3).strip()
    colours = {}
    sec = text.split("## Character colours", 1)[1].split("\n## ", 1)[0]
    for m in re.finditer(r"^- \*\*(.+?)\*\*: (.+)$", sec, re.M):
        colours[m.group(1)] = m.group(2).strip()
    return out, colours


B, COLOURS = blocks()
CORE, FIG, BG_SPRITE, BG_SHEET = B["Core block"], B["Figure closing"], B["Background line for sprites"], B["Background line for model sheets"]
PLACE_LIGHT, FIG_LIGHT = B["Light for places"], B["Light for figures"]
OBJ, CARD, PANEL, BACKDROP, NO_TEXT = B["Object closing"], B["Card closing"], B["Panel closing"], B["Backdrop line"], B["No-text line"]

WORLD = "From a comic Western game set in Cow Hell, the underworld where dead cattle go, at the bottom of which a stolen steam train is escaping: "
SPRITE = "One full-body 2D game character sprite, one figure only. Full body in frame, top to bottom and end to end, centred, filling about 70% of the canvas, with clear margins on every side."
TALL = "One full-body 2D game character sprite, one figure only, on a tall portrait canvas. Full body in frame from the top of the hat to the boots, centred, filling about 85% of the canvas height, with clear margins."
SHEET = (
    "A character model sheet of one animal on a wide canvas: the same animal three times side by side at the same scale, "
    "standing on four legs: in exact profile facing screen-right, in three-quarter view facing screen-right, and head-on from "
    "the front. Each view shows the whole animal from the tips of its ears to its hooves and the end of its tail, with clear "
    "space between the views and nothing cut off by the edge of the canvas."
)
FROM_SHEET = (
    "The reference image is a model sheet of this cow from three sides. Paint that same cow, matching her head, markings, "
    "ear tag, colours and proportions exactly. This is a new image, not an edit of the reference."
)
FROM_IDLE = (
    "The reference image is a full-length figure of this character. Paint the same character, matching its shape, face, "
    "clothes, colours and proportions exactly, now in the pose below. This is a new image, not an edit of the reference."
)
FROM_ENGINE = (
    "The reference image is the side view of this train's locomotive and tender. Paint one more vehicle of the same train in "
    "the same painted style, the same colours, the same iron, wheels and lining, at the same scale: its wheels the same size "
    "as the tender's wheels and its body the same height as the tender. This is a new image, not an edit of the reference."
)

DAISY = (
    "Daisy, a dairy cow who died and went to Cow Hell, and stole the Devil's own train. A plain, lean, bony dairy cow on four "
    "legs: a long straight back, big square hip bones, a deep barrel body, a small udder, thin straight legs with neat "
    "hooves, and a long tail with a tuft. Her head is long and calm, with big dark eyes under heavy lids and a level, dry, "
    "unimpressed look, and big ears held out sideways; she has no horns. She has no brand, no clothes, no harness and no "
    "bell. She is plainly a real animal drawn in a painted style, not a mascot: never standing upright, no hands, no smile. "
)
DEVIL = (
    "the Devil, a courteous old cattleman who bought every cow in Cow Hell. A very tall, lean gentleman, a head taller than "
    "any man, long-legged and narrow, standing very straight with his weight on one hip. He wears a wide flat-brimmed hat "
    "with two holes cut in its crown, and two short curved horns come up through them. His long lean face wears a thin, "
    "polite smile. He is in his shirtsleeves, with no coat. He holds a small thick tally book closed against his chest in one "
    "hand, and his other thumb is hooked in his waistcoat pocket. He is not a monster: no tail, no wings, no fangs, no "
    "hooves, no red skin; only the horns through his hat. "
)
CLINKER = (
    "Clinker, the stoker of the Devil's own engine: a small imp about as tall as a man's knee, round-bellied and short-legged, "
    "with a big round head, two stubby horns, big round eyes, a wide mouth, long thin arms with big hands and a thin pointed "
    "tail. He carries a coal shovel taller than he is, held upright beside him. "
)
BRAND_HAND = (
    "a brand hand, one of the Devil's stockyard crew: a lanky, stooped imp as tall as a man, with very long thin limbs, "
    "knobbly knees and elbows, two small horns, a long narrow face and a sly grin of small teeth. He wears a long dust coat "
    "with a ragged hem, a wide flat-brimmed hat and heavy work gloves, and carries a long iron branding iron as long as he is "
    "tall, its end shaped into a short bar with a small curved horn rising at each end. It is read by its silhouette: a tall "
    "stooped figure in a long coat and a hat, with a long pole. "
)
MODEL_ONE = (
    "Model One, a brand-new works machine from the Devil's foundries: a squat iron steam machine on four small flanged rail "
    "wheels, as tall as a man and twice as wide, with a fat riveted boiler body, a short stack, a round pressure gauge on its "
    "front, and two long jointed iron crane arms ending in heavy grab claws. It is a machine, not an animal or a person: no "
    "face, no eyes, no mouth, no legs. It is read by its silhouette: a fat boiler on wheels with two long arms. "
)
HOUND = (
    "one of the Devil's hounds: a huge lean hunting hound as big as a pony, built like a greyhound, with a deep narrow chest, "
    "long thin legs, a long narrow head with long jaws, ears laid back and a long whip tail. It wears a plain steel collar "
    "with a ring. It is read by its silhouette: a long, lean hound. "
)
ENGINE = (
    "The Devil's own steam locomotive and its coal tender, side-on in exact profile facing screen-right, the whole engine in "
    "frame from the tip of the cowcatcher to the back of the tender: a long, tall nineteenth-century American steam "
    "locomotive with a big cowcatcher at the front, a big square headlamp on the smokebox, a tall flared smokestack, a long "
    "boiler with a steam dome and a sand dome, a bell, two large spoked driving wheels joined by a long connecting rod, two "
    "small leading wheels, and a tall cab at the back with one large square side window, the inside of the cab dark and "
    "empty. Behind it a low tender heaped with coal, on two small four-wheeled trucks. All the wheels sit on one straight "
    "line along the bottom. No face on the smokebox, no legs, no driver, no smoke and no steam, no rails. "
)


HERD = (
    "the herd aboard: three cows the stolen train has picked up, standing close together side by side in a row, all three "
    "side-on in profile facing screen-right, braced against the wind with their ears blown back and their eyes half shut, plainly "
    "glad to be going. One is black and white, one a pale dun, one a soft grey; one is old and bony. They are real cattle drawn "
    "in a painted style, on four legs, with no tags, no brands and no clothes. It is read by its silhouette: three cows in a row. "
)


def colours(name):
    return COLOURS[name] + " "


def sprite(desc, pose, colour, tall=False):
    return "\n".join([TALL if tall else SPRITE, f"Pose: {pose}", WORLD + desc + colour, CORE, FIG_LIGHT, FIG, NO_TEXT, BG_SPRITE])


def from_ref(lead, body):
    return lead + "\n" + body


POSES = {
    "player": {
        "idle": "standing four-square in exact profile facing screen-right, head level, ears out, calm and watchful, tail hanging.",
        "attack": "the contact frame of a headlong charge: lunging forward toward screen-right off her back legs, head lowered and thrust forward so her forehead leads, both front hooves off the ground, ears flattened back, eyes narrowed and set; profile facing screen-right.",
        "hit": "struck from screen-right: rocked back onto her haunches, head thrown back and turned away, eyes squeezed shut, ears pinned back, one front hoof lifted off the ground; profile facing screen-right.",
    },
    "brand_hand": {
        "idle": "standing stooped and sly, three-quarter view facing screen-left, the long branding iron held upright in both gloved hands, its burning end up beside his hat.",
        "attack": "the contact frame of a downward strike: lunging toward screen-left, the long branding iron swung down in both hands at arm's length, its burning end thrust forward low at the height of his knees; three-quarter view facing screen-left.",
        "hit": "struck from screen-left: jolted backward, hat knocked askew, knees buckling, the branding iron flung up and away from him in one hand; three-quarter view facing screen-left.",
    },
    "model_one": {
        "idle": "standing on its four wheels in three-quarter view facing screen-left, both crane arms raised and folded, grab claws open.",
        "attack": "the contact frame of a smash: in three-quarter view facing screen-left, one crane arm slammed down and forward at full reach toward screen-left with its grab claw closed, the other arm raised behind; its whole body tipped forward on its front wheels.",
        "hit": "struck from screen-left: rocked back onto its back wheels, both crane arms flung up and bent the wrong way, a rivet popping off; three-quarter view facing screen-left.",
    },
    "hound": {
        "idle": "standing tense and alert in profile facing screen-left, head low, ears back, tail out straight.",
        "attack": "the contact frame of a lunge: at full stretch in mid-leap toward screen-left, front legs reaching forward, long jaws wide open, ears flat, tail streaming; profile facing screen-left.",
        "hit": "struck from screen-left: thrown back onto its haunches, head twisted away and jaws shut, legs splayed, tail tucked; profile facing screen-left.",
    },
}

CARS = {
    "car_empty": "a plain empty flatcar: a low flat bed of pale ash-grey planks with low plank sides, nothing on it.",
    "car_coal_shovel": "a coal car: a low open wagon heaped high with coal, lemon-white embers glowing between the lumps, and a big iron coal shovel stuck upright in the heap. Its wooden sides are freshly painted a bright lemon yellow, the colour of the cars that make Heat.",
    "car_steam_hammer": "a steam-hammer car: a flatcar carrying a tall pale steel steam-hammer frame like a pile driver, two upright girders with a heavy iron hammer head raised between them, a small boiler and pipes at its foot. Its girders and its flatcar's sides are freshly painted a bright azure blue, the colour of the cars that strike.",
    "car_salvage_crew": "a salvage car: a flatcar with a small wooden tool shed at one end, a hanging lantern glowing lemon-white, and a pile of salvaged scrap iron, spare wheels and rail ends lashed down with rope. Its tool shed and its flatcar's sides are freshly painted a bright jade green, the colour of the cars that bring cards and energy.",
    "car_dining_car": "a short dining car: a closed passenger car with a gently curved roof, its wooden sides freshly painted a bright jade green, the colour of the cars that bring cards and energy, and a row of tall windows lit lemon-white from inside, white tablecloths and table lamps showing through them; nobody inside.",
    "car_caboose": "a caboose, the last car of the train: a short wooden car with a small raised cupola on its roof, pale ash-grey wooden sides with jade lining, small square windows lit lemon-white, a little railed platform at each end and a lemon-white tail lamp at the back.",
}
CAR_FRAME = (
    "One railway car side-on in exact profile, the whole car in frame from coupler to coupler, centred, filling about 80% of "
    "the canvas width, on two small four-wheeled iron trucks whose wheels all sit on one straight line along the bottom, with "
    "a coupler at each end. Its frame and trucks are deep slate-blue iron with fine jade-green lining and pale steel "
    "wheels. The car: "
)


def jobs_probe():
    return [
        {"prompt": "\n".join([SHEET, WORLD + DAISY + colours("Daisy"), CORE, FIG_LIGHT, FIG, NO_TEXT, BG_SHEET]), "out": "../raw/sheet.player.png", "transparent": False},
        {"prompt": "\n".join(["One wide game sprite of a whole vehicle, side-on, filling about 90% of the canvas width with clear margins.", WORLD + ENGINE + colours("The engine"), CORE, FIG_LIGHT, NO_TEXT, BG_SPRITE]), "out": "../raw/char.engine.idle.png", "transparent": True},
        {"prompt": "\n".join([BACKDROP, WORLD + LOW_COUNTRY, CORE, PLACE_LIGHT]), "out": "../raw/bg.low_country.line.png", "transparent": False},
    ]


LOW_COUNTRY = (
    "the Low Country, the bottom of Cow Hell, at a dusk that never ends. A violet sky glows rose and lilac low down along the "
    "horizon. Long rows of empty cattle pens and stockyard fences run away to the horizon as plum-violet silhouettes, softer "
    "and paler with distance; a few dead trees; small clean pale blue branding fires burn like gas flames along the far pens; "
    "and far off in the haze on the skyline, enormous dark riders on horseback, as tall as hills, the tops of their hats lost "
    "in violet smoke. The ground is bone-pale dust with tufts of grey-green dead grass. "
)
STEERWORKS = (
    "the Steerworks, the Devil's works on the slag flats. Under a violet sky smoked with blue-grey haze, foundries, rolling "
    "mills, cranes and tall chimneys stacked like haystacks stand in iron-blue silhouette, their furnace mouths burning "
    "blue-white, and white steam rises from them lit rose from below. Far off across the flats a whole town of chimneys and "
    "sheds rolls along on great iron wheels as tall as houses, its smoke trailing. The ground is blue-grey slag and cinder. "
)
OVER_THE_MOON = (
    "Over the Moon, the high range at the rim of Cow Hell, so high that the moon is below it. A huge lime-green moon hangs low "
    "in the canyon beneath the horizon, its top half showing above the far canyon rim and lighting the rock from below. Violet "
    "rock canyons are crossed by tall wooden trestle bridges; one trestle far off burns with lemon-white flame and rose smoke. "
    "Along the skyline the rim of Cow Hell shows pale rose and lemon first light, and enormous dark riders on horseback, as tall "
    "as hills, move through the smoke. The ground is pale ash-grey grass. "
)
CAB = (
    "the inside of the cab of the Devil's steam locomotive, seen side-on, a cosy cramped iron room at night: on the left the "
    "round firebox door in the back of the boiler, half open, its fire glowing lemon-white; gauges, valves and a long throttle "
    "lever on the boiler's back; a whistle cord hanging from the roof; on the right wall a large printed railroad chart pinned "
    "up beside a window, and a long black frock coat hanging on an iron hook; through the windows the violet night sky glowing "
    "rose low down; the iron walls are deep slate blue with jade lining, the wooden floor pale ash. Nobody is in the cab. "
)


def jobs_a():
    jobs = jobs_probe()
    jobs += [
        {"prompt": sprite(DEVIL, "standing at ease in three-quarter view facing screen-left, looking down with polite interest, the tally book held against his chest.", colours("The Devil"), tall=True), "out": "../raw/char.villain.idle.png", "transparent": True},
        {"prompt": sprite(CLINKER, "standing in three-quarter view facing screen-right, leaning on the upright shovel with both hands, looking up, unimpressed.", colours("Clinker")), "out": "../raw/char.stoker.idle.png", "transparent": True},
        {"prompt": sprite(BRAND_HAND, POSES["brand_hand"]["idle"], colours("The brand hand"), tall=True), "out": "../raw/char.brand_hand.idle.png", "transparent": True},
        {"prompt": sprite(MODEL_ONE, POSES["model_one"]["idle"], colours("Model One")), "out": "../raw/char.model_one.idle.png", "transparent": True},
        {"prompt": sprite(HOUND, POSES["hound"]["idle"], colours("The hound")), "out": "../raw/char.hound.idle.png", "transparent": True},
        {"prompt": "\n".join([BACKDROP, WORLD + STEERWORKS, CORE, PLACE_LIGHT]), "out": "../raw/bg.steerworks.flats.png", "transparent": False},
        {"prompt": "\n".join([BACKDROP, WORLD + OVER_THE_MOON, CORE, PLACE_LIGHT]), "out": "../raw/bg.over_the_moon.trestles.png", "transparent": False},
        {"prompt": "\n".join(["A wide background for a side-on game scene.", WORLD + CAB, CORE, PLACE_LIGHT, NO_TEXT]), "out": "../raw/bg.home.cab.png", "transparent": False},
        {"prompt": "\n".join([WORLD + "a big locomotive headlamp: a square iron lamp box with a round lens of glass glowing lemon-white, a little chimney on top and a bracket below to bolt it onto an engine. Its iron is deep slate blue with jade lining and pale steel bolts.", CORE, PLACE_LIGHT, OBJ, NO_TEXT]), "out": "../raw/relic.headlamp.png", "transparent": True},
        {"prompt": "\n".join([WORLD + "a locomotive bell in its yoke: a big pale steel bell hung in a curved iron yoke on a bracket, with a pull rope, polished and gleaming with rose light on its rim.", CORE, PLACE_LIGHT, OBJ, NO_TEXT]), "out": "../raw/relic.bell.png", "transparent": True},
        {"prompt": "\n".join([WORLD + "a big steam whistle: a tall pale steel whistle with three chimes of different lengths side by side on one valve, with a short lever and a pull cord.", CORE, PLACE_LIGHT, OBJ, NO_TEXT]), "out": "../raw/relic.big_whistle.png", "transparent": True},
        {"prompt": "\n".join([WORLD + "Steam Hammer: in the Devil's foundry, a huge pale steel steam hammer slams down onto a bar of lemon-white hot iron on an anvil, a burst of lemon and white sparks flying; blue-grey slag walls and white steam lit rose behind.", CORE, PLACE_LIGHT, CARD, NO_TEXT]), "out": "../raw/card.steam_hammer.png", "transparent": False},
        {"prompt": "\n".join([WORLD + "Runaway Boiler: a huge riveted locomotive boiler shaking on its car, its safety valves screaming white steam, its seams glowing lemon-white, as the train crosses a burning wooden trestle high over a violet canyon under a lime-green moon.", CORE, PLACE_LIGHT, CARD, NO_TEXT]), "out": "../raw/card.runaway_boiler.png", "transparent": False},
        {"prompt": "\n".join([WORLD + "Dining Car: inside a small railway dining car at night, three dairy cows of different colours sit on benches at a table with a white tablecloth, a lamp glowing lemon-white over them, mugs on the table; through the window the violet night and rose sky of Cow Hell rushing by.", CORE, PLACE_LIGHT, CARD, NO_TEXT]), "out": "../raw/card.dining_car.png", "transparent": False},
    ]
    return jobs


def jobs_b():
    jobs = []
    for pose, line in POSES["player"].items():
        jobs.append({"prompt": from_ref(FROM_SHEET, sprite(DAISY, line, colours("Daisy"))), "out": f"../raw/char.player.{pose}.png", "refs": ["../raw/sheet.player.png"], "transparent": True})
    for cid, desc, col, tall in (("brand_hand", BRAND_HAND, "The brand hand", True), ("model_one", MODEL_ONE, "Model One", False), ("hound", HOUND, "The hound", False)):
        for pose in ("attack", "hit"):
            jobs.append({"prompt": from_ref(FROM_IDLE, sprite(desc, POSES[cid][pose], colours(col), tall=tall)), "out": f"../raw/char.{cid}.{pose}.png", "refs": [f"../raw/char.{cid}.idle.png"], "transparent": True})
    for cid, what in CARS.items():
        jobs.append({"prompt": "\n".join([FROM_ENGINE, CAR_FRAME + what, CORE, FIG_LIGHT, NO_TEXT, BG_SPRITE]), "out": f"../raw/char.{cid}.idle.png", "refs": ["../raw/char.engine.idle.png"], "transparent": True})
    jobs.append({"prompt": "\n".join(["The reference image is a full-length figure of Clinker, the stoker. Paint that same imp, matching his shape, face, colours and shovel exactly. This is a new image, not an edit of the reference.", WORLD + "Coal Shovel: in the cab of the Devil's locomotive at night, Clinker, " + CLINKER + colours("Clinker") + "He is flinging a big shovelful of coal into the open round firebox door, which blazes lemon-white; sparks fly; the cab's iron walls are deep slate blue.", CORE, PLACE_LIGHT, CARD, NO_TEXT]), "out": "../raw/card.coal_shovel.png", "refs": ["../raw/char.stoker.idle.png"], "transparent": False})
    jobs.append({"prompt": "\n".join([FROM_SHEET, WORLD + "the first picture of the story, the road down. Night. A long dusty road winds down a canyon toward a violet glow far below. A long line of cattle walks down it nose to tail, driven by enormous dark riders on horseback, as tall as the canyon walls, whose hats are lost in violet smoke. Near the front of the line, Daisy, " + DAISY + colours("Daisy") + "She is turned half round, looking back up the road at the last pale rose light on the rim above. The cattle are all real cattle, on four legs.", CORE, PLACE_LIGHT, PANEL, NO_TEXT]), "out": "../raw/panel.intro_road.png", "refs": ["../raw/sheet.player.png"], "transparent": False})
    jobs.append({"prompt": "\n".join([
        "The first reference image is a model sheet of Daisy the cow; the second is a full-length figure of the Devil; the third is the Devil's locomotive. Paint those same characters and that same engine, matching their faces, markings, clothes, colours and proportions exactly. This is a new image, not an edit of the references.",
        WORLD + "a cutscene: the Devil rides up. Side-on, the Devil's locomotive runs toward screen-right across the bone-pale dust of the Low Country under the violet dusk, Daisy's head and shoulders out of its cab window. Beside the cab, on the near side, the Devil rides a huge black horse at a gallop, keeping pace, touching the brim of his hat to her with two fingers and smiling politely. " + DEVIL + colours("The Devil") + "His horse is huge and glossy deep slate blue that reads as black, with a pale rose rim of light, its eyes lemon-pale. " + "Daisy: " + colours("Daisy"),
        CORE, PLACE_LIGHT, PANEL, NO_TEXT]), "out": "../raw/panel.devil_rides_up.png", "refs": ["../raw/sheet.player.png", "../raw/char.villain.idle.png", "../raw/char.engine.idle.png"], "transparent": False})
    return jobs


def jobs_c():
    """Redos of pictures looked at and rejected (rejected/<name>.<n>.png), with what was wrong said in the prompt."""
    return [
        {"prompt": sprite(HERD, "standing in a row, side-on facing screen-right, their hooves on one level line; nothing under their hooves: no roof, no car, no floor.", ""), "out": "../raw/char.herd.idle.png", "transparent": True},
        {"prompt": "\n".join([WORLD + "Dining Car: a short dining car of the stolen train at night, seen side-on from outside as it rushes along, its row of tall windows lit lemon-white from inside, and at every window the head of a cow riding along looking out at the violet night with her ears blown back, content. The cows are real cattle drawn in a painted style, seen only as heads at the windows: no hands, no mugs, no clothes, no smiles, nobody sitting upright like a person. Behind, the violet sky glows rose low down over a dark range.", CORE, PLACE_LIGHT, CARD, NO_TEXT]), "out": "../raw/card.dining_car.png", "transparent": False},
    ]


def write(name, jobs):
    for j in jobs:
        hit = banned(j["prompt"])
        if hit:
            raise SystemExit(f"{j['out']}: the prompt holds {hit}")
    JOBS.mkdir(exist_ok=True)
    (JOBS / f"{name}.json").write_text(json.dumps(jobs, indent=1) + "\n")
    print(f"wrote jobs/{name}.json: {len(jobs)} jobs")


if __name__ == "__main__":
    write("probe", jobs_probe())
    write("a", jobs_a())
    write("b", jobs_b())
    write("c", jobs_c())
