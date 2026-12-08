"""The packet's drawn parts, round 2 (T6, The Buried Sun): the world in blocks, each place in its own hue, at two strengths.

LN16, the maintainer's rulings on round 1:
  (1) The world is made of blocks. A block is a carved, inked face seen straight on, its material read at a glance:
      slate, quartz, lampstone, bluesilver, salt, salt-iron, gem-rock, roots-metal. A dug cell is a block taken out.
      Creatures and people stay organic single silhouettes; nothing here draws a figure.
  (2) Each screen holds more than one hue. The Fell is night blue, the Salt cyan and sea-green, the Noon Hall a white
      noon with gold at the sun and violet only in its shadows. A madder rose is the warm accent; no screen is led by
      red plus orange.

Not the founder's (research.md, "Belongs to one game"): no 16-pixel texture (a face is flat ink with a few carved
cut-lines), no green cap on a block (turf is laid over the courses as one band), no top-plus-two-sides cube (every
block is seen face on), no crack overlay, no black outline on an aimed block, no cyan gem tier.

Round 3 (round 2's referee, F2 to F4): the grounds' inks are written for each strength (GROUND_LCH), the step further
prints each place's back wall and dark in its own strong ink, the floor line is a carved cut (FLOOR_CUT), and the Salt
holds a third ink (its lilac dark) and a pale crust on its floor.

Everything draws on draft-1's Plate (style/draft-1/scripts/print_kit.py), unchanged: the same keyline, registration
offset and paper grain. Inks are named; `set_strength` swaps the table the Plate reads.
"""
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

D1 = Path(__file__).resolve().parents[2] / "draft-1" / "scripts"
sys.path.insert(0, str(D1))
import print_kit as K  # noqa: E402  draft-1's kit, unchanged
from print_kit import SS, Plate, glyph, rgb, star  # noqa: E402

# ---- the inks --------------------------------------------------------------------------------------------------------

# Round 2's inks, added to the packet's. A ground is printed in calm inks, under the strong-colour line (CIELAB C* 20,
# measure.py's "saturated"), so the screen's strong colour sits on the things in it: the cast, the cards, the lights,
# the materials' marks and the stamps (LN16 (2): "every thing in its own strong colour"). Each place keeps its hue as
# a tint of its ground and as the colour of its light. Ground inks are written as CIELAB L*, C*, hue angle and named
# g_*: they stay as they are at both strengths. Measured with measure.py's bands, the packet's "violet" (#6B55B8)
# reads in the blue band, so the Noon Hall's shadow takes a truer violet (gem, #7A4FC4).


def lch(L, C, h):
    a, b = C * math.cos(math.radians(h)), C * math.sin(math.radians(h))
    r, g, bl = (int(round(v)) for v in _from_lab(np.array([L, a, b], float)))
    return f"#{r:02X}{g:02X}{bl:02X}"


BLUE, CYAN, SEA, GREEN, LILAC = 268, 209, 175, 158, 304  # hue angles: the Fell's slate, the brine, the crust, lampstone, lilac

NEW = {
    "night": "#2B3A7A",                                            # blue: the Fell's sky
    "lit_ring": "#7FD3A6",                                          # emerald: lampstone's rings, printed on the floor
    "crust": "#3FB88A", "crust_lt": "#86D4B4",                     # emerald: sea-green crusts in the salt
    "brine_ring": "#4DBFCF",                                        # cyan: the brine's rings
    "rose": "#C4527F", "rose_lt": "#E7A9C2",                        # rose: the warm accent (madder)
    "gem": "#7A4FC4", "gem_b": "#744AC0", "gem_cut": "#6A42B6",     # violet: gem-rock, the Noon Hall's shadows
    "gem_dk": "#5A3A9E", "gem_lt": "#A98BE0",
    "sun_ring": "#F2DC9A",                                          # the sun's gold, pale, round its heart
}


LIGHTS = ("moon", "lit", "glow", "dark")


def ink(place, light, part):
    """The name of a ground ink: g_* for the place's own light and its dark (calm, the same at both strengths),
    l_* for a light set down (lampstone, the brine), which steps up with the strength."""
    return f"{'l' if light in ('lit', 'glow') else 'g'}_{place}_{light}_{part}"


