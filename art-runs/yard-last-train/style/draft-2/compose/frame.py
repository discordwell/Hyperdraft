"""This draft's drawn parts: the palette, the type, and every piece of the screen that is drawn in code rather than
generated: the run bar, the plates under the figures, intents, status chips, the hand's frames with their rarity
marks, the energy gauge, End turn, the small icons, and the order chips under the carriages. Pillow only.

- The light is lime (the moon and the stolen engine's fire); the Devil's mark is raspberry rose; the darks are bottle
  green, plum and iron blue, never black (darkest L* about 21).
- Panels are flat (L61). The two controls touched most are drawn as the engine's own: Energy is the boiler's pressure
  gauge with the count on its face, End turn is the whistle's pull handle on an iron plate, and both keep their plain
  words.
- Type: SuperClarendon, the railroad and range poster face of the period, for names and numbers; PT Serif for lines.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

# ---- palette ------------------------------------------------------------------------------------------------------

LIME = (160, 224, 72)  # the moon's light and the engine's fire; hue 85, the lime band
LIME_W = (226, 248, 188)  # the core of a lamp or a coal
LIME_D = (96, 150, 44)
ROSE = (194, 56, 110)  # the Devil's mark: tags, brands, flags, his engine's wheels; hue 336, the rose band
ROSE_D = (132, 34, 74)
BOTTLE = (26, 58, 40)  # the darkest tone (L* 22): ink, panels
BOTTLE_2 = (36, 74, 54)
PLUM = (66, 42, 76)
IRON = (40, 54, 76)
STEEL = (176, 186, 190)  # pale steel trim, never brass
STEEL_D = (110, 122, 128)
BONE = (230, 228, 206)  # paper, the chart, a card's face
BONE_D = (196, 194, 168)
INK = (24, 56, 40)  # printed ink: the chart's lines, a card's words
SOOT = (58, 62, 64)  # Clinker's soot on the chart (L* 26)
AZURE = (120, 170, 214)  # an uncommon card's lamps, Block's shield
WHITE_BLUE = (206, 228, 255)  # blue-white fire

PANEL = BOTTLE + (236,)

# ---- type ---------------------------------------------------------------------------------------------------------

FONTS = Path("/System/Library/Fonts/Supplemental")
_fonts = {}


def font(size, kind="display"):
    size = max(6, int(round(size)))
    key = (kind, size)
    if key not in _fonts:
        if kind == "display":
            f = ImageFont.truetype(str(FONTS / "SuperClarendon.ttc"), size, index=5)  # bold
        elif kind == "display-reg":
            f = ImageFont.truetype(str(FONTS / "SuperClarendon.ttc"), size, index=0)
        else:
            f = ImageFont.truetype(str(FONTS / "PTSerif.ttc"), size, index=0)
        _fonts[key] = f
    return _fonts[key]


def text(d, xy, s, size, fill, kind="display", anchor="la", stroke=0, stroke_fill=None):
    d.text(xy, s, font=font(size, kind), fill=fill, anchor=anchor, stroke_width=int(round(stroke)), stroke_fill=stroke_fill)


def text_w(s, size, kind="display"):
    return font(size, kind).getlength(s)


def fit(s, size, width, kind="display"):
    while size > 6 and text_w(s, size, kind) > width:
        size -= 1
    return size


def rr(d, box, r, **kw):
    d.rounded_rectangle([round(v) for v in box], radius=max(0, int(r)), **kw)


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def panel(im, box, r, fill=PANEL, outline=None, width=0):
    """A flat panel laid over the picture, at its own alpha."""
    lay = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(lay).rounded_rectangle([round(v) for v in box], radius=max(0, int(r)), fill=fill, outline=outline, width=int(width))
    im.paste(Image.alpha_composite(im.convert("RGBA"), lay).convert(im.mode))


def glow(im, mask, col, alpha, blur):
    """A soft light of col through mask (L), laid additively-ish at alpha."""
    m = mask.filter(ImageFilter.GaussianBlur(blur)) if blur > 0 else mask
    m = m.point(lambda v: int(v * alpha))
    im.paste(Image.new(im.mode, im.size, col if im.mode == "RGB" else col + (255,)), (0, 0), m)


# ---- icons, drawn ---------------------------------------------------------------------------------------------------

def mark(d, cx, cy, r, col, w):
    """The Devil's mark: a plain ring with two short horns on top (story 13: a mark of his own, never a real ranch's)."""
    d.ellipse((cx - r, cy - r * 0.8, cx + r, cy + r * 1.2), outline=col, width=int(w))
    for s in (-1, 1):
        x0 = cx + s * r * 0.55
        d.line([(x0, cy - r * 0.55), (x0 + s * r * 0.35, cy - r * 1.25), (x0 + s * r * 0.15, cy - r * 1.55)], fill=col, width=int(w), joint="curve")


def heart(d, cx, cy, r, col):
    d.ellipse((cx - r, cy - r * 0.75, cx, cy + r * 0.2), fill=col)
    d.ellipse((cx, cy - r * 0.75, cx + r, cy + r * 0.2), fill=col)
    d.polygon([(cx - r * 0.97, cy - r * 0.12), (cx + r * 0.97, cy - r * 0.12), (cx, cy + r)], fill=col)


def scrip(d, cx, cy, r, col, ink):
    """His paper money: a note with a ring."""
    d.rectangle((cx - r * 1.2, cy - r * 0.65, cx + r * 1.2, cy + r * 0.65), fill=col, outline=ink, width=max(1, int(r * 0.14)))
    d.ellipse((cx - r * 0.35, cy - r * 0.35, cx + r * 0.35, cy + r * 0.35), outline=ink, width=max(1, int(r * 0.14)))


def cow_head(d, cx, cy, r, col):
    """The herd aboard: a cow's head from the front, ears out."""
    d.ellipse((cx - r * 0.55, cy - r * 0.7, cx + r * 0.55, cy + r * 0.55), fill=col)
    d.ellipse((cx - r * 0.45, cy + r * 0.2, cx + r * 0.45, cy + r * 0.85), fill=col)
    for s in (-1, 1):
        d.polygon([(cx + s * r * 0.45, cy - r * 0.45), (cx + s * r * 1.05, cy - r * 0.6), (cx + s * r * 0.5, cy - r * 0.15)], fill=col)
        d.line([(cx + s * r * 0.3, cy - r * 0.62), (cx + s * r * 0.55, cy - r * 1.0)], fill=col, width=max(1, int(r * 0.18)))


