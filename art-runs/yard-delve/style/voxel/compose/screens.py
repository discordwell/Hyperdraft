#!/usr/bin/env python3
"""The kept style's composed screens: a fight in each act's place, the run between fights and the home, at the size
grid's largest and smallest sizes (2560x1440, 1024x768), at the two strengths the owner's words ask for (LN48):

  figures   the asked step: the built figures, standing on a ground drawn flat in code.
  built     the step one beyond, the pick: the whole screen built. Each place is its kept plate (final/voxel/bg.*),
            laid as the shell lays a backdrop picture (cover, standing on the stage's bottom: packages/shell/src/stage/
            backdrop.ts coverRect), with the cut face of the ground under the stage drawn in code as blocks.

Every picture on a screen is a kept final; nothing is rendered for a screen alone. The furniture is drawn in code in
both strengths: the run bar, the plates under the feet, the intents (a symbol and a number), the course's blocks with
its laid cards and the forecast marks, Work, the hand (a card's frame is its metal, its rarity a lozenge), the piles.
Every part stands where the game's own fight layout puts it (yard/games/delve/client/table.tsx `fightLayout`, ported
below), in its design box (packages/shell/src/layout/screens.ts: 1024x768 to 1440x900, scaled to the window, centred).

  python3 screens.py            compose every screen into ../screens/, each with its figures' mask in ../screens/masks/
"""
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
import world  # noqa: E402

HERE = Path(__file__).resolve().parent
STYLE = HERE.parent
FINAL = STYLE.parents[1] / "final" / "voxel"
SCREENS = STYLE / "screens"
MASKS = SCREENS / "masks"
SIZES = [(2560, 1440), (1024, 768)]
SS = 2  # the furniture is drawn at twice the size and taken down, so its edges are smooth
PLATE = (1672, 941)  # the catalog's plate (tools/art/jobs.ts SIZE.plate)

FONT = "/System/Library/Fonts/Avenir Next.ttc"
ROUND = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"


def font(px, face=2):
    return ImageFont.truetype(FONT, max(6, round(px)), index=face)


def rfont(px):
    return ImageFont.truetype(ROUND, max(6, round(px)))


def hexc(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))


# ---- the palette of the furniture: the treatment's inks, no near-black ----------------------------------------------

INK = {
    "line": hexc("#1c1a3a"),  # the keyline: deep indigo, L* about 12, only ever a line
    "panel": hexc("#36374a"),  # a slab's face: a dark ink of low colour, so the furniture never sets a screen's hue
    "panelhi": hexc("#4c4d62"),
    "panello": hexc("#2c2d3d"),
    "paper": hexc("#f3f1ff"),
    "paperdim": hexc("#c9c6ea"),
    "health": hexc("#e0558c"),  # Wren's rose, the health bar
    "guard": hexc("#7fb2ff"),
    "coin": hexc("#f0c64e"),
    "hit": hexc("#ff8fb4"),
    "lamp": hexc("#c8ffe0"),
    "ore": hexc("#a9c4f2"),
    "moss": hexc("#6ff0c8"),
    "rime": hexc("#e4f2ff"),
    "work": hexc("#efd04f"),  # Work, in Wren's mustard
    "workdeep": hexc("#c49a2a"),
    "common": hexc("#6f86b8"),
    "uncommon": hexc("#a9c4f2"),
    "rare": hexc("#e07aa8"),
}


# ---- the design box and the fight layout -----------------------------------------------------------------------------


def clamp01(v):
    return 0.0 if v < 0 else 1.0 if v > 1 else v


def lerp(a, b, f):
    return a + (b - a) * f


class Box:
    """The design box for a window (screens.ts): each side held to 1024..1440 by 768..900, scaled to fit, centred."""

    def __init__(self, W, H):
        self.W, self.H = W, H
        self.w = min(1440, max(1024, W))
        self.h = min(900, max(768, H))
        self.s = min(W / self.w, H / self.h)
        self.ox = (W - self.w * self.s) / 2
        self.oy = (H - self.h * self.s) / 2

    def x(self, v):
        return self.ox + v * self.s

    def y(self, v):
        return self.oy + v * self.s

    def r(self, x, y, w, h):
        return (self.x(x), self.y(y), w * self.s, h * self.s)


def fight_layout(box, n_foes, told, length, cap=8):
    """table.tsx fightLayout, the parts a screen draws (Names off)."""
    W, H = box.w, box.h
    fx = clamp01((W - 1024) / 416)
    fy = clamp01((H - 768) / 132)
    L = {}
    card_w = round(lerp(96, 112, fy))
    card_h = round(card_w * 1.4)
    L["card"] = (card_w, card_h)
    band_top = H - 10 - card_h - 14
    work_w = round(lerp(124, 150, fx))
    fit = (W - 2 * 16 - 56 - 8 - work_w - 14 - (cap - 1) * 6) / cap
    block = math.floor(min(fit, lerp(96, 112, fy)))
    marks, cell = 26, round(block * 1.3)
    course_top = band_top - 8 - marks - cell
    L["course"] = dict(x=80, y=course_top, block=block, gap=6, marks=marks, cell=cell, len=length)
    end = 80 + length * block + (length - 1) * 6
    L["work"] = (end + 14, course_top + marks + round((cell - 64) / 2), work_w, 64)
    L["beside"] = (16, course_top + marks + cell - block, 56, block)
    plate_top = course_top - 6 - 66
    ground = plate_top - 8
    L["ground"], L["plate_top"] = ground, plate_top
    room = ground - 36
    rim_w = round(max(W * 0.085, 110))
    L["rim"] = (W - 16 - rim_w, 36, rim_w, ground - 36)
    hero_h = min(300, room * 0.74)
    hero_x = max(round(W * 0.13), 16 + 107, math.ceil(0.52 * hero_h + 40 * W / 1440))
    L["hero"] = (hero_x, hero_h)
    to = L["rim"][0] - 8
    most = max(1, n_foes)
    frm = W * 0.4 if (to - W * 0.4) / most >= 160 else max(hero_x + 107 + 12, to - most * 160)
    slot = min(400, (to - frm) / most)
    L["foe_plate_w"] = min(214, slot - 12)
    first = frm + (to - frm - n_foes * slot) / 2 + slot / 2
    L["foes"] = [first + i * slot for i in range(n_foes)]
    L["slot"] = slot
    L["room"] = room
    inner = rim_w - math.ceil(30 * W / 1440) - 2
    L["told"] = [L["rim"][0] + inner - inner / 2 - i * inner * 0.5 for i in range(told)]
    right = W - 16 - 96
    L["hand"] = (16 + 78 + 6, band_top + 14, right - 6 - (16 + 78 + 6), card_h)
    L["piles"] = {"draw": (16, band_top + 18, 78, 30), "discard": (right, band_top + 18, 78, 30), "used": (right, band_top + 54, 78, 30)}
    L["band_top"] = band_top
    L["box_w"] = W
    return L


# ---- the finals --------------------------------------------------------------------------------------------------

MANIFEST = json.loads((FINAL / "manifest.json").read_text())


def figure(id_, pose):
    """A figure's final: its canvas, the feet's anchor and baseline, and its idle's alpha-box height (the scale)."""
    c = MANIFEST["characters"][id_]
    im = Image.open(FINAL / f"char.{id_}.{pose}.webp").convert("RGBA")
    idle = Image.open(FINAL / f"char.{id_}.idle.webp").convert("RGBA")
    bb = idle.getchannel("A").point(lambda a: 255 if a > 127 else 0).getbbox()
    return im, c["anchor"], c["baseline"], bb[3] - bb[1], c["height"]


