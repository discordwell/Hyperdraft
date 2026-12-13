"""The run between fights: the zine's double page for Act 1 (B5.27-run-page; story 6.1 to 6.3), drawn in code.

A glance says where she is and what is being chosen:

- where she is: a small drawing of Scuff on her board, in her rose pen, at the stop she is on;
- the way taken: her rose pen line, solid;
- the ways open: dotted pencil, each stop drawn by its kind; the stops she can reach next are ringed in her pen;
- the ways shut: a stop behind her that she did not take is scribbled out; one road a party has closed has BUST
  across it; one spot the lord has lifted is a square hole with a chain drawn up from it;
- each fight: its party's face in an inked ring over its spot's shape; a hard fight is bigger and ringed twice;
- the place: the act's skyline along the top of the page in the place's own inks, and old pencil streets under it;
- the boss at the far edge, drawn big; the key along the bottom margin in plain words.

The page's old pencil is pale on purpose: the art check reads a line as an edge only where it is strong, and the
page's strong ink is kept for the stops, her line and the key. The stops are a stand-in for T4's map, with the
story's own parties and spots (story 7.1).
"""
import math
import random

from PIL import Image, ImageDraw

import frame as F

PENCIL = (206, 210, 212)  # old pencil on paper: seen, and too pale to read as an edge
ROWS = 13  # rows 0 to 12: the shop, the first fights, ... the boss (story 6.3)

# (row, lane, kind, face): lane 0 top, 1 middle, 2 bottom; a single stop of a row stands in the middle.
STOPS = [
    (0, 1, "shop", None),
    (1, 0, "fight", "pot"), (1, 1, "fight", "hood"), (1, 2, "fight", "veil"),
    (2, 1, "stash", None),
    (3, 0, "fight", "pot"), (3, 1, "fight", "cap"), (3, 2, "rest", None),
    (4, 0, "hard", "bell"), (4, 1, "shop", None), (4, 2, "fight", "hood"),
    (5, 0, "fight", "veil"), (5, 1, "fight", "pot"), (5, 2, "hard", "cap"),
    (6, 1, "lift", None),
    (7, 0, "rest", None), (7, 1, "fight", "skull"), (7, 2, "fight", "pot"),
    (8, 0, "fight", "hood"), (8, 1, "hole", None), (8, 2, "stash", None),
    (9, 0, "fight", "veil"), (9, 1, "shop", None), (9, 2, "hard", "bell"),
    (10, 1, "gate", None),
    (11, 0, "rest", None), (11, 1, "rest", None), (11, 2, "rest", None),
    (12, 1, "boss", None),
]
TAKEN = [(0, 1), (1, 0), (2, 1), (3, 0), (4, 0)]  # her line: the shop, Boots on the Stair, the stash, a fight, The Unbending
NEXT = [(5, 0), (5, 1)]  # what she can reach from where she is
BUST = ((7, 2), (8, 2))  # a road a party has closed


