#!/usr/bin/env python3
"""The half of take-in.ts that reads the painter's rows and looks at pictures (needs Pillow, numpy, scipy, scikit-image).

  take_in.py words ASKS     what the rows of ASKS/rows/*.json ask for, by what goes into the game together, in the words
                            it is painted from by the kit beside them (ASKS/kit.py), as the game's art tables take them
  take_in.py fit JOBS.json  each job {"id", "wheels", "idle", "poses": {pose: file}}: how large each pose was drawn
                            against its idle, how it is turned and how far off its place it would stand, one line of
                            JSON a job
  take_in.py same PAIRS     PAIRS is JSON, [[name, painting, final], ...]: the names whose painting shows what the final does
  take_in.py lay JOBS.json  each job {"from", "to", "degrees", "round"}: a painting turned about, or turned round
  take_in.py stands FINALS FOES.json OUT.json [--only [ID ...]]
                            finds in the finals the wheels of every carriage and of every foe that FOES.json has on
                            wheels (or takes the ones that row sets by hand), the boots of every one it has on a
                            trolley, and where every foe's feet are, into OUT.json: for all, or for these and any that
                            FOES.json now says otherwise
  take_in.py sheet JOB.json OUT.png
                            {"finals", "stands", "sizes", "middles", "names"}: these finals as large as the
                            game draws them, on as few pages as they fit to look at, whose files it prints
"""
import json
import math
import re
import sys

from pathlib import Path

sys.dont_write_bytecode = True

PAINT = {"blue": "azure", "white": "bone", "black": "ash", "yellow": "lemon", "green": "jade", "pink": "pink"}


# ---- the words -----------------------------------------------------------------------------------------------------


def words(asks):
    """What goes into the game together, one a line: a card's picture; its carriage at rest and at work; a foe in all its
    poses; a rider; a fitting; a scene. `names` are its pictures, whether or not its row has words for them all yet, `says`
    the words they are painted from, `other` what a second take of a card's picture or a scene has otherwise, and `kept` the
    older picture at rest that stays, where a carriage is painted at work alone."""
    sys.path.insert(0, str(asks))
    import kit

    # The kit of a later folder goes on from grown's, which has the carriages and the paints.
    base = getattr(kit, "grown", kit)
    out = []
    for file in sorted((asks / "rows").glob("*.json")):
        for r in json.loads(file.read_text()):
            id = r["id"]
            say = lambda kind, names, says, **more: out.append({"id": id, "kind": kind, "names": names, "says": says, **more})
            other = {"other": kit.end(base.filled(r, r["other"]))} if "other" in r else {}
            if r["kind"] == "card":
                own = {"name": r["name"], "paint": PAINT[r["paint"]]}
                if "card" in r:
                    say("cards", [f"card.{id}"], {**own, "card": kit.card_subject(r)}, **other)
                if "car" in r:
                    # The deck's own sentence is the art tables' (ON_DECK).
                    car = base.carriage(r).replace(base.foot(r["foot"]) + " ", "")
                    say("cards", [f"char.car_{id}.idle", f"char.car_{id}.attack"], {**own, "car": car, **({"work": base.filled(r, r["work"])} if "work" in r else {})})
                elif "kept" in r and "work" in r:
                    say("cards", [f"char.car_{id}.attack"], {**own, "work": base.filled(r, r["work"])}, kept=r["kept"].removesuffix(".png"))
            elif r["kind"] == "icon":
                say("fittings", [f"relic.{id}"], {"name": r["name"], "object": r["object"]})
            elif r["kind"] == "panel":
                # "the first shows Daisy, a cow, the second shows ...": the art tables number them themselves.
                who = [w for w in re.split(r"(?:^|, )the \w+ shows ", r["people"]) if w]
                say("panels", [f"panel.{id}"], {"act": int(re.search(r"\d", id)[0]), "scene": r["scene"], "cast": [{"file": f, "who": w} for f, w in zip(r["refs"], who, strict=True)]}, **other)
            else:
                foe = r["kind"] == "foe"
                wide = {"wide": True} if r.get("wide") or r.get("like") in ("train", "horseman") else {}
                # A boss may have a pose of its own beside those of every foe (`more`): Old Bessemer as it bursts. What is
                # only ever drawn beside one says which it has (`poses`): nobody strikes the Devil's kitchens.
                poses = r.get("poses", ("idle", "attack", "hit", *r.get("more", ()))) if foe else ("idle",)
                says = {"name": r["name"], "like": r["like"], **wide, "who": f"{r['name']}, {r['who']}", "look": base.filled(r, r["look"]), "poses": {p: base.filled(r, r[p]) for p in poses if p in r}}
                say("foes" if foe else "riders", [f"char.{id}.{p}" for p in poses], says)
    return out


