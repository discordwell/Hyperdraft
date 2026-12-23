"""strip.py <film dir> <mark> <from> <to> <n> <width> out: n pictures evenly over that time."""
import json, sys
from PIL import Image, ImageDraw
d, mark, a, b, n, w, out = sys.argv[1], int(sys.argv[2]), *map(int, sys.argv[3:7]), sys.argv[7]
F = json.load(open(f"{d}/film.json")); m = F["marks"][mark]; fr = [(t - m["ms"], f) for t, f in F["frames"]]
want = [a + (b - a) * i / (n - 1) for i in range(n)]; pick = [min(fr, key=lambda x: abs(x[0] - t)) for t in want]
im = Image.open(f"{d}/{pick[0][1]}"); h = round(w * im.height / im.width); cols = max(1, 2000 // (w + 4)); rows = -(-n // cols)
S = Image.new("RGB", (cols * (w + 4), rows * (h + 16)), "white"); D = ImageDraw.Draw(S)
for k, (t, f) in enumerate(pick):
    X, Y = (k % cols) * (w + 4), (k // cols) * (h + 16); S.paste(Image.open(f"{d}/{f}").convert("RGB").resize((w, h)), (X, Y + 14)); D.text((X + 2, Y), f"{t:.0f}", fill="black")
S.save(out); print(m["say"])
