"""Lays out a film (film.mjs, play.mjs with FILM=1): one sheet of pictures for each mark, FOLDER/sheets/000.jpg and on. Needs Pillow.

    python scripts/table/lead/sheet.py FOLDER [FIRST MARK] [LAST MARK]

From just before the mark to the next one (3 s at most), pictures in which nothing moved left out, each with its time after the mark and the sounds
that begin before the next picture. Prints a line a mark: how many pictures differ, and what is heard at how many ms, NOTHING where it is silent.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

BEFORE, LONG, HEARD, APART, COLUMNS = 80, 3000, 8000, 70, 5  # ms; a script of the page lets go of a sound seconds after the pictures stand


def main(folder: Path, first: int = 0, last: int = 10**6) -> None:
    film = json.loads((folder / "film.json").read_text())
    marks, font = film["marks"], ImageFont.load_default(13)
    (folder / "sheets").mkdir(exist_ok=True)
    for i, mark in enumerate(marks[: last + 1]):
        if i < first:
            continue
        began = mark["ms"]
        next_one = marks[i + 1]["ms"] if i + 1 < len(marks) else began + HEARD
        end = min(next_one, began + LONG)
        heard = [s for s in film["sounds"] if not s["name"].startswith("music ") and began - BEFORE <= s["ms"] < min(next_one, began + HEARD)]
        differ: list[tuple[int, Image.Image]] = []
        before, small = -(10**9), None
        for ms, name in film["frames"]:
            if not began - BEFORE <= ms < end or ms - before < APART:
                continue
            picture = Image.open(folder / name).convert("RGB")
            now = picture.resize((picture.width // 6, picture.height // 6)).convert("L")
            if small is None or now.size != small.size or ImageChops.difference(now, small).getextrema()[1] >= 14:
                differ.append((ms, picture))
                before, small = ms, now
        print(f"{i:3} {began / 1000:7.2f} s  {mark['say'][:70]:70} {len(differ)} pictures differ; heard: {', '.join(f'{s['name']}@{s['ms'] - began}' for s in heard) or 'NOTHING'}")
        if not differ:
            continue
        differ = differ[: COLUMNS * 6]
        size = differ[0][1].size
        w = 340 if size[0] > size[1] else 190
        h = round(size[1] * w / size[0])
        sheet = Image.new("RGB", (COLUMNS * (w + 6), -(-len(differ) // COLUMNS) * (h + 38) + 24), "white")
        draw = ImageDraw.Draw(sheet)
        draw.text((4, 4), f"{i}  {mark['say']}", fill="black", font=font)
        for k, (ms, picture) in enumerate(differ):
            x, y = (k % COLUMNS) * (w + 6), 24 + (k // COLUMNS) * (h + 38)
            until = differ[k + 1][0] if k + 1 < len(differ) else end
            sheet.paste(picture.resize((w, h)), (x, y))
            draw.text((x + 2, y + h + 2), f"{ms - began} ms", fill="black", font=font)
            draw.text((x + 2, y + h + 18), " ".join(s["name"] for s in heard if ms <= s["ms"] < until or (k == 0 and s["ms"] < ms))[:48], fill="#b00020", font=font)
        sheet.save(folder / "sheets" / f"{i:03}.jpg", quality=78)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]), *map(int, sys.argv[2:4]))
