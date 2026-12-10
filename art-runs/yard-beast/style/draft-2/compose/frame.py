"""This draft's drawn parts: the video's frame round every screen, the controls a player touches most, and the
marks people make by hand (the guards' grease pencil, his chalk). Drawn in code with Pillow; nothing is generated.

The kept style's tokens, glyphs, card and plate are imported from its own kit (art-runs/yard-beast/style/gloss/
compose/kit.py), not copied: this draft keeps the gloss look and adds only what the owner's words change.

- The frame is a video of the game's own, watched (LN18, LN24): a light title bar on top, the Route bar along the
  bottom, captions for what is said. No real site's name, mark, layout or type; no red, no scrubber, no viewfinder.
- End turn is a play triangle in his pink chalk on a slate-blue steel plate, and it says End turn (LN17, L61).
- Energy is three sticks of his chalk standing in a tin, with its count on the tin (L61).
- The dress jokes (LN25): 214 watching (the shelters), 1 like (Ruth), and "subscribed" counts what is in his cells.
  None is a resource or a control.
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

GLOSS = Path(__file__).resolve().parents[2] / "gloss" / "compose"
sys.path.insert(0, str(GLOSS))
from kit import *  # noqa: E402,F403  the kept style's tokens, glyphs, card, plate and intent
import kit as gloss_kit  # noqa: E402

CHALK_L = (248, 170, 222)  # the light inside a stroke of his chalk
GREASE = (40, 62, 92)  # the guards' grease pencil: a deep slate, never black
GREASE_RED = (206, 52, 64)  # the guards' red pencil: the ring round a Keter's cross, and nothing else
PRINT = (70, 96, 170)  # the plan's print: slate-blue lines on paper
PRINT_L = (190, 202, 230)
SHEET = (247, 246, 236)  # the plan's paper
CAPTION = (16, 58, 46)  # the caption box: the ink's own green, laid at 82%


# ---- hand marks ---------------------------------------------------------------------------------------------------

def _wobble(pts, amp, rnd, step):
    """A hand's line through pts: each straight run cut into short steps and nudged a little."""
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / step))
        for i in range(n):
            t = i / n
            out.append((x0 + (x1 - x0) * t + rnd.uniform(-amp, amp), y0 + (y1 - y0) * t + rnd.uniform(-amp, amp)))
    out.append((pts[-1][0] + rnd.uniform(-amp, amp), pts[-1][1] + rnd.uniform(-amp, amp)))
    return out


def grease(d, pts, w, col=GREASE, seed=0):
    """A grease-pencil stroke: soft, a little wobbly, laid twice."""
    rnd = random.Random(seed)
    for k in range(2):
        p = _wobble(pts, w * 0.18, rnd, w * 2.2)
        d.line(p, fill=col, width=max(1, int(w * (1.0 if k == 0 else 0.7))), joint="curve")


def grease_ring(d, cx, cy, r, w, col=GREASE_RED, seed=0):
    rnd = random.Random(seed)
    pts = []
    a0 = rnd.uniform(0, math.pi * 2)
    for i in range(40):  # a little more than once round, as a hand rings a thing
        a = a0 + math.pi * 2 * 1.08 * i / 39
        rr_ = r * (1 + rnd.uniform(-0.05, 0.05))
        pts.append((cx + rr_ * math.cos(a), cy + rr_ * 0.86 * math.sin(a)))
    d.line(pts, fill=col, width=max(1, int(w)), joint="curve")


def chalk(d, pts, w, seed=0, dashed=False):
    """His chalk: hot pink with a lighter core; dashed where it is a way he means to take, not one he has taken."""
    rnd = random.Random(seed)
    if dashed:
        seg = []
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            L = math.hypot(x1 - x0, y1 - y0)
            n = max(1, int(L / (w * 3.2)))
            for i in range(0, n, 2):
                t0, t1 = i / n, min(1, (i + 1) / n)
                seg.append(((x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0), (x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1)))
        for a, b in seg:
            d.line([a, b], fill=PINK, width=max(1, int(w * 0.8)))
        return
    p = _wobble(pts, w * 0.12, rnd, w * 2.0)
    d.line(p, fill=PINK, width=max(1, int(w)), joint="curve")
    d.line(_wobble(pts, w * 0.1, rnd, w * 2.0), fill=CHALK_L, width=max(1, int(w * 0.28)), joint="curve")


