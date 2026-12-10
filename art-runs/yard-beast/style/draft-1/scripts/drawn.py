#!/usr/bin/env python3
"""The parts of beast's style draft-1 ("Tiled") that are drawn in code, never generated: the three fight grounds,
home's block, the floor's fire plan, item icons, card frames with their rarity marks, intent tokens, status chips and
the top bar. compose.py lays them out with the painted pictures.

Everything is drawn at SS times the size asked and shrunk once, so edges are smooth. Colours are the tokens below and
nothing else; a part never takes the Beast's lemon unless it is his thing.
"""
from __future__ import annotations

import math
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SS = 2  # supersampling

# ---- the palette -------------------------------------------------------------------------------------------------
INK = (16, 58, 70)          # the keyline: deep teal-blue, L* about 23, never black
INK_SOFT = (34, 86, 98)
TEAL_DARK = (18, 70, 56)    # the Deep Cells' dark: deep green, never black (story 5.2)
TEAL_DEEP = (24, 62, 66)
TILE_A1 = (72, 142, 118)    # Act 1 wall tile, institutional green, lit from the floor strips
TILE_A1_HI = (110, 176, 150)
STRIP = (214, 255, 226)     # the emergency strip, pale green-white
TUBE = (240, 255, 250)
DOOR_A1 = (86, 156, 150)
CYAN = (86, 204, 200)       # pool-tile cyan, the Site's own
CYAN_HI = (150, 230, 224)
AQUA = (196, 240, 232)
MINT = (176, 224, 204)
CREAM = (244, 240, 226)
CREAM_DIM = (206, 214, 200)
WHITE = (250, 253, 250)
BLUE_GREY = (128, 152, 176)
CARPET = (120, 146, 172)
STEEL = (168, 198, 204)
NIGHT_TOP = (26, 52, 104)   # the Yard's sky, L* above 20
NIGHT_LOW = (44, 82, 140)
CONCRETE_WET = (58, 94, 124)
CONCRETE_HI = (110, 160, 186)
FLOOD = (236, 248, 255)
LEMON = (236, 238, 58)      # the Beast's own: chalk, tags, the things he owns. HSV hue about 61 degrees
LEMON_DIM = (196, 204, 60)
LAMP = (226, 70, 96)        # the red lamp over a worse door (story 6.1): a rose-red, the one red on any screen
VIOLET = (92, 58, 150)      # the Porter's coat, on his things only
PAPER = (240, 242, 232)

FONT_NUM = "/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf"
FONT_UI = "/System/Library/Fonts/Supplemental/DIN Alternate Bold.ttf"


def font(px: int, path: str = FONT_NUM) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, max(6, int(px)))


class Canvas:
    """A supersampled RGBA canvas; coordinates are in output pixels."""

    def __init__(self, w: int, h: int, bg=(0, 0, 0, 0)):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w * SS, h * SS), bg)
        self.d = ImageDraw.Draw(self.im)

    def s(self, *v):
        return [x * SS for x in v]

    def rect(self, x0, y0, x1, y1, fill=None, outline=None, width=0, r=0):
        if r:
            self.d.rounded_rectangle(self.s(x0, y0, x1, y1), radius=r * SS, fill=fill, outline=outline, width=int(width * SS))
        else:
            self.d.rectangle(self.s(x0, y0, x1, y1), fill=fill, outline=outline, width=int(width * SS))

    def ellipse(self, x0, y0, x1, y1, fill=None, outline=None, width=0):
        self.d.ellipse(self.s(x0, y0, x1, y1), fill=fill, outline=outline, width=int(width * SS))

    def poly(self, pts, fill=None, outline=None, width=0):
        self.d.polygon([(x * SS, y * SS) for x, y in pts], fill=fill, outline=outline, width=int(width * SS))

    def line(self, pts, fill, width):
        self.d.line([(x * SS, y * SS) for x, y in pts], fill=fill, width=max(1, int(width * SS)), joint="curve")

    def text(self, x, y, s, px, fill, anchor="la", path=FONT_NUM):
        self.d.text((x * SS, y * SS), s, font=font(px * SS, path), fill=fill, anchor=anchor)

    def text_w(self, s, px, path=FONT_NUM):
        return font(px * SS, path).getlength(s) / SS

    def paste(self, img: Image.Image, x, y):
        big = img.resize((img.width * SS, img.height * SS), Image.LANCZOS)
        self.im.alpha_composite(big, (int(x * SS), int(y * SS)))

    def glow(self, box, colour, blur, alpha=150):
        """A soft light: an ellipse blurred onto the canvas."""
        layer = Image.new("RGBA", self.im.size, (0, 0, 0, 0))
        ImageDraw.Draw(layer).ellipse(self.s(*box), fill=colour + (alpha,))
        layer = layer.filter(ImageFilter.GaussianBlur(blur * SS))
        self.im.alpha_composite(layer)

    def out(self) -> Image.Image:
        return self.im.resize((self.w, self.h), Image.LANCZOS)


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


# ---- grounds ------------------------------------------------------------------------------------------------------
# A ground leaves the figure band calm: lines and busy things go above it or in front of the hand, never where
# figures stand (research: look, What this means for T6). Its floor line is `floor` (a share of the height).


