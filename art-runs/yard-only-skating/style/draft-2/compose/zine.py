"""The run between fights: a double page of the zine (story 6.1, B5.27-run-page), drawn in code.

The page is the screen. It is a hand-drawn map of Act 1's place, Holy Ground, in many inks by many skaters: the
city's streets in old pencil, its wall and gate in black ink, notes in blue biro and black marker, and Scuff's own
pen line in the skaters' rose on top. A glance says where she is and what is being chosen:

- where she is: a little drawing of her on her board, in her rose pen, at the stop she is on;
- the way taken: her pen line, solid, behind her;
- the ways open: every road ahead in dotted pencil, each stop on it drawn by its kind;
- the ways shut: a road she can no longer take is scribbled over in black; a road a party has closed has BUST across
  it; a spot the lord has lifted is a square hole cut in the page with a chain drawn up from it;
- every fight is drawn by its party's face over its spot's shape (stairs, rail, ledges, ramp, floor, gap), a hard
  fight big and ringed twice; a stash is an X, a rest a sleeping bag under DON'T, a shop a wheel;
- the boss at the far edge, drawn big by whoever saw it: the Pay Wagon, a strongbox on tracks with a cannon on top;
- the key along the bottom margin, in the game's plain words.

Rows run left to right as story 6.3 counts them (0 the shop, 1 the first fight, 1.5 home, 6 the midpoint, 10 the late
scene, 11 the rests, 12 the boss); the stops on them are a stand-in for the map T4 deals.
"""
import math
import random

from PIL import Image, ImageDraw

import frame as F

BIRO = (36, 70, 170)  # an old skater's blue biro: notes only
PENCIL = (120, 124, 132)


def dotted(d, a, b, u, col=PENCIL, step=14, r=2.6):
    (x0, y0), (x1, y1) = a, b
    n = max(1, int(math.hypot(x1 - x0, y1 - y0) / (step * u)))
    for i in range(n + 1):
        t = i / n
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        d.ellipse((x - r * u, y - r * u, x + r * u, y + r * u), fill=col)


def pen(d, a, b, u, seed):
    """Her pen line: solid rose, a little wobbly, drawn twice as a biro is."""
    pts = [a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + random.Random(seed).uniform(-6, 6) * u), b]
    d.line(F.wobble(pts, 1.5 * u, seed), fill=F.ROSE, width=max(2, round(7 * u)), joint="curve")


def strike(d, a, b, u, seed):
    """A road shut: its pencil dots struck through along its middle with a tight zigzag of black marker."""
    rnd = random.Random(seed)
    (x0, y0), (x1, y1) = a, b
    L = math.hypot(x1 - x0, y1 - y0) or 1
    nx, ny = -(y1 - y0) / L, (x1 - x0) / L
    pts = []
    for i in range(9):
        t = 0.3 + 0.4 * i / 8
        o = (9 if i % 2 else -9) * u + rnd.uniform(-2, 2) * u
        pts.append((x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o))
    d.line(pts, fill=F.INK, width=max(2, round(3.4 * u)), joint="curve")


def scribble(d, cx, cy, r, u, seed):
    """A stop shut: scribbled out in black marker."""
    rnd = random.Random(seed)
    pts = []
    for i in range(14):
        pts.append((cx - r + 2 * r * (i / 13) + rnd.uniform(-6, 6) * u, cy + (r * 0.7 if i % 2 else -r * 0.7) + rnd.uniform(-6, 6) * u))
    d.line(pts, fill=F.INK, width=max(2, round(5 * u)), joint="curve")


# ---- the faces of the parties, and the spots' shapes ------------------------------------------------------------

