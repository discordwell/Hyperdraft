#!/usr/bin/env python3
"""draft-1's world, written as models: the grounds, the house, the run's cross-section, the card and relic props and
the panels, as `.vox` props and `.scene` files in the built folder (yard/games/delve/art/built/draft-1/). The figures
are written by hand (figures/*.vox); everything a place is made of is written here, because a world of blocks is a
grid and a grid is a loop.

  python3 world.py            write every prop and scene
  python3 world.py --check    write nothing; exit 1 if a file on disk differs from what this would write

One world block is six voxels (BLOCK), about a fifth of Wren's height, so the world's voxels are the cast's size. Each
block is one `box`, so the renderer's jitter gives every block its own shade and the grid reads with no line drawn
between blocks. Details (grass, moss, ore, stars) are single voxels. A place's depth is fog: near things keep their
colour, far things go into the place's air.
"""
import math
import random
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
BUILT = HERE.parents[4] / "yard" / "games" / "delve" / "art" / "built" / "draft-1"
BLOCK = 6

# Each place's air: the sky behind it and the fog its far things go into. screens.py reads these.
PLACES = {
    "meadow": {"sky": ("#2a4692", "#6f9cd8"), "fog": "#4668ae", "stars": True, "moon": (0.36, 0.12, 30)},
    "caves": {"sky": ("#124a55", "#2b7f86"), "fog": "#22707a", "stars": False, "moon": None},
    "hall": {"sky": ("#5e5a6c", "#7c788c"), "fog": "#7a7488", "stars": True, "moon": None},
}

OUT = {}


class Model:
    def __init__(self, name, comment):
        self.lines = [f"# {comment}", f"model {name}", "use palette", ""]

    def part(self, name, extra=""):
        self.lines.append(f"part {name} {extra}".rstrip())

    def box(self, x, y, z, w, h, d, c):
        if w > 0 and h > 0 and d > 0:
            self.lines.append(f"  box {x} {y} {z}  {w} {h} {d}  {c}")

    def carve(self, x, y, z, w, h, d):
        self.lines.append(f"  -box {x} {y} {z}  {w} {h} {d}")

    def ball(self, cx, cy, cz, rx, ry, rz, c):
        self.lines.append(f"  ball {cx} {cy} {cz}  {rx} {ry} {rz}  {c}")

    def block(self, bx, by, bz, c, depth=BLOCK, h=BLOCK):
        """One world block at block coordinates; `depth` voxels deep from its front face at z = (bz + 1) * BLOCK."""
        self.box(bx * BLOCK, by * BLOCK, bz * BLOCK + (BLOCK - depth), BLOCK, h, depth, c)

    def text(self):
        return "\n".join(self.lines) + "\n"


def write(rel, text):
    OUT[rel] = text


def noise(x, seed):
    return math.sin(x * 0.37 + seed) + 0.6 * math.sin(x * 0.91 + seed * 2.1) + 0.3 * math.sin(x * 2.3 + seed * 0.7)


# ---------------------------------------------------------------------------------------------------------------------
# Pieces


def tree(m, x, z, h, leaf="nleaf", deep="nleafdeep", trunk="trunk", r=5.5):
    """A tree: a trunk and a round crown of leaf cubes, a darker under-crown."""
    m.box(x - 1, 0, z - 1, 2, h, 2, trunk)
    m.ball(x, h + r * 0.55, z, r, r * 0.8, r, leaf)
    m.ball(x + r * 0.35, h + r * 0.1, z + 0.5, r * 0.7, r * 0.5, r * 0.8, deep)


def rock(m, x, z, s, c="nslate", top="ncrag"):
    """A risen stone left standing at dawn: a rounded boulder of cubes, paler where the moon catches it."""
    m.ball(x, s * 0.55, z, s * 0.75, s * 0.6, s * 0.6, c)
    m.ball(x - s * 0.15, s * 0.8, z + s * 0.1, s * 0.5, s * 0.35, s * 0.45, top)


def lampstone(m, x, y, z):
    """A lampstone on a short stone post: a pale green-white block that gives back daylight in the dark."""
    m.box(x, y, z, 2, 4, 2, "slatedeep")
    m.box(x - 1, y + 4, z - 1, 4, 4, 4, "lampstone")
    m.box(x, y + 8, z, 2, 1, 2, "slatedeep")


def floor(m, x0, x1, top, face, z0=-3):
    """The fight's floor: blocks from z0 to the front, their tops at y = 0; the cut face below, `face` rows of it."""
    for bx in range(x0, x1):
        for bz in range(z0, 0):
            m.block(bx, -1, bz, top[1] if (bx * 7 + bz * 5) % 9 == 0 else top[0])
        for i, mat in enumerate(face):
            m.block(bx, -2 - i, -1, mat[1] if len(mat) > 1 and (bx * 5 + i * 3) % 7 == 0 else mat[0], depth=2)


