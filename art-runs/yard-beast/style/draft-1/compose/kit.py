"""Style draft-1 (*On Air*): tokens, glyphs and the fight's interface, drawn in code with Pillow.

Carried from the kept style `gloss` (art-runs/yard-beast/style/gloss/compose/kit.py, 2026-12-10) with its tokens,
glyphs, plate, intent, chip and card unchanged; this draft adds the tokens of the video frame and the floor plan
(frame.py, plan.py). Nothing here is generated. The Beast's pink goes only on his things: chalk marks, cage tags, a
rare card's tag, his route, the play triangle he presses.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SS = 2  # every frame is drawn at twice its size and reduced, for clean edges

# ---- tokens ---------------------------------------------------------------------------------------------------------
INK = (22, 66, 52)  # the one ink line: deep bottle green
PINK = (226, 58, 174)  # the Beast's colour: hot magenta pink
PAPER = (250, 250, 242)
CREAM = (244, 234, 190)  # cream tile and paint: a pale yellow
CREAM_L = (248, 242, 214)
WALL = (150, 205, 170)  # institutional green gloss paint
WALL_D = (120, 184, 146)
TILE = (126, 208, 206)  # pool-tile cyan
TILE_L = (160, 222, 216)
FLOOR = (136, 160, 200)  # blue-grey concrete
FLOOR_L = (158, 180, 214)
DOOR = (86, 106, 182)  # slate-blue steel
DOOR_D = (58, 76, 150)
DEEP = (24, 64, 50)  # the Deep Cells' dark, never black
CEIL = (70, 128, 104)
CARPET = (126, 150, 196)
SAGE = (136, 186, 150)
NIGHT = (34, 40, 112)
NIGHT_L = (58, 74, 160)
DUSK = (104, 76, 176)  # the Yard's sky at the hill's edge: the town's glow, a blue-violet
CONCRETE = (84, 110, 160)  # wet concrete: slate blue
POOL = (150, 214, 220)  # where the floodlight lies on it
HEDGE = (44, 112, 82)
LEMON = (244, 226, 90)  # the Site's hazard yellow: stripes and caution lines only
STEEL = (184, 196, 192)
STEEL_D = (126, 142, 138)
LILAC = (200, 180, 226)
LILAC_D = (150, 128, 190)
TEAL = (30, 120, 110)
GREEN = (60, 160, 110)
LAMP = (214, 70, 70)  # the plan's red lamp over a worse door: one small dot
# ---- draft-1's own tokens: his fur for the drawn thumbs-up, the guards' grease pencil, the plan's print and paper
PLUM = (104, 58, 116)  # his fur, as painted
PLUM_L = (150, 104, 160)
LILAC_G = (196, 182, 206)  # his palms
GREASE = (36, 46, 98)  # the guards' grease pencil: a deep night-blue wax, never black
RED_GREASE = (204, 36, 52)  # the guards' red: the ring round a Keter's cross, and nothing else on screen
PRINT = (84, 112, 168)  # the plan's printed walls: slate blue
PLAN = (247, 245, 232)  # the plan's paper
GRIDLINE = (236, 239, 236)  # the plan's printed grid: faint, a few steps of luma off the paper
WASH = (214, 218, 222)  # a room out of reach

FONT_DIR = Path("/System/Library/Fonts/Supplemental")
_fonts = {}


def font(px, kind="din"):
    key = (kind, int(px))
    if key not in _fonts:
        name = {"din": "DIN Condensed Bold.ttf", "round": "Arial Rounded Bold.ttf"}[kind]
        _fonts[key] = ImageFont.truetype(str(FONT_DIR / name), max(6, int(px)))
    return _fonts[key]


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def vgrad(size, top, bottom):
    w, h = size
    col = Image.new("RGB", (1, max(h, 1)))
    for y in range(h):
        col.putpixel((0, y), mix(top, bottom, y / max(h - 1, 1)))
    return col.resize((w, h))


def glow(im, mask, colour, alpha, blur):
    """Lay colour over im through a blurred mask (light, shade or a soft shadow)."""
    m = mask.filter(ImageFilter.GaussianBlur(blur)) if blur > 0 else mask
    m = m.point(lambda v: int(v * alpha))
    im.paste(Image.new("RGB", im.size, colour), (0, 0), m)


def rr(d, box, r, fill=None, outline=None, width=0):
    d.rounded_rectangle([int(v) for v in box], radius=int(r), fill=fill, outline=outline, width=int(width))


def text(d, xy, s, px, fill, kind="din", anchor="lm"):
    d.text((int(xy[0]), int(xy[1])), s, font=font(px, kind), fill=fill, anchor=anchor)


def tally(d, x, y, h, n, col=PINK, w=3):
    """Chalk tally marks: strokes in fives, the fifth struck across. Returns the x after them."""
    gap = h * 0.32
    for i in range(n):
        if i % 5 == 4:
            x0 = x - 4 * gap - gap * 0.4
            d.line((x0, y + h * 0.72, x - gap * 0.6, y + h * 0.2), fill=col, width=int(w))
            x += gap * 0.9
        else:
            d.line((x, y, x - h * 0.08, y + h), fill=col, width=int(w))
            x += gap
    return x


# ---- glyphs: each drawn in a box of side s centred at (x, y) ---------------------------------------------------------

def glyph(d, name, x, y, s, col=INK, w=None):
    w = int(w or max(2, s * 0.12))
    h = s / 2
    if name == "blow":  # a blow: a burst
        pts = []
        for i in range(16):
            r = h * (0.95 if i % 2 == 0 else 0.5)
            a = math.pi * 2 * i / 16 - math.pi / 2
            pts.append((x + r * math.cos(a), y + r * math.sin(a)))
        d.polygon(pts, fill=col)
        d.ellipse((x - h * .28, y - h * .28, x + h * .28, y + h * .28), fill=PAPER)
    elif name == "net":  # a hoop of mesh on a pole
        d.line((x - h * .9, y + h * .9, x - h * .15, y + h * .15), fill=col, width=w)
        d.ellipse((x - h * .4, y - h * .95, x + h * .95, y + h * .4), outline=col, width=w)
        for k in (-.22, .22):  # the mesh
            d.line((x + h * (.275 + k), y - h * .85, x + h * (.275 + k), y + h * .3), fill=col, width=max(1, w // 2))
            d.line((x - h * .3, y - h * (.275 + k), x + h * .85, y - h * (.275 + k)), fill=col, width=max(1, w // 2))
    elif name == "door":  # a door standing open
        d.rectangle((x - h * .6, y - h * .9, x + h * .3, y + h * .9), outline=col, width=w)
        d.polygon([(x + h * .3, y - h * .9), (x + h * .85, y - h * .6), (x + h * .85, y + h * 1.0), (x + h * .3, y + h * .9)], fill=col)
    elif name == "guard":  # a shield
        d.polygon([(x - h * .8, y - h * .8), (x + h * .8, y - h * .8), (x + h * .8, y), (x, y + h * .95), (x - h * .8, y)], fill=col)
    elif name == "cage":  # a frame and bars
        d.rectangle((x - h * .85, y - h * .85, x + h * .85, y + h * .85), outline=col, width=w)
        for k in (-.42, 0, .42):
            d.line((x + k * h, y - h * .85, x + k * h, y + h * .85), fill=col, width=w)
    elif name == "tally":
        for k in (-.6, -.2, .2, .6):
            d.line((x + k * h, y - h * .8, x + k * h - h * .1, y + h * .8), fill=col, width=w)
        d.line((x - h * .95, y + h * .45, x + h * .95, y - h * .45), fill=col, width=w)
    elif name == "fright":  # a drop of sweat
        d.polygon([(x, y - h * .95), (x + h * .55, y + h * .1), (x - h * .55, y + h * .1)], fill=col)
        d.ellipse((x - h * .6, y - h * .25, x + h * .6, y + h * .95), fill=col)
    elif name == "eye":
        d.ellipse((x - h * .95, y - h * .5, x + h * .95, y + h * .5), outline=col, width=w)
        d.ellipse((x - h * .3, y - h * .3, x + h * .3, y + h * .3), fill=col)
    elif name == "person":
        d.ellipse((x - h * .35, y - h * .9, x + h * .35, y - h * .2), fill=col)
        d.pieslice((x - h * .8, y - h * .1, x + h * .8, y + h * 1.5), 180, 360, fill=col)
    elif name == "crate":
        d.rectangle((x - h * .8, y - h * .7, x + h * .8, y + h * .8), outline=col, width=w)
        d.line((x - h * .8, y - h * .7, x + h * .8, y + h * .8), fill=col, width=w)
    elif name == "cross":  # health
        a = h * .32
        d.rectangle((x - a, y - h * .9, x + a, y + h * .9), fill=col)
        d.rectangle((x - h * .9, y - a, x + h * .9, y + a), fill=col)
    elif name == "coins":  # prize money
        for i in range(3):
            yy = y + h * .55 - i * h * .45
            d.ellipse((x - h * .85, yy - h * .3, x + h * .85, yy + h * .3), fill=col, outline=PAPER, width=max(1, w // 2))
    elif name == "card":
        d.rounded_rectangle((x - h * .6, y - h * .85, x + h * .6, y + h * .85), radius=h * .15, outline=col, width=w)
        d.rounded_rectangle((x - h * .3, y - h * .55, x + h * .9, y + h * 1.0), radius=h * .15, outline=col, width=w)
    elif name == "plan":
        d.rectangle((x - h * .9, y - h * .7, x + h * .9, y + h * .7), outline=col, width=w)
        d.line((x - h * .9, y, x + h * .2, y), fill=col, width=w)
        d.line((x + h * .2, y - h * .7, x + h * .2, y + h * .7), fill=col, width=w)
    elif name == "stair":
        pts = [(x - h * .9, y + h * .8)]
        for i in range(4):
            pts += [(x - h * .9 + i * h * .45, y + h * .8 - (i + 1) * h * .4), (x - h * .45 + i * h * .45, y + h * .8 - (i + 1) * h * .4)]
        pts += [(x + h * .9, y + h * .8)]
        d.polygon(pts, fill=col)
    elif name == "bunk":
        d.rectangle((x - h * .9, y, x + h * .9, y + h * .3), fill=col)
        d.rectangle((x - h * .9, y - h * .5, x - h * .6, y + h * .8), fill=col)
        d.ellipse((x - h * .55, y - h * .35, x - h * .05, y + h * .05), fill=col)
    elif name == "book":
        d.rectangle((x - h * .75, y - h * .85, x + h * .75, y + h * .85), outline=col, width=w)
        d.line((x - h * .45, y - h * .85, x - h * .45, y + h * .85), fill=col, width=w)
    elif name == "teacup":
        d.chord((x - h * .7, y - h * .6, x + h * .7, y + h * .9), 0, 180, fill=col)
        d.arc((x + h * .4, y - h * .3, x + h * 1.0, y + h * .4), 270, 90, fill=col, width=w)
    elif name == "menu":
        for k in (-.5, 0, .5):
            d.line((x - h * .7, y + k * h, x + h * .7, y + k * h), fill=col, width=w)


# ---- interface parts ------------------------------------------------------------------------------------------------

def intent(d, x, y, u, g, n):
    """An enemy's intent over its head: a symbol and a number on a paper token."""
    s = 40 * u
    tw = d.textlength(str(n), font=font(32 * u))
    box = (x - (s + tw + 18 * u) / 2, y - s * .6, x + (s + tw + 18 * u) / 2, y + s * .6)
    rr(d, box, 9 * u, fill=PAPER, outline=INK, width=3 * u)
    glyph(d, g, box[0] + 8 * u + s * .42, y, s * .62, INK)
    text(d, (box[0] + 14 * u + s * .8, y + 2 * u), str(n), 32 * u, INK)


