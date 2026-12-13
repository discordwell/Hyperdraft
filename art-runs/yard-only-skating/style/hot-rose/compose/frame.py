"""The kept style's drawn parts: the inks, the type, and every piece of a screen drawn in code rather than painted: the
run bar, the plates under the figures, intents, status chips, the hand's cut-out cards with their rarity stars,
Energy, End turn, the piles, the speech strip and the small icons. Pillow only. From the second draft's frame.py.

- The page is printed: cool white paper, the slate key ink for line (never black), and flat inks inside it. Hot rose
  is Scuff's (her health, her pen, a card's cost, Energy, End turn). Ultraviolet is the dark gods' alone (a debt).
  Cyan is Block and an uncommon card's stars. No orange, no red, no black.
- Panels are flat (L61). Energy is a skate wheel seen face-on with the count on its hub; End turn is a sticker cut
  like a board's kicktail. Both keep their plain words.
- A chip has one ink: whose it is shows in its glyph's ink, never in its edge. A plate carries no name.
- Type: League Gothic for cut-out letters and numbers, Courier Prime for typed lines and for what a skater wrote (its
  italic). Both are faces the yard already ships (yard/node_modules/@fontsource), read from there.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

# ---- inks ---------------------------------------------------------------------------------------------------------

PAPER = (238, 240, 236)  # cool white paper (L* 95)
PAPER_2 = (222, 226, 226)  # paper in shade, a photocopy's grey
PAPER_3 = (200, 205, 208)
INK = (60, 64, 80)  # the key ink as the image tool prints it from the packet: a deep cool slate, never black
INK_2 = (104, 108, 122)  # a worn ink line, pencil
ROSE = (240, 56, 150)  # the skaters' spot ink, a dayglo magenta-pink: hue 329, the rose band
ROSE_D = (186, 30, 110)
ROSE_L = (250, 170, 210)
UV = (124, 52, 220)  # the dark gods' light, ultraviolet: hue 266, the violet band
UV_L = (190, 160, 245)
COBALT = (42, 78, 198)  # Act 1's ink: the city's cold haze; hue 232, the blue band
COBALT_L = (150, 164, 222)
HAZE = (200, 208, 236)
AZURE = (40, 160, 235)  # Act 3's painted noon; hue 209, the azure band
AZURE_L = (160, 204, 242)
ACID = (118, 208, 100)  # the brutes' green; hue 111, the green band
CYAN = (24, 174, 176)  # Wheels's jacket, a Block shield; hue 184, the cyan band
PLUM = (110, 42, 88)  # the lord's and the Attendants' coats; hue 293, the magenta band
LEMON = (232, 238, 110)  # brass done in a cool lemon ink; hue 56, the yellow band
SLATE = (128, 136, 150)
CONCRETE = (198, 200, 202)
CONCRETE_2 = (172, 176, 180)
MUD = (152, 162, 142)
VERDIGRIS = (96, 170, 150)  # the city's roofs and bells, the wreck at the front

# ---- type ---------------------------------------------------------------------------------------------------------

FONTS = Path(__file__).resolve().parents[5] / "yard" / "node_modules" / ".pnpm"
FACES = {
    "cut": "@fontsource+league-gothic@*/node_modules/@fontsource/league-gothic/files/league-gothic-latin-400-normal.woff",
    "type": "@fontsource+courier-prime@*/node_modules/@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff",
    "type-bold": "@fontsource+courier-prime@*/node_modules/@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff",
    "hand": "@fontsource+courier-prime@*/node_modules/@fontsource/courier-prime/files/courier-prime-latin-700-italic.woff",
}
_fonts = {}
_files = {}


def font(size, kind="type"):
    size = max(6, int(round(size)))
    key = (kind, size)
    if key not in _fonts:
        if kind not in _files:
            found = sorted(FONTS.glob(FACES[kind]))
            if not found:
                raise SystemExit(f"the yard's own face for {kind} is not installed: {FACES[kind]} under yard/node_modules/.pnpm (pnpm install)")
            _files[kind] = str(found[-1])
        _fonts[key] = ImageFont.truetype(_files[kind], size)
    return _fonts[key]


def text(d, xy, s, size, fill, kind="type", anchor="la", stroke=0, stroke_fill=None):
    d.text(xy, s, font=font(size, kind), fill=fill, anchor=anchor, stroke_width=int(round(stroke)), stroke_fill=stroke_fill)


def text_w(s, size, kind="type"):
    return font(size, kind).getlength(s)


def fit(s, size, width, kind="type"):
    while size > 6 and text_w(s, size, kind) > width:
        size -= 1
    return size


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def wobble(pts, amp, seed=1):
    """A hand-drawn line: each point nudged a little, the same every time for one seed."""
    rnd = random.Random(seed)
    return [(x + rnd.uniform(-amp, amp), y + rnd.uniform(-amp, amp)) for x, y in pts]


def ink_rect(d, box, fill, u, w=3.0, seed=1, outline=INK):
    """A box cut from paper and outlined by hand: four slightly crooked sides."""
    x0, y0, x1, y1 = box
    pts = wobble([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 1.6 * u, seed)
    d.polygon(pts, fill=fill)
    d.line(pts + [pts[0]], fill=outline, width=max(1, round(w * u)), joint="curve")


def tape(im, cx, cy, w, h, angle, u):
    """A strip of clear tape holding a cut-out down: pale, a little grey."""
    lay = Image.new("RGBA", (round(w), round(h)), (226, 230, 226, 170))
    lay = lay.rotate(angle, expand=True, resample=Image.BICUBIC)
    im.paste(lay, (round(cx - lay.width / 2), round(cy - lay.height / 2)), lay)


def cut_letters(im, x, y, word, size, u, seed=3, inks=(PAPER, ROSE, PAPER, INK), anchor="l"):
    """A ransom-note title: each letter on its own scrap of paper, a little tilted. Returns its width."""
    rnd = random.Random(seed)
    d = ImageDraw.Draw(im)
    widths = []
    for i, ch in enumerate(word):
        if ch == " ":
            widths.append(size * 0.35)
            continue
        s = size * rnd.uniform(0.86, 1.05)
        widths.append(text_w(ch, s, "cut") + s * 0.32)
    total = sum(widths)
    cx = x - (total / 2 if anchor == "m" else 0)
    for i, ch in enumerate(word):
        w = widths[i]
        if ch == " ":
            cx += w
            continue
        s = size * rnd.uniform(0.86, 1.05)
        bg = inks[i % len(inks)]
        fg = INK if bg in (PAPER, ROSE_L, LEMON) else PAPER
        tile = Image.new("RGBA", (round(w), round(s * 1.32)), bg + (255,))
        td = ImageDraw.Draw(tile)
        td.text((tile.width / 2, tile.height / 2 + s * 0.04), ch, font=font(s, "cut"), fill=fg, anchor="mm")
        td.rectangle((0, 0, tile.width - 1, tile.height - 1), outline=INK, width=max(1, round(1.5 * u)))
        tile = tile.rotate(rnd.uniform(-7, 7), expand=True, resample=Image.BICUBIC)
        im.paste(tile, (round(cx), round(y - tile.height / 2 + rnd.uniform(-3, 3) * u)), tile)
        cx += w * 1.12
    return total * 1.12


# ---- icons, drawn in ink -------------------------------------------------------------------------------------------

def star(d, cx, cy, r, fill, outline=INK, w=2, points=5):
    pts = []
    for i in range(points * 2):
        a = -math.pi / 2 + i * math.pi / points
        rr_ = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rr_ * math.cos(a), cy + rr_ * math.sin(a)))
    d.polygon(pts, fill=fill, outline=outline)
    if w > 1:
        d.line(pts + [pts[0]], fill=outline, width=int(w), joint="curve")


def burst(d, cx, cy, r, fill, outline=INK, w=2):
    """A hit: a jagged comic burst."""
    pts = []
    rnd = random.Random(7)
    for i in range(18):
        a = i * math.pi * 2 / 18
        rr_ = r if i % 2 == 0 else r * rnd.uniform(0.45, 0.6)
        pts.append((cx + rr_ * math.cos(a), cy + rr_ * math.sin(a)))
    d.polygon(pts, fill=fill)
    d.line(pts + [pts[0]], fill=outline, width=int(w), joint="curve")


def sack(d, cx, cy, r, fill, w):
    """The Levy's empty sack: what they want off her."""
    d.polygon([(cx - r * 0.75, cy - r * 0.35), (cx + r * 0.75, cy - r * 0.35), (cx + r * 0.95, cy + r * 0.85), (cx - r * 0.95, cy + r * 0.85)], fill=fill, outline=INK)
    d.line([(cx - r * 0.75, cy - r * 0.35), (cx + r * 0.75, cy - r * 0.35), (cx + r * 0.95, cy + r * 0.85), (cx - r * 0.95, cy + r * 0.85), (cx - r * 0.75, cy - r * 0.35)], fill=INK, width=int(w), joint="curve")
    d.line([(cx - r * 0.5, cy - r * 0.6), (cx, cy - r * 0.35), (cx + r * 0.5, cy - r * 0.6)], fill=INK, width=int(w))


