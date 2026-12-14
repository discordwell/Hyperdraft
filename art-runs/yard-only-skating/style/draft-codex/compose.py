"""Compose Counterlight screens and alpha masks with Pillow.

Run from any directory with python3 -B. Raw paintings and tool-made mattes
are separate. The layout can be rendered while paintings are in progress.
"""
from functools import lru_cache
from math import hypot
from pathlib import Path
from random import Random

from PIL import Image, ImageChops, ImageColor, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent
WIDTH = 1600
SIZES = ((2560, 1440), (1024, 768))
INK = "#292d34"
GRAPHITE = "#35393e"
PAPER = "#e7e1b2"
SULFUR = "#d9d27b"
PALE = "#f6f3dc"
MUTED = "#bfc2ba"
DEBT = "#a692de"
LANCZOS = Image.Resampling.LANCZOS


@lru_cache
def font(size, face="regular"):
    choices = {
        "regular": ("Avenir Next.ttc", 5),
        "bold": ("Avenir Next.ttc", 2),
        "ink": ("Supplemental/Chalkboard.ttc", 0),
    }
    filename, index = choices[face]
    try:
        return ImageFont.truetype(f"/System/Library/Fonts/{filename}", size, index=index)
    except OSError:
        return ImageFont.load_default(size)


def type_at(draw, xy, text, size, fill=PALE, face="regular", anchor=None):
    draw.text(xy, text, font=font(size, face), fill=fill, anchor=anchor)


def gradient(size, stops):
    height = size[1]
    strip = Image.new("RGB", (1, height))
    rows = []
    points = [(int(y * (height - 1)), ImageColor.getrgb(color)) for y, color in stops]
    for (start, a), (end, b) in zip(points, points[1:]):
        for y in range(start, end):
            t = (y - start) / (end - start)
            rows.append(tuple(round(c + (d - c) * t) for c, d in zip(a, b)))
    strip.putdata(rows + [points[-1][1]])
    return strip.resize(size)


