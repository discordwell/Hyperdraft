"""The kept style's composed screens: a fight in each act's place, the run between fights and the home.

  python3 screens.py            writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name> and screens.json

Every picture on a screen is a kept final (art-runs/yard-beast/final/gloss): the plates grounds.py draws, and the
figures, cards and keepsakes `pnpm art:finals --game beast gloss` finishes. A figure stands as the finals' manifest
says (its canvas, its baseline, the middle of its feet), at one scale for the whole cast, so the sizes are the ones
the stage will draw. The mask beside a screen holds each figure's own alpha, white on black; a caged figure is one
picture (its `defeat` pose is painted in its cage), so its mask is the cage and what is in it.

The layout is this stage's mock: the mechanic (T3) and the game's client (T7) own the turn's furniture. Figures stand
in the rows the art check reads as the figure band. Words on cards and counts on tokens are stand-ins.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import *  # noqa: E402,F403
import grounds  # noqa: E402

HERE = Path(__file__).resolve().parent
RUN = HERE.parents[2]
FINAL = RUN / "final" / "gloss"
OUT = HERE.parent / "screens"
SIZES = [(2560, 1440), (1024, 768)]  # the grid's largest and smallest
PX_PER_UNIT = 1882  # the finals' sprite pixels per stage unit (finals.ts)
HERO_UNITS = 0.42  # the hero's idle height in stage units (finals.ts DETECTIVE_HEIGHT)

MANIFEST = json.loads((FINAL / "manifest.json").read_text())
_pics = {}


def final(name):
    """A kept final by the catalog's name, WebP or PNG."""
    if name not in _pics:
        f = next((FINAL / f"{name}.{e}" for e in ("webp", "png") if (FINAL / f"{name}.{e}").exists()), None)
        if f is None:
            raise SystemExit(f"no final named {name} in final/gloss: run pnpm art:finals --game beast gloss")
        im = Image.open(f)
        _pics[name] = im.convert("RGBA")
    return _pics[name]


class Screen:
    def __init__(self, W, H, plate):
        self.W, self.H = W * SS, H * SS
        self.wide = W / H > 1.5
        # the interface scales with the screen's short side, so it stays readable on the smallest size of the grid
        self.u = 1.3 * (self.W / 2560 if self.wide else self.H / 1440)
        # A wide screen is the plate whole. A narrower one keeps the plate's width, so the stage scales with the
        # screen as the shell's does: the plate stands with its wall's foot a little over half way down, and its
        # ceiling and floor run on to the screen's top and bottom.
        p = final(plate).convert("RGB")
        ph = round(p.height * self.W / p.width)
        p = p.resize((self.W, ph), Image.LANCZOS)
        if self.wide:
            oy = (ph - self.H) // 2
            self.im = p.crop((0, oy, self.W, oy + self.H))
            self.foot = self.H * grounds.WALL_FOOT
        else:
            self.foot = self.H * 0.52
            top = round(self.foot - ph * grounds.WALL_FOOT)
            self.im = Image.new("RGB", (self.W, self.H))
            self.im.paste(p.crop((0, 0, self.W, 1)).resize((self.W, max(top, 1))), (0, 0))
            self.im.paste(p.crop((0, ph - 1, self.W, ph)).resize((self.W, self.H - top - ph)), (0, top + ph))
            self.im.paste(p, (0, top))
        self.mask = Image.new("L", (self.W, self.H), 0)
        self.d = ImageDraw.Draw(self.im)
        # where figures stand: on the floor, inside the rows the art check reads as the figure band at this shape
        self.feet = self.foot + self.W * 0.056
        self.hero = self.W * 0.195  # the hero's idle height on the screen
        self.scale = self.hero / (HERO_UNITS * PX_PER_UNIT)

    def figure(self, cid, pose, x, shadow=True, lift=0.0):
        """Stand a figure with the middle of its feet at x (a share of the width). Returns its box on the screen."""
        m = MANIFEST["characters"][cid]
        sp = final(f"char.{cid}.{pose}")
        s = self.scale
        w, h = round(sp.width * s), round(sp.height * s)
        sp = sp.resize((w, h), Image.LANCZOS)
        px = round(self.W * x - m["anchor"] * s)
        py = round(self.feet - self.H * lift - m["baseline"] * s)
        box = sp.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
        if shadow:  # a small flat shadow straight under the figure, as tube light leaves
            sh = Image.new("L", (self.W, self.H), 0)
            bw = (box[2] - box[0]) * 0.42
            cx = px + (box[0] + box[2]) / 2
            ImageDraw.Draw(sh).ellipse((cx - bw, self.feet - 9 * self.u, cx + bw, self.feet + 13 * self.u), fill=255)
            glow(self.im, sh, mix(INK, FLOOR, .45), .32, 3 * self.u)
        self.im.paste(sp, (px, py), sp)
        self.mask.paste(255, (px, py), sp.getchannel("A").point(lambda v: 255 if v > 127 else 0))
        self.d = ImageDraw.Draw(self.im)
        return (px + box[0], py + box[1], px + box[2], py + box[3])

    def save(self, name, W, H, record):
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / "masks").mkdir(exist_ok=True)
        f = f"{name}.{W}x{H}.png"
        self.im.resize((W, H), Image.LANCZOS).save(OUT / f)
        self.mask.resize((W, H), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0).save(OUT / "masks" / f)
        record.append(f)
        print("wrote", f"screens/{f}")