def jaws(d, cx, cy, r, fill, w):
    """A bite: two rows of square teeth."""
    d.pieslice((cx - r, cy - r * 0.9, cx + r, cy + r * 0.9), 180, 360, fill=fill, outline=INK, width=int(w))
    d.pieslice((cx - r, cy - r * 0.6, cx + r, cy + r * 1.0), 0, 180, fill=fill, outline=INK, width=int(w))
    for k in range(-2, 3):
        x = cx + k * r * 0.34
        d.rectangle((x - r * 0.13, cy - r * 0.1, x + r * 0.13, cy + r * 0.12), fill=PAPER, outline=INK)


def broom(d, cx, cy, r, fill, w):
    """A push off the ground: a broom sweeping."""
    d.line([(cx - r * 0.7, cy - r * 0.9), (cx + r * 0.25, cy + r * 0.3)], fill=INK, width=int(w * 1.6))
    d.polygon([(cx + r * 0.05, cy + r * 0.1), (cx + r * 0.55, cy - r * 0.2), (cx + r * 0.95, cy + r * 0.75), (cx + r * 0.25, cy + r * 0.95)], fill=fill, outline=INK)
    for k in range(4):
        t = k / 3
        d.line([(cx + r * (0.3 + 0.3 * t), cy + r * (0.15 - 0.1 * t)), (cx + r * (0.25 + 0.65 * t), cy + r * (0.95 - 0.2 * t))], fill=INK, width=max(1, int(w * 0.6)))


