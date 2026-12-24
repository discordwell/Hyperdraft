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
# The two were painted the wrong way round: everywhere else he has the left end and she the right one (a marker, 12-24). They change places, each turned to the other
# side, so that they still look up at the house over the piano. Outlines in tenths of a px, from a corner of each: the upper half down to 114 (his) or 54 (hers), then the lower.
HIM = [(350,85),(400,60),(455,70),(500,100),(540,165),(575,240),(560,300),(520,360),(440,385),(400,400),(430,440),(470,465),(530,490),(570,520),(640,590),(700,640),(745,680),(800,740),(840,805),(810,870),(750,960),(680,1020),(640,1060),(610,1100),(585,1105),(600,1140),(620,1240),(640,1440),(670,1620),(700,1840),(725,2010),(748,2040),(745,2115),(690,2140),(690,2200),(715,2250),(755,2355),(740,2395),(640,2402),(540,2375),(540,2410),(500,2438),(160,2440),(130,2405),(140,2340),(200,2320),(260,2320),(320,2270),(390,2260),(380,2180),(300,2175),(270,2140),(280,2040),(250,1840),(225,1590),(205,1340),(205,1140),(190,1100),(190,1050),(130,960),(70,870),(62,830),(80,760),(72,720),(90,660),(130,600),(170,520),(210,480),(270,455),(300,445),(290,380),(250,330),(190,300),(175,260),(200,215),(240,200),(232,160),(240,130),(280,130),(300,160),(330,135),(390,130)]
THROUGH = [(556,722),(615,750),(640,800),(700,806),(705,830),(640,950),(590,1010),(548,995),(552,880)]
HER = [(300,90),(350,92),(410,95),(440,70),(480,60),(500,85),(515,115),(560,130),(585,180),(572,300),(600,330),(640,380),(690,430),(740,520),(768,600),(778,700),(765,790),(750,940),(725,1060),(710,1240),(660,1390),(625,1520),(615,1590),(570,1635),(620,1690),(650,1720),(660,1770),(640,1825),(560,1838),(300,1838),(270,1790),(200,1780),(180,1755),(205,1690),(225,1635),(160,1600),(150,1550),(175,1500),(180,1390),(200,1190),(180,1040),(195,920),(225,870),(150,830),(70,760),(50,700),(70,630),(105,590),(110,560),(190,450),(260,400),(300,385),(270,355),(230,378),(170,375),(150,310),(155,260),(190,235),(215,235),(220,180),(250,120)]
def cut(x, y, outline, hole=()):
    w, h = 90, 250
    m = Image.new("L", (w * 10, h * 10), 0)
    d = ImageDraw.Draw(m)
    d.polygon(outline, fill=255)
    if hole: d.polygon(hole, fill=0)
    m = m.filter(ImageFilter.GaussianBlur(4)).resize((w, h), Image.LANCZOS)
    return painted.crop((x, y, x + w, y + h)).transpose(Image.FLIP_LEFT_RIGHT), m.transpose(Image.FLIP_LEFT_RIGHT)
painted = Image.fromarray(out.clip(0, 255).astype("uint8"))
him, her = cut(1026, 626, HIM, THROUGH), cut(606, 686, HER)
def clears(ys, left, right, ends=None):
    """The wall and the ground where somebody stood: each row goes over from what is beside him at the left to what is at the right. `ends`: his shadow does, there, at once."""
    for y in range(*ys):
        l, r = left(y), right
        a_, b_ = out[y, l - 2:l + 1].mean(axis=0), out[y, r:r + 3].mean(axis=0)
        for x in range(l + 1, r):
            t = (x - l) / (r - l) if ends is None or y < 846 else float(x > ends)
            out[y, x] = a_ * (1 - t) + b_ * t + 0.8 * (px[652 + y % 48, 978 + x % 44] - smooth[652 + y % 48, 978 + x % 44])
clears((627, 658), lambda y: 648, 690)  # What hangs down there would be in his face.
clears((690, 872), lambda y: 604, 686)
clears((630, 872), lambda y: 1030 if y < 728 else 1036, 1112, 1070)
a = Image.fromarray(out.clip(0, 255).astype("uint8"))
a.paste(him[0], (602, 626), him[1])
a.paste(her[0], (1025, 686), her[1])
a.save(HERE / "bg.house.webp", quality=72, method=6)  # Whoever presses waits for it (client/begins.tsx): at 86 it was 341 KB.
print(a.size, (HERE / "bg.house.webp").stat().st_size, sign.crop(box).size)
