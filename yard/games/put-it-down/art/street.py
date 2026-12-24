# The street before the house, for the first seconds of a run (client/begins.tsx): the whole tower from its foot, without the sign on the lift, and the sign by itself, which swings.
# python3 games/put-it-down/art/street.py, from yard/. The painting is art-runs/yard-put-it-down/world/stage/title-cdcdf25e.png (its foot is bg.start.webp).
import pathlib
import numpy
from PIL import Image, ImageDraw, ImageFilter
HERE = pathlib.Path(__file__).parent
SRC = HERE.parents[3] / "art-runs/yard-put-it-down/world/stage/title-cdcdf25e.png"
OX, OY, K = 180, 600, 4  # The outlines are told in a piece of it, four times as large.
SIGN = [(345, 418), (632, 370), (650, 553), (612, 564), (400, 602), (362, 607), (355, 560)]
STRING = [(376, 430), (511, 236), (612, 386)]
a = Image.open(SRC).convert("RGB")
piece = a.crop((OX, OY, OX + 260, OY + 260)).resize((260 * K, 260 * K), Image.LANCZOS)
mask = Image.new("L", piece.size, 0)
d = ImageDraw.Draw(mask)
d.polygon(SIGN, fill=255)
d.line(STRING, fill=255, width=13, joint="curve")
d.ellipse((501, 228, 523, 262), fill=255)
sign = piece.copy()
sign.putalpha(mask.filter(ImageFilter.GaussianBlur(1.6)))
box = (330, 220, 666, 620)
sign.crop(box).save(HERE / "street.sign.webp", quality=90)
# Behind it the two doors, from what is seen of them under the shade of the lintel and below it. The gap between them leans.
px = numpy.asarray(a).astype(float)
out = px.copy()
TOP, FOOT, LEFT, RIGHT, LEANS = 663, 764, 258, 350, -83 / 770
def row(ys, x):
    line = px[ys[0]:ys[1]].mean(axis=0)
    # The nail and the string are not taken along.
    if ys[0] < 700 and 297 < x < 314 and not 304 < x + 2 < 308: x -= 14
    i = int(x); return line[i] * (1 - (x - i)) + line[i + 1] * (x - i)
smooth = numpy.asarray(a.filter(ImageFilter.GaussianBlur(5))).astype(float)
for y in range(TOP, FOOT):
    t = (y - TOP) / (FOOT - TOP)
    for x in range(LEFT, RIGHT):
        g = y + 106 if y < 686 else min(836, y + 82)
        side = min(1, (x - LEFT) / 5, (RIGHT - 1 - x) / 5)
        # The grain of a piece of the left door that nothing hangs before.
        fill = row((TOP, TOP + 2), x - LEANS * (y - TOP)) * (1 - t) + row((FOOT, FOOT + 3), x - LEANS * (y - FOOT)) * t + 0.8 * (px[g, 236 + x % 42] - smooth[g, 236 + x % 42])
        out[y, x] = px[y, x] * (1 - side) + fill * side
a = Image.fromarray(out.clip(0, 255).astype("uint8"))
a.save(HERE / "bg.house.webp", quality=86, method=6)
print(a.size, (HERE / "bg.house.webp").stat().st_size, sign.crop(box).size)
