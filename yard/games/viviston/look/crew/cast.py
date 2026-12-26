"""All cut figures beside each other: large on a page's paper, 60 dots high, and as black outlines. python3 cast.py [names]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
C = Path(__file__).resolve().parent
have = sorted((C / "cut/whole").glob("*.png")); names = sys.argv[1:] or [p.stem for p in have]
ims = {n: Image.open(C / "cut/whole" / f"{n}.png") for n in names}
def row(high, black, ground, wide=1800, gap=14):
    rows, x = [[]], gap
    for n, im in ims.items():
        s = im.resize((max(1, round(im.width * high / im.height)), high), Image.LANCZOS)
        if black: s = Image.merge("RGBA", [Image.new("L", s.size, 20)] * 3 + [s.getchannel("A")])
        if x + s.width + gap > wide: rows.append([]); x = gap
        rows[-1].append((n, s, x)); x += s.width + gap
    out = Image.new("RGB", (wide, len(rows) * (high + 22) + gap), ground); d = ImageDraw.Draw(out)
    for i, r in enumerate(rows):
        for n, s, x in r: out.paste(s, (x, gap + i * (high + 22)), s); d.text((x, gap + i * (high + 22) + high + 4), n, fill=(120, 110, 100))
    return out
parts = [row(420, False, (241, 230, 207)), row(60, False, (241, 230, 207)), row(60, True, (241, 230, 207)), row(120, True, (255, 255, 255))]
s = Image.new("RGB", (1800, sum(p.height for p in parts)), "white"); y = 0
for p in parts: s.paste(p, (0, y)); y += p.height
s.save(C / "shots/cast.png"); print(s.size)
