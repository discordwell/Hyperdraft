#!/usr/bin/env python3
"""Writes the diorama's props and scenes (T6 r4, draft-2) as text in the built route's formats.

The figures are written by hand (yard/games/delve/art/built/draft-2/figures/*.vox). The grounds, the cross-section,
the house, the cards' little dioramas, the relics and the panels are written here, because they are rows of blocks a
loop writes better than a hand: the formats are the heads of yard/tools/art/built/model.ts and look.ts, and
`pnpm art:build --game delve draft-2 --raw ... --out ...` renders them. Nothing here renders or paints.

World block: B voxels on a side. A block's brightness is its own (`cell B` jitter), so a wall of one colour still
reads as blocks with no drawn seam.

    python3 gen_props.py            write every prop and scene
"""
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[6]
OUT = ROOT / "yard/games/delve/art/built/draft-2"
B = 8


class Model:
    def __init__(self, name, note):
        self.lines = [f"# {note}", f"model {name}", "use palette", ""]

    def part(self, name, extra=""):
        self.lines.append(f"part {name} {extra}".rstrip())

    def box(self, x, y, z, w, h, d, c, cell=None):
        if w <= 0 or h <= 0 or d <= 0:
            return
        self.lines.append(f"  box {x} {y} {z}  {w} {h} {d}  {c}" + (f" cell {cell}" if cell else ""))

    def paint(self, x, y, z, w, h, d, c):
        self.lines.append(f"  paint {x} {y} {z}  {w} {h} {d}  {c}")

    def carve(self, x, y, z, w, h, d):
        self.lines.append(f"  -box {x} {y} {z} {w} {h} {d}")

    def ball(self, cx, cy, cz, rx, ry, rz, c):
        self.lines.append(f"  ball {cx} {cy} {cz}  {rx} {ry} {rz}  {c}")

    def write(self, rel):
        p = OUT / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text("\n".join(self.lines) + "\n")
        return p


def scene(rel, lines):
    p = OUT / "scenes" / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text("\n".join(lines) + "\n")


# ---------------------------------------------------------------------------------------------------------------
# pieces


def slab(m, x0, x1, top, bottom, z0, z1, layers):
    """A cut slab of ground in whole blocks: `layers` is [(depth in blocks, colour)] from the top down; the rest is the
    last colour. Each block is its own cell of jitter."""
    y = top
    for depth, c in layers:
        h = depth * B
        if y - h < bottom:
            h = y - bottom
        m.box(x0, y - h, z0, x1 - x0, h, z1 - z0, c, cell=B)
        y -= h
        if y <= bottom:
            break
    if y > bottom:
        m.box(x0, bottom, z0, x1 - x0, y - bottom, z1 - z0, layers[-1][1], cell=B)


def veins(m, rnd, x0, x1, y0, y1, z, colour, n, size=(2, 4)):
    """Ore or lampstone showing in a cut face: small runs of voxels just proud of the face."""
    for _ in range(n):
        x = rnd.randrange(x0, x1 - 4)
        y = rnd.randrange(y0, y1 - 3)
        w = rnd.randint(*size)
        m.box(x, y, z, w, 1, 1, colour)
        m.box(x + rnd.randint(0, w - 1), y + 1, z, rnd.randint(1, 2), 1, 1, colour)


def tufts(m, rnd, x0, x1, z0, z1, y, colours, n):
    for _ in range(n):
        x = rnd.randrange(x0, x1)
        z = rnd.randrange(z0, z1)
        h = rnd.choice([1, 1, 2])
        m.box(x, y, z, 1, h, 1, rnd.choice(colours))


def tree(m, x, z, y, h, crown, leaf, bark="bark"):
    """A round-crowned tree of blocks: a trunk and a heap of balls, never a cube on a stick."""
    m.box(x - 1, y, z - 1, 3, h, 3, bark)
    m.ball(x + 0.5, y + h + crown * 0.6, z + 0.5, crown, crown * 0.85, crown, leaf)
    m.ball(x - crown * 0.6, y + h + crown * 0.2, z + 0.5, crown * 0.7, crown * 0.6, crown * 0.7, leaf)
    m.ball(x + crown * 0.7, y + h + crown * 0.3, z - 1, crown * 0.65, crown * 0.6, crown * 0.65, leaf)