def _tile_floor(c: Canvas, y0, colour, line_col, vanish_x, rows=6, cols=18, fade=0.0):
    w, h = c.w, c.h
    c.rect(0, y0, w, h, fill=colour)
    # rows close up toward the wall
    for i in range(1, rows + 1):
        t = (i / rows) ** 1.8
        y = y0 + (h - y0) * t
        c.line([(0, y), (w, y)], line_col, 1.2 + 1.4 * t)
    for j in range(-cols, cols * 2):
        xb = w * j / cols
        c.line([(vanish_x + (xb - vanish_x) * 0.18, y0), (xb, h)], line_col, 1.4)


def ground_block(w: int, h: int, floor: float = 0.74) -> Image.Image:
    """Act 1, the Deep Cells: deep green-teal dark, pale floor strips, cell doors along the wall, one tube stuttering."""
    c = Canvas(w, h, TEAL_DARK + (255,))
    fy = h * floor
    # the wall's lit lower tiles (from the floor strips) and its dark upper half
    c.rect(0, fy - h * 0.30, w, fy, fill=TILE_A1)
    for i in range(1, 6):
        y = fy - h * 0.30 * i / 6
        c.line([(0, y), (w, y)], mix(TILE_A1, INK, 0.25), 1.2)
    c.rect(0, fy - h * 0.30 - h * 0.012, w, fy - h * 0.30, fill=TILE_A1_HI)
    # cell doors along the wall: heavy doors, wired glass, some open, some shut with chalk marks
    dw, dh = w * 0.085, h * 0.42
    doors = [0.07, 0.25, 0.43, 0.61, 0.79, 0.97]
    for k, fx in enumerate(doors):
        x0 = w * fx - dw / 2
        y0 = fy - dh
        c.rect(x0 - 6, y0 - 6, x0 + dw + 6, fy, fill=mix(TEAL_DARK, INK, 0.3))
        if k in (1, 4):  # open: a deeper doorway, the door swung back against the wall
            c.rect(x0, y0, x0 + dw, fy, fill=TEAL_DEEP)
            c.poly([(x0 + dw, y0), (x0 + dw + dw * 0.32, y0 + dh * 0.05), (x0 + dw + dw * 0.32, fy - dh * 0.02), (x0 + dw, fy)], fill=DOOR_A1, outline=INK, width=3)
        else:
            c.rect(x0, y0, x0 + dw, fy, fill=DOOR_A1, outline=INK, width=3)
            c.rect(x0 + dw * 0.25, y0 + dh * 0.12, x0 + dw * 0.75, y0 + dh * 0.30, fill=TEAL_DEEP, outline=INK, width=3)
            c.rect(x0 + dw * 0.78, y0 + dh * 0.52, x0 + dw * 0.90, y0 + dh * 0.58, fill=mix(DOOR_A1, WHITE, 0.4), r=3)
            if k in (0, 3):  # shut by the Beast: his chalk on it
                tally(c, x0 + dw * 0.16, y0 + dh * 0.38, dh * 0.07, 3 if k == 0 else 6, LEMON, 3)
    # the strip lights on the ceiling; the second one stutters
    for k, fx in enumerate((0.16, 0.52, 0.86)):
        x = w * fx
        on = k != 1
        c.glow((x - w * 0.12, -h * 0.05, x + w * 0.12, h * 0.12), TUBE, 30, 110 if on else 40)
        c.rect(x - w * 0.07, h * 0.03, x + w * 0.07, h * 0.045, fill=TUBE if on else mix(TUBE, TEAL_DARK, 0.6), outline=INK, width=2, r=4)
    # the floor: dim cream tile under green light
    floor_col = mix(CREAM_DIM, TEAL_DARK, 0.45)
    _tile_floor(c, fy, floor_col, mix(floor_col, INK, 0.25), w * 0.5)
    # the emergency strip where wall meets floor, and its light on both
    c.glow((-w * 0.1, fy - h * 0.06, w * 1.1, fy + h * 0.05), STRIP, 22, 120)
    c.rect(0, fy - h * 0.006, w, fy + h * 0.006, fill=STRIP)
    return c.out()