RELICS = ("relic.runner_up_cup", "relic.keys_to_nothing", "relic.night_guards_cap")
HAND = (
    ("Hundred Days", "card.hundred_days", 1, "hold", "common", "cage", 8),
    ("Last to Leave", "card.last_to_leave", 1, "blow", "uncommon", "blow", 6),
    ("Do Not Hide", "card.do_not_hide", 2, "show", "rare", "tally", 3),
    ("Enormous Tip", "card.enormous_tip", 0, "hold", "uncommon", "fright", 2),
    ("Chalk Mark", None, 1, "hold", "common", "tally", 1),
)


def furniture(s, act, place, step, hp):
    """The top bar, the hand, the energy, End turn and the piles: the same on every fight."""
    u, W, H, d = s.u, s.W, s.H, s.d
    topbar(s.im, d, W, u, act, place, step, 7, hp, 80, 140, [final(r) for r in RELICS])
    cu = u * 0.9  # the hand sits under the rows where figures stand
    cw, gap = 170 * cu, 14 * cu
    x0 = W / 2 - (5 * cw + 4 * gap) / 2
    y = H - 216 * cu - 14 * cu
    for i, (name, pic, cost, kind, rarity, g, n) in enumerate(HAND):
        card(s.im, x0 + i * (cw + gap), y, cu, name, None if pic is None else final(pic), cost, kind, rarity, g, n)
    d = s.d = ImageDraw.Draw(s.im)
    disc(d, x0 - 86 * u, y + 108 * cu, 50 * u, u, "3/3")
    button(d, (x0 + 5 * cw + 4 * gap + 36 * u, y + 70 * cu, x0 + 5 * cw + 4 * gap + 226 * u, y + 70 * cu + 66 * u), u, "End turn")
    glyph(d, "card", 44 * u, H - 44 * u, 34 * u, INK)
    text(d, (72 * u, H - 42 * u), "9", 30 * u, INK)
    glyph(d, "card", W - 84 * u, H - 44 * u, 34 * u, INK)
    text(d, (W - 56 * u, H - 42 * u), "0", 30 * u, INK)


def stand(s, cid, pose, x, hp, mx, intent_=None, chips=(), block=None, hero=False, plate_=True, lift=0.0):
    """A figure with its plate under it and its intent over its head, as the shell lays them."""
    box = s.figure(cid, pose, x, lift=lift)
    cx = s.W * x
    if plate_:
        plate(s.d, cx, s.feet + 22 * s.u, s.u, hp, mx, GREEN if hero else POOL, chips, block)
    if intent_ is not None:
        intent(s.d, (box[0] + box[2]) / 2, box[1] - 36 * s.u, s.u, *intent_)
    return box