def chip(d, x, y, u, g, n, fill=PAPER, ink=INK):
    """A status chip: a glyph and its count."""
    w = 50 * u
    rr(d, (x, y, x + w, y + 26 * u), 13 * u, fill=fill, outline=INK, width=2 * u)
    glyph(d, g, x + 14 * u, y + 13 * u, 15 * u, ink)
    text(d, (x + 28 * u, y + 14 * u), str(n), 20 * u, ink)
    return x + w + 5 * u


def plate(d, cx, y, u, hp, mx, bar, chips=(), block=None, w=180):
    """The plate under a figure: its health as a number on its bar, its block, and its statuses as chips."""
    w = w * u
    x = cx - w / 2
    rr(d, (x, y, x + w, y + 26 * u), 13 * u, fill=PAPER, outline=INK, width=2 * u)
    inner = (x + 4 * u, y + 4 * u, x + 4 * u + (w - 8 * u) * hp / mx, y + 22 * u)
    if inner[2] - inner[0] > 10 * u:
        rr(d, inner, 9 * u, fill=bar)
    text(d, (cx, y + 14 * u), f"{hp}/{mx}", 20 * u, INK, anchor="mm")
    cxp = x
    if block:
        cxp = chip(d, cxp, y + 32 * u, u, "guard", block, fill=TILE_L)
    for g, n, pink in chips:
        cxp = chip(d, cxp, y + 32 * u, u, g, n, fill=PAPER, ink=PINK if pink else INK)