# (place, light, hue, L*, C*) at each strength. As picked, a ground is calm: under the strong-colour line except
# where a light is set down. One step further (round 3, F3: the step could not be told from the pick while only the
# drawn things moved), each place's back wall and its dark are printed in the place's own strong ink, and the solid
# courses stay calm, so the figures still stand on a quiet floor and the strong colour is spread over more than one hue.
GROUND_LCH = {
    "picked": (
        ("fell", "moon", BLUE, 55, 17), ("fell", "lit", GREEN, 74, 30), ("fell", "glow", GREEN, 88, 20), ("fell", "dark", BLUE + 8, 31, 18),
        ("salt", "moon", CYAN, 93, 7), ("salt", "lit", CYAN, 80, 31), ("salt", "glow", CYAN, 89, 18), ("salt", "dark", LILAC, 72, 24),
        ("noon", "moon", LILAC, 95, 4), ("noon", "lit", GREEN, 86, 22), ("noon", "glow", GREEN, 92, 14), ("noon", "dark", LILAC, 80, 12),
    ),
    "further": (
        ("fell", "moon", BLUE, 55, 17), ("fell", "lit", GREEN, 74, 38), ("fell", "glow", GREEN, 88, 26), ("fell", "dark", BLUE + 8, 31, 18),
        ("salt", "moon", CYAN, 93, 7), ("salt", "lit", CYAN, 78, 38), ("salt", "glow", CYAN, 88, 24), ("salt", "dark", LILAC, 70, 30),
        ("noon", "moon", LILAC, 95, 4), ("noon", "lit", GREEN, 85, 30), ("noon", "glow", GREEN, 91, 20), ("noon", "dark", LILAC, 78, 22),
    ),
}
# The back wall's own chroma and hue where they differ from the courses' (place, light): the further step's strong
# wall. The Fell's is night blue: hue 290 prints in measure.py's blue band, where the slate's 268 prints azure.
BACK = {"picked": {}, "further": {("fell", "moon"): (40, 290), ("salt", "moon"): (16, CYAN)}}


FLOOR_CUT = 7  # L* under the floor's face: seen as a line, and under the Sobel line the busyness measure reads


def _grounds(strength="picked"):
    g = {}
    # a solid block's face, its alternate course and its cut; a back wall's face, its alternate and its joint: a cut
    # 4 under the face's L*, a joint 4 under the back's, each under the Sobel line the busyness measure reads (a step
    # of about 20 in luma) so the ground's grid is seen and is not counted as busy
    for place, light, hue, L, C in GROUND_LCH[strength]:
        n = lambda part: ink(place, light, part)  # noqa: E731
        g[n("a")] = lch(L, C, hue)
        g[n("b")] = lch(L - 3, C, hue)
        g[n("cut")] = lch(L - 4, C, hue)
        g[n("floor")] = lch(L - FLOOR_CUT, C, hue)
        back = L - (15 if place == "fell" and light in ("moon",) else 5)
        bc, bh = BACK[strength].get((place, light), (C, hue))
        g[n("bk")] = lch(back, bc, bh)
        g[n("bk2")] = lch(back - 1.5, bc, bh)
        g[n("bkj")] = lch(back - 4, bc, bh)
    # the Fell's dark where a fight stands in it: "printed in deep indigo and violet, never black" (the Act 1 block)
    g["g_fell_night_bk"], g["g_fell_night_bk2"], g["g_fell_night_bkj"] = "#4A3478", "#483276", "#432F6F"
    g["g_fell_night_a"], g["g_fell_night_b"], g["g_fell_night_cut"] = "#4A3478", "#46317A", "#3F2C69"
    # the Salt's floor course, crusted: the old sea's crust in a pale sea-green at the salt's own value, so the place
    # holds a second strong ink under the figures without a new edge (round 2's referee, F4)
    g["g_salt_crust_a"], g["g_salt_crust_b"], g["g_salt_crust_cut"] = lch(90, 24, SEA - 8), lch(88, 24, SEA - 8), lch(86, 24, SEA - 8)
    g["g_deep"] = lch(24, 16, BLUE)  # a hole's back, a shaft
    g["g_hole"] = lch(36, 15, BLUE)  # a dug cell's back where a light reaches it
    return g


GROUND = None  # filled below, once _from_lab exists


def _lab(hexs):
    c = np.array([[int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)] for h in hexs], float)
    return c


