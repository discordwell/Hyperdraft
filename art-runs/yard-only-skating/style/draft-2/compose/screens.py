"""This draft's composed screens: a fight in each act's place, the run between fights on the zine's page, and the
home at the stash, each at the size grid's largest and smallest sizes (2560 x 1440 and 1024 x 768).

  python3 screens.py [name ...]     writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name> and
                                    ../screens/screens.json

Every picture is one of ../final (finals.py): the paintings, and the places drawn in code (grounds.py). The furniture
is frame.py's, the zine's page zine.py's.

How a fight stands its figures (story 12, "The built things of a fight"): Scuff on her board at the left, facing
right; the party at the spot ahead of her on the right, facing left, on the same ground. The shell's plate (health
as numbers and a bar, Block, statuses; no name) is under each figure's feet, each intent over a foe's head as a
symbol and a number, and the hand, Energy, End turn and the piles under all of them. In Act 1 a rank of the Unbending
stands on the city wall in the haze: a part of the place every Act 1 fight is drawn on, so every run sees them
(LN281), and no plate, because they are not in this fight.

The mask beside a screen holds each fighting figure's alpha, white on black. The furniture is a stand-in for the
mechanic (T3) and the client (T7): the cards' words, the costs and every number are invented.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import frame as F  # noqa: E402
import grounds  # noqa: E402
import zine  # noqa: E402

FINAL = HERE.parent / "final"
OUT = HERE.parent / "screens"
SIZES = [(2560, 1440), (1024, 768)]  # the size grid's largest and smallest (SIZE_GRID, yard/harness/targets.ts)
MANIFEST = json.loads((FINAL / "manifest.json").read_text())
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


def silhouette(sp, w):
    """A figure with its outer line laid under it in the key ink, w px wide: the alpha grown by w and filled with ink."""
    a = sp.getchannel("A").point(lambda v: 255 if v > 127 else 0)
    grown = a.filter(ImageFilter.MaxFilter(2 * w + 1))
    pad = Image.new("RGBA", sp.size, F.INK + (0,))
    pad.putalpha(grown)
    return Image.alpha_composite(pad, sp)


class Screen:
    def __init__(self, W, H, place=None, rail=0.70, **kw):
        self.SS = 2 if W < 2000 else 1
        self.W, self.H = W * self.SS, H * self.SS
        self.wide = W / H > 1.5
        self.u = (self.W / 2560) if self.wide else (self.H / 1440) * 0.94
        self.rail = self.H * rail
        self.im = grounds.draw(place, self.W, self.H, rail=rail, **kw).convert("RGB") if place else Image.new("RGB", (self.W, self.H), F.PAPER)
        self.mask = Image.new("L", (self.W, self.H), 0)
        self.F = self.H * (0.24 if self.wide else 0.23)  # Scuff's height on her board, in screen pixels

    @property
    def d(self):
        return ImageDraw.Draw(self.im)

    def place(self, im, x, y, mask=True):
        x, y = round(x), round(y)
        self.im.paste(im, (x, y), im)
        if mask:
            self.mask.paste(255, (x, y), im.getchannel("A").point(lambda v: 255 if v > 127 else 0))

    def stand(self, name, x, units=None, feet=None, lift=0.0, shadow=True, mask=True, tint=None, contour=True):
        """Stand a figure with the middle of what it stands on at x (a share of the width), its feet on the ground line
        (or `feet`, or `lift` Scuff-heights above it), at its manifest height."""
        m = fig(name)
        sp = pic(name)
        units = m["units"] if units is None else units
        ah = sp.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
        k = units * self.F / (ah[3] - ah[1])
        sp = sp.resize((max(1, round(sp.width * k)), max(1, round(sp.height * k))), Image.LANCZOS)
        if tint is not None:
            col, t = tint
            flat = Image.new("RGBA", sp.size, col + (255,))
            sp = Image.composite(Image.blend(sp, flat, t), sp, sp.getchannel("A").point(lambda v: 255 if v > 127 else 0))
            sp.putalpha(pic(name).getchannel("A").resize(sp.size, Image.LANCZOS))
        if contour:  # the silhouette's line, the heaviest line of the drawing, as an inker draws it (section 6)
            sp = silhouette(sp, max(2, round(3.2 * self.u * self.SS)))
        fy = (self.rail if feet is None else feet) - lift * self.F
        px = self.W * x - m["anchor"] * k
        py = fy - m["baseline"] * k
        if shadow:  # a flat ink shadow under the feet, a printed second tone
            cx = px + m["anchor"] * k
            bw = min(sp.width * 0.42, 150 * self.u * units)
            gy = self.rail if feet is None else feet
            self.d.ellipse((cx - bw, gy - 9 * self.u, cx + bw, gy + 11 * self.u), fill=F.mix(F.PAPER_3, F.INK_2, 0.25))
        self.place(sp, px, py, mask=mask)
        return (px, py, px + sp.width, py + sp.height)

    def save(self, name, W, H, record):
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / "masks").mkdir(exist_ok=True)
        f = f"{name}.{W}x{H}.png"
        self.im.resize((W, H), Image.LANCZOS).save(OUT / f)
        self.mask.resize((W, H), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0).save(OUT / "masks" / f)
        record.append(f)
        print("wrote", f"screens/{f}")


HAND = (
    ("Ollie", "card.ollie", 1, "common", "Hit for 6."),
    ("Grind", "card.grind", 1, "common", "Block 7. Keep your line."),
    ("Kickflip", "card.kickflip", 1, "uncommon", "Spin 180. Hit for 4."),
    ("Carve", "card.carve", 2, "uncommon", "Spin 180. Block 9."),
    ("Seven-Twenty", "card.seven_twenty", 3, "rare", "Spin 720. Let off a debt."),
)


def furniture(s, act, place, hp, mx, coin_n=4, cans=1, parts=("relic.marble_wheels",), debts=0, energy=(3, 3), hand=HAND):
    """The run bar, the hand, Energy, End turn and the piles: the same on every fight."""
    u, W, H = s.u, s.W, s.H
    F.run_bar(s.im, W, u, act, place, hp, mx, coin_n, cans, [pic(p) for p in parts], debts=debts)
    cw, gap = 200 * u, 18 * u
    total = len(hand) * cw + (len(hand) - 1) * gap
    x0 = W / 2 - total / 2
    y = H - 286 * u - 22 * u
    for i, (name, art, cost, rarity, line) in enumerate(hand):
        F.card(s.im, x0 + i * (cw + gap), y + (i % 2) * 6 * u, u, name, pic(art) if (FINAL / f"{art}.png").exists() else None, cost, rarity, line, seed=i + 1)
    F.energy(s.im, x0 - 120 * u, y + 116 * u, 70 * u, u, *energy)
    bx = x0 + total + 44 * u
    F.end_turn(s.im, (bx, y + 92 * u, bx + 260 * u, y + 176 * u), u)
    F.pile(s.d, 34 * u, H - 176 * u, u, 9, "Draw")
    F.pile(s.d, W - 104 * u, H - 176 * u, u, 2, "Spent")


def hero(s, name, x, hp, mx, chips=(), block=None, lift=0.0):
    box = s.stand(name, x, lift=lift)
    F.plate(s.d, s.W * x, s.rail + 26 * s.u, s.u, hp, mx, F.ROSE, chips, block)
    return box


def foe(s, name, x, hp, mx, intent=None, chips=(), block=None):
    box = s.stand(name, x)
    F.plate(s.d, s.W * x, s.rail + 26 * s.u, s.u, hp, mx, F.INK_2, chips, block)
    if intent is not None:
        top = s.mask.crop([round(v) for v in box]).getbbox()
        ty = box[1] + (top[1] if top else 0) - 48 * s.u
        F.intent(s.d, (box[0] + box[2]) / 2, max(ty, 150 * s.u), s.u, *intent)
    return box


def say(s, who, line):
    F.say(s.im, s.W / 2, 92 * s.u, s.u, who, line, s.W * 0.7)


def knights_on_wall(s, horizon=0.44):
    """The Unbending on the city wall in the haze, part of Act 1's place: four alike, still, faced left."""
    for k, x in enumerate((0.48, 0.55, 0.62, 0.69)):
        gu = s.W / 1920  # grounds.py's unit at this size: the wall's top is 40 of them over the horizon
        s.stand("char.knight.idle", x, units=0.62, feet=s.H * horizon - 40 * gu, shadow=False, mask=False, tint=(F.COBALT_L, 0.38), contour=False)


