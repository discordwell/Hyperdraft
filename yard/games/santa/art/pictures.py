"""Brings the art run's pictures into the client: python3 yard/games/santa/art/pictures.py, from the repository's root.

Figures, cut out (art-runs/yard-santa/cut): trimmed to what is painted and made as large as the page draws them on a sharp screen, all poses of one
figure at one scale, so that the stage can lay one in the other's place. What a card shows (cards) and the artifacts (things, and the deer in cut).
Rooms (art-runs/yard-santa/rooms) and whole places (PLACES, desks, places, end): as wide as a page. Writes client/painted/*.webp and client/painted.ts, which names each. Run it again when a picture comes or changes:
what is painted already and not in this checkout's art run (cut/ is in no checkout) stays as it is.
"""
import json, random, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

# Named on the command line (globe, card.fix), only these are made again, and what is not there yet; the rest stays as it is.
ONLY = set(sys.argv[1:])
ROOT = Path(__file__).resolve().parents[4]
RUN, OUT = ROOT / "art-runs/yard-santa", ROOT / "yard/games/santa/client/painted"
# He is cut to one scale by the painter, with his standing feet said for each pose (cut/him/him.json).
HIS_SCALE = 0.78
# Dark blue things in dark blue rooms: the snow outside lights their edge from behind.
EDGED = {"cron", "spam"}
ICE = (167, 193, 236)
# A picture's pixel against the page's at the largest a figure is drawn, twice over for a sharp screen.
SCALE = 0.5
# What a pose must be drawn at to be as large as the same figure at rest: a wide sheet holds it smaller than a tall one does. Measured on the sheets.
# The painter says it for some (cut/fit/<who>.json, all poses of one on one scale, FIT of the sheet at rest).
FIT = 0.6
SAME = {f"{w}.{p}": 1.4 for w in ("list", "basket", "chain") for p in ("rest", "blow", "hit")} | {"printer.blow": 1.42, "balancer.blow": 1.35, "turnstile.blow": 1.1, "pointer.blow": 1.45, "regression.blow": 1.5, "deadline.blow": 1.4, "meeting.blow": 1.2, "mock.blow": 1.2, "terms.blow": 0.86}

# Whole places by their name in the client. The first desk painted stands for Ingrid's till hers comes; the small Krampus walks on the map.
PLACES = {"ridge": "asks/key/ridge.webp", "cover": "cover/cover.webp", "cover.phone": "cover/cover-phone.webp"}
# The orders' names for two events that the rules call otherwise, and the places that are no event; every other place is the event of its name.
EVENT = {"secret": "box", "drawer": "later"}
def place(stem):
    m = re.fullmatch(r"(shop|office|hands)-(\d)", stem)
    return f"{m[1]}.{m[2]}" if m else stem if stem in ("won", "lost", "lastroof", "stable") else f"event.{EVENT.get(stem, stem)}"

# Fitted far too small against their rest: these stay as they were painted.
MISFIT = {"ant.hit", "pager.blow", "shoot.hit"}
# Where a figure stands, where what touches the floor first is no foot of its weight (a leg stretched out, a chain, one of two feet in a blow): it
# leans and turns about this, and it is the same spot of the floor in all its poses.
STANDS = {"heisenbug": 0.62, "leak": 0.5, "watchdog": 0.33, "daemon": 0.55, "flaky.blow": 0.64, "flaky.hit": 0.49, "cron.blow": 0.6, "cron.hit": 0.4, "zombie.blow": 0.51,
    "leak.blow": 0.57, "leak.hit": 0.56, "legacy.blow": 0.73, "legacy.hit": 0.51,
    "heisenbug.hit": 0.46, "spam.blow": 0.68, "merge.hit": 0.51, "watchdog.blow": 0.4, "firewall.blow": 0.574, "firewall.hit": 0.651, "list.rest": 0.712, "basket.rest": 0.496, "chain.rest": 0.526,
    "phish.rest": 0.525, "phish.blow": 0.6, "phish.hit": 0.5, "garbage.hit": 0.44, "deadlock.hit": 0.43, "queen.hit": 0.25, "cloud.hit": 0.49, "globe.blow": 0.57, "lights.blow": 0.44, "pager.rest": 0.5, "carriage.hit": 0.535, "race.blow": 0.56, "turnstile.blow": 0.6, "car.blow": 0.48, "consensus.blow": 0.53, "pager.blow": 0.515, "pager.hit": 0.5, "regression.hit": 0.46, "deadline.hit": 0.537, "mock.blow": 0.953,
    "terms.rest": 0.5, "terms.blow": 0.87, "terms.hit": 0.5, "loop.hit": 0.165, "zone.hit": 0.44, "list.blow": 0.723, "list.hit": 0.558, "basket.blow": 0.572, "basket.hit": 0.439, "chain.blow": 0.621, "chain.hit": 0.486}