class Canvas:
    """A screen being composed: the picture, a supersampled layer for the furniture, and the figures' mask."""

    def __init__(self, base):
        self.im = base.convert("RGBA")
        self.W, self.H = self.im.size
        self.mask = Image.new("L", self.im.size, 0)
        self.ui = Image.new("RGBA", (self.W * SS, self.H * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.ui)

    def stand(self, id_, pose, x, y, h, dim=0.0):
        """Stands a figure with its feet at (x, y) and its idle `h` px tall; `dim` darkens it toward the night."""
        im, ax, bl, ih, _ = figure(id_, pose)
        k = h / ih
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        if dim > 0:
            px = im.load()
            tint = (52, 70, 140)
            for j in range(im.height):
                for i in range(im.width):
                    r, g, b, a = px[i, j]
                    if a:
                        px[i, j] = (round(r + (tint[0] - r) * dim), round(g + (tint[1] - g) * dim), round(b + (tint[2] - b) * dim), a)
        at = (round(x - ax * k), round(y - bl * k))
        self.im.alpha_composite(im, at)
        a = im.getchannel("A").point(lambda v: 255 if v > 127 else 0)
        self.mask.paste(255, at, a)
        top = y - h
        return top

    def flush(self):
        small = self.ui.resize((self.W, self.H), Image.LANCZOS)
        self.im.alpha_composite(small)
        self.ui = Image.new("RGBA", (self.W * SS, self.H * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.ui)

    # drawing at window px; everything is doubled for the supersampled layer
    def slab(self, x, y, w, h, face, line=INK["line"], r=6, hi=None, lo=None, lw=2):
        """A slab: a rounded block face with a lighter top edge and a darker foot, keylined."""
        X, Y, Wd, Hd, R = x * SS, y * SS, w * SS, h * SS, r * SS
        self.d.rounded_rectangle((X, Y, X + Wd, Y + Hd), R, fill=line)
        L = lw * SS
        self.d.rounded_rectangle((X + L, Y + L, X + Wd - L, Y + Hd - L), max(1, R - L), fill=lo or face)
        self.d.rounded_rectangle((X + L, Y + L, X + Wd - L, Y + Hd - L - max(L, Hd * 0.12)), max(1, R - L), fill=face)
        if hi is not None:
            self.d.rounded_rectangle((X + L, Y + L, X + Wd - L, Y + L + max(L, Hd * 0.12)), max(1, R - L), fill=hi)
            self.d.rectangle((X + L, Y + L + max(L, Hd * 0.06), X + Wd - L, Y + L + max(L, Hd * 0.12)), fill=face)

    def text(self, x, y, s, f, fill=INK["paper"], anchor="la", stroke=0, stroke_fill=INK["line"]):
        ff = f.font_variant(size=f.size * SS)
        self.d.text((x * SS, y * SS), s, font=ff, fill=fill, anchor=anchor, stroke_width=stroke * SS, stroke_fill=stroke_fill)

    def poly(self, pts, fill, line=None, lw=2):
        P = [(a * SS, b * SS) for a, b in pts]
        if line is not None:
            self.d.polygon(P, fill=fill, outline=line, width=lw * SS)
        else:
            self.d.polygon(P, fill=fill)

    def ellipse(self, x, y, w, h, fill, line=None, lw=2):
        self.d.ellipse((x * SS, y * SS, (x + w) * SS, (y + h) * SS), fill=fill, outline=line, width=lw * SS if line else 0)

    def rect(self, x, y, w, h, fill):
        self.d.rectangle((x * SS, y * SS, (x + w) * SS, (y + h) * SS), fill=fill)

    def paste_ui(self, im, x, y):
        im2 = im.resize((im.width * SS, im.height * SS), Image.LANCZOS)
        self.ui.alpha_composite(im2, (round(x * SS), round(y * SS)))


# ---- glyphs: our own, drawn as filled shapes in a unit box ------------------------------------------------------------


def glyph(cv, name, x, y, s, fill=None):
    """A glyph in an s-by-s box at (x, y): hit, guard, call, unread, health, coin, lamp, ore, bread, rime, fang, deck."""
    L = INK["line"]
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]  # noqa: E731
    if name == "hit":  # a pick's head coming down: a wedge with a notch
        cv.poly(P([(0.1, 0.35), (0.55, 0.05), (0.95, 0.2), (0.6, 0.45), (0.85, 0.95), (0.45, 0.6), (0.15, 0.8)]), fill or INK["hit"], L)
    elif name == "guard":  # a wall of three stones
        for (a, b, w) in [(0.05, 0.55, 0.42), (0.53, 0.55, 0.42), (0.27, 0.12, 0.46)]:
            cv.poly(P([(a, b), (a + w, b), (a + w, b + 0.38), (a, b + 0.38)]), fill or INK["guard"], L)
    elif name == "call":  # a horn
        cv.poly(P([(0.05, 0.6), (0.25, 0.45), (0.55, 0.35), (0.9, 0.1), (0.95, 0.65), (0.55, 0.62), (0.25, 0.75)]), fill or INK["coin"], L)
    elif name == "unread":  # the dark: a block with a shut eye
        cv.poly(P([(0.05, 0.1), (0.95, 0.1), (0.95, 0.9), (0.05, 0.9)]), fill or hexc("#3a3f86"), L)
        cv.poly(P([(0.2, 0.5), (0.5, 0.62), (0.8, 0.5), (0.5, 0.7)]), INK["paperdim"])
    elif name == "health":  # Wren's rose, a block-cut heart
        cv.poly(P([(0.5, 0.95), (0.05, 0.45), (0.05, 0.2), (0.3, 0.05), (0.5, 0.25), (0.7, 0.05), (0.95, 0.2), (0.95, 0.45)]), fill or INK["health"], L)
    elif name == "coin":
        cv.ellipse(x + 0.08 * s, y + 0.08 * s, 0.84 * s, 0.84 * s, fill or INK["coin"], L)
        cv.ellipse(x + 0.3 * s, y + 0.3 * s, 0.4 * s, 0.4 * s, hexc("#cfa23a"))
    elif name == "lamp":
        cv.poly(P([(0.25, 0.15), (0.75, 0.15), (0.75, 0.7), (0.25, 0.7)]), fill or INK["lamp"], L)
        cv.poly(P([(0.4, 0.7), (0.6, 0.7), (0.6, 0.95), (0.4, 0.95)]), hexc("#4b6197"), L)
    elif name == "ore":
        cv.poly(P([(0.5, 0.05), (0.92, 0.4), (0.7, 0.92), (0.3, 0.92), (0.08, 0.4)]), fill or INK["ore"], L)
    elif name == "bread":
        cv.poly(P([(0.08, 0.7), (0.15, 0.35), (0.5, 0.2), (0.85, 0.35), (0.92, 0.7)]), fill or hexc("#e6cf8a"), L)
    elif name == "rime":
        for a in range(3):
            t = a * math.pi / 3
            cv.poly([(x + s * (0.5 + 0.45 * math.cos(t) + 0.06 * math.sin(t)), y + s * (0.5 + 0.45 * math.sin(t) - 0.06 * math.cos(t))), (x + s * (0.5 + 0.45 * math.cos(t) - 0.06 * math.sin(t)), y + s * (0.5 + 0.45 * math.sin(t) + 0.06 * math.cos(t))), (x + s * (0.5 - 0.45 * math.cos(t) - 0.06 * math.sin(t)), y + s * (0.5 - 0.45 * math.sin(t) + 0.06 * math.cos(t))), (x + s * (0.5 - 0.45 * math.cos(t) + 0.06 * math.sin(t)), y + s * (0.5 - 0.45 * math.sin(t) - 0.06 * math.cos(t)))], fill or INK["rime"])
    elif name == "fang":
        cv.poly(P([(0.1, 0.1), (0.9, 0.1), (0.7, 0.4), (0.5, 0.95), (0.3, 0.4)]), fill or INK["paper"], L)
    elif name == "deck":
        cv.poly(P([(0.2, 0.05), (0.85, 0.05), (0.85, 0.85), (0.2, 0.85)]), hexc("#4a56a0"), L)
        cv.poly(P([(0.1, 0.15), (0.75, 0.15), (0.75, 0.95), (0.1, 0.95)]), hexc("#6f86b8"), L)


def chip(cv, x, y, h, parts, face=INK["panel"], center=True):
    """A chip: glyphs and numbers in a row on a small slab; parts are ("g", name) or ("t", text, colour)."""
    f = rfont(h * 0.62)
    pad, gap = h * 0.22, h * 0.12
    w = pad
    for p in parts:
        w += (h * 0.7 if p[0] == "g" else f.getlength(p[1])) + gap
    w += pad - gap
    x0 = x - w / 2 if center else x
    cv.slab(x0, y, w, h, face, r=h * 0.3, lw=max(1.5, h * 0.06))  # flat: a chip is a mark, not a block
    cx = x0 + pad
    for p in parts:
        if p[0] == "g":
            glyph(cv, p[1], cx, y + h * 0.15, h * 0.7)
            cx += h * 0.7 + gap
        else:
            cv.text(cx, y + h * 0.5, p[1], f, fill=p[2] if len(p) > 2 else INK["paper"], anchor="lm")
            cx += f.getlength(p[1]) + gap
    return w


# ---- the furniture ------------------------------------------------------------------------------------------------

# The ladder's metals, each a frame's ink: a card's face shows its metal (the story, section 1), so the frame is never
# spent on rarity. Rarity is a lozenge on the top edge for each step: one, two, three.
METAL = {"wood": "#c9b99c", "stone": "#8d9fc4", "bluesilver": "#a9c4f2", "lakeiron": "#56ac9b", "rootsmetal": "#d283a5"}

# The cards' words here are stand-ins for the mechanic stage's, written as a person would say them (WORDS.md).
CARDS = {
    # id: (name, width, rarity, words, picture, metal)
    "pick": ("Pick", 1, "common", "Hit the front foe for 6.", "card.delve_pick", "stone"),
    "pick2": ("Pick", 1, "common", "Hit the front foe for 9.", "card.delve_pick", "bluesilver"),
    "wall": ("Drystone Wall", 1, "common", "A wall that stands and takes the blows.", "card.delve_wall", "stone"),
    "lamp": ("Lampstone", 1, "common", "It stands and lights the dark.", "card.delve_lamp", "stone"),
    "cairn": ("Cairn", 1, "uncommon", "Lifts each card to its right one metal.", "card.delve_cairn", "stone"),
    "lode": ("Struck Lode", 1, "rare", "It grows each turn, and it is loud.", "card.delve_lode", "lakeiron"),
    "lode2": ("Struck Lode", 1, "rare", "It grows each turn, and it is loud.", "card.delve_lode", "rootsmetal"),
}


def card_picture(pic, w, h):
    im = Image.open(FINAL / f"{pic}.webp").convert("RGBA")
    # the card's picture is wide (3:1): take its middle at the window's shape
    tw = im.height * w / h
    if tw <= im.width:
        x0 = (im.width - tw) / 2
        im = im.crop((round(x0), 0, round(x0 + tw), im.height))
    return im.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)


