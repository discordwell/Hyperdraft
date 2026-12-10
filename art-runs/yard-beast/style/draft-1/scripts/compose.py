#!/usr/bin/env python3
"""Compose beast's style draft-1 screens from the painted pictures (final/) and the parts drawn in code (drawn.py).

  compose.py            every screen at the size grid's largest and smallest sizes, into ../screens/, with each
                        screen's figure mask in ../screens/masks/ (the figures over 127) for the art check's outline

Screens: a fight in each act's place, the run between fights (the floor's fire plan), and home. Figures stand where a
fight stands them: their feet inside the figure band the art check reads (rows 430 to 880 of a 1920 x 1080 cover
crop), the hero at the left facing right, the enemies at the right facing left.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).parent))
import drawn as D  # noqa: E402

HERE = Path(__file__).resolve().parent.parent
FINAL = HERE / "final"
RAW = HERE / "raw"
OUT = HERE / "screens"
SIZES = [(2560, 1440), (1024, 768)]  # harness/targets.ts SIZE_GRID: its largest and its smallest


def pic(name: str) -> Image.Image:
    p = FINAL / f"{name}.png"
    if not p.exists():
        p = RAW / f"{name}.png"
    return Image.open(p).convert("RGBA")


def trim(im: Image.Image) -> Image.Image:
    box = im.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    return im.crop(box) if box else im


def fit_h(im: Image.Image, h: float) -> Image.Image:
    im = trim(im)
    s = h / im.height
    return im.resize((max(1, int(im.width * s)), max(1, int(h))), Image.LANCZOS)


class Screen:
    def __init__(self, w: int, h: int, ground: Image.Image):
        self.w, self.h = w, h
        self.im = ground.convert("RGBA").copy()
        self.mask = Image.new("L", (w, h), 0)
        self.wide = w / h > 1.5
        # where feet stand, as a share of the height: inside the band the art check reads at either aspect
        self.feet = 0.755 if self.wide else 0.70
        self.band_h = h * (0.37 if self.wide else 0.29)  # the figure band's height on this screen

    def figure(self, im: Image.Image, cx: float, height: float, lift: float = 0.0, rim=None, rim_px: float = 0) -> tuple:
        """Stand a figure with its feet on the floor (or `lift` of the band above it), centred at cx (a share of the
        width), `height` a share of the figure band. A rim of the place's light keeps its edge on a dark ground."""
        f = fit_h(im, self.band_h * height)
        x = int(self.w * cx - f.width / 2)
        y = int(self.h * self.feet - f.height - self.band_h * lift)
        if rim is not None and rim_px > 0:
            a = f.getchannel("A").point(lambda v: 255 if v > 127 else 0)
            grow = a.filter(ImageFilter.MaxFilter(int(rim_px) * 2 + 1))
            layer = Image.new("RGBA", f.size, rim + (0,))
            layer.putalpha(grow.point(lambda v: int(v * 0.92)))
            self.im.alpha_composite(layer, (x, y))
            self.mask.paste(255, (x, y), grow)
        self.im.alpha_composite(f, (x, y))
        self.mask.paste(255, (x, y), f.getchannel("A").point(lambda v: 255 if v > 127 else 0))
        return x, y, f.width, f.height

    def layer(self, img: Image.Image, x: float, y: float):
        self.im.alpha_composite(img, (int(x), int(y)))

    def save(self, name: str):
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / "masks").mkdir(exist_ok=True)
        tag = f"{self.w}x{self.h}"
        self.im.convert("RGB").save(OUT / f"{name}.{tag}.png")
        self.mask.save(OUT / "masks" / f"{name}.{tag}.png")
        return f"{name}.{tag}.png"


def overlay(w, h, draw) -> Image.Image:
    c = D.Canvas(w, h)
    draw(c)
    return c.out()


HAND = [
    ("card.chalk_mark", "Chalk It Up", 1, "common", "skill", "Mark a cage: +1 day."),
    ("card.big_cage", "A Bigger Cage", 2, "rare", "cage", "Cage a foe at 10 or less."),
    ("card.paperwork", "Paperwork", 1, "uncommon", "attack", "Deal 7."),
    ("card.floodlight", "Floodlight", 1, "common", "skill", "Block 6."),
    ("card.nans_tea", "Tea at Nan's", 0, "uncommon", "skill", "Heal 4. Draw 1."),
]