def ground_offices(w: int, h: int, floor: float = 0.74) -> Image.Image:
    """Act 2, the Offices: every tube on full, flat and too bright; cream, grey-blue carpet, pale steel; a little smoke."""
    c = Canvas(w, h, CREAM + (255,))
    fy = h * floor
    # the far wall: cream above, pale cyan-grey partition below, shelter doors shut along it, a shutter down
    c.rect(0, fy - h * 0.40, w, fy, fill=mix(STEEL, CREAM, 0.35))
    c.rect(0, fy - h * 0.40, w, fy - h * 0.385, fill=mix(STEEL, INK, 0.15))
    for k, fx in enumerate((0.05, 0.94)):  # the shelter doors: heavy, round-cornered, shut
        x0 = w * fx - w * 0.05
        c.rect(x0, fy - h * 0.36, x0 + w * 0.10, fy, fill=mix(CYAN, STEEL, 0.55), outline=INK, width=3, r=10)
        c.ellipse(x0 + w * 0.035, fy - h * 0.22, x0 + w * 0.065, fy - h * 0.22 + w * 0.03, fill=STEEL, outline=INK, width=3)
    # filing cabinets and a window strip into the next office, kept above the figure band's middle
    for k in range(5):
        x0 = w * (0.16 + k * 0.145)
        c.rect(x0, fy - h * 0.27, x0 + w * 0.085, fy - h * 0.005, fill=mix(STEEL, CYAN, 0.25), outline=INK, width=3)
        for r_ in range(3):
            y = fy - h * 0.27 + h * 0.09 * r_
            c.rect(x0 + w * 0.012, y + h * 0.018, x0 + w * 0.073, y + h * 0.075, fill=mix(STEEL, WHITE, 0.3))
    for k in range(4):
        x0 = w * (0.13 + k * 0.2)
        c.rect(x0, fy - h * 0.56, x0 + w * 0.16, fy - h * 0.43, fill=mix(CYAN_HI, WHITE, 0.45), outline=INK, width=3)
        c.line([(x0 + w * 0.08, fy - h * 0.56), (x0 + w * 0.08, fy - h * 0.43)], INK, 2)
    # the ceiling: a grid of tubes, all on
    c.rect(0, 0, w, h * 0.12, fill=mix(CREAM, STEEL, 0.25))
    for k in range(6):
        x = w * (0.08 + k * 0.168)
        c.rect(x, h * 0.05, x + w * 0.11, h * 0.07, fill=WHITE, outline=mix(INK, STEEL, 0.3), width=2, r=4)
    # the floor: grey-blue carpet, a cream tile path
    c.rect(0, fy, w, h, fill=CARPET)
    c.rect(0, fy, w, fy + h * 0.03, fill=mix(CARPET, CREAM, 0.5))
    # paper on the floor, in front of where figures stand (below their feet)
    rnd = random.Random(7)
    for _ in range(26):
        x = rnd.uniform(0, w)
        y = rnd.uniform(h * 0.83, h)
        a = rnd.uniform(0, math.pi)
        s = w * 0.012
        pts = [(x + s * math.cos(a + q), y + s * 0.7 * math.sin(a + q)) for q in (0, 1.6, math.pi, 4.7)]
        c.poly(pts, fill=PAPER, outline=mix(INK, CARPET, 0.4), width=1.5)
    # smoke where the burn team has been: a pale haze drifting under the ceiling, no edges
    c.glow((w * 0.45, h * 0.06, w * 1.15, h * 0.2), (226, 232, 228), 40, 120)
    return c.out()


def ground_yard(w: int, h: int, floor: float = 0.74) -> Image.Image:
    """Act 3, the Yard: night blue, white floodlights with rain through them, wet concrete; the fence mesh kept high."""
    c = Canvas(w, h, NIGHT_TOP + (255,))
    fy = h * floor
    # the sky: two flat bands, then the hill's line with the town far below it
    c.rect(0, h * 0.24, w, fy, fill=mix(NIGHT_TOP, NIGHT_LOW, 0.5))
    c.rect(0, h * 0.36, w, fy, fill=NIGHT_LOW)
    rnd = random.Random(3)
    for _ in range(40):  # the town's lights, far down the hill, left of the gate
        x = rnd.uniform(w * 0.02, w * 0.30)
        y = rnd.uniform(h * 0.33, h * 0.36)
        c.ellipse(x - 2.5, y - 2.5, x + 2.5, y + 2.5, fill=rnd.choice([FLOOD, AQUA, CYAN_HI]))
    # the fence: mesh only above the figure band, on a solid barrier wall that stands behind the figures
    top, wall = h * 0.20, h * 0.40
    for k in range(0, 40):
        x = w * k / 40
        c.line([(x, top), (x + h * 0.2, wall)], mix(NIGHT_LOW, STEEL, 0.45), 1.6)
        c.line([(x + h * 0.2, top), (x, wall)], mix(NIGHT_LOW, STEEL, 0.45), 1.6)
    for x in [w * q for q in (0.0, 0.25, 0.5, 0.75, 1.0)]:
        c.rect(x - 5, top - 10, x + 5, wall, fill=STEEL, outline=INK, width=2)
    c.line([(0, top), (w, top)], STEEL, 4)
    c.rect(0, wall, w, fy, fill=mix(CONCRETE_WET, NIGHT_LOW, 0.35))
    c.rect(0, wall, w, wall + h * 0.02, fill=mix(CONCRETE_HI, NIGHT_LOW, 0.3))
    # the gate at the right, in white and deep-blue stripes, standing open
    gx = w * 0.86
    c.rect(gx, h * 0.22, gx + w * 0.02, fy, fill=STEEL, outline=INK, width=3)
    for k in range(9):
        y0 = h * 0.30 + k * h * 0.045
        c.poly([(gx + w * 0.02, y0), (gx + w * 0.14, y0 - h * 0.03), (gx + w * 0.14, y0 - h * 0.03 + h * 0.045), (gx + w * 0.02, y0 + h * 0.045)],
               fill=WHITE if k % 2 == 0 else (30, 64, 120), outline=INK, width=2)
    # floodlight poles and their beams; the rain shows only inside a beam
    for fx in (0.18, 0.62):
        x = w * fx
        c.rect(x - 7, h * 0.06, x + 7, fy, fill=STEEL, outline=INK, width=2)
        c.rect(x - w * 0.035, h * 0.04, x + w * 0.035, h * 0.08, fill=FLOOD, outline=INK, width=3, r=4)
        beam = Image.new("RGBA", c.im.size, (0, 0, 0, 0))
        ImageDraw.Draw(beam).polygon(c_s(c, [(x - w * 0.03, h * 0.08), (x + w * 0.03, h * 0.08), (x + w * 0.20, fy + h * 0.04), (x - w * 0.20, fy + h * 0.04)]), fill=FLOOD + (46,))
        c.im.alpha_composite(beam.filter(ImageFilter.GaussianBlur(10 * SS)))
        for _ in range(70):
            t = rnd.uniform(0.05, 0.55)  # rain kept above the figure band's middle
            y = h * 0.08 + (fy - h * 0.08) * t
            half = w * 0.03 + (w * 0.17) * t
            rx = rnd.uniform(x - half, x + half)
            c.line([(rx, y), (rx - w * 0.004, y + h * 0.03)], mix(FLOOD, NIGHT_LOW, 0.25), 1.4)
    # wet concrete, with the floodlights in it
    c.rect(0, fy, w, h, fill=CONCRETE_WET)
    for fx in (0.18, 0.62):
        c.glow((w * fx - w * 0.16, fy + h * 0.02, w * fx + w * 0.16, fy + h * 0.16), CONCRETE_HI, 26, 160)
    c.line([(0, fy), (w, fy)], mix(CONCRETE_HI, NIGHT_LOW, 0.2), 3)
    return c.out()


