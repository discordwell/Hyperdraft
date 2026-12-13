"""Compose the five Malachite Grade boards and their visible figure masks."""
from functools import lru_cache
from pathlib import Path
from random import Random

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent
WIDTH = 1200
SIZES = [(1024, 768), (2560, 1440)]
PAPER, INK = "#e4e1d0", "#243b32"
MINT, LINE, BONE = "#a9d7ad", "#749284", "#f0eddb"
SIGNS = ("Fight", "Hard fight", "Pick-up", "Unknown", "Find", "Water", "Shop")
ACTS = ("The Low Country", "The Steerworks", "Over the Moon")
CARD_NAMES = ("Coal Shovel", "Steam Hammer", "Salvage Crew")
FONTS = Path("/System/Library/Fonts/Supplemental")


@lru_cache
def font(size, face):
    names = {"serif": "Georgia.ttf", "plain": "Arial.ttf", "bold": "Arial Bold.ttf",
             "condensed": "DIN Condensed Bold.ttf"}
    try:
        return ImageFont.truetype(str(FONTS / names[face]), size)
    except OSError:
        return ImageFont.load_default(size=size)


def label(draw, xy, s, size, fill=BONE, face="plain", anchor="lm"):
    draw.text(xy, s, font=font(size, face), fill=fill, anchor=anchor)


@lru_cache
def picture(name, matted):
    choices = [ROOT / "mattes" / f"{name}.png"] if matted else []
    choices.append(ROOT / "pictures" / f"{name}.png")
    for path in choices:
        if path.is_file():
            with Image.open(path) as source:
                return source.convert("RGBA")
    return None


def art(im, name, box, *, sprite=False, contain=False, alpha=None, bottom=False, fill=False, flip=False):
    source = picture(name, sprite)
    if source is None or (sprite and source.getchannel("A").getextrema()[0] == 255):
        return None
    x, y, w, h = map(round, box)
    if sprite:
        bounds = source.getchannel("A").point(lambda a: 255 if a > 88 else 0).getbbox()
        if bounds is None:
            return None
        source = source.crop(bounds)
    if flip:
        source = ImageOps.mirror(source)
    if contain or sprite:
        thumb = ImageOps.contain(source, (w, h), Image.Resampling.LANCZOS)
        x += (w - thumb.width) // 2
        y += (h - thumb.height) if bottom else (h - thumb.height) // 2
    elif fill:
        thumb = source.resize((w, h), Image.Resampling.LANCZOS)
    else:
        thumb = ImageOps.fit(source, (w, h), Image.Resampling.LANCZOS)
    layer_alpha = thumb.getchannel("A")
    im.paste(thumb, (x, y), layer_alpha)
    if alpha is not None:
        hit = Image.new("L", im.size)
        hit.paste(layer_alpha, (x, y))
        alpha.paste(ImageChops.lighter(alpha, hit))
    return (x, y, x + thumb.width, y + thumb.height)


def rgba(im, paint, blur=0):
    layer = Image.new("RGBA", im.size)
    paint(ImageDraw.Draw(layer))
    if blur:
        layer = layer.filter(ImageFilter.GaussianBlur(blur))
    im.paste(layer, (0, 0), layer)


def gradient(height, stops):
    column = Image.new("RGB", (1, height))
    for (start, a), (end, b) in zip(stops, stops[1:]):
        for i in range(start, min(height, end + 1)):
            f = (i - start) / max(end - start, 1)
            column.putpixel((0, i), tuple(round(aa + (bb - aa) * f) for aa, bb in zip(a, b)))
    return column.resize((WIDTH, height))