# ---- what is drawn -------------------------------------------------------------------------------------------------


def picture(path):
    import numpy as np
    from PIL import Image

    with Image.open(path) as im:
        return np.asarray(im.convert("RGBA"))


def alike(job):
    """Whether two files show one picture, whatever their size: each cut to what is seen of it, and compared small. The
    same picture comes to 0.999, and two paintings of one subject to 0.42 at most."""
    import numpy as np
    from PIL import Image

    name, *files = job
    seen = []
    for f in files:
        with Image.open(f) as im:
            im = im.convert("RGBA")
        im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
        ground = Image.new("RGBA", im.size, (128, 128, 128, 255))
        ground.alpha_composite(im)
        seen.append(np.asarray(ground.convert("RGB").resize((64, 64), Image.LANCZOS), float).ravel())
    return name if np.corrcoef(*seen)[0, 1] > 0.95 else None


def trucks(px):
    """A carriage's four or six wheels, [x, y, radius] each, all of one size on its lowest row, or None where they are not
    clear: by the lower arcs of the outline, clear of the springs and the truck's bar."""
    import numpy as np

    a = px[:, :, 3] > 100
    bottom = int(np.where(a)[0].max())
    lift = max(3, round(7 * a.shape[0] / 415))
    edges = np.diff(np.r_[0, a[bottom - lift].astype(int), 0])
    found = []
    for left, right in zip(np.where(edges == 1)[0], np.where(edges == -1)[0]):
        if right - left < 6:
            continue
        x = np.arange(max(0, left - 5), min(a.shape[1], right + 5))
        y = bottom - a[bottom::-1, x].argmax(axis=0)
        fit = np.linalg.lstsq(np.stack([2 * x, 2 * y, np.ones_like(x)], 1), x * x + y * y, rcond=None)[0]
        found.append((float(fit[0]) + 0.5, math.sqrt(max(0, fit[2] + fit[0] ** 2 + fit[1] ** 2))))
    if len(found) not in (4, 6):
        return None
    r = float(np.median([w[1] for w in found]))
    if any(abs(w[1] - r) > 0.25 * r for w in found):
        return None
    return [[round(x), round(bottom + 1 - r), round(r)] for x, _ in found]


def circles(px, tall=420, least=0.45):
    """The middles of the round things in the lower two thirds of a picture, the clearest first."""
    import numpy as np
    from PIL import Image
    from skimage.feature import canny
    from skimage.transform import hough_circle

    k = tall / px.shape[0]
    im = np.asarray(Image.fromarray(px).resize((round(px.shape[1] * k), tall), Image.LANCZOS)).astype(float)
    solid = im[..., 3] / 255
    edges = canny(((im[..., :3] @ [0.299, 0.587, 0.114]) * solid + 128 * (1 - solid)) / 255, sigma=1.5)
    edges[: round(0.35 * tall)] = False
    radii = np.arange(round(0.04 * tall), round(0.2 * tall))
    seen = hough_circle(edges, radii)
    out = []
    while len(out) < 16:
        i, y, x = np.unravel_index(seen.argmax(), seen.shape)
        if seen[i, y, x] < least:
            break
        out.append((x / k, y / k))
        m = round(0.8 * radii[i])
        seen[:, max(0, y - m) : y + m, max(0, x - m) : x + m] = 0
    return out