def shield(d, cx, cy, r, fill, w):
    pts = [(cx - r, cy - r * 0.85), (cx + r, cy - r * 0.85), (cx + r * 0.9, cy + r * 0.2), (cx, cy + r), (cx - r * 0.9, cy + r * 0.2)]
    d.polygon(pts, fill=fill)
    d.line(pts + [pts[0]], fill=INK, width=int(w), joint="curve")


def crack(d, x0, y0, x1, y1, u, seed=2):
    """A debt: a jagged crack of the key ink with ultraviolet at its edges, the dark gods' light."""
    rnd = random.Random(seed)
    pts = [(x0, y0)]
    n = 6
    for i in range(1, n):
        t = i / n
        pts.append((x0 + (x1 - x0) * t + rnd.uniform(-5, 5) * u, y0 + (y1 - y0) * t + rnd.uniform(-5, 5) * u))
    pts.append((x1, y1))
    d.line(pts, fill=UV, width=max(2, round(7 * u)), joint="curve")
    d.line(pts, fill=INK, width=max(1, round(2.6 * u)), joint="curve")


def coin(d, cx, cy, r, w):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=LEMON, outline=INK, width=int(w))
    d.ellipse((cx - r * 0.55, cy - r * 0.55, cx + r * 0.55, cy + r * 0.55), outline=INK, width=max(1, int(w * 0.7)))