def hand(sc: Screen, cards=HAND):
    w, h = sc.w, sc.h
    cw = int(w * (0.075 if sc.wide else 0.105))
    gap = cw * 1.04
    x0 = w / 2 - gap * (len(cards) - 1) / 2 - cw / 2
    top = h * (0.815 if sc.wide else 0.79)
    for k, (art, name, cost, rarity, kind, rule) in enumerate(cards):
        img = D.card_frame(pic(art), name, cost, rarity, kind, rule, cw)
        lift = -h * 0.02 if k == 2 else 0
        sc.layer(img, x0 + k * gap, top + lift)
    # energy at the left of the hand, end turn at its right, the piles in the corners
    s = cw * 0.55

    def furniture(c):
        r = cw * 0.4
        ex, ey = x0 - cw * 0.75, top + cw * 0.85
        c.ellipse(ex - r, ey - r, ex + r, ey + r, fill=D.AQUA, outline=D.INK, width=max(3, r * 0.08))
        c.text(ex, ey + r * 0.05, "3/3", r * 0.8, D.INK, "mm")
        bx = x0 + gap * (len(cards) - 1) + cw * 1.25
        c.rect(bx, top + cw * 0.25, bx + cw * 1.3, top + cw * 0.75, fill=D.CYAN, outline=D.INK, width=max(3, s * 0.07), r=s * 0.25)
        c.text(bx + cw * 0.65, top + cw * 0.51, "END TURN", s * 0.42, D.INK, "mm")
        for px, label in ((w * 0.035, "9"), (w * 0.965, "2")):
            D.icon(c, "deck", px, h - s * 0.9, s * 0.9, D.AQUA)
            c.text(px, h - s * 0.12, label, s * 0.42, D.WHITE, "mb")
    sc.layer(overlay(w, h, furniture), 0, 0)


def bar(sc: Screen, act: str, place: str, progress: float):
    keeps = [pic("relic.trophy"), pic("relic.chalk"), pic("relic.keys")]
    th = int(sc.h * (0.065 if sc.wide else 0.07))
    sc.layer(D.top_bar(sc.w, th, act, place, 58, 72, 142, 17, keeps, progress), 0, 0)


def under(sc: Screen, box, hp, most, chips):
    """Health and status chips under a figure."""
    x, y, fw, fh = box
    s = sc.h * 0.026

    def draw(c):
        cx = x + fw / 2
        bw = max(sc.w * 0.07, min(fw, sc.w * 0.12))
        D.health(c, cx, y + fh + s * 0.4, bw, hp, most, s)
        for k, (kind, label) in enumerate(chips):
            D.chip(c, cx - (len(chips) - 1) * s * 1.05 + k * s * 2.1, y + fh + s * 2.1, kind, label, s * 0.95)
    sc.layer(overlay(sc.w, sc.h, draw), 0, 0)


def over(sc: Screen, box, kind, n):
    x, y, fw, fh = box
    s = sc.h * 0.045

    def draw(c):
        D.intent(c, x + fw / 2, max(y - s * 0.9, sc.h * 0.12), kind, n, s)
    sc.layer(overlay(sc.w, sc.h, draw), 0, 0)


def cage(sc: Screen, cx: float, height: float, days: int, rim=None, rim_px: float = 0):
    """A caged thing: a frame and four thick bars over it, his lemon tag and his chalk on it (story 12)."""
    inside = sc.figure(pic("char.moth.hit"), cx, height * 0.72, lift=0.08, rim=rim, rim_px=rim_px)
    x, y, fw, fh = inside
    pad = fw * 0.12
    x0, y1 = x - pad, sc.h * sc.feet
    x1, y0 = x + fw + pad, y1 - (fh + pad * 2.2)

    def draw(c):
        c.rect(x0, y0, x1, y1, outline=D.INK, width=sc.h * 0.016)
        c.rect(x0 + 4, y0 + 4, x1 - 4, y1 - 4, outline=D.STEEL, width=sc.h * 0.008)
        for k in range(1, 5):
            bx = x0 + (x1 - x0) * k / 5
            c.rect(bx - sc.h * 0.007, y0, bx + sc.h * 0.007, y1, fill=D.STEEL, outline=D.INK, width=sc.h * 0.003)
        c.rect(x0 - sc.h * 0.01, y1 - sc.h * 0.02, x1 + sc.h * 0.01, y1, fill=D.STEEL, outline=D.INK, width=sc.h * 0.009)
        # the tag on a string, and the days in chalk
        tx, ty = x1 - (x1 - x0) * 0.15, y0 + (y1 - y0) * 0.3
        c.line([(tx, y0), (tx, ty)], D.INK, 2)
        c.poly([(tx - sc.h * 0.02, ty), (tx + sc.h * 0.02, ty), (tx + sc.h * 0.02, ty + sc.h * 0.05), (tx - sc.h * 0.02, ty + sc.h * 0.05)], fill=D.LEMON, outline=D.INK, width=3)
        D.tally(c, x0 + (x1 - x0) * 0.08, y0 - sc.h * 0.045, sc.h * 0.035, days, D.LEMON, max(2, sc.h * 0.004))
    sc.layer(overlay(sc.w, sc.h, draw), 0, 0)
    # a caged thing reads as its cage: the figure the outline reads is the whole cage, frame and contents
    sc.mask.paste(255, (int(x0), int(y0), int(x1), int(y1)))  # the frame's line is drawn inside its box
    sc.mask.paste(255, (int(x0 - sc.h * 0.01), int(y1 - sc.h * 0.02), int(x1 + sc.h * 0.01), int(y1)))  # and its base


