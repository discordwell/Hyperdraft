#!/usr/bin/env python3
"""Writes the painter's lists from rows that hold only what is a picture's own (README.md says how to write one).

  python3 kit.py              every row file, rows/*.json
  python3 kit.py roads heat   these row files only
  python3 kit.py want         the lists want.json cuts out of all the rows: {"want-01": ["crankshaft", ...], ...}
  python3 kit.py proof        proof.json's rows, made of the first lists' words, must give the first lists' prompts back

For rows/x.json it writes x.jobs-1.json (cards, carriages at rest, figures standing, icons) and x.jobs-2.json (carriages
at work, attacks, hits: painted from the first list's results). A file with one refused row writes nothing.
"""
import contextlib
import io
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
RUN = HERE.parent
ROOT = RUN.parent.parent
RAW = "../raw/night-line/"

# ---------------------------------------------------------------------------------------------------------------------
# The text every picture shares, word for word as in ../first/jobs.json and jobs-2.json.

WORLD = "a comic Western game set in Cow Hell, the underworld where dead cattle go, which a cow is escaping on a stolen steam train"

STYLE = (
    "Style: a richly painted 2D game illustration, finished like a hand-painted storybook plate: solid, weighty forms modelled with soft painted light and shade, "
    "crisp glossy highlights on iron and steel, and a clean contour line of deep plum the same weight round every shape. Shapes stay bold and simple, with big readable silhouettes. "
    "No hatching, no engraved lines, no grain, no photographic texture, no fussy small detail. Lamps, sparks and the hearts of fires are small points of lemon and white. "
    "Nothing is near black: the darkest tones are a deep slate blue and the deep plum of the line. No orange, no gold, no brass, no copper, no scarlet, no rust and no warm orange-brown anywhere: "
    "every fire burns lemon-white, pale blue or lime. "
)
CARD_STYLE = STYLE + (
    "One clear subject, large, read at a glance at a small size. The night is coloured and lit from below, never black; its colour stays in the sky, the smoke and the far distance, "
    "and the animals, people and machines in the picture keep their own colours in a clear light."
)
FIGURE_STYLE = STYLE + (
    "The figure stands in a clear, cool, nearly white light that shows its own colours true: no coloured night tints it, its greys stay neutral grey, and no coloured rim of light runs round it. "
    "One flat colour on each large part, with two soft steps of shade; fur, hair and cloth are drawn as a few big shapes, never as many small strands or folds. "
    "Faces are big and clear, the eyes easy to read at a small size."
)
OBJECT_STYLE = STYLE + (
    "One object alone, drawn as a small treasure in the same painted style, in a clear, cool, nearly white light that shows its own colours true, with no coloured rim of light."
)

CARD_FORMAT = (
    "A card illustration for a comic Western card game set in Cow Hell, the underworld where dead cattle go, which a cow is escaping on a stolen steam train, wide landscape format, "
    "about two and a half times as wide as it is tall, with everything that matters in the middle of the picture, inside the middle two-thirds of its width."
)
CARD_END = "The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no numbers, no signs with writing, no signature."
AT_REST_END = (
    "Background: fully transparent. Only the figure, with no backdrop, floor, ground line, rails, cast shadow, reflection, glow, smoke, steam, sparks or motion lines."
)
AT_WORK_END = (
    "Background: fully transparent. Only the {what} and what is described above as flying from it, with no backdrop, floor, ground line, rails, cast shadow, reflection or motion lines."
)
OBJECT_END = "Background: fully transparent. Only the object, with no table, surface, backdrop, cast shadow, reflection or glow."

VEHICLE_FRAME = (
    "One wide 2D game sprite of a whole railway vehicle, side-on in exact profile, the whole of it in frame from end to end, centred, filling about 85% of the canvas width, "
    "with clear margins on every side."
)
HORSEMAN_FRAME = (
    "One full-body 2D game character sprite of one rider on one horse, the whole horse and rider in frame from the top of the hat to the hooves and from nose to tail, centred, "
    "filling about 80% of the canvas width, with clear margins."
)
OBJECT_FRAME = "A single small object for a 2D game, about 60% of the canvas height, centred, in three-quarter view."