def chalk_tally(d, x, y, h, n, w, seed=0):
    rnd = random.Random(seed)
    gap = h * 0.32
    for i in range(n):
        if i % 5 == 4:
            chalk(d, [(x - 4 * gap - gap * 0.4, y + h * 0.72), (x - gap * 0.6, y + h * 0.2)], w, seed + i)
            x += gap * 0.9
        else:
            chalk(d, [(x, y), (x - h * 0.08 + rnd.uniform(-1, 1), y + h)], w, seed + i)
            x += gap
    return x


# ---- the guards' marks: one a kind of room, as the plan's key gives them (story 6.1) -------------------------------

KINDS = ("fight", "hard", "unknown", "stores", "rest", "shop", "boss")
KIND_WORD = {"fight": "Fight", "hard": "Hard fight", "unknown": "Unknown", "stores": "Stores", "rest": "Rest", "shop": "Shop", "boss": "Boss"}


def mark(d, kind, x, y, s, seed=0, col=GREASE):
    """A guard's mark in grease pencil, in a box of side s centred at (x, y)."""
    h, w = s / 2, max(2, s * 0.13)
    if kind in ("fight", "hard"):
        grease(d, [(x - h * .62, y - h * .62), (x + h * .62, y + h * .62)], w, col, seed)
        grease(d, [(x + h * .62, y - h * .62), (x - h * .62, y + h * .62)], w, col, seed + 1)
        if kind == "hard":
            grease_ring(d, x, y, h * 1.02, w * 0.95, GREASE_RED, seed + 2)
    elif kind == "unknown":
        f = gloss_kit.font(s * 1.05, "round")
        d.text((x, y + s * 0.04), "?", font=f, fill=col, anchor="mm")
    elif kind == "stores":  # a crate
        grease(d, [(x - h * .7, y - h * .55), (x + h * .7, y - h * .55), (x + h * .7, y + h * .6), (x - h * .7, y + h * .6), (x - h * .7, y - h * .55)], w, col, seed)
        grease(d, [(x - h * .7, y - h * .55), (x + h * .7, y + h * .6)], w * .8, col, seed + 1)
        grease(d, [(x + h * .7, y - h * .55), (x - h * .7, y + h * .6)], w * .8, col, seed + 2)
    elif kind == "rest":  # two bunks, one over the other
        for k, yy in enumerate((y - h * .42, y + h * .3)):
            grease(d, [(x - h * .75, yy), (x + h * .75, yy)], w, col, seed + k)
            grease(d, [(x - h * .62, yy - h * .02), (x - h * .62, yy - h * .26), (x - h * .3, yy - h * .26)], w * .7, col, seed + 5 + k)
        grease(d, [(x - h * .8, y - h * .75), (x - h * .8, y + h * .65)], w * .8, col, seed + 3)
        grease(d, [(x + h * .8, y - h * .75), (x + h * .8, y + h * .65)], w * .8, col, seed + 4)
    elif kind == "shop":  # the tray lift's hatch: a square in a square, and a tray going down
        grease(d, [(x - h * .75, y - h * .7), (x + h * .75, y - h * .7), (x + h * .75, y + h * .7), (x - h * .75, y + h * .7), (x - h * .75, y - h * .7)], w, col, seed)
        grease(d, [(x - h * .38, y - h * .34), (x + h * .38, y - h * .34), (x + h * .38, y + h * .3), (x - h * .38, y + h * .3), (x - h * .38, y - h * .34)], w * .7, col, seed + 1)
        grease(d, [(x, y - h * .18), (x, y + h * .52)], w * .7, col, seed + 2)
        grease(d, [(x - h * .2, y + h * .3), (x, y + h * .52), (x + h * .2, y + h * .3)], w * .7, col, seed + 3)
    elif kind == "boss":  # the stair up: three treads and an arrow
        grease(d, [(x - h * .8, y + h * .6), (x - h * .3, y + h * .6), (x - h * .3, y + h * .1), (x + h * .2, y + h * .1), (x + h * .2, y - h * .4), (x + h * .75, y - h * .4)], w, col, seed)
        grease(d, [(x + h * .45, y - h * .9), (x + h * .45, y - h * .45)], w * .7, col, seed + 1)
        grease(d, [(x + h * .25, y - h * .68), (x + h * .45, y - h * .92), (x + h * .65, y - h * .68)], w * .7, col, seed + 2)