def fight_cells(W, H):
    s = Screen(W, H, "bg.cells.hall")
    stand(s, "player", "idle", .20, 62, 80, block=4, chips=(("tally", 3, True),), hero=True)
    stand(s, "hall_moth", "attack", .56, 14, 22, intent_=("blow", 6), lift=.05)
    stand(s, "hall_moth", "defeat", .82, 5, 22, chips=(("cage", 2, True),))
    furniture(s, "Act 1", "The Deep Cells", 2, 62)
    return s


def fight_offices(W, H):
    s = Screen(W, H, "bg.offices.filing")
    stand(s, "player", "attack", .22, 62, 80, chips=(("tally", 5, True),), hero=True)
    stand(s, "office_guard", "hit", .58, 20, 34, intent_=("net", 2), chips=(("fright", 2, False),))
    stand(s, "office_guard", "idle", .80, 34, 34, intent_=("blow", 7))
    furniture(s, "Act 2", "The Offices", 4, 62)
    return s


def fight_yard(W, H):
    s = Screen(W, H, "bg.yard.gate")
    stand(s, "player", "hit", .19, 41, 80, chips=(("tally", 8, True),), hero=True)
    stand(s, "fence_walker", "attack", .50, 40, 48, intent_=("blow", 9))
    stand(s, "kennel_dog", "idle", .73, 26, 30, intent_=("fright", 2))
    stand(s, "villain", "idle", .90, 120, 120, intent_=("door", 1))
    furniture(s, "Act 3", "The Yard", 6, 41)
    return s


def home(W, H):
    """His own block: three services, each taken in place of a door (story 6.2)."""
    s = Screen(W, H, "bg.block.home")
    u, d = s.u, s.d
    s.feet = s.foot + s.W * 0.1
    s.scale *= 1.25  # home is no fight: the two of them stand nearer
    s.figure("player", "idle", .50 if s.wide else .52)
    s.figure("trader", "idle", .77 if s.wide else .80)
    d = s.d
    topbar(s.im, d, s.W, u, "Act 1", "Your block", 3, 7, 62, 80, 140, [final(r) for r in RELICS])
    labels = (("bunk", "Sleep"), ("book", "Read a page"), ("teacup", "Visit Nan"), ("stair", "Up the stair"))
    bw, gap = 300 * u, 26 * u
    x0 = s.W / 2 - (len(labels) * bw + (len(labels) - 1) * gap) / 2
    if not s.wide:
        bw, gap = 220 * u, 16 * u
        x0 = s.W / 2 - (len(labels) * bw + (len(labels) - 1) * gap) / 2
    y = s.H - 124 * u
    for i, (g, label) in enumerate(labels):
        bx = x0 + i * (bw + gap)
        rr(d, (bx, y, bx + bw, y + 84 * u), 14 * u, fill=PAPER, outline=INK, width=3 * u)
        glyph(d, g, bx + 46 * u, y + 42 * u, 36 * u, TEAL if i < 3 else INK)
        text(d, (bx + 84 * u, y + 45 * u), label, (34 if s.wide else 27) * u, INK)
        if i < 3:  # each of the three costs a door: a door glyph on its corner
            glyph(d, "door", bx + bw - 30 * u, y + 24 * u, 22 * u, DOOR)
    return s