def sprite_frame(wide, group=False):
    who = "one close group and nobody else. The whole group in frame" if group else "one figure only. Full body in frame"
    return (
        f"One full-body 2D game character sprite, {who}, top to bottom, centred, filling about 70% of the canvas "
        f"{'width' if wide else 'height'}, with clear margins."
    )


# The carriage.
FLATCAR = (
    "The first reference image is the side view of one bare flatcar of a train. Paint that same flatcar again, matching its deck, its low plank sides, its slate iron frame with its fine "
    "jade lining stripe, its two trucks and its pale steel wheels exactly, at the same scale and in the same place on the canvas, now carrying what is described below on its deck. "
)
SAME_ENAMEL = "The second reference image is another finished car of the same train: match its {enamel}, its bolts and the weight of its line, and copy nothing it carries. "
CAR_AT_WORK = (
    "The reference image is the side view of one railway car at rest. Paint that same car again, matching its shape, length, wheels, trucks, paint and every part exactly, at the same scale "
    "and in the same place on the canvas, now at work as described below. This is a new image, not an edit of the reference."
)
CAR_BODY = (
    "A railway car on two small four-wheeled iron trucks whose wheels all sit on one straight line along the bottom, with a coupler at each end. Its frame and trucks are a muted slate-blue "
    "iron with one fine jade-green lining stripe and pale steel wheels. No rails, no smoke, nobody on it."
)
PLANK = (
    "One low plank painted the same {plank}, with a row of small round pale steel bolts, lies flush on the deck along its near edge from end to end; the flatcar's own sides stay bare "
    "ash-grey planks. Nothing is written anywhere on the car."
)
STAYS = "The flatcar and its wheels do not move at all, and nothing that flies off reaches past the car's two couplers or below its deck."
HIGH = {
    0.5: "about half as high as",
    0.75: "about three quarters as high as",
    1: "about as high as",
    1.5: "about one and a half times as high as",
}
LONG = {"half": "the middle half of", "two thirds": "the middle two-thirds of", "three quarters": "three quarters of"}

# A card's paint. `colour` is what a row's {colour} becomes, `paint` its {paint}; `names`, how a card's picture may name
# it. `ref` is a kept picture of a car in that paint, handed on for its enamel: only blue and white have one that is
# right. The kept yellows shade to gold and the kept greens are leaf green, so those go as Kerosene's lilac did, on the
# bare flatcar and by their words. Pink is the game's #F7A6C8, which has the hue of the foes' raspberry (#D63C7E) and
# only its lightness for its own: so its words hold it pale.
PAINTS = {
    "blue": {
        "colour": "bright glossy azure blue",
        "paint": "a bright azure blue, the colour of the cars that strike",
        "plank": "azure",
        "names": r"azure|blue",
        "ref": "char.car_steam_hammer.idle.png",
        "enamel": "glossy azure-blue enamel",
        "card": "The first reference image is the place, and stands behind the subject far out of focus. The second is a machine of the same train: match its azure-blue enamel, pale steel and plum line, and paint nothing else from it.",
    },
    "white": {
        "colour": "bone white",
        "paint": "bone white, the colour of the cars that guard the train",
        "plank": "bone white",
        "names": r"bone[- ]white",
        "ref": "char.car_double_shift.idle.png",
        "enamel": "bone-white enamel",
        "card": "The first reference image is the place, to be shown behind the subject, blurred and quiet. The second is a bone-white machine of the same train: take its bone-white paint and its plum line from it, not its shape. That machine is not in this picture, and neither is the railway car under it: it lends its paint and nothing else.",
    },
    "black": {
        "colour": "soft smoke lilac",
        "paint": "a soft pale smoke lilac, the colour of the cars that burn Cinders",
        "plank": "smoke lilac",
        "names": r"lilac",
    },
    "yellow": {
        "colour": "bright lemon yellow",
        "paint": "a bright lemon yellow, a cool greenish yellow with pale lime in its shadows, the colour of the cars that make Heat",
        "plank": "lemon yellow",
        "names": r"lemon[- ]yellow",
        "also": "The yellow is a cool, greenish lemon yellow with pale lime in its shadows, never a deep or brownish one.",
    },
    "green": {
        "colour": "bright jade green",
        "paint": "a bright jade green, a cool bluish green, the colour of the cars that bring cards",
        "plank": "jade green",
        "names": r"jade",
        "also": "The green is a cool jade, a little toward blue, never the green of leaves.",
    },
    "pink": {
        "colour": "pale strawberry-milk pink",
        "paint": "a pale milky pink, the pink of strawberry milk, very light and a little cool even in its shadows, the colour of the cars that carry cows",
        "plank": "pale milky pink",
        "names": r"milky pink|strawberry[- ]milk",
        "also": "The pink is very light and a little cool, even in its shadows: nothing in the picture is a deep or dark pink.",
    },
}

