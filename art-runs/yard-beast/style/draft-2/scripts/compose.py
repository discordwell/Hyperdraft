"""Compose draft-2's screens (Gloss Paint and Chalk) from the generated pictures and the drawn parts.

  python3 compose.py      writes ../screens/<screen>.<W>x<H>.png at the size grid's largest and smallest sizes,
                          ../screens/masks/<same name> (the figures, for the outline reading),
                          ../screens/placements.json, and the bare plates ../final/bg.<place>.fight.png

Screens: fight.cells, fight.offices, fight.yard (a fight in each act's place), run.cells (the floor's plan between
fights) and home (his own block). Every place, glyph, token, chip, frame and button is drawn in code (kit.py); only
the figures, card pictures and keepsakes are generated.
"""
import json
import os
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit as K  # noqa: E402
from kit import SS  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SPR = ROOT / "sprites"
RAW = ROOT / "raw"
OUT = ROOT / "screens"
SIZES = [(2560, 1440), (1024, 768)]  # the size grid's largest and smallest (yard/harness/targets.ts SIZE_GRID)

# Height of each figure as a share of the screen's height: the Beast is a head taller than any door, the Porter comes
# up to his chest.
TALL = {"beast": .40, "porter": .25, "moth": .22, "guard": .29, "dog": .32, "nan": .24}


def sprite(name):
    p = SPR / f"{name}.png"
    if not p.exists() and os.environ.get("STANDIN"):  # layout trials before a picture lands; never in the kept screens
        who = name.split(".")[1]
        p = next(q for q in (SPR / f"char.{who}.idle.png", SPR / "char.guard.idle.png") if q.exists())
    return Image.open(p).convert("RGBA")


def picture(name):
    p = RAW / f"{name}.png"
    return Image.open(p).convert("RGB") if p.exists() else None


class Screen:
    def __init__(self, w, h, name):
        self.w, self.h, self.name = w, h, name
        self.W, self.H = w * SS, h * SS
        self.u = min(w / 1440, h / 900) * SS
        self.im = Image.new("RGB", (self.W, self.H), K.PANEL)
        self.mask = Image.new("L", (self.W, self.H), 0)
        self.figs = []

    def put(self, name, cx, base, tall=None, flip=False, lift=0.0):
        """Stand a figure with its feet on `base` (screen px at SS), centred on cx; returns its box."""
        spr = sprite(name)
        if flip:
            spr = spr.transpose(Image.FLIP_LEFT_RIGHT)
        who = name.split(".")[1]
        h = int((tall or TALL[who]) * self.H)
        w = int(spr.width * h / spr.height)
        spr = spr.resize((w, h), Image.LANCZOS)
        x, y = int(cx - w / 2), int(base - h - lift)
        # a soft contact shadow under it, in the place's own dark
        sh = Image.new("L", (self.W, self.H), 0)
        ImageDraw.Draw(sh).ellipse((cx - w * .38, base - 10 * self.u, cx + w * .38, base + 12 * self.u), fill=255)
        K.glow(self.im, sh, K.DEEP, .45 if lift == 0 else .25, 8 * self.u)
        self.im.paste(spr, (x, y), spr)
        a = spr.getchannel("A").point(lambda v: 255 if v > 127 else 0)
        self.mask.paste(a, (x, y), a)
        box = (x, y, x + w, y + h)
        self.figs.append({"id": name, "box": [round(v / SS) for v in box]})
        return box

    def save(self):
        OUT.mkdir(exist_ok=True)
        (OUT / "masks").mkdir(exist_ok=True)
        f = f"{self.name}.{self.w}x{self.h}.png"
        self.im.resize((self.w, self.h), Image.LANCZOS).save(OUT / f)
        self.mask.resize((self.w, self.h), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0).save(OUT / "masks" / f)
        return {"file": f, "size": f"{self.w}x{self.h}", "figures": self.figs}


def relics():
    return [sprite(f"relic.{r}") for r in ("trophy", "keys", "cap")]


HAND = [
    ("Cage", "card.cage", 1, "hold", "common", "cage", 8),
    ("Carry", "card.carry", 1, "blow", "uncommon", "blow", 6),
    ("Do Not Hide", "card.counting", 2, "show", "rare", "tally", 3),
    ("Prize", "card.prize", 0, "show", "uncommon", "fright", 2),
    ("Chalk Mark", None, 1, "hold", "common", "tally", 1),
]