def can(d, cx, cy, r, w):
    d.rounded_rectangle((cx - r * 0.55, cy - r, cx + r * 0.55, cy + r), radius=r * 0.2, fill=CYAN, outline=INK, width=int(w))
    d.line([(cx - r * 0.55, cy - r * 0.6), (cx + r * 0.55, cy - r * 0.6)], fill=INK, width=int(w))


def wheel_icon(d, cx, cy, r, fill, w):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=fill, outline=INK, width=int(w))
    d.ellipse((cx - r * 0.42, cy - r * 0.42, cx + r * 0.42, cy + r * 0.42), fill=PAPER_3, outline=INK, width=max(1, int(w * 0.7)))


def deck_icon(d, cx, cy, r, w):
    for k in range(3):
        o = (2 - k) * r * 0.16
        d.rectangle((cx - r * 0.6 + o, cy - r * 0.8 + o, cx + r * 0.6 + o, cy + r * 0.8 + o), fill=PAPER, outline=INK, width=max(1, int(w * 0.8)))


def zine_icon(d, cx, cy, r, w):
    d.polygon([(cx - r, cy - r * 0.7), (cx, cy - r * 0.5), (cx + r, cy - r * 0.7), (cx + r, cy + r * 0.75), (cx, cy + r * 0.95), (cx - r, cy + r * 0.75)], fill=PAPER, outline=INK)
    d.line([(cx, cy - r * 0.5), (cx, cy + r * 0.95)], fill=INK, width=max(1, int(w * 0.8)))
    d.line([(cx - r * 0.7, cy), (cx - r * 0.2, cy + r * 0.1)], fill=ROSE, width=max(1, int(w)))


def heart(d, cx, cy, r, fill, w):
    d.ellipse((cx - r, cy - r * 0.75, cx, cy + r * 0.2), fill=fill)
    d.ellipse((cx, cy - r * 0.75, cx + r, cy + r * 0.2), fill=fill)
    d.polygon([(cx - r * 0.97, cy - r * 0.12), (cx + r * 0.97, cy - r * 0.12), (cx, cy + r)], fill=fill)


def glyph(d, kind, cx, cy, r, fill, w):
    if kind == "hit":
        burst(d, cx, cy, r, fill, w=w)
    elif kind == "grab":
        sack(d, cx, cy, r * 0.85, fill, w)
    elif kind == "bite":
        jaws(d, cx, cy, r * 0.9, fill, w)
    elif kind == "push":
        broom(d, cx, cy, r * 0.9, fill, w)
    elif kind == "bell":
        d.pieslice((cx - r * 0.7, cy - r * 0.9, cx + r * 0.7, cy + r * 0.5), 180, 360, fill=VERDIGRIS, outline=INK, width=int(w))
        d.polygon([(cx - r * 0.7, cy - r * 0.2), (cx + r * 0.7, cy - r * 0.2), (cx + r * 0.95, cy + r * 0.6), (cx - r * 0.95, cy + r * 0.6)], fill=VERDIGRIS, outline=INK)
        d.ellipse((cx - r * 0.18, cy + r * 0.55, cx + r * 0.18, cy + r * 0.9), fill=INK)
    elif kind == "block":
        shield(d, cx, cy, r * 0.8, CYAN, w)
    elif kind == "debt":
        d.ellipse((cx - r * 0.8, cy - r * 0.8, cx + r * 0.8, cy + r * 0.8), fill=PAPER, outline=INK, width=int(w))
        crack(d, cx - r * 0.5, cy - r * 0.6, cx + r * 0.4, cy + r * 0.6, w / 2.5, seed=11)
    elif kind == "speed":
        for k in range(3):
            y = cy - r * 0.5 + k * r * 0.5
            d.line([(cx - r * 0.9 + k * r * 0.2, y), (cx + r * 0.7, y)], fill=INK, width=int(w))
        d.polygon([(cx + r * 0.5, cy - r * 0.7), (cx + r, cy), (cx + r * 0.5, cy + r * 0.7)], fill=fill, outline=INK)
    elif kind == "spin":
        d.arc((cx - r * 0.85, cy - r * 0.85, cx + r * 0.85, cy + r * 0.85), 200, 520, fill=INK, width=int(w * 1.2))
        d.polygon([(cx + r * 0.95, cy - r * 0.05), (cx + r * 0.55, cy - r * 0.45), (cx + r * 0.4, cy + r * 0.1)], fill=fill, outline=INK)
    elif kind == "shaken":
        for k in range(3):
            a = math.radians(-60 + k * 60)
            d.line([(cx + r * 0.3 * math.cos(a), cy + r * 0.3 * math.sin(a)), (cx + r * 0.9 * math.cos(a), cy + r * 0.9 * math.sin(a))], fill=INK, width=int(w))
        d.ellipse((cx - r * 0.25, cy - r * 0.25 + r * 0.3, cx + r * 0.25, cy + r * 0.25 + r * 0.3), fill=fill, outline=INK)


