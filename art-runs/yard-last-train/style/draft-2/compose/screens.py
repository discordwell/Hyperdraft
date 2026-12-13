"""This draft's composed screens: a fight in each act's place, the run between fights on the Devil's chart, and the
home in the cab, each at the size grid's largest and smallest sizes (2560 x 1440 and 1024 x 768).

  python3 screens.py     writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name> and screens.json

Every picture is one of ../final (finals.py): the paintings, and the places drawn in code (grounds.py). The furniture
is frame.py's, the chart chart.py's.

How a fight stands its figures (story 13, "Where foes stand"):
- The train runs side-on along the rail, heading right, from the caboose at the left to the engine, its cars in the
  order they fire (the engine first). Each car is the card installed in it, so an installed card is seen as its car
  (LN222); a free carriage is a bare flatcar. Its place in the order is a small number under its wheels.
- Daisy is in the cab: her picture is set behind the engine, clipped to the cab's open window, so her head and neck
  show through it.
- Foes stand ahead and alongside on the right, on the same ground, at about one and a half times the train's scale.
- The player's plate is under the engine, each foe's under its feet; intents over the foes' heads, a symbol and a
  number. The hand, Energy, End turn and the piles are under all of them.

The mask beside a screen holds each figure's alpha (the train whole, each foe), white on black. The turn's furniture is
a stand-in for the mechanic (T3) and the client (T7): the hand, the costs, the numbers.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import frame as F  # noqa: E402
import grounds  # noqa: E402
import chart  # noqa: E402

FINAL = HERE.parent / "final"
OUT = HERE.parent / "screens"
SIZES = [(2560, 1440), (1024, 768)]  # the size grid's largest and smallest (SIZE_GRID, yard/harness/targets.ts)
MANIFEST = json.loads((FINAL / "manifest.json").read_text())

# The engine's open cab window, where Daisy shows, as finals.py found it (the largest hole in the engine's rear half).
CAB_WINDOW = MANIFEST["figures"].get("char.engine.idle", {}).get("window")
# Where she stands, under the window: her feet this far below its sill, in window heights (judged by eye).
# Daisy's height in the cab, in engine heights: big enough that her head fills the window.
CAB_UNITS = {"char.player.idle": 0.70, "char.player.attack": 0.70, "char.player.hit": 0.70}
_pics = {}


def pic(name):
    if name not in _pics:
        f = FINAL / f"{name}.png"
        if not f.exists():
            raise SystemExit(f"no final named {name}: run finals.py")
        _pics[name] = Image.open(f).convert("RGBA")
    return _pics[name]


def fig(name):
    return MANIFEST["figures"][name]


class Screen:
    def __init__(self, W, H, place=None, rail=0.70, **kw):
        self.SS = 2 if W < 2000 else 1
        self.W, self.H = W * self.SS, H * self.SS
        self.wide = W / H > 1.5
        self.u = (self.W / 2560) if self.wide else (self.H / 1440) * 0.94
        self.rail = self.H * rail
        if place is not None:
            self.im = grounds.draw(place, self.W, self.H, rail=rail, **kw).convert("RGB")
        else:
            self.im = Image.new("RGB", (self.W, self.H), F.BOTTLE)
        self.mask = Image.new("L", (self.W, self.H), 0)
        # the engine's height in screen pixels, what one train unit is (set by train() to fit the train), and the
        # foes' unit: a foe's `units` are of this, so the people keep their size whatever the train's length
        self.E = self.H * (0.205 if self.wide else 0.15)
        self.F = self.H * (0.20 if self.wide else 0.17)

    @property
    def d(self):
        return ImageDraw.Draw(self.im)

    def place(self, im, x, y, mask=True, clip=None):
        """Paste an RGBA picture with its top-left at (x, y); its alpha joins the figure mask."""
        x, y = round(x), round(y)
        if clip is not None:
            cx0, cy0, cx1, cy1 = [round(v) for v in clip]
            im = im.crop((cx0 - x, cy0 - y, cx1 - x, cy1 - y))
            x, y = cx0, cy0
        self.im.paste(im, (x, y), im)
        if mask:
            self.mask.paste(255, (x, y), im.getchannel("A").point(lambda v: 255 if v > 127 else 0))

    def stand(self, name, x, units=None, feet=None, shadow=True, unit=None):
        """Stand a figure with the middle of what it stands on at x (a share of the width), its feet on the rail (or
        `feet`), at its manifest height in engine units."""
        m = fig(name)
        sp = pic(name)
        units = m.get("units") if units is None else units
        ah = sp.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
        k = units * (self.F if unit is None else unit) / (ah[3] - ah[1])
        sp = sp.resize((max(1, round(sp.width * k)), max(1, round(sp.height * k))), Image.LANCZOS)
        fy = self.rail if feet is None else feet
        px = self.W * x - m["anchor"] * k
        py = fy - m["baseline"] * k
        if shadow:
            sh = Image.new("L", (self.W, self.H), 0)
            bw = sp.width * 0.4
            cx = px + sp.width / 2
            ImageDraw.Draw(sh).ellipse((cx - bw, fy - 8 * self.u, cx + bw, fy + 10 * self.u), fill=255)
            F.glow(self.im, sh, F.mix(F.BOTTLE, (0, 0, 0), .2), .45, 4 * self.u)
        self.place(sp, px, py)
        return (px, py, px + sp.width, py + sp.height)

    def save(self, name, W, H, record):
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / "masks").mkdir(exist_ok=True)
        f = f"{name}.{W}x{H}.png"
        self.im.resize((W, H), Image.LANCZOS).save(OUT / f)
        self.mask.resize((W, H), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0).save(OUT / "masks" / f)
        record.append(f)
        print("wrote", f"screens/{f}")


# ---- the train ------------------------------------------------------------------------------------------------------

def car_scaled(s, name):
    m = fig(name)
    sp = pic(name)
    k = MANIFEST["sheets"][m["sheet"]] / m["trim_scale"] * s.E
    return sp.resize((max(1, round(sp.width * k)), max(1, round(sp.height * k))), Image.LANCZOS), k


def exhaust(s, e, ex, ey, seed=5):
    """The stack's smoke trailing back over the train, lit lime from below, and a few lime-white sparks over the stack
    (LN221: "sparks flying"). Drawn in code, above the roofline, so no car is hidden."""
    import random
    a = e.getchannel("A")
    w = e.width
    right = a.crop((int(w * 0.7), 0, w, e.height)).getbbox()  # the stack: the highest part of the engine's front third
    col = [x for x in range(int(w * 0.7), w) if a.getpixel((x, right[1] + 2)) > 127]
    sx = ex + (sum(col) / len(col) if col else w * 0.85)
    sy = ey + right[1]
    rnd = random.Random(seed)
    u = s.u
    for i in range(9):  # the plume: soft puffs, rising a little and drifting back
        t = i / 8
        px = sx - t * w * 1.3 - rnd.uniform(0, 30) * u
        py = sy - 40 * u - t * 70 * u - rnd.uniform(0, 20) * u
        r = (30 + t * 70) * u
        grounds.blob(s.im, (px - r * 1.5, py - r, px + r * 1.5, py + r), F.mix((150, 160, 170), F.LIME_W, 0.25), 0.5 - 0.3 * t, r * 0.45)
    d = s.d
    for _ in range(9):
        px, py = sx + rnd.uniform(-60, 20) * u, sy - rnd.uniform(20, 150) * u
        r = rnd.uniform(2.5, 5) * u
        d.ellipse((px - r, py - r, px + r, py + r), fill=F.LIME_W)


ENGINE_LENGTH = None  # the engine and tender's length in engine heights, read from its final


def train(s, x0, cars, daisy="char.player.idle", order=True, free=(), x1=0.70):
    """The train from the caboose at x0 to x1 (shares of the width), heading right: the engine's height is set so the
    whole train fits, and is never larger than the place's own. `cars` run from the back (the caboose) to the front;
    the order chips number the cars from the engine back, the order they fire in."""
    eng = pic("char.engine.idle")
    eah = eng.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
    length = (eah[2] - eah[0]) / (eah[3] - eah[1]) + sum(0.85 * 0.965 for _ in cars)
    s.E = min(s.E, s.W * (x1 - x0) / length)
    x = s.W * x0
    boxes = []
    overlap = 0.035  # the couplings meet
    for name in cars:
        sp, k = car_scaled(s, name)
        base = fig(name)["baseline"] * k
        y = s.rail - base
        s.place(sp, x, y)
        boxes.append((x, y, x + sp.width, y + sp.height, name))
        x += sp.width * (1 - overlap)
    # the engine and its tender
    m = fig("char.engine.idle")
    ah = eng.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
    k = s.E / (ah[3] - ah[1])
    e = eng.resize((round(eng.width * k), round(eng.height * k)), Image.LANCZOS)
    ex, ey = x - 6 * s.u, s.rail - m["baseline"] * k
    # Daisy first, behind the engine, clipped to the cab window: her head and neck show through it
    if daisy is not None and CAB_WINDOW is not None:
        dm = fig(daisy)
        dp = pic(daisy)
        dah = dp.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
        dk = CAB_UNITS[daisy] * s.E / (dah[3] - dah[1])
        dp = dp.resize((max(1, round(dp.width * dk)), max(1, round(dp.height * dk))), Image.LANCZOS)
        wx0, wy0, wx1, wy1 = [ex + v * k if i % 2 == 0 else ey + v * k for i, v in enumerate(CAB_WINDOW)]
        # her head in the window: the front of her (her head, at the right of each picture) just inside its right
        # edge, the top of her head at its top; the rest of her is behind the cab's side
        dx = wx1 - dah[2] * dk + (wx1 - wx0) * 0.04
        dy = wy0 - dah[1] * dk - (wy1 - wy0) * 0.02
        s.place(dp, dx, dy, clip=(wx0, wy0, wx1, wy1))
    s.place(e, ex, ey)
    eng_box = (ex, ey, ex + e.width, ey + e.height)
    exhaust(s, e, ex, ey)
    if order:
        n = len(cars)  # the car next to the tender fires first; the caboose is not a carriage a card goes in
        for i, (bx0, by0, bx1, by1, name) in enumerate(boxes):
            if name == "char.car_caboose.idle":
                continue
            slot = n - i
            F.order_chip(s.d, (bx0 + bx1) / 2, s.rail + 40 * s.u, s.u, slot, free=name in free)
    return eng_box, boxes


def furniture(s, act, place, hp, mx, hand, energy=(3, 3), herd=4, scrip=37, fittings=("relic.headlamp",)):
    """The run bar, the hand, Energy, End turn and the piles: the same on every fight."""
    u, W, H = s.u, s.W, s.H
    F.run_bar(s.im, W, u, act, place, hp, mx, scrip, herd, [pic(f) for f in fittings])
    cw, gap = 200 * u, 16 * u
    total = len(hand) * cw + (len(hand) - 1) * gap
    x0 = W / 2 - total / 2
    y = H - 286 * u - 18 * u
    for i, (name, art, cost, rarity, line) in enumerate(hand):
        F.card(s.im, x0 + i * (cw + gap), y, u, name, pic(art) if art and (FINAL / f"{art}.png").exists() else None, cost, rarity, line)
    F.gauge(s.im, x0 - 130 * u, y + 120 * u, 78 * u, u, *energy)
    bx = x0 + total + 40 * u
    F.end_turn(s.im, (bx, y + 120 * u, bx + 250 * u, y + 200 * u), u)
    F.pile(s.d, 30 * u, H - 150 * u, u, 9, "Draw")
    F.pile(s.d, W - 100 * u, H - 150 * u, u, 2, "Spent")


def foe(s, name, x, hp, mx, intent=None, chips=(), block=None, units=None, unit=None):
    box = s.stand(name, x, units=units, unit=unit)
    cx = (box[0] + box[2]) / 2
    F.plate(s.d, s.W * x, s.rail + 30 * s.u, s.u, hp, mx, F.ROSE, chips, block)
    if intent is not None:
        top = s.mask.crop([round(v) for v in box]).getbbox()
        ty = box[1] + (top[1] if top else 0) - 46 * s.u
        F.intent(s.d, cx, ty, s.u, *intent)
    return box


def say(s, who, line):
    F.caption(s.im, s.W / 2, 96 * s.u, s.u, who, line, s.W * 0.86)


HAND = (
    ("Coal Shovel", "card.coal_shovel", 1, "common", "Make 2 Heat."),
    ("Full Steam", "card.full_steam", 1, "common", "Hit for 6."),
    ("Dining Car", "card.dining_car", 2, "uncommon", "On your third draw, gain 1 Energy."),
    ("Steam Hammer", "card.steam_hammer", 2, "rare", "Spend 2 Heat: hit for 12."),
    ("Coupling Rod", "card.coupling_rod", 1, "uncommon", "Swap two cars. Fire both."),
)


def fight_low(W, H):
    """Act 1, the Low Country: the brand crew comes for the cars (a1-first-irons)."""
    s = Screen(W, H, "bg.low.range", rail=0.70)
    eng, cars = train(s, 0.015, ["char.car_caboose.idle", "char.car_flat.idle", "char.car_dining.idle", "char.car_coal.idle"], free=("char.car_flat.idle",))
    F.plate(s.d, (eng[0] + eng[2]) / 2, s.rail + 30 * s.u, s.u, 62, 80, F.LIME, (("heat", 2, True),), block=5)
    foe(s, "char.hand.attack", 0.80, 24, 30, intent=("mark", 1), chips=(("hit", 2, False),))
    foe(s, "char.hand.idle", 0.925, 30, 30, intent=("hit", 7))
    furniture(s, "Act 1", "The Low Country", 62, 80, HAND)
    say(s, "Clinker", "Brand crew! They'll put the Boss's iron on every car we've got.")
    return s


def fight_works(W, H):
    """Act 2, the Steerworks: the Company Town's models, each worse than the last."""
    s = Screen(W, H, "bg.works.slag", rail=0.70)
    eng, cars = train(s, 0.015, ["char.car_caboose.idle", "char.car_boiler.idle", "char.car_hammer.idle", "char.car_coal.idle"], daisy="char.player.attack")
    F.plate(s.d, (eng[0] + eng[2]) / 2, s.rail + 30 * s.u, s.u, 51, 80, F.LIME, (("heat", 5, True),))
    foe(s, "char.machine.attack", 0.80, 38, 46, intent=("hit", 11))
    foe(s, "char.machine.idle", 0.93, 46, 46, intent=("track", 1), block=8)
    furniture(s, "Act 2", "The Steerworks", 51, 80, HAND, energy=(2, 3), herd=9, scrip=82, fittings=("relic.headlamp", "relic.bell"))
    say(s, "The Company Town", "Every model is an improvement on the last.")
    return s


