# The reviewer's strips (notes/motion-design.md 5): for each move, eight frames side by side from capture.ts's records,
# one row a build: the starting commit's, then light, then lively. Each row finds the move's moment in its own record
# (a blow's first frame, a figure's first step), so the rows line up on the event though a build times it differently;
# every tile is labelled with its ms from that moment. One crop for all three rows: every fighter the frames show.
# Usage, from yard/: python3 notes/motion-tools/strips.py <capture root with start/ light/ lively/> <out dir>
import json, os, sys
from PIL import Image, ImageDraw

BOSSES = {"ragman", "dunne", "hale", "hales_shadow"}
RAISES = {"yard_bull", "flatfoot"}
ROWS = [("start", "the starting commit"), ("light", "light (default)"), ("lively", "lively")]
# YARD_STRIP_ROWS="before:the look's build,light:light,lively:lively" picks other rows (folder:title pairs).
if os.environ.get("YARD_STRIP_ROWS"):
    ROWS = [tuple(p.split(":", 1)) for p in os.environ["YARD_STRIP_ROWS"].split(",")]


def load(root, row, scene):
    path = f"{root}/{row}/{scene}.jsonl"
    return [json.loads(l) for l in open(path) if l.strip()] if os.path.exists(path) else None


def fig(r, pred):
    return next((f for f in r["figures"] if pred(f)), None)


def hurt(r):
    """Augie in his hurt painting: a blow on him has landed."""
    return fig(r, lambda f: f["who"] == "augie" and f["pose"] == "hurt") is not None


def first(rows, pred, after=0):
    for i, r in enumerate(rows):
        if i >= after and pred(r):
            return i
    return None


STRIKES = {"attack", "attack1", "attack2", "contact"}


def blow_on_augie(r):
    """A blow on Augie has landed: he shows a hit (his hurt, his stagger) or his guard, with a number on the page."""
    return len(r["pops"]) > 0 and fig(r, lambda f: f["who"] == "augie" and f["pose"] in ("hurt", "stagger", "guard")) is not None


def second_blow(rows, who):
    """The first frame of a figure's second blow on Augie in a record."""
    n, was = 0, False
    for i, r in enumerate(rows):
        now = blow_on_augie(r) and fig(r, lambda f: f["id"] == who and f["pose"] in STRIKES) is not None
        if now and not was:
            n += 1
            if n == 2:
                return i
        was = now
    return None


def pressed(rows, label):
    return first(rows, lambda r: r["label"].startswith(label)) or 0