def face(d, kind, cx, cy, r, u):
    """A party's face in its ring: a few strokes each, the party's own cue."""
    w = max(1, round(2 * u))
    if kind == "pot":  # the Levy: a pot helmet over a thin face
        d.pieslice((cx - r * 0.75, cy - r * 0.8, cx + r * 0.75, cy + r * 0.3), 180, 360, fill=F.PAPER_3, outline=F.INK, width=w)
        d.line([(cx - r * 0.85, cy - r * 0.25), (cx + r * 0.85, cy - r * 0.25)], fill=F.INK, width=w)
        d.arc((cx - r * 0.3, cy - r * 0.1, cx + r * 0.3, cy + r * 0.5), 20, 160, fill=F.INK, width=w)
    elif kind == "bell":  # the Unbending: a bell helm with no face
        d.polygon([(cx - r * 0.35, cy - r * 0.7), (cx + r * 0.35, cy - r * 0.7), (cx + r * 0.75, cy + r * 0.55), (cx - r * 0.75, cy + r * 0.55)], fill=F.VERDIGRIS, outline=F.INK)
        d.ellipse((cx - r * 0.12, cy - r * 0.95, cx + r * 0.12, cy - r * 0.7), outline=F.INK, width=w)
    elif kind == "veil":  # the Sisters of the Stair: a tall starched headdress
        d.polygon([(cx, cy - r * 0.9), (cx + r * 0.7, cy + r * 0.5), (cx - r * 0.7, cy + r * 0.5)], fill=F.PAPER, outline=F.INK)
        d.ellipse((cx - r * 0.25, cy + r * 0.0, cx + r * 0.25, cy + r * 0.5), fill=F.PAPER_2, outline=F.INK, width=w)
    elif kind == "hood":  # the Wrights: a pointed hood, the face dark
        d.polygon([(cx, cy - r * 0.9), (cx + r * 0.65, cy + r * 0.6), (cx - r * 0.65, cy + r * 0.6)], fill=F.PAPER_3, outline=F.INK)
        d.ellipse((cx - r * 0.25, cy - r * 0.05, cx + r * 0.25, cy + r * 0.5), fill=F.INK)
    elif kind == "cap":  # the Provosts: a plain peaked cap
        d.rectangle((cx - r * 0.6, cy - r * 0.6, cx + r * 0.6, cy - r * 0.15), fill=F.INK)
        d.line([(cx - r * 0.85, cy - r * 0.1), (cx + r * 0.85, cy - r * 0.1)], fill=F.INK, width=max(2, round(3 * u)))
        d.arc((cx - r * 0.35, cy - r * 0.1, cx + r * 0.35, cy + r * 0.6), 20, 160, fill=F.INK, width=w)
    elif kind == "skull":  # the Attendants: a metal skull under a plum cap
        d.ellipse((cx - r * 0.5, cy - r * 0.35, cx + r * 0.5, cy + r * 0.65), fill=F.PAPER_3, outline=F.INK, width=w)
        d.rectangle((cx - r * 0.6, cy - r * 0.75, cx + r * 0.6, cy - r * 0.3), fill=F.PLUM, outline=F.INK)
        for k in (-1, 1):
            d.ellipse((cx + k * r * 0.22 - r * 0.1, cy + r * 0.02, cx + k * r * 0.22 + r * 0.1, cy + r * 0.22), fill=F.INK)


def scribble(d, cx, cy, r, u, seed):
    rnd = random.Random(seed)
    pts = [(cx + rnd.uniform(-r, r), cy + (-r if i % 2 else r) * rnd.uniform(0.7, 1)) for i in range(9)]
    pts.sort(key=lambda p: p[0])
    d.line(pts, fill=F.INK, width=max(2, round(3.4 * u)), joint="curve")


def dotted(d, a, b, u, fill):
    n = max(2, int(math.dist(a, b) / (13 * u)))
    for i in range(1, n):
        t = i / n
        x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
        d.ellipse((x - 1.7 * u, y - 1.7 * u, x + 1.7 * u, y + 1.7 * u), fill=fill)


def skyline(d, x0, x1, y, h, u, seed=4):
    """The act's place along the top of the page, in the place's own inks: cobalt haze, towers with verdigris caps and
    lemon windows, a searchlight of bare paper."""
    rnd = random.Random(seed)
    d.rectangle((x0, y - h, x1, y), fill=F.COBALT)
    for k in (0.22, 0.61):
        d.polygon([(x0 + (x1 - x0) * k, y), (x0 + (x1 - x0) * (k + 0.1), y - h), (x0 + (x1 - x0) * (k + 0.14), y - h)], fill=F.PAPER)
    x = x0 + 4 * u
    while x < x1 - 30 * u:
        w = rnd.uniform(18, 40) * u
        t = rnd.uniform(0.45, 0.95) * h
        d.rectangle((x, y - t * 0.6, x + w, y), fill=F.PAPER_2, outline=F.INK_2)
        d.polygon([(x - 2 * u, y - t * 0.6), (x + w / 2, y - t), (x + w + 2 * u, y - t * 0.6)], fill=F.VERDIGRIS, outline=F.INK_2)
        if rnd.random() < 0.8:
            ww = w * 0.34
            d.rectangle((x + w / 2 - ww / 2, y - t * 0.5, x + w / 2 + ww / 2, y - t * 0.14), fill=F.LEMON)
        x += w + rnd.uniform(3, 12) * u
    d.line([(x0, y), (x1, y)], fill=F.INK, width=max(1, round(2.4 * u)))


