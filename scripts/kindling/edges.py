"""How far each figure reaches to either side, from its crown down: two of the vast face each other, their pictures overlap, and what is let go
beside the one belongs to the one whose wing is there; and past the head of one that can grow the wall behind it is touched (`Kin.tsx`).
Run it after ``figures.py`` and ``feet.py``; it reads the baked figures
and writes ``edge`` into ``figures.json``, from and to in hundredths of the width, for each of ``ROWS`` rows.

    python scripts/kindling/edges.py
"""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

FIGURES = Path(__file__).resolve().parents[2] / "frontend/src/table/games/kindling/figures"
ROWS = 16


def edge(alpha: Image.Image) -> list[list[int]]:
    w, h = alpha.size
    paper = alpha.point(lambda a: 255 * (a > 110))
    out: list[list[int]] = []
    for i in range(ROWS):
        box = paper.crop((0, h * i // ROWS, w, h * (i + 1) // ROWS)).getbbox()
        out.append([round(100 * box[0] / w), round(100 * box[2] / w)] if box else [50, 50])
    return out


def main() -> None:
    path = FIGURES / "figures.json"
    known = json.loads(path.read_text())
    for form, of in known.items():
        alpha = Image.open(FIGURES / f"{form}.webp").convert("RGBA").getchannel("A")
        of["edge"] = edge(alpha)
    path.write_text(json.dumps(known, separators=(",", ":")).replace('},"', '},\n"') + "\n")


if __name__ == "__main__":
    main()
