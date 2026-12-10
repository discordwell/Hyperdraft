"""Draft-2's drawn parts (Gloss Paint and Chalk): every place's ground, the interface and its glyphs, drawn in code.

Nothing here is generated. Colours are the treatment's tokens (document section 1); every dark is a deep bottle
green or a deep night blue, never black, and the Beast's magenta pink goes only on his things (chalk, tags, his cards'
rare mark). Shapes carry a bottle-green ink line of one weight, as the painted figures do.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

SS = 2  # every frame is drawn at twice its size and reduced, for clean edges

# ---- tokens ---------------------------------------------------------------------------------------------------------
INK = (22, 66, 52)  # the ink line: deep bottle green (L* about 25)
PINK = (226, 58, 174)  # the Beast's one colour: hot magenta pink, hue about 319 degrees
PINK_L = (246, 150, 214)
CREAM = (242, 238, 218)
PAPER = (250, 250, 242)
STEEL = (184, 196, 192)
STEEL_D = (126, 142, 138)
SLATE = (92, 118, 170)
SLATE_L = (150, 172, 214)
MINT = (196, 234, 208)
SAGE = (136, 186, 150)
GREEN = (60, 140, 100)
BOTTLE = (30, 82, 64)
DEEP = (24, 64, 50)  # the deepest green, L* about 24: the Deep Cells' dark
NIGHT = (24, 40, 92)  # the Yard's sky at its top
NIGHT_L = (52, 82, 140)
LEMON = (238, 232, 120)  # hazard stripes and far town lights only; held near 58 degrees, never gold
PANEL = (36, 62, 58)  # the interface's ground under the stage: a dark grey-green, chroma about 11, so the play's colours lead it
PANEL_L = (54, 88, 80)
TEXT_L = (226, 246, 232)

FONT_DIR = Path("/System/Library/Fonts/Supplemental")
_fonts = {}


def font(px, kind="din"):
    key = (kind, int(px))
    if key not in _fonts:
        name = {"din": "DIN Condensed Bold.ttf", "round": "Arial Rounded Bold.ttf", "dina": "DIN Alternate Bold.ttf"}[kind]
        _fonts[key] = ImageFont.truetype(str(FONT_DIR / name), max(6, int(px)))
    return _fonts[key]


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def rgba(c, a=255):
    return (c[0], c[1], c[2], a)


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


# ---- glyphs: each drawn in a box of side s centred at (x, y) ---------------------------------------------------------

def glyph(d, name, x, y, s, col=INK, w=None):
    w = int(w or max(2, s * 0.12))
    h = s / 2
    if name == "blow":  # a fist's blow: a burst with an arrow through it
        pts = []
        for i in range(16):
            r = h * (0.95 if i % 2 == 0 else 0.5)
            a = math.pi * 2 * i / 16 - math.pi / 2
            pts.append((x + r * math.cos(a), y + r * math.sin(a)))
        d.polygon(pts, fill=col)
        d.ellipse((x - h * .28, y - h * .28, x + h * .28, y + h * .28), fill=CREAM)
    elif name == "net":  # a hoop of mesh on a pole
        d.line((x - h * .9, y + h * .9, x - h * .15, y + h * .15), fill=col, width=w)
        d.ellipse((x - h * .4, y - h * .95, x + h * .95, y + h * .4), outline=col, width=w)
        for k in (-.25, .25):
            d.line((x - h * .1 + k * h, y - h * .8, x + .75 * h + k * h, y + .05 * h), fill=col, width=max(1, w // 2))
            d.line((x - h * .25, y - h * .25 + k * h, x + h * .8, y - h * .25 + k * h), fill=col, width=max(1, w // 2))
    elif name == "door":  # a door standing open
        d.rectangle((x - h * .6, y - h * .9, x + h * .3, y + h * .9), outline=col, width=w)
        d.polygon([(x + h * .3, y - h * .9), (x + h * .85, y - h * .6), (x + h * .85, y + h * 1.0), (x + h * .3, y + h * .9)], fill=col)
    elif name == "guard":  # a shield
        d.polygon([(x - h * .8, y - h * .8), (x + h * .8, y - h * .8), (x + h * .8, y), (x, y + h * .95), (x - h * .8, y)], fill=col)
    elif name == "cage":  # a frame and four bars
        d.rectangle((x - h * .85, y - h * .85, x + h * .85, y + h * .85), outline=col, width=w)
        for k in (-.42, 0, .42):
            d.line((x + k * h, y - h * .85, x + k * h, y + h * .85), fill=col, width=w)
    elif name == "tally":  # four strokes and a fifth across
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
        d.line((x + h * .8, y - h * .7, x - h * .8, y + h * .8), fill=col, width=w)
    elif name == "cross":  # health: a first-aid cross
        a = h * .32
        d.rectangle((x - a, y - h * .9, x + a, y + h * .9), fill=col)
        d.rectangle((x - h * .9, y - a, x + h * .9, y + a), fill=col)
    elif name == "coins":  # prize money: a stack
        for i in range(3):
            yy = y + h * .55 - i * h * .45
            d.ellipse((x - h * .85, yy - h * .3, x + h * .85, yy + h * .3), fill=col, outline=INK if col != INK else CREAM, width=max(1, w // 2))
    elif name == "card":
        d.rounded_rectangle((x - h * .6, y - h * .85, x + h * .6, y + h * .85), radius=h * .15, outline=col, width=w)
        d.rounded_rectangle((x - h * .3, y - h * .55, x + h * .9, y + h * 1.0), radius=h * .15, outline=col, width=w)
    elif name == "plan":  # the floor's plan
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
    elif name == "up":
        d.polygon([(x, y - h * .95), (x + h * .8, y), (x + h * .3, y), (x + h * .3, y + h * .9), (x - h * .3, y + h * .9), (x - h * .3, y), (x - h * .8, y)], fill=col)
    elif name == "menu":
        for k in (-.5, 0, .5):
            d.line((x - h * .7, y + k * h, x + h * .7, y + k * h), fill=col, width=w)


# ---- interface parts ------------------------------------------------------------------------------------------------

def intent(d, x, y, u, g, n, warn=False):
    """An enemy's intent over its head: a symbol and a number on a cream token."""
    s = 40 * u
    tw = d.textlength(str(n), font=font(30 * u))
    box = (x - (s + tw + 18 * u) / 2, y - s * .62, x + (s + tw + 18 * u) / 2, y + s * .62)
    rr(d, box, 9 * u, fill=CREAM, outline=INK, width=3 * u)
    glyph(d, g, box[0] + 8 * u + s * .42, y, s * .62, SLATE if warn else INK)
    text(d, (box[0] + 14 * u + s * .8, y + 2 * u), str(n), 30 * u, INK)