def fight_moon(W, H):
    """Act 3, over the moon: the Devil rides beside the train, as tall as the engine, with his hounds."""
    s = Screen(W, H, "bg.high.trestle", rail=0.68, ridge_from=0.63)
    eng, cars = train(s, 0.01, ["char.car_caboose.idle", "char.car_dining.idle", "char.car_boiler.idle", "char.car_hammer.idle", "char.car_coal.idle"], daisy="char.player.hit", x1=0.665)
    F.plate(s.d, (eng[0] + eng[2]) / 2, s.rail + 30 * s.u, s.u, 38, 80, F.LIME, (("heat", 9, True), ("slow", 1, False)))
    foe(s, "char.hound.attack", 0.795, 18, 22, intent=("board", 4), units=0.40)
    foe(s, "char.villain.idle", 0.93, 240, 300, intent=("hook", 1), chips=(("mark", 3, False),), unit=s.E * 1.05)
    furniture(s, "Act 3", "Over the Moon", 38, 80, HAND, energy=(3, 4), herd=16, scrip=140, fittings=("relic.headlamp", "relic.bell", "relic.whistle"))
    say(s, "Buck", "He bought every one of us. Don't let him have us back.")
    return s


def run(W, H):
    """The run between fights: the Devil's chart pinned in the cab beside the firebox door (story 6.1)."""
    s = Screen(W, H, "bg.cab.home", rail=0.78)
    u = s.u
    F.panel(s.im, (0, 0, s.W, s.H), 0, fill=(14, 30, 22, 110))
    top = 70 * u
    sheet = (s.W * 0.025, top + 30 * u, s.W * 0.975, s.H - 30 * u)
    kw, kh = 300 * u, 640 * u
    key = (sheet[0] + 40 * u, sheet[3] - kh - 40 * u, sheet[0] + 40 * u + kw, sheet[3] - 40 * u)  # the key in the chart's corner
    chart.draw_chart(s.im, sheet, u, band=(sheet[1] + 130 * u, key[1] - 60 * u))
    chart.key_card(s.im, key, u)
    F.run_bar(s.im, s.W, u, "Act 1", "The Low Country", 62, 80, 37, 4, [pic("relic.headlamp")])
    return s