def chalk_picture():
    """The one card picture drawn in code: a tally on a green cell wall."""
    im = Image.new("RGB", (300, 200), (112, 172, 138))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 150, 300, 200), fill=(76, 138, 108))
    for i in range(4):
        d.line((90 + i * 26, 50, 84 + i * 26, 130), fill=K.PINK, width=9)
    d.line((70, 116, 196, 62), fill=K.PINK, width=9)
    return im


def hand_and_buttons(s, top):
    """The hand along the bottom, the energy tag, the piles and the end-turn button."""
    d = ImageDraw.Draw(s.im)
    u = s.u
    cw, gap = 148 * u, 14 * u
    n = len(HAND)
    x0 = s.W / 2 - (n * cw + (n - 1) * gap) / 2 - 40 * u
    y = top + 34 * u
    for i, (name, pic, cost, kind, rar, g, num) in enumerate(HAND):
        p = picture(pic) if pic else chalk_picture()
        K.card(s.im, x0 + i * (cw + gap), y, u, name, p, cost, kind, rar, g, num, lifted=(16 * u if i == 2 else 0))
    d = ImageDraw.Draw(s.im)
    # energy: a round tag with the turn's count
    ex, ey = x0 - 80 * u, y + 70 * u
    d.ellipse((ex - 46 * u, ey - 46 * u, ex + 46 * u, ey + 46 * u), fill=K.MINT, outline=K.INK, width=int(4 * u))
    K.text(d, (ex, ey + 4 * u), "3/3", 38 * u, K.INK, anchor="mm")
    # draw pile and spent pile
    K.glyph(d, "card", 40 * u, s.H - 40 * u, 26 * u, K.TEXT_L)
    K.text(d, (62 * u, s.H - 38 * u), "9", 30 * u, K.TEXT_L)
    K.glyph(d, "card", s.W - 64 * u, s.H - 40 * u, 26 * u, K.STEEL)
    K.text(d, (s.W - 42 * u, s.H - 38 * u), "0", 30 * u, K.TEXT_L)
    bx = x0 + n * (cw + gap) + 30 * u
    K.button(d, (bx, y + 60 * u, bx + 190 * u, y + 130 * u), u, "End turn")


def fight(size, place, act, title, step, hero_pose, foes, porter=False):
    w, h = size
    s = Screen(w, h, f"fight.{place}")
    u = s.u
    top = K.topbar(s.im, ImageDraw.Draw(s.im), s.W, u, act, title, step, 6, 62, 80, 140, relics())
    stage_b = s.H * .56
    ground, fy = K.PLACES[place](s.W, int(stage_b - top), u, floor=.62, seed={"cells": 1, "offices": 2, "yard": 3}[place])
    s.im.paste(ground, (0, int(top)))
    base = top + (stage_b - top) * .90
    d = ImageDraw.Draw(s.im)
    d.line((0, stage_b, s.W, stage_b), fill=K.INK, width=int(4 * u))
    # the hero
    hx = s.W * .17
    hb = s.put(f"char.beast.{hero_pose}", hx, base)
    d = ImageDraw.Draw(s.im)
    K.health(d, hx - 130 * u, stage_b + 10 * u, 260 * u, u, 62, 80, (120, 220, 170), block=4)
    K.chip(d, hx - 130 * u, stage_b + 66 * u, u, "tally", 3)
    # the foes
    for f in foes:
        cx = s.W * f["x"]
        box = s.put(f["fig"], cx, base, tall=f.get("tall"), lift=f.get("lift", 0) * s.H)
        d = ImageDraw.Draw(s.im)
        if f.get("caged"):
            pad = 18 * u
            K.cage(s.im, s.mask, (box[0] - pad, box[1] - pad, box[2] + pad, base), u, f["caged"])
            d = ImageDraw.Draw(s.im)
        iy = box[1] - 40 * u
        if f.get("intent"):
            K.intent(d, cx, iy, u, *f["intent"])
        pw = 220 * u
        K.health(d, cx - pw / 2, stage_b + 10 * u, pw, u, f["hp"][0], f["hp"][1], K.SLATE_L)
        x = cx - pw / 2
        for g, n, fill in f.get("chips", []):
            x = K.chip(d, x, stage_b + 66 * u, u, g, n, fill=fill)
    hand_and_buttons(s, stage_b + 100 * u)
    return s.save()


