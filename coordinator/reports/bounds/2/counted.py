"""counted.py <tree>: every whole copy of a position adds one to COPIES of its core (only in the tree measured)."""
import sys
from pathlib import Path

COPY = {"hearthstone_core": '    def clone(self) -> "Game":\n', "kindling_core": '        s = State.__new__(State)\n',
        "minecraft_core": '    def copy(self) -> "World":\n', "cat_house": '    def copy(self) -> "House":\n'}
for name, at in COPY.items():
    f = Path(sys.argv[1]) / "src/engine" / f"{name}.py"
    text = f.read_text()
    assert text.count(at) == 1, (name, text.count(at))
    add = "        COPIES[0] += 1\n"
    head, rest = text.split(at)
    lines = rest.split("\n", 1)
    text = head + at + (add + rest)
    mark = "\nfrom __future__ import annotations\n"
    assert mark in text, name
    f.write_text(text.replace(mark, mark + "\nCOPIES: list = [0]\n", 1))