def bolt(d, cx, cy, r, col, ink):
    """A fitting: a hex bolt head."""
    pts = [(cx + r * math.cos(math.pi / 3 * i), cy + r * math.sin(math.pi / 3 * i)) for i in range(6)]
    d.polygon(pts, fill=col, outline=ink, width=max(1, int(r * 0.15)))
    d.ellipse((cx - r * 0.35, cy - r * 0.35, cx + r * 0.35, cy + r * 0.35), fill=ink)


def shield(d, cx, cy, r, col, ink=None):
    d.polygon([(cx - r, cy - r * 0.85), (cx + r, cy - r * 0.85), (cx + r * 0.9, cy + r * 0.2), (cx, cy + r), (cx - r * 0.9, cy + r * 0.2)], fill=col, outline=ink)


def burst(d, cx, cy, r, col):
    """A hit: an eight-pointed burst."""
    pts = []
    for i in range(16):
        a = math.pi / 8 * i - math.pi / 2
        rr_ = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rr_ * math.cos(a), cy + rr_ * math.sin(a)))
    d.polygon(pts, fill=col)


def boot(d, cx, cy, r, col):
    """Boarding: a boot on a rung."""
    d.polygon([(cx - r * 0.35, cy - r), (cx + r * 0.15, cy - r), (cx + r * 0.15, cy + r * 0.15), (cx + r * 0.9, cy + r * 0.3), (cx + r * 0.9, cy + r * 0.62), (cx - r * 0.35, cy + r * 0.62)], fill=col)
    d.line([(cx - r, cy + r * 0.85), (cx + r, cy + r * 0.85)], fill=col, width=max(1, int(r * 0.22)))