def c_s(c: Canvas, pts):
    return [(x * SS, y * SS) for x, y in pts]


def ground_home(w: int, h: int, floor: float = 0.74) -> Image.Image:
    """Home, his own block by tube light: a row of cells, his own door with no lock, Nan's Cell One at the end."""
    c = Canvas(w, h, mix(TILE_A1_HI, AQUA, 0.35) + (255,))
    fy = h * floor
    # tiled wall: pale green-cyan glazed tile, a darker dado
    for i in range(1, 14):
        y = fy * i / 14
        c.line([(0, y), (w, y)], mix(TILE_A1_HI, INK, 0.06), 1.2)
    c.rect(0, fy - h * 0.16, w, fy, fill=mix(TILE_A1, TILE_A1_HI, 0.4))
    c.rect(0, 0, w, h * 0.09, fill=mix(TILE_A1, INK, 0.2))
    for k, fx in enumerate((0.2, 0.55, 0.88)):
        c.glow((w * fx - w * 0.12, -h * 0.04, w * fx + w * 0.12, h * 0.14), TUBE, 26, 120)
        c.rect(w * fx - w * 0.07, h * 0.035, w * fx + w * 0.07, h * 0.05, fill=TUBE, outline=INK, width=2, r=4)
    # the cells: doors in a row, each shut door with the Beast's chalk; his own open, no lock, only a handle
    dw, dh = w * 0.10, h * 0.44
    for k, fx in enumerate((0.08, 0.24, 0.66, 0.80)):
        x0 = w * fx - dw / 2
        c.rect(x0 - 6, fy - dh - 6, x0 + dw + 6, fy, fill=mix(TILE_A1, INK, 0.4))
        c.rect(x0, fy - dh, x0 + dw, fy, fill=mix(CYAN, AQUA, 0.45), outline=INK, width=3)
        c.rect(x0 + dw * 0.25, fy - dh * 0.86, x0 + dw * 0.75, fy - dh * 0.68, fill=TEAL_DEEP, outline=INK, width=3)
        tally(c, x0 + dw * 0.14, fy - dh * 0.58, dh * 0.07, (8, 3, 11, 5)[k], LEMON, 3)
    # his own cell, behind him: the door with no lock stands open, his wall of chalk inside
    x0 = w * 0.445 - dw * 0.6
    c.rect(x0 - 6, fy - dh - 6, x0 + dw * 1.2 + 6, fy, fill=mix(TILE_A1, INK, 0.4))
    c.rect(x0, fy - dh, x0 + dw * 1.2, fy, fill=mix(TILE_A1_HI, TILE_A1, 0.5))
    for r_ in range(6):
        tally(c, x0 + dw * 0.08, fy - dh * 0.92 + r_ * dh * 0.11, dh * 0.07, 10, LEMON, 3)
    c.poly([(x0 + dw * 1.2, fy - dh), (x0 + dw * 1.55, fy - dh * 0.95), (x0 + dw * 1.55, fy - dh * 0.03), (x0 + dw * 1.2, fy)], fill=mix(CYAN, AQUA, 0.45), outline=INK, width=3)
    c.rect(x0 + dw * 1.42, fy - dh * 0.52, x0 + dw * 1.5, fy - dh * 0.44, fill=STEEL, outline=INK, width=2, r=3)
    # Cell One, at the end: its door open, Nan's armchair, and her shadow on the wall, far too big
    x0 = w * 0.905
    c.rect(x0 - 6, fy - dh - 6, w, fy, fill=mix(TILE_A1, INK, 0.4))
    c.rect(x0, fy - dh, w, fy, fill=mix(TILE_A1, TILE_A1_HI, 0.3))
    sh = mix(TILE_A1, INK, 0.55)
    c.ellipse(x0 + w * 0.03, fy - dh * 0.98, x0 + w * 0.085, fy - dh * 0.72, fill=sh)
    c.poly([(x0 + w * 0.01, fy - dh * 0.75), (x0 + w * 0.1, fy - dh * 0.75), (x0 + w * 0.11, fy - h * 0.08), (x0, fy - h * 0.08)], fill=sh)
    for k in range(4):  # long fingers on the wall
        fx_ = x0 + w * (0.0 + k * 0.012)
        c.line([(fx_ + w * 0.012, fy - dh * 0.62), (fx_ - w * 0.004, fy - dh * 0.42)], sh, max(3, w * 0.004))
    c.rect(x0 + w * 0.025, fy - h * 0.11, x0 + w * 0.085, fy, fill=MINT, outline=INK, width=3, r=10)
    c.rect(x0 + w * 0.02, fy - h * 0.07, x0 + w * 0.09, fy - h * 0.035, fill=mix(MINT, WHITE, 0.3), outline=INK, width=3, r=8)
    # the floor: cream tile
    _tile_floor(c, fy, mix(CREAM, MINT, 0.2), mix(CREAM, INK, 0.07), w * 0.5)
    return c.out()