# An act's night, which stands behind a card's subject. `clash`: the paints that would sink into it.
NIGHTS = {
    1: {"ref": "painted/bg.low_country.line.png", "night": "violet dusk", "short": "violet", "clash": ("black", "pink")},
    2: {"ref": "painted/bg.steerworks.flats.png", "night": "iron-blue night", "short": "iron-blue", "clash": ("blue",)},
    3: {"ref": "painted/bg.over_the_moon.trestles.png", "night": "bottle-green night", "short": "green", "clash": ("green",)},
}
PLACE_ONLY = "The reference image is the background: its {short} night, out of focus, is all that is wanted from it."
BEHIND = "Behind it the {night} of the reference, blurred to soft shapes, with a pale halo of light close round it and a few small slanting lemon-white sparks."

# Who may be in a card's picture beside its subject, by a kept picture. A row may give a picture of its own instead:
# {"file": "char.stoker.idle.png", "words": "..."}, the words ending the sentence "In the third reference image, ...".
ALSO = {
    "cow": {"file": "char.herd.idle.png", "words": "the black-and-white cow at the left is the cow of this picture: match her markings, her head and how she is painted, and leave the other two out"},
    "cows": {"file": "char.herd.idle.png", "words": "the three cows are the herd of this picture: match their markings, their heads and how they are painted"},
    "imp": {"file": "char.brand_hand.idle.png", "words": "the figure is one of the Devil's imps: match his skin, his hat and how he is painted, and leave out what the picture does not ask for"},
}
ORDINAL = ("first", "second", "third", "fourth")