def fight(w, h, act):
    wide = w / h > 1.5
    floor = 0.66 if wide else 0.60
    if act == 1:
        sc = Screen(w, h, D.ground_block(w, h, floor))
        rim, rim_px = D.STRIP, max(2, h * 0.0022)
        hero = sc.figure(pic("char.player.idle"), 0.22, 0.98, rim=rim, rim_px=rim_px)
        m1 = sc.figure(pic("char.moth.idle"), 0.58 if wide else 0.54, 0.55, lift=0.42, rim=rim, rim_px=rim_px)
        m2 = sc.figure(pic("char.moth.attack"), 0.75 if wide else 0.70, 0.55, lift=0.25, rim=rim, rim_px=rim_px)
        cage(sc, 0.90 if wide else 0.895, 0.5, 1, rim=rim, rim_px=rim_px)
        over(sc, m1, "attack", 6)
        over(sc, m2, "buff", 2)
        under(sc, hero, 58, 72, [("block", "5")])
        under(sc, m1, 14, 20, [])
        under(sc, m2, 9, 20, [("net", "2")])
        bar(sc, "Act 1", "The Deep Cells", 0.3)
    elif act == 2:
        sc = Screen(w, h, D.ground_offices(w, h, floor))
        hero = sc.figure(pic("char.player.attack"), 0.26, 0.86)
        g1 = sc.figure(pic("char.security.idle"), 0.64, 0.84)
        g2 = sc.figure(pic("char.security.hit"), 0.82, 0.80)
        over(sc, g1, "net", 2)
        over(sc, g2, "attack", 8)
        under(sc, hero, 51, 72, [])
        under(sc, g1, 22, 30, [("block", "4")])
        under(sc, g2, 11, 30, [])
        bar(sc, "Act 2", "The Offices", 0.55)
    else:
        sc = Screen(w, h, D.ground_yard(w, h, floor))
        rim, rim_px = D.FLOOD, max(2, h * 0.0022)
        hero = sc.figure(pic("char.player.hit"), 0.24, 0.94, rim=rim, rim_px=rim_px)
        fw_ = sc.figure(pic("char.fence_walker.attack"), 0.62, 1.18, rim=rim, rim_px=rim_px)
        g = sc.figure(pic("char.security.idle"), 0.80, 0.80, rim=rim, rim_px=rim_px)
        over(sc, fw_, "attack", 12)
        over(sc, g, "net", 3)
        under(sc, hero, 33, 72, [("net", "1")])
        under(sc, fw_, 41, 48, [])
        under(sc, g, 30, 30, [("buff", "2")])
        bar(sc, "Act 3", "The Yard", 0.8)
    hand(sc)
    return sc


def run_screen(w, h):
    plan = {"doors": [(0.25, 0.14, "eyes", "shut"), (0.25, 0.86, "none", "passed"), (0.42, 0.86, "person", "reach"),
                      (0.58, 0.14, "eyes", "lamp"), (0.58, 0.86, "crate", "reach"), (0.75, 0.14, "eyes", "far"), (0.75, 0.86, "eyes", "far")],
            "at": 0.42}
    sc = Screen(w, h, D.fire_plan(w, h, plan))
    bar(sc, "Act 1", "The Deep Cells", 0.3)
    return sc


def home(w, h):
    wide = w / h > 1.5
    sc = Screen(w, h, D.ground_home(w, h, 0.66 if wide else 0.60))
    sc.figure(pic("char.player.idle"), 0.43, 0.98)
    sc.figure(pic("person.keeper"), 0.70, 0.76)
    bar(sc, "Act 1", "Home", 0.3)
    s = h * 0.05

    def services(c):
        y = h * (0.88 if wide else 0.86)
        for k, (kind, label) in enumerate((("bunk", "SLEEP"), ("book", "RUTH READS A PAGE"), ("cup", "VISIT NAN"))):
            x = w * (0.25 + k * 0.25)
            bw = s * 6.2
            c.rect(x - bw / 2, y - s * 0.75, x + bw / 2, y + s * 0.75, fill=D.AQUA, outline=D.INK, width=max(3, s * 0.07), r=s * 0.3)
            D.icon(c, kind, x - bw / 2 + s * 0.8, y, s * 0.9, D.INK)
            c.text(x + s * 0.35, y + s * 0.04, label, s * 0.55, D.INK, "mm")
            D.icon(c, "door", x + bw / 2 - s * 0.55, y, s * 0.7, D.TEAL_DEEP)
    sc.layer(overlay(w, h, services), 0, 0)
    return sc


def main():
    made = []
    for w, h in SIZES:
        for act in (1, 2, 3):
            made.append(fight(w, h, act).save(f"fight_act{act}"))
        made.append(run_screen(w, h).save("run"))
        made.append(home(w, h).save("home"))
    (OUT / "screens.json").write_text(json.dumps({"made": made, "sizes": SIZES}, indent=1) + "\n")
    print("\n".join(made))


if __name__ == "__main__":
    main()