def fight_city(W, H):
    """Act 1, Holy Ground: Boots on the Stair, the Levy after her bag on a landing of the Holy Stair."""
    s = Screen(W, H, "bg.city.stair", rail=0.68)
    knights_on_wall(s)
    hero(s, "char.player.idle", 0.22 if s.wide else 0.20, 52, 70, chips=(("speed", 2, True),))
    foe(s, "char.trooper.attack", 0.60 if s.wide else 0.62, 14, 18, intent=("grab", 3), chips=(("shaken", 1, False),))
    foe(s, "char.trooper.idle", 0.77 if s.wide else 0.82, 18, 18, intent=("hit", 6))
    furniture(s, "Act 1", "Holy Ground", 52, 70)
    say(s, "Sergeant Tolley", "There she goes! After the bag, lads!")
    return s


def fight_front(W, H):
    """Act 2, No Man's Land: the Long Trench, two of the Greedyguts, one biting, one waiting with its fork."""
    s = Screen(W, H, "bg.front.trench", rail=0.68)
    hero(s, "char.player.attack", 0.22 if s.wide else 0.20, 41, 70, chips=(("spin", 3, True), ("debt", 1, False)), lift=0.12)
    foe(s, "char.brute.attack", 0.56 if s.wide else 0.54, 31, 40, intent=("bite", 9))
    foe(s, "char.brute.idle", 0.83 if s.wide else 0.83, 40, 40, intent=("hit", 7), block=6)
    furniture(s, "Act 2", "No Man's Land", 41, 70, coin_n=17, cans=2, parts=("relic.marble_wheels", "relic.bell_truck"), debts=1, energy=(2, 3))
    say(s, "A brute", "Here, she's the one the Cook wants.")
    return s