SUMMER = {"stilts", "boathouse", "galley", "school", "lounge", "patio", "market", "veranda", "lobby", "corridor", "boardroom", "atrium", "control", "deck", "office"}

# The floor under Krampus on his sheets, in their pixels.
KRAMPUS_FLOOR = 1013

# A screen as dark as the board behind it, measured on the picture.
SCREEN = {"asleep.minjun": [0.85, 0.272, 0.105, 0.21]}

def key(p):
    if p.stem.startswith("art-"): return f"relic.{p.stem[4:]}"
    if p.stem.startswith("deer-"): return f"relic.{p.stem[5:]}"
    if p.stem.startswith("dev-"): return f"asleep.{p.stem[4:]}"
    if p.stem.startswith("him-"): return f"santa.{p.stem[4:]}"
    if p.stem == "santa": return "santa.rest"
    # Krampus as he sits in the last fight, by what he has with him.
    m = re.fullmatch(r"(?:krampus-(?=[a-z]+-))?([a-z]+)-([a-z]+)", p.stem)
    return f"{m[1]}.{m[2]}" if m else f"{p.stem}.rest"

def foot(im):
    """Where the stage stands it: the middle of what is painted in the lowest 6 %, as a share of its width (packages/shell/src/stage/drawing.ts)."""
    a = im.getchannel("A").point(lambda v: 255 if v > 16 else 0)
    low = a.crop((0, im.height - max(1, round(im.height * 0.06)), im.width, im.height)); px = low.load()
    xs = [x for x in range(low.width) for y in range(low.height) if px[x, y]]
    return round(sum(xs) / max(1, len(xs)) / im.width, 3)

def edged(im, by=(7, -5)):
    """A hard pale edge on the side of the window: its shape in ice, moved out from behind it."""
    out = Image.new("RGBA", (im.width + abs(by[0]), im.height + abs(by[1])))
    ice = Image.new("RGBA", im.size, ICE + (0,)); ice.putalpha(im.getchannel("A"))
    out.alpha_composite(ice, (by[0], 0)); out.alpha_composite(im, (0, -by[1]))
    return out

def screen(im):
    """Where the screen on a sleeper's desk is, x, y, w, h as shares of the picture: the even dark blue at the right."""
    w, h = im.size; px = im.load()
    at = [(x, y) for y in range(0, h, 2) for x in range(int(w * 0.6), w, 2) if px[x, y][3] > 250 and px[x, y][0] < 24 and 26 < px[x, y][1] < 60 and 60 < px[x, y][2] < 110]
    if len(at) < 200: return None
    # Of two screens side by side the larger: the frames between them break the run of columns.
    cols = sorted({p[0] for p in at}); cuts = [0] + [i for i in range(1, len(cols)) if cols[i] - cols[i - 1] > 6] + [len(cols)]
    at = max(([p for p in at if cols[i] <= p[0] <= cols[j - 1]] for i, j in zip(cuts, cuts[1:])), key=len)
    xs, ys = sorted(p[0] for p in at), sorted(p[1] for p in at); a, b = len(at) // 100, -len(at) // 100
    return [round(v, 3) for v in (xs[a] / w, ys[a] / h, (xs[b] - xs[a]) / w, (ys[b] - ys[a]) / h)]

def small(im):
    """A thing among others, as large as an offer shows it on a sharp screen."""
    im.thumbnail((260, 260), Image.LANCZOS)
    return im