# ---- the fight's parts -------------------------------------------------------------------------------------------

def chip(d, x, y, u, kind, n, good):
    """A status chip under a plate: a paper tag in the one chip ink, its symbol and count. Whose it is shows in the
    glyph's ink: rose when it helps her, violet when it is the gods'."""
    w, h = 60 * u, 36 * u
    d.rounded_rectangle((x, y, x + w, y + h), radius=5 * u, fill=PAPER, outline=INK, width=max(1, round(2.2 * u)))
    glyph(d, kind, x + 18 * u, y + h / 2, 11 * u, ROSE if good else UV, max(1, round(2 * u)))
    text(d, (x + 44 * u, y + h / 2 + 1 * u), str(n), 24 * u, INK, "cut", anchor="mm")
    return w


def plate(d, cx, y, u, hp, mx, owner, chips=(), block=None, w=None):
    """The plate under a figure's feet (the shell's: health as numbers and a bar in the owner's ink, Block's shield,
    the status row under it; no name). Flat, and with no box of its own: the number and the bar lie on the ground,
    so the band where figures stand stays calm."""
    w = w or 236 * u
    h = 46 * u
    x0 = cx - w / 2
    bx = x0 + 10 * u
    if block:
        shield(d, bx + 18 * u, y + h / 2, 17 * u, CYAN, max(1, round(2.2 * u)))
        text(d, (bx + 18 * u, y + h / 2 + 1 * u), str(block), 22 * u, INK, "cut", anchor="mm")
        bx += 44 * u
    s = f"{hp}/{mx}"
    text(d, (bx, y + h / 2 + 1 * u), s, 30 * u, INK, "cut", anchor="lm")
    bx += text_w(s, 30 * u, "cut") + 10 * u
    bw = x0 + w - 12 * u - bx
    d.rectangle((bx, y + h / 2 - 8 * u, bx + bw, y + h / 2 + 8 * u), fill=PAPER_2, outline=INK, width=max(1, round(2 * u)))
    d.rectangle((bx + 2 * u, y + h / 2 - 6 * u, bx + 2 * u + (bw - 4 * u) * hp / mx, y + h / 2 + 6 * u), fill=owner)
    cx_ = x0
    for kind, n, good in chips:
        cx_ += chip(d, cx_, y + h + 8 * u, u, kind, n, good) + 8 * u


def intent(d, cx, y, u, kind, n):
    """A foe's intent over its head: an ink stamp, its symbol and a number."""
    r = 34 * u
    d.ellipse((cx - r * 1.55, y - r, cx + r * 1.55, y + r), fill=PAPER, outline=INK, width=max(2, round(3 * u)))
    glyph(d, kind, cx - r * 0.65, y, r * 0.7, UV_L if kind == "debt" else PAPER_3 if kind != "bite" else ACID, max(1, round(2.4 * u)))  # the symbol is the party's want
    text(d, (cx + r * 0.62, y + 2 * u), str(n), 40 * u, INK, "cut", anchor="mm")


