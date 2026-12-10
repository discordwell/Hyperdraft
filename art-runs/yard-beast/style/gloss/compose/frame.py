"""The kept style's drawn parts, round every screen: the video's frame, the controls a player touches most, and the
marks people make by hand (the guards' grease pencil, his chalk). Drawn in code with Pillow; nothing is generated.

Every screen is his video as it is watched (LN18), on a video site of the game's own, which has no name (LN24):

- The picture sits in a player window: a rounded window on the site's paper page. Not a viewfinder: no corners, no
  dot, no battery, no grid of feeds.
- The video's own bar: the host's face, health, prize money, trophies, the hard fights loose ahead, the act and place
  as the video's chapter, the dress, the deck, the plan, the menu.
- The dress jokes (LN17, LN25), each true in the story: who is watching (the staff in the shelters), the likes (Ruth),
  and the subscribed (what is in his cells). None is a resource or a control.
- The Route bar under it: three plain steel parts, one an act, filled in his chalk. No clock, no knob, no red; it
  cannot be dragged and fires nothing.
- End turn is a play triangle in his pink chalk on a disc of the Site's riveted steel, and its label says End turn
  (LN17, LN24, L61).
- Energy is sticks of his chalk standing in a tin, its count on the tin (L61).
- What is said is the video's captions: who, then the line, under the bar and over the ceiling.
- His camera, set down in a fight and pointed at him (story 12).

LN18 (the owner, 2026-12-10, an example, built first as given): "You could make it look like a video and your
protagonist is the beast of [the video site]." LN17 (the owner, 2026-12-10, an example, built first as given): "You
could make the next turn button look like a [video site] play, with references to like and subscribe." The platform's
name is in brackets, as the bible keeps it: the names check would rightly stop it.
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import *  # noqa: E402,F403  the kept style's tokens, glyphs, card, plate and intent

BAR = 56  # the video's own bar, in interface units
ROUTE = 26  # the Route bar under it
TOP = BAR + ROUTE
INSET = 10  # the player window's margin on the site's page
RADIUS = 22
PLUM = (122, 74, 128)  # his fur, for the dress's thumb and the monitors' small picture of him
PLUM_L = (170, 128, 176)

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
    if dashed:  # dashes measured along the whole line, so a path of short legs is still plainly dashes
        on, off = w * 2.6, w * 2.2
        pos, draw = 0.0, True
        left = on
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            L = math.hypot(x1 - x0, y1 - y0)
            at = 0.0
            while at < L:
                step = min(left, L - at)
                if draw:
                    a = (x0 + (x1 - x0) * at / L, y0 + (y1 - y0) * at / L)
                    b = (x0 + (x1 - x0) * (at + step) / L, y0 + (y1 - y0) * (at + step) / L)
                    d.line([a, b], fill=PINK, width=max(1, int(w * 0.8)))
                at += step
                left -= step
                if left <= 1e-6:
                    draw = not draw
                    left = on if draw else off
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
        f = font(s * 1.05, "round")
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
    f_who, f_said = font(22 * u), font(30 * u)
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


def piles(d, W, H, u, draw_pile, discard):
    """The draw pile and the discard pile, in the bottom corners, as the kept style lays them."""
    glyph(d, "card", 44 * u, H - 44 * u, 34 * u, INK)
    text(d, (72 * u, H - 42 * u), str(draw_pile), 30 * u, INK)
    glyph(d, "card", W - 84 * u, H - 44 * u, 34 * u, INK)
    text(d, (W - 56 * u, H - 42 * u), str(discard), 30 * u, INK)


# ---- the host and the dress ----------------------------------------------------------------------------------------

def thumb(d, x, y, s, u):
    """His thumbs-up: a furry plum fist seen from the side, the thumb straight up with his chalk on its tip, and a cuff
    of fur at the wrist. Dress only (LN24: a thumbs-up is anyone's; LN25: the dress may joke)."""
    h = s / 2
    w = max(2, int(2.2 * u))
    d.rectangle((x - h * .95, y - h * .05, x - h * .45, y + h * .95), fill=PLUM_L, outline=INK, width=w)
    for k in range(3):
        fy = y + h * (.08 + k * .3)
        d.polygon([(x - h * .95, fy), (x - h * 1.18, fy + h * .13), (x - h * .95, fy + h * .26)], fill=PLUM_L, outline=INK)
    d.rounded_rectangle((x - h * .5, y - h * 1.05, x - h * .02, y + h * .25), radius=h * .24, fill=PLUM, outline=INK, width=w)
    d.rounded_rectangle((x - h * .46, y - h * 1.02, x - h * .06, y - h * .74), radius=h * .2, fill=PINK)
    d.rounded_rectangle((x - h * .5, y - h * .1, x + h * .45, y + h * .95), radius=h * .25, fill=PLUM, outline=INK, width=w)
    for k in range(4):
        fy = y - h * .1 + k * h * .262
        d.rounded_rectangle((x + h * .05, fy, x + h * .78, fy + h * .3), radius=h * .14, fill=PLUM, outline=INK, width=max(1, w * 3 // 4))


def head_of(sprite):
    """The Beast's face for the host's picture: the top of his idle, cut square."""
    sp = sprite.crop(sprite.getchannel("A").getbbox())
    side = int(sp.width * .52)
    x0 = int(sp.width * .27)
    y0 = int(sp.height * .13)
    return sp.crop((x0, y0, x0 + side, y0 + side))


def avatar(im, x, y, r, u, face):
    """The host's face in a ring of his pink: in the bar, and pinned on the plan where he is."""
    d = ImageDraw.Draw(im)
    d.ellipse((x - r, y - r, x + r, y + r), fill=TILE_L)
    f = face.resize((int(r * 2), int(r * 2)), Image.LANCZOS)
    m = Image.new("L", f.size, 0)
    ImageDraw.Draw(m).ellipse((0, 0, f.width - 1, f.height - 1), fill=255)
    im.paste(f, (int(x - r), int(y - r)), Image.composite(f.getchannel("A"), Image.new("L", f.size, 0), m))
    ImageDraw.Draw(im).ellipse((x - r, y - r, x + r, y + r), outline=PINK, width=max(2, int(3 * u)))


def hardmark(d, x, y, s, seed=5):
    """The guards' mark for a Hard fight, small: a grease cross ringed in their red."""
    mark(d, "hard", x, y, s, seed)


# ---- the video's own bar and its Route bar -------------------------------------------------------------------------

def videobar(im, W, u, *, act, place, hp, mx, money, relics, face, at, loose=0, watching=214, likes=1, subscribed=12, deck=14):
    """The video's own bar and the Route bar under it (story 9, the Top bar's mark). `at` is his share of the whole
    night. Returns the y under both.

    The dress is who is watching (the staff in the shelters), the likes (Ruth) and the subscribed (what is in his
    cells): each true in the story, none a resource or a control, and the count of who is watching never moves with
    danger. Its words are short and dark enough to read; the plain words for the rest ("Hard fights ahead", "Deck",
    "Plan") are tooltips, the client's (T7)."""
    d = ImageDraw.Draw(im)
    h = BAR * u
    narrow = W / u < 1700
    d.rectangle((0, 0, W, h), fill=PAPER)
    x = 16 * u
    avatar(im, x + 21 * u, h / 2, 21 * u, u, face)
    d = ImageDraw.Draw(im)
    x += 58 * u
    glyph(d, "cross", x + 10 * u, h / 2, 22 * u, GREEN)
    text(d, (x + 26 * u, h / 2 + 2 * u), f"{hp}/{mx}", 27 * u, INK)
    x += 26 * u + d.textlength(f"{hp}/{mx}", font=font(27 * u)) + 18 * u
    glyph(d, "coins", x + 10 * u, h / 2, 22 * u, STEEL_D)
    text(d, (x + 26 * u, h / 2 + 2 * u), str(money), 27 * u, INK)
    x += 26 * u + d.textlength(str(money), font=font(27 * u)) + 16 * u
    for r in relics:
        sp = r.copy()
        sp.thumbnail((int(36 * u), int(36 * u)), Image.LANCZOS)
        im.paste(sp, (int(x), int(h / 2 - sp.height / 2)), sp)
        x += 40 * u
    d = ImageDraw.Draw(im)
    if loose:  # the hard fights left behind, gone up ahead of him: the guards' mark, his chalk arrow, and the count
        x += 8 * u
        hardmark(d, x + 13 * u, h / 2 + 1 * u, 26 * u)
        arrow_up(d, x + 34 * u, h / 2, 24 * u, PINK, 4 * u)
        text(d, (x + 46 * u, h / 2 + 2 * u), str(loose), 27 * u, INK)
    chapter = place if narrow else f"{act}  ·  {place}"
    text(d, (W / 2 + (50 * u if narrow else 0), h / 2 + 2 * u), chapter, 26 * u, INK, anchor="mm")
    # the right: the menu, the plan, the deck, then the dress
    xr = W - 28 * u
    glyph(d, "menu", xr, h / 2, 20 * u, INK)
    xr -= 44 * u
    glyph(d, "plan", xr, h / 2, 22 * u, INK)
    xr -= 34 * u
    text(d, (xr, h / 2 + 2 * u), str(deck), 27 * u, INK, anchor="rm")
    xr -= d.textlength(str(deck), font=font(27 * u)) + 18 * u
    glyph(d, "card", xr, h / 2, 22 * u, INK)
    xr -= 28 * u
    d.line((xr, h * .25, xr, h * .75), fill=STEEL, width=int(2 * u))
    xr -= 16 * u
    dress = mix(INK, STEEL_D, .25)
    for kind, said in (("bell", f"{subscribed}" if narrow else f"{subscribed} subscribed"), ("thumb", str(likes)), ("eye", f"{watching}" if narrow else f"{watching} watching")):
        text(d, (xr, h / 2 + 2 * u), said, 24 * u, dress, anchor="rm")
        xr -= d.textlength(said, font=font(24 * u)) + 20 * u
        if kind == "bell":
            bell(d, xr, h / 2, 24 * u, dress)
        elif kind == "thumb":
            thumb(d, xr + 2 * u, h / 2 + 1 * u, 28 * u, u)
        else:
            glyph(d, "eye", xr, h / 2, 24 * u, dress)
        xr -= 34 * u
    # the Route bar: three plain steel parts, his chalk along them; where the chalk stops is where he is
    y0, y1 = h, h + ROUTE * u
    d.rectangle((0, y0, W, y1), fill=CREAM_L)
    d.line((0, y0, W, y0), fill=mix(INK, PAPER, .6), width=max(1, int(1.5 * u)))
    d.line((0, y1, W, y1), fill=INK, width=int(3 * u))
    text(d, (16 * u, (y0 + y1) / 2 + 2 * u), "Route", 19 * u, INK)
    tx0, tx1 = 84 * u, W - 18 * u
    gap = 14 * u
    part = (tx1 - tx0 - 2 * gap) / 3
    ty = (y0 + y1) / 2
    for k in range(3):
        px0 = tx0 + k * (part + gap)
        rr(d, (px0, ty - 6 * u, px0 + part, ty + 6 * u), 6 * u, fill=mix(STEEL, PAPER, .5), outline=mix(INK, PAPER, .4), width=max(1, int(1.5 * u)))
        done = max(0.0, min(1.0, at * 3 - k))
        if done > 0:
            chalk(d, [(px0 + 4 * u, ty), (px0 + 4 * u + (part - 8 * u) * done, ty)], 8 * u, seed=40 + k)
    return y1


def player_window(im, top, u, W, H):
    """The picture's window on the site's page: everything outside it is the page's paper, and one ink line holds it.
    A window round the picture, never a viewfinder over it (`look-4`)."""
    box = (INSET * u, top + INSET * .6 * u, W - INSET * u, H - INSET * u)
    m = Image.new("L", im.size, 255)
    ImageDraw.Draw(m).rounded_rectangle(box, radius=RADIUS * u, fill=0)
    im.paste(Image.new("RGB", im.size, PAPER), (0, 0), m)
    # a thin line at half the ink's weight: the window's sides run through the rows where figures stand, and a full
    # ink line there cost every fight a quarter of a point of its figure band
    ImageDraw.Draw(im).rounded_rectangle(box, radius=RADIUS * u, outline=mix(INK, PAPER, .5), width=max(1, int(2 * u)))
    return box


# ---- the controls a player touches most (LN17, L61) -----------------------------------------------------------------

def play_disc(im, cx, cy, r, u, label="End turn", seed=5):
    """The end-turn control: a play triangle in his pink chalk on a disc of the Site's slate-blue steel, riveted round
    its rim, and its words on a chip under it. LN17 (the owner, 2026-12-10, an example, built first as given): the
    next-turn button looks like a video's play. It says what it does (LN24): the label is End turn. Never a red
    rounded box with a white triangle: a round steel disc, and the triangle is chalk."""
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).ellipse((cx - r, cy - r + 6 * u, cx + r, cy + r + 6 * u), fill=255)
    glow(im, sh, mix(INK, FLOOR, .3), .35, 3 * u)
    d = ImageDraw.Draw(im)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=DOOR, outline=INK, width=int(5 * u))
    d.ellipse((cx - r * .86, cy - r * .86, cx + r * .86, cy + r * .86), outline=mix(DOOR, PAPER, .3), width=max(1, int(2 * u)))
    for k in range(8):  # rivets round the rim
        a = math.pi * 2 * k / 8 + math.pi / 8
        rx, ry = cx + r * .93 * math.cos(a), cy + r * .93 * math.sin(a)
        d.ellipse((rx - 3 * u, ry - 3 * u, rx + 3 * u, ry + 3 * u), fill=STEEL)
    s = r * 1.12
    tx = cx + r * .08
    play_triangle(d, tx, cy, s, PINK)
    rnd = random.Random(seed)
    for i in range(7):  # the chalk's grain across the triangle
        yy = cy - s * .3 + i * s * .1
        d.line((tx - s * .26 + rnd.uniform(0, 3 * u), yy, tx + s * .32 - abs(yy - cy) * 1.0, yy), fill=CHALK_L, width=max(1, int(1.3 * u)))
    tw = d.textlength(label, font=font(28 * u))
    rr(d, (cx - tw / 2 - 12 * u, cy + r + 8 * u, cx + tw / 2 + 12 * u, cy + r + 44 * u), 16 * u, fill=PAPER, outline=INK, width=2.5 * u)
    text(d, (cx, cy + r + 27 * u), label, 28 * u, INK, anchor="mm")


# ---- his camera, set down (story 5.4 and 12) -----------------------------------------------------------------------

def camera(im, x, y, s, u, flip=False):
    """His camera, set down on whatever is near and pointed at him: the Site's own cream bullet camera with a hood
    over a round slate-blue lens, standing on the stub of its steel wall bracket, a wire loose. (x, y) is the middle
    of its foot; s its length. It looks to screen-left unless flipped. Drawn in code: a prop of the room, not a
    figure, and never a control."""
    k = -1 if flip else 1
    d = ImageDraw.Draw(im)
    w = max(2, int(3 * u))
    bh = s * .40  # the body's height
    leg = s * .22
    by = y - leg - bh
    # the stub of bracket it stands on: a short post on a small plate, and a loose wire
    d.line((x + k * s * .06, y - leg * .5, x + k * s * .26, y - leg * .1, x + k * s * .30, y - leg * .9), fill=INK, width=max(1, w * 2 // 3), joint="curve")
    d.rectangle((x - s * .05, y - leg - 2 * u, x + s * .05, y - 4 * u), fill=STEEL, outline=INK, width=w)
    d.rounded_rectangle((x - s * .16, y - 7 * u, x + s * .16, y), radius=3 * u, fill=STEEL, outline=INK, width=w)
    # the body, its lens at the front, and the hood over the lens
    x0, x1 = x - s * .5, x + s * .5
    d.rounded_rectangle((x0, by, x1, by + bh), radius=bh * .45, fill=CREAM_L, outline=INK, width=w)
    front = x0 if k == 1 else x1
    lr = bh * .40
    lx = front + k * lr * .9
    d.ellipse((lx - lr, by + bh / 2 - lr, lx + lr, by + bh / 2 + lr), fill=DOOR_D, outline=INK, width=w)
    d.ellipse((lx - lr * .5, by + bh / 2 - lr * .55, lx - lr * .05, by + bh / 2 - lr * .1), fill=TILE_L)
    hx0, hx1 = sorted((front - k * s * .08, front + k * s * .62))
    d.rounded_rectangle((hx0, by - bh * .22, hx1, by + bh * .06), radius=bh * .1, fill=CREAM, outline=INK, width=w)
    gx = x - k * s * .30
    d.ellipse((gx - 4 * u, by + bh * .5 - 4 * u, gx + 4 * u, by + bh * .5 + 4 * u), fill=GREEN)  # its light: it is on