def broken_rail(d, cx, cy, r, col):
    """The track ahead: a rail with a gap."""
    w = max(1, int(r * 0.28))
    d.line([(cx - r, cy - r * 0.2), (cx - r * 0.2, cy - r * 0.2)], fill=col, width=w)
    d.line([(cx + r * 0.25, cy + r * 0.15), (cx + r, cy + r * 0.15)], fill=col, width=w)
    for x in (-0.75, -0.35, 0.45, 0.85):
        d.line([(cx + r * x, cy - r * 0.55), (cx + r * x, cy + r * 0.55)], fill=col, width=max(1, int(r * 0.14)))


def hook(d, cx, cy, r, col):
    """Taking a car: the crane's hook."""
    w = max(1, int(r * 0.26))
    d.line([(cx, cy - r), (cx, cy + r * 0.2)], fill=col, width=w)
    d.arc((cx - r * 0.7, cy - r * 0.2, cx + r * 0.3, cy + r * 0.9), 0, 200, fill=col, width=w)


def flame(d, cx, cy, r, col, core):
    d.polygon([(cx, cy - r), (cx + r * 0.6, cy + r * 0.1), (cx + r * 0.45, cy + r * 0.7), (cx, cy + r * 0.9), (cx - r * 0.45, cy + r * 0.7), (cx - r * 0.6, cy + r * 0.1)], fill=col)
    d.polygon([(cx, cy - r * 0.2), (cx + r * 0.28, cy + r * 0.35), (cx, cy + r * 0.7), (cx - r * 0.28, cy + r * 0.35)], fill=core)


def snail(d, cx, cy, r, col):
    """Slowed: a wheel with a brake shoe."""
    w = max(1, int(r * 0.2))
    d.ellipse((cx - r * 0.8, cy - r * 0.8, cx + r * 0.8, cy + r * 0.8), outline=col, width=w)
    d.line([(cx - r * 0.8, cy), (cx + r * 0.8, cy)], fill=col, width=w)
    d.rectangle((cx + r * 0.7, cy - r * 0.6, cx + r, cy + r * 0.6), fill=col)


GLYPHS = {"hit": burst, "board": boot, "track": broken_rail, "hook": hook, "mark": None, "heat": None, "block": None, "slow": snail}


def glyph(d, kind, cx, cy, r, col, ink=BOTTLE):
    if kind == "mark":
        mark(d, cx, cy + r * 0.15, r * 0.62, col, max(2, r * 0.2))
    elif kind == "heat":
        flame(d, cx, cy, r, col, LIME_W)
    elif kind == "block":
        shield(d, cx, cy, r * 0.85, col)
    else:
        GLYPHS[kind](d, cx, cy, r, col)


# ---- plates, intents, chips -----------------------------------------------------------------------------------------

def chip(d, x, y, u, kind, n, good):
    """A status chip: its symbol and its count on a small flat tile; lime-edged when it helps, rose-edged when it hurts."""
    s = 30 * u
    rr(d, (x, y, x + s * 1.9, y + s), 6 * u, fill=BOTTLE_2, outline=LIME if good else ROSE, width=max(1, int(2 * u)))
    glyph(d, kind, x + s * 0.5, y + s * 0.5, s * 0.36, LIME if good else ROSE)
    text(d, (x + s * 1.35, y + s * 0.53), str(n), 22 * u, BONE, anchor="mm")
    return s * 1.9 + 6 * u