def fire_plan(w: int, h: int, shown: dict) -> Image.Image:
    """The run between fights: the floor's fire plan on the wall by the stair, seen from above. Only the halls in
    reach are drawn whole; the rest is faint. `shown` holds the doors: [(x, y, kind, state)], kind in eyes / person /
    crate / none, state in reach / shut / passed / lamp."""
    c = Canvas(w, h, mix(TILE_A1_HI, AQUA, 0.3) + (255,))
    # the wall's tile behind the plan
    for i in range(1, 12):
        c.line([(0, h * i / 12), (w, h * i / 12)], mix(TILE_A1_HI, INK, 0.12), 1.2)
    px0, py0, px1, py1 = w * 0.05, h * 0.12, w * 0.95, h * 0.95
    c.rect(px0 - 14, py0 - 14, px1 + 14, py1 + 14, fill=mix(STEEL, INK, 0.2), r=10)
    c.rect(px0, py0, px1, py1, fill=PAPER, outline=INK, width=3)
    hall = mix(CYAN, PAPER, 0.55)
    # the halls: a spine from the stair at the left to the stair up at the right, with side halls
    sw = (py1 - py0) * 0.12
    mid = (py0 + py1) / 2
    c.rect(px0 + w * 0.04, mid - sw / 2, px1 - w * 0.04, mid + sw / 2, fill=hall, outline=INK, width=3)
    for fx, up in ((0.25, -1), (0.42, 1), (0.58, -1), (0.75, 1)):
        x = px0 + (px1 - px0) * fx
        y1 = mid + up * (py1 - py0) * 0.36
        c.rect(x - sw / 2, min(mid, y1), x + sw / 2, max(mid, y1), fill=hall, outline=INK, width=3)
    # far halls fade: a veil of paper over everything past the doors in reach
    veil = Image.new("RGBA", c.im.size, (0, 0, 0, 0))
    ImageDraw.Draw(veil).rectangle(c_s(c, [(px0 + (px1 - px0) * 0.66, py0 + 3), (px1 - 3, py1 - 3)]), fill=PAPER + (170,))
    c.im.alpha_composite(veil.filter(ImageFilter.GaussianBlur(30 * SS)))
    # stairs: the one he came up, the one up
    for x, label in ((px0 + w * 0.045, "DOWN"), (px1 - w * 0.045, "UP")):
        c.rect(x - sw * 0.5, mid - sw * 0.9, x + sw * 0.5, mid + sw * 0.9, fill=STEEL, outline=INK, width=3)
        for k in range(5):
            c.line([(x - sw * 0.5, mid - sw * 0.9 + k * sw * 0.36), (x + sw * 0.5, mid - sw * 0.9 + k * sw * 0.36)], INK, 2)
        c.text(x, mid + sw * 1.05, label, sw * 0.45, INK, "mt")
    for (fx, fy_, kind, state) in shown["doors"]:
        door(c, px0 + (px1 - px0) * fx, py0 + (py1 - py0) * fy_, sw * 1.05, kind, state)
    # where he stands: his own mark
    bx, by = px0 + (px1 - px0) * shown["at"], mid
    c.ellipse(bx - sw * 0.32, by - sw * 0.32, bx + sw * 0.32, by + sw * 0.32, fill=LEMON, outline=INK, width=4)
    return c.out()


# ---- small parts ----------------------------------------------------------------------------------------------------


def tally(c: Canvas, x, y, hgt, n, col, width):
    """Chalk marks in fives: four strokes and a slash."""
    gap = hgt * 0.28
    i = 0
    while n > 0:
        k = min(5, n)
        for j in range(min(k, 4)):
            xx = x + i * gap * 5.4 + j * gap
            c.line([(xx, y), (xx + gap * 0.15, y + hgt)], col, width)
        if k == 5:
            xx = x + i * gap * 5.4
            c.line([(xx - gap * 0.4, y + hgt * 0.75), (xx + gap * 3.6, y + hgt * 0.2)], col, width)
        n -= k
        i += 1