# A foe's or a rider's first picture is painted beside a kept one of its kind, every other pose from its own first picture.
NEW = "This is a new image, not an edit of the reference."
KINDS = {
    "machine": {
        "ref": "char.model_one.idle.png",
        "beside": "The reference image is another machine from the same foundry. Paint a new machine beside it in the same painted style, the same slate iron, pale steel rivets, raspberry pink and wheels, and the same three-quarter view; its body is quite different, as described below",
        "again": "The reference image is this same machine at rest. Paint it again, matching its shape, {parts}, paint and every part exactly, at the same scale, now in the pose below.",
        "facing": "; three-quarter view facing screen-left",
    },
    "train": {
        "ref": "char.engine.idle.png",
        "beside": "The reference image is another vehicle of the same railway. Paint a new vehicle beside it in the same painted style, with the same weight of line, the same slate iron and pale steel and the same exact profile; its body is quite different, as described below",
        "again": "The reference image is the side view of this same machine at rest. Paint it again, matching its shape, length, {parts}, paint and every part exactly, at the same scale and in the same place on the canvas, now in the pose described below.",
        "facing": "",
    },
    "imp": {
        "ref": "char.brand_hand.idle.png",
        "beside": "The reference image is another of the Devil's hands. Paint a new figure beside him in the same painted style, with the same weight of line, the same kind of skin and the same three-quarter view; this one's build, face, clothes and gear are quite different, as described below",
        "again": "The reference image is a full-length figure of this person. Paint the same person, matching the face, {parts}, colours and proportions exactly, now in the pose below.",
        "facing": "; three-quarter view facing screen-left",
    },
    "horseman": {
        "ref": "char.devil_rider.idle.png",
        "beside": "The reference image is another rider of the same country. Paint a new rider on a new horse beside him in the same painted style, with the same weight of line and the same exact profile; this one's build, face and clothes and the horse are quite different, as described below",
        "again": "The reference image is this rider and his horse. Paint the same rider and the same horse, matching the face, {parts} and colours and the horse's shape and colour exactly, now in the pose below.",
        "facing": "; exact profile facing screen-left",
    },
    "animal": {
        "ref": "char.hound.idle.png",
        "beside": "The reference image is another of the Devil's beasts. Paint a new animal beside it in the same painted style, with the same weight of line and the same exact profile; its body is quite different, as described below",
        "again": "The reference image is this same animal. Paint it again, matching its shape, {parts}, coat and every marking exactly, at the same scale, now in the pose below.",
        "facing": "; exact profile facing screen-left",
    },
    "cow": {
        "ref": "char.herd.idle.png",
        "beside": "The reference image is three cows of the same herd. Paint one more of that herd, alone, in the same painted style, with the same weight of line and the same exact profile; this one's build, coat and gear are quite different, as described below",
        "facing": "; exact profile facing screen-left, nothing under the hooves",
    },
    # Several cows in one figure. Each may look her own way, so the row's pose says which.
    "cows": {
        "ref": "char.herd.idle.png",
        "group": True,
        "beside": "The reference image is three cows of a herd. Paint other cows of that herd, as one new group, in the same painted style, with the same weight of line and the same exact profile; how many there are, how they stand, their builds and their gear are quite different, as described below",
        "again": "The reference image is this same group of cows. Paint the same cows again, matching their shapes, {parts}, coats and every marking exactly, at the same scale, now in the pose below.",
        "facing": "; exact profile, nothing under the hooves",
    },
    # The one man who is painted already: every picture of him is of the same man, not of another beside him.
    "devil": {
        "ref": "char.villain.idle.png",
        "beside": "The reference image is a full-length figure of this gentleman, in his shirtsleeves. Paint the same man, matching his face, moustache, hat, horns, waistcoat, colours and proportions exactly, now in a new long dark frock coat and in the pose described below, without the book he holds there",
        "again": "The reference image is a full-length figure of this gentleman. Paint the same man, matching the face, {parts}, colours and proportions exactly, now in the pose below.",
        "facing": "; three-quarter view facing screen-left",
    },
}
RASPBERRY = "deep raspberry pink, a cool bluish pink and never scarlet"

# ---------------------------------------------------------------------------------------------------------------------
# What a row holds. `!` marks a part it must have. A number is how many characters it may be, the longest of its kind the
# painter has got right: `card` with what stands behind it, `car` with its foot, its height and its paint (../first), an
# icon's `object` (the kept headlamp).

