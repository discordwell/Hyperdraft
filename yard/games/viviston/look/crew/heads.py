"""python3 heads.py grid id,id,...    shots/grid.png: each figure's head, with lines every 0.05 of the figure's WIDTH (x from the left, y from the top)
python3 heads.py show id,id,...    shots/heads.png: the round window and the mouth that marks.json gives each
python3 heads.py table             the lines for client/heads.ts and the width to height of each for figures.ts
marks.json: {id: [x of the face, y of the eyes, y of the mouth, how wide the window is]}, all in widths of the figure."""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

C = Path(__file__).resolve().parent
WHOLE = C / "cut/whole"
marks = json.loads((C / "marks.json").read_text()) if (C / "marks.json").exists() else {}
mode, ids = sys.argv[1], (sys.argv[2].split(",") if len(sys.argv) > 2 else sorted(marks))

def head(id):
    """The game's own three numbers: the middle of the window lies so that the mouth is 0.24 of it below (figures.ts, stands)."""
    x, eyes, mouth, wide = marks[id]
    return round(x, 3), round(mouth - 0.24 * wide, 3), round(wide, 3)

if mode == "grid":
    tiles = []
    for id in ids:
        im = Image.open(WHOLE / f"{id}.png"); w = im.width
        g = Image.new("RGB", im.size, (241, 230, 207)); g.paste(im, (0, 0), im)
        high = min(im.height, round(im.height * (0.42 if im.height > 1.3 * w else 0.62))); g = g.crop((0, 0, w, high))
        k = 640 / w; g = g.resize((640, round(high * k)), Image.LANCZOS); d = ImageDraw.Draw(g)
        for i in range(1, 60):
            p = round(i * 0.05 * 640); c = (220, 40, 40) if i % 2 == 0 else (120, 160, 220)
            d.line([(p, 0), (p, g.height)], fill=c); d.line([(0, p), (640, p)], fill=c)
            if i % 2 == 0: d.text((p + 2, 2), f"{i * 0.05:.1f}", fill=(0, 0, 0)); d.text((2, p + 1), f"{i * 0.05:.1f}", fill=(0, 0, 0))
        d.text((300, 14), id, fill=(200, 0, 0)); tiles.append(g)
    s = Image.new("RGB", (650 * min(3, len(tiles)), max(t.height for t in tiles) * ((len(tiles) + 2) // 3) + 10), "white"); h = max(t.height for t in tiles)
    for i, t in enumerate(tiles): s.paste(t, (i % 3 * 650, i // 3 * h))
    s.save(C / "shots/grid.png"); print(s.size)
elif mode == "show":
    s = Image.new("RGB", (8 * 200, ((len(ids) + 7) // 8) * 225), "white"); d = ImageDraw.Draw(s)
    for i, id in enumerate(ids):
        im = Image.open(WHOLE / f"{id}.png"); g = Image.new("RGB", (im.width * 3, im.height + im.width * 2), (241, 230, 207)); g.paste(im, (im.width, im.width), im)
        x, y, wide = head(id); w = im.width; r = wide * w / 2; cx, cy = w + x * w, w + y * w
        t = g.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r))).resize((190, 190), Image.LANCZOS)
        px, py = i % 8 * 200, i // 8 * 225; s.paste(t, (px, py)); m = py + 95 + 0.24 * 190
        d.ellipse([px, py, px + 190, py + 190], outline=(200, 40, 40)); d.line([(px + 60, m), (px + 130, m)], fill=(220, 0, 0)); d.text((px + 4, py + 194), id, fill=(0, 0, 0))
    s.save(C / "shots/heads.png"); print(s.size)
else:
    print(", ".join(f"{id}: [{', '.join(f'{v:g}' for v in head(id))}]" for id in ids))
    print(", ".join(f"{p.stem}: {Image.open(p).width / Image.open(p).height:.2f}" for p in sorted(WHOLE.glob("*.png"))))
