"""Draft-1's drawn parts: the print treatment in code (T6, The Buried Sun).

Everything that is not a face is drawn here, never generated (LN9, LN15 item 3): the ground and strata of each place,
lights, item icons, card frames with their rarity convention, intent stamps, status chips, bars, the cross-section's
cells and the Hanging House. The look is the generated pictures' look: flat inks with a slight registration offset, one
carved indigo keyline, cool paper with a grain too faint to read as an edge.

Every drawing function works on a `Plate`: an RGBA image at SS times the output size, so curves come out clean when
the plate is reduced.
"""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SS = 2  # supersampling

# The inks. Every colour a drawn part uses is one of these. The dark is deep indigo at L* 22 or more, never black.
INK = {
    "paper": "#EEF2F4", "frost": "#E2ECF4", "key": "#2A3468", "deep": "#2E3672", "night": "#2B3A7A",
    "prussian": "#1E4D8C", "azure": "#3A8FD6", "sky": "#B9D8EE", "slate": "#6F86A8", "slate_dk": "#4E6696",
    "slate_lt": "#9DB2CF", "quartz": "#F4F7FA", "seaglass": "#6CCBB0", "moss": "#4FBF7A", "lamp": "#DDF5E4",
    "cyan": "#3CC6D6", "brine": "#9FE6EC", "salt": "#F3F6F4", "salt_sh": "#D9D2EE", "violet": "#6B55B8",
    "violet_dk": "#4A3C93", "lilac": "#BCA9E3", "lilac_lt": "#E3DAF3", "flesh": "#EBD3C2", "gold": "#E8C35A",
    "noon": "#F7F6FB", "metal": "#D8D4F0",
}

FONTS = Path("/System/Library/Fonts/Supplemental")


def rgb(name, a=255):
    h = INK.get(name, name).lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def font(size, face="gill-bold"):
    path, index = {"gill-bold": ("GillSans.ttc", 1), "gill": ("GillSans.ttc", 0), "rock": ("Rockwell.ttc", 2),
                   "rock-reg": ("Rockwell.ttc", 0)}[face]
    return ImageFont.truetype(str(FONTS / path), int(size * SS), index=index)