def plate(d, cx, y, u, hp, mx, owner, chips=(), block=None, w=None):
    """The plate under a figure (the shell's Plate): health as numbers and a bar in the owner's ink, Block's shield,
    the status row under it. No name: the picture says who it is."""
    w = w or 210 * u
    x0 = cx - w / 2
    rr(d, (x0, y, x0 + w, y + 40 * u), 8 * u, fill=BOTTLE + (230,) if False else BOTTLE)
    bx = x0 + 8 * u
    if block:
        shield(d, bx + 15 * u, y + 20 * u, 15 * u, AZURE)
        text(d, (bx + 15 * u, y + 19 * u), str(block), 17 * u, BOTTLE, anchor="mm")
        bx += 36 * u
    text(d, (bx, y + 21 * u), f"{hp}/{mx}", 22 * u, BONE, anchor="lm")
    tx = bx + text_w(f"{mx}/{mx}", 22 * u) + 10 * u
    bar = (tx, y + 13 * u, x0 + w - 10 * u, y + 27 * u)
    rr(d, bar, 6 * u, fill=mix(BOTTLE, BONE, .18))
    f = max(0.0, min(1.0, hp / mx))
    if f > 0:
        rr(d, (bar[0], bar[1], bar[0] + (bar[2] - bar[0]) * f, bar[3]), 6 * u, fill=owner)
    cx_ = x0
    for kind, n, good in chips:
        cx_ += chip(d, cx_, y + 46 * u, u, kind, n, good)


def intent(d, cx, y, u, kind, n):
    """A foe's intent over its head: a symbol and a number on a round token."""
    r = 30 * u
    d.ellipse((cx - r * 1.9, y - r, cx + r * 1.9, y + r), fill=BONE, outline=BOTTLE, width=max(1, int(3 * u)))
    glyph(d, kind, cx - r * 0.8, y, r * 0.62, ROSE)
    text(d, (cx + r * 0.75, y + 2 * u), str(n), 36 * u, BOTTLE, anchor="mm")


def order_chip(d, cx, y, u, n, free=False):
    """A carriage's place in the firing order, locomotive first: a small round number under its wheels."""
    r = 15 * u
    if free:
        d.ellipse((cx - r, y - r, cx + r, y + r), outline=BONE_D, width=max(1, int(2 * u)))
    else:
        d.ellipse((cx - r, y - r, cx + r, y + r), fill=BONE, outline=BOTTLE, width=max(1, int(2 * u)))
    text(d, (cx, y + 1 * u), str(n), 18 * u, BONE_D if free else BOTTLE, anchor="mm")


# ---- the hand -------------------------------------------------------------------------------------------------------

RARITY = {"common": (1, BONE), "uncommon": (2, AZURE), "rare": (3, LIME)}


def lamps(d, cx, y, u, rarity):
    """The rarity mark: signal lamps on the frame's top rail, one, two or three, and their colour."""
    n, col = RARITY[rarity]
    r = 7 * u
    gap = 20 * u
    x0 = cx - (n - 1) * gap / 2
    for i in range(n):
        x = x0 + i * gap
        d.ellipse((x - r - 2 * u, y - r - 2 * u, x + r + 2 * u, y + r + 2 * u), fill=BOTTLE)
        d.ellipse((x - r, y - r, x + r, y + r), fill=col)