def chip(d, x, y, u, g, n, fill=MINT, ink=INK):
    """A status chip: a glyph and its count."""
    w = 46 * u
    rr(d, (x, y, x + w, y + 24 * u), 12 * u, fill=fill, outline=INK, width=2 * u)
    glyph(d, g, x + 13 * u, y + 12 * u, 15 * u, ink)
    text(d, (x + 26 * u, y + 13 * u), str(n), 19 * u, ink)
    return x + w + 5 * u


def health(d, x, y, w, u, hp, mx, bar, block=None):
    """A health plate: the figure's numbers and its bar."""
    rr(d, (x, y, x + w, y + 50 * u), 8 * u, fill=PANEL_L)
    text(d, (x + 12 * u, y + 17 * u), f"{hp}/{mx}", 24 * u, TEXT_L)
    bx0, bx1 = x + 12 * u + 74 * u, x + w - 12 * u
    rr(d, (bx0, y + 10 * u, bx1, y + 22 * u), 6 * u, fill=DEEP)
    rr(d, (bx0, y + 10 * u, bx0 + (bx1 - bx0) * hp / mx, y + 22 * u), 6 * u, fill=bar)
    if block:
        rr(d, (x + w - 64 * u, y - 16 * u, x + w - 8 * u, y + 8 * u), 10 * u, fill=SLATE_L, outline=INK, width=2 * u)
        glyph(d, "guard", x + w - 50 * u, y - 4 * u, 14 * u, INK)
        text(d, (x + w - 38 * u, y - 3 * u), str(block), 19 * u, INK)