def face(d, party, cx, cy, r, u):
    w = max(1, round(2.6 * u))
    if party == "levy":  # a round steel pot over a tired face
        d.ellipse((cx - r * 0.55, cy - r * 0.35, cx + r * 0.55, cy + r * 0.75), fill=F.PAPER, outline=F.INK, width=w)
        d.pieslice((cx - r * 0.85, cy - r * 0.9, cx + r * 0.85, cy + r * 0.3), 180, 360, fill=F.SLATE, outline=F.INK, width=w)
        d.line([(cx - r, cy - r * 0.3), (cx + r, cy - r * 0.3)], fill=F.INK, width=w)
    elif party == "sisters":  # a tall starched headdress
        d.polygon([(cx - r * 0.95, cy - r * 0.2), (cx, cy - r * 1.1), (cx + r * 0.95, cy - r * 0.2)], fill=F.PAPER, outline=F.INK)
        d.line([(cx - r * 0.95, cy - r * 0.2), (cx, cy - r * 1.1), (cx + r * 0.95, cy - r * 0.2)], fill=F.INK, width=w)
        d.ellipse((cx - r * 0.45, cy - r * 0.35, cx + r * 0.45, cy + r * 0.7), fill=F.PAPER, outline=F.INK, width=w)
    elif party == "wrights":  # a pointed hood, the face in its dark
        d.polygon([(cx - r * 0.8, cy + r * 0.8), (cx, cy - r), (cx + r * 0.8, cy + r * 0.8)], fill=F.SLATE, outline=F.INK)
        d.ellipse((cx - r * 0.35, cy - r * 0.15, cx + r * 0.35, cy + r * 0.55), fill=F.INK)
    elif party == "knights":  # the Unbending: a bell helm, no face
        d.polygon([(cx - r * 0.75, cy + r * 0.75), (cx - r * 0.45, cy - r * 0.5), (cx, cy - r * 0.8), (cx + r * 0.45, cy - r * 0.5), (cx + r * 0.75, cy + r * 0.75)], fill=F.CONCRETE, outline=F.INK)
        d.line([(cx - r * 0.75, cy + r * 0.75), (cx + r * 0.75, cy + r * 0.75)], fill=F.INK, width=w)
    elif party == "provosts":  # a peaked cap
        d.ellipse((cx - r * 0.5, cy - r * 0.3, cx + r * 0.5, cy + r * 0.75), fill=F.PAPER, outline=F.INK, width=w)
        d.polygon([(cx - r * 0.7, cy - r * 0.2), (cx - r * 0.6, cy - r * 0.8), (cx + r * 0.6, cy - r * 0.8), (cx + r * 0.7, cy - r * 0.2)], fill=F.INK)
        d.line([(cx - r * 0.9, cy - r * 0.15), (cx + r * 0.3, cy - r * 0.15)], fill=F.INK, width=w * 2)
    elif party == "keepers":  # an Attendant: a skull in a plum cap
        d.ellipse((cx - r * 0.5, cy - r * 0.4, cx + r * 0.5, cy + r * 0.6), fill=F.CONCRETE, outline=F.INK, width=w)
        d.ellipse((cx - r * 0.3, cy - r * 0.05, cx - r * 0.08, cy + r * 0.2), fill=F.INK)
        d.ellipse((cx + r * 0.08, cy - r * 0.05, cx + r * 0.3, cy + r * 0.2), fill=F.INK)
        d.polygon([(cx - r * 0.55, cy - r * 0.3), (cx - r * 0.5, cy - r * 0.75), (cx + r * 0.5, cy - r * 0.75), (cx + r * 0.6, cy - r * 0.3)], fill=F.PLUM, outline=F.INK)
    if party in ("levy", "sisters", "provosts"):
        for s in (-1, 1):
            d.ellipse((cx + s * r * 0.2 - r * 0.06, cy + r * 0.1, cx + s * r * 0.2 + r * 0.06, cy + r * 0.22), fill=F.INK)


def spot(d, shape, cx, cy, r, u):
    w = max(1, round(3 * u))
    if shape == "stairs":
        pts = [(cx - r, cy - r * 0.4)]
        for k in range(4):
            x = cx - r + (k + 1) * r * 0.5
            pts += [(x, pts[-1][1]), (x, pts[-1][1] + r * 0.2)]
        d.line(pts, fill=F.INK, width=w)
    elif shape == "rail":
        d.line([(cx - r, cy - r * 0.3), (cx + r, cy + r * 0.2)], fill=F.INK, width=w + 1)
        for t in (0.2, 0.8):
            x = cx - r + 2 * r * t
            y = cy - r * 0.3 + r * 0.5 * t
            d.line([(x, y), (x, y + r * 0.4)], fill=F.INK, width=w)
    elif shape == "ledges":
        d.rectangle((cx - r * 0.9, cy - r * 0.15, cx - r * 0.1, cy + r * 0.3), outline=F.INK, width=w)
        d.rectangle((cx + r * 0.1, cy - r * 0.35, cx + r * 0.9, cy + r * 0.3), outline=F.INK, width=w)
    elif shape == "ramp":
        d.arc((cx - r * 0.2, cy - r * 1.2, cx + r * 1.8, cy + r * 0.3), 90, 180, fill=F.INK, width=w)
        d.line([(cx - r, cy + r * 0.3), (cx + r * 0.8, cy + r * 0.3)], fill=F.INK, width=w)
    elif shape == "floor":
        d.line([(cx - r, cy + r * 0.2), (cx + r, cy + r * 0.2)], fill=F.INK, width=w)
        for k in range(3):
            d.line([(cx - r * 0.6 + k * r * 0.5, cy + r * 0.05), (cx - r * 0.4 + k * r * 0.5, cy - r * 0.1)], fill=F.INK, width=max(1, w - 1))
    elif shape == "gap":
        d.rectangle((cx - r, cy - r * 0.1, cx - r * 0.3, cy + r * 0.35), outline=F.INK, width=w)
        d.rectangle((cx + r * 0.3, cy - r * 0.1, cx + r, cy + r * 0.35), outline=F.INK, width=w)