def home(W, H):
    """Home, the cab, as an act opens: Clinker gives the new driver the rules of the road (a1-call, LN213)."""
    s = Screen(W, H, "bg.cab.home", rail=0.80)
    u = s.u
    s.F = s.H * (0.95 if s.wide else 0.8)  # the cab is close: Daisy fills it
    s.rail = s.H * 0.86
    s.stand("char.player.idle", 0.47 if s.wide else 0.49, units=0.44 if s.wide else 0.40)  # before the iron wall, not the window
    s.stand("char.stoker.idle", 0.25 if s.wide else 0.15, units=0.24)  # before the open firebox, dark on its fire
    F.run_bar(s.im, s.W, u, "Act 1", "The cab", 80, 80, 0, 1, [])
    say(s, "Clinker", "Keep the boiler hot, pick up damned souls, and don't stop for anything.")
    d = s.d
    bw, bh = 330 * u, 84 * u
    bx, by = s.W - bw - 60 * u, s.H - bh - 50 * u
    F.rr(d, (bx, by, bx + bw, by + bh), 10 * u, fill=F.BOTTLE, outline=F.STEEL, width=max(1, int(3 * u)))
    F.text(d, (bx + bw / 2, by + bh / 2 + 2 * u), "To the chart", 32 * u, F.BONE, anchor="mm")
    return s


SCREENS = (
    ("1-the-Low-Country-fight", fight_low),
    ("2-the-Steerworks-fight", fight_works),
    ("3-Over-the-Moon-fight", fight_moon),
    ("4-the-run", run),
    ("5-the-home", home),
)


def main():
    only = sys.argv[1:]
    record = []
    for name, make in SCREENS:
        if only and not any(o in name for o in only):
            continue
        for W, H in SIZES:
            make(W, H).save(name, W, H, record)
    if not only:
        (OUT / "screens.json").write_text(json.dumps({"by": "art-runs/yard-last-train/style/draft-2/compose/screens.py", "screens": record}, indent=1) + "\n")


if __name__ == "__main__":
    main()