def door(c: Canvas, x, y, s, kind, state):
    """A door on the plan: a heavy door with a wired-glass window showing what is behind it."""
    if state == "far":  # past the doors in reach: a faint outline, nothing shown behind it
        c.rect(x - s / 2, y - s / 2, x + s / 2, y + s / 2, outline=mix(INK, PAPER, 0.7), width=2, r=6)
        return
    if state == "passed":  # walked past: an empty doorway, its thing gone up the stairs
        c.rect(x - s / 2, y - s / 2, x + s / 2, y + s / 2, fill=PAPER, outline=mix(INK, PAPER, 0.5), width=3, r=4)
        for k in range(4):
            c.line([(x - s / 2 + k * s / 3, y + s / 2), (x - s / 2 + k * s / 3 + s * 0.12, y + s / 2)], mix(INK, PAPER, 0.4), 2)
        return
    reach = state in ("reach", "lamp")
    body = mix(CYAN, AQUA, 0.2) if reach else mix(STEEL, PAPER, 0.3)
    if reach:
        c.glow((x - s, y - s, x + s, y + s), CYAN_HI, 14, 150)
    c.rect(x - s / 2, y - s / 2, x + s / 2, y + s / 2, fill=body, outline=INK, width=4 if reach else 3, r=6)
    wx0, wy0, wx1, wy1 = x - s * 0.32, y - s * 0.34, x + s * 0.32, y + s * 0.2
    c.rect(wx0, wy0, wx1, wy1, fill=TEAL_DEEP if kind != "none" else mix(TEAL_DEEP, PAPER, 0.5), outline=INK, width=3)
    if kind == "eyes":
        for dx in (-0.12, 0.12):
            c.ellipse(x + s * dx - s * 0.07, y - s * 0.12, x + s * dx + s * 0.07, y - s * 0.0, fill=AQUA)
    elif kind == "person":
        c.ellipse(x - s * 0.08, y - s * 0.28, x + s * 0.08, y - s * 0.12, fill=STEEL)
        c.poly([(x - s * 0.17, y + s * 0.2), (x - s * 0.1, y - s * 0.09), (x + s * 0.1, y - s * 0.09), (x + s * 0.17, y + s * 0.2)], fill=STEEL)
    elif kind == "crate":
        c.rect(x - s * 0.16, y - s * 0.16, x + s * 0.16, y + s * 0.14, fill=MINT, outline=INK, width=2)
        c.line([(x - s * 0.16, y - s * 0.16), (x + s * 0.16, y + s * 0.14)], INK, 2)
    # the wire in the glass
    for k in range(1, 4):
        c.line([(wx0 + (wx1 - wx0) * k / 4, wy0), (wx0 + (wx1 - wx0) * k / 4, wy1)], mix(INK, AQUA, 0.3), 1)
    if state == "shut":
        tally(c, x - s * 0.62, y - s * 0.3, s * 0.55, 1, LEMON, max(3, s * 0.08))
    if state == "lamp":  # a worse door: a red lamp over it, and what it pays
        c.glow((x - s * 0.4, y - s * 1.0, x + s * 0.4, y - s * 0.45), LAMP, 10, 170)
        c.ellipse(x - s * 0.13, y - s * 0.78, x + s * 0.13, y - s * 0.52, fill=LAMP, outline=INK, width=3)
        chip(c, x + s * 0.62, y - s * 0.66, "card", "+1", s * 0.36)