def topbar(im, d, W, u, act, place, step, of, hp, mx, money, relics):
    h = 46 * u
    d.rectangle((0, 0, W, h), fill=PANEL)
    d.line((0, h, W, h), fill=INK, width=int(3 * u))
    glyph(d, "cross", 26 * u, h / 2, 22 * u, MINT)
    text(d, (44 * u, h / 2 + 2 * u), f"{hp}/{mx}", 26 * u, TEXT_L)
    glyph(d, "coins", 140 * u, h / 2, 22 * u, STEEL)
    text(d, (158 * u, h / 2 + 2 * u), str(money), 26 * u, TEXT_L)
    x = 220 * u
    for r in relics:
        sp = r.copy()
        sp.thumbnail((int(34 * u), int(34 * u)))
        im.paste(sp, (int(x), int(h / 2 - sp.height / 2)), sp)
        x += 40 * u
    # the act and how far along the floor: a door a stretch, the done ones chalked
    cx = W / 2
    text(d, (cx, h / 2 + 2 * u), f"{act}  ·  {place}", 25 * u, TEXT_L, anchor="rm")
    x0 = cx + 18 * u
    for i in range(of):
        bx = x0 + i * 22 * u
        d.rectangle((bx, h * .26, bx + 14 * u, h * .76), outline=MINT, width=int(2 * u))
        if i < step:
            d.line((bx + 3 * u, h * .34, bx + 11 * u, h * .68), fill=PINK, width=int(3 * u))
    glyph(d, "card", W - 128 * u, h / 2, 22 * u, TEXT_L)
    text(d, (W - 110 * u, h / 2 + 2 * u), "14", 26 * u, TEXT_L)
    glyph(d, "plan", W - 68 * u, h / 2, 22 * u, TEXT_L)
    glyph(d, "menu", W - 28 * u, h / 2, 20 * u, TEXT_L)
    return h


RARITY = {"common": STEEL, "uncommon": SLATE_L, "rare": PINK}
BORDER = {"blow": SLATE, "hold": GREEN, "show": (128, 84, 150)}  # attack, skill, power: slate, green, plum


def card(im, x, y, u, name, pic, cost, kind, rarity, g, n, lifted=0):
    """A card in the hand: cost, name, picture, what it does (a glyph and a number) and its rarity tag."""
    d = ImageDraw.Draw(im)
    w, h = 148 * u, 206 * u
    y -= lifted
    rr(d, (x + 4 * u, y + 6 * u, x + w + 4 * u, y + h + 6 * u), 12 * u, fill=DEEP)
    rr(d, (x, y, x + w, y + h), 12 * u, fill=CREAM, outline=BORDER[kind], width=6 * u)
    # picture window
    pw = (x + 12 * u, y + 40 * u, x + w - 12 * u, y + 40 * u + 96 * u)
    if pic is not None:
        p = pic.copy().convert("RGB")
        tw, th = int(pw[2] - pw[0]), int(pw[3] - pw[1])
        sc = max(tw / p.width, th / p.height)
        p = p.resize((int(p.width * sc) + 1, int(p.height * sc) + 1), Image.LANCZOS)
        ox, oy = (p.width - tw) // 2, int((p.height - th) * .35)
        im.paste(p.crop((ox, oy, ox + tw, oy + th)), (int(pw[0]), int(pw[1])))
    d.rectangle(pw, outline=INK, width=int(2 * u))
    px = 21 * u
    while px > 10 * u and d.textlength(name.upper(), font=font(px)) > w - 44 * u - 34 * u:
        px -= u
    text(d, (x + 40 * u, y + 22 * u), name.upper(), px, INK)
    # cost
    d.ellipse((x - 10 * u, y - 10 * u, x + 30 * u, y + 30 * u), fill=INK, outline=CREAM, width=int(3 * u))
    text(d, (x + 10 * u, y + 11 * u), str(cost), 25 * u, MINT, anchor="mm")
    # what it does
    glyph(d, g, x + w / 2 - 22 * u, y + 168 * u, 28 * u, INK)
    text(d, (x + w / 2 - 2 * u, y + 170 * u), str(n), 30 * u, INK)
    # rarity: a tag on a string at the top right, and one to three punched holes
    tag = RARITY[rarity]
    tx, ty = x + w - 30 * u, y - 4 * u
    d.line((tx + 10 * u, ty - 6 * u, tx + 10 * u, ty + 4 * u), fill=INK, width=int(2 * u))
    d.polygon([(tx, ty + 4 * u), (tx + 20 * u, ty + 4 * u), (tx + 20 * u, ty + 30 * u), (tx + 10 * u, ty + 38 * u), (tx, ty + 30 * u)], fill=tag, outline=INK)
    holes = {"common": 1, "uncommon": 2, "rare": 3}[rarity]
    for i in range(holes):
        hy = ty + 11 * u + i * 8 * u
        d.ellipse((tx + 7 * u, hy - 2.5 * u, tx + 13 * u, hy + 3.5 * u), fill=INK)
    return w, h