FIELDS = {
    "card": {"!paint": 0, "!night": 0, "!card": 870, "behind": 0, "also": 0, "!car": 1000, "!foot": 0, "!high": 0, "!long": 0, "!painted": 0, "!work": 325, "again": 0},
    "foe": {"!like": 0, "!who": 160, "!look": 1005, "!parts": 0, "wide": 0, "unlike": 60, "!idle": 250, "!attack": 390, "!hit": 390, "again": 0},
    "rider": {"!like": 0, "!who": 160, "!look": 1005, "wide": 0, "unlike": 60, "!idle": 250, "again": 0},
    "icon": {"!object": 250, "again": 0},
}
WORDS = ("card", "behind", "car", "foot", "painted", "work", "who", "look", "parts", "unlike", "idle", "attack", "hit", "object")
FORBIDDEN = {
    "a colour this world has not": "orange gold golden gilt brass brassy copper bronze scarlet crimson vermilion red reddish rust rusty rusted amber ochre mustard",
    "writing": "text letter letters lettering word words writing written number numbers numbered numeral numerals digit digits label labels labelled caption logo slogan sign signs signpost signboard placard symbol symbols initials monogram inscription inscribed",
    "a kettle: the owner, 24 December 2026, wants none in any picture, nor what is taken for one (a round lidded pot with a spout, or with a handle over it)": "kettle kettles teapot teapots samovar percolator",
    "gore": "blood bloody gore gory guts entrails carcass corpse butcher slaughter skeleton skull wound wounds severed noose gallows meat beef steak steaks veal burger sausage",
}
HARD = "chain chains dozen dozens many several countless eight nine ten eleven twelve hundred crowd swarm transparent see-through"


def words_of(row):
    for f in WORDS:
        v = row.get(f)
        for s in v if isinstance(v, list) else [v] if isinstance(v, str) else []:
            yield f, s


def faults(row, tracked):
    """What is wrong with one row, in words; an empty list when nothing is."""
    kind = row.get("kind")
    if kind not in FIELDS:
        return [f'kind is "{kind}", not one of {", ".join(FIELDS)}']
    out = []
    fields = {"!kind": 0, "!id": 0, "!name": 0, **FIELDS[kind]}
    must = {f[1:] for f in fields if f[0] == "!"}
    known = {f.lstrip("!"): n for f, n in fields.items()}
    out += [f"no {f}" for f in sorted(must) if row.get(f) in (None, "", [])]
    out += [f'"{f}" is no part of the kind {kind}' for f in row if f not in known]
    if out:
        return out
    if not re.fullmatch(r"[a-z][a-z0-9_]*", row["id"]):
        out.append(f'id "{row["id"]}" is not in small_letters')
    for f, choice in (("paint", PAINTS), ("night", NIGHTS), ("high", HIGH), ("long", LONG), ("like", KINDS)):
        if f in known and row[f] not in choice:
            out.append(f'{f} is "{row[f]}", not one of {", ".join(map(str, choice))}')
    if kind == "foe" and row["like"] == "cow":
        out.append("one cow is nobody's foe: she is a rider (the Devil's own, driven in a herd, are `cows`)")
    if out:
        return out
    for f, s in words_of(row):
        for why, listed in FORBIDDEN.items():
            hit = sorted({m.lower() for m in re.findall(rf"\b(?:{listed.replace(' ', '|')})\b", s, re.I)})
            if hit:
                out.append(f"{f} says {', '.join(hit)} ({why})")
        left = set(re.findall(r"\{[^}]*\}", s)) - ({"{raspberry}"} if kind == "foe" else {"{colour}", "{paint}"} if kind == "card" else set())
        if left:
            out.append(f"{f} has {', '.join(sorted(left))}, which the kit does not fill in")
    if kind == "card":
        if row["painted"].count("{paint}") != 1:
            out.append("painted must say {paint} once: which parts wear the card's paint")
        if not re.search(rf"{PAINTS[row['paint']]['names']}|\{{colour\}}", row["card"]):
            out.append(f"card does not name its paint ({row['paint']}): write {{colour}}")
        if "a flatcar carrying" not in row["car"]:
            out.append('car must read "A ... car: a flatcar carrying ..."')
        out += [f"{f} says raspberry, which is the Devil's" for f in ("car", "painted", "work") if "raspberry" in row[f]]
        lengths = {"card": len(card_subject(row)), "car": len(carriage(row)), "work": len(row["work"])}
    else:
        if kind == "foe" and "{raspberry}" not in row["look"]:
            out.append("look has no {raspberry}: every foe wears the Devil's colour somewhere")
        lengths = {f: len(filled(row, row[f])) for f, n in known.items() if n and f in row}
    out += [f"{f} is {n} characters long, over the first lists' {known[f]}" for f, n in lengths.items() if n > known[f]]
    for j in [j for part in jobs(row) for j in part]:
        out += [f"{r} is not in git" for r in j["refs"] if r.startswith("../") and os.path.normpath(str(HERE.relative_to(ROOT) / r)) not in tracked]
    return out


