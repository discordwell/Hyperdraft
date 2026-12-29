"""Cut a stretch's painted sheet, sky and ground into the strips the land goes by in (client/lands.ts says where each lies).

  python3 lands.py [LAND ...]     all of them without a name; the others' rows in client/rail/lands.json stay

A sheet has three rows on nothing: the near country, more of the near country, the far. Each stands on its own level foot. A
sky and a ground come two or three to a painting, one band under the other. The paintings: raw/night-line/lands/.
Out of them come, beside land.py's: land/LAND-{near,far,sky,floor,things}.webp, bg.<place>.LAND.webp (all of it at rest), and
land/place-NAME.webp, what a fight has in its name.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

from land import ART, GAME, OUT, RAIL, W, Cuts, blend, loop, pixels, ramp, rgba, smear

RAW = ART.parents[1] / "raw/night-line/lands"
TABLE = GAME / "client/rail/lands.json"
PLACE = {1: "low_country", 2: "steerworks", 3: "over_the_moon"}

# sky, floor: the painting and which band of it. foot: how much of the near country's foot runs through between its things, px,
# and from where on the sheet that is taken; lift: how much more of it lies under all that stands there, px; whole: its two rows are one
# building, and meet; hill: how far the far country is lifted over what is near, px; out: boxes on the sheet that are painted out;
# orb: a painting of its own for what hangs in the sky, in the moon's place;
# cheese: its yellow stays yellow; smokes: smoke rises off its near country. near, far: how high its tallest thing stands over the rail at most, px. mist: how much
# of the sky's own low colour lies over near and far. small, big: cells of the ground's sheet that lie about on it.
LANDS = {
    "bottoms": dict(act=1, sky=("a1a.skies", 0), floor=("a1a.floors", 0), near=300, far=96, mist=(.20, .10), foot=34, small=(0, 1, 2), big=(3,), moons=[(330, 262, .8)], ),
    "backs": dict(act=1, sky=("a1a.skies", 1), floor=("a1a.floors", 1), near=262, far=120, mist=(.06, .30), small=(4, 5, 6), big=(7,), moons=[(330, 284, .62)]),
    "stumps": dict(act=1, sky=("a1a.skies", 2), floor=("a1b.floors", 0), near=286, far=150, mist=(.05, .24), foot=40, small=(8, 9, 10), big=(11,), moons=[(300, 250, .7)], says=dict(giant=True)),
    "siding": dict(act=1, sky=("a1b.skies", 0), floor=("a1b.floors", 1), near=276, far=120, mist=(.06, .22), foot=28, lift=16, small=(12, 13, 14), big=(15,)),
    "landing": dict(act=1, sky=("a1b.skies", 1), floor=("a1c.floors", 0), near=276, far=84, mist=(.05, .25), foot=16, lift=34, small=(16, 17, 18), big=(19,), moons=[(330, 262, .85)]),
    "bottles": dict(act=1, sky=("a1b.skies", 2), floor=("a1c.floors", 1), near=296, far=90, mist=(.04, .30), foot=14, small=(20, 21, 22), big=(23,), moons=[(330, 262, .7)]),
    "commute": dict(act=2, sky=("a2.skies", 0), floor=("a2a.floors", 0), near=236, far=176, hill=112, mist=(.05, .16), foot=24, lift=22, whole=True, small=(0, 1, 2), big=(3,)),
    "mill": dict(act=2, sky=("a2.skies", 1), floor=("a2a.floors", 1), near=313, far=230, mist=(.0, .30), whole=True, small=(4, 5, 6), big=(7,), says=dict(tall=True, bare=True)),
    "baggage": dict(act=2, sky=("a2.skies", 2), floor=("a2b.floors", 0), near=290, far=130, mist=(.07, .26), small=(8, 9, 10), big=(11,)),
    "models": dict(act=2, sky=("a2b.skies", 0), floor=("a2b.floors", 1), near=280, far=110, mist=(.15, .10), small=(12, 13, 14), big=(15,), moons=[(320, 150, 1.9)]),
    "leftovers": dict(act=2, sky=("a2b.skies", 1), floor=("a2c.floors", 0), near=290, far=70, mist=(.05, .0), smokes=True, out=[(955, 368, 1315, 598)], small=(16, 17, 18), big=(19,)),
    "casts": dict(act=2, sky=("a2b.skies", 2), floor=("a2c.floors", 1), near=240, far=66, mist=(.04, .26), small=(20, 21, 22), big=(23,), moons=[(-420, 262, .9), (0, 262, .9), (420, 262, .9)]),
    "moonback": dict(act=3, sky=("a3.skies", 0), floor=("a3a.floors", 0), near=270, far=120, hill=52, mist=(.04, .10), foot=22, small=(0, 1, 2), big=(3,), moons=[(500, 226, .86)], orb="world", cheese=True),
    "frozen": dict(act=3, sky=("a3.skies", 1), floor=("a3a.floors", 1), near=280, far=236, mist=(.05, .16), foot=20, lift=12, out=[(992, 366, 1138, 468), (1000, 468, 1036, 545)], small=(4, 5, 6), big=(7,), says=dict(snow=True)),
    "trestle": dict(act=3, sky=("a3.skies", 2), floor=("a3b.floors", 0), near=296, far=190, mist=(.05, .26), small=(8, 9, 10), big=(11,), track=3, embers=True, out=[(554, 112, 574, 148), (957, 88, 975, 104), (956, 134, 981, 170), (1474, 63, 1496, 112), (759, 400, 777, 430), (1136, 390, 1168, 459)], says=dict(bare=True, giant=True)),
    "rim": dict(act=3, sky=("a3b.skies", 0), floor=("a3b.floors", 1), near=190, far=110, mist=(.04, .16), foot=12, lift=30, small=(12, 13, 14), big=(15,)),
    "house": dict(act=3, sky=("a3b.skies", 1), floor=("a3c.floors", 0), near=296, far=170, mist=(.08, .30), small=(16, 17, 18), big=(19,), moons=[(330, 262, .8)], says=dict(bare=True)),
    "flies": dict(act=3, sky=("a3b.skies", 2), floor=("a3c.floors", 1), near=330, far=230, mist=(.04, .40), whole=True, out=[(x - 20, 794, x + 20, 917) for x in (145, 400, 576, 943, 1242, 1542)], small=(20, 21, 22), big=(23,), says=dict(tall=True, bare=True)),
}
# The paintings of what lies about on an act's ground, and of what its fights have in their names: columns, rows, and the cells' names.
GROUND = {act: (f"a{act}.ground", 6, 4) for act in (1, 2, 3)}
PLACES = {
    1: ("a1.fixtures", 2, 3, ("gate", "wire", "dairy", "rodeo", "torn", "farm")),
    2: ("a2.fixtures", 2, 3, ("slag", "ice", "roundhouse", "haywire", "bandstand", "meeting")),
    3: ("a3.fixtures", 2, 3, ("sawn", "ties", "post", "graves", "nests", "kennels")),
}


# Boxes painted out of a sheet of cells, px of the sheet 1672 wide: what hung on cords in the nests' tree, and the irons before the kennels.
OUT_OF = {"a3.fixtures": [(143, 770, 212, 874), (232, 772, 308, 868), (512, 778, 568, 852), (604, 764, 710, 880), (878, 882, 1428, 924)]}
# The air of an act's night, laid over what stands in any of its stretches.
HAZE = {1: (138, 116, 178), 2: (110, 146, 188), 3: (112, 158, 138)}
# How much of what is painted on the ground is kept, of 1.
CALM = .72


def painting(name):
    return Image.open(next(p for p in (RAW / f"{name}.webp", RAW / f"{name}.png") if p.exists()))


def sheet(name):
    im = painting(f"{name}.sheet").convert("RGBA")
    # The one yellow thing there is: a slice of the moon.
    im = im if LANDS[name].get("cheese") else unorange(im)
    return im.resize((W, round(im.height * W / im.width)), Image.Resampling.LANCZOS)


def unorange(im):
    """No orange, gold or brass is in this game: what came back so is bone."""
    a = np.asarray(im, np.float32).copy()
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    much = ramp((r - b - 44) / 40) * ramp((r - g + 6) / 14)
    light = a[..., :3] @ np.array([.35, .5, .15], np.float32)
    a[..., :3] = blend(a[..., :3], light[..., None] * np.array([1.05, .96, 1.06], np.float32), much)
    return pixels(a)


def without(im, boxes):
    """Things painted on a sheet that are not to be in the game: each box is emptied, whatever stands in it."""
    a = np.asarray(im).copy()
    for x0, y0, x1, y1 in boxes:
        a[y0:y1, x0:x1, 3] = 0
    return Image.fromarray(a)


def rows(im):
    """The three rows, each cropped to its own foot. They part where the least is painted, near the thirds."""
    ink = (np.asarray(im.getchannel("A")) > 60).sum(axis=1)
    h = im.height
    cuts = [0]
    for third in (h / 3, 2 * h / 3):
        lo, hi = round(third - .09 * h), round(third + .09 * h)
        soft = nd.uniform_filter1d(ink[lo:hi].astype(float), 5)
        # Of all the emptiest rows the lowest but one: what stands under them begins there.
        cuts.append(lo + int(np.flatnonzero(soft <= soft.min() + 1).mean()))
    cuts.append(h)
    out = []
    for a, b in zip(cuts, cuts[1:]):
        part = im.crop((0, a, im.width, b))
        wide = (np.asarray(part.getchannel("A")) > 60).sum(axis=1)
        foot = int(np.flatnonzero(wide > .12 * wide.max())[-1]) + 1
        # The line it was painted on is the ground's, and not the picture's.
        part = part.crop((0, 0, im.width, foot - 4))
        out.append(part.crop((0, part.getbbox()[1], im.width, part.height)))
    return out


def tall(im, most):
    return im if im.height <= most else im.resize((round(im.width * most / im.height), most), Image.Resampling.LANCZOS)


def joined(parts, wide, foot, whole=False):
    """The rows beside one another, on one foot that runs through: the ends of two of them go over into each other."""
    h = max(p.height for p in parts)
    over = 26
    out = Image.new("RGBA", (wide, h))
    if foot:
        # The foot between two things, taken where nothing stands on it.
        a = np.asarray(parts[0], np.float32)[-foot:]
        free = nd.uniform_filter1d((np.asarray(parts[0].getchannel("A"))[-foot - 34:-foot - 4] < 40).mean(axis=0) + (a[..., 3] > 200).mean(axis=0), 90)
        at = int(np.argmax(free[90:-90])) + 90
        piece = a[:, at-70:at+70]
        piece = np.hstack([piece, piece[:, ::-1]])
        band = np.tile(piece, (1, wide // piece.shape[1] + 2, 1))[:, :wide]
        band[..., 3] = 255
        band[:, -120:] = blend(band[:, -120:], band[:, :120][:, ::-1], ramp(np.linspace(0, 1, 120))[None])
        out.paste(pixels(band), (0, h - foot))
    each = wide / len(parts)
    for i, p in enumerate(parts):
        box = p.getbbox()
        p = p.crop((box[0], 0, box[2], p.height))
        room = round(each) + over
        if p.width > room or whole:
            p = p.resize((room, h if whole else p.height), Image.Resampling.LANCZOS)
        if foot:
            a = np.asarray(p, np.float32).copy()
            x = np.arange(p.width)
            a[-foot:, :, 3] *= ramp(np.minimum(x, p.width - 1 - x) / 40)[None]
            p = pixels(a)
        x = round(each * i + (each - p.width) / 2)
        for k in (x, x - wide, x + wide):
            if k < wide and k + p.width > 0:
                out.alpha_composite(p.crop((max(0, -k), 0, min(p.width, wide - k), p.height)), (max(0, k), h - p.height))
    return out


def misted(im, low, share):
    a = np.asarray(im, np.float32).copy()
    # More of it the lower one looks: mist lies on the ground.
    y = np.linspace(.45, 1.35, im.height)[:, None]
    a[..., :3] = blend(a[..., :3], np.asarray(low, np.float32), np.clip(share * y, 0, 1) * np.ones((1, im.width)))
    return pixels(a)


def band(name, i, of, inset=.05):
    im = painting(name).convert("RGB")
    h = im.height / of
    return im.crop((0, round(h * (i + inset)), im.width, round(h * (i + 1 - inset))))


def cells(name, cols, count):
    im = unorange(painting(name).convert("RGBA"))
    im = im.resize((W, round(im.height * W / im.width)), Image.Resampling.LANCZOS)
    im = without(im, OUT_OF.get(name, []))
    a = np.asarray(im.getchannel("A")) > 40
    mark, n = nd.label(nd.binary_dilation(a, iterations=5))
    cw, ch = W / cols, im.height / count
    mine = [[] for _ in range(cols * count)]
    for k, spot in enumerate(nd.find_objects(mark), 1):
        size = (a[spot] & (mark[spot] == k)).sum()
        if size < 60:
            continue
        y, x = (spot[0].start + spot[0].stop) / 2, (spot[1].start + spot[1].stop) / 2
        mine[min(count - 1, int(y / ch)) * cols + min(cols - 1, int(x / cw))].append(k)
    out = []
    for own in mine:
        b = np.asarray(im).copy()
        b[..., 3] = np.where(np.isin(mark, own), b[..., 3], 0)
        cut = Image.fromarray(b)
        box = cut.getbbox()
        out.append(cut.crop(box) if box else None)
    return out


def embers(near):
    """Where the painted embers lie on the near country: along it, over the rail, and how large the fire on them is."""
    a = np.asarray(near, np.float32)
    hot = (a[..., 0] > 205) & (a[..., 1] > 215) & (a[..., 3] > 200)
    mark, n = nd.label(nd.binary_dilation(hot, iterations=9))
    out = []
    for k, (y, x) in enumerate(nd.find_objects(mark), 1):
        size = (hot[y, x] & (mark[y, x] == k)).sum()
        if size > 90:
            out.append([round((x.start + x.stop) / 2), round(near.height - (y.start + y.stop) / 2), round(float(np.clip(size ** .5 / 24, .5, 1.5)), 2)])
    return out


def ground(cuts, name, i, bands):
    # Its two ends go over into each other, and then the strip begins where the least is painted, so that no puddle is cut in two.
    field = loop(np.asarray(band(name, i, bands, .04).resize((W + 160, 575), Image.Resampling.LANCZOS), np.float32), 160)
    busy = nd.uniform_filter1d(np.abs(field - nd.uniform_filter(field, (1, 401, 1), mode="wrap")).mean(axis=(0, 2)), 161, mode="wrap")
    field = np.roll(field, -int(np.argmin(busy)), axis=1)
    tone = nd.uniform_filter(field, (39, 143, 1), mode="wrap")
    # People and their signs stand before it: what is painted on it is held back a little.
    field = tone + (field - tone) * CALM
    im = pixels(np.hstack([field, field[:, ::-1]]))
    cuts.strip("floor", im.filter(ImageFilter.GaussianBlur(.55)), [(38, 10)])


def moon(size=147):
    """The first act's own moon, its light round it."""
    bg = np.asarray(Image.open(ART / "bg.low_country.line.webp").convert("RGB"), np.float32)
    y, x = np.mgrid[141:288, 319:466]
    r = np.hypot((x - 392.5) * .985, y - 214)
    return rgba(bg[141:288, 319:466], ramp((34 - r) / 2) + .54 * np.exp(-np.maximum(r - 32, 0) / 10))