# ---- dress ----------------------------------------------------------------------------------------------------------

def thumbs(d, x, y, s, col=INK):
    """A thumbs-up: a fist and a thumb. Anyone's (LN24)."""
    h = s / 2
    d.rounded_rectangle((x - h * .55, y - h * .1, x + h * .6, y + h * .85), radius=h * .2, fill=col)
    d.rounded_rectangle((x - h * .9, y - h * .05, x - h * .62, y + h * .85), radius=h * .1, fill=col)
    d.rounded_rectangle((x - h * .32, y - h * .95, x + h * .08, y + h * .05), radius=h * .2, fill=col)


def bell(d, x, y, s, col=INK):
    h = s / 2
    d.pieslice((x - h * .7, y - h * .85, x + h * .7, y + h * .55), 180, 360, fill=col)
    d.polygon([(x - h * .7, y - h * .15), (x + h * .7, y - h * .15), (x + h * .9, y + h * .5), (x - h * .9, y + h * .5)], fill=col)
    d.ellipse((x - h * .22, y + h * .5, x + h * .22, y + h * .9), fill=col)


def play_triangle(d, cx, cy, s, fill, outline=None, w=0):
    h = s / 2
    pts = [(cx - h * .62, cy - h * .78), (cx + h * .82, cy), (cx - h * .62, cy + h * .78)]
    d.polygon(pts, fill=fill)
    if outline:
        d.line(pts + [pts[0]], fill=outline, width=int(w), joint="curve")


def end_turn(d, box, u, seed=5):
    """End turn: a play triangle in his pink chalk on a slate-blue steel plate, with the words stencilled under it.
    It ends the turn and says so (LN17, built first as the owner gave it, 2026-12-10; LN24)."""
    x0, y0, x1, y1 = box
    rr(d, box, 10 * u, fill=DOOR, outline=INK, width=4 * u)
    rr(d, (x0 + 7 * u, y0 + 7 * u, x1 - 7 * u, y1 - 7 * u), 6 * u, outline=mix(DOOR, PAPER, .25), width=2 * u)
    for rx, ry in ((x0 + 14 * u, y0 + 14 * u), (x1 - 14 * u, y0 + 14 * u), (x0 + 14 * u, y1 - 14 * u), (x1 - 14 * u, y1 - 14 * u)):
        d.ellipse((rx - 4 * u, ry - 4 * u, rx + 4 * u, ry + 4 * u), fill=STEEL, outline=INK, width=max(1, int(1.5 * u)))
    th = (y1 - y0) * .62
    tx = x0 + (y1 - y0) * .55
    cy = (y0 + y1) / 2
    play_triangle(d, tx, cy, th, PINK)
    rnd = random.Random(seed)
    for i in range(7):  # the chalk's grain across the triangle
        yy = cy - th * .3 + i * th * .1
        d.line((tx - th * .28 + rnd.uniform(0, 3 * u), yy, tx + th * .22 - abs(yy - cy) * .9, yy), fill=CHALK_L, width=max(1, int(1.3 * u)))
    text(d, (tx + th * .55, cy + 3 * u), "End turn", 36 * u, PAPER)