# The outline of his arm and the present on hands-2, in its pixels.
ARM = [(1675, 284), (1657, 305.5), (1643, 325), (1622.5, 355.5), (1606, 379), (1597.5, 390), (1588, 404), (1581, 418), (1569, 433), (1551, 452),
    (1529, 478.5), (1518, 489), (1497, 489), (1481.5, 493.5), (1473, 504.5), (1459.5, 510), (1452.5, 521), (1438.5, 527), (1433, 539),
    (1425.5, 547.5), (1423.5, 561), (1421, 567.5), (1403.5, 571.5), (1387, 580), (1373, 585.5), (1359.5, 589.5), (1353.5, 592.5), (1333, 583.5),
    (1315, 578.5), (1303, 582.5), (1295, 592), (1279, 597.5), (1258.5, 601.5), (1249, 596), (1236.5, 594.5), (1222.5, 599.5), (1217, 612),
    (1196, 620.5), (1157.5, 632.5), (1148, 637), (1144, 645), (1143.5, 737), (1148, 741), (1237, 799), (1243, 799), (1326, 767), (1363, 752.5),
    (1381, 753), (1408, 748.5), (1424, 741.5), (1447, 729), (1467, 704), (1477, 694.5), (1487, 675), (1496, 669), (1507, 671), (1519, 677),
    (1533, 677), (1545, 670), (1559, 663), (1573, 651), (1584, 650), (1592, 639), (1597, 625), (1601, 603), (1600, 589), (1606, 588), (1618, 572),
    (1629, 571), (1662, 543), (1675, 530)]

def dark(im, keep=(0, 0, 0, 0), least=0.15):
    """The same picture with no light in it but in one part, x, y, x, y as shares of it. `least`: how yellow a thing is at the least to be a light."""
    im = im.copy(); px = im.load(); x0, y0, x1, y1 = (round(v * s) for v, s in zip(keep, (im.width, im.height) * 2))
    for y in range(im.height):
        for x in range(im.width):
            if x0 <= x < x1 and y0 <= y < y1: continue
            a = px[x, y]; top = max(a); t = min(1, max(0, ((min(a[0], a[1]) - a[2]) / max(1, top) - least) / 0.3))
            if t > 0: px[x, y] = tuple(round(v * (1 - t) + n * t * top / 255) for v, n in zip(a, (16, 28, 66)))
    return im