def rarity_stars(d, x, y, u, rarity):
    """The rarity mark on a card's frame: one paper star for common, two cyan for uncommon, three rose for rare; the
    count carries it for a player who cannot tell the inks."""
    n, fill = {"common": (1, PAPER), "uncommon": (2, CYAN), "rare": (3, ROSE)}[rarity]
    for i in range(n):
        star(d, x - i * 22 * u, y, 11 * u, fill, INK, max(1, round(1.8 * u)))


def card(im, x, y, u, name, art, cost, rarity, line, seed=1):
    """A card in the hand: a cut-out of photocopied paper taped at the top, the cost in an inked ring, the picture,
    the name in typed capitals, one line typed, the rarity stars in the frame's corner."""
    w, h = 200 * u, 286 * u
    rnd = random.Random(seed)
    d = ImageDraw.Draw(im)
    # a paper shadow, a little offset: the cut-out lies on the screen
    d.polygon(wobble([(x + 5 * u, y + 7 * u), (x + w + 5 * u, y + 7 * u), (x + w + 5 * u, y + h + 7 * u), (x + 5 * u, y + h + 7 * u)], 1.2 * u, seed + 3), fill=mix(PAPER_3, INK_2, 0.35))
    ink_rect(d, (x, y, x + w, y + h), PAPER, u, w=3, seed=seed)
    pw, ph = w - 20 * u, 128 * u
    if art is not None:
        a = art.convert("RGB")
        k = max(pw / a.width, ph / a.height)
        a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.LANCZOS)
        a = a.crop(((a.width - pw) // 2, (a.height - ph) // 2, (a.width - pw) // 2 + round(pw), (a.height - ph) // 2 + round(ph)))
        im.paste(a, (round(x + 10 * u), round(y + 44 * u)))
    d.rectangle((x + 10 * u, y + 44 * u, x + 10 * u + pw, y + 44 * u + ph), outline=INK, width=max(1, round(2.4 * u)))
    # the cost: an inked ring, hand-filled
    cx, cy, r = x + 26 * u, y + 24 * u, 19 * u
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=ROSE_L, outline=INK, width=max(2, round(3 * u)))
    text(d, (cx, cy + 1 * u), str(cost), 28 * u, INK, "cut", anchor="mm")
    rarity_stars(d, x + w - 20 * u, y + 24 * u, u, rarity)
    s = fit(name.upper(), 22 * u, w - 24 * u, "type-bold")
    text(d, (x + w / 2, y + 196 * u), name.upper(), s, INK, "type-bold", anchor="mm")
    words = line.split()
    lines, cur = [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if text_w(t, 17 * u) > w - 28 * u:
            lines.append(cur)
            cur = wd
        else:
            cur = t
    lines.append(cur)
    for i, ln in enumerate(lines[:3]):
        text(d, (x + w / 2, y + 226 * u + i * 21 * u), ln, 17 * u, INK, anchor="mm")
    tape(im, x + w / 2 + rnd.uniform(-20, 20) * u, y + 2 * u, 70 * u, 22 * u, rnd.uniform(-8, 8), u)


def energy(im, cx, cy, r, u, n, mx, word="Energy"):
    """Energy, the skater's own: a skate wheel seen face-on, white urethane in the key ink's line, its count on the rose
    hub, and the word under it."""
    d = ImageDraw.Draw(im)
    d.ellipse((cx - r + 6 * u, cy - r + 8 * u, cx + r + 6 * u, cy + r + 8 * u), fill=mix(PAPER_3, INK_2, 0.35))
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=PAPER, outline=INK, width=max(2, round(4 * u)))
    d.ellipse((cx - r * 0.82, cy - r * 0.82, cx + r * 0.82, cy + r * 0.82), outline=INK_2, width=max(1, round(1.6 * u)))
    h = r * 0.58
    d.ellipse((cx - h, cy - h, cx + h, cy + h), fill=ROSE, outline=INK, width=max(2, round(3 * u)))
    for k in range(6):  # the bearing's balls, peeping round the hub
        a = math.radians(k * 60 + 30)
        bx, by = cx + r * 0.7 * math.cos(a), cy + r * 0.7 * math.sin(a)
        d.ellipse((bx - 4 * u, by - 4 * u, bx + 4 * u, by + 4 * u), fill=PAPER_3, outline=INK)
    text(d, (cx, cy + 2 * u), f"{n}/{mx}", r * 0.62, PAPER, "cut", anchor="mm", stroke=2 * u, stroke_fill=INK)
    text(d, (cx, cy + r + 24 * u), word, 24 * u, INK, "type-bold", anchor="mm")


def end_turn(im, box, u, word="End turn"):
    """End turn: a sticker slapped on, cut in the shape of a board's kicktail, ink on rose, its plain words."""
    x0, y0, x1, y1 = box
    d = ImageDraw.Draw(im)
    h = y1 - y0
    pts = [(x0 + h * 0.5, y0), (x1 - h * 0.15, y0), (x1, y0 + h * 0.5), (x1 - h * 0.15, y1), (x0 + h * 0.5, y1)]
    shadow = [(px + 6 * u, py + 8 * u) for px, py in pts]
    d.polygon(shadow, fill=mix(PAPER_3, INK_2, 0.35))
    d.polygon(pts, fill=ROSE)
    d.ellipse((x0, y0, x0 + h, y1), fill=ROSE)
    d.arc((x0, y0, x0 + h, y1), 90, 270, fill=INK, width=max(2, round(4 * u)))
    d.line(pts, fill=INK, width=max(2, round(4 * u)), joint="curve")
    for k in (0.02, 0.9):  # truck bolts, as on a tail, clear of the words
        bx = x0 + h * 0.5 + (x1 - x0 - h * 0.5) * k
        for dy in (-0.18, 0.18):
            d.ellipse((bx - 4 * u, y0 + h * (0.5 + dy) - 4 * u, bx + 4 * u, y0 + h * (0.5 + dy) + 4 * u), fill=INK)
    text(d, ((x0 + x1) / 2 + h * 0.15, (y0 + y1) / 2 + 2 * u), word, h * 0.42, PAPER, "cut", anchor="mm", stroke=2 * u, stroke_fill=INK)


def pile(d, x, y, u, n, word):
    """A pile: a short stack of photocopies, its count, its word."""
    for k in range(3):
        o = (2 - k) * 5 * u
        ink_rect(d, (x + o, y - o, x + o + 56 * u, y - o + 74 * u), PAPER, u, w=2, seed=k + 5)
    text(d, (x + 28 * u, y + 38 * u), str(n), 34 * u, INK, "cut", anchor="mm")
    text(d, (x + 28 * u, y + 96 * u), word, 18 * u, INK, "type-bold", anchor="mm")


def run_bar(im, W, u, act, place, hp, mx, coin_n, cans, parts=(), debts=0, deck=14):
    """The run bar: a strip of zine paper taped across the top, typed and hand-filled: the act and place as cut
    letters, her skin, coin, cans, the board parts fitted (their own pictures), the debts as cracks, the deck, the
    zine."""
    d = ImageDraw.Draw(im)
    h = 66 * u
    d.polygon(wobble([(0, 0), (W, 0), (W, h), (0, h + 4 * u)], 1.5 * u, 31), fill=PAPER)
    d.line(wobble([(0, h + 4 * u), (W * 0.5, h + 1 * u), (W, h)], 1.5 * u, 32), fill=INK, width=max(2, round(3 * u)))
    x = 22 * u
    x += cut_letters(im, x, h / 2, act.upper(), 30 * u, u, seed=len(place), inks=(PAPER, INK, ROSE, PAPER)) + 14 * u
    text(d, (x, h / 2 + 2 * u), place, 24 * u, INK, "type-bold", anchor="lm")
    x += text_w(place, 24 * u, "type-bold") + 34 * u
    heart(d, x + 14 * u, h / 2, 15 * u, ROSE, 2)
    text(d, (x + 36 * u, h / 2 + 2 * u), f"{hp}/{mx}", 26 * u, INK, "type-bold", anchor="lm")
    x += 36 * u + text_w(f"{hp}/{mx}", 26 * u, "type-bold") + 26 * u
    coin(d, x + 14 * u, h / 2, 14 * u, max(1, round(2.2 * u)))
    text(d, (x + 36 * u, h / 2 + 2 * u), str(coin_n), 26 * u, INK, "type-bold", anchor="lm")
    x += 36 * u + text_w(str(coin_n), 26 * u, "type-bold") + 26 * u
    can(d, x + 12 * u, h / 2, 15 * u, max(1, round(2.2 * u)))
    text(d, (x + 32 * u, h / 2 + 2 * u), str(cans), 26 * u, INK, "type-bold", anchor="lm")
    x += 32 * u + text_w(str(cans), 26 * u, "type-bold") + 30 * u
    for p in parts:  # the board parts fitted: their own pictures, small
        ph = h * 0.78
        k = ph / p.height
        pp = p.resize((max(1, round(p.width * k)), max(1, round(ph))), Image.LANCZOS)
        im.paste(pp, (round(x), round((h - ph) / 2)), pp)
        x += pp.width + 8 * u
    # the right end: debts, deck, zine
    rx = W - 24 * u
    zine_icon(d, rx - 20 * u, h / 2, 20 * u, max(1, round(2.4 * u)))
    rx -= 58 * u
    text(d, (rx, h / 2 + 2 * u), str(deck), 26 * u, INK, "type-bold", anchor="rm")
    deck_icon(d, rx - text_w(str(deck), 26 * u, "type-bold") - 22 * u, h / 2, 18 * u, max(1, round(2.2 * u)))
    rx -= text_w(str(deck), 26 * u, "type-bold") + 64 * u
    text(d, (rx, h / 2 + 2 * u), str(debts), 26 * u, INK, "type-bold", anchor="rm")
    glyph(d, "debt", rx - text_w(str(debts), 26 * u, "type-bold") - 22 * u, h / 2, 18 * u, UV_L, max(1, round(2.2 * u)))


def say(im, cx, y, u, who, line, maxw):
    """A speech strip: typed on a strip of paper, the speaker's name in cut capitals."""
    d = ImageDraw.Draw(im)
    s = 26 * u
    words = line.split()
    lines, cur = [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if text_w(t, s) > maxw - 60 * u:
            lines.append(cur)
            cur = wd
        else:
            cur = t
    lines.append(cur)
    width = max(text_w(ln, s) for ln in lines) + 60 * u
    width = max(width, text_w(who.upper(), 24 * u, "cut") + 60 * u)
    h = 44 * u + len(lines) * 34 * u
    x0 = cx - width / 2
    d.polygon(wobble([(x0 + 6 * u, y + 7 * u), (x0 + width + 6 * u, y + 7 * u), (x0 + width + 6 * u, y + h + 7 * u), (x0 + 6 * u, y + h + 7 * u)], 1.2 * u, 41), fill=mix(PAPER_3, INK_2, 0.35))
    ink_rect(d, (x0, y, x0 + width, y + h), PAPER, u, w=2.6, seed=42)
    text(d, (x0 + 24 * u, y + 24 * u), who.upper(), 24 * u, ROSE_D, "cut", anchor="lm")
    for i, ln in enumerate(lines):
        text(d, (x0 + 24 * u, y + 46 * u + i * 34 * u), ln, s, INK, anchor="la")
    tape(im, x0 + 10 * u, y + 4 * u, 56 * u, 20 * u, -30, u)
    tape(im, x0 + width - 10 * u, y + 4 * u, 56 * u, 20 * u, 30, u)