def grain(image, seed, amount=9):
    rng = Random(seed)
    w, h = image.size
    noise = Image.new("L", (w // 2, h // 2))
    noise.putdata([rng.randrange(32, 224) for _ in range(noise.width * noise.height)])
    noise = noise.resize(image.size, Image.Resampling.BILINEAR)
    channels = [Image.blend(image.getchannel(mode), noise, amount / 255) for mode in "RGB"]
    return Image.merge("RGB", channels)


def light(image, beam_list, radius):
    layer = Image.new("RGBA", image.size)
    brush = ImageDraw.Draw(layer)
    for points, color in beam_list:
        brush.polygon(points, fill=color)
    blurred = layer.filter(ImageFilter.GaussianBlur(radius))
    image.paste(blurred, mask=blurred.getchannel("A"))


def city(height, floor):
    im = gradient((WIDTH, height), [(0, "#4c5267"), (.30, "#798284"), (.58, "#b2b1a4"), (1, "#565b62")])
    d = ImageDraw.Draw(im)
    rng = Random(8)
    for x in range(-28, WIDTH + 120, 92):
        width = rng.randint(64, 154)
        y = rng.randint(135, 355)
        base = floor + rng.randint(-105, 10)
        d.polygon([(x, base), (x, y), (x + 21, y), (x + 29, y - 48),
                   (x + 39, y), (x + width, y + 15), (x + width, base)], fill=rng.choice(("#657076", "#727b80", "#858b86")))
        if x % 2 == 0:
            d.line((x + 49, y + 25, x + 49, base), fill="#92948a", width=5)
    # Gate piers and arch frame the flat midtone behind both figures.
    d.polygon([(0, 0), (402, 0), (278, 196), (239, floor + 35), (0, floor + 90)], fill="#54555d")
    d.polygon([(1600, 0), (1293, 0), (1370, 146), (1432, floor + 44), (1600, floor + 90)], fill="#51525c")
    d.line([(239, floor + 12), (271, 241), (306, 140), (402, 0)], fill="#a1a089", width=6)
    d.line([(1432, floor + 29), (1397, 282), (1363, 125), (1293, 0)], fill="#a49e87", width=5)
    for x, top in ((74, 226), (125, 210), (1461, 152), (1512, 127)):
        d.polygon([(x, top + 117), (x, top + 24), (x + 16, top), (x + 32, top + 24), (x + 32, top + 117)], fill="#777185")
        d.line((x + 16, top + 8, x + 16, top + 117), fill="#9a8da5", width=2)
    light(im, [
        ([(138, floor - 263), (1010, 15), (730, 12), (138, floor - 250)], (210, 225, 232, 86)),
        ([(1480, floor - 310), (623, 22), (835, 15), (1480, floor - 292)], (234, 233, 219, 111)),
        ([(274, 213), (239, floor), (365, floor + 19), (286, 211)], (229, 218, 136, 128)),
        ([(1355, 210), (1410, floor + 35), (1230, floor + 34), (1350, 205)], (227, 212, 121, 106)),
        ([(1037, floor - 420), (1242, floor - 389), (1354, floor - 30),
          (996, floor - 28)], (204, 204, 183, 108)),
    ], 34)
    d = ImageDraw.Draw(im)
    # Reflected sidelight lands in a broad, irregular patch on each wet pier.
    light(im, [
        ([(241, floor - 8), (256, floor - 202), (290, floor - 251),
          (301, floor - 34), (460, floor - 4)], (211, 198, 111, 155)),
        ([(1324, floor - 16), (1366, floor - 155), (1391, floor - 192),
          (1410, floor + 7), (1308, floor + 15)], (224, 213, 125, 130)),
    ], 11)
    d = ImageDraw.Draw(im)
    d.polygon([(0, floor), (445, floor - 14), (812, floor + 6), (1600, floor - 53),
               (1600, height), (0, height)], fill="#74767a")
    d.polygon([(0, floor + 78), (846, floor + 58), (1600, floor + 44),
               (1600, height), (0, height)], fill="#50525a")
    d.polygon([(176, floor + 62), (473, floor + 14), (734, floor + 11),
               (630, floor + 35), (347, floor + 65)], fill="#aaa369")
    for _ in range(31):
        x = rng.randrange(293, 701)
        y = floor + rng.randrange(15, 57)
        length = rng.randrange(3, 39)
        d.line((x, y, x + length, y - 1), fill=rng.choice(("#958f6b", "#817c68", "#b4a96a")), width=rng.choice((1, 1, 2)))
    d.polygon([(736, floor + 86), (1034, floor - 33), (1600, floor - 33),
               (1600, floor + 103)], fill="#5c5d67")
    for step in range(5):
        left, y = 745 + step * 62, floor + 59 - step * 23
        d.polygon([(left, y), (1600, y - 11), (1600, y + 4), (left - 27, y + 15)], fill="#878489")
        d.line((left, y, 1600, y - 11), fill="#acab9c", width=2)
    d.line([(116, floor + 49), (399, floor - 2), (680, floor - 2), (944, floor - 46)], fill="#373a43", width=9)
    d.line([(116, floor + 46), (399, floor - 5), (680, floor - 5), (944, floor - 49)], fill="#b3ac71", width=3)
    for x, ry in ((176, 38), (408, -2), (661, -2), (890, -37)):
        d.line((x, floor + ry, x, floor + ry + 42), fill="#52525b", width=5)
    return grain(im, 191)


def front(height, floor):
    im = gradient((WIDTH, height), [(0, "#626a72"), (.18, "#a8aeb1"), (.37, "#dbdcd7"), (.64, "#c7c8bf"), (1, "#7b7e7e")])
    d = ImageDraw.Draw(im)
    ridge = floor - 182
    d.polygon([(0, ridge), (204, ridge - 48), (339, ridge - 21), (543, ridge - 31),
               (788, ridge + 13), (1051, ridge - 43), (1347, ridge - 49), (1600, ridge - 24),
               (1600, floor), (0, floor)], fill="#a6a8a4")
    d.polygon([(0, ridge + 5), (216, ridge - 11), (340, ridge - 8), (678, ridge + 18),
               (615, ridge + 28), (213, ridge + 28), (0, ridge + 56)], fill="#81888b")
    d.line([(4, ridge + 5), (217, ridge - 10), (340, ridge - 7), (678, ridge + 18)], fill="#cdcfc9", width=4)
    d.polygon([(212, ridge + 18), (253, ridge + 15), (248, floor - 24), (210, floor - 22)], fill="#909390")
    d.polygon([(584, ridge + 20), (627, ridge + 24), (671, ridge + 25), (626, ridge + 48)], fill="#7c8384")
    light(im, [([(1209, 128), (1218, 136), (1160, 286), (1146, 285)], (255, 255, 244, 85))], 15)
    d = ImageDraw.Draw(im)
    d.line([(1192, 135), (1182, 158), (1163, 189)], fill="#eff1e9", width=3)
    d.ellipse((1170, 156, 1179, 165), fill="#fffdf0")
    for dx, dy in ((0, 0), (8, -5)):
        d.ellipse((1501 + dx, ridge + 28 + dy, 1506 + dx, ridge + 33 + dy), fill="#cc8156")
    d.polygon([(0, floor - 106), (203, floor - 37), (381, floor - 18), (632, floor + 2),
               (749, floor + 16), (980, floor - 31), (1117, floor - 54), (1245, floor - 49),
               (1445, floor - 18), (1600, floor - 22), (1600, height), (0, height)], fill="#b4b7af")
    d.polygon([(0, floor - 66), (211, floor + 5), (486, floor + 25), (711, floor + 31),
               (918, floor + 18), (1185, floor - 38), (1393, floor + 12), (1600, floor + 22),
               (1600, height), (0, height)], fill="#858b89")
    d.polygon([(0, floor + 12), (260, floor + 51), (696, floor + 68), (1283, floor + 25),
               (1600, floor + 87), (1600, height), (0, height)], fill="#696f72")
    d.line([(73, floor - 83), (203, floor - 37), (381, floor - 18), (632, floor + 2),
            (749, floor + 16), (980, floor - 31), (1117, floor - 54), (1245, floor - 49),
            (1445, floor - 18)], fill="#d9d9cd", width=4, joint="curve")
    d.arc((837, floor - 111, 1504, floor + 107), 13, 167, fill="#c7c9bc", width=6)
    d.arc((854, floor - 102, 1487, floor + 121), 16, 124, fill="#959c94", width=3)
    return grain(im, 23)


def dome(height, floor):
    im = gradient((WIDTH, height), [(0, "#637d91"), (.28, "#a3bbc3"), (.49, "#c9d4cd"), (1, "#c8c9bc")])
    d = ImageDraw.Draw(im)
    d.arc((-310, -312, 1910, floor + 305), 184, 356, fill="#dbe2d8", width=19)
    d.arc((-165, -208, 1765, floor + 285), 189, 351, fill="#bac9c7", width=4)
    for x, y, w in ((22, floor - 140, 242), (610, floor - 142, 210), (1347, floor - 158, 195)):
        d.polygon([(x, y), (x + w, y), (x + w + 48, y + 16), (x - 31, y + 16)], fill="#e2e0d1")
        d.polygon([(x - 31, y + 16), (x + w + 48, y + 16), (x + w + 41, y + 65), (x - 29, y + 66)], fill="#b9bdb3")
        d.rectangle((x + w - 2, y + 31, x + w + 26, y + 43), fill="#aa9966")
    d.polygon([(0, floor - 19), (239, floor - 30), (716, floor - 40), (1337, floor - 68),
               (1600, floor - 50), (1600, height), (0, height)], fill="#d1d0bf")
    bowl = (100, floor - 97, 1535, floor + 199)
    d.ellipse(bowl, fill="#aeb7b5", outline="#e7e6d5", width=7)
    d.ellipse((218, floor - 43, 1422, floor + 212), fill="#bfc7c1")
    d.ellipse((353, floor + 11, 1294, floor + 215), fill="#d3d4c3")
    d.arc(bowl, 184, 359, fill="#7b8584", width=4)
    d.arc((216, floor - 44, 1422, floor + 211), 15, 159, fill="#acb6ae", width=2)
    # Low exhibition ropes are outside the clear run between the figures.
    for x, y in ((79, floor - 80), (197, floor - 80), (1404, floor - 108), (1534, floor - 106)):
        d.line((x, y, x, y + 54), width=4, fill="#8e8057")
        d.ellipse((x - 5, y - 5, x + 5, y + 5), fill="#b5a877")
    d.arc((79, floor - 102, 197, floor - 55), 12, 168, fill="#7e5965", width=4)
    d.arc((1404, floor - 130, 1534, floor - 81), 12, 168, fill="#7e5965", width=4)
    d.line([(793, floor + 39), (805, floor + 44), (799, floor + 49),
            (829, floor + 52), (841, floor + 61)], fill=DEBT, width=4)
    d.line([(793, floor + 39), (805, floor + 44), (799, floor + 49),
            (829, floor + 52), (841, floor + 61)], fill="#463553", width=2)
    return grain(im, 84)


def glyph(d, name, x, y, s, color=PALE, width=2):
    def line(points):
        d.line([(x + a * s, y + b * s) for a, b in points], fill=color, width=width, joint="curve")

    def circle(r):
        d.ellipse((x - r * s, y - r * s, x + r * s, y + r * s), outline=color, width=width)

    if name == "shield":
        line([(-.9, -.72), (0, -.92), (.9, -.72), (.7, .25), (0, .9), (-.7, .25), (-.9, -.72)])
    elif name == "attack":
        line([(-.90, .8), (.69, -.79), (.97, -.98), (.87, -.45), (-.46, .88)])
        line([(-.89, .05), (.05, .96)])
    elif name == "weak":
        line([(-.8, -.58), (-.32, .08), (.08, -.27), (.82, .46), (.35, .46)])
        line([(.83, .46), (.83, -.01)])
    elif name == "wheel":
        circle(1)
        circle(.39)
    elif name == "stop":
        line([(-1, 0), (.45, 0), (.75, -.45)])
        line([(.75, -.73), (.75, .73)])
    elif name == "stash":
        line([(-.67, -.78), (.72, .75)])
        line([(-.75, .64), (.81, -.82)])
    elif name == "rest":
        line([(-.88, .58), (-.88, -.14), (-.52, -.54), (.62, -.54),
              (.9, -.12), (.9, .58), (-.88, .58), (-.88, -.02), (.9, -.02)])
    elif name == "stairs":
        line([(-1, .76), (-1, .22), (-.44, .22), (-.44, -.28), (.08, -.28),
              (.08, -.80), (.88, -.80)])
    elif name == "rail":
        line([(-.98, .33), (.90, -.51)])
        line([(-.70, .21), (-.70, .83)])
        line([(.59, -.37), (.59, .43)])
    elif name == "boss":
        circle(.94)
        line([(-.4, .25), (-.4, -.32), (.4, -.32), (.4, .25), (-.4, .25)])
    elif name == "line":
        circle(.78)
        line([(-1, .06), (-.74, -.24), (-.46, .07)])


@lru_cache
def painting(folder, key):
    path = ROOT / folder / f"{key}.png"
    if path.is_file():
        with Image.open(path) as im:
            return im.convert("RGBA")
    return None


def figure(im, mask, key, center, baseline, height, max_width=630):
    sprite = painting("matte", f"{key}-v2")
    if sprite is None:
        sprite = painting("matte", key)
    if sprite is None or sprite.getchannel("A").getbbox() is None:
        return None
    sprite = sprite.crop(sprite.getchannel("A").getbbox())
    sprite.thumbnail((max_width, height), LANCZOS)
    left = round(center - sprite.width / 2)
    top = baseline - sprite.height
    im.paste(sprite, (left, top), sprite)
    alpha = sprite.getchannel("A").point(lambda v: 255 if v > 127 else 0)
    mask.paste(255, (left, top, left + sprite.width, baseline), alpha)
    return left, top, left + sprite.width, baseline


def picture(im, key, box):
    art = painting("raw", key)
    if art is None:
        return
    x1, y1, x2, y2 = box
    art = ImageOps.fit(art, (x2 - x1, y2 - y1), method=LANCZOS)
    im.paste(art, (x1, y1), art)


def plate(d, x, y, health, max_health, block, status=None):
    left, right = x - 118, x + 118
    d.rectangle((left, y, right, y + 42), fill=INK, outline="#777a78", width=1)
    health_x = left + 12
    if block:
        glyph(d, "shield", left + 22, y + 21, 12, SULFUR)
        type_at(d, (left + 22, y + 20), str(block), 14, face="bold", anchor="mm")
        health_x = left + 43
    type_at(d, (health_x, y + 20), f"{health} / {max_health}", 20, anchor="lm")
    begin, end = health_x + 83, right - 12
    d.rectangle((begin, y + 17, end, y + 24), fill="#656d68")
    d.rectangle((begin, y + 17, begin + round((end - begin) * health / max_health), y + 24), fill="#aac0a5")
    if status:
        d.rectangle((left, y + 48, left + 48, y + 72), fill=GRAPHITE)
        glyph(d, "weak", left + 12, y + 60, 7, MUTED)
        type_at(d, (left + 29, y + 49), status, 15, MUTED)


CARDS = (
    ("Ollie", "card.ollie", 1, "#747f83", 1),
    ("Boardslide", "card.boardslide", 1, "#8e856d", 1),
    ("Carve", "card.carve", 1, "#849087", 1),
    ("Kickflip", "card.kickflip", 1, "#7c7284", 2),
    ("Manual", "card.manual", 0, "#9a9775", 3),
)


def hand(im, height):
    d = ImageDraw.Draw(im)
    y = height - 174
    d.rectangle((0, height - 194, WIDTH, height), fill="#333841")
    d.line((32, height - 194, WIDTH - 32, height - 194), fill="#777a72", width=1)
    for index, (name, key, cost, tone, rarity) in enumerate(CARDS):
        x = 440 + index * 147
        d.rectangle((x, y, x + 132, y + 155), fill=PAPER)
        d.rectangle((x + 5, y + 5, x + 127, y + 110), fill=tone)
        newer = f"{key}-v2"
        source = newer if (ROOT / "raw" / f"{newer}.png").exists() else key
        picture(im, source, (x + 5, y + 5, x + 127, y + 110))
        d.ellipse((x + 7, y + 7, x + 35, y + 35), fill=INK, outline=PALE, width=1)
        type_at(d, (x + 21, y + 21), str(cost), 18, anchor="mm", face="bold")
        type_at(d, (x + 66, y + 132), name, 19, INK, "bold", "mm")
        for mark in range(rarity):
            dx = x + 66 + (mark - (rarity - 1) / 2) * 10
            d.line((dx - 2, y + 148, dx + 1, y + 143), fill="#847635", width=2)
    d.rectangle((55, y + 35, 242, y + 115), fill=INK, outline="#686f6a", width=1)
    for index in range(3):
        glyph(d, "wheel", 77 + 23 * index, y + 62, 8, SULFUR if index < 2 else MUTED)
    type_at(d, (216, y + 51), "2 / 3", 21, face="bold", anchor="ra")
    type_at(d, (77, y + 81), "Energy", 19, MUTED)
    d.rectangle((1351, y + 49, 1543, y + 101), fill=SULFUR)
    type_at(d, (1372, y + 62), "End turn", 23, INK, "bold")
    glyph(d, "stop", 1511, y + 74, 13, INK, 3)


FIGHTS = (
    ("holy-ground", "Holy Ground", "Boots on the Stair", city, "enemy.levy.idle", 7, 32, 36, 282, -35),
    ("no-mans-land", "No Man's Land", "The Long Trench", front, "char.greedygut.idle", 10, 43, 50, 314, -46),
    ("the-deep-end", "The Deep End", "Attendants", dome, "char.attendant.idle", 8, 38, 44, 293, -42),
)


def fight(height, spec):
    _, act, spot, ground, foe, intent, hp, total, tall, offset = spec
    floor = min(height - 290, int(height * .695))
    im = ground(height, floor)
    mask = Image.new("L", im.size)
    d = ImageDraw.Draw(im)
    hero_x, foe_x = 441, 1148
    hero_y, foe_y = floor - (6 if ground == city else 2), floor + offset
    if ground != dome:
        d.ellipse((hero_x - 72, hero_y - 3, hero_x + 81, hero_y + 8), fill="#535657")
        d.ellipse((foe_x - 71, foe_y - 2, foe_x + 71, foe_y + 7), fill="#575b57")
    else:
        d.ellipse((hero_x - 70, hero_y - 2, hero_x + 70, hero_y + 4), fill="#b2b6ad")
    figure_scale = min(1.18, height / 900)
    hero_height, foe_height = round(228 * figure_scale), round(tall * figure_scale)
    rider = figure(im, mask, "char.scuff.idle", hero_x, hero_y, hero_height)
    if ground == dome and rider:
        # The example dome turn shows one debt on the board's sidewall.
        left, top, right, bottom = rider
        crack = [(left + (right - left) * x, top + (bottom - top) * y)
                 for x, y in ((.48, .905), (.49, .913), (.486, .918), (.498, .925))]
        d.line(crack, fill=DEBT, width=3)
        d.line(crack, fill="#463553", width=1)
    target = figure(im, mask, foe, foe_x, foe_y, foe_height)
    top = target[1] if target else foe_y - foe_height
    d = ImageDraw.Draw(im)
    type_at(d, (56, 41), act, 49, PALE, "bold")
    type_at(d, (59, 104), spot, 20, PALE)
    d.line((61, 143, 139, 143), fill=SULFUR, width=3)
    d.rectangle((foe_x - 46, top - 54, foe_x + 46, top - 12), fill=INK, outline="#9d9876", width=1)
    glyph(d, "attack", foe_x - 21, top - 33, 11, SULFUR, 3)
    type_at(d, (foe_x + 11, top - 45), str(intent), 24, face="bold")
    plate(d, hero_x, hero_y + 18, 44, 56, 5, "1")
    plate(d, foe_x, foe_y + 18, hp, total, 0)
    y = height - 228
    d.rectangle((527, y - 18, 1073, y + 23), fill=INK)
    type_at(d, (548, y - 9), "Ollie  ›  Boardslide", 20, PALE)
    d.line((814, y + 3, 965, y + 3), fill="#8d9282", width=2)
    d.line((814, y + 3, 902, y + 3), fill=SULFUR, width=2)
    for x, end in ((981, 263), (1002, 117)):
        d.arc((x - 8, y - 5, x + 8, y + 11), -90, 269, fill=MUTED, width=1)
        d.arc((x - 8, y - 5, x + 8, y + 11), -90, end, fill=SULFUR, width=3)
    type_at(d, (1023, y - 9), "720", 20, SULFUR, "bold")
    hand(im, height)
    return im, mask


def drawn_line(d, points, color, rng, width=2):
    points = [(a + rng.uniform(-1.9, 1.9), b + rng.uniform(-1.9, 1.9)) for a, b in points]
    d.line(points, fill=color, width=width, joint="curve")


def dotted(d, start, stop, color):
    x, y = start
    dx, dy = stop[0] - x, stop[1] - y
    steps = max(2, round(hypot(dx, dy) / 7))
    for index in range(2, steps - 1):
        a, b = x + dx * index / steps, y + dy * index / steps
        d.ellipse((a - 1, b - 1, a + 1, b + 1), fill=color)


def wagon(d, x, y, s, color):
    def path(points):
        d.line([(round(x + a * s), round(y + b * s)) for a, b in points],
               fill=color, width=max(2, round(s / 9)), joint="curve")
    path([(-1.1, .44), (-.91, -.3), (.61, -.35), (.83, .45), (-1.1, .44)])
    path([(-.64, -.33), (-.59, -.81), (.25, -.81), (.45, -.34)])
    path([(-.47, -.72), (-1.56, -.68), (-1.56, -.53), (-.47, -.58)])
    path([(-1.12, .58), (.72, .58), (.61, .91), (-.98, .91), (-1.12, .58)])
    for dx in (-.85, -.43, -.01, .41):
        d.ellipse((x + (dx - .1) * s, y + .65 * s, x + (dx + .1) * s, y + .84 * s), outline=color, width=2)


def ink_portrait(im, key, x, y):
    art = painting("matte", key)
    if art is None:
        return
    x0, y0, x1, y1 = art.getchannel("A").getbbox()
    top = art.crop((x0, y0, x1, y0 + round((y1 - y0) * .24)))
    top = top.crop(top.getchannel("A").getbbox())
    top.thumbnail((30, 30), LANCZOS)
    ink = ImageOps.colorize(ImageOps.grayscale(top), "#504654", "#b1a78f")
    im.paste(ink, (x - top.width // 2, y - top.height), top.getchannel("A"))


def map_screen(height):
    im = gradient((WIDTH, height), [(0, "#3e4650"), (.48, "#5e686b"), (1, "#3e454a")])
    mask = Image.new("L", im.size)
    top = (height - 704) // 2
    d = ImageDraw.Draw(im)
    d.polygon([(67, top + 34), (790, top + 6), (1525, top + 44),
               (1551, top + 678), (803, top + 726), (55, top + 703)], fill="#31363d")
    d.polygon([(84, top + 21), (796, top + 2), (802, top + 695), (74, top + 672)], fill="#e4dbb6")
    d.polygon([(796, top + 2), (1516, top + 26), (1527, top + 666), (802, top + 695)], fill="#ebe3bf")
    d.line([(77, top + 686), (803, top + 711), (1538, top + 676)], fill="#9b987f", width=4)
    d.line([(81, top + 676), (802, top + 697), (1527, top + 669)], fill="#c3bb97", width=3)
    d.polygon([(778, top + 3), (796, top + 2), (808, top + 694), (797, top + 697)], fill="#b2a98d")
    im = grain(im, 16, 14)
    d = ImageDraw.Draw(im)
    rng = Random(117)
    sepia, pencil, pen, rust = "#82745a", "#4d5c65", "#36495f", "#7a444f"
    type_at(d, (127, top + 67), "Holy Ground", 53, "#363840", "ink")
    drawn_line(d, [(133, top + 124), (238, top + 127), (347, top + 124)], "#9a8a59", rng, 3)
    # The survey underneath the route has straights, stair risers and broken intervals.
    for x, y, w in ((145, 198, 374), (103, 500, 265), (473, 218, 217), (866, 532, 228), (945, 193, 226), (1253, 534, 210)):
        p = [(x, top + y + 54), (x + 17, top + y), (x + w - 33, top + y - 8),
             (x + w, top + y + 25), (x + w - 35, top + y + 47), (x, top + y + 54)]
        drawn_line(d, p, "#b7ab8e", rng, 2)
        for shift in (11, 18):
            drawn_line(d, [(x + 19, top + y + shift), (x + w - 44, top + y + shift - 9)], "#c4b99d", rng)
    for x in (158, 170, 182, 194):
        drawn_line(d, [(x, top + 492), (x + 57, top + 450)], sepia, rng)
    for x in (1143, 1154, 1165, 1176, 1187):
        drawn_line(d, [(x, top + 227), (x + 59, top + 196)], sepia, rng)
    drawn_line(d, [(873, top + 574), (933, top + 556), (963, top + 561)], sepia, rng, 2)
    positions = {
        "city": (143, 335), "first": (244, 319), "stash": (340, 379),
        "stair": (430, 299), "shop": (516, 377), "wanted": (521, 252),
        "tower": (605, 302), "provost": (618, 425), "cathedral": (697, 331),
        "lift": (746, 466), "nave": (867, 329), "pressed": (891, 450),
        "rail": (1005, 300), "bridge": (1058, 425), "second-rest": (1145, 313),
        "gate": (1250, 361), "rest": (1353, 310), "boss": (1440, 342),
        "alt-first": (240, 396), "alt-rest": (1324, 427),
    }
    positions = {name: (x, top + y) for name, (x, y) in positions.items()}
    taken = ("city", "first", "stash", "stair")
    d.line([positions[n] for n in taken], fill=pen, width=5, joint="curve")
    roads = (
        ("stair", "shop"), ("stair", "wanted"), ("wanted", "tower"), ("tower", "cathedral"),
        ("shop", "provost"), ("provost", "lift"), ("cathedral", "lift"),
        ("lift", "nave"), ("lift", "pressed"), ("nave", "rail"),
        ("rail", "second-rest"), ("pressed", "second-rest"), ("bridge", "second-rest"), ("second-rest", "gate"),
        ("gate", "rest"), ("rest", "boss"), ("gate", "alt-rest"), ("alt-rest", "boss"),
    )
    for start, stop in roads:
        dotted(d, positions[start], positions[stop], pencil)
    for start, stop in (("city", "alt-first"), ("alt-first", "stash")):
        (x, y), (bx, by) = positions[start], positions[stop]
        for index in range(7):
            fraction = .15 + index * .1
            a, b = x + (bx - x) * fraction, y + (by - y) * fraction
            drawn_line(d, [(a - 9, b - 9), (a + 6, b + 11)], rust, rng)
    d.line((903, top + 446, 1046, top + 426), fill="#ab9e84", width=2)
    type_at(d, (966, top + 412), "BUST", 24, rust, "ink")
    kinds = {
        "city": "rail", "first": "stairs", "stash": "stash", "stair": "stairs",
        "shop": "wheel", "wanted": "rail", "tower": "stairs", "provost": "hard",
        "cathedral": "hard", "nave": "rail", "pressed": "stairs", "rail": "rail",
        "bridge": "rail", "second-rest": "rest", "gate": "rail", "rest": "rest",
        "alt-first": "stairs", "alt-rest": "rest",
    }
    for name, kind in kinds.items():
        x, y = positions[name]
        icon = "rail" if kind == "hard" else kind
        fill = "#d3c98f" if name == "stair" else "#e6dfc3"
        d.ellipse((x - 15, y - 15, x + 15, y + 15), fill=fill, outline=pencil, width=1)
        glyph(d, icon, x, y, 9, pen if name in taken else pencil)
        if kind == "hard":
            d.ellipse((x - 19, y - 19, x + 19, y + 19), outline=pencil)
    x, y = positions["lift"]
    d.polygon([(x - 21, y - 15), (x + 20, y - 14), (x + 18, y + 18), (x - 21, y + 16)], fill="#45444a")
    for link in range(7):
        yy = y - 19 - link * 7
        d.ellipse((x - 6, yy - 7, x + 6, yy + 2), outline="#7c654d", width=2)
    for n, label, dx, dy in (("stair", "The Holy Stair", -43, 21), ("lift", "The Lift", -21, 22), ("nave", "The Nave", -29, -38)):
        x, y = positions[n]
        type_at(d, (x + dx, y + dy), label, 17, pen, "ink")
    x, y = positions["boss"]
    wagon(d, x, y, 38, rust)
    type_at(d, (x - 4, y + 43), "Pay Wagon", 19, rust, "ink", "ma")
    for x, y in ((356, top + 461), (1151, top + 455)):
        for _ in range(14):
            a, b = rng.randint(-17, 17), rng.randint(-14, 14)
            d.ellipse((x + a - 12, y + b - 4, x + a + 12, y + b + 4), fill="#26272a")
        type_at(d, (x - 28, y + 21), "DON'T", 19, rust, "ink")
    for index, (icon, label) in enumerate((("rail", "Fight"), ("rail", "Hard fight"), ("stash", "Stash"),
                                          ("rest", "Rest"), ("wheel", "Shop"), ("boss", "Boss"))):
        x, y = 179 + index * 219, top + 625
        glyph(d, icon, x, y, 11, pen)
        if index == 1:
            d.ellipse((x - 15, y - 15, x + 15, y + 15), outline=pen, width=2)
            d.ellipse((x - 18, y - 18, x + 18, y + 18), outline=pen, width=1)
        type_at(d, (x + 24, y - 13), label, 21, pen, "ink")
    for stop, key in (("first", "enemy.levy.idle"), ("pressed", "enemy.levy.idle"),
                      ("nave", "char.attendant.idle"), ("rail", "char.attendant.idle")):
        x, y = positions[stop]
        ink_portrait(im, key, x + 20, y - 8)
    sx, sy = positions["stair"]
    figure(im, mask, "char.scuff.idle", sx, sy - 16, 61)
    return im, mask


def home(height):
    floor = round(height * .68)
    im = gradient((WIDTH, height), [(0, "#444a56"), (.33, "#6c737a"), (.68, "#777467"), (1, "#333943")])
    d = ImageDraw.Draw(im)
    d.polygon([(0, 146), (406, 119), (576, floor - 22), (0, floor + 96)], fill="#505967")
    d.polygon([(1250, 0), (1600, 0), (1600, floor + 120), (1344, floor + 36)], fill="#4a515b")
    d.polygon([(764, 0), (1310, 0), (1342, floor + 37), (765, floor - 11)], fill="#61666a")
    d.polygon([(815, 0), (965, 0), (1210, floor + 4), (905, floor - 9)], fill="#8f895f")
    for k in range(5):
        y = floor + k * 29
        d.polygon([(0, y - 21), (849, y - 16), (1600, y + 25), (1600, y + 41), (0, y + 10)],
                  fill=("#6d6e71", "#72736f", "#66696c", "#5c6066", "#53575d")[k])
        d.line([(0, y - 21), (849, y - 16), (1600, y + 25)], fill="#888578", width=2)
    light(im, [
        ([(792, 0), (1122, 0), (1345, floor + 17), (492, floor + 10)], (215, 221, 207, 69)),
        ([(18, floor - 66), (912, floor - 132), (1109, floor + 9), (45, floor + 63)], (241, 228, 141, 105)),
        ([(215, floor - 300), (427, floor - 331), (564, floor - 87),
          (139, floor - 30)], (188, 192, 181, 110)),
    ], 58)
    im = grain(im, 56)
    mask = Image.new("L", im.size)
    stash_x, stash_y = 590, floor - 27
    rail_y = floor - 186
    d = ImageDraw.Draw(im)
    d.line([(137, rail_y + 40), (780, rail_y + 12), (1285, rail_y - 8), (1530, rail_y - 47)], fill="#373d45", width=16)
    d.line([(137, rail_y + 36), (780, rail_y + 8), (1285, rail_y - 12), (1530, rail_y - 51)], fill="#b8b17a", width=4)
    for x, offset in ((192, 38), (694, 15), (955, 5), (1263, -7), (1500, -40)):
        d.line((x, rail_y + offset, x - 12, floor + 26), fill="#3c444c", width=10)
        d.line((x - 4, rail_y + offset + 4, x - 14, floor + 26), fill="#76796e", width=2)
    d.polygon([(477, stash_y + 2), (753, stash_y - 2), (820, stash_y + 29),
               (569, stash_y + 43)], fill="#aca287")
    d.polygon([(569, stash_y + 43), (820, stash_y + 29), (817, stash_y + 55),
               (567, stash_y + 69), (478, stash_y + 31), (477, stash_y + 2)], fill="#655d58")
    # Two city stash parts lie uncovered, a pair of wheels and a truck.
    for x, y in ((stash_x - 36, stash_y + 2), (stash_x - 4, stash_y - 5)):
        d.ellipse((x - 14, y - 11, x + 16, y + 15), fill="#706744")
        d.ellipse((x - 14, y - 15, x + 16, y + 10), fill=SULFUR)
        d.ellipse((x - 6, y - 8, x + 7, y + 4), fill="#5a5c5c", outline="#d0c9a4", width=2)
    d.polygon([(stash_x + 26, stash_y + 6), (stash_x + 65, stash_y - 3),
               (stash_x + 73, stash_y + 10), (stash_x + 37, stash_y + 18)], fill="#6c737a")
    d.line((stash_x + 21, stash_y + 5, stash_x + 73, stash_y - 13), fill="#46505b", width=8)
    d.line((stash_x + 21, stash_y + 2, stash_x + 73, stash_y - 16), fill="#b2b7b2", width=4)
    p = [(stash_x + 98, stash_y - 21), (stash_x + 173, stash_y - 23),
         (stash_x + 191, stash_y + 14), (stash_x + 115, stash_y + 23)]
    d.polygon(p, fill="#e0dbbf", outline="#a59b77")
    d.line([(stash_x + 108, stash_y - 7), (stash_x + 158, stash_y - 12), (stash_x + 180, stash_y + 1)], fill="#978f74", width=2)
    type_at(d, (stash_x + 114, stash_y - 5), "DON'T", 15, "#584151", "ink")
    figure(im, mask, "char.scuff.idle", 358, floor + 8, 224)
    figure(im, mask, "char.velvet.home", 1045, rail_y + 153, 279)
    d = ImageDraw.Draw(im)
    type_at(d, (58, 49), "The Stash", 55, PALE, "bold")
    d.line((63, 130, 143, 130), fill=SULFUR, width=4)
    return im, mask


def trim_attendant_contact():
    # The saved contact painting includes concrete below the broom. Trim
    # the existing matte at the two soles and the bristles. The raw PNG
    # and its generation sidecar stay as delivered.
    path = ROOT / "matte" / "char.attendant.attack.png"
    if not path.is_file():
        return
    with Image.open(path) as im:
        sprite = im.convert("RGBA")
    if sprite.size != (1199, 1312):
        return
    mask = Image.new("L", sprite.size)
    edge = [
        (0, 1100), (31, 1095), (58, 1105), (87, 1127), (125, 1154),
        (192, 1180), (266, 1206), (338, 1221), (405, 1218), (431, 1216),
        (424, 1190), (410, 1156), (397, 1118), (401, 1075), (477, 1072),
        (486, 1079), (514, 1083), (550, 1083), (603, 1081), (630, 1080),
        (683, 1080), (693, 1069), (1004, 1069), (1018, 1102),
        (1033, 1135), (1044, 1156), (1045, 1175), (1035, 1192),
        (1011, 1211), (978, 1235), (960, 1250), (959, 1260),
        (969, 1265), (1007, 1265), (1053, 1261), (1085, 1249),
        (1124, 1238), (1132, 1219), (1199, 1219),
    ]
    ImageDraw.Draw(mask).polygon([(0, 0), (1199, 0), *reversed(edge)], fill=255)
    sprite.putalpha(ImageChops.multiply(sprite.getchannel("A"), mask))
    sprite.save(path, optimize=True)


def save_parts():
    folder = ROOT / "parts"
    folder.mkdir(exist_ok=True)
    height = 900
    floor = min(height - 290, int(height * .695))
    for name, _, _, draw, *_ in FIGHTS:
        draw(height, floor).save(folder / f"bg.{name}.fight.png", optimize=True)


def save_screens():
    folder = ROOT / "screens"
    (folder / "masks").mkdir(parents=True, exist_ok=True)
    for width, height in SIZES:
        design_height = round(WIDTH * height / width)
        screens = [(f"fight-{spec[0]}", fight(design_height, spec)) for spec in FIGHTS]
        screens.extend((("run-holy-ground", map_screen(design_height)), ("home-the-stash", home(design_height))))
        for stem, (im, mask) in screens:
            filename = f"{stem}-{width}x{height}.png"
            im.resize((width, height), LANCZOS).save(folder / filename, optimize=True)
            mask.resize((width, height), Image.Resampling.NEAREST).save(folder / "masks" / filename, optimize=True)


if __name__ == "__main__":
    trim_attendant_contact()
    save_parts()
    save_screens()