def button(d, box, u, label, fill=BOTTLE):
    rr(d, (box[0] + 3 * u, box[1] + 5 * u, box[2] + 3 * u, box[3] + 5 * u), 14 * u, fill=DEEP)
    rr(d, box, 14 * u, fill=fill, outline=INK, width=3 * u)
    text(d, ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2 + 3 * u), label, 34 * u, TEXT_L, anchor="mm")


def cage(im, mask, box, u, days):
    """A caught thing's cage: a frame and a few thick bars (synthesis 12), with the Beast's pink tag and its days."""
    # The mask keeps the caught thing's own alpha whole: the cage stands in front of it, and its outline is read on its
    # own silhouette (where a bar crosses that edge, the reading there is low, and is counted so).
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    bar = 13 * u
    rails = [(x0 - 8 * u, y0 - bar, x1 + 8 * u, y0 + 4 * u), (x0 - 8 * u, y1 - 4 * u, x1 + 8 * u, y1 + bar)]
    bars = [(x0 + (x1 - x0) * k - bar / 2, y0, x0 + (x1 - x0) * k + bar / 2, y1) for k in (0, .27, .5, .73, 1)]
    for b in bars + rails:
        # mid steel, darker than any pale figure behind it, so a caught thing keeps its edge between the bars
        d.rectangle(b, fill=(112, 130, 126), outline=INK, width=int(3 * u))
        d.rectangle((b[0] + 3 * u, b[1] + 3 * u, b[0] + 6 * u, b[3] - 3 * u), fill=(176, 192, 186))
    # the tag
    tx, ty = x1 - 30 * u, y0 + 10 * u
    d.line((tx + 18 * u, ty - 8 * u, tx + 18 * u, ty + 6 * u), fill=INK, width=int(2 * u))
    d.polygon([(tx, ty + 6 * u), (tx + 36 * u, ty + 6 * u), (tx + 36 * u, ty + 46 * u), (tx, ty + 46 * u)], fill=PINK, outline=INK)
    for i in range(min(days, 4)):
        d.line((tx + 7 * u + i * 6 * u, ty + 14 * u, tx + 6 * u + i * 6 * u, ty + 38 * u), fill=PAPER, width=int(2 * u))
    if days >= 5:
        d.line((tx + 3 * u, ty + 32 * u, tx + 33 * u, ty + 18 * u), fill=PAPER, width=int(2 * u))


# ---- the places: each act's ground from the story's 5.2 and 12 ----------------------------------------------------

def _strip(d, x, y, w, h, on=True):
    d.rectangle((x, y, x + w, y + h), fill=(240, 255, 246) if on else (122, 150, 136), outline=INK, width=max(1, int(h * .25)))


def _door(d, x, y, w, h, u, colour, open_=False, inside=DEEP, mark=0):
    d.rectangle((x - 6 * u, y - 6 * u, x + w + 6 * u, y + h), fill=mix(colour, INK, .35))
    if open_:
        d.rectangle((x, y, x + w, y + h), fill=inside)
        d.polygon([(x + w, y), (x + w + w * .32, y + h * .06), (x + w + w * .32, y + h * 1.0), (x + w, y + h)], fill=colour, outline=INK)
    else:
        d.rectangle((x, y, x + w, y + h), fill=colour, outline=INK, width=int(3 * u))
        d.rectangle((x + w * .3, y + h * .16, x + w * .7, y + h * .34), fill=mix(colour, INK, .55), outline=INK, width=int(2 * u))
        d.ellipse((x + w * .78, y + h * .5, x + w * .9, y + h * .57), fill=STEEL_D)
    for i in range(mark):
        mx_ = x + w * .25 + i * 7 * u
        d.line((mx_, y + h * .42, mx_ - 2 * u, y + h * .58), fill=PINK, width=int(3 * u))