def ring(d, cx, cy, r, u, seed, twice=False):
    pts = [(cx + r * math.cos(a), cy + r * math.sin(a)) for a in [i * math.tau / 24 for i in range(25)]]
    d.polygon(F.wobble(pts[:-1], 1.4 * u, seed), fill=F.PAPER)
    d.line(F.wobble(pts, 1.4 * u, seed), fill=F.INK, width=max(2, round(3.4 * u)), joint="curve")
    if twice:
        R = r * 1.18
        p2 = [(cx + R * math.cos(a), cy + R * math.sin(a)) for a in [i * math.tau / 24 for i in range(25)]]
        d.line(F.wobble(p2, 2.0 * u, seed + 1), fill=F.INK, width=max(2, round(3.4 * u)), joint="curve")


def stop(d, kind, cx, cy, u, r, party=None, shape=None, seed=1):
    if kind in ("fight", "hard"):
        rr = r * (1.25 if kind == "hard" else 1.0)
        ring(d, cx, cy, rr, u, seed, twice=kind == "hard")
        face(d, party, cx, cy - rr * 0.12, rr * 0.62, u)
        spot(d, shape, cx, cy + rr * 1.55, rr * 0.55, u)
    elif kind == "stash":
        for s in (-1, 1):
            d.line([(cx - r * 0.7, cy - s * r * 0.7), (cx + r * 0.7, cy + s * r * 0.7)], fill=F.INK, width=max(3, round(9 * u)))
    elif kind == "rest":  # a sleeping bag under DON'T
        d.rounded_rectangle((cx - r * 0.9, cy - r * 0.2, cx + r * 0.9, cy + r * 0.45), radius=r * 0.3, fill=F.CYAN, outline=F.INK, width=max(1, round(3 * u)))
        d.ellipse((cx - r * 0.95, cy - r * 0.15, cx - r * 0.45, cy + r * 0.3), fill=F.PAPER, outline=F.INK, width=max(1, round(2 * u)))
        d.ellipse((cx - r * 0.3, cy - r * 0.95, cx + r * 0.05, cy - r * 0.62), fill=F.INK)
        F.text(d, (cx + r * 0.2, cy - r * 0.62), "DON'T", r * 0.42, F.INK, "hand", anchor="lm")
    elif kind == "shop":  # Wheels's cart: a wheel
        F.wheel_icon(d, cx, cy, r * 0.75, F.ROSE, max(2, round(3 * u)))
    elif kind == "home":  # the stash under the oldest rail: a rail on two posts and an X under it
        d.line([(cx - r, cy - r * 0.4), (cx + r, cy - r * 0.55)], fill=F.INK, width=max(2, round(6 * u)))
        for x in (cx - r * 0.7, cx + r * 0.7):
            d.line([(x, cy - r * 0.48), (x, cy + r * 0.5)], fill=F.INK, width=max(2, round(4 * u)))
        for s in (-1, 1):
            d.line([(cx - r * 0.3, cy - s * r * 0.3 + r * 0.15), (cx + r * 0.3, cy + s * r * 0.3 + r * 0.15)], fill=F.INK, width=max(2, round(5 * u)))
    elif kind == "lift":  # the midpoint, the Lift: a square going up on its chain
        d.rectangle((cx - r * 0.6, cy - r * 0.2, cx + r * 0.6, cy + r * 0.5), fill=F.PAPER_2, outline=F.INK, width=max(2, round(3 * u)))
        for x in (cx - r * 0.5, cx + r * 0.5):
            d.line([(x, cy - r * 0.2), (cx, cy - r * 1.2)], fill=F.INK, width=max(1, round(2.4 * u)))
        d.line([(cx, cy - r * 1.2), (cx, cy - r * 1.8)], fill=F.INK, width=max(1, round(2.4 * u)))
    elif kind == "gate":  # the late scene: the only gate out, a lancet arch
        d.polygon([(cx - r * 0.8, cy + r * 0.7), (cx - r * 0.8, cy - r * 0.2), (cx, cy - r), (cx + r * 0.8, cy - r * 0.2), (cx + r * 0.8, cy + r * 0.7)], fill=F.SLATE, outline=F.INK)
        d.polygon([(cx - r * 0.4, cy + r * 0.7), (cx - r * 0.4, cy), (cx, cy - r * 0.5), (cx + r * 0.4, cy), (cx + r * 0.4, cy + r * 0.7)], fill=F.PAPER)
    elif kind == "start":  # Wheels's shop: a shopfront with a board over the door
        d.rectangle((cx - r * 0.8, cy - r * 0.5, cx + r * 0.8, cy + r * 0.7), fill=F.PAPER, outline=F.INK, width=max(2, round(3 * u)))
        d.rectangle((cx - r * 0.25, cy + r * 0.05, cx + r * 0.25, cy + r * 0.7), fill=F.INK)
        d.rounded_rectangle((cx - r * 0.7, cy - r * 0.95, cx + r * 0.7, cy - r * 0.65), radius=r * 0.15, fill=F.ROSE, outline=F.INK, width=max(1, round(2 * u)))