def terrain(act, height, rail):
    # Quiet sky and colored bounce behind the dark train, with fine work kept at the grade.
    colors = [
        ((89, 82, 107), (130, 122, 146), (191, 207, 175), (115, 156, 116), (53, 102, 67)),
        ((76, 98, 111), (119, 148, 149), (190, 213, 194), (112, 155, 119), (53, 102, 67)),
        ((82, 79, 105), (125, 117, 141), (202, 187, 178), (111, 150, 112), (42, 88, 57)),
    ][act - 1]
    im = gradient(height, list(zip((0, rail - 290, rail - 130, rail + 40, height - 1), colors)))
    d = ImageDraw.Draw(im)
    rng = Random(140 + act)
    def upper_air(p):
        a = (190, 169, 190, 34) if act != 2 else (196, 216, 210, 31)
        p.polygon([(0, rail-346), (437, rail-368), (1021, rail-424), (1200, rail-409),
                   (1200, rail-369), (752, rail-331), (189, rail-323), (0, rail-305)], a)
        p.polygon([(318, rail-311), (785, rail-320), (1200, rail-348),
                   (1200, rail-322), (857, rail-280), (580, rail-284)], a)
    rgba(im, upper_air, 22)

    if act == 1:
        d.polygon([(0, rail-351), (40, rail-339), (88, rail-340), (126, rail-314),
                   (149, rail-273), (197, rail-223), (301, rail-192), (0, rail-176)], "#8c829a")
        d.polygon([(0, rail-332), (70, rail-333), (112, rail-311), (141, rail-273),
                   (88, rail-294), (0, rail-298)], "#a294a5")
        d.polygon([(0, rail-239), (90, rail-217), (251, rail-222), (372, rail-193),
                   (538, rail-201), (738, rail-177), (873, rail-207), (1020, rail-196),
                   (1101, rail-219), (1200, rail-215), (1200, rail-111), (0, rail-111)], "#9992a1")
        d.polygon([(0, rail-164), (151, rail-142), (312, rail-151), (432, rail-131),
                   (570, rail-144), (680, rail-125), (950, rail-150), (1200, rail-127),
                   (1200, rail-46), (0, rail-52)], "#9db399")
        for x in range(-10, 1200, 77):
            y = rail - 136 + x // 53
            d.line((x, y-14, x, y+11), "#747780", width=2)
        d.line((0, rail-138, 1200, rail-115), "#83838a", width=2)
        for x in (95, 520, 801, 1124):
            d.ellipse((x-8, rail-121, x+8, rail-118), "#8191ab")
            d.line((x, rail-119, x+2, rail-128), "#bbcaff", width=2)
    elif act == 2:
        for x, w, rise in [(6, 152, 120), (141, 124, 93), (266, 223, 91),
                           (516, 265, 112), (827, 147, 74), (970, 230, 122)]:
            y = rail - rise - 58
            d.polygon([(x, rail-77), (x, y), (x+w//2, y-26), (x+w, y),
                       (x+w, rail-77)], "#859b9f")
            for dx in (w//5, 3*w//5):
                top = y - rng.randrange(22, 104)
                d.rectangle((x+dx, top, x+dx+15, y+11), "#738a94")
                d.line((x+dx-3, top, x+dx+18, top), "#6d8590", width=5)
            d.rectangle((x+13, rail-103, x+32, rail-95), "#d8e3e4")
        d.line((733, rail-163, 733, rail-343, 1030, rail-290), "#75838a", width=8)
        d.line((733, rail-343, 891, rail-290, 1030, rail-290), "#75838a", width=5)
        d.line((931, rail-287, 931, rail-217), "#7d8b8f", width=3)

        def steam(p):
            for x, y, w in [(14, rail-327, 420), (374, rail-262, 417), (789, rail-289, 381)]:
                p.ellipse((x, y, x+w, y+36), fill=(226, 236, 226, 109))
                p.ellipse((x+25, y+18, x+w, y+63), fill=(228, 237, 230, 58))
        rgba(im, steam, 18)
        d.line((0, rail-67, WIDTH, rail-78), "#859b94", width=3)
    else:
        d.polygon([(0, rail-212), (137, rail-192), (214, rail-218), (377, rail-201),
                   (512, rail-217), (672, rail-197), (810, rail-230), (931, rail-193),
                   (1061, rail-218), (1200, rail-207), (1200, rail-88), (0, rail-96)], "#a097b1")
        d.line((455, rail-216, 512, rail-217, 672, rail-197, 810, rail-230,
                931, rail-193, 1061, rail-218, 1200, rail-207), "#e8d8b3", width=3)
        d.polygon([(0, rail-91), (158, rail-115), (352, rail-64), (456, rail+20),
                   (610, rail+156), (0, rail+156)], "#7a808a")
        d.polygon([(1200, rail-117), (1074, rail-101), (974, rail-54), (905, rail+114),
                   (772, rail+195), (1200, rail+195)], "#80758d")
        d.ellipse((576, rail+13, 1200, rail+637), "#acc37d")
        d.arc((586, rail+23, 1190, rail+627), 189, 350, "#d8df9e", width=3)
        for y in range(rail+70, height):
            q = min(1, (y-rail-70)/205)
            row = Image.new("RGB", (WIDTH, 1), "#3f7450")
            im.paste(row, (0, y), Image.new("L", row.size, round(q*205)))

    def haze(p):
        light = [(186, 200, 175, 47), (220, 232, 226, 59), (203, 207, 177, 40)][act-1]
        for x, y, w in [(-82, rail-146, 670), (526, rail-164, 740), (220, rail-109, 530)]:
            p.polygon([(x, y+32), (x+w//3, y+5), (x+w, y), (x+w//2, y+32),
                       (x+w//7, y+51)], fill=light)
    rgba(im, haze, 16)

    # Motion is read in long strokes parallel to the grade, with the strongest edges on the rail.
    if act < 3:
        rgba(im, lambda p: p.polygon([(0, rail-32), (246, rail-81), (466, rail-60),
                                    (704, rail-86), (887, rail-58), (1200, rail-44),
                                    (1200, rail+165), (0, rail+145)], fill=(170, 188, 158, 150)), 12)
    for _ in range(46):
        x = rng.randrange(WIDTH)
        y = rail + rng.randrange(-19, 66)
        d.line((x, y, x + rng.randrange(8, 44), y), ("#96ad94", "#89a297", "#99a88c")[act-1])
    return im


def track(im, rail, act):
    d = ImageDraw.Draw(im)
    if act == 3:
        for x in range(18, WIDTH, 110):
            d.line((x, rail+15, x+55, rail+130, x+110, rail+15), "#334d40", width=10)
            d.line((x+55, rail+19, x+55, rail+146), "#3e5748", width=11)
        d.rectangle((0, rail+9, WIDTH, rail+20), "#31493f")
        for x, y in [(115, 23), (530, 22), (885, 28), (1010, 16)]:
            d.line((x-5, rail+y+10, x, rail+y, x+3, rail+y+7, x+9, rail+y-8),
                   "#e9c087", width=4)
            d.line((x-2, rail+y+7, x+4, rail+y+2), "#fff0bd", width=2)
    for x in range(-20, WIDTH, 41):
        d.polygon([(x, rail-2), (x+20, rail-2), (x+13, rail+12), (x-8, rail+12)], "#526658")
    d.rectangle((0, rail, WIDTH, rail+5), "#324e46")
    d.line((0, rail-1, WIDTH, rail-1), "#d2d9c4", width=2)
    d.line((0, rail+12, WIDTH, rail+12), "#859c89", width=2)


def glyph(d, cx, cy, name, color, size=18):
    def pts(*pairs):
        return [(cx + x * size / 18, cy + y * size / 18) for x, y in pairs]

    def lines(pairs, width=2):
        d.line(pts(*pairs), fill=color, width=max(1, round(width * size / 18)), joint="curve")

    def polygon(pairs):
        d.polygon(pts(*pairs), fill=color)

    if name == "Fight":
        lines([(-6, -6), (6, 6)], 3)
        lines([(-6, 6), (6, -6)], 3)
    elif name == "Hard fight":
        lines([(-6, 8), (-6, -8)])
        polygon([(-5, -8), (8, -6), (-5, 0)])
    elif name == "Pick-up":
        lines([(0, -5), (0, 8)])
        polygon([(-7, -6), (4, -6), (8, -2), (4, 2), (-7, 2)])
    elif name == "Unknown":
        label(d, (cx, cy), "?", size, color, "bold", "mm")
    elif name == "Find":
        lines([(-9, 7), (-3, 1), (9, 1)])
        lines([(-7, -5), (9, -5), (9, 0), (-7, 0), (-7, -5)])
    elif name == "Water":
        polygon([(-7, -7), (7, -7), (7, 0), (0, 4), (-7, 0)])
        lines([(-4, 2), (-5, 8)])
        lines([(4, 2), (5, 8)])
    elif name == "Shop":
        lines([(-8, 4), (8, 4)])
        lines([(-5, 7), (-3, 7)])
        lines([(3, 7), (5, 7)])
        lines([(0, 4), (0, -5), (-6, -7), (7, -5)])
    elif name == "heat":
        polygon([(0, -9), (7, 1), (4, 8), (-4, 8), (-7, 1), (-3, -2), (-2, 1)])
    elif name in {"ahead", "aboard", "alongside"}:
        coords = {
            "ahead": [(-7, 0), (6, 0), (1, -5), (6, 0), (1, 5)],
            "aboard": [(-7, 5), (1, 5), (1, -6), (-3, -2), (1, -6), (5, -2)],
            "alongside": [(-7, -3), (7, -3), (3, -7), (7, -3), (-7, 5), (7, 5)],
        }
        lines(coords[name])
    elif name == "energy":
        d.arc(pts((-8, -7), (8, 9)), 172, 368, fill=color, width=max(1, size//8))
        lines([(-8, 2), (-8, 5), (8, 5), (8, 2)])
        lines([(0, 2), (4, -3)])
    elif name == "switch":
        lines([(-7, 7), (7, 7)], 3)
        lines([(-3, 7), (4, -4)], 3)
        d.ellipse(pts((0, -8), (8, -1)), fill=color)
    elif name == "wheel":
        d.ellipse(pts((-8, -8), (8, 8)), outline=color, width=max(1, size//9))
        lines([(0, -6), (0, 6)])
        lines([(-5, -3), (5, 3)])
        lines([(-5, 3), (5, -3)])
    elif name == "scrip":
        lines([(-8, -5), (8, -5), (8, 5), (-8, 5), (-8, -5)])
        lines([(-3, 0), (3, 0)])
    elif name == "stamp":
        lines([(-6, -7), (0, -3), (6, -7)])
        lines([(0, -3), (0, 2)])
        lines([(-5, 7), (5, 7)])


def flat(d, xy, color="#294539", stroke=LINE):
    d.rectangle(xy, fill=color, outline=stroke)


def plate(d, x, y, hp, maximum, *, foe=False, block=0, status=""):
    w = 181
    flat(d, (x, y, x+w, y+32))
    offset = 10
    if block:
        d.polygon([(x+7, y+7), (x+25, y+7), (x+25, y+19), (x+16, y+27), (x+7, y+19)], "#b1c6d3")
        label(d, (x+16, y+16), str(block), 13, INK, "bold", "mm")
        offset = 32
    label(d, (x+offset, y+17), f"{hp}/{maximum}", 19, BONE, "condensed")
    x_bar = x + offset + 46
    d.rectangle((x_bar, y+13, x+w-11, y+20), "#18362d")
    end = x_bar + round((w-11 - (x_bar-x)) * hp / maximum)
    d.rectangle((x_bar, y+13, end, y+20), "#dcb4bf" if foe else "#a9d7ad")
    if status:
        flat(d, (x, y+34, x+40, y+57), "#ced8bd", "#ced8bd")
        glyph(d, x+12, y+45, status, INK, 15)
        label(d, (x+31, y+45), "2", 14, INK, "bold", "mm")


def intent(d, x, y, verb, count, target=""):
    w = 67 if not target else 140
    flat(d, (x-w//2, y, x+w//2, y+32), "#e0c8d0", "#e0c8d0")
    glyph(d, x-w//2+17, y+16, verb, "#55374b")
    label(d, (x-w//2+34, y+17), str(count), 19, "#392b3a", "condensed")
    if target:
        label(d, (x-w//2+54, y+17), target, 13, "#392b3a", "bold")


def card(im, x, y, i):
    d = ImageDraw.Draw(im)
    w, h = 136, 166
    p = ["coal", "hammer", "salvage"][i]
    edge = ["#9cb4a0", "#c2b3d1", "#d3d3ac"][i]
    flat(d, (x, y, x+w, y+h), PAPER, edge)
    d.rectangle((x+4, y+4, x+w-4, y+h-4), outline=INK)
    art(im, f"card-{p}", (x+8, y+34, w-15, 94))
    d.line((x+8, y+130, x+w-8, y+130), INK, width=1)
    d.ellipse((x+11, y+9, x+32, y+30), fill=INK)
    label(d, (x+22, y+20), ["1", "2", "1"][i], 15, BONE, "bold", "mm")
    for tick in range(i+1):
        u = x+w-16-tick*10
        d.polygon([(u, y+15), (u+3, y+20), (u, y+25), (u-3, y+20)], INK)
    label(d, (x+w//2, y+148), CARD_NAMES[i], 15, INK, "bold", "mm")


def title(d, act):
    d.line((39, 40, 123, 40), MINT, width=2)
    label(d, (39, 57), f"ACT {('I', 'II', 'III')[act-1]}", 19, MINT, "condensed")
    label(d, (37, 94), ACTS[act-1], 39, BONE, "serif")


def fight(act, height):
    rail = height - 289
    im = terrain(act, height, rail)
    mask = Image.new("L", im.size)
    d = ImageDraw.Draw(im)
    track(im, rail, act)
    title(d, act)
    glyph(d, 1095, 57, "scrip", BONE)
    label(d, (1112, 57), "18", 17, BONE, "bold")
    label(d, (1158, 84), "Herd 4", 16, BONE, "bold", "rm")
    # Train faces right. The caboose end is on the left in every layout.
    tail = "caboose" if act == 3 and picture("carriage-caboose", True) else "bare"
    cars = (tail, "salvage", "hammer", "coal")
    rear = None
    for i, car_name in enumerate(cars):
        x = 62 + i * 130
        body = art(im, f"carriage-{car_name}", (x, rail-123, 139, 123),
                   sprite=True, alpha=mask, bottom=True)
        if i == 0:
            rear = body
    pose = ["idle", "attack", "idle"][act-1]
    engine = art(im, f"engine-{pose}", (573, rail-178, 358, 178), sprite=True, alpha=mask, bottom=True)
    if not engine and pose != "idle":
        engine = art(im, "engine-idle", (573, rail-178, 358, 178), sprite=True, alpha=mask, bottom=True)
    if engine:
        ex, ey, er, eb = engine
        ew, eh = er-ex, eb-ey
        stack = ex + ew*.866
        rgba(im, lambda p: p.polygon([(stack+3, ey-2), (stack-22, ey-15),
                                    (stack-92, ey-23), (stack-169, ey-47),
                                    (stack-247, ey-51), (stack-193, ey-32),
                                    (stack-96, ey-11), (stack-19, ey-6)],
                                   fill=(211, 219, 201, 128)), 8)
        if act == 1:
            art(im, "fitting-bell", (ex+ew*.58, ey+eh*.16, 24, 24), sprite=True, alpha=mask)
        else:
            art(im, "fitting-headlamp", (ex+ew*.8, ey+eh*.21, 24, 24), sprite=True, alpha=mask)
        for x, y, length in [(823, rail-8, 12), (863, rail-15, 16), (777, rail-13, 7), (873, rail-6, 10)]:
            d.line((x-length, y+3, x, y), "#ecebc3", width=2)
    if act == 1:
        enemy = art(im, "heelers-idle", (951, rail-106, 192, 122), sprite=True, alpha=mask, bottom=True)
        if enemy:
            intent(d, 1046, enemy[1]-45, "alongside", 8, "Rear car")
            plate(d, 956, rail+28, 26, 32, foe=True, status="wheel")
    elif act == 2:
        enemy = art(im, "slag-run-idle", (956, rail-119, 157, 119), sprite=True, alpha=mask, bottom=True)
        if enemy:
            intent(d, 1036, enemy[1]-45, "ahead", 12, "Track")
            plate(d, 947, rail+28, 28, 36, foe=True, status="heat")
    else:
        roof = rear[1]+4 if rear else rail-34
        enemy = art(im, "coyotes-idle", (71, roof-77, 119, 77), sprite=True, alpha=mask, bottom=True)
        if enemy:
            intent(d, 131, enemy[1]-42, "aboard", 6, "Rear car")
            plate(d, 51, rail+28, 21, 24, foe=True, status="wheel")
        rider_height = engine[3] - engine[1] if engine else 118
        rider = art(im, "devil-rider", (922, rail+16-rider_height, 248, rider_height),
                    sprite=True, alpha=mask, bottom=True, flip=True)
        if rider:
            intent(d, 1046, rider[1]-43, "alongside", 12, "Engine")
            plate(d, 959, rail+28, 60, 72, foe=True, status="wheel")
    if picture("carriage-hammer", True):
        # Current activation uses a frame under the selected body. The next coupling is kept in the same lane.
        d.line((329, rail+19, 445, rail+19), "#ebdfad", width=3)
        d.line((329, rail+14, 329, rail+19), "#ebdfad", width=2)
        d.line((445, rail+14, 445, rail+19), "#ebdfad", width=2)
    if engine:
        plate(d, 655, rail+28, 46, 58, block=5, status="wheel")
    # The hand shares the board, with a low ledge at the controls and no scene text.
    y = height - 183
    for n, index in enumerate([0, 1, 2, 0, 1]):
        card(im, 241+n*144, y, index)
    flat(d, (39, y+65, 175, y+121), "#d5dfbd", "#d5dfbd")
    glyph(d, 65, y+91, "energy", INK, 21)
    label(d, (86, y+82), "Energy", 14, INK, "bold")
    label(d, (86, y+101), "3/3", 20, INK, "condensed")
    flat(d, (39, y+127, 175, y+158), "#365547")
    glyph(d, 64, y+143, "heat", "#f0ddac", 15)
    label(d, (85, y+144), "Heat 2", 14, BONE, "bold")
    flat(d, (1014, y+65, 1164, y+121), "#d5dfbd", "#d5dfbd")
    glyph(d, 1039, y+93, "switch", INK, 19)
    label(d, (1056, y+93), "End turn", 17, INK, "bold")
    return im, mask


def chart(width, height, mini=False):
    # One sheet, laid out to preserve the route's ascent as the available aspect ratio changes.
    im = Image.new("RGB", (width, height), "#ccd9bf")
    d = ImageDraw.Draw(im)
    sx, sy = width / 1020, height / 615

    def xy(x, y):
        return round(x*sx), round(y*sy)

    def path(points, color, weight):
        d.line([xy(*p) for p in points], fill=color, width=max(1, round(weight*sx)), joint="curve")

    def word(x, y, s, size, face="plain", anchor="lm", color=INK):
        label(d, xy(x, y), s, max(1, round(size*sx)), color, face, anchor)

    d.rectangle((xy(16, 15), xy(1004, 598)), outline="#667963", width=max(1, round(sx)))
    for inset in (29, 991):
        for y in (28, 586):
            x, py = xy(inset, y)
            r = max(1, round(4*sx))
            d.ellipse((x-r, py-r, x+r, py+r), fill="#7c876d")
    for j in range(5):
        path([(250, 446+j*21), (377, 412+j*20), (469, 395+j*20), (632, 457+j*16),
              (733, 418+j*18), (920, 425+j*16), (965, 412+j*14)], "#c0c8a7", 1)
        path([(295, 200+j*13), (472, 147+j*12), (620, 151+j*19), (750, 110+j*17),
              (928, 109+j*13)], "#c0c8a7", 1)
    word(48, 60, "THE DEVIL’S LINE", 21, "condensed")
    word(46, 101, "Over the Moon", 45, "serif")
    glyph(d, *xy(226, 62), "stamp", "#5d7866", max(1, round(18*sx)))
    path([(48, 134), (238, 134)], "#89957c", 1)
    for n, sign in enumerate(SIGNS):
        y = 187 + n * 30
        glyph(d, *xy(59, y), sign, INK, max(1, round(18*sx)))
        word(80, y, sign, 16)
    for n, (mark, name) in enumerate([("ahead", "Ahead"), ("alongside", "Alongside"), ("aboard", "Aboard")]):
        y = 419 + n*27
        glyph(d, *xy(59, y), mark, "#446458", max(1, round(16*sx)))
        word(80, y, name, 15)
    path([(48, 392), (170, 392)], "#9da78e", 1)
    path([(48, 515), (69, 515)], "#273b31", 5)
    word(80, 515, "Taken", 15)
    path([(48, 541), (69, 541)], "#427457", 3)
    word(80, 541, "Open", 15)
    x, y = xy(59, 566)
    r = max(1, round(6*sx))
    d.ellipse((x-r, y-r, x+r, y+r), fill="#a84c53")
    word(80, 566, "Closed", 15)

    start = (291, 549)
    rows = [
        [start], [(336, 516)], [(324, 463), (412, 490)], [(349, 410), (461, 452)],
        [(413, 360), (506, 404)], [(497, 351), (555, 432)], [(581, 332)],
        [(583, 264), (689, 357)], [(665, 215), (755, 316)],
        [(741, 212), (816, 274)], [(843, 193)], [(878, 151), (918, 195)], [(930, 109)],
    ]
    for a, b in zip(rows, rows[1:]):
        for j, origin in enumerate(a):
            options = b if len(a) == 1 or len(b) == 1 else [b[j]]
            for end in options:
                hinge = (end[0] - 29, origin[1] + (end[1] - origin[1])*0.53)
                path([origin, hinge, end], "#427457" if origin[0] >= 461 else "#a2aa8f", 2)
    path([start, (307, 528), (336, 516), (383, 502), (412, 490), (432, 470),
          (461, 452), (477, 426), (506, 404), (526, 419), (555, 432),
          (552, 379), (581, 332)], "#25392e", 6)

    signs = [
        [], ["Fight"], ["Pick-up", "Fight"], ["Unknown", "Shop"], ["Find", "Fight"],
        ["Hard fight", "Water"], ["Fight"], ["Pick-up", "Hard fight"],
        ["Fight", "Find"], ["Shop", "Fight"], ["Unknown"], ["Water", "Water"], [],
    ]
    for i, (row, tags) in enumerate(zip(rows, signs)):
        for j, (point, sign) in enumerate(zip(row, tags)):
            x, y = xy(*point)
            rr = max(2, round(11*sx))
            d.ellipse((x-rr, y-rr, x+rr, y+rr), fill="#e7e4c8", outline="#667e6c", width=max(1, round(sx)))
            glyph(d, x, y, sign, "#685447" if sign == "Hard fight" else INK, max(1, round(16*sx)))
            if sign in ("Fight", "Hard fight"):
                glyph(d, *xy(point[0]+19, point[1]+1), ("ahead", "alongside", "aboard")[(i+j)%3],
                      "#587c6b", max(1, round(13*sx)))
    for point in ((324, 463), (349, 410), (413, 360), (497, 351)):
        x, y = xy(*point)
        rr = max(2, round(7*sx))
        d.ellipse((x-rr, y-rr, x+rr, y+rr), fill="#a84c53", outline="#6b4446")
        d.line((x-rr//2, y, x+rr//2, y), fill=BONE, width=max(1, round(2*sx)))
    x, y = xy(581, 332)
    r = max(2, round(16*sx))
    d.ellipse((x-r, y-r, x+r, y+r), outline="#426f59", width=max(1, round(3*sx)))
    word(558, 320, "You are here", 15, "bold", "rm")
    x, y = xy(954, 420)
    d.polygon([xy(954, 404), xy(963, 423), xy(954, 420), xy(945, 423)], fill="#456959")
    word(954, 439, "UP", 13, "condensed", "mm")
    boss_mask = Image.new("L", im.size)
    if not mini:
        owner = art(im, "devil-rider", (*xy(822, 24), *xy(139, 88)),
                    sprite=True, alpha=boss_mask, bottom=True, flip=True)
        if owner:
            word(957, 132, "The Devil Himself", 16, "bold", "rm")
    return im, boss_mask


def cab(height, map_page):
    im = Image.new("RGB", (WIDTH, height), "#456b58")
    cabin = art(im, "cab-interior", (0, 0, WIDTH, height), fill=not map_page)
    mask = Image.new("L", im.size)
    if map_page:
        w, h = 1050, min(height - 94, 675)
        x, y = (WIDTH-w)//2, (height-h)//2
        paper, cut = chart(w, h)
        ImageDraw.Draw(im).rectangle((x-9, y-9, x+w+9, y+h+9), "#3d7355")
        im.paste(paper, (x, y))
        mask.paste(cut, (x, y))
    elif cabin:
        rgba(im, lambda p: p.ellipse((236, height*.43, 627, height+88),
                                    fill=(192, 217, 179, 162)), 69)
        paper, _ = chart(275, round(height*.19), mini=True)
        im.paste(paper, (70, round(height*.15)))
        art(im, "clinker", (350, height//2+18, 213, height//2-62), sprite=True, alpha=mask, bottom=True)
    return im, mask


def save(im, mask, key, size):
    out = ROOT / "screens" / f"{key}-{size[0]}x{size[1]}.png"
    out.parent.mkdir(exist_ok=True)
    (out.parent / "masks").mkdir(exist_ok=True)
    im.resize(size, Image.Resampling.LANCZOS).save(out)
    mask.resize(size, Image.Resampling.LANCZOS).point(lambda a: 255 if a > 127 else 0).save(out.parent / "masks" / out.name)


def contacts():
    pictures = sorted((ROOT / "pictures").glob("*.png"))
    if pictures:
        sheet = Image.new("RGB", (1200, ((len(pictures)+3)//4)*206), "#dedfcc")
        d = ImageDraw.Draw(sheet)
        for i, path in enumerate(pictures):
            x, y = (i%4)*300, (i//4)*206
            d.rectangle((x+8, y+8, x+291, y+174), fill="#9ba995")
            matted = (ROOT / "mattes" / path.name).is_file()
            art(sheet, path.stem, (x+12, y+12, 275, 158), contain=True, sprite=matted)
            label(d, (x+12, y+190), path.stem, 16, INK, "bold")
        sheet.save(ROOT / "contact-pictures.jpg", quality=91)
    strip = Image.new("RGB", (600, 88), "#aabfa3")
    d = ImageDraw.Draw(strip)
    for i, (car_name, name) in enumerate(zip(("bare", "coal", "hammer", "salvage"), ("Bare", *CARD_NAMES))):
        x = 18 + i*147
        d.line((x-4, 53, x+118, 53), "#426555", width=2)
        art(strip, f"carriage-{car_name}", (x, 15, 114, 38), sprite=True, bottom=True)
        label(d, (x+57, 72), name, 14, INK, "bold", "mm")
    strip.save(ROOT / "contact-carriages.png")
    for size_suffix, filename in (("1024x768", "contact-screens.jpg"),
                                  ("2560x1440", "contact-screens-large.jpg")):
        screens = sorted((ROOT / "screens").glob(f"*-{size_suffix}.png"))
        if not screens:
            continue
        thumb_height = 285 if size_suffix == "1024x768" else 216
        row_height = thumb_height + 33
        sheet = Image.new("RGB", (1200, ((len(screens)+2)//3)*row_height), "#dedfcc")
        d = ImageDraw.Draw(sheet)
        for i, path in enumerate(screens):
            x, y = (i%3)*400, (i//3)*row_height
            with Image.open(path) as source:
                sheet.paste(ImageOps.contain(source, (384, thumb_height), Image.Resampling.LANCZOS), (x+9, y+8))
            label(d, (x+12, y+thumb_height+18), path.stem, 15, INK, "bold")
        sheet.save(ROOT / filename, quality=92)


if __name__ == "__main__":
    for size in SIZES:
        height = round(WIDTH * size[1] / size[0])
        for act, place in enumerate(("low-country", "steerworks", "over-the-moon"), 1):
            save(*fight(act, height), f"fight-{place}", size)
        save(*cab(height, True), "run-chart", size)
        save(*cab(height, False), "home-cab", size)
    contacts()