def run(W, H):
    """The run between fights: the floor's fire plan. The doors in reach show what is behind them; a shut door keeps
    his chalk; a door he walked past stands empty."""
    s = Screen(W, H, "bg.cells.hall")
    u = s.u
    # the plan hangs on a tiled wall: a sheet of paper in a frame
    d = s.d = ImageDraw.Draw(s.im)
    grounds.tiles(d, (0, 0, s.W, s.H), s.W * .03, TILE, mix(TILE, PAPER, .22))
    px0, py0, px1, py1 = s.W * .06, s.H * .12, s.W * .94, s.H * .93
    rr(d, (px0, py0, px1, py1), 10 * u, fill=PAPER, outline=INK, width=5 * u)
    topbar(s.im, d, s.W, u, "Act 1", "The Deep Cells", 2, 7, 62, 80, 140, [final(r) for r in RELICS])
    cols = 6
    cw = (px1 - px0 - 80 * u) / cols
    hall_y0, hall_y1 = py0 + (py1 - py0) * .44, py0 + (py1 - py0) * .58
    d.rectangle((px0 + 40 * u, hall_y0, px1 - 40 * u, hall_y1), fill=LILAC)
    rooms_top = [("cage", "shut", 5), ("cage", "shut", 3), ("eye", "reach", 0), ("person", "reach", 0), ("net", "reach", 0), ("stair", "far", 0)]
    rooms_bot = [("cage", "shut", 4), ("", "past", 0), ("crate", "reach", 0), ("bunk", "far", 0), ("eye", "far", 0), ("", "far", 0)]
    for row, rooms in enumerate((rooms_top, rooms_bot)):
        y0 = py0 + 40 * u if row == 0 else hall_y1
        y1 = hall_y0 if row == 0 else py1 - 40 * u
        for i, (g, state, marks) in enumerate(rooms):
            x0, x1 = px0 + 40 * u + i * cw, px0 + 40 * u + (i + 1) * cw
            fill = {"shut": WALL, "reach": CREAM, "past": PAPER, "far": mix(FLOOR_L, PAPER, .25)}[state]
            d.rectangle((x0, y0, x1, y1), fill=fill, outline=DOOR_D, width=int(5 * u))
            dy = y1 if row == 0 else y0  # the door is on the hall side
            dx0, dx1 = x0 + cw * .36, x0 + cw * .64
            if state == "shut":
                d.line((dx0, dy, dx1, dy), fill=DOOR, width=int(12 * u))
                tally(d, x0 + cw * .32, (y0 + y1) / 2 - 26 * u, 52 * u, marks, PINK, 5 * u)
            else:
                d.line((dx0, dy, dx1, dy), fill=fill if state != "far" else PAPER, width=int(12 * u))
            if g and state != "shut":
                gy = (y0 + y1) / 2
                if state == "reach":
                    d.ellipse((x0 + cw / 2 - 46 * u, gy - 46 * u, x0 + cw / 2 + 46 * u, gy + 46 * u), fill=PAPER, outline=INK, width=int(4 * u))
                glyph(d, g, x0 + cw / 2, gy, 48 * u, INK if state == "reach" else STEEL_D)
            if row == 0 and i == 4:  # a red lamp over a worse door: it says the fight pays better
                d.ellipse((x0 + cw * .78, y1 - 40 * u, x0 + cw * .78 + 24 * u, y1 - 16 * u), fill=LAMP, outline=INK, width=int(2 * u))
    # where he stands: a caution-yellow spot on the hall, and the Beast on it
    bx = px0 + 40 * u + 2.5 * cw
    d.ellipse((bx - 60 * u, hall_y1 - 34 * u, bx + 60 * u, hall_y1 - 4 * u), fill=LEMON, outline=INK, width=int(3 * u))
    sp = final("char.player.idle")
    k = (hall_y1 - hall_y0) * 1.5 / sp.height
    sp = sp.resize((round(sp.width * k), round(sp.height * k)), Image.LANCZOS)
    pos = (round(bx - sp.width / 2), round(hall_y1 - 12 * u - sp.height))
    s.im.paste(sp, pos, sp)
    s.mask.paste(255, pos, sp.getchannel("A").point(lambda v: 255 if v > 127 else 0))
    return s


SCREENS = (("1-the-Deep-Cells-fight", fight_cells), ("2-the-Offices-fight", fight_offices), ("3-the-Yard-fight", fight_yard), ("4-the-run", run), ("5-the-home", home))


def main():
    record = []
    for name, make in SCREENS:
        for W, H in SIZES:
            make(W, H).save(name, W, H, record)
    (OUT / "screens.json").write_text(json.dumps({"by": "art-runs/yard-beast/style/gloss/compose/screens.py", "screens": record}, indent=1) + "\n")


if __name__ == "__main__":
    main()
