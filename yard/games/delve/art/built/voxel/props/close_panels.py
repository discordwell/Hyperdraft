#!/usr/bin/env python3
"""The acts' closing pictures (story section 8; LN47, the owner 2026-12-10: "each act's end gets a picture"), as props in
this built folder, from the pieces of props/intro_panels.py and art-runs/yard-delve/style/voxel/compose/world.py, which
this imports and does not change. Act 2's close is panel.the_door (world.py). Their scenes (scenes/panel.rubble.scene,
scenes/panel.the_last_block.scene) are written by hand, because they stand the cast in the place.

  python3 yard/games/delve/art/built/voxel/props/close_panels.py     write props/panel_rubble.vox and props/roof_course.vox
"""
import importlib.util
import random
import sys
from pathlib import Path

sys.dont_write_bytecode = True  # leave no cache beside the files this reads

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("intro_panels", HERE / "intro_panels.py")
intro = importlib.util.module_from_spec(spec)
spec.loader.exec_module(intro)
Model, BLOCK = intro.Model, intro.BLOCK
BUILT = HERE.parent

# The Great Tor's stone, as its model colours it, so the heap reads as the Tor come apart.
RUBBLE = ["hillstone", "slatepale", "slate", "slatedeep", "hillstone", "slatepale"]


def rubble():
    """Act 1's close: the morning after the Great Tor. The same valley and hill as the intro, the shelf broken off where
    it got up, the hole on top open all the way down, and the Tor's blocks heaped round it and tumbled down the slope."""
    rnd = random.Random(23)
    m = Model("panel_rubble", "Act 1's close: the morning after the Great Tor. The intro's valley and hill; the hole on top open all the way down into the dark where the Tor stood, and its blocks heaped round the hole and tumbled down the hill's slope.")
    # the hole the Tor stood in, wider now it has come out of it: five blocks by three, open all the way down
    intro.HOLE_X, intro.HOLE_Z = (26, 27, 28, 29, 30), (-25, -24, -23)
    intro.valley(m, "dusk", rnd, 10, shelf=True)
    m.part("hole")
    # its walls are the dark rock under the hill, and its floor, a block under the meadow's own ground, the dark
    for bx in range(25, 32):
        for bz in range(-26, -21):
            inside = bx in intro.HOLE_X and bz in intro.HOLE_Z
            if inside:
                m.block(bx, -1, bz, "hollow")
                continue
            for by in range(0, intro.hill_h(bx, True) - 1):
                m.block(bx, by, bz, "shutstone")
    # far down, the caves' moss glows faintly
    m.box(28 * BLOCK + 1, -BLOCK + 6, -24 * BLOCK + 1, 2, 1, 2, "mossdim")
    m.box(27 * BLOCK + 3, -BLOCK + 6, -23 * BLOCK + 2, 1, 1, 1, "mossdim")
    m.part("rubble")
    # the Tor's blocks: loose cubes of its stone, a voxel or two off the grid, heaped by the hole and down the slope
    for i in range(34):
        bx = rnd.choice([23, 24, 25, 31, 32, 33, 34])
        bz = rnd.choice([-27, -26, -22, -21, -20, -19])
        h = intro.hill_h(bx, True) if bz >= -27 and bz <= -21 else 0
        y = h * BLOCK + rnd.randrange(0, 2) * 4
        s = rnd.choice([4, 5, 5, 6])
        m.box(bx * BLOCK + rnd.randrange(-2, 3), y, bz * BLOCK + rnd.randrange(-2, 3), s, s, s, RUBBLE[i % len(RUBBLE)])
    # a few blocks rolled down to the meadow at the hill's foot
    for i in range(9):
        x = rnd.randrange(30, 44) * BLOCK + rnd.randrange(0, 6)
        z = rnd.randrange(-20, -15) * BLOCK
        m.box(x, 0, z, 5, 5, 5, RUBBLE[(i + 2) % len(RUBBLE)])
    intro.house(m)
    intro.felled_tree(m)
    return m


def roof_course():
    """Act 3's ending: the last course of blocks laid on the house's roof (props/home.vox), the last block just set."""
    m = Model("roof_course", "The last course on the house's roof: cut blocks along the roof slab of props/home.vox, the last one just set at its end.")
    m.part("course")
    for i, x in enumerate(range(28, 70, BLOCK)):
        m.box(x, 22, -44, BLOCK, BLOCK, 8, "housestone" if i % 3 else "housestonedeep")
    m.part("last")
    m.box(70, 22, -44, 4, BLOCK, 8, "slatepale")
    m.box(70, 28, -44, 4, 1, 8, "beard")  # a line of mortar still wet along its top
    return m


def main():
    out = {
        "props/panel_rubble.vox": rubble().text(),
        "props/roof_course.vox": roof_course().text(),
    }
    for rel, text in out.items():
        p = BUILT / rel
        p.write_text(text)
        print("wrote", rel, len(text.splitlines()), "lines")
    return 0


if __name__ == "__main__":
    sys.exit(main())