def run_screen(size):
    """Between fights: the floor's fire plan, seen from above. Only the doors in reach show what is behind them; a
    shut door carries his chalk; a door walked past is an empty doorway; past the reach the plan is blank."""
    w, h = size
    s = Screen(w, h, "run.cells")
    u = s.u
    d = ImageDraw.Draw(s.im)
    top = K.topbar(s.im, d, s.W, u, "Act 1", "The Deep Cells", 3, 6, 62, 80, 140, relics())
    # the wall the plan hangs on
    wall, _ = K.place_cells(s.W, int(s.H - top), u, floor=.97, seed=7)
    s.im.paste(wall, (0, int(top)))
    d = ImageDraw.Draw(s.im)
    m = 60 * u
    px0, py0, px1, py1 = m, top + m * .8, s.W - m, s.H - m * .8
    PAPER = (226, 242, 228)
    K.rr(d, (px0 + 8 * u, py0 + 10 * u, px1 + 8 * u, py1 + 10 * u), 10 * u, fill=K.DEEP)
    K.rr(d, (px0, py0, px1, py1), 10 * u, fill=PAPER, outline=K.INK, width=5 * u)
    # the corridor and the rooms either side, of the floor's own widths
    cy0, cy1 = py0 + (py1 - py0) * .43, py0 + (py1 - py0) * .57
    wl = int(7 * u)
    widths = [1, 1, 1.3, .8, 1.1, 1.2, .9, 1]
    span = px1 - px0 - 110 * u
    xs = [px0 + 55 * u]
    for wd in widths:
        xs.append(xs[-1] + span * wd / sum(widths))
    d.line((xs[0], cy0, xs[-1], cy0), fill=K.INK, width=wl)
    d.line((xs[0], cy1, xs[-1], cy1), fill=K.INK, width=wl)
    up = {0: "shut", 1: "shut", 2: ("eye", False), 3: ("person", False), 4: ("eye", True)}
    low = {0: "shut", 1: "passed"}
    dw = 52 * u
    for side, (ya, yb), state in (("up", (py0 + 40 * u, cy0), up), ("low", (cy1, py1 - 40 * u), low)):
        for i in range(len(widths)):
            x0, x1 = xs[i], xs[i + 1]
            far = i >= 5
            col = K.INK if not far else (196, 214, 200)
            d.rectangle((x0, ya, x1, yb), outline=col, width=wl if not far else int(3 * u))
            dx = (x0 + x1) / 2
            dy = cy0 if side == "up" else cy1
            d.rectangle((dx - dw / 2, dy - wl, dx + dw / 2, dy + wl), fill=PAPER)
            st = state.get(i)
            if far or st is None:
                # a door not in reach: drawn shut on the plan, and nothing shown behind it
                d.line((dx - dw / 2, dy, dx + dw / 2, dy), fill=col, width=int(3 * u))
                continue
            inward = -1 if side == "up" else 1
            if st == "shut":
                # shut, with his chalk on it, and what he caught behind it drawn faint on the plan
                K.glyph(d, "cage", dx, (ya + yb) / 2, 60 * u, (176, 204, 186))
                d.rectangle((dx - dw / 2, dy - 5 * u, dx + dw / 2, dy + 5 * u), fill=K.STEEL_D, outline=K.INK)
                for k in range(3):
                    y0 = dy + inward * 10 * u
                    d.line((dx - 12 * u + k * 9 * u, y0, dx - 15 * u + k * 9 * u, y0 + inward * 16 * u), fill=K.PINK, width=int(4 * u))
            elif st == "passed":
                # walked past: an empty doorway; what was in it has gone up ahead of him
                for k in range(4):
                    d.line((dx - dw / 2 + k * dw / 4, dy, dx - dw / 2 + k * dw / 4 + dw / 8, dy), fill=K.INK, width=int(3 * u))
                K.glyph(d, "up", dx, (ya + yb) / 2, 40 * u, (150, 176, 160))
            else:
                g, lamp = st
                # the door ajar, and its wired glass showing what is behind it
                d.arc((dx - dw, dy - dw, dx, dy + dw), 270, 360, fill=K.INK, width=int(3 * u))
                d.line((dx, dy, dx, dy - dw), fill=K.INK, width=int(3 * u))
                wx, wy, r = dx, (ya + yb) / 2 + 6 * u, 50 * u
                d.ellipse((wx - r, wy - r, wx + r, wy + r), fill=(196, 222, 206), outline=K.INK, width=int(5 * u))
                for k in range(-3, 4):
                    d.line((wx - r * .85, wy + k * r * .25 - r * .2, wx + r * .85, wy + k * r * .25 + r * .2), fill=(168, 198, 180), width=int(2 * u))
                K.glyph(d, g, wx, wy, r * 1.05, K.INK)
                if lamp:
                    # the red lamp over a worse door (the story's word, kept small), and what it pays
                    d.ellipse((dx - 11 * u, ya + 12 * u, dx + 11 * u, ya + 34 * u), fill=(214, 70, 76), outline=K.INK, width=int(2 * u))
                    K.chip(d, dx + 20 * u, ya + 11 * u, u, "card", "+1", fill=K.CREAM)
    # past the reach, the plan is not yet known
    fog = Image.new("L", (s.W, s.H), 0)
    ImageDraw.Draw(fog).rectangle((xs[5] - 10 * u, py0 + 8 * u, px1 - 8 * u, py1 - 8 * u), fill=255)
    K.glow(s.im, fog, PAPER, .8, 40 * u)
    d = ImageDraw.Draw(s.im)
    # the stairs: down to his block at the near end, up at the far end
    K.glyph(d, "stair", px0 + 28 * u, (cy0 + cy1) / 2, 34 * u, K.INK)
    K.glyph(d, "stair", px1 - 28 * u, (cy0 + cy1) / 2, 34 * u, (170, 196, 180))
    # where he stands: his own small figure on the corridor, outside the doors in reach
    tall = (cy1 - cy0) * 1.05 / s.H
    s.put("char.beast.idle", (xs[2] + xs[3]) / 2 - 80 * u, cy1 - 10 * u, tall=tall)
    return s.save()