def wagon(d, cx, cy, s, u):
    """The boss, drawn big: the Pay Wagon, a strongbox on tracks with a cannon on top."""
    w = max(2, round(4 * u))
    d.rounded_rectangle((cx - s, cy + s * 0.35, cx + s, cy + s * 0.75), radius=s * 0.2, fill=F.SLATE, outline=F.INK, width=w)
    for k in range(6):
        x = cx - s * 0.8 + k * s * 0.32
        d.ellipse((x - s * 0.12, cy + s * 0.43, x + s * 0.12, cy + s * 0.67), fill=F.PAPER, outline=F.INK, width=max(1, w - 1))
    d.rectangle((cx - s * 0.85, cy - s * 0.4, cx + s * 0.85, cy + s * 0.35), fill=F.mix(F.SLATE, F.PAPER, 0.35), outline=F.INK, width=w)
    for k in range(6):  # rivets and its plates, hatched on the shade side
        d.line([(cx + s * 0.4, cy - s * 0.3 + k * s * 0.11), (cx + s * 0.8, cy - s * 0.38 + k * s * 0.11)], fill=F.INK, width=max(1, w - 2))
    d.rectangle((cx - s * 0.25, cy - s * 0.18, cx + s * 0.1, cy + s * 0.2), fill=F.PAPER, outline=F.INK, width=w)  # the strongbox's lid
    d.ellipse((cx - s * 0.1, cy - s * 0.02, cx - s * 0.04, cy + s * 0.04), fill=F.INK)
    d.pieslice((cx - s * 0.4, cy - s * 0.75, cx + s * 0.4, cy - s * 0.05), 180, 360, fill=F.SLATE, outline=F.INK, width=w)
    d.line([(cx + s * 0.1, cy - s * 0.55), (cx + s * 1.15, cy - s * 0.85)], fill=F.INK, width=max(4, round(s * 0.16)))
    F.crack(d, cx - s * 0.75, cy - s * 0.3, cx - s * 0.3, cy + s * 0.3, u, seed=77)  # Velvet sold here