def hangs(w):
    """What hangs in a stretch's sky: the act's moon, or a painting of its own."""
    if "orb" not in w:
        return moon()
    im = painting(w["orb"]).convert("RGBA")
    im = im.crop(im.getbbox())
    return im.resize((190, round(190 * im.height / im.width)), Image.Resampling.LANCZOS)


def flake():
    y, x = np.mgrid[-9:10, -9:10]
    return rgba(np.full((19, 19, 3), 246.), ramp((8.6 - np.hypot(x, y)) / 5))


class Own(Cuts):
    def __init__(self, land):
        super().__init__(land)

    def pack(self):
        if not self.sprites:
            self.add("none", Image.new("RGBA", (4, 4)))
        got = super().pack()
        (OUT / f"{self.act}-sheet.webp").replace(OUT / f"{self.act}-things.webp")
        return got


def build(land):
    w = LANDS[land]
    act = w["act"]
    cuts = Own(land)
    name, i = w["sky"]
    sky = np.asarray(band(name, i, 3).resize((W, RAIL), Image.Resampling.LANCZOS), np.float32)
    cuts.strip("sky", pixels(loop(sky, 96)))
    low = np.median(sky[-40:], axis=(0, 1))
    a, b, far = rows(without(sheet(land), w.get("out", [])))
    most = max(a.height, b.height)
    k = min(1, w["near"] / most)
    near = joined([p.resize((round(p.width * k), round(p.height * k)), Image.Resampling.LANCZOS) if k < 1 else p for p in (a, b)], 2 * W, w.get("foot", 0), w.get("whole", False))
    if w.get("lift"):
        # More of the water before it, so that what floats on it stands clear of her flatcars.
        h, water = near.height, near.crop((0, near.height - w["foot"], near.width, near.height))
        up = Image.new("RGBA", (near.width, h + w["lift"]))
        up.paste(water.resize((near.width, w["foot"] + w["lift"]), Image.Resampling.BICUBIC), (0, h - w["foot"]))
        up.alpha_composite(near)
        near = up
    near = misted(near, low, w["mist"][0])
    if w.get("smokes"):
        # Smoke that rose off the sheet thins out instead of ending at its edge.
        a = np.asarray(near, np.float32).copy()
        a[..., 3] *= ramp(np.arange(near.height) / 34)[:, None]
        near = pixels(a)
    cuts.strip("near", near, [(10, 6)])
    flames = embers(near) if w.get("embers") else []
    far = misted(joined([tall(far, w["far"]).resize((W, min(far.height, w["far"])), Image.Resampling.LANCZOS)], W - 60, 0), low, w["mist"][1])
    if w.get("hill"):
        # The far country stands on a hill, over what is near. The line its own sheet ended on goes with that.
        far = far.crop((0, 0, far.width, far.height - 9))
        ink = tuple(np.median(np.asarray(far)[-12:].reshape(-1, 4), axis=0).astype(int)[:3]) + (255,)
        up = Image.new("RGBA", (far.width, far.height + w["hill"] + 9), ink)
        up.paste(Image.new("RGBA", far.size), (0, 0))
        up.alpha_composite(far)
        far = up
    cuts.strip("far", far, [(3, 2)])
    ground(cuts, *w["floor"], 2)
    # None of an act's things lie about before they are painted.
    things = cells(*GROUND[act]) if (RAW / f"{GROUND[act][0]}.webp").exists() else [None] * 24
    for n, cell in enumerate(w["small"]):
        things[cell] and cuts.add(f"stone{n}", things[cell])
    for n, cell in enumerate(w["big"]):
        things[cell] and cuts.add(f"big{n}", things[cell])
    if w.get("moons"):
        cuts.add("moon", hangs(w))
    if w.get("says", {}).get("snow"):
        cuts.add("flake", flake())
    got = cuts.pack()
    line = w.get("track", act if act != 3 else 1)
    plate(land, line, act, w)
    return dict(act=act, strips=got["strips"], frames=got["frames"], track=line, **({"moons": w["moons"]} if w.get("moons") else {}), **({"flames": flames} if flames else {}), **w.get("says", {}))