def tallies(d, box, u, rows, seed=5):
    """His chalk on a wall: groups of five in rows, a little uneven, as a hand makes them."""
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    gw = 40 * u
    for r in range(rows):
        y = y0 + r * 46 * u
        x = x0 + rnd.uniform(0, 10) * u
        while x + gw < x1:
            for k in range(4):
                xx = x + k * 7 * u + rnd.uniform(-1, 1) * u
                d.line((xx, y + rnd.uniform(-2, 2) * u, xx - 2 * u, y + 28 * u), fill=K.PINK, width=int(3 * u))
            d.line((x - 5 * u, y + 21 * u, x + 27 * u, y + 5 * u + rnd.uniform(-3, 3) * u), fill=K.PINK, width=int(3 * u))
            x += gw + rnd.uniform(-3, 4) * u


def home_screen(size):
    """His own block: his cell open with its tallies and the camera in its corner, Cell One with Nan and her
    far-too-big shadow, and what he can do there, each in place of a door."""
    w, h = size
    s = Screen(w, h, "home")
    u = s.u
    top = K.topbar(s.im, ImageDraw.Draw(s.im), s.W, u, "Act 1", "Your block", 3, 6, 62, 80, 140, relics())
    stage_b = s.H * .70
    ground, _ = K.place_block(s.W, int(stage_b - top), u, floor=.80)
    s.im.paste(ground, (0, int(top)))
    d = ImageDraw.Draw(s.im)
    sh_ = stage_b - top
    base = top + sh_ * .93
    floor_y = top + sh_ * .80
    # his own cell at the left, seen into through its open door: the back wall full of chalk, his bunk, the camera
    cx0, cx1, cy0 = s.W * .02, s.W * .30, top + sh_ * .12
    d.rectangle((cx0 - 14 * u, cy0 - 14 * u, cx1 + 14 * u, floor_y), fill=(70, 118, 96))
    d.rectangle((cx0, cy0, cx1, floor_y), fill=(132, 188, 154), outline=K.INK, width=int(5 * u))
    tallies(d, (cx0 + 18 * u, cy0 + 50 * u, cx1 - 12 * u, floor_y), u, rows=4)
    d.rectangle((cx0 + 20 * u, floor_y - 60 * u, cx0 + (cx1 - cx0) * .62, floor_y - 34 * u), fill=K.STEEL, outline=K.INK, width=int(3 * u))
    d.rectangle((cx0 + 24 * u, floor_y - 34 * u, cx0 + 36 * u, floor_y), fill=K.STEEL_D)
    cam_x, cam_y = cx1 - 30 * u, cy0 + 16 * u
    d.polygon([(cam_x, cam_y), (cam_x - 44 * u, cam_y + 12 * u), (cam_x - 40 * u, cam_y + 30 * u), (cam_x + 2 * u, cam_y + 18 * u)], fill=K.STEEL, outline=K.INK)
    d.ellipse((cam_x - 50 * u, cam_y + 14 * u, cam_x - 38 * u, cam_y + 26 * u), fill=K.SLATE, outline=K.INK)
    # the door with no lock, standing open: a handle and nothing else
    d.polygon([(cx1, cy0), (cx1 + 70 * u, cy0 + 26 * u), (cx1 + 70 * u, floor_y + 8 * u), (cx1, floor_y)], fill=(160, 172, 168), outline=K.INK)
    d.rectangle((cx1 + 48 * u, (cy0 + floor_y) / 2, cx1 + 58 * u, (cy0 + floor_y) / 2 + 30 * u), fill=K.STEEL_D, outline=K.INK)
    # Cell One at the right, its door open; Nan in her armchair in the doorway, her shadow on the wall far too big
    nx = s.W * .80
    # Cell One's doorway: sixty years of faded lilac wallpaper inside, a hue her teal chair is not
    d.rectangle((nx - 150 * u, top + sh_ * .30, nx + 150 * u, floor_y), fill=(176, 166, 192), outline=K.INK, width=int(5 * u))
    d.rectangle((nx - 150 * u, floor_y - sh_ * .12, nx + 150 * u, floor_y), fill=(120, 110, 138))
    shadow = sprite("char.nan.idle")
    sh_h = int(sh_ * .95)
    shm = shadow.resize((int(shadow.width * sh_h / shadow.height), sh_h)).getchannel("A")
    smask = Image.new("L", (s.W, s.H), 0)
    smask.paste(shm, (int(nx - shm.width * .05), int(top + 4 * u)))
    K.glow(s.im, smask, K.DEEP, .55, 6 * u)
    s.put("char.nan.idle", nx, base, tall=.24)
    s.put("char.beast.idle", s.W * .50, base, tall=.40)
    d = ImageDraw.Draw(s.im)
    d.line((0, stage_b, s.W, stage_b), fill=K.INK, width=int(4 * u))
    # the services: each one is an outing, taken in place of a door
    items = [("bunk", "Sleep"), ("book", "Read a page"), ("teacup", "Visit Nan"), ("cage", "Your cells"), ("card", "Deck"), ("stair", "Up the stair")]
    bw, bh, gap = 200 * u, 96 * u, 18 * u
    x = s.W / 2 - (len(items) * bw + (len(items) - 1) * gap) / 2
    y = stage_b + 40 * u
    for g, label in items:
        K.rr(d, (x + 3 * u, y + 5 * u, x + bw + 3 * u, y + bh + 5 * u), 14 * u, fill=K.DEEP)
        K.rr(d, (x, y, x + bw, y + bh), 14 * u, fill=K.CREAM, outline=K.INK, width=4 * u)
        K.glyph(d, g, x + 36 * u, y + bh / 2, 36 * u, K.INK)
        K.text(d, (x + 64 * u, y + bh / 2 + 3 * u), label, 28 * u, K.INK)
        x += bw + gap
    K.text(d, (s.W / 2, y + bh + 50 * u), "Each takes the place of a door.", 28 * u, K.TEXT_L, anchor="mm")
    return s.save()