def energy(im, d, cx, cy, u, have, of):
    """Energy: sticks of his chalk standing in a slate tin; a spent stick is a grey stub. Its count is on the tin."""
    tw, th = 104 * u, 66 * u
    tin = (cx - tw / 2, cy - th * .1, cx + tw / 2, cy + th * .9)
    sw, gap = 18 * u, 10 * u
    sx0 = cx - (of * sw + (of - 1) * gap) / 2
    for i in range(of):
        sx = sx0 + i * (sw + gap)
        live = i < have
        top = tin[1] - (52 if live else 10) * u
        rr(d, (sx, top, sx + sw, tin[1] + 10 * u), 5 * u, fill=PINK if live else STEEL, outline=INK, width=3 * u)
        if live:
            d.line((sx + sw * .3, top + 8 * u, sx + sw * .3, tin[1] - 2 * u), fill=CHALK_L, width=max(1, int(3 * u)))
    rr(d, tin, 9 * u, fill=DOOR_D, outline=INK, width=4 * u)
    text(d, (cx, (tin[1] + tin[3]) / 2 + 3 * u), f"{have}/{of}", 38 * u, PAPER, anchor="mm")


def caption(im, cx, y, u, who, said, max_w):
    """What is said, as the video's captions: who in small capitals, then the line. Laid on the ink's own green."""
    d = ImageDraw.Draw(im)
    f_who, f_said = gloss_kit.font(22 * u), gloss_kit.font(30 * u)
    who_s = f"{who.upper()}  " if who else ""
    ww = d.textlength(who_s, font=f_who)
    sw = d.textlength(said, font=f_said)
    w = min(max_w, ww + sw + 40 * u)
    h = 46 * u
    box = (cx - w / 2, y, cx + w / 2, y + h)
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle([int(v) for v in box], radius=int(8 * u), fill=CAPTION + (int(255 * .82),))
    im.paste(Image.alpha_composite(im.convert("RGBA"), layer).convert("RGB"))
    d = ImageDraw.Draw(im)
    x = box[0] + 20 * u
    if who_s:
        d.text((x, y + h / 2 + 2 * u), who_s, font=f_who, fill=CHALK_L if who == "The Beast" else TILE_L, anchor="lm")
        x += ww
    d.text((x, y + h / 2 + 2 * u), said, font=f_said, fill=PAPER, anchor="lm")
    return box


def arrow_up(d, x, y, s, col, w):
    h = s / 2
    d.line((x, y + h, x, y - h * .8), fill=col, width=int(w))
    d.line((x - h * .5, y - h * .3, x, y - h * .9, x + h * .5, y - h * .3), fill=col, width=int(w), joint="curve")


# ---- the video's bars ----------------------------------------------------------------------------------------------

def title_bar(im, d, W, u, act, place, hp, mx, money, relics, loose=0, watching=214, likes=1, subscribed=12, deck=14):
    """The video's own bar (story section 9, the Top bar's mark; LN18 built first as given, 2026-12-10): health,
    prize money, trophies, the act and the place as the video's chapter, the hard fights loose ahead, and the
    dress: who is watching, the likes, and the subscribed (what is in his cells). Then the deck, the plan, the menu."""
    h = 50 * u
    d.rectangle((0, 0, W, h), fill=PAPER)
    d.line((0, h, W, h), fill=INK, width=int(3 * u))
    glyph(d, "cross", 28 * u, h / 2, 22 * u, GREEN)
    text(d, (46 * u, h / 2 + 2 * u), f"{hp}/{mx}", 27 * u, INK)
    glyph(d, "coins", 146 * u, h / 2, 22 * u, STEEL_D)
    text(d, (164 * u, h / 2 + 2 * u), str(money), 27 * u, INK)
    x = 226 * u
    for r in relics:
        sp = r.copy()
        sp.thumbnail((int(36 * u), int(36 * u)), Image.LANCZOS)
        im.paste(sp, (int(x), int(h / 2 - sp.height / 2)), sp)
        x += 42 * u
    cx = W / 2
    text(d, (cx, h / 2 + 2 * u), f"{act}  ·  {place}", 26 * u, INK, anchor="mm")
    tw = d.textlength(f"{act}  ·  {place}", font=gloss_kit.font(26 * u))
    if loose:  # the hard fights left behind, climbing ahead of him: a chalk arrow and their count
        ax = cx + tw / 2 + 24 * u
        arrow_up(d, ax, h / 2, 24 * u, PINK, 4 * u)
        text(d, (ax + 14 * u, h / 2 + 2 * u), str(loose), 27 * u, INK)
    # the dress, never a resource and never a control
    rx = W - 190 * u
    items = [("eye", f"{watching} watching"), ("thumbs", str(likes)), ("bell", f"{subscribed} subscribed")]
    widths = [d.textlength(s, font=gloss_kit.font(22 * u)) for _, s in items]
    x = rx - sum(widths) - len(items) * 44 * u
    for (g, s), wdt in zip(items, widths):
        gx = x + 13 * u
        if g == "eye":
            glyph(d, "eye", gx, h / 2, 22 * u, STEEL_D)
        elif g == "thumbs":
            thumbs(d, gx, h / 2, 22 * u, STEEL_D)
        else:
            bell(d, gx, h / 2, 22 * u, STEEL_D)
        text(d, (gx + 18 * u, h / 2 + 2 * u), s, 22 * u, mix(INK, STEEL_D, .35))
        x += wdt + 44 * u
    glyph(d, "card", W - 160 * u, h / 2, 22 * u, INK)
    text(d, (W - 140 * u, h / 2 + 2 * u), str(deck), 27 * u, INK)
    glyph(d, "plan", W - 78 * u, h / 2, 22 * u, INK)
    glyph(d, "menu", W - 30 * u, h / 2, 20 * u, INK)
    return h


