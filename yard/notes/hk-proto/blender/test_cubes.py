"""Checks on the .cubes format. Plain Python, no Blender:  python3 test_cubes.py

Each check has a plant (a broken model it must reject), and the two defects
found while building the prototype each have a regression test.
"""
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import cubes  # noqa: E402

PALETTE = "colour red #ff0000\ncolour blue #0000ff\n"


def model(text: str) -> cubes.Model:
    d = tempfile.mkdtemp()
    with open(os.path.join(d, "palette.cubes"), "w") as f:
        f.write(PALETTE)
    path = os.path.join(d, "m.cubes")
    with open(path, "w") as f:
        f.write("include palette\n" + text)
    return cubes.load(path)


def rejects(text: str, words: str) -> None:
    try:
        model(text)
    except cubes.ModelError as e:
        assert words in str(e), f"wrong error for plant: {e}"
        return
    raise AssertionError(f"plant was accepted: {text!r}")


def test_plants_are_rejected():
    rejects("part a\nbox 0 0 0 1 1 1 green\n", "unknown colour 'green'")
    rejects("part a parent nobody\nbox 0 0 0 1 1 1 red\n", "unknown parent 'nobody'")
    rejects("part a\nbox 0 0 0 1 1 1 red\npose p\n  b rot 0 0 9\n", "unknown part 'b'")
    rejects("box 0 0 0 1 1 1 red\n", "before any part")
    rejects("part a\nbox 0 0 0 0 1 1 red\n", "size must be positive")
    rejects("part a\nbox 0 0 0 1 1 1\n", "needs a colour")
    rejects("key G red\npart a\ngrid 4 at 0 0 0\n|GX\nend\n", "no key")
    rejects("key G red\npart a\ngrid 4 at 0 0 0\n|GG\n", "not closed")
    rejects("part a\nbox 0 0 0 1 1 1 red\nstand legs\n", "stand names unknown part")
    rejects("part a\npart a\n", "defined twice")
    rejects("part a parent b\npart b parent a\n", "parent cycle")
    rejects("frobnicate 1 2 3\n", "unknown statement")


def test_hex_colour_is_not_a_comment():
    # Regression: '#' started a comment anywhere, so 'colour x #2f74bb' lost its value.
    m = model("colour sky #2f74bb   # a comment after the colour\npart a\nbox 0 0 0 1 1 1 sky\n")
    assert m.colours["sky"].rgb == (0x2F / 255, 0x74 / 255, 0xBB / 255)


def test_mirror_keeps_grid_blocks():
    # Regression: mirror copied only box voxels, so a mirrored arm built from a grid was empty.
    m = model("key S red\npart armR pivot 0 0 4\ngrid 2 at 0 0 3 depth 1\n|S\n|S\nend\nmirror armR as armL\n")
    right = cubes._grid_voxels(m.parts["armR"], m)
    left = m.parts["armL"].vox
    assert len(right) == len(left) == 16
    assert {(x, y, -z - 1) for x, y, z in right} == set(left)


def test_pose_turns_about_the_pivot():
    m = model("part a pivot 0 0 0\nbox 0 0 0 1 1 1 red\npose up\n  a rot 0 0 90\n")
    (placed,) = cubes.place(m, "up", cubes.Xf.ident(), {})
    x, y, z = placed.xf.apply((1, 0, 0))
    assert abs(x) < 1e-9 and abs(y - 1) < 1e-9  # +x turns to +y: positive z turns counter-clockwise


def test_every_model_in_the_folder_loads():
    lib = cubes.load_library(os.path.join(HERE, "models"))
    assert {"miner", "beast", "boss", "ground", "card"} <= set(lib)
    for m in lib.values():
        for pose in m.poses:
            cubes.place(m, pose, cubes.Xf.ident(), lib)


if __name__ == "__main__":
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for t in tests:
        t()
        print("ok", t.__name__)
    print(f"{len(tests)} passed")