def ridge(m, x0, x1, z, base, seed, amp, mats, top):
    """A line of terrain at depth z: columns of blocks whose heights follow a noise."""
    for bx in range(x0, x1):
        h = max(0, int(base + amp * noise(bx, seed)))
        for by in range(0, h):
            m.block(bx, by, z, top if by == h - 1 else mats[0], depth=BLOCK)


# ---------------------------------------------------------------------------------------------------------------------
# The fight grounds. The stage stands figures across x = 0 to about 140 voxels; the floor's top is y = 0.

X0, X1 = -3, 36  # block columns: the plate at px 12 is about 23 blocks wide, a wide screen a dozen more


def meadow():
    rnd = random.Random(1)
    m = Model("meadow_ground", "The Long Meadow at night: turf on slate, the meadow and its woods behind, the hill with the hole and the crag standing in it, far off.")
    m.part("floor")
    floor(m, X0, X1, ["nturf", "nturfdeep", "nturf", "nturflit"], [["nturfdeep", "nturf"], ["mearth", "mearthdeep"], ["mearthdeep", "mearth"], ["mearthdeep"], ["mearth", "mearthdeep"], ["mearthdeep"], ["mearthdeep"], ["mearthdeep"], ["mearthdeep"], ["mearthdeep"]])
    for i in range(90):
        m.box(rnd.randrange(-18, 156), 0, rnd.randrange(-18, -1), 1, 1 + (i % 3 == 0), 1, "nturflit")
    for i in range(16):
        m.box(rnd.randrange(-18, 156), 0, rnd.randrange(-18, -4), 1, 1, 1, "flower" if i % 3 else "flowerrose")
    m.part("meadow")
    # the meadow behind, a low swell, then the woods
    ridge(m, X0, X1, -5, 1, 0.3, 0.8, ["nturfdeep"], "nturf")
    ridge(m, X0, X1, -8, 2, 2.0, 1.2, ["nturfdeep"], "nturf")
    for i, x in enumerate([-8, 10, 22, 52, 64, 98, 118, 134, 176, 196]):
        tree(m, x, -62 - (i % 3) * 7, 8 + (i * 5) % 7, r=5 + (i % 2) * 1.5)
    m.part("far")
    # the hill with the hole on top, at the right, and the crag that stands in the hole by day
    for bx in range(15, 37):
        h = max(0, int(9.5 - abs(bx - 26) * 0.95))
        for by in range(0, h):
            if bx in (25, 26, 27) and by >= h - 1:
                continue
            m.block(bx, by, -20, "nturf" if by == h - 1 else "nhill")
    m.box(25 * BLOCK + 1, 7 * BLOCK, -20 * BLOCK + 1, 16, 14, 5, "ncrag")
    m.box(25 * BLOCK + 4, 7 * BLOCK + 14, -20 * BLOCK + 2, 9, 6, 4, "ncrag")
    m.box(25 * BLOCK + 6, 7 * BLOCK + 20, -20 * BLOCK + 2, 5, 3, 3, "ncrag")
    write("props/meadow_ground.vox", m.text())

    p = Model("meadow_near", "Near things of the meadow: a lampstone by the path, two risen stones that were not there yesterday.")
    p.part("near")
    lampstone(p, 4, 0, -16)
    rock(p, 46, -40, 7)
    rock(p, 58, -46, 5, "nslatedeep")
    rock(p, 150, -44, 6)
    write("props/meadow_near.vox", p.text())


def caves():
    rnd = random.Random(2)
    m = Model("caves_ground", "The King's Stair: teal stone, glow moss, the half-built stair climbing through the dark behind, the still lake.")
    m.part("floor")
    floor(m, X0, X1, ["cave", "cavedeep", "cave", "cavepale"], [["cave", "cavedeep"], ["cearth", "cearthdeep"], ["cearthdeep"], ["cearthdeep", "cearth"], ["cearthdeep"], ["cearthdeep"], ["cearthdeep"], ["cearthdeep"], ["cearthdeep"], ["cearthdeep"]])
    for i in range(20):
        m.box(rnd.randrange(-18, 156), 0, rnd.randrange(-18, -1), 1 + i % 2, 1, 1, "mossdim")
    m.part("lake")
    for bx in range(15, X1):
        for bz in range(-7, -3):
            m.box(bx * BLOCK, -1, bz * BLOCK, BLOCK, 1, BLOCK, "lake")
            if (bx + bz) % 3 == 0:
                m.box(bx * BLOCK + 2, 0, bz * BLOCK + 3, 2, 1, 1, "mossdim")
    ridge(m, X0, 15, -5, 1, 1.0, 1.0, ["cavedeep"], "cave")
    m.part("stair")
    # the King's Stair: a great flight of pale cut blocks climbing from low left to high right, its top unfinished
    for i in range(0, 19):
        bx = 1 + i
        y = (i * 3) + 4
        m.box(bx * BLOCK, y, -13 * BLOCK, BLOCK, 3, 2 * BLOCK, "stair")
        m.box(bx * BLOCK, y - 2, -13 * BLOCK + 2, BLOCK, 2, 2 * BLOCK - 2, "stairdeep")
        if i % 4 == 0:  # the piers it stands on
            m.box(bx * BLOCK + 1, 0, -13 * BLOCK + 3, 4, y - 2, 4, "stairdeep")
    m.box(20 * BLOCK + 2, 60, -13 * BLOCK + 2, 4, 4, 4, "stair")  # a block set ready at the unfinished top
    m.part("wall")
    # the far wall of the cave, moss lit, and the roof coming down at the top
    for bx in range(X0, X1):
        for by in range(0, 15):
            m.block(bx, by, -20, "cavewall")
        m.box(bx * BLOCK + rnd.randrange(0, 4), rnd.randrange(36, 84), -20 * BLOCK + BLOCK, 2, 2, 1, "moss" if bx % 2 else "mossdim")
    for bx in range(X0, X1):
        h = 1 + int(1.5 + 1.2 * noise(bx, 7.0))
        for by in range(0, h):
            m.block(bx, 13 - by, -8, "cavewall")
    write("props/caves_ground.vox", m.text())

    p = Model("caves_near", "Near things of the caves: a mossy boulder, a lampstone the Mason's watch left.")
    p.part("near")
    p.box(118, 0, -18, 9, 6, 7, "mossrock")
    p.box(120, 6, -17, 5, 1, 4, "moss")
    lampstone(p, 6, 0, -16)
    write("props/caves_near.vox", p.text())