def _to_lab(rgb_):
    c = rgb_ / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T
    xyz /= np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def _from_lab(lab):
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    fy = (L + 16) / 116
    fx, fz = fy + a / 500, fy - b / 200
    e = 216 / 24389
    xr = np.where(fx ** 3 > e, fx ** 3, (116 * fx - 16) / (24389 / 27))
    yr = np.where(L > 8, fy ** 3, L / (24389 / 27))
    zr = np.where(fz ** 3 > e, fz ** 3, (116 * fz - 16) / (24389 / 27))
    xyz = np.stack([xr * 0.95047, yr, zr * 1.08883], -1)
    m = np.linalg.inv(np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]))
    c = xyz @ m.T
    c = np.where(c <= 0.0031308, 12.92 * c, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
    return np.clip(c * 255, 0, 255)


def fuller(hexcol, k):
    """The same ink one step fuller: its CIELAB chroma times k at the same L* and hue, held inside sRGB."""
    lab = _to_lab(_lab([hexcol]))[0]
    for kk in np.linspace(k, 1.0, 12):  # the largest step that stays in gamut
        trial = lab.copy()
        trial[1:] *= kk
        out = _from_lab(trial)
        back = _to_lab(np.round(out)[None])[0]
        if abs(back[0] - lab[0]) < 1.5:
            break
    r, g, b = (int(round(v)) for v in out)
    return f"#{r:02X}{g:02X}{b:02X}"


GROUND = _grounds()
NEW.update(GROUND)
BASE = dict(K.INK)
BASE.update(NEW)

# Inks that stay as they are at every strength: the paper, the keyline, whites, the flesh tint, and every ground (g_*).
FIXED = {"paper", "frost", "key", "quartz", "salt", "noon", "flesh", "lamp", "metal", "lilac_lt", "sky", "night"}


STRENGTHS = {
    "picked": {"k": 1.0, "why": "the packet's inks as picked, with round 2's places"},
    "further": {"k": 1.4, "why": "one step further in colour: the figures pulled again in full-strength inks, each place's back wall and dark printed in its own strong ink, every coloured ink of the drawn parts 1.4 times its CIELAB chroma (a light set down 1.16 times), the intent stamps filled in rose"},
}


def set_strength(name):
    """Swap the ink table every drawing reads (draft-1's Plate reads print_kit.INK)."""
    k = STRENGTHS[name]["k"]
    K.INK.clear()
    def step(n, h):  # a light set down steps up half as far as the things in it
        if n in FIXED or n.startswith("g_") or k == 1.0 or not h.startswith("#"):
            return h
        return fuller(h, 1 + (k - 1) * (0.4 if n.startswith("l_") else 1.0))
    K.INK.update({n: step(n, h) for n, h in BASE.items()})
    K.INK.update(_grounds(name))  # the grounds are written per strength (GROUND_LCH), never stepped by k
    return K.INK


# ---- blocks ----------------------------------------------------------------------------------------------------------

# A material's inks in each light: (face, alternate course, carved cut). moon: the place's own light; lit and glow:
# inside a light's rings; dark: past the light, unread (no mark of the material shows, except gem-rock's own colour).
def _mat(place):
    return {light: (ink(place, light, "a"), ink(place, light, "b"), ink(place, light, "cut")) for light in LIGHTS}


MATERIALS = {
    **{m: _mat("fell") for m in ("slate", "bluesilver", "lampstone")},
    **{m: _mat("salt") for m in ("salt", "crust", "salt_iron", "crust_floor")},
    "noon": _mat("noon"),
    "gem": {light: ("gem", "gem_b", "gem_cut") for light in LIGHTS},
    "roots_metal": {light: ("gem_dk", "gem", "gem") for light in LIGHTS},
}
MATERIALS["crust_floor"] = {**MATERIALS["salt"], "moon": ("g_salt_crust_a", "g_salt_crust_b", "g_salt_crust_cut")}
MATERIALS["lampstone"] = {**{light: ("lamp", "l_fell_glow_a", "lit_ring") for light in ("moon", "lit", "glow")},
                          "dark": MATERIALS["slate"]["dark"]}
for _m in ("slate", "bluesilver", "lampstone"):  # the Fell's deepest dark, round the throat: indigo and violet
    MATERIALS[_m]["night"] = ("g_fell_night_a", "g_fell_night_b", "g_fell_night_cut")

# A room's back wall in each light, by act: (face, alternate, joint).
ROOM = {act: {light: (ink(place, light, "bk"), ink(place, light, "bk2"), ink(place, light, "bkj")) for light in LIGHTS}
        for act, place in ((1, "fell"), (2, "salt"), (3, "noon"))}
ROOM[1]["night"] = ("g_fell_night_bk", "g_fell_night_bk2", "g_fell_night_bkj")


def block(pl, x, y, s, mat, light="moon", course=0, rng=None, edge="key", width=2.0, marks=True):
    """One block, face on: a carved square of flat ink, its corners cut a little, printed a hair off its keyline,
    with its material's marks. `edge` is the keyline's ink: "key" for a block that stands out (a dig grid, a wall
    built in a fight, the house), "cut" for the ground of a fight, whose joints keep near the face's value so the
    figure band stays calm."""
    rng = rng or random.Random(hash((x, y)) & 0xFFFF)
    face, face2, cut = MATERIALS[mat][light]
    fill = face if course % 2 == 0 else face2
    c = s * 0.07
    j = lambda: rng.uniform(-s * 0.012, s * 0.012)  # noqa: E731  a carved edge is never ruled
    pts = [(x + c + j(), y + j()), (x + s - c + j(), y + j()), (x + s + j(), y + c + j()), (x + s + j(), y + s - c + j()),
           (x + s - c + j(), y + s + j()), (x + c + j(), y + s + j()), (x + j(), y + s - c + j()), (x + j(), y + c + j())]
    if edge == "cut" and mat in ("bluesilver", "lampstone", "salt_iron", "roots_metal"):
        edge = "key"  # what can be dug for keeps its keyline in a calm ground, so it reads at a glance
    pl.poly(pts, fill, key=cut if edge == "cut" else edge, width=width, offset=(1.2, 0.8), jitter=0)
    if not marks or light in ("dark", "night") and mat not in ("gem", "roots_metal"):
        return
    u = lambda a, b: (x + s * a, y + s * b)  # noqa: E731
    if mat in ("slate", "bluesilver") and rng.random() < 0.7:  # a gouge along the bedding: one tapered cut
        yy = rng.uniform(0.3, 0.75)
        x0 = rng.uniform(0.12, 0.35)
        x1 = x0 + rng.uniform(0.3, 0.45)
        pl.poly([u(x0, yy), u(x1, yy - 0.025), u(x1 + 0.04, yy + 0.01), u(x0 + 0.05, yy + 0.04)], cut, key=None, offset=(0, 0), jitter=0)
    if mat == "bluesilver":  # the ore: two lenses of azure in the slate, each with a pale sky edge (rime on the metal)
        for cx, cy, rx, ry, tilt in ((0.44, 0.36, 0.34, 0.15, -0.25), (0.6, 0.7, 0.26, 0.11, 0.2)):
            cx += rng.uniform(-0.05, 0.05)
            pts_ = []
            for k in range(12):
                a = 2 * math.pi * k / 12
                rr = 1 + 0.12 * math.sin(3 * a + cx * 9)
                px, py = rx * rr * math.cos(a), ry * rr * math.sin(a)
                pts_.append(u(cx + px * math.cos(tilt) - py * math.sin(tilt), cy + px * math.sin(tilt) + py * math.cos(tilt)))
            pl.poly(pts_, "azure", width=s * 0.025, offset=(0.8, 0.5), jitter=0)
            pl.line([u(cx - rx * 0.5, cy - ry * 0.2 + rx * 0.5 * math.sin(tilt) * -1), u(cx + rx * 0.3, cy - ry * 0.35 + rx * 0.3 * math.sin(tilt))], "sky", s * 0.03)
    elif mat == "lampstone":  # ripened quartz that keeps a little light: pale green-white, three carved rays
        for a in (-0.9, 0.2, 1.4):
            pl.line([u(0.5, 0.5), u(0.5 + 0.32 * math.cos(a), 0.5 + 0.32 * math.sin(a))], cut, s * 0.05)
        pl.ellipse((x + s * 0.38, y + s * 0.38, x + s * 0.62, y + s * 0.62), "moss", key=None, offset=(0, 0))
    elif mat in ("salt", "crust", "salt_iron", "crust_floor"):  # salt: one crystal cut
        if rng.random() < 0.6:
            pl.line([u(0.2, 0.32), u(0.32, 0.2), u(0.44, 0.32)], cut, s * 0.03)
        if mat == "crust":  # the old sea's crust: the block's lower third is sea-green, under one carved line
            pl.poly([u(0.02, 0.64), u(0.5, 0.6), u(0.98, 0.64), u(0.98, 0.95), u(0.02, 0.95)], "crust", key=None, offset=(0, 0), jitter=0)
            pl.line([u(0.06, 0.7), u(0.5, 0.67), u(0.94, 0.7)], "crust_lt", s * 0.04)
        if mat == "salt_iron":  # the Salt's metal: a lens of madder in the salt, as bluesilver sits in slate
            pts_ = []
            for k in range(12):
                a = 2 * math.pi * k / 12
                rr = 1 + 0.1 * math.sin(3 * a)
                pts_.append(u(0.5 + 0.34 * rr * math.cos(a), 0.52 + 0.17 * rr * math.sin(a) - 0.06 * math.cos(a)))
            pl.poly(pts_, "rose", width=s * 0.025, offset=(0.8, 0.5), jitter=0)
            pl.line([u(0.3, 0.46), u(0.56, 0.41)], "rose_lt", s * 0.035)
    elif mat == "gem":  # gem-rock: on some blocks a cut facet of lilac, on the rest one cut near its own value
        if course % 5 == 0:
            pl.poly([u(0.3 + rng.uniform(-0.05, 0.05), 0.25), u(0.62, 0.2 + rng.uniform(-0.04, 0.04)), u(0.72, 0.5), u(0.48, 0.7), u(0.26, 0.55)], "gem_lt", width=s * 0.025, offset=(0.6, 0.4), jitter=0)
        else:
            pl.line([u(0.2, rng.uniform(0.4, 0.7)), u(0.62, rng.uniform(0.4, 0.7))], "gem_cut", s * 0.04)
    elif mat == "roots_metal":  # the last tier: a vein of the noon's white metal through dark gem-rock
        pl.line([u(0.08, 0.4), u(0.4, 0.52), u(0.6, 0.38), u(0.92, 0.5)], "noon", s * 0.12)
        pl.line([u(0.4, 0.52), u(0.46, 0.8)], "noon", s * 0.08)
    elif mat == "noon" and rng.random() < 0.4:  # the hall's white stone: a faint cut
        pl.line([u(0.2, 0.7), u(0.7, 0.62)], cut, s * 0.03)


def seam(pl, pts, w):
    """A seam of white quartz laid through the ground's courses, one carved band (never a block of its own)."""
    pl.line(pts, "key", w + 4)
    pl.line(pts, "quartz", w)
    pl.line([(x + w * 0.2, y - w * 0.15) for x, y in pts[1:-1]], "sky", max(1.0, w * 0.25))


def hole(pl, x, y, s, inner, back, edge="key", width=2.0):
    """A dug cell: a block taken out. Its back is the dark ink; the cut's upper wall, a second ink, gives it depth.
    Seen face on, never as a cube's top and two sides."""
    pl.poly([(x, y), (x + s, y), (x + s, y + s), (x, y + s)], back, key=None, offset=(0, 0), jitter=0)
    pl.poly([(x, y), (x + s, y), (x + s * 0.86, y + s * 0.16), (x + s * 0.14, y + s * 0.16)], inner, key=None, offset=(0, 0), jitter=0)
    if edge:
        pl.line([(x, y), (x + s, y), (x + s, y + s), (x, y + s), (x, y)], edge, width)


# ---- a field of blocks, each block in the light that falls on it --------------------------------------------------

class Field:
    """A grid of cells over a rectangle. Each cell holds a material and a state: "solid" (a block), "room" (dug out:
    the back wall's block shows, soft-jointed), "hole" (a dug cell in a dig grid), "open" (nothing drawn).
    Light is drawn by printing the whole field once in each light and keeping each light where it falls, as a relief
    print keeps a light where the dark block was cut away: zones(x, y) gives the light at each pixel."""

    def __init__(self, x0, y0, s, cols, rows, seed=1, edge="key", bond=False):
        self.x0, self.y0, self.s, self.cols, self.rows = x0, y0, s, cols, rows
        self.edge, self.bond = edge, bond  # bond: the back wall laid in running bond, as a built hall is
        self.mat = [["slate"] * cols for _ in range(rows)]
        self.state = [["solid"] * cols for _ in range(rows)]
        self.seed = seed

    def xy(self, c, r):
        return self.x0 + c * self.s, self.y0 + r * self.s

    def draw(self, pl, light, room=None):
        for r in range(self.rows):
            for c in range(self.cols):
                x, y = self.xy(c, r)
                rng = random.Random(self.seed * 7919 + r * 131 + c)
                st, m = self.state[r][c], self.mat[r][c]
                if st == "solid":
                    block(pl, x, y, self.s, m, light, course=r + c, rng=rng, edge=self.edge, width=2.0 if self.edge == "key" else 1.6)
                elif st == "room":  # the back wall: the same grid one step back, darker, its joints near its value
                    face, face2, joint = room[light]
                    s = self.s
                    if self.bond and r % 2:
                        x -= s / 2
                        if c == self.cols - 1:  # the half block the offset leaves at the course's end
                            pl.poly([(x + s, y), (x + 2 * s, y), (x + 2 * s, y + s), (x + s, y + s)], joint, key=None, offset=(0, 0), jitter=0)
                            pl.poly([(x + s * 1.05, y + s * 0.05), (x + s * 1.95, y + s * 0.05), (x + s * 1.95, y + s * 0.95), (x + s * 1.05, y + s * 0.95)], face2, key=None, offset=(0, 0), jitter=0)
                    pl.poly([(x, y), (x + s, y), (x + s, y + s), (x, y + s)], joint, key=None, offset=(0, 0), jitter=0)
                    i = s * 0.05
                    pl.poly([(x + i, y + i), (x + s - i, y + i), (x + s - i, y + s - i), (x + i, y + s - i)], face if (r + c) % 2 == 0 else face2, key=None, offset=(0, 0), jitter=0)
                    yy = y + s * rng.uniform(0.35, 0.65)
                    pl.line([(x + s * rng.uniform(0.15, 0.35), yy), (x + s * rng.uniform(0.55, 0.8), yy)], joint, s * 0.03)
                elif st == "hole":
                    face, face2, cut = MATERIALS[m][light]
                    hole(pl, x, y, self.s, inner=cut if light not in ("dark", "night") else "g_fell_dark_cut", back="g_deep" if light in ("dark", "night") else "g_hole", edge="key")
        # the cut of a room: a strip of the second ink under every solid block that roofs a dug one
        for r in range(1, self.rows):
            for c in range(self.cols):
                if self.state[r][c] == "room" and self.state[r - 1][c] == "solid":
                    x, y = self.xy(c, r)
                    _, _, cut = MATERIALS[self.mat[r - 1][c]][light]
                    pl.poly([(x - 1, y), (x + self.s + 1, y), (x + self.s + 1, y + self.s * 0.14), (x - 1, y + self.s * 0.14)], cut, key=None, offset=(0, 0), jitter=0)

    def print_lit(self, W, H, prints, room=None):
        """The field printed once in each light and kept where that light falls: prints is [(light, mask)] in print
        order, the first everywhere, each later one only inside its mask ("L" at SS). Returns an RGBA image at SS."""
        out = None
        for light, mask in prints:
            pl = Plate(W, H, ground=None, seed=self.seed)
            self.draw(pl, light, room)
            if out is None:
                out = pl.im
            else:
                keep = Image.fromarray(np.minimum(np.asarray(pl.im.getchannel("A")), np.asarray(mask)))
                out.paste(pl.im, (0, 0), keep)
        return out


def ring_masks(size, rings):
    """Masks at SS for the lights: rings is [(cx, cy, rx, ry)] in output px; returns {light: mask}."""
    lit = Image.new("L", size, 0)
    d = ImageDraw.Draw(lit)
    for cx, cy, rx, ry in rings:
        d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=255)
    return lit