def card(im, x, y, u, name, art, cost, rarity, line, installs=True):
    """A card in the hand: a printed waybill of the line, flat. The cost on an iron badge, the rarity's lamps on the
    top rail, the picture, the name in the line's face, its line of words, and the coupling mark that says it can be
    installed in a carriage."""
    d = ImageDraw.Draw(im)
    w, h = 200 * u, 286 * u
    rr(d, (x, y, x + w, y + h), 12 * u, fill=BONE, outline=BOTTLE, width=max(1, int(4 * u)))
    rr(d, (x + 8 * u, y + 8 * u, x + w - 8 * u, y + h - 8 * u), 8 * u, outline=INK, width=max(1, int(1.5 * u)))
    pw, ph = w - 24 * u, 118 * u
    if art is not None:
        a = art.convert("RGB")
        k = max(pw / a.width, ph / a.height) * 1.35  # the card shows the middle of the picture
        a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.LANCZOS)
        ox, oy = (a.width - pw) / 2, (a.height - ph) / 2
        a = a.crop((round(ox), round(oy), round(ox + pw), round(oy + ph)))
        im.paste(a, (round(x + 12 * u), round(y + 30 * u)))
        d = ImageDraw.Draw(im)
    d.rectangle((x + 12 * u, y + 30 * u, x + 12 * u + pw, y + 30 * u + ph), outline=BOTTLE, width=max(1, int(2 * u)))
    lamps(d, x + w / 2, y + 30 * u, u, rarity)
    ns = fit(name, 25 * u, w - 30 * u)
    text(d, (x + w / 2, y + 168 * u), name, ns, INK, anchor="mm")
    d.line([(x + 30 * u, y + 186 * u), (x + w - 30 * u, y + 186 * u)], fill=INK, width=max(1, int(1.2 * u)))
    words = line.split()
    rows, cur = [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if text_w(t, 18 * u, "body") > w - 34 * u and cur:
            rows.append(cur)
            cur = wd
        else:
            cur = t
    rows.append(cur)
    for i, r_ in enumerate(rows[:3]):
        text(d, (x + w / 2, y + 208 * u + i * 22 * u), r_, 18 * u, INK, kind="body", anchor="mm")
    # the cost: an iron badge, top left
    d.ellipse((x - 10 * u, y - 10 * u, x + 42 * u, y + 42 * u), fill=BOTTLE, outline=STEEL, width=max(1, int(3 * u)))
    text(d, (x + 16 * u, y + 17 * u), str(cost), 30 * u, LIME_W, anchor="mm")
    if installs:  # the coupling mark: this card can go in a carriage
        cx_, cy_ = x + w - 22 * u, y + h - 24 * u
        d.rounded_rectangle((cx_ - 14 * u, cy_ - 7 * u, cx_ + 4 * u, cy_ + 7 * u), radius=int(7 * u), outline=INK, width=max(1, int(2.5 * u)))
        d.rounded_rectangle((cx_ - 4 * u, cy_ - 7 * u, cx_ + 14 * u, cy_ + 7 * u), radius=int(7 * u), outline=INK, width=max(1, int(2.5 * u)))
    return w, h


def gauge(im, cx, cy, r, u, n, mx, word="Energy"):
    """Energy, drawn as the boiler's pressure gauge: a steel-rimmed dial, its needle at the pressure left, and the count
    in plain figures on its face, with its plain word under it (L61)."""
    d = ImageDraw.Draw(im)
    d.ellipse((cx - r - 8 * u, cy - r - 8 * u, cx + r + 8 * u, cy + r + 8 * u), fill=STEEL_D)
    d.ellipse((cx - r - 4 * u, cy - r - 4 * u, cx + r + 4 * u, cy + r + 4 * u), fill=STEEL)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=BONE, outline=BOTTLE, width=max(1, int(2 * u)))
    a0, a1 = math.radians(135), math.radians(405)
    for i in range(mx + 1):
        a = a0 + (a1 - a0) * i / mx
        d.line([(cx + r * 0.78 * math.cos(a), cy + r * 0.78 * math.sin(a)), (cx + r * 0.92 * math.cos(a), cy + r * 0.92 * math.sin(a))], fill=INK, width=max(1, int(3 * u)))
    d.arc((cx - r * 0.86, cy - r * 0.86, cx + r * 0.86, cy + r * 0.86), 315, 405, fill=ROSE, width=max(1, int(5 * u)))  # the red line
    a = a0 + (a1 - a0) * (n / mx if mx else 0)
    d.line([(cx, cy), (cx + r * 0.72 * math.cos(a), cy + r * 0.72 * math.sin(a))], fill=BOTTLE, width=max(1, int(5 * u)))
    d.ellipse((cx - 7 * u, cy - 7 * u, cx + 7 * u, cy + 7 * u), fill=BOTTLE)
    text(d, (cx, cy + r * 0.42), f"{n}/{mx}", r * 0.42, INK, anchor="mm")
    text(d, (cx, cy + r + 30 * u), word, 22 * u, BONE, anchor="mm", stroke=3 * u, stroke_fill=BOTTLE)