def place_cells(W, H, u, floor=.78, seed=1):
    """The Deep Cells: pale institutional green, cream tile, grey concrete; white strips stuttering, emergency strips
    pale green-white along the floor; between the lights the dark is a deep green, never black."""
    rnd = random.Random(seed)
    im = Image.new("RGB", (W, H), DEEP)
    d = ImageDraw.Draw(im)
    fy = H * floor
    wall = (112, 172, 138)
    d.rectangle((0, 0, W, fy), fill=wall)
    d.rectangle((0, fy - H * .2, W, fy), fill=(76, 138, 108))  # the dado, a darker gloss band
    d.line((0, fy - H * .2, W, fy - H * .2), fill=INK, width=int(3 * u))
    d.rectangle((0, 0, W, H * .07), fill=(84, 130, 108))  # the ceiling
    # cell doors along the back wall, some open into the dark
    dw, dh = 96 * u, H * .44
    n = max(3, int(W / (dw * 2.3)))
    for i in range(n):
        x = (i + .5) * W / n - dw / 2
        _door(d, x, fy - dh, dw, dh, u, (150, 166, 160), open_=(i % 3 != 1), inside=(30, 72, 56))
    # a skirting of cream tile at the foot of the wall, two rows high
    sk = 34 * u
    d.rectangle((0, fy - sk, W, fy), fill=(222, 220, 196))
    for j in range(int(W / (sk / 2)) + 1):
        d.line((j * sk / 2, fy - sk, j * sk / 2, fy), fill=(204, 206, 182), width=max(1, int(u)))
    d.line((0, fy - sk / 2, W, fy - sk / 2), fill=(204, 206, 182), width=max(1, int(u)))
    # floor: grey concrete underfoot (the story's ground), its seams faint
    d.rectangle((0, fy, W, H), fill=(118, 134, 126))
    for r in range(1, 5):
        y = fy + (H - fy) * (r / 5) ** 1.5
        d.line((0, y, W, y), fill=(108, 124, 116), width=int(2 * u))
    # emergency strips at the foot of the wall
    d.rectangle((0, fy - 8 * u, W, fy), fill=(214, 255, 228))
    # strip lights: one off
    for i in range(4):
        x = (i + .5) * W / 4 - 70 * u
        _strip(d, x, H * .075, 140 * u, 14 * u, on=(i != 3))
    # light and dark: pools under the lit strips, deep green between and at the edges
    lit = Image.new("L", (W, H), 0)
    dl = ImageDraw.Draw(lit)
    for i in range(4):
        if i == 3:  # the dead strip: the far end of the block is in the dark
            continue
        cx = (i + .5) * W / 4
        dl.polygon([(cx - 60 * u, H * .09), (cx + 60 * u, H * .09), (cx + W * .17, H), (cx - W * .17, H)], fill=255)
    dark = ImageChops.invert(lit)
    glow(im, dark, DEEP, .58, 40 * u)
    glow(im, lit, (236, 255, 240), .14, 30 * u)
    edge = Image.new("L", (W, H), 0)
    ImageDraw.Draw(edge).rectangle((W * .06, H * .05, W * .94, H * 1.2), fill=255)
    glow(im, ImageChops.invert(edge), DEEP, .55, 90 * u)
    d = ImageDraw.Draw(im)
    # the emergency strip's own light along the floor
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).rectangle((0, fy - 4 * u, W, fy + 18 * u), fill=255)
    glow(im, m, (200, 255, 220), .35, 14 * u)
    return im, fy