def doubts(row):
    """What a row may do, and is worth a second look."""
    out = [f"{f} says {m}, which the painter finds hard" for f, s in words_of(row) for m in sorted(set(re.findall(rf"\b(?:{HARD.replace(' ', '|')})\b", s, re.I)))]
    if row["kind"] == "card" and row["paint"] in NIGHTS[row["night"]]["clash"]:
        out.append(f"{row['paint']} may sink into night {row['night']}")
    return out


# ---------------------------------------------------------------------------------------------------------------------
# The prompts


def end(s):
    s = s.strip()
    return s if s[-1] in ".!?" else s + "."


def filled(row, s):
    s = s.replace("{raspberry}", RASPBERRY)
    if row["kind"] == "card":
        s = s.replace("{colour}", PAINTS[row["paint"]]["colour"]).replace("{paint}", PAINTS[row["paint"]]["paint"])
    return s


def job(out, lines, refs=(), transparent=True):
    return {"out": f"raw/{out}.png", "prompt": "\n".join(lines), **({"transparent": True} if transparent else {}), "refs": list(refs)}


def card_subject(row):
    return f'{end(filled(row, row["card"]))} {end(filled(row, row.get("behind") or BEHIND.format(**NIGHTS[row["night"]])))}'


def card_picture(row):
    paint, night = PAINTS[row["paint"]], NIGHTS[row["night"]]
    refs = [night["ref"]] + ([paint["ref"]] if "ref" in paint else [])
    says = [paint["card"] if "ref" in paint else PLACE_ONLY.format(**night)]
    for a in row.get("also", []):
        a = ALSO[a] if isinstance(a, str) else a
        refs.append(a["file"])
        says.append(f"In the {ORDINAL[len(refs) - 1]} reference image, {end(a['words'])}")
    if len(refs) > 1 and "ref" not in paint:
        says[0] = says[0].replace("The reference image", "The first reference image")
    says.append("This is a new picture, not an edit of " + ("the reference.", "either.", "any of them.")[min(len(refs), 3) - 1])
    return job(f"card.{row['id']}", [" ".join(says), CARD_FORMAT, " ".join([card_subject(row), *([paint["also"]] if "also" in paint else [])]), CARD_STYLE, CARD_END], [RAW + r for r in refs], transparent=False)


def foot(what):
    if isinstance(what, str):
        return f"The {what} stands with its foot flat on the planks and no gap under it: no background shows between the machine and the deck."
    named = " and ".join(", ".join(f"the {w}" for w in what).rsplit(", ", 1))
    return cap(f"{named} all stand flat on the planks with no gap under them, and no background shows between them and the deck.")


def cap(s):
    return s[0].upper() + s[1:]


def carriage(row):
    size = f"It rises above the deck {HIGH[row['high']]} the flatcar itself is from its wheels to its deck, and takes up {LONG[row['long']]} the deck's length."
    return " ".join([end(filled(row, row["car"])), foot(row["foot"]), size, end(filled(row, row["painted"]))])


def carriage_pictures(row):
    paint = PAINTS[row["paint"]]
    refs = [RAW + "char.car_empty.idle.png"] + ([RAW + paint["ref"]] if "ref" in paint else [])
    head = FLATCAR + (SAME_ENAMEL.format(**paint) if "ref" in paint else "") + "This is a new image, not an edit of a reference."
    body = f"From {WORLD}: {carriage(row)} {PLANK.format(**paint)} {CAR_BODY}"
    name = f"char.car_{row['id']}"
    rest = job(f"{name}.idle", [head, VEHICLE_FRAME, body, FIGURE_STYLE, AT_REST_END], refs)
    work = job(f"{name}.attack", [CAR_AT_WORK, VEHICLE_FRAME, body, f"At work: {end(filled(row, row['work']))} {STAYS}", FIGURE_STYLE, AT_WORK_END.format(what="car")], [rest["out"]])
    return rest, work