def page(W, H, u):
    im = Image.new("RGB", (W, H), F.PAPER)
    d = ImageDraw.Draw(im)
    top = 78 * u
    left, right = 54 * u, W - 54 * u
    bottom = H - 86 * u
    # the gutter, and old pencil streets
    d.rectangle((W / 2 - 3 * u, top, W / 2 + 3 * u, bottom + 20 * u), fill=F.PAPER_2)
    rnd = random.Random(9)
    for k in range(7):
        y = top + 150 * u + (bottom - top - 190 * u) * k / 6 + rnd.uniform(-8, 8) * u
        d.line(F.wobble([(left, y), (W * 0.3, y + rnd.uniform(-14, 14) * u), (W * 0.7, y + rnd.uniform(-14, 14) * u), (right, y)], 3 * u, k), fill=PENCIL, width=max(1, round(2 * u)))
    skyline(d, left + 330 * u, right, top + 112 * u, 96 * u, u)
    F.cut_letters(im, left, top + 44 * u, "HOLY GROUND", 40 * u, u, seed=5, inks=(F.PAPER, F.ROSE, F.PAPER, F.CYAN, F.PAPER, F.LEMON))
    F.text(d, (left, top + 96 * u), "the city. get out through the gate.", 20 * u, F.COBALT, "hand")

    y0, y1 = top + 190 * u, bottom - 70 * u
    xs = [left + 40 * u + (right - left - 150 * u) * r / (ROWS - 1) for r in range(ROWS)]

    def at(row, lane):
        singles = sum(1 for s in STOPS if s[0] == row) == 1
        return (xs[row], (y0 + y1) / 2 if singles else y0 + (y1 - y0) * lane / 2)

    by_row = {}
    for s in STOPS:
        by_row.setdefault(s[0], []).append(s)
    taken = set(TAKEN)
    here = TAKEN[-1]
    # roads: from every stop to the stops of the next row no more than one lane away
    for row in range(ROWS - 1):
        for a in by_row[row]:
            for b in by_row[row + 1]:
                one_a, one_b = len(by_row[row]) == 1, len(by_row[row + 1]) == 1
                if not (one_a or one_b or abs(a[1] - b[1]) <= 1):
                    continue
                pa, pb = at(a[0], a[1]), at(b[0], b[1])
                ka, kb = (a[0], a[1]), (b[0], b[1])
                if ka in taken and kb in taken:
                    continue
                if row < here[0] or (row == here[0] and ka != here):
                    d.line([pa, pb], fill=PENCIL, width=max(1, round(2 * u)))  # a road behind her, or one she left: faint
                else:
                    dotted(d, pa, pb, u, F.INK_2)
                if (ka, kb) == BUST:
                    mx, my = (pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2
                    F.text(d, (mx, my), "BUST", 30 * u, F.INK, "cut", anchor="mm")
    # her line
    line = [at(*k) for k in TAKEN]
    d.line(line, fill=F.ROSE, width=max(3, round(6 * u)), joint="curve")
    # the stops
    for row, lane, kind, who in STOPS:
        cx, cy = at(row, lane)
        key = (row, lane)
        r = 24 * u
        gone = row <= here[0] and key not in taken
        if gone:
            scribble(d, cx, cy, r, u, row * 7 + lane)
            continue
        if key in NEXT:
            d.ellipse((cx - r * 1.75, cy - r * 1.75, cx + r * 1.75, cy + r * 1.75), outline=F.ROSE, width=max(2, round(4 * u)))
        if kind in ("fight", "hard"):
            rr = r * (1.3 if kind == "hard" else 1)
            d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=F.PAPER, outline=F.INK, width=max(2, round(3 * u)))
            if kind == "hard":
                d.ellipse((cx - rr * 1.22, cy - rr * 1.22, cx + rr * 1.22, cy + rr * 1.22), outline=F.INK, width=max(1, round(2 * u)))
            face(d, who, cx, cy, rr * 0.8, u)
        elif kind == "stash":
            for sgn in (-1, 1):
                d.line([(cx - r * 0.7, cy - sgn * r * 0.7), (cx + r * 0.7, cy + sgn * r * 0.7)], fill=F.INK, width=max(3, round(6 * u)))
        elif kind == "rest":
            d.rounded_rectangle((cx - r * 1.1, cy - r * 0.42, cx + r * 1.1, cy + r * 0.42), radius=r * 0.4, fill=F.CYAN, outline=F.INK, width=max(1, round(2.4 * u)))
            d.ellipse((cx - r * 1.3, cy - r * 0.34, cx - r * 0.62, cy + r * 0.34), fill=F.PAPER, outline=F.INK, width=max(1, round(2 * u)))
        elif kind == "shop":
            F.wheel_icon(d, cx, cy, r * 0.9, F.ROSE, max(2, round(3 * u)))
        elif kind == "lift":  # the square going up on its chain: the scene every road crosses
            d.rectangle((cx - r * 0.9, cy - r * 0.5, cx + r * 0.9, cy + r * 0.5), fill=F.PAPER_2, outline=F.INK, width=max(2, round(3 * u)))
            for k in range(5):
                d.ellipse((cx - 4 * u, cy - r * 0.5 - (k + 1) * 13 * u, cx + 4 * u, cy - r * 0.5 - (k + 1) * 13 * u + 10 * u), outline=F.INK, width=max(1, round(2 * u)))
            F.text(d, (cx, cy + r * 1.7), "the lord lifts things", 16 * u, F.COBALT, "hand", anchor="mm")
        elif kind == "hole":  # a spot the lord has lifted: a square hole in the page, its chain drawn up
            d.rectangle((cx - r, cy - r, cx + r, cy + r), fill=F.INK_2, outline=F.INK, width=max(2, round(3 * u)))
            for k in range(4):
                d.ellipse((cx - 4 * u, cy - r - (k + 1) * 13 * u, cx + 4 * u, cy - r - (k + 1) * 13 * u + 10 * u), outline=F.INK, width=max(1, round(2 * u)))
        elif kind == "gate":
            d.polygon([(cx - r * 0.8, cy + r * 0.8), (cx - r * 0.8, cy - r * 0.2), (cx, cy - r), (cx + r * 0.8, cy - r * 0.2), (cx + r * 0.8, cy + r * 0.8)], fill=F.PAPER_3, outline=F.INK)
            d.rectangle((cx - r * 0.3, cy + r * 0.1, cx + r * 0.3, cy + r * 0.8), fill=F.PAPER)
            F.text(d, (cx, cy + r * 1.35), "the only gate", 16 * u, F.COBALT, "hand", anchor="mm")
        elif kind == "boss":  # the Pay Wagon, drawn big by whoever saw it: a strongbox on tracks, a crack in its armour
            bw, bh = 70 * u, 44 * u
            d.rectangle((cx - bw, cy - bh, cx + bw, cy + bh), fill=F.PAPER_3, outline=F.INK, width=max(2, round(4 * u)))
            d.rectangle((cx - bw * 0.2, cy - bh * 0.3, cx + bw * 0.2, cy + bh * 0.3), fill=F.PAPER, outline=F.INK, width=max(2, round(3 * u)))
            d.line([(cx - bw * 0.2, cy - bh * 1.35), (cx - bw * 1.25, cy - bh * 1.7)], fill=F.INK, width=max(4, round(9 * u)))
            d.pieslice((cx - bw * 0.55, cy - bh * 1.6, cx + bw * 0.15, cy - bh * 0.4), 180, 360, fill=F.PAPER_3, outline=F.INK, width=max(2, round(3 * u)))
            for k in range(5):
                wx = cx - bw * 0.82 + k * bw * 0.41
                d.ellipse((wx - 11 * u, cy + bh - 2 * u, wx + 11 * u, cy + bh + 20 * u), fill=F.PAPER, outline=F.INK, width=max(2, round(3 * u)))
            F.crack(d, cx + bw * 0.35, cy - bh * 0.8, cx + bw * 0.8, cy + bh * 0.7, u, seed=3)
            F.text(d, (cx, cy + bh + 50 * u), "the Pay Wagon", 22 * u, F.INK, "hand", anchor="mm")
    # where she is: a small drawing of her on her board, in her pen
    cx, cy = at(*here)
    hx, hy = cx, cy - 58 * u
    w = max(2, round(3.4 * u))
    d.ellipse((hx - 9 * u, hy - 36 * u, hx + 9 * u, hy - 18 * u), outline=F.ROSE, width=w)
    d.line([(hx, hy - 18 * u), (hx, hy + 2 * u), (hx - 10 * u, hy + 16 * u)], fill=F.ROSE, width=w)
    d.line([(hx, hy + 2 * u), (hx + 10 * u, hy + 16 * u)], fill=F.ROSE, width=w)
    d.line([(hx - 16 * u, hy - 14 * u), (hx, hy - 8 * u), (hx + 16 * u, hy - 16 * u)], fill=F.ROSE, width=w)
    d.line([(hx - 20 * u, hy + 18 * u), (hx + 20 * u, hy + 18 * u)], fill=F.ROSE, width=max(3, round(5 * u)))
    for k in (-1, 1):
        d.ellipse((hx + k * 12 * u - 4 * u, hy + 20 * u, hx + k * 12 * u + 4 * u, hy + 28 * u), outline=F.ROSE, width=w)
    # notes in other skaters' hands; the gods' blot
    nx, ny = at(4, 0)
    F.text(d, (nx, ny + 52 * u), "they can't turn!!", 17 * u, F.INK, "hand", anchor="mm")
    sx, sy = at(1, 0)
    F.text(d, (sx, sy + 44 * u), "the Holy Stair", 16 * u, F.COBALT, "hand", anchor="mm")
    rx, ry = at(9, 2)
    F.text(d, (rx, ry - 50 * u), "ring the bells!", 16 * u, F.COBALT, "hand", anchor="mm")
    bx, by = at(9, 1)[0], y1 + 44 * u
    d.polygon(F.wobble([(bx - 26 * u, by - 12 * u), (bx + 4 * u, by - 20 * u), (bx + 28 * u, by - 4 * u), (bx + 14 * u, by + 18 * u), (bx - 20 * u, by + 14 * u)], 4 * u, 8), fill=F.INK)
    F.text(d, (bx + 44 * u, by), "DON'T", 30 * u, F.UV, "cut", anchor="lm")
    # the key, in the game's own plain words
    ky = H - 44 * u
    d.line([(left, ky - 30 * u), (right, ky - 30 * u)], fill=PENCIL, width=max(1, round(2 * u)))
    x = left
    for word, kind in (("Fight", "fight"), ("Hard fight", "hard"), ("Stash", "stash"), ("Rest", "rest"), ("Shop", "shop"), ("Boss", "boss")):
        r = 13 * u
        cx = x + 16 * u
        if kind in ("fight", "hard"):
            d.ellipse((cx - r, ky - r, cx + r, ky + r), fill=F.PAPER, outline=F.INK, width=max(1, round(2.4 * u)))
            if kind == "hard":
                d.ellipse((cx - r * 1.3, ky - r * 1.3, cx + r * 1.3, ky + r * 1.3), outline=F.INK, width=max(1, round(1.6 * u)))
        elif kind == "stash":
            for sgn in (-1, 1):
                d.line([(cx - r * 0.8, ky - sgn * r * 0.8), (cx + r * 0.8, ky + sgn * r * 0.8)], fill=F.INK, width=max(2, round(4 * u)))
        elif kind == "rest":
            d.rounded_rectangle((cx - r * 1.2, ky - r * 0.5, cx + r * 1.2, ky + r * 0.5), radius=r * 0.4, fill=F.CYAN, outline=F.INK, width=max(1, round(2 * u)))
        elif kind == "shop":
            F.wheel_icon(d, cx, ky, r, F.ROSE, max(1, round(2.4 * u)))
        else:
            d.rectangle((cx - r * 1.2, ky - r * 0.7, cx + r * 1.2, ky + r * 0.7), fill=F.PAPER_3, outline=F.INK, width=max(1, round(2.4 * u)))
        F.text(d, (x + 40 * u, ky + 1 * u), word, 22 * u, F.INK, "type-bold", anchor="lm")
        x += 40 * u + F.text_w(word, 22 * u, "type-bold") + 34 * u
    F.text(d, (right, ky + 1 * u), "my line in pink. dots: still open. scribbled: gone.", 17 * u, F.ROSE_D, "hand", anchor="rm")
    F.run_bar(im, W, u, "Act 1", "Holy Ground", 52, 70, 4, 1, (), 0, 14)
    return im