def doodle(d, cx, cy, s, u):
    """Where she is: Scuff on her board, in her rose pen."""
    w = max(2, round(4 * u))
    d.ellipse((cx - s * 0.18, cy - s * 1.25, cx + s * 0.18, cy - s * 0.9), outline=F.ROSE, width=w)
    for s_ in (-1, 1):
        d.line([(cx - s * 0.22, cy - s * 1.2), (cx - s * 0.32, cy - s * 1.3)], fill=F.ROSE, width=w)
    d.line([(cx, cy - s * 0.9), (cx + s * 0.05, cy - s * 0.35)], fill=F.ROSE, width=w)
    d.line([(cx - s * 0.45, cy - s * 0.75), (cx, cy - s * 0.7), (cx + s * 0.5, cy - s * 0.85)], fill=F.ROSE, width=w)
    d.line([(cx - s * 0.25, cy - s * 0.02), (cx + s * 0.05, cy - s * 0.35), (cx + s * 0.3, cy - s * 0.02)], fill=F.ROSE, width=w)
    d.line([(cx - s * 0.55, cy), (cx + s * 0.6, cy)], fill=F.ROSE, width=w + 1)
    for x in (cx - s * 0.35, cx + s * 0.4):
        d.ellipse((x - s * 0.08, cy + s * 0.02, x + s * 0.08, cy + s * 0.18), outline=F.ROSE, width=max(1, w - 1))


# The page's stops: (row, lane, kind, party, shape). Lanes are 0 to 3 top to bottom; -1 marks a stop every road
# crosses. A stand-in for T4's map, with the story's own names and parties (synthesis 7.1).
STOPS = {
    "shop": (0, -1, "start", None, None),
    "f1a": (1, 0, "fight", "levy", "stairs"),
    "f1b": (1, 1.5, "fight", "wrights", "stairs"),
    "f1c": (1, 3, "fight", "sisters", "stairs"),
    "home": (1.6, -1, "home", None, None),
    "r2a": (2.6, 0, "fight", "levy", "ledges"),
    "r2b": (2.6, 1, "fight", "sisters", "stairs"),
    "r2c": (2.6, 2, "fight", "wrights", "rail"),
    "r2d": (2.6, 3, "shop", None, None),
    "r3a": (3.6, 0, "fight", "provosts", "ramp"),
    "r3b": (3.6, 1, "fight", "sisters", "stairs"),
    "r3c": (3.6, 2.5, "stash", None, None),
    "r4a": (4.6, 0, "hard", "provosts", "ledges"),
    "r4b": (4.6, 1.5, "fight", "levy", "ramp"),
    "r4c": (4.6, 3, "fight", "wrights", "ledges"),
    "r5a": (5.6, 0.5, "hard", "knights", "stairs"),
    "r5b": (5.6, 2.5, "hard", "wrights", "rail"),
    "lift": (6.6, -1, "lift", None, None),
    "r7a": (7.6, 0, "fight", "keepers", "floor"),
    "r7b": (7.6, 1.5, "rest", None, None),
    "r7c": (7.6, 3, "fight", "levy", "rail"),
    "r8a": (8.6, 0.5, "fight", "keepers", "rail"),
    "r8b": (8.6, 2.5, "fight", "knights", "gap"),
    "r9a": (9.4, 1.5, "shop", None, None),
    "gate": (10.2, -1, "gate", None, None),
    "r11a": (11.0, 0.5, "rest", None, None),
    "r11b": (11.0, 2.5, "rest", None, None),
}
ROADS = [
    ("shop", "f1a"), ("shop", "f1b"), ("shop", "f1c"), ("f1a", "home"), ("f1b", "home"), ("f1c", "home"),
    ("home", "r2a"), ("home", "r2b"), ("home", "r2c"), ("home", "r2d"),
    ("r2a", "r3a"), ("r2b", "r3a"), ("r2b", "r3b"), ("r2c", "r3c"), ("r2d", "r3c"),
    ("r3a", "r4a"), ("r3a", "r4b"), ("r3b", "r4b"), ("r3c", "r4b"), ("r3c", "r4c"),
    ("r4a", "r5a"), ("r4b", "r5a"), ("r4b", "r5b"), ("r4c", "r5b"),
    ("r5a", "lift"), ("r5b", "lift"),
    ("lift", "r7a"), ("lift", "r7b"), ("lift", "r7c"),
    ("r7a", "r8a"), ("r7b", "r8a"), ("r7b", "r8b"), ("r7c", "r8b"),
    ("r8a", "r9a"), ("r8b", "r9a"), ("r8a", "gate"), ("r8b", "gate"), ("r9a", "gate"),
    ("gate", "r11a"), ("gate", "r11b"), ("r11a", "boss"), ("r11b", "boss"),
]
TAKEN = ["shop", "f1a", "home", "r2a", "r3a"]  # her pen line; she is at r3a
SHUT = {"f1b", "f1c", "r2b", "r2c", "r2d", "r3b", "r3c"}  # behind her: scribbled over
BUST = ("r7c", "r8b")  # a road a party has closed
LIFTED = "r4c"  # a spot the lord has lifted: a square hole with a chain