# ---- interface parts that change in round 2 -----------------------------------------------------------------------

def card(pl, x, y, w, art, name, rarity, line, s=1.0):
    """A card as a specimen of its frame: draft-1's card (print_kit.card) with no cost seal, laid flat.
    The turn is not designed (T3): nothing on it says what a card costs or how a turn spends it (LN16 (4))."""
    h = w * 1.4
    c = Plate(int(w) + 8, int(h) + 8, ground=None)
    o = 3
    c.rrect((o, o, o + w, o + h), 9 * s, "paper", width=2.6 * s, offset=(1.2, 1.2))
    if rarity == "uncommon":
        c.rrect((o + 6 * s, o + 6 * s, o + w - 6 * s, o + h - 6 * s), 6 * s, None, key="azure", width=2.2 * s)
    if rarity == "rare":
        c.rrect((o + 5 * s, o + 5 * s, o + w - 5 * s, o + h - 5 * s), 7 * s, None, key="gem", width=5 * s)
        for cx, cy in ((o + 11 * s, o + 11 * s), (o + w - 11 * s, o + 11 * s), (o + 11 * s, o + h - 11 * s), (o + w - 11 * s, o + h - 11 * s)):
            star(c, cx, cy, 6.5 * s, "noon")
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
    else:  # no picture yet: its glyph on a slate window, drawn in code and listed
        c.rrect((pw0, ph0, pw1, ph1), 2 * s, "slate_lt", width=2 * s, offset=(0, 0))
        glyph(c, line[0], (pw0 + pw1) / 2 - 30 * s, (ph0 + ph1) / 2 - 30 * s, 60 * s)
    size = 15 * s if c.text_w(name, 15 * s) < w - 24 * s else 15 * s * (w - 24 * s) / c.text_w(name, 15 * s)
    c.text((o + w / 2, o + 24 * s), name, size, "key", "gill-bold", "mm")
    gy = ph1 + 8 * s
    glyph(c, line[0], o + w / 2 - 34 * s, gy, 28 * s)
    c.text((o + w / 2 + 14 * s, gy + 15 * s), str(line[1]), 22 * s, "key", "gill-bold", "mm")
    sx, sy, r = o + w / 2, o + h - 14 * s, 7 * s  # the rarity seal: hollow, half, full with a star
    if rarity == "common":
        c.ellipse((sx - r, sy - r, sx + r, sy + r), None, width=1.8 * s)
    elif rarity == "uncommon":
        c.ellipse((sx - r, sy - r, sx + r, sy + r), None, width=1.8 * s)
        c.d.pieslice([(sx - r) * SS, (sy - r) * SS, (sx + r) * SS, (sy + r) * SS], 90, 270, fill=rgb("azure"))
    else:
        c.ellipse((sx - r - 1 * s, sy - r - 1 * s, sx + r + 1 * s, sy + r + 1 * s), "gem", width=1.8 * s, offset=(0, 0))
        star(c, sx, sy, 5 * s, "noon")
    pl.texts.extend(c.texts)
    pl.paste(c.im.resize((c.w, c.h), Image.LANCZOS), (x - 3, y - 3))


