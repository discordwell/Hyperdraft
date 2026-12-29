"""Where each figure is, from its crown down: two of the vast face each other and their pictures overlap, a card let go beside the one belongs to the one
whose wing is there, and between somebody's legs the wall behind is touched and not he (a new player, 2026-12-29).
Run it after ``figures.py`` and ``feet.py``; it reads the baked figures and writes ``edge`` into ``figures.json``: for each of ``ROWS`` rows its
pieces, from and to in hundredths of the width. Gaps and pieces too thin for a finger are left out.

    python scripts/kindling/edges.py
"""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

FIGURES = Path(__file__).resolve().parents[2] / "frontend/src/table/games/kindling/figures"
ROWS, THIN = 24, 5


def edge(alpha: Image.Image) -> list[list[int]]:
    """A row is [from, to, from, to, ...]."""
    paper = alpha.point(lambda a: 255 * (a > 110)).resize((100, ROWS), Image.Resampling.BOX).point(lambda a: 255 * (a > 100))
    out: list[list[int]] = []
    for y in range(ROWS):
        row: list[int] = []
        for x in range(100):
            if not paper.getpixel((x, y)):
                continue
            if row and x - row[-1] < THIN:
                row[-1] = x + 1
            else:
                row += [x, x + 1]
        pairs = [(a, b) for a, b in zip(row[::2], row[1::2]) if b - a >= THIN]
        out.append([n for pair in pairs for n in pair] or [50, 50])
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
