"""Style draft-1 (*Arc Haze*, research direction A): the prompt blocks, and the batch files built from them.

  python3 jobs.py [probe] [a] [b] [c] [d]  writes ../jobs/<name>.json (all of them when none is named), and never
                                           over a batch file that exists: those are the record of what ran, each
                                           prompt as its picture's provenance (../raw/<name>.png.json) holds it

Run each with the art tool only: `python3 yard/tools/art/codex_image.py batch <file> -j 3`.

Every prompt is put together from the same blocks, so the image tool returns one look across pictures: what the
picture is (FIGURE, WIDE, CARD, RELIC, PANEL, SHEET), the setting in one line (WORLD), the subject, the finish (FINISH),
whose light it is (LIGHT_FIGURE or LIGHT_PLACE: the blue is the light's, never the clothes', L58), and what is never
drawn (NEVER). No word names a game, a film, a studio or an artist; creatures are told by silhouette (research
belongs rows grimdark-11, grimdark-14, grimdark-16, grimdark-18, xenos-13, xenos-29, xenos-66, style-2; LN281).
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
JOBS = HERE.parent / "jobs"

WORLD = (
    "From a game about a teenage skateboarder crossing a vast gothic world of the far future that has been at war for "
    "longer than anyone remembers: cathedral cities of endless stairs and spires, trench lines and shell craters, and "
    "an ancient dome. Everybody fights; she only skates."
)

FINISH = (
    "Style: a cinematic painted game illustration with the weight of a frame from a high-end computer-animated war "
    "film: heavy, solid forms with real mass, worn and chipped surfaces, scuffed stone, scratched steel and grime, "
    "grit in the air, a cold and observing eye. Shapes stay big, few and readable at a small size; detail is kept to "
    "what reads at a glance. The darkest tones are a deep slate blue and charcoal, never pure black. No orange, no "
    "gold, no brass, no copper, no rust and no warm brown anywhere: a spark or an ember is a tiny point of "
    "white-yellow, the smallest hot thing in the picture."
)

LIGHT_FIGURE = (
    "Light: a hard, cold white-cyan backlight draws a thin bright rim along the figure's back, shoulders and top "
    "edges, and a soft neutral light from the front shows its own colours true. Nothing it wears is blue: the blue "
    "belongs to the light only."
)

LIGHT_PLACE = (
    "Light: the air is a cool blue haze lit from behind, by searchlights, arc lamps and work lamps in fog, making "
    "shafts and halos of white-blue light; the sky is a lit blue haze, never black. Far things fade into the haze as "
    "flat pale blue silhouettes."
)

NEVER = (
    "No text, letters, numbers, logos, emblems, badges, skulls used as ornaments, eagles or heraldry anywhere."
)

# Batch a's FIGURE block also said "and the skateboard under them when there is one"; the tool gave the Levy's
# conscript a board (in story 5.1 only a skater rides one). From batch b the board is named only in the skaters' blocks,
# and every other figure says it stands on its own feet.
FIGURE = (
    "One full-body 2D game character sprite, one figure only, on a tall portrait canvas. The whole figure in frame "
    "from the top of the head to the bottom of the feet, centred, filling about 85% of the canvas height, with clear "
    "margins on every side."
)
ON_FOOT = "It stands on its own feet on the ground: no skateboard, no wheels."
CLEAR = (
    "Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection, "
    "glow, haze, smoke, sparks, dust or motion lines."
)

WIDE = (
    "A wide background for a side-on game fight scene, at eye level, the far and middle distance only: no figures in "
    "the foreground and nothing standing in the lower quarter. The lower quarter of the picture is a plain, flat, quiet "
    "band of the place's ground, with no objects, cracks or markings, where figures will be drawn later."
)

CARD = (
    "One square card illustration, the whole picture one scene, with a clear subject in the middle and quiet edges. "
    "No border, no frame, no card layout."
)

RELIC = (
    "One single object as a 2D game item icon, centred on a square canvas, filling about 70% of it, seen at a slight "
    "angle from above, with clear margins. Background: fully transparent. Only the object, with no backdrop, table, "
    "shadow, glow or sparkles."
)

PANEL = (
    "One wide cinematic story illustration, a single frame, filling the whole canvas edge to edge with no border, no "
    "panel frame and no speech balloons."
)

# --- the people (their designs are the game's own; told by silhouette) -------------------------------------------

SCUFF = (
    "Scuff, the hero: a small, wiry teenage girl of about fifteen on a skateboard, cheerful and stubborn. A round, "
    "freckled face with a strong chin, big dark eyes under straight brows, a small sticking plaster across the bridge of "
    "her nose, and short, choppy dark brown hair in a messy bob with a blunt fringe. She wears a too-big, much-patched "
    "canvas work coat in bright lemon yellow, its sleeves pushed up to the elbow to show two scabbed elbows (the coat is "
    "a clean lemon yellow with a slight cool green cast, never mustard, ochre, gold or orange, even in its folds and "
    "shadows, which are olive-grey, never brown; its wear is grey dust and grey patches, never brown stains or "
    "grime); under it a "
    "plain mid-grey hooded top; dark olive-grey cargo trousers cut off at the shin; battered pale grey high-top shoes "
    "with flat soles. A bone-coloured canvas satchel hangs across her back, a thick, battered paper zine sticking out "
    "of it. Her skateboard is an old wooden deck with a worn pale ash-wood underside, steel trucks and four lemon-yellow "
    "wheels. Her skin is a light warm olive."
)

VELVET = (
    "Velvet, a dark salesman who was once the best skater of his age: a tall, very thin man with a young, smooth, "
    "handsome face and old, tired, heavy-lidded eyes, and long straight silver-white hair to his shoulders, "
    "clean-shaven, with a faint easy smile. He wears a long coat of black velvet to below the knee, worn shiny and "
    "pale violet at the elbows, the cuffs and the shoulders, over a high-collared shirt of pale grey; slim charcoal "
    "trousers; narrow pale grey shoes. He stands on an old, beautifully kept skateboard of polished pale wood with "
    "cream wheels, which hovers a finger's width above nothing: he never touches the ground. His skin is pale."
)

UNBENDING = (
    "One of the Unbending, a giant knight of the city's fanatic order, who cannot turn fast: a towering figure half "
    "again a man's height in heavy powered armour of the game's own design, upright and squared like a walking "
    "pillar of a cathedral. The armour is plates of chipped ivory-white enamel over dark gunmetal joints with thick "
    "ribbed hoses at the knees and elbows. The helm is tall, narrow and smooth, shaped like a closed arched church "
    "door, hiding the face completely, with one thin straight horizontal eye slit glowing faint white. The shoulders "
    "are flat, angular stacks of narrow plates lying close to the body, never round, never large. No backpack, "
    "nothing on the back. A plain, long charcoal tabard hangs down the front to the knees, edged with a narrow ivory "
    "border, with no emblem on it. He holds a huge two-handed hammer whose head is a rough block of pale stone like a "
    "church's corner stone. No gun, no cape, no plume."
)

LEVY = (
    "A conscript of the Levy, the city's underfed, unpaid draft army: a thin, tired young man in an oversized "
    "dull olive-khaki greatcoat that reaches his ankles, a dented steel helmet too big for his head that does not "
    "match anyone else's, puttees and worn boots, a long thin rifle with a long fixed bayonet held across his chest, "
    "and a large empty canvas sack slung over one shoulder, hanging flat and empty. His face is young, gaunt and "
    "unshaven, plainly seen. No gas mask on his face, no badges, no insignia. He stands in his boots on the ground; "
    "he has no skateboard."
)

BRUTE = (
    "One of the Greedyguts, a huge green brute of No Man's Land who wants to eat the skater: twice a man's height and "
    "nearly as wide, hunched, with enormous long arms that reach his knees, short thick bowed legs, a small bald lumpy "
    "head sunk between massive shoulders, small deep-set eyes, small ears, and a huge underbite jaw with two thick "
    "upward tusks. His skin is a clear, strong moss green. He wears a stained pale canvas bib tied round his neck over "
    "a bare chest, a white napkin tucked in at its collar, ragged mid-grey trousers, and a few dented plates of grey "
    "steel strapped on with rope. He carries a huge iron fork with three long prongs, as tall as he is. No tattoos, no "
    "painted marks, no fungus, no clan signs, no war paint."
)

ATTENDANT = (
    "An Attendant, one of an ancient collector's silent servants: a tall, very thin skeleton made of polished, "
    "tarnished silver metal, with long bony arms and long fingers, a ribcage and spine seen through its open coat, and "
    "a long, narrow silver skull of its own design, smooth and featureless but for two deep round eye sockets each "
    "lit by one small cold white point. It wears a museum guard's uniform: a long, neat, deep plum velvet coat with "
    "silver buttons, worn open, a plum peaked cap with a silver band, and clean white cotton gloves. It carries a long "
    "soft-headed sweeping broom. It is polite, patient and unhurried. No ankh, no staff, no green light, no glowing "
    "lines in the metal."
)

WHEELS = (
    "Wheels, an old woman who was once the fastest skater in the city: small, sharp-faced and lined, with bright "
    "shrewd eyes and cropped white hair. Her legs end below the knee in two jointed chrome struts, each ending in a "
    "little skate truck with two lemon-yellow wheels, so she stands rolling. She wears a long, darned jade-green "
    "cardigan over a grey shirt, a heavy grey canvas work apron full of tools, and fingerless grey gloves. She stands "
    "with her arms folded."
)

FIG_SPEC = {
    "player": SCUFF, "villain": VELVET, "unbending": UNBENDING, "levy": LEVY, "brute": BRUTE, "attendant": ATTENDANT,
    "wheels": WHEELS,
}

POSES = {
    ("player", "idle"): "Pose: standing on her skateboard, rolling, in three-quarter view facing screen-right, knees "
                        "soft, her back foot on the tail, arms loose and ready, chin up, looking ahead.",
    ("player", "attack"): "Pose: the contact frame of an ollie into a strike: in three-quarter view facing screen-right, "
                          "she has popped the board up high and her front foot is kicking it forward hard at an enemy on "
                          "the right, the board in the air under her feet at a steep angle, both knees tucked, her arms "
                          "flung out for balance, teeth gritted.",
    ("player", "hit"): "Pose: struck and knocked back, in three-quarter view facing screen-right: she rocks back on "
                       "her board, which tips up under her, her body bent away to the left, one arm thrown up to guard "
                       "her face, eyes squeezed shut, wincing.",
    ("villain", "idle"): "Pose: standing easy on his hovering board in three-quarter view facing screen-left, his weight "
                         "on one hip, hands in his coat pockets, head tilted, looking down kindly.",
    ("unbending", "idle"): "Pose: standing rigid and straight as a post, in three-quarter view facing screen-left, the "
                           "huge stone-headed hammer held upright in front of him with both hands, its head resting on "
                           "the ground.",
    ("unbending", "attack"): "Pose: the contact frame of a downward hammer blow, in three-quarter view facing "
                             "screen-left: the huge hammer has just come down in front of him to the left, its stone head "
                             "striking the ground, his whole armoured weight behind it, his body still upright and "
                             "square, slow and immovable.",
    ("unbending", "hit"): "Pose: struck, in three-quarter view facing screen-left: rocked back a half step, the hammer "
                          "swinging aside in one hand, one big armoured hand raised, chips of enamel flying off his "
                          "chest plate, still upright.",
    ("levy", "idle"): "Pose: standing at a tired attention in three-quarter view facing screen-left, the rifle held "
                      "across his chest, the empty sack over his shoulder.",
    ("brute", "idle"): "Pose: standing hunched in three-quarter view facing screen-left, the huge fork held upright in "
                       "one fist, the other long arm hanging to his knee, jaw open, licking a tusk, eyeing his dinner.",
    ("brute", "attack"): "Pose: the contact frame of a lunge, in three-quarter view facing screen-left: he lunges "
                         "forward and to the left, stabbing the huge fork straight out at arm's length, his huge jaw wide "
                         "open, his other arm reaching out to grab.",
    ("brute", "hit"): "Pose: struck, in three-quarter view facing screen-left: he reels back to the right, the fork "
                      "dropping in one hand, his other hand clutching his jaw, eyes screwed shut, bellowing.",
    ("attendant", "idle"): "Pose: standing very straight and polite in three-quarter view facing screen-left, the "
                           "broom upright beside it in one gloved hand, the other gloved hand raised, palm out, asking "
                           "someone to stop.",
    ("attendant", "attack"): "Pose: the contact frame of a sweep, in three-quarter view facing screen-left: it sweeps "
                             "the long broom in a low fast arc out to the left at ankle height, both gloved hands on "
                             "the handle, leaning into it, coat tails flying.",
    ("attendant", "hit"): "Pose: struck, in three-quarter view facing screen-left: knocked back, its cap knocked "
                          "askew, the broom swinging away in one hand, its skeletal frame bent back, one arm flung out.",
    ("wheels", "idle"): "Pose: standing rolling on her wheeled struts in three-quarter view facing screen-right, arms "
                        "folded, head on one side, a dry, knowing look.",
}

REF_LINE = {
    "player": "The reference image is a model sheet of this girl from three sides. Paint that same girl, matching her "
              "face, hair, coat, satchel, board, colours and proportions exactly. This is a new image, not an edit of "
              "the reference.",
    "enemy": "The reference image is this same figure in another pose. Paint that same figure, matching its design, "
             "armour, clothes, colours and proportions exactly. This is a new image, not an edit of the reference.",
}


def figure(cid, pose, refs=()):
    lead = []
    if refs:
        lead.append(REF_LINE["player" if cid == "player" else "enemy"])
    foot = [] if cid in ("player", "villain", "wheels") else [ON_FOOT]
    prompt = "\n".join(lead + [FIGURE, POSES[(cid, pose)], WORLD + " " + FIG_SPEC[cid]] + foot + [FINISH, LIGHT_FIGURE, NEVER, CLEAR])
    job = {"prompt": prompt, "out": f"../raw/char.{cid}.{pose}.png", "transparent": True}
    if refs:
        job["refs"] = list(refs)
    return job


SHEET = (
    "A character model sheet of one girl on a wide canvas: the same girl three times side by side at the same scale, "
    "each standing on her skateboard: in exact profile facing screen-right, in three-quarter view facing screen-right, "
    "and head-on from the front. Each view shows her whole, from the top of her head to the wheels of her board, with "
    "clear space between the views and nothing cut off by the edge of the canvas. The background is a plain, flat, "
    "pale blue-grey."
)


def sheet():
    prompt = "\n".join([SHEET, WORLD + " " + SCUFF, FINISH, LIGHT_FIGURE, NEVER])
    return {"prompt": prompt, "out": "../raw/sheet.player.png", "transparent": False}


PLACES = {
    "holy_ground.stair": (
        "Act 1, Holy Ground: the cathedral city at night. In the middle distance a colossal stair a mile long climbs "
        "away to the right in broad steps of wet grey slate with long iron handrails; behind it enormous Gothic "
        "buttresses, spires and bell towers rise into blue smoke, their tall narrow windows glowing a soft pale violet; "
        "searchlight beams cross the haze from behind the towers; on a high bridge far away, a long column of tiny "
        "marching soldiers as flat silhouettes. The ground is wet grey slate paving catching the blue light."
    ),
    "no_mans_land.trench": (
        "Act 2, No Man's Land: the front, under a flat, cold white overcast tinted pale blue. Long trench lines of "
        "pale grey concrete curve away like half-pipes, with shell craters as round as bowls, coils of wire, the "
        "broken hull of a wrecked tank, and a concrete flyover that ends in mid-air. White flares hang in the sky on "
        "long smoke trails. Far off on the right, one small cooking fire, and above it, very high, a whole round "
        "crater hanging in the sky on long chains, rising into the cloud. The ground is pale grey dried mud and "
        "concrete."
    ),
    "deep_end.dome": (
        "Act 3, The Deep End: inside a colossal ancient dome as big as a city, whose ceiling is painted as a flawless, "
        "cloudless azure noon sky, the only blue sky left; no weather. Across the floor stand whole skating places of "
        "a lost age, each kept on its own low pale stone plinth behind a deep plum velvet rope on silver posts: a "
        "plaza of ledges, a short flight of stairs with a handrail, a curving concrete ditch. Far off, long chains hang "
        "down from the dome's ribs. Everything is sun-bleached pale concrete, clean, polished and very still."
    ),
    "home.rail": (
        "Home in Act 1: the oldest handrail in the city, at night. A long, worn, polished iron handrail runs down a "
        "broad flight of old slate steps in a narrow stone passage under a huge flying buttress; under the bottom of "
        "the rail a dark recess in the wall where skaters hide things; one caged work lamp hangs from the buttress, "
        "giving a small white-blue light; blue haze fills the passage, and high above, a strip of searchlit sky."
    ),
}


def place(key, light_extra=""):
    act, name = key.split(".")
    prompt = "\n".join([WIDE, WORLD + " " + PLACES[key], FINISH, LIGHT_PLACE + light_extra, NEVER])
    return {"prompt": prompt, "out": f"../raw/bg.{act}.{name}.png", "transparent": False}


CARDS = {
    "ollie": "Scuff, the hero, ollies off the top of a colossal slate stair in the cathedral city at night, high in the "
             "air over the steps, her board under her feet, while far below a column of soldiers marches; blue haze, "
             "a searchlight beam behind her.",
    "rail_grind": "Scuff, the hero, grinds down a long iron handrail beside a Gothic stair at night, sparks of "
                  "white-yellow at her trucks, arms out, a tall narrow window glowing pale violet behind her in the "
                  "blue haze.",
    "trench_air": "Scuff, the hero, launches out of the curved concrete wall of a trench like a half-pipe in No "
                  "Man's Land, high in the air under a cold white overcast, white flares hanging in the sky on smoke "
                  "trails behind her.",
    "seven_twenty": "Scuff, the hero, spins two full turns in the air above a deep, pale, drained concrete pool under "
                    "a painted azure noon sky inside a vast dome, her board under her feet, her body caught mid-spin, "
                    "a faint spiral of motion around her.",
}


def card(cid):
    prompt = "\n".join([CARD, WORLD + " " + CARDS[cid] + " " + SCUFF, FINISH, LIGHT_PLACE, NEVER])
    return {"prompt": prompt, "out": f"../raw/card.{cid}.png", "transparent": False, "refs": ["../raw/sheet.player.png"]}


RELICS = {
    "soft_wheels": "a set of four fat skateboard wheels of translucent lemon-yellow urethane on a steel axle "
                   "bolt, scuffed and well used.",
    "bearings": "a handful of three steel skateboard bearings, bright polished steel rings with dark grey shields, "
                "one standing on its edge.",
    "old_trucks": "one heavy old steel skateboard truck, its kingpin and bushings visible, the bushings pale "
                  "lemon-yellow, its metal scratched and worn bright at the edges.",
}


def relic(rid):
    prompt = "\n".join([RELIC, WORLD + " The object: " + RELICS[rid], FINISH, LIGHT_FIGURE.replace("figure", "object")
                        .replace("Nothing it wears is blue: the blue belongs to the light only.", "The object is never blue: the blue belongs to the light only."), NEVER])
    return {"prompt": prompt, "out": f"../raw/relic.{rid}.png", "transparent": True}


PANELS = {
    "intro_city": (
        "The first picture of the game: a slate-spired gothic city of the far future at war, seen from high and far "
        "away. Stairs a mile long climb between cathedrals and towers; columns of tiny soldiers in long coats march "
        "across every bridge; on the high city wall, a row of huge armoured knights in ivory-white plate with tall "
        "narrow door-shaped helms stand perfectly still, all facing the same way. Searchlight beams cross a cold blue "
        "haze. And on a handrail high above the marching columns, very small against the haze, one girl on a "
        "skateboard in a lemon-yellow coat, grinding down it. The city is drawn in cold blue and slate; only she is "
        "yellow."
    ),
    "deep_end": (
        "A story panel: the edge of a deep, wide, pale drained concrete pool, the oldest pool there is, inside a vast "
        "dome under a painted azure noon sky, with a faded hand-painted spiral on its far wall. On the near coping, "
        "Scuff, the hero, stands with the tail of her board over the edge, about to drop in. On the coping beside her, "
        "Velvet, the tall thin man with long silver-white hair in a long black velvet coat, floats on his hovering "
        "board a finger's width above the concrete, looking down into the pool, sad. Across the pool, tall thin silver "
        "skeletons in plum velvet museum-guard coats tip a cart of pale sand toward the edge."
    ),
}


def panel(pid, refs):
    extra = " " + SCUFF + " " + VELVET if pid == "deep_end" else " " + SCUFF
    prompt = "\n".join([PANEL, WORLD + " " + PANELS[pid] + extra, FINISH, LIGHT_PLACE, NEVER])
    return {"prompt": prompt, "out": f"../raw/panel.{pid}.png", "transparent": False, "refs": list(refs)}


def main():
    JOBS.mkdir(exist_ok=True)
    probe = [sheet(), figure("unbending", "idle"), place("holy_ground.stair")]
    a = [
        figure("villain", "idle"), figure("brute", "idle"), figure("attendant", "idle"), figure("levy", "idle"),
        figure("wheels", "idle"),
        place("no_mans_land.trench"), place("deep_end.dome"), place("home.rail"),
        *[card(c) for c in CARDS], *[relic(r) for r in RELICS],
        panel("intro_city", ["../raw/sheet.player.png", "../raw/char.unbending.idle.png"]),
    ]
    b = [
        *[figure("player", p, ["../raw/sheet.player.png"]) for p in ("idle", "attack", "hit")],
        figure("levy", "idle"),
        *[figure(e, p, [f"../raw/char.{e}.idle.png"]) for e in ("unbending", "brute", "attendant") for p in ("attack", "hit")],
        panel("deep_end", ["../raw/sheet.player.png", "../raw/char.villain.idle.png", "../raw/char.attendant.idle.png"]),
    ]
    only = set(sys.argv[1:]) or {"probe", "a", "b", "c", "d"}
    # Batch b's idle and hit came out mustard in their shade (20% and 14% of their pixels in the orange band against
    # the sheet's 4%); batch c repaints them with the coat's colour held in the SCUFF block.
    c = [figure("player", p, ["../raw/sheet.player.png"]) for p in ("idle", "hit")]
    # Batch c's idle still put 14% of its pixels in the orange band, most of it the FINISH block's grime browning the
    # coat; batch d asks for grey wear on the coat.
    d = [figure("player", "idle", ["../raw/sheet.player.png"])]
    for name, jobs in (("probe", probe), ("a", a), ("b", b), ("c", c), ("d", d)):
        if name not in only:
            continue
        if (JOBS / f"{name}.json").exists():
            print(name, "kept: it records a batch already run")
            continue
        (JOBS / f"{name}.json").write_text(json.dumps(jobs, indent=1) + "\n")
        print(name, len(jobs))


if __name__ == "__main__":
    main()