def g_strike(pl, x, y, s, ink="rose"):
    """The attack glyph, a pick, printed in the madder rose: the one warm ink an intent carries."""
    pl.line([(x + 0.25 * s, y + 0.85 * s), (x + 0.68 * s, y + 0.3 * s)], "key", 0.11 * s)
    pl.d.arc([(x + 0.2 * s) * SS, (y + 0.05 * s) * SS, (x + 1.0 * s) * SS, (y + 0.7 * s) * SS], 200, 300, fill=rgb(ink), width=int(0.15 * s * SS))


K.GLYPHS["strike"] = g_strike  # stamps, chips and cards draw the strike glyph through this table


def stamp(pl, cx, y, kind, number, s=1.0, unlit=False, fill="paper"):
    """draft-1's intent stamp (print_kit.stamp), its paper fill an ink of the strength's choosing."""
    if unlit:
        return K.stamp(pl, cx, y, kind, number, s, unlit=True)
    h = 44 * s
    w = max(86 * s, 58 * s + pl.text_w(str(number), 25 * s)) if number != "" else 60 * s
    x0 = cx - w / 2
    pl.rrect((x0, y, x0 + w, y + h), 6 * s, fill, width=2.4 * s)
    pl.rrect((x0 + 4 * s, y + 4 * s, x0 + w - 4 * s, y + h - 4 * s), 4 * s, None, key="key", width=1 * s)
    if number == "":
        glyph(pl, kind, cx - 16 * s, y + 6 * s, 32 * s)
        return
    glyph(pl, kind, x0 + 8 * s, y + 6 * s, 32 * s)
    pl.text((x0 + w - 10 * s, y + h / 2 + 1 * s), str(number), 25 * s, "key", "gill-bold", "rm")