# Each move: its scene, how to find its moment in a record, and the frames around it (at 30 a second: 33 ms each).
MOVES = [
    ("idle", "rest-crowd5", lambda rows: 6, [0, 15, 30, 45, 60, 75, 90, 105]),
    ("enemy-punch", "sal-hit", lambda rows: first(rows, lambda r: len(r["pops"]) > 0), [-3, -2, -1, 0, 1, 3, 6, 10]),
    ("arrival", "sal-hit", lambda rows: first(rows, lambda r: fig(r, lambda f: f["id"] == "big_sal" and f["kind"] == "fighter") is not None), [0, 2, 4, 6, 8, 10, 13, 17]),
    ("blocked", "sal-blocked", lambda rows: first(rows, lambda r: fig(r, lambda f: f["id"] == "goon" and f["pose"] == "attack") is not None, pressed(rows, "end turn")), [-3, -2, -1, 0, 1, 3, 6, 10]),
    ("augie-jab", "sal-jab", lambda rows: first(rows, lambda r: len(r["pops"]) > 0), [-9, -7, -5, -3, 0, 2, 6, 10]),
    ("kill", "aim-kill", lambda rows: first(rows, lambda r: len(r["pops"]) > 0), [-1, 0, 1, 4, 10, 14, 18, 24]),
    ("multi-hit", "elite-turn", lambda rows: first(rows, lambda r: fig(r, lambda f: f["id"] == "peacoat" and f["pose"].startswith("attack")) is not None), [-3, 0, 2, 4, 7, 9, 11, 15]),
    ("bleed-tick", "marked", lambda rows: first(rows, lambda r: "drip" in r["fx"], pressed(rows, "end turn")), [-1, 0, 1, 2, 3, 5, 7, 9]),
    ("debuffs", "marked", lambda rows: first(rows, lambda r: "stamp" in r["fx"]), [0, 2, 4, 5, 6, 8, 10, 13]),
    ("buff", "boss", lambda rows: first(rows, lambda r: "stamp" in r["fx"]), [0, 3, 4, 5, 6, 8, 11, 14]),
    ("boss-blow", "boss-blow", lambda rows: first(rows, lambda r: hurt(r) and fig(r, lambda f: f["id"] in BOSSES and f["pose"].startswith("attack")) is not None), [-8, -6, -4, -2, -1, 0, 2, 6]),
    ("raise-chop", "raise", lambda rows: first(rows, lambda r: hurt(r) and fig(r, lambda f: f["id"] in RAISES and f["pose"] in ("attack", "contact")) is not None), [-5, -4, -3, -2, -1, 0, 2, 6]),
    ("rat-killed", "cellar", lambda rows: first(rows, lambda r: len(r["pops"]) > 0), [-1, 0, 1, 2, 4, 6, 9, 12]),
    ("rat-bite", "cellar", lambda rows: first(rows, lambda r: fig(r, lambda f: f["id"] == "sewer_rat" and f["pose"] == "attack") is not None, pressed(rows, "end turn")), [-3, -2, -1, 0, 1, 3, 6, 10]),
    ("gun-burst", "gun", lambda rows: first(rows, lambda r: fig(r, lambda f: f["id"] == "torpedo" and f["pose"] == "attack") is not None), [-3, -1, 0, 1, 4, 8, 11, 15]),
    ("wave-in", "wave", lambda rows: first(rows, lambda r: sum(1 for f in r["figures"] if f["kind"] == "fighter" and f["who"] != "augie") > 3), [-1, 0, 3, 6, 9, 12, 18, 27]),
    ("hale-tick", "hale", lambda rows: first(rows, lambda r: "drip" in r["fx"], pressed(rows, "end turn")), [-1, 0, 2, 4, 8, 12, 15, 17]),
    ("bottle", "bottle", lambda rows: first(rows, lambda r: fig(r, lambda f: f["id"] == "jungle_buzzard" and f["pose"] == "attack") is not None), [-4, -3, -2, -1, 0, 1, 4, 8]),
] + [
    # The paintings stage (art top-up 4; notes/motion-tools/anim/scenes.json): each raise painter's blow from its raise to
    # its recovery, the moment the first frame its number shows on Augie.
    (f"contact-{who}", f"contact-{who}", (lambda who: lambda rows: first(rows, lambda r: blow_on_augie(r) and fig(r, lambda f: f["id"] == who and f["pose"] in STRIKES) is not None, pressed(rows, "end turn")))(who), [-4, -3, -2, -1, 0, 2, 5, 8])
    for who in ["yard_bull", "flatfoot", "benny_lusk", "picket_captain", "sandhog", "bootlegger", "hale"]
] + [
    ("guard-card", "sal-blocked", lambda rows: pressed(rows, "play duck"), [0, 1, 2, 3, 5, 8, 11, 15]),
    ("stagger", "stagger", lambda rows: first(rows, lambda r: fig(r, lambda f: f["who"] == "augie" and f["pose"] in ("hurt", "stagger")) is not None and len(r["pops"]) > 0, pressed(rows, "end turn")), [-1, 0, 2, 4, 7, 10, 12, 15]),
    ("loss", "loss", lambda rows: first(rows, lambda r: "iris" in r["fx"]), [-12, -9, -6, -3, 0, 3, 6, 12]),
    ("ashworth-blows", "ashworth", lambda rows: second_blow(rows, "ashworth"), [-2, -1, 0, 2, 4, 6, 8, 10]),
] + [
    (f"kill-{who}", f"kill-{who}", (lambda who: lambda rows: first(rows, lambda r: fig(r, lambda f: f["id"] == who and f["leaving"]) is not None))(who), [-2, 0, 1, 2, 3, 4, 6, 9])
    for who in ["big_sal", "peacoat", "ashworth", "ragman", "goon"]
]


def main():
    root, out = sys.argv[1], sys.argv[2]
    only = sys.argv[3:]
    os.makedirs(out, exist_ok=True)
    for name, scene, find, offsets in MOVES:
        if only and name not in only:
            continue
        picks = []
        for row, title in ROWS:
            rows = load(root, row, scene)
            if rows is None:
                continue
            at = find(rows)
            if at is None:
                print(f"{name}: no moment in {row}")
                continue
            idx = [min(len(rows) - 1, max(0, at + o)) for o in offsets]
            picks.append((row, title, rows, at, idx))
        if not picks:
            continue
        boxes = [f["box"] for _, _, rows, _, idx in picks for i in idx for f in rows[i]["figures"] if f["box"] is not None and f["kind"] == "fighter" and f["alpha"] > 0.2]
        x0 = max(0, min(b["x"] for b in boxes) - 50)
        y0 = max(0, min(b["y"] for b in boxes) - 50)
        x1 = min(1440, max(b["x"] + b["w"] for b in boxes) + 50)
        y1 = min(900, max(b["y"] + b["h"] for b in boxes) + 30)
        scale = min(0.6, 380 / (x1 - x0))
        w, h = int((x1 - x0) * scale), int((y1 - y0) * scale)
        head = 22
        sheet = Image.new("RGB", (w * 8, (h + head) * len(picks)), "black")
        d = ImageDraw.Draw(sheet)
        for ri, (row, title, rows, at, idx) in enumerate(picks):
            top = ri * (h + head)
            d.text((6, top + 4), f"{title}: {name}, {scene}, frames {idx[0]}-{idx[-1]} (30 a second; ms from the moment)", fill="white")
            for ci, i in enumerate(idx):
                r = rows[i]
                im = Image.open(f"{root}/{row}/{scene}/{r['file']}").crop((int(x0), int(y0), int(x1), int(y1))).resize((w, h))
                sheet.paste(im, (ci * w, top + head))
                label = f"{r['t'] - rows[at]['t']:+.0f} ms"
                d.rectangle((ci * w, top + head, ci * w + 7 * len(label) + 6, top + head + 14), fill="black")
                d.text((ci * w + 3, top + head + 1), label, fill="white")
        dest = f"{out}/{name}.jpg"
        sheet.save(dest, quality=84)
        print(f"{dest}: {len(picks)} rows, crop {int(x0)},{int(y0)} {int(x1 - x0)}x{int(y1 - y0)}")


main()