def lozenges(cv, cx, y, size, rarity):
    """The rarity mark: one lozenge a step on the frame's top edge, gold on a rare card."""
    n = {"common": 1, "uncommon": 2, "rare": 3}[rarity]
    fill = INK["coin"] if rarity == "rare" else INK["paper"]
    for i in range(n):
        x = cx + (i - (n - 1) / 2) * size * 1.5
        cv.poly([(x, y - size * 0.75), (x + size * 0.6, y), (x, y + size * 0.75), (x - size * 0.6, y)], fill, INK["line"], lw=1)


def card(cv, cid, x, y, w, h, s):
    """A card's face: its frame is its metal; its rarity a lozenge a step on the top edge; its width in blocks as pips
    at the foot; its name, its picture, a few words."""
    name, width, rarity, words, pic, metal = CARDS[cid]
    frame = hexc(METAL[metal])
    cv.slab(x, y, w, h, frame, r=w * 0.07, hi=mix(frame, INK["paper"], 0.35), lo=mix(frame, INK["line"], 0.35), lw=max(1.5, 2 * s))
    m = w * 0.07
    # the name band
    cv.rect(x + m, y + m, w - 2 * m, h * 0.16, hexc("#36374a"))
    f = font(h * 0.085, 0)
    cv.text(x + w / 2, y + m + h * 0.08, name, f, anchor="mm")
    # the picture
    pw, ph = w - 2 * m, h * 0.4
    cv.paste_ui(card_picture(pic, pw, ph), x + m, y + m + h * 0.16)
    # the words
    wf = font(h * 0.07, 2)
    lines, line = [], ""
    for word in words.split():
        t = (line + " " + word).strip()
        if wf.getlength(t) > w - 2 * m - 4:
            lines.append(line)
            line = word
        else:
            line = t
    lines.append(line)
    ty = y + m + h * 0.6
    cv.rect(x + m, ty - h * 0.02, w - 2 * m, h * 0.27, hexc("#f3f1ff", 235))
    for i, ln in enumerate(lines[:3]):
        cv.text(x + w / 2, ty + i * h * 0.085, ln, wf, fill=hexc("#2c3470"), anchor="ma")
    # width pips at the foot: one block for each block the card takes
    pw2 = h * 0.06
    for i in range(width):
        cv.slab(x + m + i * pw2 * 1.3, y + h - m - pw2 * 1.05, pw2, pw2, hexc("#efd04f"), r=1, lw=1)
    lozenges(cv, x + w / 2, y + 1 * s, w * 0.075, rarity)


def laid(cv, cid, x, y, w, h, s):
    """A card laid on the course: its picture, its name, its frame's metal."""
    name, width, rarity, words, pic, metal = CARDS[cid]
    frame = hexc(METAL[metal])
    cv.slab(x, y, w, h, frame, r=w * 0.06, hi=mix(frame, INK["paper"], 0.35), lo=mix(frame, INK["line"], 0.35), lw=max(1.5, 2 * s))
    m = w * 0.07
    cv.paste_ui(card_picture(pic, w - 2 * m, h * 0.55), x + m, y + m + h * 0.2)
    cv.rect(x + m, y + m, w - 2 * m, h * 0.19, hexc("#36374a"))
    cv.text(x + w / 2, y + m + h * 0.095, name, font(h * 0.1, 0), anchor="mm")


def bar(cv, box, place, hp, hp_max):
    """The run bar: health, coin and the pack at the left, the place in the middle, the deck at the right."""
    x0, y0, w, h = box.r(0, 0, box.w, 36)
    cv.rect(0, 0, cv.W, h, hexc("#2f3044", 236))
    cv.rect(0, h - 2 * box.s, cv.W, 2 * box.s, hexc("#4c4d62"))
    s = box.s
    f = rfont(18 * s)
    x = x0 + 14 * s
    glyph(cv, "health", x, y0 + 7 * s, 22 * s)
    cv.text(x + 28 * s, y0 + 18 * s, f"{hp}/{hp_max}", f, anchor="lm")
    x += 120 * s
    glyph(cv, "coin", x, y0 + 7 * s, 22 * s)
    cv.text(x + 28 * s, y0 + 18 * s, "38", f, anchor="lm")
    x += 80 * s
    for g, n in [("ore", 3), ("lamp", 1), ("bread", 2)]:
        glyph(cv, g, x, y0 + 7 * s, 22 * s)
        cv.text(x + 26 * s, y0 + 18 * s, str(n), f, anchor="lm")
        x += 62 * s
    cv.text(x0 + w / 2, y0 + 18 * s, place, font(19 * s, 0), anchor="mm")
    glyph(cv, "deck", x0 + w - 70 * s, y0 + 6 * s, 24 * s)
    cv.text(x0 + w - 40 * s, y0 + 18 * s, "12", f, anchor="lm")


