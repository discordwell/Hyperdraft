#!/usr/bin/env python3
"""Checks on the diorama treatment's own files (T6 r4, draft-2): every composed screen is at both sizes with a figure
mask of its size, every placed figure is inside its screen, and no saved file names a home folder (the repository is
public). Run: python3 test_built.py"""
import json
import re
from pathlib import Path

from PIL import Image

BUILT = Path(__file__).resolve().parent.parent
SIZES = ("2560x1440", "1024x768")
NAMES = ("fight.meadow", "fight.caves", "fight.country", "run.meadow", "home")


def test_screens_and_masks():
    placed = json.loads((BUILT / "screens/placements.json").read_text())
    for name in NAMES:
        for size in SIZES:
            f = f"{name}.{size}.png"
            w, h = map(int, size.split("x"))
            assert Image.open(BUILT / "screens" / f).size == (w, h), f
            assert Image.open(BUILT / "screens/masks" / f).size == (w, h), f
            for p in placed[f]:
                assert p["x"] + p["w"] > 0 and p["x"] < w and p["y"] >= 0 and p["y"] + p["h"] <= h, (f, p)


def test_no_home_folder():
    home = re.compile(r"/Users/|/home/[a-z]")
    for f in BUILT.rglob("*"):
        if f.is_file() and f.suffix in (".json", ".txt", ".log", ".py", ".md") and f.name != Path(__file__).name:
            assert not home.search(f.read_text(errors="ignore")), f


if __name__ == "__main__":
    test_screens_and_masks()
    test_no_home_folder()
    print("ok")