def first(land, key):
    """A strip as it is painted, without its smeared copies."""
    im = Image.open(OUT / f"{land}-{key}.webp")
    wide = {"near": 2 * W, "floor": 2 * W, "sky": W - 96, "far": W - 60, "track": 1464}[key]
    return im.crop((2, 0, 2 + wide, im.height)).convert("RGBA")


def plate(land, line, act, w):
    """All of it at rest, one picture: what stands there until the strips have come, and behind a stop's page."""
    out = Image.new("RGBA", (W, 941))
    def lay(im, y, at):
        x = -at
        while x < W:
            out.alpha_composite(im.crop((max(0, -x), max(0, -y), min(im.width, W - x), im.height)), (max(0, x), max(0, y)))
            x += im.width
    lay(first(land, "sky"), 0, 0)
    for x, up, size in w.get("moons", []):
        m = hangs(w)
        m = m.resize((round(m.width * size), round(m.height * size)), Image.Resampling.LANCZOS)
        out.alpha_composite(m, (round(W / 2 + x - m.width / 2), max(0, round(RAIL - up - m.height / 2))))
    far, near = first(land, "far"), first(land, "near")
    lay(far, RAIL - far.height, 0)
    lay(near, RAIL - near.height, 0)
    lay(first(land, "floor"), RAIL, 0)
    lay(first(f"{line}", "track"), RAIL, 0)
    out.convert("RGB").save(ART / f"bg.{PLACE[act]}.{land}.webp", quality=90, method=5)


def places(act):
    name, cols, count, names = PLACES[act]
    for key, im in zip(names, cells(name, cols, count)):
        im = misted(tall(im, 270), HAZE[act], .19)
        im.putalpha(im.getchannel("A").point(lambda v: 17 * round(v / 17)))
        im.save(OUT / f"place-{key}.webp", quality=90, method=5)


if __name__ == "__main__":
    asked = sys.argv[1:]
    table = json.loads(TABLE.read_text()) if TABLE.exists() else {}
    for land in LANDS:
        if land in asked or (not asked and (RAW / f"{land}.sheet.webp").exists()):
            table[land] = build(land)
            print(land)
    for act in PLACES:
        if not asked and not (RAW / f"{PLACES[act][0]}.webp").exists():
            continue
        if not asked or f"places{act}" in asked:
            places(act)
    text = json.dumps({k: table[k] for k in LANDS if k in table}, indent=1)
    import re
    TABLE.write_text(re.sub(r"\[\s+([-\d.,\s]+)\]", lambda m: "[" + ", ".join(re.findall(r"[-\d.]+", m[1])) + "]", text) + "\n")