def route_bar(d, W, u, at, y0):
    """The Route bar, the second line of the video's own bar (story section 9, the Top bar's mark; draft-codex's rule):
    how far up the night he has got, in three parts for the acts. It is no clock and no scrubber: it moves when a room
    is entered or a seam is crossed, cannot be dragged and fires nothing. His part of it is chalk, and where he is is a
    chalk ring drawn on it, not a knob. `at` is a share of the whole night."""
    h = 30 * u
    d.rectangle((0, y0, W, y0 + h), fill=PAPER)
    d.line((0, y0 + h, W, y0 + h), fill=INK, width=int(3 * u))
    x0, x1 = 24 * u, W - 24 * u
    text(d, (x0, y0 + h / 2 + 2 * u), "Route", 20 * u, INK)
    bx0 = x0 + 62 * u
    parts = ("The Deep Cells", "The Offices", "The Yard")
    gap = 10 * u
    pw = (x1 - bx0 - 2 * gap) / 3
    ty = y0 + h * .5
    for i, name in enumerate(parts):
        px0 = bx0 + i * (pw + gap)
        rr(d, (px0, ty - 10 * u, px0 + pw, ty + 10 * u), 5 * u, fill=mix(STEEL, PAPER, .55), outline=mix(INK, STEEL, .5), width=max(1, int(1.5 * u)))
        text(d, (px0 + pw / 2, ty - 1 * u), name, 14 * u, mix(INK, STEEL_D, .2), anchor="mm")
        done = max(0.0, min(1.0, at * 3 - i))
        if done > 0:  # his part of the night: a stroke of chalk along the foot of the part
            chalk(d, [(px0 + 5 * u, ty + 6 * u), (px0 + 5 * u + (pw - 10 * u) * done, ty + 6 * u)], 4 * u, seed=11 + i)
    i = min(2, int(at * 3))
    hx = bx0 + i * (pw + gap) + 5 * u + (pw - 10 * u) * (at * 3 - i)
    d.ellipse((hx - 9 * u, ty - 4 * u, hx + 9 * u, ty + 14 * u), outline=PINK, width=int(3 * u))
    return h


def piles(d, W, H, u, draw_pile, discard):
    """The draw pile and the discard pile, in the bottom corners, as the kept style lays them."""
    glyph(d, "card", 44 * u, H - 44 * u, 34 * u, INK)
    text(d, (72 * u, H - 42 * u), str(draw_pile), 30 * u, INK)
    glyph(d, "card", W - 84 * u, H - 44 * u, 34 * u, INK)
    text(d, (W - 56 * u, H - 42 * u), str(discard), 30 * u, INK)