def figure_pictures(row):
    kind = KINDS[row["like"]]
    frame = VEHICLE_FRAME if row["like"] == "train" else HORSEMAN_FRAME if row["like"] == "horseman" else sprite_frame(row.get("wide", False), kind.get("group", False))
    who = f"{row['name']}, {row['who']}. {end(filled(row, row['look']))}"
    line = f"From {WORLD}: {who}" if row["like"] in ("train", "horseman") else f"A character from {WORLD}: {who}"
    name = f"char.{row['id']}"

    def pose(words):
        return end(f"Pose: {words.strip().rstrip('.')}{kind['facing']}")

    beside = kind["beside"] + (f", {row['unlike']}" if row.get("unlike") else "")
    idle = job(f"{name}.idle", [f"{beside}. {NEW}", frame, pose(row["idle"]), line, FIGURE_STYLE, AT_REST_END], [RAW + kind["ref"]])
    if row["kind"] == "rider":
        return idle, []
    again = f"{kind['again'].format(parts=row['parts'])} {NEW}"
    struck = AT_WORK_END.format(what="figure")
    return idle, [
        job(f"{name}.{p}", [again, frame, pose(lead + filled(row, row[p])), line, FIGURE_STYLE, struck], [idle["out"]])
        for p, lead in (("attack", "the contact frame of "), ("hit", "struck from screen-left: "))
    ]


def jobs(row):
    """A row's pictures: those painted first, in the order card, carriage or figure; then those painted from them."""
    if row["kind"] == "card":
        rest, work = carriage_pictures(row)
        return [card_picture(row), rest], [work]
    if row["kind"] == "icon":
        return [job(f"relic.{row['id']}", [f"{OBJECT_FRAME} Object: {end(cap(row['object'].strip()))}", OBJECT_STYLE, OBJECT_END])], []
    idle, struck = figure_pictures(row)
    return [idle], struck


def lists(rows):
    made = [jobs(r) for r in rows]
    first = [j for one, _ in made for j in one]
    return sorted(first, key=lambda j: (not j["out"].startswith("raw/card."), not j["out"].startswith("raw/char.car_"))), [j for _, two in made for j in two]


# ---------------------------------------------------------------------------------------------------------------------
# Files


def dump(jobs_):
    return json.dumps(jobs_, ensure_ascii=False, indent=1) + "\n"


def painter_reads(paths):
    """Runs each list through the painter's own `batch`, its one call to the image tool taken out: what it would be asked."""
    sys.path.insert(0, str(ROOT / "yard/tools/art"))
    import codex_image

    asked, bad = [], []

    def no_paint(prompt, out, refs=(), transparent=False, timeout=0):
        asked.append(Path(out).resolve())
        for r in refs:
            if not Path(r).is_file() and Path(r).resolve() not in asked:
                bad.append(f"{Path(out).name}: no {r}")
        return {"mode": "", "wall_seconds": 0, "tool_seconds": 0}

    codex_image.generate = no_paint
    os.environ["YARD_IMAGE_LOCK"] = str(Path(tempfile.mkdtemp()) / "lock")
    for p in paths:
        said = io.StringIO()
        with contextlib.redirect_stdout(said):
            code = codex_image.main(["batch", str(p), "-j", "1"])
        total = json.loads(said.getvalue().strip().splitlines()[-1])
        if code or total["failed"] or total["jobs"] != len(json.loads(p.read_text())):
            bad.append(f"{p.name}: {total}")
    return bad


