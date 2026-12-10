"""The diorama's drawn parts (T6 r4, draft-2): everything on a screen that is not a rendered picture, drawn in code.

Tokens, chips, the course's blocks, frames and buttons are little blocks drawn the way the renderer lights them: a lit
top, a front, a shaded side, and the cast's indigo keyline. Nothing here is painted or generated. Glyphs are drawn
from blocks too, so an intent reads as a symbol and a number.
"""
from PIL import Image, ImageDraw, ImageFont

FONT = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"
KEY = (20, 23, 48)  # the renderer's keyline ink, look.json's keyline rgb
WHITE = (246, 248, 252)


def font(px):
    return ImageFont.truetype(FONT, max(8, int(px)))


def shade(c, k):
    return tuple(max(0, min(255, int(v * k))) for v in c[:3])


def mix(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def hexc(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def cube(d, x, y, w, h, c, depth=None, line=None):
    """A block seen from the front and a little above: a lit top strip, the front face, a shaded right side.
    (x, y) is the front face's top-left; w, h its size."""
    depth = depth if depth is not None else max(3, int(w * 0.16))
    lw = line if line is not None else max(2, int(w * 0.045))
    top = [(x, y), (x + depth, y - depth), (x + w + depth, y - depth), (x + w, y)]
    side = [(x + w, y), (x + w + depth, y - depth), (x + w + depth, y + h - depth), (x + w, y + h)]
    d.polygon(top, fill=shade(c, 1.22), outline=KEY, width=lw)
    d.polygon(side, fill=shade(c, 0.72), outline=KEY, width=lw)
    d.rectangle([x, y, x + w, y + h], fill=c, outline=KEY, width=lw)


def text(d, xy, s, px, fill=WHITE, anchor="la", stroke=None):
    f = font(px)
    if stroke:
        d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=max(1, int(px * 0.12)), stroke_fill=stroke)
    else:
        d.text(xy, s, font=f, fill=fill, anchor=anchor)


# --- glyphs, drawn from little blocks inside a box of side s at (x, y) -------------------------------------------

def glyph(d, kind, x, y, s, c):
    u = s / 8.0

    def b(i, j, w=1, h=1, col=None):
        d.rectangle([x + i * u, y + j * u, x + (i + w) * u - 1, y + (j + h) * u - 1], fill=col or c)

    if kind == "strike":  # a blow: a stepped slash
        for k in range(6):
            b(6 - k, 1 + k, 2, 1)
        b(1, 6, 2, 1)
    elif kind == "guard":  # a wall: three stones stacked
        b(0, 5, 3, 2); b(4, 5, 4, 2); b(1, 2, 5, 2); b(2, 0, 3, 1)
    elif kind == "rise":  # growing: a stepped arrow up
        b(3, 0, 2, 1); b(2, 1, 4, 1); b(1, 2, 6, 1); b(3, 3, 2, 5)
    elif kind == "hidden":  # unread: a question of blocks
        b(2, 0, 4, 1); b(1, 1, 1, 2); b(6, 1, 1, 2); b(4, 3, 2, 1); b(3, 4, 2, 1); b(3, 6, 2, 2)
    elif kind == "call":  # he calls his folk: three heads in a row
        for i in (0, 3, 6):
            b(i, 2, 2, 2); b(i, 5, 2, 3)
    elif kind == "reach":  # a long arm and a hand
        b(0, 4, 6, 1); b(6, 2, 1, 5); b(7, 2, 1, 1); b(7, 6, 1, 1)
    elif kind == "night":  # a crescent moon
        for j, (i0, w) in enumerate([(3, 3), (2, 2), (1, 2), (1, 2), (1, 2), (2, 2), (3, 3)]):
            b(i0, j, w, 1)
    elif kind == "rime":  # frost: a cross of blocks
        b(3, 0, 2, 8); b(0, 3, 8, 2); b(1, 1, 1, 1); b(6, 1, 1, 1); b(1, 6, 1, 1); b(6, 6, 1, 1)
    elif kind == "ravenous":  # a mouth with teeth
        b(0, 2, 8, 1); b(0, 6, 8, 1); b(0, 3, 1, 3); b(7, 3, 1, 3)
        for i in (1, 3, 5):
            b(i, 3, 1, 1); b(i + 1, 5, 1, 1)
    elif kind == "health":  # a drop
        b(3, 0, 2, 2); b(2, 2, 4, 2); b(1, 4, 6, 2); b(2, 6, 4, 2)
    elif kind == "ore":  # a lump of ore
        b(2, 1, 4, 2); b(1, 3, 6, 3); b(2, 6, 4, 1)
        b(3, 3, 1, 1, WHITE)
    elif kind == "deck":  # a stack of cards
        b(0, 2, 5, 6); b(2, 1, 5, 6, shade(c, 0.8)); b(3, 0, 5, 6)
    elif kind == "eyes":  # eyes in the dark
        b(1, 3, 2, 2); b(5, 3, 2, 2)
    elif kind == "chest":
        b(0, 2, 8, 6); b(0, 4, 8, 1, KEY); b(3, 3, 2, 2, (232, 201, 90))
    elif kind == "light":
        b(3, 0, 2, 8); b(1, 2, 6, 4)
    elif kind == "bread":
        b(1, 3, 6, 4); b(2, 2, 4, 1)
    elif kind == "stone":
        b(1, 2, 6, 5)


def token(d, cx, bottom, s, kind, n, c, glyph_col=WHITE, dim=False):
    """An intent token: a block floating over a figure, its glyph and its number on the front face."""
    w = int(s * 1.7) if n is not None else s
    x, y = int(cx - w / 2), int(bottom - s)
    col = shade(c, 0.6) if dim else c
    cube(d, x, y, w, s, col)
    g = int(s * 0.62)
    gx = x + int(s * 0.18)
    glyph(d, kind, gx, y + (s - g) // 2, g, glyph_col)
    if n is not None:
        text(d, (x + w - int(s * 0.14), y + s // 2), str(n), s * 0.62, glyph_col, "rm")


def chip(d, x, y, s, kind, n, c):
    """A status chip: a small block with its glyph and a count."""
    w = int(s * (1.9 if n is not None else 1.0))
    cube(d, x, y, w, s, c, depth=max(2, int(s * 0.18)))
    g = int(s * 0.64)
    glyph(d, kind, x + int(s * 0.18), y + (s - g) // 2, g, WHITE)
    if n is not None:
        text(d, (x + w - int(s * 0.12), y + s // 2), str(n), s * 0.62, WHITE, "rm")
    return w


def bar(d, x, y, w, h, frac, c, back, n_text=None):
    """A health bar of blocks: ten cells, each filled or empty."""
    d.rectangle([x - 3, y - 3, x + w + 3, y + h + 3], fill=KEY)
    d.rectangle([x, y, x + w, y + h], fill=back)
    fw = int(w * max(0.0, min(1.0, frac)))
    if fw > 0:
        d.rectangle([x, y, x + fw, y + h], fill=c)
        d.rectangle([x, y, x + fw, y + max(2, h // 5)], fill=shade(c, 1.2))
    if n_text:
        text(d, (x + w / 2, y + h + h * 0.35), n_text, h * 1.05, WHITE, "ma", KEY)


RARITY = {
    # the frame's corner blocks say how rare a card is; a rare one also wears a glowing gem block at its top
    "common": ((150, 170, 200), None),
    "uncommon": ((143, 216, 255), None),
    "rare": ((242, 207, 85), (255, 138, 192)),
}


# a card's border by what it does: a tool's bluesilver, a built thing's green, a light's lampstone mint
BORDER = {"strike": (79, 150, 230), "guard": (46, 160, 110), "light": (90, 210, 170), "reach": (79, 150, 230)}


def card(img, x, y, w, h, name, picture, cost, kind, n, rarity, face=(236, 240, 246), ink=(30, 36, 70)):
    """A card: a pale stone face, the picture in a window, its name, its cost as blocks along the bottom, and its
    number. The corner blocks are its rarity."""
    d = ImageDraw.Draw(img)
    lw = max(2, int(w * 0.02))
    d.rounded_rectangle([x, y, x + w, y + h], radius=int(w * 0.05), fill=BORDER.get(kind, (150, 160, 190)), outline=KEY, width=lw)
    inset = max(4, int(w * 0.035))
    d.rounded_rectangle([x + inset, y + inset, x + w - inset, y + h - inset], radius=int(w * 0.04), fill=face)
    pad = int(w * 0.07)
    win = (x + pad, y + int(h * 0.2), x + w - pad, y + int(h * 0.62))
    if picture is not None:
        pw, ph = win[2] - win[0], win[3] - win[1]
        src = picture
        sr = src.width / src.height
        tr = pw / ph
        if sr > tr:
            cw = int(src.height * tr)
            src = src.crop(((src.width - cw) // 2, 0, (src.width - cw) // 2 + cw, src.height))
        img.paste(src.convert("RGB").resize((pw, ph), Image.LANCZOS), (win[0], win[1]))
    d.rectangle(win, outline=KEY, width=lw)
    size = max(h * 0.085, 18)
    left = x + pad + int(w * 0.06)  # clear of the corner block
    while size > 10 and d.textlength(name, font=font(size)) > x + w - pad - left:
        size -= 1
    text(d, (left, y + int(h * 0.07)), name, size, ink)
    corner, gem = RARITY[rarity]
    cs = int(w * 0.11)
    for (cx, cy) in [(x - cs // 3, y - cs // 3), (x + w - cs + cs // 3, y - cs // 3)]:
        cube(d, cx, cy + cs // 4, cs, cs, corner, depth=max(2, cs // 5))
    if gem:
        g = int(cs * 0.9)
        cube(d, x + w // 2 - g // 2, y - g // 2, g, g, gem, depth=max(2, g // 5))
    # cost: one block a slot it takes
    bs = int(w * 0.13)
    for i in range(cost):
        cube(d, x + pad + i * (bs + 4), y + h - pad - bs, bs, bs, (120, 140, 176), depth=max(2, bs // 5))
    gs = int(h * 0.1)
    glyph(d, kind, x + int(w * 0.48), y + int(h * 0.7), gs, ink)
    if n is not None:
        text(d, (x + w - pad, y + int(h * 0.7) + gs // 2), str(n), h * 0.11, ink, "rm")


def button(d, x, y, w, h, label, c):
    cube(d, x, y, w, h, c, depth=int(h * 0.18))
    text(d, (x + w / 2, y + h / 2), label, h * 0.42, WHITE, "mm", KEY)