def rolling(px):
    """A machine's wheels at rest, [x, y, radius] each: the round things that stand on its lowest row, by its outline."""
    import numpy as np

    a = px[:, :, 3] > 100
    tall = a.shape[0]
    under = np.where(a.any(axis=0), tall - 1 - a[::-1].argmax(axis=0), 0)
    bottom = int(under.max()) + 1
    out = []
    for x, y in circles(px):
        r = bottom - y
        if not 0.04 * tall < r < 0.25 * tall:
            continue
        # Its outline goes up to each side as a wheel's does, unless something hangs there.
        sides = [int(x + s * 0.5 * r) for s in (-1, 1)]
        arc = y + 0.866 * r
        if abs(under[round(x)] + 1 - bottom) < 0.02 * tall and any(0 <= s < a.shape[1] and abs(under[s] - arc) < 0.12 * r for s in sides):
            out.append([round(x), round(y), round(r)])
    return sorted(out)


def features(px, most=1000):
    import numpy as np
    from PIL import Image
    from skimage.feature import SIFT

    k = min(1, most / max(px.shape[:2]))
    if k < 1:
        px = np.asarray(Image.fromarray(px).resize((round(px.shape[1] * k), round(px.shape[0] * k)), Image.LANCZOS))
    grey = (px[..., :3].astype(float) @ [0.299, 0.587, 0.114]) / 255
    grey[px[..., 3] < 128] = 0.5
    s = SIFT()
    s.detect_and_extract(grey)
    y, x = s.keypoints[:, 0].astype(int), s.keypoints[:, 1].astype(int)
    inside = px[y, x, 3] > 200
    return s.keypoints[inside][:, ::-1] / k, s.descriptors[inside]


