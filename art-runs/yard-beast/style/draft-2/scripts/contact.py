"""Contact sheets for looking: every picture of a group on a mid-grey checker, labelled.

  python3 contact.py <out.png> <file> [<file> ...]      files relative to the treatment's folder
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent.parent


def tile(p, side=420):
    im = Image.open(HERE / p).convert("RGBA")
    im.thumbnail((side, side))
    bg = Image.new("RGBA", (side, side + 22), (150, 150, 150, 255))
    d = ImageDraw.Draw(bg)
    for y in range(0, side, 30):
        for x in range(0, side, 30):
            if (x // 30 + y // 30) % 2:
                d.rectangle((x, y, x + 29, y + 29), fill=(175, 175, 175, 255))
    bg.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    d.rectangle((0, side, side, side + 22), fill=(255, 255, 255, 255))
    d.text((4, side + 4), Path(p).name, fill=(0, 0, 0, 255))
    return bg


def main(out, files):
    tiles = [tile(f) for f in files]
    cols = min(4, len(tiles))
    rows = (len(tiles) + cols - 1) // cols
    w, h = tiles[0].size
    sheet = Image.new("RGB", (cols * w, rows * h), "white")
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * w, (i // cols) * h), t)
    sheet.save(HERE / out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