def plate(cv, box, cx, top, w, hp, hp_max, guard=0, statuses=()):
    """The plate under a figure's feet: health as a bar and a number, its Guard, its marks."""
    s = box.s
    x, y = box.x(cx - w / 2), box.y(top)
    W, H = w * s, 66 * s
    cv.slab(x, y, W, H, hexc("#36374a", 232), r=8 * s, lw=2 * s)  # flat, so the figure band stays calm
    bx, by, bw, bh = x + 10 * s, y + 10 * s, W - 20 * s, 18 * s
    cv.slab(bx, by, bw, bh, hexc("#3a2f66"), r=5 * s, lw=1.5 * s)
    fill = max(0.0, min(1.0, hp / hp_max))
    if fill > 0:
        cv.slab(bx, by, max(bh, bw * fill), bh, INK["health"], r=5 * s, lw=1.5 * s)
    cv.text(bx + bw / 2, by + bh / 2, f"{hp}/{hp_max}", rfont(14 * s), anchor="mm", stroke=1.2 * s)
    cx2 = x + 10 * s
    yy = y + 34 * s
    if guard:
        cx2 += chip(cv, cx2, yy, 26 * s, [("g", "guard"), ("t", str(guard))], center=False) + 6 * s
    for st in statuses:
        cx2 += chip(cv, cx2, yy, 26 * s, st, center=False) + 6 * s


def intent(cv, box, cx, y, parts):
    s = box.s
    chip(cv, box.x(cx), box.y(y) - 34 * s, 34 * s, parts, face=hexc("#36374a", 238))


def block(cv, x, y, w, ink, s, seam=False):
    """One block of the course, drawn in code: a cut block of the place's lit stone with no keyline (a card or a figure
    has the line; the ground's own blocks do not), its face sunk a shade inside a rim, its foot a shade down. The
    seam's block carries its ore as a vein."""
    f = hexc(ink)
    X, Y, Wd = x * SS, y * SS, w * SS
    cv.d.rounded_rectangle((X, Y, X + Wd, Y + Wd), 3 * s * SS, fill=mix(f, INK["line"], 0.1))
    cv.d.rounded_rectangle((X, Y, X + Wd, Y + Wd * 0.9), 3 * s * SS, fill=f)
    cv.d.rounded_rectangle((X + Wd * 0.16, Y + Wd * 0.18, X + Wd * 0.84, Y + Wd * 0.76), 2 * s * SS, fill=mix(f, INK["line"], 0.1))
    if seam:
        vein(cv, x + w * 0.16, y + w * 0.18, w * 0.68, w * 0.58)


# A vein, in a unit box: thin slabs of ore that run across the rock and wander up and down, each joined to the next,
# so the ore is one band from side to side and never loose flecks in a stone face (one game's ore block: packet
# section 7).
VEIN = [(0.0, 0.6, 0.27, 0.2), (0.2, 0.44, 0.27, 0.2), (0.4, 0.56, 0.27, 0.2), (0.6, 0.38, 0.27, 0.2), (0.8, 0.22, 0.2, 0.2)]


def vein(cv, x, y, w, h, ink=INK["paper"], foot=INK["ore"], glint=INK["coin"]):
    """The seam's ore in a w-by-h box at (x, y): one band, pale with the ore's ink along its foot, one glint in it."""
    for (a, b, c, d) in VEIN:
        cv.rect(x + a * w, y + b * h, c * w, d * h, foot)
    for (a, b, c, d) in VEIN:
        cv.rect(x + a * w, y + b * h, c * w, d * h * 0.72, ink)
    if glint is not None:
        a, b, c, d = VEIN[3]
        cv.rect(x + (a + c * 0.3) * w, y + (b + d * 0.1) * h, c * w * 0.34, d * h * 0.5, glint)


def course(cv, box, L, ink, seam_at, laid_cards, marks):
    """The course: its blocks, the cards laid in them, the forecast's marks over them, and Work at its far end."""
    s = box.s
    c = L["course"]
    for i in range(c["len"]):
        x = box.x(c["x"] + i * (c["block"] + c["gap"]))
        by = box.y(c["y"] + c["marks"] + c["cell"] - c["block"])
        block(cv, x, by, c["block"] * s, ink, s, seam=i == seam_at)
    for (at, cid) in laid_cards:
        w = CARDS[cid][1]
        x = box.x(c["x"] + at * (c["block"] + c["gap"]))
        y = box.y(c["y"] + c["marks"])
        cw = (w * c["block"] + (w - 1) * c["gap"]) * s
        laid(cv, cid, x + 6 * s, y + 2 * s, cw - 12 * s, (c["cell"] - c["block"] * 0.35) * s, s)
    for (at, parts) in marks:
        x = box.x(c["x"] + at * (c["block"] + c["gap"]) + c["block"] / 2)
        chip(cv, x, box.y(c["y"]), 24 * s, parts, face=hexc("#36374a", 230))
    wx, wy, ww, wh = L["work"]
    cv.slab(box.x(wx), box.y(wy), ww * s, wh * s, INK["work"], r=10 * s, hi=hexc("#f8e48a"), lo=INK["workdeep"], lw=2.5 * s)
    cv.text(box.x(wx + ww / 2), box.y(wy + wh / 2 - 2), "Work", rfont(26 * s), fill=hexc("#2c3470"), anchor="mm")


def hand(cv, box, L, cards):
    s = box.s
    cw, ch = L["card"]
    hx, hy, hw, hh = L["hand"]
    n = len(cards)
    total = n * cw + (n - 1) * 6
    x0 = hx + (hw - total) / 2
    for i, cid in enumerate(cards):
        card(cv, cid, box.x(x0 + i * (cw + 6)), box.y(hy), cw * s, ch * s, s)
    for key, n2 in [("draw", 6), ("discard", 3), ("used", 0)]:
        px, py, pw, ph = L["piles"][key]
        x, y = box.x(px), box.y(py)
        for k in range(2):
            cv.slab(x + k * 4 * s, y - k * 4 * s, 30 * s, 30 * s, hexc("#4c4d62"), r=4 * s, lw=1.5 * s)
        cv.text(x + 44 * s, y + 13 * s, str(n2), rfont(18 * s), anchor="lm")


def rim(cv, box, L, place):
    """Past the light: the stage's right edge goes into the place's dark (never black), where told arrivals wait."""
    x, y, w, h = L["rim"]
    X, Y, Wd, Hd = box.x(x), box.y(y), w * box.s, h * box.s
    dark = hexc(world.PLACES[place]["fog"])
    dark = mix(dark, hexc("#1c2050"), 0.55)
    g = Image.new("RGBA", (round((cv.W - X) * SS), round(Hd * SS)), (0, 0, 0, 0))
    gd = ImageDraw.Draw(g)
    for i in range(g.width):
        t = min(1.0, i / max(1, Wd * SS * 0.8))
        gd.line([(i, 0), (i, g.height)], fill=(dark[0], dark[1], dark[2], round(140 * t)))
    cv.ui.alpha_composite(g, (round(X * SS), round(Y * SS)))


# ---- the grounds -------------------------------------------------------------------------------------------------

# Each place's inks for what is drawn in code: the course's lit stone, the lip of the floor's front, and the strata of the
# cut face under the stage (each stratum its ink and its rows; the last runs to the screen's foot, so it is the ink
# under the hand). The last stratum is the place's own ground colour, deep, and no two places share it: the story's
# grounds go round the wheel, green, teal, violet (its 5.2), and so do the pages under the three hands. Home is the
# meadow by day.
GROUND = {
    "meadow": dict(course="#8aa0cf", lip="#26774f", strata=[("#6f5796", 3), ("#2b7d58", 99)]),
    "caves": dict(course="#56aea2", lip="#22706f", strata=[("#2a7f68", 2), ("#107a8c", 99)]),
    "hall": dict(course="#b094e6", lip="#623e9e", strata=[("#6a4cb4", 2), ("#5450a8", 2), ("#5c3a98", 99)]),
    "home": dict(course="#6270c8", lip="#2f8458", strata=[("#7a5c9a", 3), ("#2f8458", 99)]),
}

# The dark on a fight's screen is the mechanic's rule (its section 2.11; story 5.3), and `dark_faults` holds every
# fight here to it. A Lampstone that stands on the course, or beside it, lights every foe. With no light standing: on
# the meadow every foe behind the front is unread; in the caves every foe is Ravenous (the fang); in the Old Country
# no foe is read. With one standing: every intent is read and nothing is Ravenous.
DARK = {"meadow": "behind", "caves": "ravenous", "hall": "all"}