def out(im):
    """The red lamp of a mast that has no vote, out: painted dull, it still burned on the page."""
    px = im.load()
    for y in range(im.height // 4):
        for x in range(im.width // 2):
            r, g, b, a = px[x, y]
            if r > 1.6 * max(g, b): px[x, y] = (r // 5 + 12, r // 6 + 14, r // 5 + 20, a)
    return im

def bare_post(im):
    """The post under the stilts without the white hammock rolled round it: he stands before it, and it hung on his back like a thing he wore (a reader, 2026-12-25)."""
    im = im.copy(); k = im.width / 1200
    def lay(src, to):
        x0, y0, x1, y1 = (round(v * k) for v in src); im.paste(im.crop((x0, y0, x1, y1)), (round(to[0] * k), round(to[1] * k)))
    # The rain and the water from beside it, then the post from below.
    for x, w in ((152, 52), (272, 88)):
        lay((482, 206, 482 + w, 326), (x, 206)); lay((482, 292, 482 + w, 326), (x, 326))
    lay((199, 384, 279, 514), (201, 214)); lay((199, 384, 279, 430), (200, 338))
    return im

def upright(im, left=320, more=460):
    """The title's picture for a phone held upright: him and the roof he is on, and the night over him goes on, with stars that hang at its left."""
    sky, (free, low) = (9, 44, 98), (860, 270)
    out = Image.new("RGB", (im.width - left, im.height + more), sky); out.paste(im.crop((left, 0, im.width, im.height)), (0, more))
    px, seen, stars = im.load(), set(), []
    bright = lambda x, y: max(abs(a - b) for a, b in zip(px[x, y], sky)) > 40
    for y in range(low):
        for x in range(free):
            if (x, y) in seen or not bright(x, y): continue
            star, ask = [], [(x, y)]; seen.add((x, y))
            while ask:
                a, b = ask.pop(); star.append((a, b))
                for n in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if n not in seen and 0 <= n[0] < free and 0 <= n[1] < low and bright(*n): seen.add(n); ask.append(n)
            xs, ys = [a for a, _ in star], [b for _, b in star]
            if len(star) > 5 and min(xs) > 0 and max(xs) < free - 1 and min(ys) > 0 and max(ys) < low - 1: stars.append((min(xs) - 2, min(ys) - 2, max(xs) + 3, max(ys) + 3))
    # As thick as they hang there, none on another.
    dice, put = random.Random(12), []
    for _ in range(round(len(stars) * out.width * more / (free * low))):
        box = dice.choice(stars); w, h = box[2] - box[0], box[3] - box[1]
        x, y = next((x, y) for x, y in iter(lambda: (dice.randrange(4, out.width - w - 4), dice.randrange(4, more - h)), None) if all(abs(x - a) > 20 or abs(y - b) > 20 for a, b in put))
        put.append((x, y)); out.paste(im.crop(box), (x, y))
    return out

def main():
    OUT.mkdir(exist_ok=True)
    rows, feet, screens, done = {}, {}, {}, set()
    def made(k, p):
        """What was made of a picture before, if neither it nor this script has changed since."""
        out = OUT / f"{k}.webp"
        if out.exists() and ONLY: again = k in ONLY or k.split(".")[0] in ONLY
        else: again = not out.exists() or out.stat().st_mtime < max(p.stat().st_mtime, Path(__file__).stat().st_mtime)
        if again: return False
        rows[k] = Image.open(out); done.add(k)
        return True
    him = RUN / "cut/him/him.json"
    his = json.loads(him.read_text()) if him.exists() else {}
    for n, at in his.items():
        k, p = key(Path(n)), RUN / f"cut/him/{n}.png"
        feet[k] = round(at["foot"] / at["w"], 3)
        if not made(k, p): im = Image.open(p).convert("RGBA"); rows[k] = im.resize((round(im.width * HIS_SCALE), round(im.height * HIS_SCALE)), Image.LANCZOS)
    fits = {key(Path(n)): at["h"] for f in (RUN / "cut/fit").glob("*.json") for n, at in json.loads(f.read_text()).items()}
    for p in sorted((RUN / "cut").glob("*.png")):
        if p.stem in his: continue
        k = key(p)
        if made(k, p): continue
        im = Image.open(p).convert("RGBA")
        box = im.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
        # All sheets of him are drawn over one another: a pose with nothing on the floor stays as high over it as it was painted.
        im = im.crop((*box[:3], KRAMPUS_FLOOR) if p.stem.startswith("krampus-") else box)
        if k.startswith("asleep."): rows[k] = im.resize((620, round(im.height * 620 / im.width)), Image.LANCZOS); continue
        if k.startswith("relic."): rows[k] = small(im); continue
        s = SCALE * (fits[k] / im.height / FIT if k in fits and k not in MISFIT else SAME.get(k, 1))
        if k.split(".")[0] in EDGED: im = edged(im)
        if k == "consensus.rest": im = out(im)
        rows[k] = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    # The rooms of the village, and those of the suburbs and the city, which took the place of the summer's and the glass office's.
    for p in sorted([*(p for p in (RUN / "rooms").glob("*.webp") if p.stem not in SUMMER), *(RUN / "town/rooms").glob("*.webp")]):
        if not made(f"room.{p.stem}", p): im = Image.open(p).convert("RGB"); rows[f"room.{p.stem}"] = bare_post(im) if p.stem == "stilts" else im
    # Cards: as wide as the largest one shows them, on a sharp screen. Things: cut out already.
    for d, k in (("cards", "card"), ("things", "relic")):
        for p in sorted(f for e in ("png", "webp") for f in (RUN / d).glob(f"*.{e}")):
            n = f"{k}.{p.stem}"
            if n in rows or made(n, p): continue
            im = Image.open(p)
            if k == "card": im = im.convert("RGB"); im.thumbnail((480, 480), Image.LANCZOS); rows[n] = im
            elif im.mode == "RGBA": rows[n] = small(im.crop(im.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()))
    if (RUN / "cut/krampus.png").exists():
        im = Image.open(RUN / "cut/krampus.png").convert("RGBA"); im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox())
        rows["krampus.small"] = im.resize((round(im.width * 460 / im.height), 460), Image.LANCZOS)
    # The four that pull once more, as large as they stand in the stable.
    for p in sorted((RUN / "cut").glob("deer-*.png")):
        if made(f"reindeer.{p.stem[5:]}", p): continue
        im = Image.open(p).convert("RGBA"); im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox())
        im.thumbnail((660, 660), Image.LANCZOS); rows[f"reindeer.{p.stem[5:]}"] = im
    places = {k: RUN / f for k, f in PLACES.items()} | {(f"desk.{p.stem}" if d == "desks" else place(p.stem)): p for d in ("desks", "places", "end") for e in ("png", "webp") for p in sorted((RUN / d).glob(f"*.{e}")) if not p.stem.startswith("rest-")}
    places |= {place(p.stem): p for p in sorted((RUN / "town/him/offices").glob("office-*.webp"))}
    for k, p in places.items():
        if p.exists() and not made(k, p): im = Image.open(p).convert("RGB"); im.thumbnail((1920, 1920), Image.LANCZOS); rows[k] = im
    # Behind the last roof only the windows of who got one are lit, and the page draws them. The end begins with every window still dark: skin, straw and paper stay as they are.
    if "lastroof" in rows and "lastroof" not in done: rows["lastroof"] = dark(rows["lastroof"], (0, 0.63, 1, 1))
    if "won" in rows and "won" not in done: rows["won.dark"] = dark(rows["won"], least=0.45)
    if "cover.phone" not in done and "cover.phone" in rows or not (OUT / "cover.up.webp").exists() or "cover.up" in ONLY:
        rows["cover.up"] = upright(rows.get("cover.phone") or Image.open(OUT / "cover.phone.webp").convert("RGB"))
    # His arm with the present, off the picture of the last desk, so that it can be set down there.
    if "hands.2" in rows and "hands.2" not in done:
        im = rows["hands.2"]; mask = Image.new("L", (im.width * 4, im.height * 4)); ImageDraw.Draw(mask).polygon([(x * 4, y * 4) for x, y in ARM], fill=255)
        rows["hands.held"] = im.convert("RGBA"); rows["hands.held"].putalpha(mask.resize(im.size, Image.LANCZOS))
    for k, im in rows.items():
        if k not in done: im.save(OUT / f"{k}.webp", quality=80 if k in places or k.startswith("card.") else 84, method=6)
    # A picture whose source is not in this checkout keeps the line it has: where he stands was measured on the source.
    old = {m[1]: m[0] for m in re.finditer(r'^  "([^"]+)": .*$', (OUT.parent / "painted.ts").read_text(), re.M)} if (OUT.parent / "painted.ts").exists() else {}
    kept = {f.stem: old[f.stem] for f in OUT.glob("*.webp") if f.stem not in rows and f.stem in old}
    for f in OUT.glob("*.webp"):
        if f.stem not in rows: rows[f.stem] = Image.open(f)
    for k, im in rows.items():
        if k.startswith("asleep."): screens[k] = SCREEN.get(k) or screen(im.convert("RGBA"))
    lines = [kept.get(k) or f'  "{k}": {{ url: new URL("./painted/{k}.webp", import.meta.url).href, w: {im.width}, h: {im.height}{f", foot: {feet.get(k) or STANDS.get(k) or STANDS.get(k.split(".")[0]) or foot(im)}" if im.mode == "RGBA" and not k.startswith("relic.") else ""}{f", screen: {screens[k]}" if screens.get(k) else ""} }},' for k, im in sorted(rows.items())]
    (OUT.parent / "painted.ts").write_text("// Written by yard/games/santa/art/pictures.py: every painted picture, a figure by who and in which pose, a place by its name; its size, and where a figure's feet are, as a share of its width.\n\nexport type Picture = { readonly url: string; readonly w: number; readonly h: number; readonly foot?: number; /** Where the screen on a sleeper's desk is, x, y, w, h, as shares of its width and height. */ readonly screen?: readonly [number, number, number, number] };\n\nexport const PICTURES: Readonly<Record<string, Picture>> = {\n" + "\n".join(lines) + "\n};\n/** A picture's address by its name; null for one not painted yet, whose page draws in ink.tsx. */\nexport const painted = (name: string): string | null => PICTURES[name]?.url ?? null;\n")
    print(len(rows), "pictures,", sum(f.stat().st_size for f in OUT.glob("*.webp")) // 1024, "KB")

main()