def fight_dome(W, H):
    """Act 3, the Deep End: Attendants on the kept plaza, one sweeping her off it, one waiting with its broom."""
    s = Screen(W, H, "bg.dome.plinth", rail=0.68)
    hero(s, "char.player.hit", 0.22 if s.wide else 0.20, 33, 70, chips=(("debt", 2, False),))
    foe(s, "char.attendant.attack", 0.60 if s.wide else 0.62, 22, 26, intent=("push", 8))
    foe(s, "char.attendant.idle", 0.78 if s.wide else 0.84, 26, 26, intent=("hit", 5), block=4)
    furniture(s, "Act 3", "The Deep End", 33, 70, coin_n=36, cans=1, parts=("relic.marble_wheels", "relic.bell_truck", "relic.ration_grip"), debts=2, energy=(3, 4))
    say(s, "An Attendant", "Please step off the exhibit.")
    return s


def run(W, H):
    """The run between fights: the zine's double page for Act 1 (story 6.1)."""
    s = Screen(W, H, None)
    u = s.u
    zine.draw_page(s.im, (0, 70 * u, s.W, s.H), u)
    F.run_bar(s.im, s.W, u, "Act 1", "Holy Ground", 52, 70, 4, 1, [pic("relic.marble_wheels")], debts=0)
    return s


def home(W, H):
    """Home in Act 1, the stash under the oldest rail: Velvet on the rail, Wheels with her cart, Scuff."""
    s = Screen(W, H, "bg.city.rail", rail=0.84)
    u = s.u
    s.F = s.H * (0.34 if s.wide else 0.29)
    s.stand("char.wheels.idle", 0.15 if s.wide else 0.13)
    s.stand("char.player.idle", 0.36 if s.wide else 0.38)
    gu = s.W / 1920  # grounds.py's unit at this size
    x = 0.72 if s.wide else 0.74
    rail_y = s.H * 0.50 - 12 * gu * x - 12 * gu  # the oldest rail's top where he stands, as grounds.py draws it
    s.stand("char.villain.idle", x, feet=rail_y, shadow=False)
    F.run_bar(s.im, s.W, u, "Act 1", "Holy Ground", 70, 70, 4, 0, [], debts=0)
    F.say(s.im, s.W * 0.40, 92 * u, u, "Velvet", "Nice line down the steps. The stash is under the rail. Take one, everybody does.", s.W * 0.62)
    d = s.d
    bw, bh = 340 * u, 86 * u
    bx, by = s.W - bw - 60 * u, s.H - bh - 44 * u
    F.ink_rect(d, (bx, by, bx + bw, by + bh), F.ROSE, u, w=3.4, seed=71)
    F.text(d, (bx + bw / 2, by + bh / 2 + 2 * u), "To the zine", 38 * u, F.PAPER, "cut", anchor="mm", stroke=2 * u, stroke_fill=F.INK)
    F.tape(s.im, bx + bw / 2, by + 2 * u, 90 * u, 24 * u, 4, u)
    return s


SCREENS = (
    ("1-holy-ground-fight", fight_city),
    ("2-no-mans-land-fight", fight_front),
    ("3-the-deep-end-fight", fight_dome),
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
        (OUT / "screens.json").write_text(json.dumps({"by": "art-runs/yard-only-skating/style/draft-2/compose/screens.py", "screens": record}, indent=1) + "\n")


if __name__ == "__main__":
    main()