FIGHTS = {
    "meadow": dict(
        title="The Long Meadow", plate="bg.meadow.night", hp=52, hp_max=70,
        # no light is laid, so the wolf behind the front is dimmed and unread; the Lampstone waits in the hand
        foes=[("delve_wolf", "idle", [("g", "hit"), ("t", "6")], 18, 18, (), 0, 0.0), ("delve_wolf", "attack", [("g", "unread")], 14, 18, ([("g", "rime"), ("t", "1")],), 0, 0.3)],
        told=[("delve_wolf", "idle")],
        length=4, laid=[(0, "cairn"), (1, "pick")], marks=[(1, [("g", "hit"), ("t", "9")])], seam=3,
        hand=["pick", "wall", "lode", "lamp"], beside=None, guard=0,
    ),
    "caves": dict(
        title="The King's Stair", plate="bg.caves.stair", hp=44, hp_max=74,
        # a Lampstone stands on the course, so the crawlers are settled: none is Ravenous
        foes=[("delve_crawler", "idle", [("g", "hit"), ("t", "4×2")], 21, 24, (), 0, 0.0), ("delve_crawler", "attack", [("g", "hit"), ("t", "5")], 24, 24, (), 0, 0.0), ("delve_crawler", "idle", [("g", "guard"), ("t", "6")], 24, 24, (), 0, 0.0)],
        told=[],
        length=5, laid=[(0, "lamp"), (1, "wall"), (2, "pick2")], marks=[(2, [("g", "hit"), ("t", "9")])], seam=4,
        hand=["cairn", "pick2", "lode", "lamp"], beside=None, guard=5,
    ),
    "hall": dict(
        title="The Old Country", plate="bg.oldcountry.hall", hp=61, hp_max=78,
        # the King calls his folk up in front of him (LN45): a horn and a number beside his blow. Every intent is read
        # because a Lampstone stands on the course; without it none would be
        foes=[("delve_household", "idle", [("g", "hit"), ("t", "9")], 30, 30, (), 0, 0.0), ("delve_household", "attack", [("g", "guard"), ("t", "8")], 30, 30, (), 4, 0.0), ("delve_stowe", "idle", [("g", "call"), ("t", "2"), ("g", "hit"), ("t", "14")], 210, 240, (), 0, 0.0)],
        told=[],
        length=6, laid=[(0, "lamp"), (1, "cairn"), (2, "lode2"), (3, "pick2")], marks=[(3, [("g", "hit"), ("t", "11")])], seam=5,
        hand=["wall", "lamp", "cairn", "pick2"], beside=None, guard=0,
    ),
}


def dark_faults(fights=None):
    """Where a fight's screen draws the dark against its rule: a list of faults, empty when every fight keeps it."""
    out = []
    for place, f in (fights or FIGHTS).items():
        lit = f["beside"] == "lamp" or any(cid == "lamp" for (_, cid) in f["laid"])
        for i, (fid, _pose, parts, _hp, _hpm, statuses, _guard, dim) in enumerate(f["foes"]):
            unread = ("g", "unread") in parts
            ravenous = any(("g", "fang") in st for st in statuses)
            hidden = not lit and (DARK[place] == "all" or (DARK[place] == "behind" and i > 0))
            if unread != hidden:
                out.append(f"{place}: foe {i + 1} is {'unread' if unread else 'read'} with {'a' if lit else 'no'} light standing")
            if dim > 0 and not hidden:
                out.append(f"{place}: foe {i + 1} is dimmed and the dark does not hide it")
            if ravenous != (not lit and DARK[place] == "ravenous"):
                out.append(f"{place}: foe {i + 1} is {'Ravenous' if ravenous else 'settled'} with {'a' if lit else 'no'} light standing")
    return out


def shade(c, key, amount=0.06):
    """A block's own shade: its ink a little lighter or darker by its place in the grid, as the models' jitter does."""
    h = (key * 2654435761) & 0xFFFFFFFF
    t = ((h >> 8) % 1000) / 1000 * 2 - 1
    return mix(c, INK["paper"] if t > 0 else INK["line"], abs(t) * amount)


def cut_face(im, y0, place, blk):
    """The cut face of the ground under the stage, drawn in code: the lip of the floor's front, then rows of blocks in
    the place's strata, each block its own shade. This is the page behind the plates, the course and the hand."""
    W, H = im.size
    d = ImageDraw.Draw(im)
    g = GROUND[place]
    lip = max(3, round(blk * 0.3))
    d.rectangle((0, y0, W, y0 + lip), fill=hexc(g["lip"]))
    y, row = y0 + lip, 0
    while y < H:
        at = row
        for (stratum, rows) in g["strata"]:
            if at < rows:
                break
            at -= rows
        ink = hexc(stratum)
        off = (row % 2) * blk // 2
        x = -off
        col = 0
        while x < W:
            d.rectangle((x, y, x + blk, y + blk), fill=shade(ink, row * 131 + col * 17 + len(place)))
            x += blk
            col += 1
        y += blk
        row += 1