def hall():
    rnd = random.Random(3)
    m = Model("hall_ground", "The Old Country: violet paving, old doors and columns, and far off the stone sky with ore in it like stars and the valley's roots hanging through.")
    m.part("floor")
    floor(m, X0, X1, ["violet", "violetpale", "violetdeep", "violet"], [["violetdeep", "violet"], ["hearth", "hearthdeep"], ["hearthdeep", "hearth"], ["hearthdeep"], ["hearth", "hearthdeep"], ["hearthdeep"], ["hearthdeep"], ["hearthdeep"], ["hearthdeep"], ["hearthdeep"]])
    m.part("wall")
    for bx in range(X0, X1):
        door = bx % 7 in (2, 3, 4)
        top = 3 + (1 if (bx * 5) % 3 == 0 else 0) - (1 if (bx * 7) % 5 == 0 else 0)
        for by in range(0, top):
            if door and by < 2:
                continue
            m.block(bx, by, -9, "violetpale" if by == top - 1 else "hallwall")
        if door:
            for by in range(0, 2):
                m.block(bx, by, -15, "hallwalldeep")
        if bx % 7 == 6:
            for by in range(0, 5 + bx % 2):
                m.box(bx * BLOCK + 1, by * BLOCK, -8 * BLOCK + 1, 4, BLOCK, 4, "violetpale")
    m.part("sky")
    # the stone sky, far off: a wall of indigo studded with ore-stars, the valley's roots hanging down in front of it
    for bx in range(X0, X1):
        for by in range(0, 16):
            m.block(bx, by, -18, "indigo")
    for i in range(320):
        x = rnd.randrange(-18, 216)
        y = rnd.randrange(8, 96)
        k = 2 if i % 3 == 0 else 1
        m.box(x, y, -18 * BLOCK + BLOCK, k, k, 1, ["starwhite", "stargold", "stargold", "starrose"][i % 4])
    for i in range(18):
        x = rnd.randrange(0, 210)
        ln = rnd.randrange(8, 22)
        m.box(x, 60 - ln, -16 * BLOCK, 1, ln, 1, "hangroot")
        m.box(x + 1, 60 - ln // 2, -16 * BLOCK, 1, ln // 2, 1, "hangroot")
    write("props/hall_ground.vox", m.text())

    p = Model("hall_near", "Near things of the Old Country: a fallen block, a lampstone in an old bracket.")
    p.part("near")
    p.box(116, 0, -18, 10, 5, 7, "violetpale")
    p.box(128, 0, -16, 5, 3, 5, "violet")
    lampstone(p, 6, 0, -16)
    write("props/hall_near.vox", p.text())


# ---------------------------------------------------------------------------------------------------------------------
# The run: the act's layer of ground as a block of earth cut open, Wren's shaft and tunnels in its face, the house and
# the meadow on its top. Seen from a little to the side, so it reads as a slab of the world lifted out.

RUN = {
    "cols": 13,
    "rows": 6,
    "depth": 3,  # blocks deep from the cut face back
    "house": 7,
    "dug": [(7, 0), (7, 1), (7, 2), (6, 2), (5, 2), (5, 3), (8, 1), (9, 1), (5, 4)],
    "at": (5, 4),
    # what the lamp shows through the faces beside the tunnels: eyes for a fight, a glint of ore, a chest's corner,
    # a lamp for a person
    "faces": {(4, 4): "eyes", (6, 4): "vein", (5, 5): "eyes", (10, 1): "chest", (4, 2): "lamp", (8, 2): "eyes", (6, 3): "ore", (4, 3): "ore", (9, 2): "ore"},
    "ways": {(4, 4): "left", (6, 4): "right", (5, 5): "down"},
    "harder": (6, 4),
}


def run_layer():
    m = Model("run_section", "The run between fights: the act's layer cut open from the meadow down, the house on top, Wren's own shaft and tunnels.")
    dug = set(RUN["dug"])
    near = set()
    for (c, r) in dug:
        for (dc, dr) in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
            near.add((c + dc, r + dr))
    D = RUN["depth"]
    m.part("layer")
    for c in range(RUN["cols"]):
        for bz in range(-D, 0):
            m.block(c, 0, bz, "turf" if (c + bz) % 3 else "turfdeep")  # the meadow on top
        for r in range(RUN["rows"]):
            y = -(r + 1)
            deep = r >= 4
            lit = (c, r) in near
            if (c, r) in dug:
                # a tunnel: the block taken out of the face, its back and floor showing
                for bz in range(-D, -1):
                    m.block(c, y, bz, "tunnel")  # the tunnel's back, lit by Wren's lamp
                m.box(c * BLOCK, y * BLOCK, -BLOCK, BLOCK, 1, BLOCK, "tunnelfloor")
                continue
            # the layer's strata, lit where the lamp reaches: slate, then the blue stone, then the teal of the caves below
            mat = ["strata1", "strata1", "strata1", "strata2", "strata2", "strata3"][min(r, 5)] if lit else ("mearth" if not deep else "mearthdeep")
            for bz in range(-D, 0):
                m.block(c, y, bz, mat if bz == -1 else "mearthdeep")
            kind = RUN["faces"].get((c, r)) if lit else None
            x, yy = c * BLOCK, y * BLOCK
            if kind == "eyes":
                m.carve(x + 1, yy + 1, -2, 4, 3, 2)
                m.box(x + 1, yy + 1, -2, 4, 3, 1, "indigo")
                m.box(x + 1, yy + 2, -1, 1, 1, 1, "beasteye")
                m.box(x + 3, yy + 2, -1, 1, 1, 1, "beasteye")
            elif kind == "vein":
                for (a, b) in [(1, 1), (2, 2), (3, 2), (4, 3), (2, 4), (4, 1), (1, 3)]:
                    m.box(x + a, yy + b, 0, 1, 1, 1, "ore")
                m.box(x + 4, yy + 4, 0, 1, 1, 1, "beasteye")
                m.box(x + 2, yy + 4, 0, 1, 1, 1, "beasteye")
            elif kind == "ore":
                m.box(x + 2, yy + 2, 0, 2, 1, 1, "ore")
                m.box(x + 3, yy + 3, 0, 1, 1, 1, "ore")
            elif kind == "chest":
                m.carve(x + 1, yy + 1, -2, 4, 3, 2)
                m.box(x + 1, yy + 1, -2, 3, 2, 1, "chest")
                m.box(x + 1, yy + 3, -2, 3, 1, 1, "oregold")
            elif kind == "lamp":
                m.carve(x + 2, yy + 1, -2, 2, 4, 2)
                m.box(x + 2, yy + 2, -2, 2, 2, 1, "lampstone")
    # the shaft through the turf
    hc = RUN["house"]
    m.carve(hc * BLOCK + 1, 0, -BLOCK + 1, 4, BLOCK, BLOCK)
    m.part("house")
    # the house dug into the foot of a small hill: its door, a lampstone by it, a roof of slabs; the meadow round it
    for c in range(hc - 4, hc + 5):
        h = 3 - abs(c - hc) * 2 // 3
        for by in range(1, h + 1):
            for bz in range(-D, -1):
                m.block(c, by, bz, "turf" if by == h else "hillstone")
    m.box(hc * BLOCK + 1, BLOCK, -2 * BLOCK + 5, 4, 8, 1, "door")
    m.box(hc * BLOCK, BLOCK + 8, -2 * BLOCK + 4, 6, 1, 3, "roofslab")
    lampstone(m, hc * BLOCK + 8, BLOCK, -2 * BLOCK + 3)
    rnd = random.Random(9)
    for i in range(5):
        tree(m, rnd.choice([6, 12, 60, 66, 72]), -2 * BLOCK - 3 + (i % 2) * 2, 6 + i % 3, leaf="blossom" if i % 2 else "leaf", deep="blossomdeep" if i % 2 else "leafdeep", r=3.5)
    write("props/run_section.vox", m.text())


def home():
    rnd = random.Random(5)
    m = Model("home", "The house by day: a door in the foot of the hill, a lampstone by it, the larder built beside, Keld's forge and anvil at the door.")
    m.part("floor")
    floor(m, X0, X1, ["turf", "turfdeep", "turf", "turflit"], [["turfdeep", "turf"], ["homestone", "homestonedeep"], ["homestonedeep", "homestone"], ["homestonedeep"], ["homestonedeep"], ["homestonedeep"], ["homestonedeep"], ["homestonedeep"], ["homestonedeep"], ["homestonedeep"]], z0=-4)
    for i in range(80):
        m.box(rnd.randrange(-18, 156), 0, rnd.randrange(-24, -1), 1, 1 + (i % 3 == 0), 1, "turflit")
    for i in range(20):
        m.box(rnd.randrange(-18, 156), 0, rnd.randrange(-24, -4), 1, 1, 1, "flower" if i % 3 else "flowerrose")
    m.part("hill")
    for bx in range(X0, X1):
        h = max(0, int(8.5 - abs(bx - 9) * 0.55))
        for by in range(0, h):
            m.block(bx, by, -6, "turf" if by == h - 1 else "homestone")
    m.box(7 * BLOCK + 3, 0, -5 * BLOCK, 2 * BLOCK, 2 * BLOCK + 3, 1, "doordeep")
    m.box(7 * BLOCK + 4, 0, -5 * BLOCK + 1, 2 * BLOCK - 2, 2 * BLOCK + 1, 1, "door")
    m.box(7 * BLOCK + 13, 6, -5 * BLOCK + 2, 1, 2, 1, "oregold")
    m.box(6 * BLOCK + 2, 2 * BLOCK + 3, -5 * BLOCK - 2, 3 * BLOCK + 2, 2, 5, "roofslab")
    lampstone(m, 10 * BLOCK + 2, 0, -5 * BLOCK + 2)
    m.part("larder")
    # the larder: a stone-lined cold store dug in beside the door, the thing built on the house this act
    m.box(2 * BLOCK, 0, -5 * BLOCK - 2, 3 * BLOCK, BLOCK + 4, 4, "slatepale")
    m.box(2 * BLOCK + 3, 0, -5 * BLOCK + 1, 3 * BLOCK - 6, BLOCK, 1, "chest")
    m.part("forge")
    # Keld's forge: a small stone hearth with the one warm light in the game, and the anvil
    m.box(15 * BLOCK, 0, -4 * BLOCK, 10, 8, 8, "slatedeep")
    m.box(15 * BLOCK + 2, 6, -4 * BLOCK + 2, 6, 2, 5, "forge")
    m.box(15 * BLOCK + 3, 8, -4 * BLOCK + 3, 4, 8, 3, "slate")
    m.box(18 * BLOCK, 0, -3 * BLOCK, 3, 5, 3, "slatedeep")
    m.box(18 * BLOCK - 2, 5, -3 * BLOCK, 7, 2, 3, "iron")
    m.part("far")
    for i, x in enumerate([-10, 4, 128, 146, 176]):
        tree(m, x, -54 - (i % 2) * 8, 9 + i % 3, leaf="blossom" if i % 2 == 0 else "leaf", deep="blossomdeep" if i % 2 == 0 else "leafdeep", r=6)
    ridge(m, X0, X1, -16, 3, 3.0, 1.5, ["homestone"], "turf")
    write("props/home.vox", m.text())


# ---------------------------------------------------------------------------------------------------------------------
# Card props, relics and panels.


def cards():
    m = Model("card_pick", "A card: a stone pick biting a seam of bluesilver in the hill.")
    m.part("face")
    for bx in range(0, 10):
        for by in range(0, 4):
            m.block(bx, by, -1, "nhill")
    for (a, b) in [(20, 8), (22, 9), (25, 11), (27, 12), (30, 14), (33, 15), (24, 13), (29, 10), (35, 13)]:
        m.box(a, b, 0, 2, 1, 1, "ore")
    m.part("pick", "pivot 30 14 4 rz 38")
    m.box(30, 14, 3, 22, 2, 2, "ash")
    m.box(28, 6, 3, 3, 16, 3, "stonetool")
    m.box(27, 4, 3, 2, 3, 3, "stonetool")
    write("props/card_pick.vox", m.text())

    m = Model("card_lamp", "A card: a lampstone set down on the cave floor, the moss lighting up round it.")
    m.part("face")
    for bx in range(-1, 11):
        for bz in range(-4, 1):
            m.block(bx, -1, bz, "cave" if (bx + bz) % 3 else "cavedeep")
    for bx in range(-1, 11):
        for by in range(0, 3):
            m.block(bx, by, -5, "cavedeep")
    for (a, b) in [(4, 2), (12, 5), (40, 3), (50, 6), (22, 11), (8, 9)]:
        m.box(a, b, -24, 3, 2, 1, "moss")
    m.box(24, 0, -10, 8, 3, 8, "slatedeep")
    m.box(25, 3, -9, 6, 6, 6, "lampstone")
    write("props/card_lamp.vox", m.text())

    m = Model("card_wall", "A card: a drystone wall, stones laid without mortar, standing on the meadow at night.")
    m.part("face")
    for bx in range(-2, 12):
        for bz in range(-4, 1):
            m.block(bx, -1, bz, "nturf" if (bx + bz) % 2 else "nturfdeep")
    rnd = random.Random(7)
    for row in range(5):
        x = 6 + (row % 2) * 3
        while x < 54:
            w = rnd.choice([5, 6, 7])
            m.box(x, row * 4, -12, w - 1, 4, 6, rnd.choice(["slate", "slatepale", "hillstone", "slatedeep"]))
            x += w
    write("props/card_wall.vox", m.text())

    m = Model("card_cairn", "A card: a cairn of cut stones in the Old Country, ore-stars overhead.")
    m.part("face")
    for bx in range(-2, 12):
        for bz in range(-4, 1):
            m.block(bx, -1, bz, "violet" if (bx + bz) % 2 else "violetdeep")
    for i, (w, x) in enumerate([(14, 20), (11, 22), (8, 23), (6, 24), (3, 25)]):
        m.box(x, i * 4, -10, w, 4, w // 2 + 3, ["violetpale", "slatepale", "violetpale", "hillstone", "lampstone"][i])
    write("props/card_cairn.vox", m.text())

    m = Model("card_lode", "A card: a lode struck open, bluesilver bright in a seam as thick as an arm, the rock round it cracked.")
    m.part("face")
    for bx in range(0, 11):
        for by in range(0, 4):
            m.block(bx, by, -1, "nhill" if (bx * 2 + by) % 5 else "hillstone")
    for i in range(26):
        x = 8 + i * 2
        y = 6 + int(5 * math.sin(i * 0.4)) + (i % 3)
        m.box(x, y, 0, 3, 3, 2, "ore")
        if i % 4 == 0:
            m.box(x + 1, y + 3, 1, 1, 1, 1, "orewhite")
    write("props/card_lode.vox", m.text())

    m = Model("relic_keystone", "The keystone: a wedge of cut stone, made to fit the King's door, a vein of gold through it.")
    m.part("stone", "rx 8 ry -24")
    for i in range(12):
        half = 4 + i // 3
        m.box(-half, i, -3, 2 * half, 1, 6, "slatepale")
    m.box(-1, 2, 3, 1, 4, 1, "oregold")
    m.box(0, 5, 3, 1, 3, 1, "oregold")
    m.box(1, 8, 3, 1, 3, 1, "oregold")
    write("props/relic_keystone.vox", m.text())

    m = Model("relic_horn", "A horn-blower's horn: a long curled horn of pale stone, banded with rose metal.")
    m.part("horn", "rx 10 ry 20")
    pts = [(-10, 0), (-7, 1), (-4, 3), (-1, 4), (2, 4), (5, 3), (7, 1), (8, -2)]
    for i, (x, y) in enumerate(pts):
        r = 1 + i // 3
        m.box(x, y - r, -r, 3, 2 * r + 1, 2 * r + 1, "folkmask" if i % 3 else "rootsmetal")
    m.box(9, -6, -4, 2, 8, 8, "rootsmetal")
    m.box(10, -5, -3, 1, 6, 6, "indigo")
    write("props/relic_horn.vox", m.text())


def panels():
    rnd = random.Random(11)
    m = Model("panel_meadow", "The intro's first picture: morning in an empty green valley, a river, woods, a hill with a hole in its top and a crag standing in the hole.")
    m.part("ground")
    for bx in range(-6, 44):
        for bz in range(-30, 6):
            river = bz in (-13, -14) or (bz == -12 and bx % 5 == 0)
            m.block(bx, -1, bz, "water" if river else ("turf" if (bx * 3 + bz) % 4 else "turfdeep"))
    for i in range(220):
        m.box(rnd.randrange(-36, 240), 0, rnd.randrange(-178, -2), 1, 1, 1, "turflit" if i % 4 else ("flower" if i % 8 else "flowerrose"))
    m.part("hill")
    for bx in range(18, 40):
        h = max(0, int(10 - abs(bx - 28) * 0.9))
        for bz in range(-27, -20):
            for by in range(0, h):
                if bx in (27, 28, 29) and by >= h - 1 and bz in (-25, -24, -23):
                    continue
                m.block(bx, by, bz, "turf" if by == h - 1 else "hillstone")
    m.box(27 * BLOCK + 2, 8 * BLOCK, -25 * BLOCK + 2, 15, 16, 13, "slatepale")
    m.box(27 * BLOCK + 5, 8 * BLOCK + 16, -25 * BLOCK + 4, 8, 6, 8, "slatepale")
    m.part("woods")
    for i in range(11):
        tree(m, -30 + i * 12 + rnd.randrange(0, 5), -150 + (i % 3) * 8, 9 + (i % 4) * 2, leaf="leaf", deep="leafdeep", r=6)
    write("props/panel_meadow.vox", m.text())

    m = Model("panel_door", "Act 2's close, as a cut through the ground: the cave floor with the door thrown open in it, and under it a whole country under a sky of stone, ore in that sky like stars.")
    m.part("above")
    for bx in range(-6, 40):
        for by in (0, 1):
            if 16 <= bx <= 19 and by == 1:
                continue  # the open door
            m.block(bx, by, -1, "cave" if by == 1 else "cavewall")
    m.box(20 * BLOCK, 2 * BLOCK, -BLOCK, 1, 4 * BLOCK, 4, "door")  # the leaf, thrown back, standing up
    for i in range(0, 8):
        for by in range(2, 2 + i // 2 + 1):
            m.block(1 + i, by, -1, "stair" if by == 1 + i // 2 + 1 else "stairdeep")
    m.part("sky")
    # under the floor: the stone sky, ore set in it, the valley's roots hanging through
    for bx in range(-6, 40):
        for by in range(-9, 0):
            m.block(bx, by, -9, "indigo")  # the stone sky: the rock between the two countries, seen from below
    for i in range(260):
        x = rnd.randrange(-36, 240)
        y = -rnd.randrange(1, 52)
        k = 2 if i % 4 == 0 else 1
        m.box(x, y, -9 * BLOCK + BLOCK, k, k, 1, ["starwhite", "stargold", "stargold", "starrose"][i % 4])
    for i in range(16):
        x = rnd.randrange(0, 230)
        ln = rnd.randrange(6, 22)
        m.box(x, -ln, -3, 1, ln, 1, "hangroot")
    m.part("country")
    # the Old Country far below: its floor, its towers and doors, going back into its own violet air
    for bx in range(-6, 40):
        m.block(bx, -12, -1, "violetdeep")
        m.block(bx, -11, -1, "violet")
    for i, bx in enumerate(range(-4, 40, 3)):
        h = 3 + (i * 7) % 5
        z = -2 - (i % 3) * 2
        for by in range(-10, -10 + h):
            m.block(bx, by, z, "violetpale" if by == -11 + h else "violet")
        m.box(bx * BLOCK + 2, -10 * BLOCK, z * BLOCK + BLOCK, 2, 4, 1, "hallwalldeep")
    write("props/panel_door.vox", m.text())


# ---------------------------------------------------------------------------------------------------------------------
# Scenes. A fight's plate is the catalog's size; the floor's top is at 0.83 of its height, where a figure's feet stand.

FIGHT_PX = 12


def scene(rel, lines):
    write(rel, "\n".join(lines) + "\n")


def sky_line(place):
    p = PLACES[place]
    s = f"sky {p['sky'][0]} {p['sky'][1]} horizon 0.7"
    if p["moon"] is not None:
        s += f" moon {p['moon'][0]} {p['moon'][1]} {p['moon'][2]}"
    if p["stars"]:
        s += " stars"
    return s


def fight_scene(file, place, ground, near, points, fog_max=0.78):
    fog = PLACES[place]["fog"]
    scene(f"scenes/{file}.scene", [
        f"# {place}: a fight's ground, built. The floor's top is where the figures stand; the place goes back into its fog.",
        "size plate",
        f"camera px {FIGHT_PX} turn 0 pitch 9 ss 2",
        "origin 0.02 0.83",
        sky_line(place),
        *points,
        f"object ../props/{ground}.vox fog {fog} 12 150 {fog_max}",
        f"object ../props/{near}.vox keyline creases fog {fog} 12 150 {fog_max}",
    ])


def scenes():
    fight_scene("bg.meadow.night", "meadow", "meadow_ground", "meadow_near", ["point 5 8 -15 #c8ffe0 30 strength 1.5"])
    fight_scene("bg.caves.stair", "caves", "caves_ground", "caves_near", ["point 7 8 -15 #c8ffe0 30 strength 1.4", "point 100 40 -60 #8ff5d8 60 strength 0.6"])
    fight_scene("bg.oldcountry.hall", "hall", "hall_ground", "hall_near", ["point 7 8 -15 #c8ffe0 30 strength 1.4", "point 70 70 -120 #ffe6a0 80 strength 0.5"], fog_max=0.5)
    scene("scenes/bg.run.section.scene", [
        "# The run: the act's layer of ground lifted out and cut open, seen a little from the side.",
        "size plate",
        "camera px 11 turn 16 pitch 11 ss 2",
        "origin 0.11 0.24",
        "sky #b8cce4 #e4eef8 horizon 0.5",
        "point 33 -27 2 #fff2c8 26 strength 1.0",
        "object ../props/run_section.vox keyline creases",
    ])
    scene("scenes/bg.home.day.scene", [
        "# The house by day, at the foot of its hill.",
        "size plate",
        f"camera px {FIGHT_PX} turn 0 pitch 9 ss 2",
        "origin 0.02 0.83",
        "sky #86b2e4 #d8eaf8 horizon 0.7",
        "point 96 8 -21 #ffd890 16 strength 1.2",
        "object ../props/home.vox fog #a6cdee 12 150 0.6",
    ])
    def card_scene(file, what, prop, cx, cy, px, place, extra=(), turn=14, pitch=18):
        sky = PLACES[place]
        scene(f"scenes/{file}.scene", [
            f"# A card's picture: {what}. The subject fills the middle, which is what a card's window shows.",
            "size card",
            f"camera px {px} turn {turn} pitch {pitch} ss 2",
            f"origin {round((768 - cx * px) / 1536, 3)} {round((256 + cy * px) / 512, 3)}",
            f"sky {sky['sky'][0]} {sky['sky'][1]} horizon 0.9" + (" stars" if sky["stars"] else ""),
            *extra,
            f"object ../props/{prop}.vox keyline creases fog {sky['fog']} 30 140 0.4",
        ])

    card_scene("card.delve_pick", "a stone pick biting a seam of bluesilver", "card_pick", 30, 12, 15, "meadow", ["point 30 12 12 #c8ffe0 30 strength 0.8"])
    card_scene("card.delve_lamp", "a lampstone set down in the caves", "card_lamp", 28, 4, 14, "caves", ["point 28 8 -6 #c8ffe0 34 strength 1.6"], turn=10, pitch=24)
    card_scene("card.delve_wall", "a drystone wall on the meadow at night", "card_wall", 30, 8, 14, "meadow")
    card_scene("card.delve_cairn", "a cairn in the Old Country", "card_cairn", 27, 9, 16, "hall", ["point 28 26 0 #ffe6a0 40 strength 0.6"])
    card_scene("card.delve_lode", "a lode struck open", "card_lode", 34, 11, 14, "meadow", ["point 40 12 10 #bfe0ff 40 strength 1.0"], turn=12, pitch=14)
    scene("scenes/relic.keystone.scene", [
        "# A relic: the keystone, a cut-out.",
        "size square",
        "camera px 44 turn 20 pitch 20 ss 2",
        "origin 0.5 0.66",
        "object ../props/relic_keystone.vox keyline creases",
    ])
    scene("scenes/relic.horn.scene", [
        "# A relic: a horn-blower's horn, a cut-out.",
        "size square",
        "camera px 36 turn 10 pitch 18 ss 2",
        "origin 0.48 0.52",
        "object ../props/relic_horn.vox keyline creases",
    ])
    scene("scenes/panel.intro_meadow.scene", [
        "# The intro's first picture: morning, Wren alone with nothing in her hands.",
        "size plate",
        "camera px 7 turn 10 pitch 15 ss 2",
        "origin 0.04 0.84",
        "sky #5f9ee8 #d6ecf8 horizon 0.62",
        "object ../props/panel_meadow.vox fog #a8d0f0 40 300 0.65",
        "object ../figures/player.vox pose empty at 70 0 -20 scale 1 keyline creases ground",
    ])
    scene("scenes/panel.the_door.scene", [
        "# Act 2's close: the door open at the foot of the stair, and the Old Country under it.",
        "size plate",
        "camera px 7 turn 0 pitch 4 ss 2",
        "origin 0.03 0.30",
        "sky #5e5a6c #8a6fc0 horizon 0.95",
        "point 105 -40 -20 #ffe6a0 120 strength 0.6",
        "object ../props/panel_door.vox keyline fog #7a5fb0 4 60 0.55",
        "object ../figures/player.vox pose idle at 88 12 -3 scale 1 keyline creases ground",
    ])


# ---------------------------------------------------------------------------------------------------------------------
# The course's blocks: one cut block of each place's stone, and the seam's face, twelve voxels a side so the cut shows.
# Rendered by compose/render.ts at each screen's block size (tiles/*.scene).

TILES = {"meadow": ("nslate", "slatepale", "nslatedeep"), "caves": ("cave", "cavepale", "cavedeep"), "hall": ("violet", "violetpale", "violetdeep")}


def tiles():
    for place, (body, lit, deep) in TILES.items():
        for seam in (False, True):
            name = f"tile_{place}{'_seam' if seam else ''}"
            m = Model(name, f"A block of the course in {place}{', the seam showing in its face' if seam else ''}: a cut block, its face sunk inside a rim.")
            m.part("block")
            m.box(0, 0, 0, 12, 12, 12, body)
            m.carve(2, 2, 11, 8, 8, 1)
            m.box(2, 2, 10, 8, 8, 1, deep)
            m.box(0, 11, 0, 12, 1, 12, lit)
            if seam:
                for (a, b) in [(3, 3), (4, 4), (5, 4), (6, 5), (7, 6), (8, 7), (4, 7), (7, 3), (3, 8)]:
                    m.box(a, b, 10, 1, 1, 2, "ore")
                m.box(5, 9, 11, 2, 1, 1, "oregold")
            write(f"props/{name}.vox", m.text())
            scene(f"tiles/{name}.scene", [
                f"# The course's block in {place}{', with the seam' if seam else ''}.",
                "size 100 100",
                "camera px 7 turn 0 pitch 12 ss 2",
                "origin 0.5 0.5",
                "keyline outer 2 inner 1",
                f"object ../props/{name}.vox at -6 -6 -6 keyline creases",
            ])


def main():
    tiles()
    meadow()
    caves()
    hall()
    run_layer()
    home()
    cards()
    panels()
    scenes()
    check = "--check" in sys.argv
    bad = 0
    for rel, text in OUT.items():
        p = BUILT / rel
        if check:
            if not p.exists() or p.read_text() != text:
                print(f"differs: {rel}")
                bad += 1
        else:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(text)
    print(f"{len(OUT)} files {'checked, ' + str(bad) + ' differ' if check else 'written'}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
