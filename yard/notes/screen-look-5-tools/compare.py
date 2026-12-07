# Diffs each frame's gfx photograph with a fresh one (reshoot.sh): mean absolute difference over the stage area
# (y 40 to 640), so a stale or mis-scaled canvas in either stands out. Usage: python3 compare.py <reshoot dir>
import os, sys
from PIL import Image, ImageChops, ImageStat
Y = os.path.dirname(os.path.abspath(__file__)) + "/../.."
G = f"{Y}/packages/client/gfx/out/shots/"
rows = []
for f in sorted(os.listdir(sys.argv[1])):
    a, b = f"{G}{f}", f"{sys.argv[1]}/{f}"
    if not os.path.exists(a): continue
    x = Image.open(a).convert("L").crop((0, 40, 1440, 640)); y = Image.open(b).convert("L").crop((0, 40, 1440, 640))
    rows.append((ImageStat.Stat(ImageChops.difference(x, y)).mean[0], f))
rows.sort(reverse=True)
for d, f in rows[:25]: print(f"{d:6.2f} {f}")
print(len(rows), "compared")