def icon(c: Canvas, kind, x, y, s, col=INK, bg=None):
    """Item and intent glyphs, drawn on a square of side s centred at (x, y)."""
    h = s / 2
    if kind == "attack":  # three claw strokes
        for k in (-1, 0, 1):
            c.line([(x - h * 0.55 + k * h * 0.42, y + h * 0.65), (x + h * 0.25 + k * h * 0.42, y - h * 0.7)], col, s * 0.14)
    elif kind == "net":  # a hoop with mesh
        c.ellipse(x - h * 0.7, y - h * 0.75, x + h * 0.7, y + h * 0.45, outline=col, width=s * 0.1)
        for k in (-1, 0, 1):
            c.line([(x + k * h * 0.35, y - h * 0.7), (x + k * h * 0.35, y + h * 0.4)], col, s * 0.05)
        c.line([(x - h * 0.65, y - h * 0.15), (x + h * 0.65, y - h * 0.15)], col, s * 0.05)
        c.line([(x + h * 0.4, y + h * 0.35), (x + h * 0.85, y + h * 0.85)], col, s * 0.12)
    elif kind == "block":  # a shield
        c.poly([(x - h * 0.65, y - h * 0.65), (x + h * 0.65, y - h * 0.65), (x + h * 0.6, y + h * 0.1), (x, y + h * 0.75), (x - h * 0.6, y + h * 0.1)], fill=col)
    elif kind == "buff":  # up chevrons
        for k in (0, 1):
            yy = y + h * 0.35 - k * h * 0.6
            c.line([(x - h * 0.6, yy), (x, yy - h * 0.5), (x + h * 0.6, yy)], col, s * 0.13)
    elif kind == "heart":
        c.ellipse(x - h * 0.75, y - h * 0.6, x + h * 0.02, y + h * 0.15, fill=col)
        c.ellipse(x - h * 0.02, y - h * 0.6, x + h * 0.75, y + h * 0.15, fill=col)
        c.poly([(x - h * 0.72, y - h * 0.12), (x + h * 0.72, y - h * 0.12), (x, y + h * 0.8)], fill=col)
    elif kind == "prize":  # a fat envelope of prize money with a star
        c.rect(x - h * 0.8, y - h * 0.5, x + h * 0.8, y + h * 0.55, fill=col, r=s * 0.06)
        c.poly([(x - h * 0.8, y - h * 0.5), (x, y + h * 0.1), (x + h * 0.8, y - h * 0.5)], fill=mix(col, WHITE, 0.35))
        star(c, x, y + h * 0.05, h * 0.32, LEMON)
    elif kind == "deck":
        for k in (2, 1, 0):
            c.rect(x - h * 0.5 + k * h * 0.14, y - h * 0.7 + k * h * 0.1, x + h * 0.5 + k * h * 0.14, y + h * 0.7 + k * h * 0.1, fill=mix(col, WHITE, 0.15 * k), outline=INK, width=s * 0.05, r=s * 0.06)
    elif kind == "plan":  # a folded floor plan
        c.poly([(x - h * 0.8, y - h * 0.6), (x - h * 0.25, y - h * 0.75), (x + h * 0.25, y - h * 0.6), (x + h * 0.8, y - h * 0.75),
                (x + h * 0.8, y + h * 0.6), (x + h * 0.25, y + h * 0.75), (x - h * 0.25, y + h * 0.6), (x - h * 0.8, y + h * 0.75)], fill=col)
        c.line([(x - h * 0.5, y), (x + h * 0.5, y)], mix(col, WHITE, 0.6), s * 0.07)
    elif kind == "door":
        c.rect(x - h * 0.5, y - h * 0.8, x + h * 0.5, y + h * 0.8, fill=col, r=s * 0.05)
        c.ellipse(x + h * 0.18, y - h * 0.05, x + h * 0.36, y + h * 0.13, fill=mix(col, WHITE, 0.6))
    elif kind == "card":
        c.rect(x - h * 0.5, y - h * 0.75, x + h * 0.5, y + h * 0.75, fill=col, r=s * 0.06)
    elif kind == "chalk":  # a tally of one, in his chalk
        c.line([(x - h * 0.2, y - h * 0.7), (x + h * 0.05, y + h * 0.7)], col, s * 0.16)
    elif kind == "bunk":
        c.rect(x - h * 0.85, y - h * 0.1, x + h * 0.85, y + h * 0.3, fill=col, r=s * 0.05)
        c.rect(x - h * 0.85, y - h * 0.5, x - h * 0.55, y + h * 0.7, fill=col)
        c.rect(x + h * 0.55, y - h * 0.2, x + h * 0.85, y + h * 0.7, fill=col)
    elif kind == "book":
        c.rect(x - h * 0.65, y - h * 0.8, x + h * 0.65, y + h * 0.8, fill=col, r=s * 0.06)
        for k in (-0.4, 0, 0.4):
            c.ellipse(x - h * 0.85, y + h * k - h * 0.1, x - h * 0.45, y + h * k + h * 0.1, fill=mix(col, WHITE, 0.6))
    elif kind == "cup":
        c.poly([(x - h * 0.6, y - h * 0.5), (x + h * 0.45, y - h * 0.5), (x + h * 0.3, y + h * 0.6), (x - h * 0.45, y + h * 0.6)], fill=col)
        c.ellipse(x + h * 0.3, y - h * 0.3, x + h * 0.8, y + h * 0.2, outline=col, width=s * 0.09)
    elif kind == "cage":
        c.rect(x - h * 0.7, y - h * 0.8, x + h * 0.7, y + h * 0.8, outline=col, width=s * 0.12)
        for k in (-0.25, 0.25):
            c.line([(x + k * h * 1.1, y - h * 0.8), (x + k * h * 1.1, y + h * 0.8)], col, s * 0.12)


def star(c: Canvas, x, y, r, col):
    pts = []
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5
        rr = r if k % 2 == 0 else r * 0.45
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    c.poly(pts, fill=col, outline=INK, width=max(1, r * 0.12))


def intent(c: Canvas, x, y, kind, n, s):
    """An intent: a symbol and a number on a token over the enemy's head (x, y is the token's centre)."""
    tw = s * 1.9
    c.rect(x - tw / 2, y - s / 2, x + tw / 2, y + s / 2, fill=WHITE, outline=INK, width=max(2, s * 0.07), r=s * 0.22)
    icon(c, kind, x - tw * 0.22, y, s * 0.62, INK)
    c.text(x + tw * 0.2, y + s * 0.04, str(n), s * 0.78, INK, "mm")


def chip(c: Canvas, x, y, kind, label, s, col=INK, bg=AQUA):
    """A status chip: a glyph and a number, under its owner."""
    tw = s * 1.9
    c.rect(x - tw / 2, y - s / 2, x + tw / 2, y + s / 2, fill=bg, outline=INK, width=max(2, s * 0.08), r=s * 0.5)
    icon(c, kind, x - tw * 0.22, y, s * 0.62, col)
    c.text(x + tw * 0.2, y + s * 0.06, label, s * 0.7, INK, "mm")


def health(c: Canvas, x, y, w, now, most, s):
    """A health bar under a figure: the share left in cyan on deep teal, the number on it."""
    c.rect(x - w / 2, y, x + w / 2, y + s, fill=TEAL_DEEP, outline=INK, width=max(2, s * 0.12), r=s * 0.5)
    c.rect(x - w / 2 + 3, y + 3, x - w / 2 + 3 + (w - 6) * now / most, y + s - 3, fill=CYAN, r=s * 0.4)
    c.text(x, y + s * 0.56, f"{now}/{most}", s * 0.86, WHITE, "mm")