class Plate:
    """An RGBA drawing surface at SS times (w, h)."""

    def __init__(self, w, h, ground="paper", seed=1):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0) if ground is None else rgb(ground))
        self.d = ImageDraw.Draw(self.im)
        self.rng = random.Random(seed)
        self.texts = []  # every string drawn, for the words-at-rest count

    # coordinates are in output pixels; these scale them
    def p(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def jitter(self, pts, amp=1.2):
        return [(x + self.rng.uniform(-amp, amp), y + self.rng.uniform(-amp, amp)) for x, y in pts]

    def poly(self, pts, fill, key="key", width=2.0, offset=(1.5, 1.0), jitter=1.0):
        """A flat ink shape printed a hair off its keyline, as a two-block print registers."""
        pts = self.jitter(pts, jitter) if jitter else pts
        if fill:
            self.d.polygon(self.p([(x + offset[0], y + offset[1]) for x, y in pts]), fill=rgb(fill) if isinstance(fill, str) else fill)
        if key and width:
            self.d.line(self.p(pts + [pts[0]]), fill=rgb(key), width=max(1, int(width * SS)), joint="curve")

    def ellipse(self, box, fill, key="key", width=2.0, offset=(1.5, 1.0)):
        x0, y0, x1, y1 = box
        if fill:
            self.d.ellipse([(x0 + offset[0]) * SS, (y0 + offset[1]) * SS, (x1 + offset[0]) * SS, (y1 + offset[1]) * SS],
                           fill=rgb(fill) if isinstance(fill, str) else fill)
        if key and width:
            self.d.ellipse([x0 * SS, y0 * SS, x1 * SS, y1 * SS], outline=rgb(key), width=max(1, int(width * SS)))

    def rrect(self, box, r, fill, key="key", width=2.0, offset=(1.5, 1.0)):
        x0, y0, x1, y1 = box
        if fill:
            self.d.rounded_rectangle([(x0 + offset[0]) * SS, (y0 + offset[1]) * SS, (x1 + offset[0]) * SS, (y1 + offset[1]) * SS],
                                     radius=r * SS, fill=rgb(fill) if isinstance(fill, str) else fill)
        if key and width:
            self.d.rounded_rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], radius=r * SS, outline=rgb(key), width=max(1, int(width * SS)))

    def line(self, pts, colour="key", width=2.0):
        self.d.line(self.p(pts), fill=rgb(colour), width=max(1, int(width * SS)), joint="curve")

    def text(self, xy, s, size, colour="key", face="gill-bold", anchor="la"):
        self.texts.append(s)
        self.d.text((xy[0] * SS, xy[1] * SS), s, font=font(size, face), fill=rgb(colour), anchor=anchor)

    def text_w(self, s, size, face="gill-bold"):
        return self.d.textlength(s, font=font(size, face)) / SS

    def paste(self, sprite, xy):
        """Paste an RGBA image given at output scale, top-left at xy."""
        sp = sprite.resize((sprite.width * SS, sprite.height * SS), Image.LANCZOS)
        self.im.alpha_composite(sp, (int(xy[0] * SS), int(xy[1] * SS)))

    def done(self, grain=3.0, seed=7):
        """Reduce to output size and lay a paper grain too faint for the edge measure (Sobel on luma above 80)."""
        out = self.im.resize((self.w, self.h), Image.LANCZOS).convert("RGB")
        if grain:
            rs = np.random.default_rng(seed)
            n = rs.normal(0, grain, (self.h // 2 + 1, self.w // 2 + 1))
            n = np.kron(n, np.ones((2, 2)))[: self.h, : self.w]
            a = np.asarray(out).astype(float) + n[..., None]
            out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        return out


# ---- sprites ---------------------------------------------------------------------------------------------------

def load_sprite(path, height):
    """A matted figure cropped to its alpha and scaled to a height in output pixels."""
    im = Image.open(path).convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    s = height / im.height
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)


def stand(plate, sprite, cx, feet, shadow=True):
    """Stand a figure with its feet on a line, centred on cx, with a flat ink shadow under it (none in the noon)."""
    if shadow:
        w = sprite.width * 0.42
        plate.ellipse((cx - w, feet - 9, cx + w, feet + 9), fill=rgb("deep", 70), key=None)
    plate.paste(sprite, (cx - sprite.width / 2, feet - sprite.height + 4))


# ---- glyphs (intents, statuses, icons): each draws in a box (x, y, size) ------------------------------------------

def g_strike(pl, x, y, s, ink="key"):
    """A pick: the attack glyph."""
    pl.line([(x + 0.25 * s, y + 0.85 * s), (x + 0.68 * s, y + 0.3 * s)], ink, 0.11 * s)
    pl.d.arc([(x + 0.2 * s) * SS, (y + 0.05 * s) * SS, (x + 1.0 * s) * SS, (y + 0.7 * s) * SS], 200, 300, fill=rgb(ink), width=int(0.13 * s * SS))


def g_wall(pl, x, y, s, fill="slate_lt"):
    """A pit prop: a post under a cap-piece, wedged against the roof. Guard (never stacked stones, which read as cubes)."""
    pl.poly([(x + 0.1 * s, y + 0.12 * s), (x + 0.9 * s, y + 0.06 * s), (x + 0.92 * s, y + 0.26 * s), (x + 0.08 * s, y + 0.3 * s)], fill, width=0.07 * s, offset=(0.6, 0.4), jitter=0)
    pl.poly([(x + 0.38 * s, y + 0.28 * s), (x + 0.62 * s, y + 0.27 * s), (x + 0.6 * s, y + 0.9 * s), (x + 0.4 * s, y + 0.9 * s)], fill, width=0.07 * s, offset=(0.6, 0.4), jitter=0)
    pl.line([(x + 0.18 * s, y + 0.94 * s), (x + 0.82 * s, y + 0.94 * s)], "key", 0.08 * s)


def g_rise(pl, x, y, s, ink="moss"):
    """Two chevrons up: grows stronger."""
    for k in (0, 0.32):
        pl.line([(x + 0.18 * s, y + (0.62 + k) * s - 0.18 * s), (x + 0.5 * s, y + (0.3 + k) * s - 0.18 * s), (x + 0.82 * s, y + (0.62 + k) * s - 0.18 * s)], ink, 0.12 * s)


def g_rime(pl, x, y, s, ink="azure"):
    """A six-armed frost star: weakens (rime)."""
    cx, cy, r = x + s / 2, y + s / 2, 0.42 * s
    for k in range(3):
        a = math.pi / 3 * k + math.pi / 2
        pl.line([(cx - r * math.cos(a), cy - r * math.sin(a)), (cx + r * math.cos(a), cy + r * math.sin(a))], ink, 0.1 * s)


def g_lamp(pl, x, y, s):
    """A lampstone: lit."""
    pts = [(x + 0.5 * s, y + 0.08 * s), (x + 0.86 * s, y + 0.42 * s), (x + 0.62 * s, y + 0.92 * s), (x + 0.3 * s, y + 0.9 * s), (x + 0.12 * s, y + 0.45 * s)]
    pl.poly(pts, "lamp", width=0.08 * s, offset=(0.6, 0.4), jitter=0)
    pl.line([(x + 0.5 * s, y + 0.1 * s), (x + 0.45 * s, y + 0.88 * s)], "seaglass", 0.06 * s)


def g_hidden(pl, x, y, s):
    """An unread intent: what stands past the light."""
    pl.text((x + s / 2, y + s / 2 + 0.04 * s), "?", 0.9 * s, "lilac", "rock", "mm")


def g_ore(pl, x, y, s, fill="slate_lt"):
    """A lump of bluesilver: a rounded nugget with veins of the ore's blue (never a faceted cube)."""
    pts = []
    for k in range(11):
        a = 2 * math.pi * k / 11
        r = 0.4 * s * (1 + 0.16 * math.sin(3 * a + 1) + 0.08 * math.cos(5 * a))
        pts.append((x + 0.5 * s + r * math.cos(a) * 1.08, y + 0.55 * s + r * math.sin(a) * 0.82))
    pl.poly(pts, fill, width=0.08 * s, offset=(0.6, 0.4), jitter=0)
    pl.line([(x + 0.28 * s, y + 0.48 * s), (x + 0.45 * s, y + 0.58 * s), (x + 0.62 * s, y + 0.45 * s)], "azure", 0.07 * s)
    pl.line([(x + 0.5 * s, y + 0.72 * s), (x + 0.7 * s, y + 0.66 * s)], "azure", 0.07 * s)


def g_bread(pl, x, y, s):
    pl.ellipse((x + 0.08 * s, y + 0.3 * s, x + 0.92 * s, y + 0.85 * s), "lilac_lt", width=0.08 * s, offset=(0.6, 0.4))
    for k in (0.32, 0.5, 0.68):
        pl.line([(x + k * s, y + 0.42 * s), (x + (k + 0.08) * s, y + 0.62 * s)], "key", 0.05 * s)


def g_coin(pl, x, y, s):
    pl.ellipse((x + 0.1 * s, y + 0.1 * s, x + 0.9 * s, y + 0.9 * s), "sky", width=0.08 * s, offset=(0.6, 0.4))
    pl.ellipse((x + 0.4 * s, y + 0.4 * s, x + 0.6 * s, y + 0.6 * s), "paper", width=0.05 * s, offset=(0, 0))


def g_heart(pl, x, y, s):
    """Health: a drop of sea-glass (not the founder's heart row)."""
    pts = [(x + 0.5 * s, y + 0.06 * s)]
    for k in range(13):
        a = math.pi * k / 12
        pts.append((x + 0.5 * s + 0.36 * s * math.cos(a), y + 0.6 * s + 0.32 * s * math.sin(a)))
    pl.poly(pts, "seaglass", width=0.08 * s, offset=(0.6, 0.4), jitter=0)


def g_splinter(pl, x, y, s):
    pts = [(x + 0.55 * s, y + 0.02 * s), (x + 0.7 * s, y + 0.5 * s), (x + 0.5 * s, y + 0.98 * s), (x + 0.34 * s, y + 0.5 * s)]
    pl.poly(pts, "quartz", width=0.07 * s, offset=(0, 0), jitter=0)
    pl.poly([(x + 0.52 * s, y + 0.35 * s), (x + 0.58 * s, y + 0.5 * s), (x + 0.5 * s, y + 0.66 * s), (x + 0.45 * s, y + 0.5 * s)], "gold", key=None, offset=(0, 0), jitter=0)


def g_slate(pl, x, y, s):
    pl.poly([(x + 0.1 * s, y + 0.3 * s), (x + 0.85 * s, y + 0.18 * s), (x + 0.92 * s, y + 0.62 * s), (x + 0.15 * s, y + 0.78 * s)], "slate", width=0.07 * s, offset=(0.6, 0.4), jitter=0)
    pl.line([(x + 0.2 * s, y + 0.5 * s), (x + 0.8 * s, y + 0.4 * s)], "slate_lt", 0.05 * s)


GLYPHS = {"strike": g_strike, "guard": g_wall, "rise": g_rise, "rime": g_rime, "lit": g_lamp, "hidden": g_hidden,
          "ore": g_ore, "bread": g_bread, "coin": g_coin, "health": g_heart, "splinter": g_splinter, "slate": g_slate}


def glyph(pl, name, x, y, s):
    GLYPHS[name](pl, x, y, s)


# ---- interface parts ------------------------------------------------------------------------------------------------

def stamp(pl, cx, y, kind, number, s=1.0, unlit=False):
    """An intent: a square stamp holding a glyph and a number (direction B's stamps, L74). Unlit: a dashed stamp, '?'."""
    h = 44 * s
    w = max(86 * s, 58 * s + pl.text_w(str(number), 25 * s)) if number != "" else 60 * s
    x0 = cx - w / 2
    if unlit:
        pl.rrect((x0, y, x0 + w, y + h), 6 * s, rgb("deep", 150), key="lilac", width=2 * s, offset=(0, 0))
        glyph(pl, "hidden", cx - h / 2, y, h)
        return
    pl.rrect((x0, y, x0 + w, y + h), 6 * s, "paper", width=2.4 * s)
    pl.rrect((x0 + 4 * s, y + 4 * s, x0 + w - 4 * s, y + h - 4 * s), 4 * s, None, key="key", width=1 * s)
    if number == "":  # a kind alone (the run's lit cells): the glyph centred
        glyph(pl, kind, cx - 16 * s, y + 6 * s, 32 * s)
        return
    glyph(pl, kind, x0 + 8 * s, y + 6 * s, 32 * s)
    pl.text((x0 + w - 10 * s, y + h / 2 + 1 * s), str(number), 25 * s, "key", "gill-bold", "rm")


def chip(pl, x, y, kind, count, s=1.0, fill="paper"):
    """A status: a chip with its glyph and a count, set under its owner."""
    w, h = 48 * s, 26 * s
    pl.rrect((x, y, x + w, y + h), 12 * s, fill, width=1.8 * s)
    glyph(pl, kind, x + 4 * s, y + 3 * s, 20 * s)
    pl.text((x + w - 8 * s, y + h / 2 + 1 * s), str(count), 16 * s, "key", "gill-bold", "rm")
    return w


def bar(pl, cx, y, value, most, s=1.0, fill="seaglass", width=150, guard=0):
    """A health bar: an ink trough, a flat fill, the numbers in it. A guard sits beside it as a stamp."""
    w, h = width * s, 16 * s
    x0 = cx - w / 2
    pl.rrect((x0, y, x0 + w, y + h), 8 * s, "lilac_lt", width=1.8 * s, offset=(0, 0))
    f = max(0.0, min(1.0, value / most))
    if f > 0:
        pl.rrect((x0 + 2 * s, y + 2 * s, x0 + 2 * s + (w - 4 * s) * f, y + h - 2 * s), 6 * s, fill, key=None, offset=(0, 0))
    pl.text((cx, y + h / 2 + 1 * s), f"{value}/{most}", 13 * s, "key", "gill-bold", "mm")
    if guard:
        g = 30 * s
        pl.rrect((x0 - g - 4 * s, y - 7 * s, x0 - 4 * s, y + h + 7 * s), 5 * s, "slate_lt", width=1.8 * s)
        pl.text((x0 - g / 2 - 4 * s, y + h / 2 + 1 * s), str(guard), 14 * s, "key", "gill-bold", "mm")


RARITY = ("common", "uncommon", "rare")


def card(pl, x, y, w, art, name, cost, rarity, line, s=1.0, tilt=0.0):
    """A card at hand size. Rarity is on the frame and in a seal, by shape as well as ink:
    common: one keyline, a hollow seal; uncommon: a second, azure rule inside the keyline, a half seal;
    rare: a violet band inside the keyline with four morning-star corners, a full seal with a star."""
    h = w * 1.4
    c = Plate(int(w) + 8, int(h) + 8, ground=None)
    o = 3
    c.rrect((o, o, o + w, o + h), 9 * s, "paper", width=2.6 * s, offset=(1.2, 1.2))
    if rarity == "uncommon":
        c.rrect((o + 6 * s, o + 6 * s, o + w - 6 * s, o + h - 6 * s), 6 * s, None, key="azure", width=2.2 * s)
    if rarity == "rare":
        c.rrect((o + 5 * s, o + 5 * s, o + w - 5 * s, o + h - 5 * s), 7 * s, None, key="violet", width=5 * s)
        for cx, cy in ((o + 11 * s, o + 11 * s), (o + w - 11 * s, o + 11 * s), (o + 11 * s, o + h - 11 * s), (o + w - 11 * s, o + h - 11 * s)):
            star(c, cx, cy, 6.5 * s, "noon")
    # the picture window
    pw0, pw1 = o + 12 * s, o + w - 12 * s
    ph0, ph1 = o + 40 * s, o + 40 * s + (w - 24 * s) * 0.82
    if art is not None:
        a = art.copy().convert("RGBA")
        tw, th = int(pw1 - pw0), int(ph1 - ph0)
        sc = max(tw / a.width, th / a.height)
        a = a.resize((max(1, round(a.width * sc * SS)), max(1, round(a.height * sc * SS))), Image.LANCZOS)
        a = a.crop(((a.width - tw * SS) // 2, (a.height - th * SS) // 2, (a.width - tw * SS) // 2 + tw * SS, (a.height - th * SS) // 2 + th * SS))
        c.im.alpha_composite(a, (int(pw0 * SS), int(ph0 * SS)))
        c.rrect((pw0, ph0, pw1, ph1), 2 * s, None, width=2 * s)
    else:  # no picture yet: drawn in code and listed (DESIGN 7.1)
        c.rrect((pw0, ph0, pw1, ph1), 2 * s, "slate_lt", width=2 * s, offset=(0, 0))
        glyph(c, line[0], (pw0 + pw1) / 2 - 30 * s, (ph0 + ph1) / 2 - 30 * s, 60 * s)
    # name, cost, the effect line as glyph and number
    size = 15 * s if c.text_w(name, 15 * s) < w - 46 * s else 15 * s * (w - 46 * s) / c.text_w(name, 15 * s)
    c.text((o + w / 2 + 12 * s, o + 24 * s), name, size, "key", "gill-bold", "mm")
    c.ellipse((o - 2 * s, o - 2 * s, o + 30 * s, o + 30 * s), "prussian", width=2.4 * s, offset=(1, 1))
    c.text((o + 14 * s, o + 15 * s), str(cost), 19 * s, "paper", "gill-bold", "mm")
    gy = ph1 + 8 * s
    glyph(c, line[0], o + w / 2 - 34 * s, gy, 28 * s)
    c.text((o + w / 2 + 14 * s, gy + 15 * s), str(line[1]), 22 * s, "key", "gill-bold", "mm")
    # the rarity seal
    sx, sy, r = o + w / 2, o + h - 14 * s, 7 * s
    if rarity == "common":
        c.ellipse((sx - r, sy - r, sx + r, sy + r), None, width=1.8 * s)
    elif rarity == "uncommon":
        c.ellipse((sx - r, sy - r, sx + r, sy + r), None, width=1.8 * s)
        c.d.pieslice([(sx - r) * SS, (sy - r) * SS, (sx + r) * SS, (sy + r) * SS], 90, 270, fill=rgb("azure"))
    else:
        c.ellipse((sx - r - 1 * s, sy - r - 1 * s, sx + r + 1 * s, sy + r + 1 * s), "violet", width=1.8 * s, offset=(0, 0))
        star(c, sx, sy, 5 * s, "noon")
    pl.texts.extend(c.texts)
    im = c.im.resize((c.w, c.h), Image.LANCZOS)
    if tilt:
        im = im.rotate(tilt, resample=Image.BICUBIC, expand=True)
    pl.paste(im, (x - 3, y - 3))


def star(pl, cx, cy, r, fill):
    pts = []
    for k in range(16):
        rr = r if k % 2 == 0 else r * 0.42
        a = math.pi / 8 * k - math.pi / 2
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    pl.poly(pts, fill, width=1.0, offset=(0, 0), jitter=0)


def card_back(pl, x, y, w, s=1.0):
    h = w * 1.4
    pl.rrect((x, y, x + w, y + h), 7 * s, "prussian", width=2.2 * s)
    pl.rrect((x + 6 * s, y + 6 * s, x + w - 6 * s, y + h - 6 * s), 4 * s, None, key="sky", width=1.4 * s)
    g_splinter(pl, x + w / 2 - 12 * s, y + h / 2 - 16 * s, 32 * s)


def button(pl, cx, cy, label, s=1.0, fill="prussian", ink="paper"):
    w = pl.text_w(label, 20 * s, "rock") + 44 * s
    h = 44 * s
    pl.rrect((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), 10 * s, fill, width=2.6 * s)
    pl.rrect((cx - w / 2 + 5 * s, cy - h / 2 + 5 * s, cx + w / 2 - 5 * s, cy + h / 2 - 5 * s), 6 * s, None, key="sky", width=1.2 * s)
    pl.text((cx, cy + 1 * s), label, 20 * s, ink, "rock", "mm")