def draw_page(im, box, u, seed=9):
    x0, y0, x1, y1 = box
    d = ImageDraw.Draw(im)
    W, H = x1 - x0, y1 - y0
    # the double page: photocopied paper, a gutter down the middle, a margin's ruled line
    d.rectangle(box, fill=F.PAPER)
    mid = x0 + W / 2
    for k in range(10):
        d.line([(mid - k * 2.5 * u, y0), (mid - k * 2.5 * u, y1)], fill=F.mix(F.PAPER, F.PAPER_3, 1 - k / 10))
    d.line([(mid, y0), (mid, y1)], fill=F.PAPER_3, width=max(1, round(2 * u)))
    # the place, faint, in old pencil and grey ink: the city wall, the gate's towers, a few streets and stairs
    rnd = random.Random(seed)
    top, bot = y0 + H * 0.16, y0 + H * 0.80
    for k in range(9):
        y = top + (bot - top) * rnd.uniform(0, 1)
        d.line(F.wobble([(x0 + W * 0.02, y), (x0 + W * 0.3, y + rnd.uniform(-30, 30) * u), (x0 + W * 0.6, y + rnd.uniform(-30, 30) * u), (x0 + W * 0.86, y)], 4 * u, k), fill=F.PAPER_3, width=max(1, round(3 * u)))
    for k in range(5):  # faint spires along the top edge of the page
        sx = x0 + W * (0.08 + k * 0.17)
        d.line([(sx - 20 * u, top - 10 * u), (sx, top - 90 * u), (sx + 20 * u, top - 10 * u)], fill=F.PAPER_3, width=max(1, round(3 * u)))
    wall_x = x0 + W * 0.865
    d.line(F.wobble([(wall_x, y0 + H * 0.1), (wall_x, y0 + H * 0.86)], 3 * u, 3), fill=F.INK_2, width=max(2, round(6 * u)))
    # the title: cut letters, and the zine's page number in biro
    F.cut_letters(im, x0 + W * 0.03, y0 + H * 0.07, "HOLY GROUND", 52 * u, u, seed=12, inks=(F.PAPER, F.INK, F.ROSE, F.PAPER, F.COBALT_L))
    F.text(d, (x0 + W * 0.42, y0 + H * 0.075), "the city. get out through the gate.", 30 * u, BIRO, "hand", anchor="lm")
    F.text(d, (x1 - W * 0.03, y0 + H * 0.06), "p.1", 30 * u, BIRO, "hand", anchor="rm")
    # where each stop stands
    cols = x0 + W * 0.05, x0 + W * 0.80
    lanes = top + (bot - top) * 0.08, bot - (bot - top) * 0.12
    r = 40 * u

    def at(name):
        if name == "boss":
            return x0 + W * 0.915, (lanes[0] + lanes[1]) / 2
        row, lane, *_ = STOPS[name]
        x = cols[0] + (cols[1] - cols[0]) * row / 11.0
        y = (lanes[0] + lanes[1]) / 2 if lane < 0 else lanes[0] + (lanes[1] - lanes[0]) * lane / 3
        return x, y

    # roads first: dotted pencil open, her rose pen taken, black scribble shut
    taken = set(zip(TAKEN, TAKEN[1:]))
    for i, (a, b) in enumerate(ROADS):
        pa, pb = at(a), at(b)
        if (a, b) in taken:
            continue
        dotted(d, pa, pb, u)
        if a in SHUT or b in SHUT or (a in TAKEN and b not in TAKEN and a != TAKEN[-1]):
            strike(d, pa, pb, u, i)
        if (a, b) == BUST:
            mx_, my_ = (pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2
            F.text(d, (mx_, my_), "BUST", 40 * u, F.INK, "cut", anchor="mm", stroke=3 * u, stroke_fill=F.PAPER)
    for i, (a, b) in enumerate(zip(TAKEN, TAKEN[1:])):
        pen(d, at(a), at(b), u, i)
    # the stops
    for i, (name, (row, lane, kind, party, shape)) in enumerate(STOPS.items()):
        x, y = at(name)
        if name == LIFTED:  # a square hole cut in the page, a chain drawn up from it
            s = 54 * u
            d.rectangle((x - s, y - s, x + s, y + s), fill=F.mix(F.INK_2, F.COBALT, 0.3))
            d.line([(x - s, y - s), (x + s, y - s), (x + s, y + s)], fill=F.PAPER_3, width=max(1, round(3 * u)))
            for k in range(6):
                cy = y - s - 18 * u - k * 24 * u
                d.ellipse((x - 8 * u, cy - 12 * u, x + 8 * u, cy + 12 * u), outline=F.INK, width=max(1, round(3 * u)))
            continue
        stop(d, kind, x, y, u, r, party, shape, seed=i)
        if name in SHUT:
            scribble(d, x, y, r * 1.1, u, 100 + i)
    bx, by = at("boss")
    wagon(d, bx, by, min(120 * u, W * 0.042), u)
    F.text(d, (bx, by + 150 * u), "the Pay Wagon", 32 * u, F.INK, "hand", anchor="mm")
    # her, at the stop she is on
    hx, hy = at(TAKEN[-1])
    doodle(d, hx + 58 * u, hy - 40 * u, 74 * u, u)
    # old skaters' notes, each in its own ink; DON'T and a blot in a margin
    F.text(d, (at("r4b")[0] + 56 * u, at("r4b")[1] - 8 * u), "ring the bells!", 24 * u, BIRO, "hand", anchor="lm")
    F.text(d, (at("f1c")[0], at("f1c")[1] + 112 * u), "the Holy Stair", 24 * u, BIRO, "hand", anchor="mm")
    F.text(d, (at("r5a")[0], at("r5a")[1] + 112 * u), "they can't turn!!", 24 * u, F.INK, "hand", anchor="mm")
    F.text(d, (at("lift")[0], at("lift")[1] + 92 * u), "the lord lifts things", 24 * u, BIRO, "hand", anchor="mm")
    F.text(d, (at("gate")[0], at("gate")[1] + 70 * u), "the only gate", 24 * u, BIRO, "hand", anchor="mm")
    blot_x, blot_y = x0 + W * 0.60, y0 + H * 0.85
    pts = [(blot_x + 40 * u * math.cos(a) * rnd.uniform(0.6, 1.1), blot_y + 30 * u * math.sin(a) * rnd.uniform(0.6, 1.1)) for a in [i * math.pi / 8 for i in range(16)]]
    d.polygon(pts, fill=F.INK)
    F.text(d, (blot_x + 56 * u, blot_y), "DON'T", 40 * u, F.INK, "hand", anchor="lm")
    # the key along the bottom margin, in plain words
    ky = y1 - 52 * u
    kx = x0 + W * 0.04
    d.line([(x0 + W * 0.02, ky - 46 * u), (x1 - W * 0.02, ky - 46 * u)], fill=F.PAPER_3, width=max(1, round(2 * u)))
    for kind, word, party, shape in (("fight", "Fight", "levy", None), ("hard", "Hard fight", "knights", None), ("stash", "Stash", None, None), ("rest", "Rest", None, None), ("shop", "Shop", None, None), ("boss", "Boss", None, None)):
        if kind == "boss":
            d.rounded_rectangle((kx - 22 * u, ky - 10 * u, kx + 22 * u, ky + 14 * u), radius=6 * u, fill=F.SLATE, outline=F.INK, width=max(1, round(2.4 * u)))
            d.line([(kx, ky - 10 * u), (kx + 28 * u, ky - 24 * u)], fill=F.INK, width=max(2, round(5 * u)))
        elif kind in ("fight", "hard"):
            rr = 22 * u
            ring(d, kx, ky, rr * (1.25 if kind == "hard" else 1), u, 5, twice=kind == "hard")
            face(d, party, kx, ky - 2 * u, rr * 0.62, u)
        else:
            stop(d, kind, kx, ky, u, 26 * u)
        F.text(d, (kx + 44 * u, ky + 2 * u), word, 30 * u, F.INK, "type-bold", anchor="lm")
        kx += 88 * u + F.text_w(word, 30 * u, "type-bold") + 40 * u
    F.text(d, (x1 - W * 0.03, ky + 2 * u), "my line in pink. dots: still open. scribbled: gone.", 26 * u, F.ROSE_D, "hand", anchor="rm")