RARITY = {"common": 1, "uncommon": 2, "rare": 3}


def card_frame(art: Image.Image, name: str, cost: int, rarity: str, kind: str, rule: str, w: int) -> Image.Image:
    """A card: cream face, deep-teal keyline, the picture's window, a cost token, and the rarity marked on the frame as
    chalk tallies at the top right (one common, two uncommon, three rare; the rare's in his lemon)."""
    h = int(w * 1.4)
    c = Canvas(w, h)
    frame = {"common": STEEL, "uncommon": CYAN, "rare": LEMON}[rarity]
    c.rect(2, 2, w - 2, h - 2, fill=frame, outline=INK, width=max(3, w * 0.02), r=w * 0.07)
    c.rect(w * 0.06, w * 0.06, w * 0.94, h - w * 0.06, fill=CREAM, outline=INK, width=max(2, w * 0.012), r=w * 0.045)
    # the picture
    win = (int(w * 0.1), int(w * 0.18), int(w * 0.9), int(w * 0.18 + w * 0.8 * 0.78))
    pic = art.convert("RGBA")
    side = min(pic.width, int(pic.height / 0.78))
    pic = pic.crop(((pic.width - side) // 2, (pic.height - int(side * 0.78)) // 2, (pic.width - side) // 2 + side, (pic.height - int(side * 0.78)) // 2 + int(side * 0.78)))
    pic = pic.resize((win[2] - win[0], win[3] - win[1]), Image.LANCZOS)
    c.paste(pic, win[0], win[1])
    c.rect(*win, outline=INK, width=max(2, w * 0.012))
    # name, kind and rule
    c.text(w / 2, w * 0.115, name.upper(), w * 0.085, INK, "mm")
    c.text(w / 2, win[3] + w * 0.06, kind.upper(), w * 0.06, INK_SOFT, "mm")
    c.text(w / 2, win[3] + w * 0.2, rule, w * 0.075, INK, "mm", FONT_UI)
    # cost token, top left, over the frame
    r = w * 0.11
    c.ellipse(w * 0.02, w * 0.0, w * 0.02 + 2 * r, 2 * r, fill=AQUA, outline=INK, width=max(3, w * 0.018))
    c.text(w * 0.02 + r, r + w * 0.008, str(cost), r * 1.4, INK, "mm")
    # rarity: chalk tallies on the frame, top right
    n = RARITY[rarity]
    col = LEMON if rarity == "rare" else WHITE
    for k in range(n):
        x = w * 0.80 + k * w * 0.045
        c.rect(x - w * 0.016, w * 0.012, x + w * 0.016, w * 0.11, fill=col, outline=INK, width=max(2, w * 0.008), r=w * 0.01)
    return c.out()


def top_bar(w: int, h: int, act: str, place: str, hp: int, most: int, prize: int, deck: int, keepsakes: list, progress: float) -> Image.Image:
    """The top bar of every screen: health, prize money, keepsakes, the act and how far along the floor, deck, plan."""
    c = Canvas(w, h)
    c.rect(0, 0, w, h, fill=mix(INK, TEAL_DARK, 0.4) + (255,))
    c.line([(0, h - 2), (w, h - 2)], CYAN, 3)
    s = h * 0.56
    x = h * 0.6
    icon(c, "heart", x, h / 2, s, mix(CYAN_HI, WHITE, 0.3))
    c.text(x + s * 0.75, h / 2 + 2, f"{hp}/{most}", s * 0.9, WHITE, "lm")
    x += s * 3.3
    icon(c, "prize", x, h / 2, s, AQUA)
    c.text(x + s * 0.75, h / 2 + 2, str(prize), s * 0.9, WHITE, "lm")
    x += s * 2.4
    for k, img in enumerate(keepsakes):
        k_s = int(h * 0.78)
        t = img.copy()
        t.thumbnail((k_s, k_s), Image.LANCZOS)
        c.paste(t, x + k * h * 0.85, (h - t.height) / 2)
    # the act and how far along the floor: a run of doors, the ones passed marked
    cx = w * 0.5
    c.text(cx, h * 0.33, act.upper(), s * 0.62, AQUA, "mm")
    c.text(cx, h * 0.72, place.upper(), s * 0.62, WHITE, "mm")
    bx0, bx1 = cx + w * 0.07, cx + w * 0.22
    n = 8
    for k in range(n):
        xx = bx0 + (bx1 - bx0) * k / (n - 1)
        done = k / (n - 1) <= progress
        c.rect(xx - s * 0.16, h / 2 - s * 0.3, xx + s * 0.16, h / 2 + s * 0.3, fill=CYAN if done else mix(INK, WHITE, 0.25), r=3)
    c.ellipse(bx1 + s * 0.3, h / 2 - s * 0.3, bx1 + s * 0.9, h / 2 + s * 0.3, fill=STEEL, outline=AQUA, width=2)
    icon(c, "deck", w - h * 2.3, h / 2, s, AQUA)
    c.text(w - h * 2.3 + s * 0.7, h / 2 + 2, str(deck), s * 0.9, WHITE, "lm")
    icon(c, "plan", w - h * 0.7, h / 2, s, AQUA)
    return c.out()
