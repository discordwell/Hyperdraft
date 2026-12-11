#!/usr/bin/env python3
"""The intro's second and third pictures (story section 8, T7 r9), as props in this built folder, in the manner of
art-runs/yard-delve/style/voxel/compose/world.py's panels, whose pieces this imports and does not change: the same
valley as panel.intro_meadow, at dusk and at night. Their scenes (scenes/panel.intro_dusk.scene,
scenes/panel.intro_night.scene) are written by hand, because they stand the cast in the place.

  python3 yard/games/delve/art/built/voxel/props/intro_panels.py     write props/panel_dusk.vox and props/panel_night.vox
"""
import importlib.util
import random
import sys
from pathlib import Path

sys.dont_write_bytecode = True  # leave no cache beside world.py, which is the style stage's

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[6]
spec = importlib.util.spec_from_file_location("world", ROOT / "art-runs/yard-delve/style/voxel/compose/world.py")
world = importlib.util.module_from_spec(spec)
spec.loader.exec_module(world)
Model, BLOCK, tree, lampstone = world.Model, world.BLOCK, world.tree, world.lampstone
BUILT = HERE.parent

# The hill of panel.intro_meadow: blocks bx 18..39 deep from bz -27 to -21, its peak at bx 28, the hole in its top.
HILL_X = range(18, 40)
HILL_Z = range(-27, -20)
HOLE_X = (27, 28, 29)
HOLE_Z = (-25, -24, -23)


def hill_h(bx, shelf=False):
    """The hill's height in blocks at bx; at night the crag has broken a shelf off the top where it got up (bx 30 to 32)."""
    if shelf and 30 <= bx <= 32:
        return 8
    return max(0, int(10 - abs(bx - 28) * 0.9))


HOURS = {
    "dusk": {"turf": ("turf", "turfdeep"), "lit": "turflit", "hill": "hillstone", "leaf": ("leaf", "leafdeep"), "water": "water"},
    "night": {"turf": ("nturf", "nturfdeep"), "lit": "nturflit", "hill": "nhill", "leaf": ("nleaf", "nleafdeep"), "water": "lake"},
}


def valley(m, hour, rnd, hole_depth, shelf=False):
    """The valley of the first picture: the meadow and its river, the woods behind, the hill with the hole on top."""
    c = HOURS[hour]
    m.part("ground")
    for bx in range(-6, 62):
        for bz in range(-30, 6):
            river = bz in (-13, -14) or (bz == -12 and bx % 5 == 0)
            m.block(bx, -1, bz, c["water"] if river else (c["turf"][0] if (bx * 3 + bz) % 4 else c["turf"][1]))
    for i in range(320):
        m.box(rnd.randrange(-36, 360), 0, rnd.randrange(-178, -2), 1, 1, 1, c["lit"] if i % 4 else ("flower" if i % 8 else "flowerrose"))
    m.part("hill")
    for bx in HILL_X:
        h = hill_h(bx, shelf)
        for bz in HILL_Z:
            for by in range(0, h):
                if bx in HOLE_X and bz in HOLE_Z and by >= h - hole_depth:
                    continue
                m.block(bx, by, bz, c["turf"][0] if by == h - 1 else c["hill"])
    if hole_depth > 1:
        # the hole's walls inside, in shade: where the crag stood
        for bx in HOLE_X:
            for bz in HOLE_Z:
                m.block(bx, hill_h(bx, shelf) - hole_depth - 1, bz, "hollow")
    m.part("woods")
    for i in range(11):
        tree(m, -30 + i * 12 + rnd.randrange(0, 5), -150 + (i % 3) * 8, 9 + (i % 4) * 2, leaf=c["leaf"][0], deep=c["leaf"][1], r=6)


def house(m):
    """The house dug into the hill's foot: a stone front of three blocks with a door, a roof slab, a lampstone by it."""
    m.part("house")
    for bx in range(20, 23):
        for by in range(0, 2):
            m.block(bx, by, -20, "housestone" if (bx + by) % 3 else "housestonedeep")
    m.box(20 * BLOCK - 2, 2 * BLOCK, -21 * BLOCK, 3 * BLOCK + 4, 2, 2 * BLOCK + 2, "roofslab")
    m.box(21 * BLOCK - 2, 0, -19 * BLOCK, 10, 11, 1, "doordeep")
    m.box(21 * BLOCK - 1, 0, -19 * BLOCK + 1, 8, 10, 1, "door")
    m.box(21 * BLOCK + 5, 5, -19 * BLOCK + 2, 1, 2, 1, "oregold")
    lampstone(m, 23 * BLOCK + 2, 0, -19 * BLOCK + 2)


def felled_tree(m):
    """The tree Wren felled for her door: its stump, the log, and its crown lying on the grass."""
    m.part("felled")
    m.box(100, 0, -104, 5, 4, 5, "trunk")
    m.box(100, 4, -104, 5, 1, 5, "ash")
    m.box(76, 0, -98, 22, 4, 4, "trunk")
    m.box(97, 0, -98, 1, 4, 4, "ash")
    m.ball(70, 3.5, -96, 7, 3.5, 6, "leaf")
    m.ball(68, 5, -95, 5, 2.5, 4.5, "leafdeep")
    m.box(84, 4, -97, 1, 3, 1, "trunk")  # a branch left on the log


def dusk():
    rnd = random.Random(11)
    m = Model("panel_dusk", "The intro's second picture: dusk in the same valley. A felled tree, the door Wren has put in the foot of the hill with a lampstone lit beside it; the crag still stands in the hole on top.")
    valley(m, "dusk", rnd, 1)
    m.part("crag")
    m.box(27 * BLOCK + 2, 8 * BLOCK, -25 * BLOCK + 2, 15, 16, 13, "slatepale")
    m.box(27 * BLOCK + 5, 8 * BLOCK + 16, -25 * BLOCK + 4, 8, 6, 8, "slatepale")
    house(m)
    felled_tree(m)
    return m


def night():
    rnd = random.Random(11)
    m = Model("panel_night", "The intro's third picture: night in the same valley. The hole on top of the hill is open where the crag stood, and a shelf is broken off beside it where the crag got up; the door and its lampstone at the hill's foot, the felled tree by them.")
    valley(m, "night", rnd, 3, shelf=True)
    house(m)
    felled_tree(m)
    return m


def main():
    out = {
        "props/panel_dusk.vox": dusk().text(),
        "props/panel_night.vox": night().text(),
    }
    for rel, text in out.items():
        p = BUILT / rel
        p.write_text(text)
        print("wrote", rel, len(text.splitlines()), "lines")
    return 0


if __name__ == "__main__":
    sys.exit(main())