def write(name, rows):
    paths = []
    for n, js in enumerate(lists(rows), 1):
        p = HERE / f"{name}.jobs-{n}.json"
        if js:
            p.write_text(dump(js))
            paths.append(p)
        elif p.exists():
            p.unlink()
    bad = painter_reads(paths)
    print(f"{name}: " + ", ".join(f"{p.name} {len(json.loads(p.read_text()))}" for p in paths) + ("" if bad else "; the painter's tool reads them"))
    for b in bad:
        print(f"  REFUSED by the painter's tool: {b}")
    return not bad


def proof():
    """The proof rows against the first lists: the same prompt, but for the changes proof.json names, each with its why."""
    first = {j["out"]: j for f in ("jobs.json", "jobs-2.json") for j in json.loads((RUN / "first" / f).read_text())}
    data = json.loads((HERE / "proof.json").read_text())
    ok = True
    for j in [j for part in lists(data["rows"]) for j in part]:
        want, changed = dict(first[j["out"]]), []
        for c in data["changes"]:
            if j["out"] in c["in"]:
                ok = ok and want["prompt"].count(c["from"]) == 1
                want["prompt"] = want["prompt"].replace(c["from"], c["to"])
                changed.append(c["why"])
        same = want == j
        ok = ok and same
        print(f"{'same' if same else 'NOT THE SAME'}  {j['out']}" + "".join(f"\n      but: {w}" for w in changed))
    return ok


def main(asked):
    if asked == ["proof"]:
        return proof()
    tracked = set(subprocess.run(["git", "-C", str(ROOT), "ls-files", "-z", "--", str(RUN)], capture_output=True, text=True, check=True).stdout.split("\0"))
    had = {j["out"] for f in ("jobs.json", "jobs-2.json") for j in json.loads((RUN / "first" / f).read_text())}
    had |= {f"raw/{Path(t).stem}.png" for t in tracked if "/final/night-line/" in t}
    files, ok = {}, True
    for p in sorted((HERE / "rows").glob("*.json")):
        try:
            files[p.stem] = json.loads(p.read_text())
        except ValueError as e:
            print(f"{p.name}: not JSON: {e}")
            ok = ok and bool(asked) and p.stem not in asked
    mine = [n for n in asked if n != "want"] or list(files)
    for n in mine:
        if n not in files:
            print(f"rows/{n}.json: not there, or not JSON")
            return False
    whose = {}
    for n, rows in files.items():
        for r in rows:
            whose.setdefault(r.get("id"), []).append(n)
    good = {}
    for n in mine:
        refused = False
        for r in files[n]:
            why = faults(r, tracked)
            if len(whose[r.get("id")]) > 1:
                why.append(f"the id is there twice: {', '.join(whose[r['id']])}")
            if not why and not r.get("again"):
                why += [f'{j["out"]} has been painted: give the row "again": true to paint it over' for j in jobs(r)[0] if j["out"] in had]
            refused = refused or bool(why)
            for w in why:
                print(f"{n}: REFUSED {r.get('id')}: {w}")
            if not why:
                good[r["id"]] = r
                for d in doubts(r):
                    print(f"{n}: look again at {r['id']}: {d}")
        ok = ok and not refused
        if not refused and "want" not in asked:
            ok = write(n, files[n]) and ok
        cards = [r for r in files[n] if r.get("kind") == "card"]
        if cards:
            print(f"{n}: nights " + ", ".join(f"{a}: {' '.join(r['id'] for r in cards if r.get('night') == a) or 'none'}" for a in NIGHTS))
    if "want" in asked:
        want = json.loads((HERE / "want.json").read_text())
        named = [i for ids in want.values() for i in ids]
        for i in sorted({i for i in named if named.count(i) > 1 or i not in good} | set(good) - set(named)):
            print(f"want.json: {i} is {'there twice' if named.count(i) > 1 else 'in no list' if i in good else 'no row the kit takes'}")
            ok = False
        if ok:
            ok = all([write(n, [good[i] for i in ids]) for n, ids in want.items()])
    return ok


if __name__ == "__main__":
    sys.exit(0 if main(sys.argv[1:]) else 1)