def end_turn(im, box, u, word="End turn"):
    """End turn, drawn as the whistle's pull handle on an iron plate: a T-handle on its cord, and the plain words."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    rr(d, box, 10 * u, fill=BOTTLE, outline=STEEL, width=max(1, int(3 * u)))
    for x in (x0 + 12 * u, x1 - 12 * u):
        for y in (y0 + 12 * u, y1 - 12 * u):
            d.ellipse((x - 4 * u, y - 4 * u, x + 4 * u, y + 4 * u), fill=STEEL)
    hx = x0 + 42 * u
    d.line([(hx, y0 + 6 * u), (hx, (y0 + y1) / 2 - 2 * u)], fill=STEEL, width=max(1, int(3 * u)))
    rr(d, (hx - 20 * u, (y0 + y1) / 2 - 4 * u, hx + 20 * u, (y0 + y1) / 2 + 8 * u), 5 * u, fill=LIME)
    text(d, (hx + 34 * u, (y0 + y1) / 2 + 2 * u), word, 30 * u, BONE, anchor="lm")


def pile(d, x, y, u, n, word, right=False):
    """The draw or discard pile: a small stack of card backs and its count."""
    for i in range(3):
        o = i * 4 * u
        rr(d, (x + o, y - o, x + o + 54 * u, y - o + 76 * u), 6 * u, fill=BOTTLE_2, outline=BONE_D, width=max(1, int(2 * u)))
    mark(d, x + 8 * u + 27 * u, y - 8 * u + 40 * u, 12 * u, ROSE, 3 * u)
    text(d, (x + 35 * u, y + 96 * u), f"{word} {n}", 20 * u, BONE, anchor="mm", stroke=3 * u, stroke_fill=BOTTLE)


def run_bar(im, W, u, act, place, hp, mx, scrip_n, herd, fittings=(), deck=14):
    """The run's bar across the top: where the train is, Daisy's health, scrip, the herd aboard, the fittings on the
    engine, the deck. Flat."""
    h = 70 * u
    panel(im, (0, 0, W, h), 0, fill=BOTTLE + (238,))
    d = ImageDraw.Draw(im)
    text(d, (24 * u, h / 2 + 2 * u), act, 26 * u, LIME, anchor="lm")
    x = 24 * u + text_w(act, 26 * u) + 18 * u
    text(d, (x, h / 2 + 2 * u), place, 26 * u, BONE, anchor="lm")
    x = W * 0.36
    heart(d, x, h / 2, 14 * u, ROSE)
    text(d, (x + 22 * u, h / 2 + 2 * u), f"{hp}/{mx}", 26 * u, BONE, anchor="lm")
    x += 150 * u
    scrip(d, x, h / 2, 13 * u, BONE_D, BOTTLE)
    text(d, (x + 24 * u, h / 2 + 2 * u), str(scrip_n), 26 * u, BONE, anchor="lm")
    x += 110 * u
    cow_head(d, x, h / 2 + 2 * u, 16 * u, BONE)
    text(d, (x + 24 * u, h / 2 + 2 * u), str(herd), 26 * u, BONE, anchor="lm")
    x += 110 * u
    for f in fittings:
        if f is not None:
            p = f.copy()
            p.thumbnail((int(48 * u), int(48 * u)), Image.LANCZOS)
            im.paste(p, (int(x), int(h / 2 - p.height / 2)), p)
        x += 56 * u
    d = ImageDraw.Draw(im)
    text(d, (W - 24 * u, h / 2 + 2 * u), f"Deck {deck}", 24 * u, BONE, anchor="rm")
    return h


def caption(im, cx, y, u, who, line, maxw):
    """A line said: the speaker's name and the words on a flat panel."""
    d = ImageDraw.Draw(im)
    s = 28 * u
    full = f"{who}: {line}" if who else line
    sz = fit(full, s, maxw - 40 * u, "body")
    w = text_w(full, sz, "body") + 40 * u
    panel(im, (cx - w / 2, y, cx + w / 2, y + sz * 1.9), 10 * u, fill=BOTTLE + (225,))
    d = ImageDraw.Draw(im)
    if who:
        wx = cx - w / 2 + 20 * u
        text(d, (wx, y + sz * 0.95), f"{who}:", sz, LIME, kind="body", anchor="lm")
        text(d, (wx + text_w(f"{who}: ", sz, "body"), y + sz * 0.95), line, sz, BONE, kind="body", anchor="lm")
    else:
        text(d, (cx, y + sz * 0.95), line, sz, BONE, kind="body", anchor="mm")