FIGHTS = [
    ("cells", "Act 1", "The Deep Cells", 2, "idle", [
        {"fig": "char.moth.attack", "x": .50, "lift": .03, "intent": ("blow", 6), "hp": (14, 22), "chips": [("fright", 2, K.SLATE_L)]},
        {"fig": "char.moth.idle", "x": .73, "lift": .05, "caged": 3, "intent": ("cage", 2), "hp": (5, 22), "chips": [("tally", 1, K.MINT)]},
    ]),
    ("offices", "Act 2", "The Offices", 4, "attack", [
        {"fig": "char.guard.attack", "x": .52, "intent": ("net", 2), "hp": (30, 34), "chips": [("guard", 5, K.SLATE_L)]},
        {"fig": "char.guard.idle", "x": .74, "intent": ("blow", 7), "hp": (34, 34)},
    ]),
    ("yard", "Act 3", "The Yard", 6, "idle", [
        {"fig": "char.dog.attack", "x": .50, "intent": ("blow", 9), "hp": (40, 48), "chips": [("fright", 1, K.SLATE_L)]},
        {"fig": "char.porter.idle", "x": .88, "intent": ("door", 1), "hp": (120, 120), "tall": .25},
    ]),
]


def main():
    out = []
    for size in SIZES:
        for place, act, title, step, pose, foes in FIGHTS:
            out.append(fight(size, place, act, title, step, pose, foes))
        out.append(run_screen(size))
        out.append(home_screen(size))
    (OUT / "placements.json").write_text(json.dumps({"screens": out}, indent=1) + "\n")
    final = ROOT / "final"
    final.mkdir(exist_ok=True)
    for name in ("cells", "offices", "yard"):
        K.plate(name).save(final / f"bg.{name}.fight.png")
    print("\n".join(o["file"] for o in out))


if __name__ == "__main__":
    main()