def lie(idle, pose):
    """How a pose lies over its idle: {"ratio", "turn", "dx", "dy", "inliers", "range"}, or None where too little of the
    one is seen in the other. The turn (degrees) and the shift are of the similarity that takes a point of the idle there."""
    import numpy as np
    from skimage.feature import match_descriptors
    from skimage.measure import ransac
    from skimage.transform import SimilarityTransform

    (k0, d0), (k1, d1) = idle, pose
    if len(d0) == 0 or len(d1) == 0:
        return None
    m = match_descriptors(d0, d1, max_ratio=0.8, cross_check=True)
    if len(m) < 8:
        return None
    fits = []
    for seed in range(15):
        model, inl = ransac((k0[m[:, 0]], k1[m[:, 1]]), SimilarityTransform, min_samples=3, residual_threshold=6, max_trials=2000, rng=seed)
        if model is not None and inl is not None:
            fits.append((int(inl.sum()), model))
    if not fits:
        return None
    best = max(n for n, _ in fits)
    top = [t for n, t in fits if n >= 0.8 * best]
    scales = sorted(float(t.scale) for t in top)
    at = min(top, key=lambda t: abs(t.scale - scales[len(scales) // 2]))
    return {"ratio": round(float(at.scale), 3), "turn": round(math.degrees(float(at.rotation)), 1), "dx": round(float(at.translation[0]), 1), "dy": round(float(at.translation[1]), 1), "inliers": best, "range": [round(scales[0], 3), round(scales[-1], 3)]}


def stance(px):
    """Where the stage takes a picture's feet to be (packages/shell/src/stage/drawing.ts `measure`), its painted part's
    middle, and how tall it is."""
    import numpy as np

    a = px[:, :, 3] > 16
    ys, xs = np.where(a.any(axis=1))[0], np.where(a)[1]
    tall = int(ys[-1] - ys[0] + 1)
    band = a[int(ys[-1]) - max(1, round(0.06 * tall)) + 1 : int(ys[-1]) + 1]
    return {"feet": float(np.where(band)[1].mean()), "x": float(xs.mean()), "y": float(np.where(a)[0].mean()), "tall": tall}


def fit(job):
    out = {"id": job["id"], "poses": {}}
    idle = picture(job["idle"])
    if job["wheels"]:
        rest = trucks(idle)
        for pose, file in job["poses"].items():
            work = trucks(picture(file))
            if rest is None or work is None or len(rest) != len(work):
                out["poses"][pose] = None
                continue
            out["poses"][pose] = {"ratio": round((work[-1][0] - work[0][0]) / (rest[-1][0] - rest[0][0]), 4), "inliers": len(rest)}
        return out
    mine = features(idle)
    rest = stance(idle)
    for pose, file in job["poses"].items():
        px = picture(file)
        by = lie(mine, features(px))
        if by is not None:
            # How far the stage draws its body off where it rests, right, as a share of its height: it stands every pose on
            # the middle of its lowest rows, and a machine thrown back on one wheel stands there on that wheel.
            turn = math.radians(by["turn"])
            body = by["ratio"] * (math.cos(turn) * rest["x"] - math.sin(turn) * rest["y"]) + by["dx"]
            by["off"] = round(((body - stance(px)["feet"]) / by["ratio"] - (rest["x"] - rest["feet"])) / rest["tall"], 3)
        out["poses"][pose] = by
    return out


def lay(job):
    """A painting with what is outlined in `cut` cut out, turned round to face the other way, or turned about by some
    degrees, clockwise."""
    from PIL import Image, ImageChops, ImageDraw

    with Image.open(job["from"]) as im:
        im = im.convert("RGBA")
        if job["cut"]:
            stays = Image.new("L", im.size, 255)
            for outline in job["cut"]:
                ImageDraw.Draw(stays).polygon([tuple(p) for p in outline], fill=0)
            im.putalpha(ImageChops.multiply(im.getchannel("A"), stays))
        if job["degrees"]:
            im = im.rotate(-job["degrees"], Image.Resampling.BICUBIC, expand=True)
        if job["round"]:
            im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        im.save(job["to"], compress_level=1)
    return job["to"]


def boots(px):
    """The middle and the span of what a figure stands on: its lowest tenth of a man's height."""
    import numpy as np

    a = px[:, :, 3] > 32
    xs = np.where(a[np.where(a)[0].max() - 44:])[1]
    return [int(xs.min() + xs.max()) // 2, int(np.ptp(xs))]


def moved(wheels, by, px):
    """Where a pose has the wheels its rest has at `wheels`: by how it lies over its rest, each held to the round thing
    that is there. One with none there is hidden, or broken off."""
    turn = math.radians(by["turn"])
    c, s = by["ratio"] * math.cos(turn), by["ratio"] * math.sin(turn)
    round_things = circles(px)
    out = []
    for x, y, r in wheels:
        at = (c * x - s * y + by["dx"], s * x + c * y + by["dy"])
        near = min(round_things, key=lambda p: math.dist(p, at), default=None)
        if near is not None and math.dist(near, at) < 0.7 * r:
            out.append([round(near[0]), round(near[1]), round(r * by["ratio"])])
    return out


def placed(wheel, px):
    """A wheel foes.json sets by hand, in the pixels of the picture."""
    import numpy as np

    a = px[:, :, 3] > 16
    ys, xs = np.where(a.any(axis=1))[0], np.where(a.any(axis=0))[0]
    left, top, wide, tall = int(xs[0]), int(ys[0]), int(xs[-1] + 1 - xs[0]), int(ys[-1] + 1 - ys[0])
    x, y, r, narrow = wheel
    return [round(left + x * wide), round(top + y * tall), round(r * tall), narrow]


def stand(job):
    """(id, "wheels" or "boots", {pose: where}, what to say)."""
    finals, id, how, hand = job
    poses = {f.name.split(".")[2]: picture(f) for f in sorted(finals.glob(f"char.{id}.*.webp"))}
    said = []
    if how == "boots":
        return id, how, {p: boots(px) for p, px in poses.items()}, said
    if id.startswith("car_"):
        at = {p: trucks(px) for p, px in poses.items()}
        said += [f"char.{id}.{p}: its four or six wheels are not clear, so they do not turn" for p, w in at.items() if w is None]
        return id, how, {p: w for p, w in at.items() if w is not None}, said
    if hand:
        return id, how, {p: [placed(w, poses[p]) for w in at] for p, at in hand.items() if p in poses}, said
    at = {"idle": rolling(poses["idle"])}
    if not at["idle"]:
        return id, how, {}, [f"char.{id}: no wheels are clear on its lowest row, so none turn"]
    mine = features(poses["idle"])
    for p, px in poses.items():
        if p == "idle":
            continue
        by = lie(mine, features(px))
        if by is None or by["inliers"] < 20:
            said.append(f"char.{id}.{p}: too little of it is as at rest to find its wheels, so they do not turn")
        else:
            at[p] = moved(at["idle"], by, px)
            if len(at[p]) < len(at["idle"]):
                said.append(f"char.{id}.{p}: {len(at[p])} of its {len(at['idle'])} wheels are seen, and only they turn")
    return id, how, at, said


def footing(job):
    """(id, {pose: where the stage takes its feet to be, across}); by hand, a share of the width, where foes.json says how it `lies` or gives its `foot` by pose."""
    finals, id, lies = job
    at = {}
    for f in sorted(finals.glob(f"char.{id}.*.webp")):
        pose, px = f.name.split(".")[2], picture(f)
        at[pose] = round(lies[pose] * px.shape[1] if pose in lies else stance(px)["feet"])
    return id, at


def load(job):
    """(id, how far under a carriage's highest point one who stands on the middle of its load stands, as a share of its height)."""
    import numpy as np

    finals, id = job
    a = picture(finals / f"char.{id}.idle.webp")[:, :, 3] > 32
    ys, xs = np.where(a.any(axis=1))[0], np.where(a.any(axis=0))[0]
    middle, half = (xs[0] + xs[-1]) // 2, (xs[-1] - xs[0]) // 10
    under = a[:, middle - half:middle + half]
    return id, round(float(np.median(under.argmax(axis=0)[under.any(axis=0)]) - ys[0]) / float(ys[-1] + 1 - ys[0]), 3)


def deck(job):
    """(id, how high a carriage's boards lie, as a share of its length: the lowest anything of it stands between its ends; a coach's is its roof)."""
    import numpy as np

    finals, id = job
    a = picture(finals / f"char.{id}.idle.webp")[:, :, 3] > 32
    ys, xs = np.where(a.any(axis=1))[0], np.where(a.any(axis=0))[0]
    long = xs[-1] + 1 - xs[0]
    between = a[:, xs[0] + long // 10:xs[-1] + 1 - long // 10]
    return id, round(float(ys[-1] + 1 - between.argmax(axis=0).max()) / float(long), 3)


def stands(finals, foes, out, only):
    ways = json.loads(foes.read_text())
    found = json.loads(out.read_text()) if out.exists() else {}
    found = {part: found.get(part, {}) for part in ("wheels", "boots", "feet", "loads", "decks")}
    cars = [file.name.split(".")[1] for file in sorted(finals.glob("char.car_*.idle.webp"))]
    loads = {id: at for id, at in found.pop("loads").items() if id in cars and only is not None and id not in only}
    loads |= dict(each(load, [(finals, id) for id in cars if id not in loads], 4))
    decks = {id: at for id, at in found.pop("decks").items() if id in cars and only is not None and id not in only}
    decks |= dict(each(deck, [(finals, id) for id in cars if id not in decks], 4))
    feet = {id: at for id, at in found.pop("feet").items() if id in ways and only is not None and id not in only}
    feet |= dict(each(footing, [(finals, id, way.get("lies", {}) | (way["foot"] if isinstance(way.get("foot"), dict) else {})) for id, way in ways.items() if id not in feet and (finals / f"char.{id}.idle.webp").exists()], 4))
    jobs = []
    for file in sorted(finals.glob("char.*.idle.webp")):
        id = file.name.split(".")[1]
        way = ways.get(id, {})
        # What gear.ts draws the wheels of by a rig of its own needs none here.
        how = None if way.get("rig") else {"wheels": "wheels", "trolley": "boots"}.get("wheels" if id.startswith("car_") else way.get("gait"))
        # Its picture has not changed, nor how foes.json says it goes. A hand's wheels are laid again each time.
        same = all((id in rows) == (kind == how) for kind, rows in found.items()) and "wheels" not in way
        if only is not None and id not in only and same:
            continue
        for rows in found.values():
            rows.pop(id, None)
        if how is not None:
            jobs.append((finals, id, how, way.get("wheels")))
    for id, how, at, said in each(stand, jobs, 4):
        found[how][id] = at
        for line in said:
            print(line)
    found["feet"] = feet
    found["loads"] = loads
    found["decks"] = decks
    rows = lambda d: "{\n" + ",\n".join(f"    {json.dumps(k)}: {json.dumps(d[k])}" for k in sorted(d)) + "\n  }" if d else "{}"
    out.write_text("{\n" + ",\n".join(f"  {json.dumps(k)}: {rows(v)}" for k, v in found.items()) + "\n}\n")


def sheet(job, out):
    """The cards as the game's frames cut them, and whole; the carriages and the foes behind the engine on one rail, and
    larger with a ring on every wheel that turns and a bar under the boots a trolley carries; the fittings and the scenes.
    Each page is of a size to be looked at whole; their files come back."""
    from PIL import Image, ImageDraw, ImageOps

    finals, at = Path(job["finals"]), job["sizes"]
    stood = json.loads(Path(job["stands"]).read_text())
    ink, sky, page = (255, 255, 255), (96, 84, 150), (1700, 1900)

    def final(name):
        with Image.open(finals / f"{name}.webp") as im:
            return im.convert("RGBA")

    def tile(name, im):
        t = Image.new("RGB", (max(im.width, 6 * len(name)) + 12, im.height + 22), sky)
        t.paste(im, (6, 18), im)
        ImageDraw.Draw(t).text((6, 4), name, fill=ink)
        return t

    def tall(im, h):
        return im.resize((max(1, round(im.width * h / im.height)), max(1, round(h))), Image.LANCZOS)

    def line(vehicles):
        """Side by side on one rail."""
        h = max(v.height for v in vehicles)
        strip = Image.new("RGBA", (sum(v.width + 8 for v in vehicles), h + 4), sky)
        x = 0
        for v in vehicles:
            strip.alpha_composite(v, (x, h - v.height))
            x += v.width + 8
        ImageDraw.Draw(strip).line([(0, h + 1), (strip.width, h + 1)], fill=(190, 196, 210), width=3)
        return strip

    def ringed(name):
        """A figure with what take_in.py found it stands on."""
        _, id, pose = name.split(".")
        im = final(name)
        d = ImageDraw.Draw(im)
        for x, y, r, *narrow in stood["wheels"].get(id, {}).get(pose, []):
            n = narrow[0] if narrow else 1
            d.ellipse([x - r * n, y - r, x + r * n, y + r], outline=(255, 240, 0), width=5)
        if pose in stood["boots"].get(id, {}):
            x, span = stood["boots"][id][pose]
            foot = im.getchannel("A").getbbox()[3]
            d.line([(x - span // 2, foot - 4), (x + span // 2, foot - 4)], fill=(255, 240, 0), width=8)
        return im.crop(im.getchannel("A").getbbox())

    engine = tall((e := final("char.engine.idle")).crop(e.getchannel("A").getbbox()), at["engine"])
    figures = {}
    tiles = []
    for name in job["names"]:
        kind, id, *_ = name.split(".")
        if kind == "char":
            figures.setdefault(id, []).append(name)
        elif kind == "relic":
            im = final(name)
            tiles += [tile(name, tall(im, at["fitting"])), tile("", tall(im, 160))]
        elif kind == "card":
            im = final(name)
            middle = tuple(job["middles"].get(name, (0.5, 0.5)))
            cuts = [ImageOps.fit(im.convert("RGB"), tuple(size), Image.LANCZOS, centering=middle).convert("RGBA") for size in at["cards"]]
            tiles += [tile(name, cuts[0]), *(tile("", c) for c in cuts[1:]), tile("", tall(im, 160))]
        else:
            tiles.append(tile(name, tall(final(name), 400)))
    for id, names in figures.items():
        idle = final(f"char.{id}.idle")
        box = idle.getchannel("A").getbbox()
        # As the stage: a carriage by its length, a foe by its height, and every pose by its rest's scale.
        k = engine.width * at["car"] / (box[2] - box[0]) if id.startswith("car_") else at["foe"] / (box[3] - box[1])
        shown = [(f := final(n)).crop(f.getchannel("A").getbbox()) for n in names]
        fight, marks = line([engine, *(tall(im, im.height * k) for im in shown)]), line([ringed(n) for n in names])
        marks = tall(marks, marks.height * min(1.3 * k, (page[0] - 12) / marks.width))
        both = Image.new("RGBA", (max(fight.width, marks.width), fight.height + 8 + marks.height), sky)
        both.paste(fight, (0, 0))
        both.paste(marks, (0, fight.height + 8))
        tiles.append(tile(f"{id}: " + ", ".join(n.split(".")[2] for n in names), both))

    # Side by side, as many as fit, in rows down the pages.
    rows = [[]]
    for t in tiles:
        if rows[-1] and sum(x.width for x in rows[-1]) + t.width > page[0]:
            rows.append([])
        rows[-1].append(t)
    pages = [[]]
    for r in rows:
        if pages[-1] and sum(max(t.height for t in x) + 6 for x in [*pages[-1], r]) > page[1]:
            pages.append([])
        pages[-1].append(r)
    files = []
    for i, rows in enumerate(pages):
        im = Image.new("RGB", (max(page[0], *(sum(t.width for t in r) for r in rows)), sum(max(t.height for t in r) + 6 for r in rows)), (40, 36, 60))
        y = 0
        for r in rows:
            x = 0
            for t in r:
                im.paste(t, (x, y))
                x += t.width
            y += max(t.height for t in r) + 6
        to = Path(out)
        files.append(str(to if i == 0 else to.with_name(f"{to.stem}-{i + 1}{to.suffix}")))
        im.save(files[-1])
    return files


def each(fn, jobs, workers):
    from concurrent.futures import ProcessPoolExecutor

    if len(jobs) <= 1:
        yield from map(fn, jobs)
        return
    with ProcessPoolExecutor(workers) as ex:
        yield from ex.map(fn, jobs)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "words":
        print(json.dumps(words(Path(sys.argv[2]).resolve())))
    elif cmd == "fit":
        for r in each(fit, json.loads(Path(sys.argv[2]).read_text()), 4):
            print(json.dumps(r), flush=True)
    elif cmd == "same":
        print(json.dumps([n for n in each(alike, json.loads(sys.argv[2]), 4) if n]))
    elif cmd == "lay":
        list(each(lay, json.loads(Path(sys.argv[2]).read_text()), 4))
    elif cmd == "stands":
        stands(*map(Path, sys.argv[2:5]), sys.argv[6:] if sys.argv[5:6] == ["--only"] else None)
    elif cmd == "sheet":
        print("\n".join(sheet(json.loads(Path(sys.argv[2]).read_text()), sys.argv[3])))
    else:
        raise SystemExit(__doc__)