def lamp_post(m, x, z, y):
    """A lampstone set on two stones: the light a fight lays down."""
    m.box(x - 2, y, z - 2, 5, 6, 5, "stonedeep")
    m.box(x - 2, y + 6, z - 2, 5, 1, 5, "stonepale")
    m.box(x - 1, y + 7, z - 1, 3, 4, 3, "lampstone")
    m.box(x, y + 11, z, 1, 1, 1, "lampstone")


def rock(m, x, z, y, r, c="stone", lichen=None):
    m.ball(x, y + r * 0.6, z, r, r * 0.75, r * 0.9, c)
    if lichen:
        m.paint(x - r, int(y + r * 0.9), z - r, 2 * r, r, 2 * r, lichen)


# ---------------------------------------------------------------------------------------------------------------
# the three fight grounds: a stage 176 voxels wide (22 blocks), the floor's top at y 0, its front cut face at z 8
# running down past the bottom of the screen; the figures stand on the floor at z 0.

W = 176


def meadow_stage():
    rnd = random.Random(11)
    m = Model("meadow_stage", "The Long Meadow at night: a grass mat on cool soil and blue stone, cut open in front.")
    m.part("ground")
    slab(m, 0, W, 0, -88, -40, 8, [(2, "soil"), (99, "stone")])
    for _ in range(9):
        x = rnd.randrange(0, W // B) * B
        m.box(x, -16, 7, B, B, 1, "soildeep", cell=B)
    m.box(0, -2, -40, W, 2, 48, "grass", cell=B)
    m.paint(0, -2, 6, W, 2, 2, "grass2")
    for x in range(0, W, B):
        if rnd.random() < 0.5:
            m.box(x, -3 - rnd.randint(0, 1), 8, B, 1 + rnd.randint(0, 1), 1, "grass")
    veins(m, rnd, 0, W, -46, -20, 8, "ore", 9)
    veins(m, rnd, 0, W, -46, -24, 8, "lampstone", 4, (1, 2))
    tufts(m, rnd, 0, W, -38, 8, 0, ["grass2", "flower", "flower2"], 24)
    lamp_post(m, 12, -8, 0)
    rock(m, 120, -32, 0, 5, "stone", "lichen")
    rock(m, 158, -26, 0, 4, "stonedeep")
    rock(m, 74, -36, 0, 3, "stone")
    m.write("props/meadow_stage.vox")


def meadow_far():
    import math
    rnd = random.Random(12)
    m = Model("meadow_far", "The meadow's far side by night: low hills, round trees, the hill with the hole and the crag.")
    m.part("hills")
    hs = "".join("0123456789abcdefghij"[max(2, min(19, int(8 + 4 * math.sin(i / 11.0) + 2 * math.sin(i / 4.1))))] for i in range(380))
    m.lines.append(f"  hill -20 0 -6  6  stonedeep grass {hs}")
    m.part("tor")
    m.ball(60, 4, 0, 30, 24, 8, "grass")
    m.ball(60, 0, 0, 31, 22, 9, "stone")
    m.carve(53, 22, -10, 14, 10, 20)
    m.ball(60, 27, 0, 5, 8, 4, "stonedeep")
    m.box(57, 34, -2, 6, 3, 4, "stone")
    m.part("trees")
    for i in range(22):
        x = rnd.randrange(110, 370)
        tree(m, x, rnd.randrange(-4, 4), 9, rnd.randint(3, 6), rnd.uniform(3, 4.6), "leaf")
    m.write("props/meadow_far.vox")


def caves_stage():
    rnd = random.Random(21)
    m = Model("caves_stage", "The caves of the King's Stair: teal stone, still water, moss that glows, the stair rising.")
    m.part("ground")
    slab(m, 0, W, 0, -88, -40, 8, [(1, "cavegrey"), (99, "cave")])
    m.paint(0, -1, -40, W, 1, 48, "cavegrey")
    veins(m, rnd, 0, W, -46, -12, 8, "moss", 7, (1, 3))
    veins(m, rnd, 0, W, -46, -16, 8, "lakeiron", 6)
    m.carve(84, -6, -38, 72, 6, 18)
    m.box(84, -6, -38, 72, 4, 18, "water", cell=B)
    m.paint(84, -3, -38, 72, 1, 18, "waterdeep")
    tufts(m, rnd, 0, W, -36, 8, 0, ["moss", "cavedeep"], 24)
    lamp_post(m, 12, -8, 0)
    m.part("wall")
    for x in range(0, W, B):
        h = 7 + int(rnd.random() * 3)
        m.box(x, 0, -48, B, h * B, 8, "cavedeep", cell=B)
    for i in range(8):
        m.box(20 + i * 12, i * 6, -40, 14, 6, 10, "stair", cell=B)
    m.box(116, 42, -40, 6, 6, 10, "stair")
    m.part("roof")
    m.box(-8, 50, -60, W + 16, 24, 70, "cave", cell=B)
    for x in range(-8, W + 8, B):
        L = rnd.choice([0, 0, 1, 1, 2, 3])
        if L:
            m.box(x + 2, 50 - L * 5, rnd.randrange(-30, 0), 4, L * 5, 4, "cavedeep")
            if rnd.random() < 0.5:
                m.box(x + 3, 50 - L * 5 - 1, -6, 2, 1, 2, "moss")
    for _ in range(9):
        x = rnd.randrange(0, W - 2)
        m.box(x, 50 - rnd.randint(4, 10), rnd.randrange(-20, 6), 1, 10, 1, "moss")
    for x in range(0, W, 3 * B):
        m.box(x + rnd.randrange(0, B), 0, -40, rnd.randint(4, 8), 2, 1, "moss")
    m.write("props/caves_stage.vox")


def country_stage():
    rnd = random.Random(31)
    m = Model("country_stage", "The Old Country: violet stone fields under a sky of stone, ore in it like stars, roots hanging.")
    m.part("ground")
    slab(m, 0, W, 0, -88, -40, 8, [(1, "vstone"), (99, "vstone")])
    for x in range(0, W, 2 * B):
        for z in range(-40, 8, 2 * B):
            if rnd.random() < 0.3:
                m.paint(x + 1, -1, z + 1, 2 * B - 2, 1, 2 * B - 2, "vmid")
    veins(m, rnd, 0, W, -46, -12, 8, "starg", 4, (1, 2))
    veins(m, rnd, 0, W, -46, -12, 8, "rootmetal", 6)
    lamp_post(m, 12, -8, 0)
    for x in (70, 128, 166):
        m.box(x, 0, -30 + (x % 7), 4, 6, 4, "crystal")
        m.box(x + 4, 0, -28 + (x % 5), 3, 4, 3, "crystal")
    m.part("hall")
    for x in (40, 96, 152):
        m.box(x, 0, -48, 10, 44, 8, "indigo", cell=B)
        m.box(x - 2, 40, -48, 14, 3, 8, "vpale")
        m.box(x + 4, rnd.randrange(8, 30), -40, 2, 1, 1, rnd.choice(["starg", "starw"]))
        m.box(x - 4, 0, -42, 5, 7, 5, "crystal")
        m.box(x - 6, 0, -38, 3, 4, 3, "crystal")
        m.box(x + 9, 0, -41, 4, 5, 4, "crystal")
    m.box(58, 0, -46, 24, 34, 4, "vstonedeep", cell=B)
    m.carve(62, 0, -46, 16, 28, 4)
    m.box(62, 0, -47, 16, 28, 1, "indigo")
    m.part("sky")
    m.box(-20, 44, -60, W + 40, 30, 70, "indigo", cell=B)
    for _ in range(70):
        x, y = rnd.randrange(-20, W + 20), rnd.randrange(46, 72)
        m.box(x, y, 10, 1, 1, 1, rnd.choice(["starw", "starw", "starg", "starr"]))
    for _ in range(14):
        x, z = rnd.randrange(0, W), rnd.randrange(-50, -12)
        L = rnd.randint(6, 18)
        m.box(x, 44 - L, z, 1, L, 1, "root")
        m.box(x, 44 - L, z, 1, 1, 1, "rootmetal")
    m.write("props/country_stage.vox")


FIGHT_SCENE = """# {note}
size 2560 1440
camera px 14.5 turn 0 pitch 16 ss 2
origin 0 0.545
keyline outer 2.4 inner 0.8
sky {sky}
{points}
object ../props/{stage}.vox creases
{far}"""


def fight_scenes():
    scene("bg.meadow.night.scene", FIGHT_SCENE.format(
        note="The Long Meadow at night, the fight's ground. Moon and lampstone; blue night over green grass.",
        sky="#1c3c70 #3d7ba0 horizon 0.5 moon 0.8 0.11 40 #e6f0ff stars",
        points="point 12.5 9 -7.5 #8ff0c0 34 strength 1.4",
        stage="meadow_stage",
        far="object ../props/meadow_far.vox at -30 -26 -120 scale 0.7 fog #3d7ba0 40 140 0.5").split("\n"))
    scene("bg.caves.stair.scene", FIGHT_SCENE.format(
        note="The caves under the meadow, the fight's ground. Glow moss, still water, the stair going up.",
        sky="#1c4c5c #23707a horizon 0.6",
        points="point 12.5 9 -7.5 #8ff0c0 34 strength 1.4\npoint 120 2 -28 #2fd0e0 40 strength 0.8",
        stage="caves_stage", far="").split("\n"))
    scene("bg.country.hall.scene", FIGHT_SCENE.format(
        note="The Old Country under the stone sky, the fight's ground. Ore-stars, roots, old doors.",
        sky="#3a2e78 #5a4a9a horizon 0.6",
        points="point 12.5 9 -7.5 #8ff0c0 34 strength 1.4\npoint 90 40 -20 #ffd75a 60 strength 0.5",
        stage="country_stage", far="").split("\n"))


# ---------------------------------------------------------------------------------------------------------------
# the run between fights: the act's layer as a grid of blocks, the house on the meadow at the top, Wren's own shaft
# and tunnels dug out of it, the three ways on lit, the rest shut.

CELL = 2 * B  # one dig cell is two blocks on a side


def run_layer():
    rnd = random.Random(41)
    m = Model("run_layer", "The meadow's layer in cross-section: the house at the top, your shaft and tunnels, three ways on.")
    cols, rows = 12, 6
    w = cols * CELL
    m.part("surface")
    m.box(0, 0, -6, w, 2, 12, "grassday", cell=B)
    tufts(m, rnd, 0, w, -6, 6, 2, ["grassday2", "flower", "flower2"], 60)
    # the house in the hill at the top: a door and a lampstone, a slate roof
    m.part("hill")
    m.ball(52, 2, -2, 26, 18, 8, "grassday")
    m.carve(0, -40, -20, 200, 42, 40)
    m.carve(34, 0, -1, 28, 20, 12)
    m.part("house")
    m.box(36, 2, -2, 24, 12, 7, "stonepale", cell=B)
    m.box(34, 14, -4, 28, 3, 9, "slate", cell=B)
    m.box(44, 2, 4, 6, 9, 1, "door")
    m.box(53, 6, 4, 4, 4, 1, "window")
    m.box(39, 2, 4, 3, 3, 3, "stonedeep")
    m.box(39, 5, 4, 3, 3, 3, "lampstone")
    tree(m, 104, -2, 2, 6, 6, "leafday")
    tree(m, 120, 0, 2, 5, 5, "leafday")
    tree(m, 16, -1, 2, 5, 5.5, "leafday")
    # the layer: each cell a block of its stuff
    dug = {(3, 0), (3, 1), (3, 2), (4, 2), (5, 2), (5, 3)}
    ways = {(6, 3): "fight", (5, 4): "vein", (4, 3): "find"}
    hard = {(6, 3)}
    m.part("layer")
    for r in range(rows):
        for c in range(cols):
            x, y = c * CELL, -(r + 1) * CELL
            if (c, r) in dug:
                m.box(x, y, -6, CELL, CELL, 4, "dug", cell=B)
                continue
            stuff = "soil" if r < 2 else ("cave" if r == rows - 1 else "stone")
            lit = (c, r) in ways or any(abs(c - a) + abs(r - b) == 1 for (a, b) in dug)
            if not lit:
                stuff = "shutsoil" if r < 2 else ("cave" if r == rows - 1 else "shut")
            m.box(x, y, -6, CELL, CELL, 12, stuff, cell=B)
            if lit:
                m.paint(x, y + CELL - 1, -6, CELL, 1, 12, "stonepale")
    # what the lamp shows through each face
    fx = lambda c: c * CELL  # noqa: E731
    fy = lambda r: -(r + 1) * CELL  # noqa: E731
    m.part("faces")
    c, r = 6, 3  # a fight: eyes in a hollow, more of them for the louder way
    for (ex, ey) in [(4, 9), (9, 10), (6, 5), (11, 6)]:
        m.box(fx(c) + ex, fy(r) + ey, 6, 2, 1, 1, "seye")
    c, r = 5, 4  # a vein: a glint of ore
    veins(m, rnd, fx(c) + 2, fx(c) + CELL - 2, fy(r) + 2, fy(r) + CELL - 2, 6, "ore", 4)
    c, r = 4, 3  # a find: a chest's corner
    m.box(fx(c) + 5, fy(r) + 3, 6, 7, 5, 1, "plank")
    m.box(fx(c) + 5, fy(r) + 7, 6, 7, 1, 1, "trim")
    # deeper veins and lampstone the lamp does not reach, dim
    for _ in range(10):
        cc, rr = rnd.randrange(cols), rnd.randrange(2, rows)
        if (cc, rr) in dug or (cc, rr) in ways:
            continue
        m.box(fx(cc) + rnd.randrange(3, 12), fy(rr) + rnd.randrange(3, 12), 6, 2, 1, 1, rnd.choice(["oredim", "lampdim"]))
    m.write("props/run_layer.vox")
    scene("bg.run.meadow.scene", [
        "# The run between fights: the meadow's layer, the house on top, your own shaft and tunnels, three ways on.",
        "size 2560 1440",
        "camera px 11.6 turn 0 pitch 8 ss 2",
        "origin 0.125 0.215",
        "keyline outer 2.2 inner 0.8",
        "sky #6fb8e8 #bfe6f2 horizon 0.22",
        "point 88 -52 8 #8ff0c0 46 strength 1.2",
        "object ../props/run_layer.vox creases",
    ])


# ---------------------------------------------------------------------------------------------------------------
# the home: the house dug into the foot of the hill, by day


def house():
    rnd = random.Random(51)
    m = Model("house", "The house: a hole dug into the foot of the hill, a door and a lampstone, Keld's forge at the door.")
    m.part("ground")
    slab(m, -10, 200, 0, -40, -60, 10, [(99, "soil")])
    m.box(-10, -2, -60, 210, 2, 70, "grassday", cell=B)
    tufts(m, rnd, -10, 200, -58, 10, 0, ["grassday2", "flower", "flower", "flower2"], 70)
    m.part("hill")
    m.ball(70, 0, -40, 66, 44, 28, "grassday")
    m.ball(70, -2, -40, 67, 42, 29, "soil")
    m.paint(-20, 30, -80, 200, 40, 80, "grassday2")
    tree(m, 50, -50, 38, 5, 7, "leafday")
    tree(m, 92, -46, 36, 4, 6, "leafday")
    m.part("front")
    m.box(40, 0, -14, 56, 40, 8, "stonepale", cell=B)
    m.box(36, 40, -18, 64, 6, 14, "slate", cell=B)
    m.box(60, 0, -6, 14, 26, 1, "door")
    m.box(60, 24, -6, 14, 2, 1, "plank")
    m.box(46, 14, -6, 8, 8, 1, "window")
    m.box(80, 14, -6, 8, 8, 1, "window")
    m.box(52, 0, -4, 5, 8, 5, "stonedeep")
    m.box(53, 8, -3, 3, 5, 3, "lampstone")
    # Keld's forge at the door: a stone hearth with its small glow and an anvil
    m.box(104, 0, -10, 16, 12, 10, "stonedeep", cell=B)
    m.box(107, 6, -1, 10, 4, 1, "forgeglow")
    m.box(124, 0, -4, 6, 4, 4, "irondeep")
    m.box(122, 4, -4, 10, 3, 4, "iron")
    # a stack of dug stone and lampstone by the door, and Tansy's crates
    for i, c in enumerate(["stone", "stone", "lampstone", "ore"]):
        m.box(20 + (i % 2) * 8, (i // 2) * 8, -8, 8, 8, 8, c, cell=B)
    tree(m, 150, -30, 0, 12, 12, "leafday")
    tree(m, 175, -42, 0, 10, 10, "leafday")
    m.write("props/house.vox")
    scene("bg.house.day.scene", [
        "# The home: the house dug into the foot of the hill, by day.",
        "size 2560 1440",
        "camera px 13 turn 0 pitch 12 ss 2",
        "origin 0.02 0.66",
        "keyline outer 2.4 inner 0.8",
        "sky #5fb0e8 #c8ecf4 horizon 0.55",
        "point 112 8 2 #ffc070 30 strength 0.6",
        "object ../props/house.vox creases",
    ])


# ---------------------------------------------------------------------------------------------------------------
# cards: a little diorama a card, 3:1


def cards():
    m = Model("card_pick", "A pick biting a bluesilver vein in blue stone, the meadow at night behind.")
    m.part("rock")
    m.box(0, 0, -16, 64, 24, 24, "stone", cell=B)
    m.box(0, 24, -16, 64, 2, 24, "grass", cell=B)
    m.carve(22, 10, 2, 20, 12, 6)
    m.box(24, 10, 5, 16, 3, 3, "ore")
    m.box(28, 13, 5, 8, 2, 3, "ore")
    m.box(18, 8, 7, 2, 2, 1, "ore")
    m.box(44, 16, 7, 2, 2, 1, "ore")
    m.part("pick")
    m.box(34, 14, 9, 2, 22, 2, "wood")
    m.box(34, 34, 9, 2, 2, 2, "wooddeep")
    m.box(24, 12, 9, 22, 3, 3, "bsilver")
    m.box(22, 11, 9, 3, 2, 3, "bsilverdeep")
    m.box(45, 11, 9, 3, 2, 3, "bsilverdeep")
    m.write("props/card_pick.vox")
    scene("card.delve_pick.scene", [
        "# Pick: a pick biting a bluesilver vein, the meadow's night sky behind.",
        "size card", "camera px 13 turn 20 pitch 16 ss 2", "origin 0.26 0.86",
        "sky #14305c #3d7ba0 horizon 0.7 moon 0.86 0.2 30 #e6f0ff stars",
        "point 34 18 10 #8fd8ff 26 strength 0.8",
        "object ../props/card_pick.vox keyline creases"])

    m = Model("card_wall", "A drystone wall of stacked blue stones on the night meadow, a lampstone beside it.")
    m.part("ground")
    m.box(-10, -2, -12, 90, 2, 24, "grass", cell=B)
    m.part("wall")
    rnd = random.Random(61)
    for row in range(3):
        off = (row % 2) * 4
        for i in range(7):
            m.box(4 + off + i * 9, row * 7, -4, 8, 6, 8, rnd.choice(["stone", "stonepale", "stonedeep"]))
    lamp_post(m, 74, 0, 0)
    m.write("props/card_wall.vox")
    scene("card.delve_wall.scene", [
        "# Drystone Wall: stones laid without mortar on the night meadow, a lampstone by it.",
        "size card", "camera px 15 turn 18 pitch 18 ss 2", "origin 0.16 0.78",
        "sky #14305c #3d7ba0 horizon 0.7 stars",
        "point 74.5 9 0.5 #8ff0c0 30 strength 1.3",
        "object ../props/card_wall.vox keyline creases"])

    m = Model("card_lamp", "A lampstone set down on the cave floor, moss glowing round it, still water behind.")
    m.part("ground")
    m.box(-20, -6, -30, 120, 6, 40, "cave", cell=B)
    m.carve(40, -2, -30, 60, 2, 20)
    m.box(40, -3, -30, 60, 1, 20, "water")
    for (x, z) in [(10, 0), (16, -6), (22, 4), (-4, -8), (60, 4)]:
        m.box(x, 0, z, 3, 1, 3, "moss")
    m.part("lamp")
    m.box(14, 0, -4, 10, 5, 10, "cavegrey", cell=B)
    m.box(16, 5, -2, 6, 8, 6, "lampstone")
    m.box(18, 13, 0, 2, 2, 2, "lampstone")
    m.write("props/card_lamp.vox")
    scene("card.delve_lamp.scene", [
        "# Lampstone: set down on the cave floor, it lights what the dark hides.",
        "size card", "camera px 16 turn 20 pitch 18 ss 2", "origin 0.24 0.8",
        "sky #123a4a #1f6a74 horizon 0.8",
        "point 19 10 1 #8ff0c0 50 strength 1.6",
        "object ../props/card_lamp.vox keyline creases"])

    m = Model("card_chisel", "A roots-metal chisel laid on violet stone under the stone sky's ore-stars.")
    m.part("ground")
    m.box(-20, -8, -30, 120, 8, 40, "vstone", cell=B)
    for x in range(-20, 100, 16):
        m.paint(x, -1, -30, 8, 1, 40, "vstonedeep")
    m.part("chisel")
    m.box(20, 0, 0, 22, 3, 3, "wood")
    m.box(42, 0, 0, 14, 3, 3, "rootmetal")
    m.box(56, 0, 1, 3, 2, 1, "rootmetal")
    m.box(14, 0, -1, 6, 4, 5, "irondeep")
    m.write("props/card_chisel.vox")
    scene("card.delve_chisel.scene", [
        "# Chisel: a roots-metal edge on violet stone, the stone sky's ore glinting.",
        "size card", "camera px 15 turn 22 pitch 26 ss 2", "origin 0.12 0.62",
        "sky #3a2e78 #5a4a9a horizon 0.9 stars",
        "point 46 6 3 #b8f0e0 24 strength 0.9",
        "object ../props/card_chisel.vox keyline creases"])


# ---------------------------------------------------------------------------------------------------------------
# relics: cut-outs, no sky


def relics():
    m = Model("relic_keystone", "The keystone: a wedge of pale stone with an ore-gold inlay, the piece that shuts his door.")
    m.part("stone")
    for i in range(10):
        w = 14 + i
        m.box(-w // 2, i * 2, -6, w, 2, 12, "stonepale", cell=4)
    m.box(-3, 6, 6, 6, 8, 1, "starg")
    m.box(-1, 8, 7, 2, 4, 1, "starw")
    m.write("props/relic_keystone.vox")
    scene("relic.keystone.scene", ["# The keystone.", "size square", "camera px 30 turn 28 pitch 18 ss 2", "origin 0.5 0.78",
                                   "object ../props/relic_keystone.vox keyline creases"])

    m = Model("relic_horn", "A horn-blower's horn: a curled horn of grey stone with gold bands.")
    m.part("horn")
    pts = [(0, 0, 4.5), (5, 1, 4.2), (10, 3, 3.8), (14, 7, 3.4), (16, 12, 3), (15, 16, 2.6), (12, 19, 2.2), (8, 20, 2), (5, 18, 1.8)]
    for i, (x, y, r) in enumerate(pts):
        m.ball(x, y, 0, r, r, r, "kstone" if i % 3 else "trim")
    m.ball(-3, -1, 0, 4.8, 4.8, 4.8, "kstonedeep")
    m.carve(-8, -6, -6, 3, 10, 12)
    m.write("props/relic_horn.vox")
    scene("relic.horn.scene", ["# A horn-blower's horn.", "size square", "camera px 26 turn 20 pitch 14 ss 2", "origin 0.45 0.66",
                               "object ../props/relic_horn.vox keyline creases"])


# ---------------------------------------------------------------------------------------------------------------
# panels: the intro's first picture, and Act 1's close


def panels():
    rnd = random.Random(71)
    m = Model("intro_meadow", "Morning: a green meadow, a river, woods, a hill with a hole in its top and a crag standing in it.")
    m.part("ground")
    m.box(-80, -40, -160, 360, 40, 220, "soil", cell=B)
    m.box(-80, -2, -160, 360, 2, 220, "grassday", cell=B)
    tufts(m, rnd, -80, 280, -158, 60, 0, ["grassday2", "grassday2", "flower", "flower2"], 700)
    m.carve(-80, -3, -40, 360, 3, 14)
    m.box(-80, -4, -40, 360, 1, 14, "water")
    m.part("hill")
    m.ball(170, 0, -120, 46, 40, 26, "grassday")
    m.ball(170, -2, -120, 47, 38, 27, "stonepale")
    m.carve(162, 34, -132, 16, 14, 24)
    m.ball(170, 38, -120, 6, 9, 6, "stonedeep")
    m.box(166, 46, -122, 8, 3, 4, "stone")
    m.part("woods")
    for _ in range(26):
        tree(m, rnd.randrange(-80, 110), rnd.randrange(-150, -90), 0, rnd.randint(6, 9), rnd.uniform(5, 8), "leafday")
    m.write("props/intro_meadow.vox")
    scene("panel.intro_meadow.scene", [
        "# The intro's first picture: you, alone, with nothing in your hands; the hill with the crag in its hole.",
        "size plate", "camera px 5.6 turn 0 pitch 12 ss 2", "origin 0.1 0.7",
        "sky #5fb0e8 #d0eef6 horizon 0.5",
        "object ../props/intro_meadow.vox creases fog #c8e6f2 80 200 0.5",
        "object ../figures/player.vox pose idle at 60 0 40 scale 1 keyline"])

    m = Model("rubble", "Act 1's close: the Great Tor fallen into blocks round a hole that goes on down into the dark.")
    m.part("ground")
    m.box(-60, -40, -80, 240, 40, 100, "stone", cell=B)
    m.box(-60, -2, -80, 240, 2, 100, "grass", cell=B)
    m.carve(30, -40, -40, 40, 40, 36)
    m.box(30, -40, -40, 40, 2, 36, "stonedeep")
    m.box(30, -38, -40, 40, 30, 1, "stonedeep", cell=B)
    veins(m, rnd, 32, 68, -36, -8, -39, "lampstone", 4, (1, 2))
    m.part("blocks")
    for _ in range(26):
        x, z = rnd.randrange(-50, 160), rnd.randrange(-70, 10)
        if 26 < x < 72 and -44 < z < 0:
            continue
        s = rnd.choice([6, 8, 8, 10])
        m.box(x, 0, z, s, s, s, rnd.choice(["rstone", "rstonedeep", "rstone", "lichen"]), cell=s)
    m.write("props/rubble.vox")
    scene("panel.rubble.scene", [
        "# Act 1's close: the Great Tor falls apart into blocks; under where it stood, the hole goes on into the dark.",
        "size plate", "camera px 10 turn 12 pitch 26 ss 2", "origin 0.02 0.62",
        "sky #14305c #3d7ba0 horizon 0.45 moon 0.84 0.12 26 #e6f0ff stars",
        "point 50 -20 -20 #8ff0c0 40 strength 1.0",
        "object ../props/rubble.vox creases",
        "object ../figures/player.vox pose idle at 80 0 6 scale 1 keyline face left"])


if __name__ == "__main__":
    meadow_stage()
    meadow_far()
    caves_stage()
    country_stage()
    fight_scenes()
    run_layer()
    house()
    cards()
    relics()
    panels()
    print("written under", OUT)
