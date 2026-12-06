"""Composite sprites over paper, ink and a spot colour, plus a 3x crop of an edge.

  python3 qc_sheet.py OUT.png SPRITE.png [SPRITE.png ...]
"""
import sys

from PIL import Image, ImageDraw

BGS = [(239, 228, 203), (15, 13, 12), (232, 147, 28), (143, 196, 58)]


def main(out, paths):
    tiles = []
    for p in paths:
        sp = Image.open(p).convert("RGBA")
        box = sp.getchannel("A").getbbox()
        sp = sp.crop(box)
        s = 520 / sp.height
        small = sp.resize((max(1, int(sp.width * s)), 520), Image.LANCZOS)
        row = Image.new("RGB", (len(BGS) * (small.width + 10) + 300, 540), (90, 90, 90))
        x = 0
        for bg in BGS:
            tile = Image.new("RGB", small.size, bg)
            tile.paste(small, (0, 0), small)
            row.paste(tile, (x, 10))
            x += small.width + 10
        # 3x crop around the topmost edge point (hat brim / head), on the ink background
        a = sp.getchannel("A")
        cx = sp.width // 2
        cy = next(y for y in range(sp.height) if a.getpixel((cx, y)) > 0) if any(
            a.getpixel((cx, y)) for y in range(sp.height)) else 0
        crop = sp.crop((cx - 50, max(0, cy - 20), cx + 50, max(0, cy - 20) + 170))
        crop = crop.resize((crop.width * 3, crop.height * 3), Image.NEAREST)
        t = Image.new("RGB", crop.size, BGS[2])
        t.paste(crop, (0, 0), crop)
        t = t.crop((0, 0, 300, 520))
        row.paste(t, (x, 10))
        ImageDraw.Draw(row).text((4, 524), p.split("/")[-1], fill=(255, 255, 255))
        tiles.append(row)
    W = max(t.width for t in tiles)
    sheet = Image.new("RGB", (W, sum(t.height for t in tiles)), (90, 90, 90))
    y = 0
    for t in tiles:
        sheet.paste(t, (0, y))
        y += t.height
    sheet.save(out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
