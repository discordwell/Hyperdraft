"""Her two wounds as cracks: a zigzag like lightning with branches, broken edges, no oval round it. Each twice: dark, for pale hide, and `-lit`, red from inside, for the dark strip (asked for so, 2026-12-23).
Run: python -I cracks.py OUT_DIR"""
import random, sys
from PIL import Image, ImageDraw
OUT, SS = sys.argv[1], 4
DEEP, WALL, EDGE = (24, 8, 22, 255), (74, 26, 58, 255), (255, 206, 196, 255)
LIT = (226, 34, 52, 255), (255, 176, 160, 255), (255, 214, 204, 255)

def zigzag(a, b, turns, swing, rnd):
    """Points from a to b that swing to either side by turns, never evenly."""
    (ax, ay), (bx, by) = a, b
    dx, dy = bx - ax, by - ay
    far = (dx * dx + dy * dy) ** 0.5
    nx, ny = -dy / far, dx / far
    out = [a]
    for i in range(1, turns):
        t = (i + rnd.uniform(-0.22, 0.22)) / turns
        off = swing * (1 if i % 2 else -1) * rnd.uniform(0.55, 1.0)
        out.append((ax + dx * t + nx * off, ay + dy * t + ny * off))
    return out + [b]

def band(line, wide):
    """The two sides of a crack of that width along a line; wide(t) at 0..1."""
    up, down = [], []
    n = len(line) - 1
    for i, (x, y) in enumerate(line):
        w = wide(i / n)
        up.append((x - 0.25 * w, y - w))
        down.append((x + 0.25 * w, y + w))
    return up + down[::-1]

def paint(name, w, h, cracks):
    draw(name, w, h, cracks, (DEEP, WALL, EDGE))
    draw(name + '-lit', w, h, cracks, LIT)

def draw(name, w, h, cracks, tones):
    deep, wall, edge = tones
    img = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for shift, colour in (((2.6, 3.4), edge), ((0, 0), wall), ((1.8, 2.6), deep)):
        layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        for line, wide in cracks:
            shape = band(line, wide)
            ld.polygon([((x + shift[0]) * SS, (y + shift[1]) * SS) for x, y in shape], fill=colour)
        if colour == deep:  # the dark lies inside the wall only
            mask = Image.new("L", img.size, 0)
            md = ImageDraw.Draw(mask)
            for line, wide in cracks:
                md.polygon([(x * SS, y * SS) for x, y in band(line, wide)], fill=255)
            layer = Image.composite(layer, Image.new("RGBA", img.size, (0, 0, 0, 0)), mask)
        img = Image.alpha_composite(img, layer)
    img.resize((w, h), Image.LANCZOS).save(f"{OUT}/{name}.webp", quality=92, method=6)

def spindle(most, least=0.0):
    return lambda t: least + (most - least) * (1 - abs(2 * t - 1) ** 1.6)
def taper(most):
    return lambda t: most * (1 - t)

r = random.Random(7)
main = zigzag((44, 104), (566, 46), 7, 30, r)
small = [(main, spindle(9))]
small += [(zigzag(main[2], (main[2][0] + 74, main[2][1] - 50), 3, 8, r), taper(5)), (zigzag(main[5], (main[5][0] + 60, main[5][1] + 52), 3, 8, r), taper(5))]
paint("wound-small", 610, 152, small)

r = random.Random(12)
main = zigzag((26, 160), (584, 104), 7, 44, r)
large = [(main, spindle(17))]
for at, (dx, dy), wide in ((1, (62, 62), 8), (2, (-66, -62), 10), (3, (92, 58), 12), (4, (74, -66), 11), (5, (88, 74), 11), (6, (58, -48), 7)):
    large.append((zigzag(main[at], (main[at][0] + dx, main[at][1] + dy), 4, 13, r), taper(wide)))
paint("wound-large", 609, 262, large)