def topbar(im, d, W, u, act, place, step, of, hp, mx, money, relics, deck=14):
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
    # the act and how far along the floor: a door a stretch, each shut one chalked in his pink
    cx = W / 2
    text(d, (cx, h / 2 + 2 * u), f"{act}  ·  {place}", 26 * u, INK, anchor="rm")
    x0 = cx + 18 * u
    for i in range(of):
        bx = x0 + i * 22 * u
        d.rectangle((bx, h * .26, bx + 14 * u, h * .76), outline=INK, width=int(2 * u))
        if i < step:
            d.line((bx + 3 * u, h * .34, bx + 11 * u, h * .68), fill=PINK, width=int(3 * u))
    glyph(d, "card", W - 132 * u, h / 2, 22 * u, INK)
    text(d, (W - 112 * u, h / 2 + 2 * u), str(deck), 27 * u, INK)
    glyph(d, "plan", W - 68 * u, h / 2, 22 * u, INK)
    glyph(d, "menu", W - 28 * u, h / 2, 20 * u, INK)
    return h


RARITY = {"common": STEEL, "uncommon": DOOR, "rare": PINK}
BORDER = {"blow": DOOR, "hold": TEAL, "show": (110, 70, 150)}  # attack, skill, power


def card(im, x, y, u, name, pic, cost, kind, rarity, g, n, lifted=0):
    """A card in the hand: cost, name, picture, what it does as a glyph and a number, and its rarity tag."""
    d = ImageDraw.Draw(im)
    w, h = 170 * u, 216 * u
    y -= lifted
    rr(d, (x, y, x + w, y + h), 12 * u, fill=PAPER, outline=BORDER[kind], width=6 * u)
    pw = (x + 12 * u, y + 42 * u, x + w - 12 * u, y + 42 * u + (w - 24 * u) / 2)  # the art window, two to one
    if pic is not None:
        p = pic.convert("RGB")
        tw, th = int(pw[2] - pw[0]), int(pw[3] - pw[1])
        sc = max(tw / p.width, th / p.height)
        p = p.resize((int(p.width * sc) + 1, int(p.height * sc) + 1), Image.LANCZOS)
        ox, oy = (p.width - tw) // 2, (p.height - th) // 2
        im.paste(p.crop((ox, oy, ox + tw, oy + th)), (int(pw[0]), int(pw[1])))
    else:  # a card with no picture yet: his chalk on the Site's green paint
        d.rectangle(pw, fill=WALL)
        tally(d, pw[0] + (pw[2] - pw[0]) * .34, pw[1] + (pw[3] - pw[1]) * .2, (pw[3] - pw[1]) * .6, 5, PINK, 4 * u)
    d.rectangle(pw, outline=INK, width=int(2 * u))
    px = 22 * u
    while px > 10 * u and d.textlength(name.upper(), font=font(px)) > w - 44 * u - 34 * u:
        px -= u
    text(d, (x + 40 * u, y + 23 * u), name.upper(), px, INK)
    d.ellipse((x - 10 * u, y - 10 * u, x + 30 * u, y + 30 * u), fill=INK, outline=PAPER, width=int(3 * u))
    text(d, (x + 10 * u, y + 11 * u), str(cost), 26 * u, PAPER, anchor="mm")
    glyph(d, g, x + w / 2 - 22 * u, y + 168 * u, 30 * u, INK)
    text(d, (x + w / 2 + 2 * u, y + 170 * u), str(n), 34 * u, INK)
    # rarity: a tag on a string at the top right, with one, two or three punched holes
    tag = RARITY[rarity]
    tx, ty = x + w - 30 * u, y - 4 * u
    d.polygon([(tx, ty + 4 * u), (tx + 20 * u, ty + 4 * u), (tx + 20 * u, ty + 30 * u), (tx + 10 * u, ty + 38 * u), (tx, ty + 30 * u)], fill=tag, outline=INK)
    for i in range({"common": 1, "uncommon": 2, "rare": 3}[rarity]):
        hy = ty + 11 * u + i * 8 * u
        d.ellipse((tx + 7 * u, hy - 2.5 * u, tx + 13 * u, hy + 3.5 * u), fill=INK)
    return w, h


def button(d, box, u, label, fill=TEAL):
    rr(d, box, 14 * u, fill=fill, outline=INK, width=3 * u)
    text(d, ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2 + 3 * u), label, 34 * u, PAPER, anchor="mm")


def disc(d, x, y, r, u, label):
    d.ellipse((x - r, y - r, x + r, y + r), fill=PAPER, outline=INK, width=int(3 * u))
    text(d, (x, y + 2 * u), label, 34 * u, INK, anchor="mm")