def built_base(W, H, plate, place, y_b, k):
    """The step beyond's picture behind a screen: the kept plate covering the window's width and standing on the
    stage's bottom (y_b), the cut face under it."""
    im = Image.new("RGBA", (W, H))
    pl = Image.open(FINAL / f"{plate}.webp").convert("RGBA")
    assert pl.size == PLATE, pl.size
    pw, ph = round(PLATE[0] * k), round(PLATE[1] * k)
    pl = pl.resize((pw, ph), Image.LANCZOS)
    top = round(y_b) - ph
    if top > 0:  # a window taller than the plate: its top row carried up
        im.paste(pl.crop((0, 0, pw, 1)).resize((W, top)), (0, 0))
    im.alpha_composite(pl, ((W - pw) // 2, top))
    cut_face(im, round(y_b), place, max(8, round(world.BLOCK * world.FIGHT_PX * k)))
    return im


def flat_ground(W, H, place, ground_y, s):
    """The asked step's ground, drawn flat in code: the place's sky, its far shape, the floor's top and the cut face
    of the ground under it, blocks marked by a faint seam."""
    sky_top, sky_low = (hexc(c) for c in world.PLACES[place]["sky"])
    if place == "meadow":
        sky_top = hexc("#2a3a92")  # the night overhead bluer than its horizon
    fog = hexc(world.PLACES[place]["fog"])
    g = GROUND[place]
    im = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(im)
    for j in range(H):
        t = min(1.0, j / (ground_y * 1.05))
        d.line([(0, j), (W, j)], fill=mix(sky_top, sky_low, t * t))
    blk = 72 * s * W / 2560 * 1.6 if W > 1500 else 58 * s
    blk = max(24, round(blk))
    if place == "meadow":
        d.ellipse((W * 0.3 - 30 * s, ground_y * 0.3, W * 0.3 + 30 * s, ground_y * 0.3 + 60 * s), fill=hexc("#e8f2ff"))
        hill = [(W * 0.5, ground_y), (W * 0.62, ground_y * 0.5), (W * 0.66, ground_y * 0.5), (W * 0.66, ground_y * 0.36), (W * 0.7, ground_y * 0.36), (W * 0.7, ground_y * 0.5), (W * 0.74, ground_y * 0.5), (W * 0.92, ground_y)]
        d.polygon(hill, fill=mix(fog, hexc("#4f6aaa"), 0.4))
        d.polygon([(0, ground_y), (0, ground_y * 0.78), (W * 0.2, ground_y * 0.72), (W * 0.45, ground_y * 0.8), (W, ground_y * 0.76), (W, ground_y)], fill=mix(fog, hexc("#2f8c72"), 0.55))
        top = hexc("#2f8f5e")
    elif place == "caves":
        d.rectangle((0, 0, W, ground_y), fill=hexc("#2f6a96"))
        for i in range(120):
            sx, sy = (i * 7919) % W, ((i * 104729) % 1000) / 1000 * ground_y * 0.85
            d.rectangle((sx, sy, sx + 4 * s, sy + 2 * s), fill=hexc("#6ff0c8" if i % 2 else "#3fc4a0"))
        for i in range(13):
            x = W * 0.05 + i * blk * 0.9
            y = ground_y * 0.92 - i * blk * 0.3
            d.rectangle((x, y, x + blk * 0.9, y + blk * 0.3), fill=hexc("#8f7cc8"))
        top = hexc("#2f8a8a")
    else:
        d.rectangle((0, ground_y * 0.62, W, ground_y), fill=hexc("#a855ba"))
        for i in range(90):
            sx, sy = (i * 7919) % W, ground_y * 0.05 + ((i * 104729) % 1000) / 1000 * ground_y * 0.5
            d.rectangle((sx, sy, sx + 3 * s, sy + 3 * s), fill=hexc(["#f4f6ff", "#ffd970", "#ff9cc4", "#f4f6ff"][i % 4]))
        for i in range(0, W, round(blk * 7)):
            d.rectangle((i + blk * 2, ground_y * 0.72, i + blk * 5, ground_y), fill=hexc("#7d3f9c"))
        top = hexc("#7a4fc0")
    strip = max(8, round(blk * 0.45))
    d.rectangle((0, ground_y - strip * 0.5, W, ground_y + strip * 0.5), fill=top)
    d.rectangle((0, ground_y + strip * 0.5, W, ground_y + strip * 0.5 + blk * 0.4), fill=hexc(g["lip"]))
    flat_strata(d, W, H, ground_y + strip * 0.5 + blk * 0.4, g, blk)
    return im


def flat_strata(d, W, H, y, g, blk):
    """The asked step's cut face: each stratum one flat band of its ink, no blocks."""
    for (ink, rows) in g["strata"]:
        d.rectangle((0, y, W, min(H, y + rows * blk)), fill=hexc(ink))
        y += rows * blk
        if y >= H:
            break


def aspect(fid):
    idle = Image.open(FINAL / f"char.{fid}.idle.webp").getchannel("A").point(lambda a: 255 if a > 127 else 0)
    b = idle.getbbox()
    return (b[2] - b[0]) / (b[3] - b[1])


# How tall each kind stands beside Wren on a fight's stage, in design px. The client's rule for a common foe (a person's
# height unless too wide for its place: table.tsx `fits`), with the models' own sizes: the King fills the stage's room
# and leaves his intent's chip its place under the bar, his folk stand a head over Wren, a beast by its own height.
def foe_height(fid, L, hero_h, n):
    share = MANIFEST["characters"][fid]["height"] / MANIFEST["characters"]["player"]["height"]
    if fid == "delve_stowe":
        return min(hero_h * share, L["room"] - 62)
    if fid == "delve_household":
        return hero_h * 1.08
    common = min(L["slot"], (L["rim"][0] - 8 - L["box_w"] * 0.4) / max(n, 3))
    return min(hero_h * share, common * 1.0 / aspect(fid))


def fight_screen(place, W, H, built):
    fdef = FIGHTS[place]
    box = Box(W, H)
    L = fight_layout(box, len(fdef["foes"]), len(fdef["told"]), fdef["length"])
    s = box.s
    gy = box.y(L["ground"])
    if built:
        base = built_base(W, H, fdef["plate"], place, box.y(L["ground"] + 8), W / PLATE[0])
    else:
        base = flat_ground(W, H, place, gy, s)
    cv = Canvas(base)
    hero_x, hero_h = L["hero"]
    hh = hero_h * s
    # past the light first, so the told arrival stands in it
    rim(cv, box, L, place)
    cv.flush()
    for i, (fid, pose) in enumerate(fdef["told"]):
        th = min(foe_height(fid, L, hero_h, len(fdef["foes"])) * 0.8, L["rim"][2] * 0.9 / aspect(fid))
        cv.stand(fid, pose, box.x(L["told"][i]), gy, th * s, dim=0.0)
    # Wren, then each foe at its height beside hers (the models' heights, held under the stage's top)
    cv.stand("player", "idle", box.x(hero_x), gy, hh)
    tops = []
    for i, (fid, pose, parts, hp, hpm, st, guard, dim) in enumerate(fdef["foes"]):
        x = L["foes"][i]
        h = foe_height(fid, L, hero_h, len(fdef["foes"])) * s
        tops.append((x, cv.stand(fid, pose, box.x(x), gy, h, dim=dim), parts, hp, hpm, st, guard))
    # the furniture
    plate(cv, box, hero_x, L["plate_top"], 214, fdef["hp"], fdef["hp_max"], guard=fdef["guard"])
    for (x, top, parts, hp, hpm, st, guard) in tops:
        plate(cv, box, x, L["plate_top"], L["foe_plate_w"], hp, hpm, guard=guard, statuses=st)
        intent(cv, box, x, (top - box.oy) / s - 8, parts)
    for i, _ in enumerate(fdef["told"]):
        chip(cv, box.x(L["told"][i]), box.y(L["ground"] - hero_h * 0.95), 26 * s, [("g", "hit"), ("t", "in 1")], face=hexc("#36374a", 230))
    course(cv, box, L, GROUND[place]["course"], fdef["seam"], fdef["laid"], fdef["marks"])
    if fdef["beside"] == "lamp":
        bx, byy, bw, bh = L["beside"]
        glyph(cv, "lamp", box.x(bx), box.y(byy + bh - 64), 60 * s)
    hand(cv, box, L, fdef["hand"])
    bar(cv, box, fdef["title"], fdef["hp"], fdef["hp_max"])
    cv.flush()
    return cv


# ---- the run ---------------------------------------------------------------------------------------------------------

RUN_PX, RUN_TURN, RUN_PITCH, RUN_ORIGIN = 12, 16, 11, (0.15, 0.42)  # bg.run.section's camera (world.py scenes)


RUN_SLAB = (1170, 790)  # the layer's own size in its plate, px: what a page fits; the plate's sky may run off the page


def fit_slab(W, H, top, pl):
    """The run's plate laid so its layer fills the page under the bar: scaled to the layer, centred, the sky round it
    cropped by the page or carried out to the page's edges. Returns the page, the scale and where the plate's corner lands."""
    k = min(W * 0.94 / RUN_SLAB[0], (H - top) * 0.97 / RUN_SLAB[1])
    pw, ph = round(pl.width * k), round(pl.height * k)
    pl = pl.resize((pw, ph), Image.LANCZOS)
    x0, y0 = (W - pw) // 2, top + (H - top - ph) // 2
    im = Image.new("RGBA", (W, H))
    if y0 > 0:
        im.paste(pl.crop((0, 0, pw, 1)).resize((W, y0)), (0, 0))
    if y0 + ph < H:
        im.paste(pl.crop((0, ph - 1, pw, ph)).resize((W, H - y0 - ph)), (0, y0 + ph))
    if x0 > 0:
        im.paste(pl.crop((0, 0, 1, ph)).resize((x0, ph)), (0, y0))
        im.paste(pl.crop((pw - 1, 0, pw, ph)).resize((W - x0 - pw, ph)), (x0 + pw, y0))
    im.alpha_composite(pl, (x0, y0))
    return im, k, x0, y0


RUN_HILL = 3  # the house's hill, in blocks over the turf (world.run_layer)


def run_home_chip(proj, built, s):
    """Where the run's Home chip goes, its middle and its top. Built: over the house, as the plate's camera sees it.
    Drawn flat: on the house's own hill, between its roof and the hill's top, so it is on the page at every size."""
    x = (world.RUN["house"] + 0.5) * world.BLOCK
    if built:
        hx, hy = proj(x, 3.2 * world.BLOCK, 0)
        return hx, hy - 50 * s
    hx, hy = proj(x, (RUN_HILL + 1) * world.BLOCK - 3.5, 0)
    return hx, hy - 16 * s


def heap(vrect, x, y, h, r, ink, key):
    """A tree drawn flat: a thin trunk and a round heap of leaf cubes, each cube its own shade. `vrect` draws in voxels."""
    vrect(x - 1, y, 2, h, hexc("#6a6290"))
    cy = y + h + r * 0.55
    for i in range(math.floor(-r), math.ceil(r)):
        for j in range(math.floor(-r * 0.8), math.ceil(r * 0.8)):
            if ((i + 0.5) / r) ** 2 + ((j + 0.5) / (r * 0.8)) ** 2 <= 1:
                vrect(x + i, cy + j, 1, 1, shade(ink, key * 977 + i * 31 + j, 0.1))


def run_screen(W, H, built):
    box = Box(W, H)
    s = box.s
    R = world.RUN
    B = world.BLOCK
    bar_h = round(36 * s)
    if built:
        base, k, x0, y0 = fit_slab(W, H, bar_h, Image.open(FINAL / "bg.run.section.webp").convert("RGBA"))
        rpx = RUN_PX * k
        ox, oy = x0 + RUN_ORIGIN[0] * PLATE[0] * k, y0 + RUN_ORIGIN[1] * PLATE[1] * k
        t, p = math.radians(RUN_TURN), math.radians(RUN_PITCH)
    else:
        # the asked step's layer is a flat cut, seen straight on, in the same inks: the house's hill, the turf and the
        # layer's rows fill the page under the bar, so the house and its name are on the page at every size
        tall = RUN_HILL + 1 + R["rows"]
        rpx = min(W * 0.86 / (R["cols"] * B), (H - bar_h) * 0.9 / (tall * B))
        ox = (W - R["cols"] * B * rpx) / 2
        oy = bar_h + (H - bar_h - tall * B * rpx) / 2 + (RUN_HILL + 1) * B * rpx
        t, p = 0.0, 0.0

    def proj(x, y, z):
        x1 = x * math.cos(t) - z * math.sin(t)
        z1 = x * math.sin(t) + z * math.cos(t)
        y2 = y * math.cos(p) - z1 * math.sin(p)
        return ox + x1 * rpx, oy - y2 * rpx

    def cell_xy(c, r, z=0.0):
        return proj((c + 0.5) * B, -(r + 1) * B, z)

    if not built:
        base = Image.new("RGBA", (W, H))
        d = ImageDraw.Draw(base)
        for j in range(H):
            d.line([(0, j), (W, j)], fill=mix(hexc("#7ab2ec"), hexc("#d6eaf8"), min(1, j / (H * 0.6))))
        dug = set(R["dug"])
        near = {(c + dc, r + dr) for (c, r) in dug for (dc, dr) in [(1, 0), (-1, 0), (0, 1), (0, -1)]}
        bw = B * rpx
        OPEN = ["#7a5c9a", "#7a5c9a", "#6270c8", "#5a66bc", "#3f9a98", "#3f9a98"]
        SHUT = ["#574076", "#574076", "#464e8c", "#464e8c", "#2c6c74", "#2c6c74"]
        for c in range(R["cols"]):
            x, y = proj(c * B, 0, 0)
            d.rectangle((x, y - bw, x + bw, y), fill=hexc("#3f9f6a"), outline=hexc("#2f8458"))
            for r in range(R["rows"]):
                x, y = proj(c * B, -r * B, 0)
                if (c, r) in dug:
                    fill = hexc("#5aa89a")
                elif (c, r) in near:
                    fill = hexc(OPEN[min(r, 5)])
                else:
                    fill = hexc(SHUT[min(r, 5)])
                d.rectangle((x, y, x + bw, y + bw), fill=fill, outline=mix(fill, INK["line"], 0.3))
                kk = R["faces"].get((c, r)) if (c, r) in near else None
                cx, cy = x + bw / 2, y + bw / 2
                if kk == "eyes":
                    d.rectangle((cx - bw * 0.3, cy - bw * 0.2, cx + bw * 0.3, cy + bw * 0.2), fill=hexc("#3a3f86"))
                    d.rectangle((cx - bw * 0.2, cy - 3 * s, cx - bw * 0.1, cy + 3 * s), fill=hexc("#e8fff8"))
                    d.rectangle((cx + bw * 0.1, cy - 3 * s, cx + bw * 0.2, cy + 3 * s), fill=hexc("#e8fff8"))
                elif kk == "vein":  # a band of ore across the face, as the seam's block has it on a fight
                    for (a, b, c2, d2) in VEIN:
                        d.rectangle((x + (0.2 + a * 0.6) * bw, y + (0.22 + b * 0.56) * bw, x + (0.2 + (a + c2) * 0.6) * bw, y + (0.22 + (b + d2) * 0.56) * bw), fill=hexc("#a9c4f2"))
                elif kk == "ore":  # a glint: one pale lump, as the built layer has it
                    d.rectangle((cx - bw * 0.16, cy - bw * 0.02, cx + bw * 0.18, cy + bw * 0.16), fill=hexc("#a9c4f2"))
                    d.rectangle((cx + bw * 0.02, cy - bw * 0.18, cx + bw * 0.18, cy), fill=hexc("#a9c4f2"))
                elif kk == "chest":
                    d.rectangle((cx - bw * 0.25, cy - bw * 0.1, cx + bw * 0.2, cy + bw * 0.25), fill=hexc("#4f7fc0"), outline=hexc("#f0c64e"))
                elif kk == "lamp":
                    d.rectangle((cx - bw * 0.12, cy - bw * 0.2, cx + bw * 0.12, cy + bw * 0.15), fill=hexc("#d8ffe8"))
        # the house in the foot of its hill, as blocks: world.run_layer's own numbers, seen straight on
        hc = R["house"]

        def vrect(x0, y0, w, h, fill):
            (xa, ya), (xb, yb) = proj(x0, y0 + h, 0), proj(x0 + w, y0, 0)
            d.rectangle((xa, ya, xb, yb), fill=fill)

        for i, x in enumerate([5, 13, 74, 82, 90]):
            heap(vrect, x, B, 6 + i % 3, 3.5, hexc("#f0a0c4" if i % 2 else "#2f8a6a"), i)
        for c in range(hc - 4, hc + 5):
            h = RUN_HILL - abs(c - hc) * 2 // 3
            for by in range(1, h + 1):
                vrect(c * B, by * B, B, B, shade(hexc("#5cc07e" if by == h else "#3f9f6a"), c * 31 + by))
        for i in range(3):
            vrect((hc - 1 + i) * B, B, B, B, shade(hexc("#8aa0cf"), i * 7 + 1))
            vrect((hc - 1 + i) * B, 2 * B, B, 3, shade(hexc("#8aa0cf"), i * 7 + 2))
        vrect((hc - 1) * B - 1, B + 9, 3 * B + 2, 2, hexc("#5c6fa8"))
        vrect(hc * B + 1, B, 4, 7, hexc("#7c6fb0"))
        vrect((hc - 1) * B + 1, B + 4, 3, 3, hexc("#e8fff0"))
        vrect((hc + 2) * B + 3, B, 2, 4, hexc("#4b6197"))
        vrect((hc + 2) * B + 2, B + 4, 4, 4, hexc("#d8ffe8"))
    cv = Canvas(base)
    # Wren where she stands, in the tunnel
    c, r = R["at"]
    fx, fy = cell_xy(c, r, -2.5 if built else 0)
    cv.stand("player", "idle", fx, fy - rpx * 0.4, B * rpx * 0.95)
    # the three ways on, each ringed on its face; the harder way says it is harder and what it pays, by name
    for (cell, way) in R["ways"].items():
        x, y = cell_xy(cell[0], cell[1] - 0.5, 0)
        hard = cell == R["harder"]
        ring = INK["rare"] if hard else INK["work"]
        rr = B * rpx * 0.55
        cv.d.ellipse(((x - rr) * SS, (y - rr) * SS, (x + rr) * SS, (y + rr) * SS), outline=ring, width=round(4 * s * SS))
        if hard:
            chip(cv, x + rr + 8 * s, y - 40 * s, 32 * s, [("t", "Harder", INK["rare"])], center=False)
            chip(cv, x + rr + 8 * s, y, 32 * s, [("g", "ore"), ("t", "+3 bluesilver")], center=False)
    hx, hy = run_home_chip(proj, built, s)
    cw = chip(cv, hx, hy, 32 * s, [("t", "Home")], face=hexc("#36374a", 230))
    cv.home_chip = (hx - cw / 2, hy, hx + cw / 2, hy + 32 * s)  # the chip's box, for the style's test
    bar(cv, box, "The Long Meadow", 52, 70)
    cv.flush()
    return cv


# ---- the home ----------------------------------------------------------------------------------------------------


# Where Wren and Keld stand at home, in the plate's voxels from its left: Wren between the lampstone by the door and
# the forge, Keld past the anvil, so the forge and the anvil (craft's place in the look) stand clear of both.
HOME_STANDS = (87.5, 121)


def flat_home(W, H, gy, vox, ox):
    """The asked step's home, drawn flat in code as blocks: the hill, the house, the larder, the lampstone, the forge and
    the anvil where world.home() builds them (its own numbers, in voxels), seen straight on, each block its own shade."""
    B = world.BLOCK
    fog = hexc("#a6cdee")
    im = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(im)
    for j in range(H):
        d.line([(0, j), (W, j)], fill=mix(hexc("#5f9ee8"), hexc("#bfe0f8"), min(1, j / (gy * 1.0))))

    def vrect(x0, y0, w, h, fill):
        d.rectangle((ox + x0 * vox, gy - (y0 + h) * vox, ox + (x0 + w) * vox, gy - y0 * vox), fill=fill)

    def blocks(bx, by, ink, key=0, far=0.0):
        vrect(bx * B, by * B, B, B, mix(shade(hexc(ink), bx * 31 + by * 17 + key), fog, far))

    for i, x in enumerate([-12, 124, 138, 150]):  # the far trees, in the day's air
        heap(vrect, x, 0, 8 + i % 3, 6, mix(hexc("#f0a0c4" if i % 2 == 0 else "#2f8a6a"), fog, 0.4), i)
    for bx in range(18, world.X1):  # the far swell of the meadow
        for by in range(max(0, int(2 + world.noise(bx, 3.0)))):
            blocks(bx, by, "#3f9f6a", 5, far=0.45)
    for bx in range(world.X0, 20):  # the hill
        h = max(0, int(6.4 - abs(bx - 8) * 0.52))
        for by in range(h):
            blocks(bx, by, "#5cc07e" if by == h - 1 else ("#3f9f6a" if (bx + by) % 3 else "#2f8458"), far=0.1)
    for bx in range(5, 12):  # the house's front, of cut stone
        for by in range(3):
            blocks(bx, by, "#8aa0cf" if (bx + by) % 4 else "#7088b8", 3)
    vrect(5 * B - 2, 3 * B, 7 * B + 4, 3, hexc("#5c6fa8"))
    vrect(5 * B - 2, 3 * B + 3, 7 * B + 4, 1, hexc("#8aa0cf"))
    vrect(8 * B - 2, 0, 10, 13, hexc("#5f5496"))
    vrect(8 * B - 1, 0, 8, 12, hexc("#7c6fb0"))
    vrect(8 * B + 5, 6, 1, 2, hexc("#f0c64e"))
    for wx in (6 * B - 1, 10 * B + 2):
        vrect(wx, 7, 6, 6, hexc("#5f5496"))
        vrect(wx + 1, 8, 4, 4, hexc("#e8fff0"))
    vrect(11 * B + 5, 0, 2, 4, hexc("#4b6197"))  # the lampstone by the door
    vrect(11 * B + 4, 4, 4, 4, hexc("#d8ffe8"))
    vrect(11 * B + 5, 8, 2, 1, hexc("#4b6197"))
    for i in range(3):  # the larder
        vrect((1 + i) * B, 0, B, B + 4, shade(hexc("#8aa0cf"), i * 13 + 2))
    vrect(1 * B + 3, 0, 3 * B - 6, B, hexc("#4f7fc0"))
    vrect(1 * B - 1, B + 4, 3 * B + 2, 1, hexc("#5c6fa8"))
    fx = world.FORGE_X  # Keld's forge and her anvil
    vrect(fx, 0, 10, 8, hexc("#4b6197"))
    vrect(fx + 2, 6, 6, 2, hexc("#ffd27a"))
    vrect(fx + 3, 8, 4, 8, hexc("#5f78ad"))
    vrect(18 * B, 0, 3, 5, hexc("#4b6197"))
    vrect(18 * B - 2, 5, 7, 2, hexc("#9fb0d0"))
    b = B * vox
    d.rectangle((0, gy, W, gy + b * 0.5), fill=hexc("#3f9f6a"))
    flat_strata(d, W, H, gy + b * 0.5, GROUND["home"], b)
    return im


def home_screen(W, H, built):
    box = Box(W, H)
    s = box.s
    L = fight_layout(box, 1, 0, 4)
    gy = box.y(L["ground"])
    hero_h = L["hero"][1] * s
    k = W / PLATE[0]
    vox = world.FIGHT_PX * k  # screen px a voxel of the plate
    if built:
        base = built_base(W, H, "bg.home.day", "home", box.y(L["ground"] + 8), k)
    else:
        base = flat_home(W, H, gy, vox, PLATE[0] * 0.02 * k)
    cv = Canvas(base)
    ox = PLATE[0] * 0.02 * k
    wren, keld = HOME_STANDS
    cv.stand("player", "idle", ox + wren * vox, gy, hero_h)
    cv.stand("smith", "idle", ox + keld * vox, gy, hero_h * MANIFEST["characters"]["smith"]["height"] / MANIFEST["characters"]["player"]["height"])
    # the services, a row of buttons under the house, each named by what it is; Dig on, the way down, at the end
    hb = box.y(L["band_top"]) + 30 * s
    names = [("Rest", "bread"), ("Forge", "ore"), ("Build", "guard"), ("Trade", "coin"), ("Deck", "deck")]
    gap = 12 * s
    bw = min(168 * s, ((box.w - 16 - 220 - 14 - 16) * s - 4 * gap) / 5)
    x = box.x(16)
    for label, g in names:
        cv.slab(x, hb, bw, 64 * s, INK["panel"], r=10 * s, hi=INK["panelhi"], lo=INK["panello"], lw=2.5 * s)
        glyph(cv, g, x + 12 * s, hb + 16 * s, 32 * s)
        cv.text(x + 52 * s, hb + 31 * s, label, rfont(22 * s), anchor="lm")
        x += bw + gap
    x = box.x(box.w - 16 - 220)
    cv.slab(x, hb, 220 * s, 64 * s, INK["work"], r=10 * s, hi=hexc("#f8e48a"), lo=INK["workdeep"], lw=2.5 * s)
    cv.text(x + 110 * s, hb + 31 * s, "Dig on", rfont(26 * s), fill=hexc("#2c3470"), anchor="mm")
    bar(cv, box, "Home", 70, 70)
    cv.flush()
    return cv


# A screen's file name is its caption on the theme stop's page (harness/stop/story.ts: dashes read as spaces, sorted by
# name), so the pick comes first and each name says which strength it is.
STRENGTHS = ((True, "1-whole-screen-built"), (False, "2-built-figures-on-a-drawn-ground"))
SCREEN_NAMES = ["1-the-Long-Meadow-fight", "2-the-Kings-Stair-fight", "3-the-Old-Country-fight", "4-the-run", "5-the-home"]


def main():
    SCREENS.mkdir(exist_ok=True)
    MASKS.mkdir(exist_ok=True)
    for old in list(SCREENS.glob("*.png")) + list(MASKS.glob("*.png")):
        old.unlink()
    made = []
    for (W, H) in SIZES:
        for built, tag in STRENGTHS:
            makes = [lambda: fight_screen("meadow", W, H, built), lambda: fight_screen("caves", W, H, built), lambda: fight_screen("hall", W, H, built), lambda: run_screen(W, H, built), lambda: home_screen(W, H, built)]
            for name, make in zip(SCREEN_NAMES, makes):
                cv = make()
                f = f"{tag}-{name}.{W}x{H}.png"
                cv.im.convert("RGB").save(SCREENS / f)
                cv.mask.save(MASKS / f)
                made.append(f)
                print(f)
    (SCREENS / "screens.json").write_text(json.dumps({"made": sorted(made), "by": "compose/screens.py"}, indent=1) + "\n")


if __name__ == "__main__":
    main()