def place_offices(W, H, u, floor=.78, seed=2):
    """The Offices: every strip light on full, flat and shadowless; cream tile, grey-blue carpet, paper everywhere,
    shelter doors shut along the far wall, smoke where the burn team has been."""
    rnd = random.Random(seed)
    im = Image.new("RGB", (W, H), (206, 232, 214))
    d = ImageDraw.Draw(im)
    fy = H * floor
    d.rectangle((0, 0, W, H * .08), fill=(232, 240, 230))  # ceiling
    for i in range(6):
        _strip(d, (i + .5) * W / 6 - 60 * u, H * .08, 120 * u, 12 * u)
    d.rectangle((0, fy - H * .18, W, fy), fill=(150, 200, 172))  # dado
    d.line((0, fy - H * .18, W, fy - H * .18), fill=INK, width=int(3 * u))
    # shelter doors, shut, heavy
    for i, x in enumerate((W * .2, W * .52, W * .84)):
        dw, dh = 120 * u, H * .42
        _door(d, x - dw / 2, fy - dh, dw, dh, u, (168, 180, 176), open_=False, mark=(3 if i == 0 else 0))
        d.rectangle((x - dw / 2 - 10 * u, fy - dh - 26 * u, x + dw / 2 + 10 * u, fy - dh - 10 * u), fill=(98, 160, 124), outline=INK, width=int(2 * u))
    # a long window into the control room, its board of lights (red is the story's: kept as small slate lamps here)
    wx0, wx1 = W * .3, W * .44
    d.rectangle((wx0, H * .2, wx1, H * .4), fill=(160, 196, 206), outline=INK, width=int(3 * u))
    for i in range(5):
        for j in range(3):
            d.ellipse((wx0 + (i + .7) * (wx1 - wx0) / 6, H * (.24 + j * .05), wx0 + (i + .7) * (wx1 - wx0) / 6 + 6 * u, H * (.24 + j * .05) + 6 * u), fill=SLATE)
    # floor: cream tile at the wall, grey-blue carpet in front
    d.rectangle((0, fy, W, H), fill=(236, 232, 212))
    d.rectangle((0, fy + (H - fy) * .3, W, H), fill=(136, 152, 184))
    for r in range(4):
        y = fy + (H - fy) * .3 * r / 4
        d.line((0, y, W, y), fill=(206, 204, 184), width=int(2 * u))
    # desks knocked over, chairs, paper
    for x, tilt in ((W * .08, 0), (W * .66, 1)):
        dx, dy = x, fy - 40 * u
        d.polygon([(dx, dy), (dx + 170 * u, dy - 14 * u * tilt), (dx + 170 * u, dy + 46 * u), (dx, dy + 60 * u)], fill=(150, 170, 160), outline=INK)
        d.rectangle((dx + 10 * u, dy + 56 * u, dx + 22 * u, dy + 80 * u), fill=STEEL_D)
    for _ in range(16):
        x, y = rnd.uniform(0, W), rnd.uniform(fy + 6 * u, H - 6 * u)
        a = rnd.uniform(0, math.pi)
        s = rnd.uniform(14, 24) * u
        pts = [(x + s * math.cos(a + k * math.pi / 2) * (1 if k % 2 else .75), y + s * .45 * math.sin(a + k * math.pi / 2)) for k in range(4)]
        d.polygon(pts, fill=PAPER, outline=(190, 196, 186))
    # smoke: soft grey drifts high up
    sm = Image.new("L", (W, H), 0)
    ds = ImageDraw.Draw(sm)
    for _ in range(9):
        x, y = rnd.uniform(0, W), rnd.uniform(H * .08, H * .3)
        r = rnd.uniform(60, 140) * u
        ds.ellipse((x - r * 1.6, y - r * .5, x + r * 1.6, y + r * .5), fill=255)
    glow(im, sm, (196, 204, 200), .45, 30 * u)
    return im, fy


def place_yard(W, H, u, floor=.78, seed=3):
    """The Yard: wet concrete and chain-link under the night sky's deep blue, white floodlights with rain falling
    through them, the gate in hazard stripes, the town's lights far off."""
    rnd = random.Random(seed)
    fy = H * floor
    im = vgrad((W, H), NIGHT, NIGHT_L).convert("RGB")
    d = ImageDraw.Draw(im)
    # the hill and the town far below, beyond the fence
    hy = fy - H * .2
    d.polygon([(0, hy + 20 * u), (W * .4, hy - 10 * u), (W, hy + 30 * u), (W, fy), (0, fy)], fill=(38, 62, 112))
    for _ in range(40):
        x, y = rnd.uniform(W * .45, W * .98), rnd.uniform(hy + 10 * u, hy + 46 * u)
        r = rnd.uniform(1.5, 3) * u
        d.ellipse((x - r, y - r, x + r, y + r), fill=LEMON if rnd.random() < .4 else (236, 240, 250))
    # the fence: posts and rails high and behind; its mesh only a faint wash, kept out of where figures stand
    d.rectangle((0, hy - H * .16, W, hy - H * .155), fill=(120, 140, 170))
    for i in range(9):
        x = i * W / 8
        d.rectangle((x - 4 * u, hy - H * .18, x + 4 * u, fy), fill=(110, 130, 160), outline=INK)
    mesh = Image.new("L", (W, H), 0)
    dm = ImageDraw.Draw(mesh)
    step = 22 * u
    k = -int(H / step)
    while k * step < W + H:
        dm.line((k * step, hy - H * .155, k * step + H * .17, hy + H * .015), fill=255, width=max(1, int(u)))
        dm.line((k * step, hy + H * .015, k * step + H * .17, hy - H * .155), fill=255, width=max(1, int(u)))
        k += 1
    glow(im, mesh, (150, 170, 200), .14, 0)
    d = ImageDraw.Draw(im)
    # the gate at the right: two striped posts and the leaf standing open
    gx = W * .88
    for x in (gx - 70 * u, gx + 70 * u):
        for j in range(10):
            y0 = fy - H * .46 + j * H * .046
            d.rectangle((x - 12 * u, y0, x + 12 * u, y0 + H * .046), fill=LEMON if j % 2 == 0 else SLATE)
        d.rectangle((x - 12 * u, fy - H * .46, x + 12 * u, fy), outline=INK, width=int(3 * u))
    # floodlight poles and their cones
    cones = Image.new("L", (W, H), 0)
    dc = ImageDraw.Draw(cones)
    for x in (W * .18, W * .62):
        d.rectangle((x - 5 * u, H * .08, x + 5 * u, fy), fill=(96, 116, 150), outline=INK)
        d.rectangle((x - 30 * u, H * .07, x + 30 * u, H * .1), fill=(236, 244, 250), outline=INK, width=int(2 * u))
        dc.polygon([(x - 26 * u, H * .1), (x + 26 * u, H * .1), (x + W * .16, fy + 30 * u), (x - W * .16, fy + 30 * u)], fill=255)
    # wet concrete
    d.rectangle((0, fy, W, H), fill=(70, 90, 120))
    for r in range(5):
        y = fy + (H - fy) * ((r + 1) / 6) ** 1.5
        d.line((0, y, W, y), fill=(60, 80, 110), width=int(2 * u))
    glow(im, cones, (226, 238, 250), .32, 24 * u)
    # reflections on the wet ground under each light
    refl = Image.new("L", (W, H), 0)
    dr = ImageDraw.Draw(refl)
    for x in (W * .18, W * .62):
        dr.ellipse((x - W * .12, fy + 10 * u, x + W * .12, H * 1.05), fill=255)
    glow(im, refl, (170, 196, 226), .35, 30 * u)
    # rain: sparse, light, falling through the light
    rain = Image.new("L", (W, H), 0)
    drn = ImageDraw.Draw(rain)
    for _ in range(int(150 * W / 2560)):
        x, y = rnd.uniform(0, W), rnd.uniform(0, H)
        drn.line((x, y, x - 6 * u, y + 26 * u), fill=255, width=max(1, int(1.2 * u)))
    rain = ImageChops.multiply(rain, cones.filter(ImageFilter.GaussianBlur(20 * u)).point(lambda v: min(255, v * 2 + 40)))
    glow(im, rain, (230, 240, 255), .32, 0)
    return im, fy


def place_block(W, H, u, floor=.78, seed=4):
    """His own block (home): the Deep Cells with every strip on, his cell open, Cell One at the end."""
    im, fy = place_cells(W, H, u, floor, seed)
    return im, fy


PLACES = {"cells": place_cells, "offices": place_offices, "yard": place_yard, "block": place_block}


def plate(name, W=1920, H=1080):
    """A place's bare ground as a full plate (what the art check reads for busyness)."""
    u = min(W / 1440, H / 900)
    im, _ = PLACES[name](W * SS, H * SS, u * SS)
    return im.resize((W, H), Image.LANCZOS)
