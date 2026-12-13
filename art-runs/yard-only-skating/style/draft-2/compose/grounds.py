"""The places, drawn in code as printed pages: flat inks on cool paper, a black ink line, halftone only in the sky.

  python3 grounds.py [name ...]     writes ../final/bg.<act>.<spot>.png at 1920 x 1080 (finals.py calls draw())

Each place takes its inks from the story's own ground, sky and light (synthesis 5.2 and 12):
- Holy Ground (Act 1): wet grey slate under a cold haze printed in cobalt; searchlights are bare paper; the spires
  and bell towers a darker cobalt with a black line. The fight stands on a landing of the Holy Stair.
- No Man's Land (Act 2): a flat white overcast that is the paper itself, a white flare as a black ink burst, pale grey
  concrete and grey-green mud; the fight stands on the floor of a trench as deep as a half-pipe.
- The Deep End (Act 3): the dome's painted noon in one flat azure, pale concrete left as paper, grey plinths, plum
  ropes on lemon posts, a lifted square going in on its chains. The fight stands on an exhibit's plinth.
- Home (Act 1): the stash under the oldest rail in the city, the cobalt haze, DON'T on the wall beside a blot of ink.

The busy work (steps, wire, plinths, spires) is kept above the band where figures stand (rows 430 to 880 of 1080) or
drawn there in near tones, which make no edge: the ground under the figures is flat.
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import frame as F  # noqa: E402

PLACES = ("bg.city.stair", "bg.front.trench", "bg.dome.plinth", "bg.city.rail")


def halftone(im, box, col, step, r0, r1, axis="y"):
    """Halftone dots of col in box, growing from r0 to r1 along the axis: the printed tint of a cheap page."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = [round(v) for v in box]
    row = 0
    y = y0
    while y <= y1:
        off = step / 2 if row % 2 else 0
        x = x0 + off
        while x <= x1:
            t = ((y - y0) / max(1, y1 - y0)) if axis == "y" else ((x - x0) / max(1, x1 - x0))
            r = r0 + (r1 - r0) * t
            if r > 0.4:
                d.ellipse((x - r, y - r, x + r, y + r), fill=col)
            x += step
        y += step * 0.87
        row += 1


def line(d, pts, u, w=3.0, col=F.INK, seed=1, amp=1.2):
    d.line(F.wobble(pts, amp * u, seed), fill=col, width=max(1, round(w * u)), joint="curve")


def poly(d, pts, fill, u, w=3.0, col=F.INK, seed=1):
    p = F.wobble(pts, 1.2 * u, seed)
    d.polygon(p, fill=fill)
    if w > 0:
        d.line(p + [p[0]], fill=col, width=max(1, round(w * u)), joint="curve")


def spire(d, x, base, w, h, fill, u, seed, hatch=True):
    """A gothic tower and its needle spire: a narrow block with a lancet window, pinnacles at its corners, crockets up
    the spire's edges, and its shade side hatched in ink."""
    tw = w
    th = h * 0.42
    poly(d, [(x - tw / 2, base), (x + tw / 2, base), (x + tw / 2, base - th), (x - tw / 2, base - th)], fill, u, 3, seed=seed)
    top = base - h
    sp = [(x - tw * 0.42, base - th), (x + tw * 0.42, base - th), (x, top)]
    poly(d, sp, fill, u, 3, seed=seed + 1)
    if hatch:  # the shade side of the spire and the tower, short ink strokes
        for k in range(1, 9):
            t = k / 9
            y = base - th - (base - th - top) * t
            xe = x + tw * 0.42 * (1 - t)
            d.line([(x + (xe - x) * 0.35, y + 6 * u), (xe - 2 * u, y)], fill=F.INK, width=max(1, round(1.6 * u)))
        for k in range(1, 7):
            y = base - th + th * k / 7
            d.line([(x + tw * 0.18, y + 5 * u), (x + tw / 2 - 2 * u, y - 5 * u)], fill=F.INK, width=max(1, round(1.4 * u)))
    for k in range(1, 6):  # crockets
        t = k / 6
        for s in (-1, 1):
            cx = x + s * tw * 0.42 * (1 - t)
            cy = base - th - (base - th - top) * t
            d.line([(cx, cy), (cx + s * 7 * u, cy - 6 * u)], fill=F.INK, width=max(1, round(2 * u)))
    ww = tw * 0.26
    wy = base - th * 0.72
    d.polygon([(x - ww / 2, wy + th * 0.45), (x + ww / 2, wy + th * 0.45), (x + ww / 2, wy), (x, wy - ww * 0.9), (x - ww / 2, wy)], fill=F.PAPER, outline=F.INK)
    for s in (-1, 1):  # pinnacles
        px = x + s * (tw / 2)
        poly(d, [(px - 6 * u, base - th), (px + 6 * u, base - th), (px, base - th - h * 0.16)], fill, u, 2, seed=seed + 3 + s)


def cathedral(d, x, base, w, h, fill, u, seed=1):
    """A cathedral's west front: two towers with needle spires and a great round window between them."""
    poly(d, [(x, base), (x + w, base), (x + w, base - h * 0.55), (x, base - h * 0.55)], fill, u, 3.4, seed=seed)
    for k in range(1, 8):  # the front's shade, hatched down its right third
        y = base - h * 0.55 + h * 0.55 * k / 8
        d.line([(x + w * 0.70, y + 6 * u), (x + w - 3 * u, y - 6 * u)], fill=F.INK, width=max(1, round(1.4 * u)))
    spire(d, x + w * 0.16, base - h * 0.55 + 2 * u, w * 0.30, h * 0.70, fill, u, seed + 10)
    spire(d, x + w * 0.84, base - h * 0.55 + 2 * u, w * 0.30, h * 0.70, fill, u, seed + 20)
    cx, cy, r = x + w / 2, base - h * 0.34, w * 0.15
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=F.PAPER, outline=F.INK, width=max(2, round(3.4 * u)))
    for k in range(8):  # tracery
        a = k * math.pi / 4
        d.line([(cx, cy), (cx + r * math.cos(a), cy + r * math.sin(a))], fill=F.INK, width=max(1, round(2.2 * u)))
    d.ellipse((cx - r * 0.3, cy - r * 0.3, cx + r * 0.3, cy + r * 0.3), fill=F.COBALT_L, outline=F.INK, width=max(1, round(2 * u)))
    dw = w * 0.16  # the great door, a lancet
    d.polygon([(cx - dw / 2, base), (cx + dw / 2, base), (cx + dw / 2, base - h * 0.14), (cx, base - h * 0.22), (cx - dw / 2, base - h * 0.14)], fill=F.mix(F.COBALT, F.INK, 0.35), outline=F.INK)


def sky_city(im, W, H, u, horizon):
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, horizon), fill=F.HAZE)
    d.rectangle((0, 0, W, horizon * 0.35), fill=F.COBALT_L)
    halftone(im, (0, horizon * 0.33, W, horizon * 0.75), F.COBALT_L, 15 * u, 6.5 * u, 0.0)
    # searchlights: bare paper wedges crossing the haze
    lay = Image.new("L", (W, H), 0)
    ld = ImageDraw.Draw(lay)
    for bx, ang, wd in ((0.30, -62, 0.05), (0.63, -108, 0.06), (0.86, -75, 0.04)):
        cx, cy = W * bx, horizon * 1.02
        a = math.radians(ang)
        L = H * 1.2
        ex, ey = cx + L * math.cos(a), cy + L * math.sin(a)
        nx, ny = -math.sin(a), math.cos(a)
        ld.polygon([(cx, cy), (ex + nx * W * wd, ey + ny * W * wd), (ex - nx * W * wd, ey - ny * W * wd)], fill=170)
    lay = lay.filter(ImageFilter.GaussianBlur(3 * u))
    im.paste(Image.new("RGB", (W, H), F.PAPER), (0, 0), lay)
    d = ImageDraw.Draw(im)
    d.rectangle((0, horizon, W, H), fill=F.HAZE)  # the wedges end at the horizon


def smoke(d, x, base, h, u, seed):
    """A column of smoke from a chimney of the city at war: grey ink puffs climbing and leaning."""
    rnd = random.Random(seed)
    for k in range(7):
        t = k / 6
        r = (16 + 26 * t) * u
        cx = x + t * 90 * u + rnd.uniform(-8, 8) * u
        cy = base - t * h
        d.ellipse((cx - r * 1.3, cy - r, cx + r * 1.3, cy + r), fill=F.mix(F.SLATE, F.HAZE, 0.35 + 0.4 * t), outline=F.INK_2, width=max(1, round(1.6 * u)))


def city_skyline(im, W, H, u, horizon, seed=3):
    d = ImageDraw.Draw(im)
    rnd = random.Random(seed)
    # far: a pale cobalt ridge of needle spires, no hatching
    far = F.mix(F.COBALT_L, F.HAZE, 0.2)
    x = -40 * u
    while x < W + 40 * u:
        w = rnd.uniform(46, 90) * u
        h = rnd.uniform(0.22, 0.48) * horizon
        spire(d, x, horizon - 30 * u, w, h, far, u, seed=int(x) % 91, hatch=False)
        x += w * rnd.uniform(1.1, 1.8)
    for sx in (0.45, 0.78):
        smoke(d, W * sx, horizon - 120 * u, horizon * 0.5, u, int(sx * 100))
    # near: a cathedral's west front and tall dark-cobalt towers, hatched
    near = F.mix(F.COBALT, F.COBALT_L, 0.15)
    cathedral(d, W * 0.02, horizon - 30 * u, W * 0.22, horizon * 0.95, near, u, seed=seed)
    for fx, fw, fh in ((0.40, 70, 0.80), (0.56, 96, 0.98), (0.92, 80, 0.74)):
        spire(d, W * fx, horizon - 30 * u, fw * u, fh * horizon, near, u, seed=int(fx * 100))
    # a long wall along the horizon, where the knights stand
    wall = F.mix(F.SLATE, F.COBALT_L, 0.4)
    poly(d, [(0, horizon - 40 * u), (W, horizon - 40 * u), (W, horizon + 4 * u), (0, horizon + 4 * u)], wall, u, 3, seed=seed + 9)
    for k in range(0, int(W / (56 * u)) + 1):  # crenels
        cx = k * 56 * u
        d.rectangle((cx, horizon - 58 * u, cx + 26 * u, horizon - 40 * u), fill=wall, outline=F.INK, width=max(1, round(2.4 * u)))


def bg_city_stair(W, H, rail=0.72, **_):
    """Act 1, the Holy Stair: a broad landing of wet grey slate high in the city, the stair falling away to the right
    with its iron handrail, the city's spires in the cobalt haze behind."""
    u = W / 1920
    im = Image.new("RGB", (W, H), F.HAZE)
    horizon = H * 0.44
    sky_city(im, W, H, u, horizon)
    city_skyline(im, W, H, u, horizon)
    d = ImageDraw.Draw(im)
    gy = H * rail
    # the balustrade behind the landing: a low slate wall in a near tone, its coping in black line
    bal_top = gy - H * 0.14
    poly(d, [(0, bal_top), (W * 0.66, bal_top), (W * 0.66, gy), (0, gy)], F.mix(F.SLATE, F.HAZE, 0.55), u, 0, seed=5)
    line(d, [(0, bal_top), (W * 0.66, bal_top)], u, 3.2, seed=6)
    for k in range(9):  # balusters, near tone: no edge where the figures stand
        bx = W * 0.04 + k * W * 0.075
        d.rectangle((bx, bal_top + 10 * u, bx + 22 * u, gy - 4 * u), fill=F.mix(F.SLATE, F.HAZE, 0.42))
    # the stair falling away to the right: steps in a near tone, a black handrail
    sx0 = W * 0.66
    poly(d, [(sx0, bal_top), (W, bal_top + H * 0.10), (W, H), (sx0, H)], F.mix(F.SLATE, F.HAZE, 0.62), u, 0, seed=7)
    for k in range(1, 9):
        t = k / 9
        y = bal_top + (H - bal_top) * t
        d.line([(sx0, y), (W, y + H * 0.10 * (1 - t))], fill=F.mix(F.SLATE, F.HAZE, 0.48), width=max(1, round(3 * u)))
    line(d, [(sx0 - 10 * u, bal_top - 46 * u), (W + 10 * u, bal_top + H * 0.06)], u, 7, seed=8)  # the handrail
    for px in (0.72, 0.86, 0.98):
        x = W * px
        y = bal_top - 46 * u + (x - sx0) * (H * 0.10) / (W - sx0)
        line(d, [(x, y), (x, y + 70 * u)], u, 4, seed=int(px * 100))
    # the landing: flat wet slate, one darker tone at its front edge
    d.rectangle((0, gy, sx0, H), fill=F.mix(F.SLATE, F.HAZE, 0.5))
    d.rectangle((0, gy + (H - gy) * 0.55, W, H), fill=F.mix(F.SLATE, F.HAZE, 0.38))
    line(d, [(0, gy), (sx0, gy)], u, 3, seed=9)
    # wet: a few long reflections of the searchlights, paper on slate
    for k, (x0, w) in enumerate(((0.05, 0.2), (0.33, 0.14), (0.52, 0.1))):
        y = gy + (H - gy) * (0.25 + 0.12 * k)
        d.line([(W * x0, y), (W * (x0 + w), y)], fill=F.mix(F.PAPER, F.SLATE, 0.25), width=max(1, round(4 * u)))
    return im


def bg_city_rail(W, H, rail=0.80, **_):
    """Home in Act 1, the stash under the oldest rail in the city: a long iron rail on posts across the screen, the
    wall under it with a niche and DON'T beside a blot of ink, the haze above."""
    u = W / 1920
    im = Image.new("RGB", (W, H), F.HAZE)
    horizon = H * 0.36
    sky_city(im, W, H, u, horizon)
    city_skyline(im, W, H, u, horizon, seed=8)
    d = ImageDraw.Draw(im)
    gy = H * rail
    wall_top = H * 0.52
    # the old wall under the rail: big flat slate blocks in a near tone
    d.rectangle((0, wall_top, W, gy), fill=F.mix(F.SLATE, F.HAZE, 0.55))
    for k in range(7):
        x = k * W / 6.3
        d.line([(x, wall_top), (x, gy)], fill=F.mix(F.SLATE, F.HAZE, 0.45), width=max(1, round(3 * u)))
    d.line([(0, (wall_top + gy) / 2), (W, (wall_top + gy) / 2)], fill=F.mix(F.SLATE, F.HAZE, 0.45), width=max(1, round(3 * u)))
    line(d, [(0, wall_top), (W, wall_top)], u, 3, seed=11)
    # the niche: the stash, under the rail, a loose slab with a chalk X; the wrapped one glows ultraviolet in it
    nx0, nx1 = W * 0.47, W * 0.60
    ny0 = gy - H * 0.12
    poly(d, [(nx0, ny0), (nx1, ny0), (nx1, gy), (nx0, gy)], F.mix(F.COBALT, F.SLATE, 0.5), u, 3, seed=12)
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((nx0 + 40 * u, ny0 + 30 * u, nx1 - 40 * u, gy + 20 * u), fill=200)
    im.paste(Image.new("RGB", (W, H), F.UV_L), (0, 0), glow.filter(ImageFilter.GaussianBlur(26 * u)).point(lambda v: int(v * 0.7)))
    d = ImageDraw.Draw(im)
    pk = (nx0 + W * 0.045, gy - H * 0.055, nx0 + W * 0.085, gy - 6 * u)
    poly(d, [(pk[0], pk[1]), (pk[2], pk[1]), (pk[2], pk[3]), (pk[0], pk[3])], F.PAPER, u, 2.4, seed=13)
    F.text(d, ((pk[0] + pk[2]) / 2, (pk[1] + pk[3]) / 2), "DON'T", 20 * u, F.INK, "hand", anchor="mm")
    F.crack(d, pk[0] + 6 * u, pk[1] + 4 * u, pk[2] - 8 * u, pk[3] - 6 * u, u, seed=14)
    # DON'T on the wall beside a blot of black ink, as every skater who passed wrote it
    bx, by = W * 0.70, H * 0.60
    rnd = random.Random(5)
    blot = [(bx + 70 * u * math.cos(a) * rnd.uniform(0.6, 1.1), by + 52 * u * math.sin(a) * rnd.uniform(0.6, 1.1)) for a in [i * math.pi / 9 for i in range(18)]]
    d.polygon(blot, fill=F.INK)
    for _ in range(7):
        a = rnd.uniform(0, math.tau)
        r = rnd.uniform(80, 120) * u
        s = rnd.uniform(5, 12) * u
        d.ellipse((bx + r * math.cos(a) - s, by + r * 0.75 * math.sin(a) - s, bx + r * math.cos(a) + s, by + r * 0.75 * math.sin(a) + s), fill=F.INK)
    F.text(d, (bx + 110 * u, by + 6 * u), "DON'T", 70 * u, F.INK, "hand", anchor="lm")
    F.text(d, ((nx0 + nx1) / 2, H * 0.575), "the stash", 40 * u, F.ROSE_D, "hand", anchor="mm")
    line(d, [((nx0 + nx1) / 2, H * 0.60), ((nx0 + nx1) / 2 + 6 * u, ny0 - 14 * u)], u, 4, col=F.ROSE_D, seed=17)
    d.polygon([((nx0 + nx1) / 2 - 12 * u, ny0 - 26 * u), ((nx0 + nx1) / 2 + 20 * u, ny0 - 24 * u), ((nx0 + nx1) / 2 + 6 * u, ny0 - 4 * u)], fill=F.ROSE_D)
    # the oldest rail: long, black, on three posts, worn bright along its top
    ry = H * 0.50
    line(d, [(-10 * u, ry), (W + 10 * u, ry - 12 * u)], u, 24, seed=15, amp=0.6)
    d.line([(-10 * u, ry - 7 * u), (W + 10 * u, ry - 19 * u)], fill=F.PAPER_3, width=max(1, round(4 * u)))
    for px in (0.12, 0.40, 0.66, 0.92):
        x = W * px
        line(d, [(x, ry - 12 * u * px), (x, wall_top + 2 * u)], u, 7, seed=int(px * 50))
    # the ground: flat slate
    d.rectangle((0, gy, W, H), fill=F.mix(F.SLATE, F.HAZE, 0.42))
    line(d, [(0, gy), (W, gy)], u, 3, seed=16)
    return im


def bg_front_trench(W, H, rail=0.72, **_):
    """Act 2, the Long Trench: the paper-white overcast, a flare, a crater hanging on chains, the broken flyover and a
    wrecked tank on the horizon, the Greedyguts' pot far off; the fight stands on the trench's concrete floor, its far
    wall curving down from the lip like a half-pipe's."""
    u = W / 1920
    im = Image.new("RGB", (W, H), F.PAPER)
    d = ImageDraw.Draw(im)
    horizon = H * 0.38
    rnd = random.Random(20)
    # overcast: long flat torn shapes of a photocopy's grey, no line
    for k in range(6):
        y = H * rnd.uniform(0.03, 0.30)
        x0 = W * rnd.uniform(-0.2, 0.7)
        w = W * rnd.uniform(0.3, 0.6)
        h = H * rnd.uniform(0.025, 0.05)
        d.polygon(F.wobble([(x0, y), (x0 + w, y - h * 0.3), (x0 + w * 1.05, y + h * 0.6), (x0 + w * 0.1, y + h)], 6 * u, k), fill=F.PAPER_2)
    # a crater hanging in the sky on four chains (the lord's lifts happen in every act)
    cx, cy = W * 0.24, H * 0.13
    for k in range(4):
        line(d, [(cx - 70 * u + k * 46 * u, 0), (cx - 60 * u + k * 40 * u, cy - 4 * u)], u, 2.2, seed=200 + k)
    poly(d, [(cx - 90 * u, cy), (cx + 90 * u, cy), (cx + 60 * u, cy + 46 * u), (cx - 60 * u, cy + 46 * u)], F.MUD, u, 3, seed=205)
    d.arc((cx - 70 * u, cy - 20 * u, cx + 70 * u, cy + 30 * u), 0, 180, fill=F.INK, width=max(1, round(2.4 * u)))
    # a flare: a black ink burst round a white core, its smoke a thin line
    fx, fy = W * 0.74, H * 0.11
    line(d, [(fx - 260 * u, horizon), (fx - 150 * u, H * 0.27), (fx - 50 * u, H * 0.16), (fx, fy)], u, 2.4, col=F.INK_2, seed=21)
    F.burst(d, fx, fy, 56 * u, F.PAPER, F.INK, max(1, round(3.4 * u)))  # a jagged burst, never eight arrows (chaos-27)
    d.ellipse((fx - 14 * u, fy - 14 * u, fx + 14 * u, fy + 14 * u), fill=F.PAPER, outline=F.INK, width=max(1, round(2.4 * u)))
    # the horizon: grey ink shapes with a bold line, the broken flyover, the tank, the pot
    far = F.mix(F.CONCRETE_2, F.SLATE, 0.25)
    poly(d, [(0, horizon - 26 * u), (W * 0.3, horizon - 40 * u), (W * 0.6, horizon - 22 * u), (W, horizon - 34 * u), (W, horizon + 6 * u), (0, horizon + 6 * u)], F.CONCRETE, u, 3, seed=22)
    deck_y = horizon - 170 * u
    poly(d, [(W * 0.03, deck_y), (W * 0.34, deck_y + 4 * u), (W * 0.355, deck_y - 10 * u), (W * 0.37, deck_y + 18 * u), (W * 0.345, deck_y + 34 * u), (W * 0.03, deck_y + 30 * u)], far, u, 3.2, seed=23)
    for px in (0.06, 0.17, 0.28):
        poly(d, [(W * px, deck_y + 30 * u), (W * px + 34 * u, deck_y + 30 * u), (W * px + 38 * u, horizon - 28 * u), (W * px - 4 * u, horizon - 30 * u)], far, u, 3, seed=int(px * 99))
        for k in range(4):  # hatching on each pier's shade side
            y = deck_y + 40 * u + k * 26 * u
            d.line([(W * px + 20 * u, y + 6 * u), (W * px + 34 * u, y - 4 * u)], fill=F.INK, width=max(1, round(1.6 * u)))
    for k in range(5):  # rebar sticking out of the broken end
        line(d, [(W * 0.36, deck_y + 4 * u + k * 6 * u), (W * 0.385 + k * 4 * u, deck_y - 18 * u + k * 10 * u)], u, 1.8, seed=300 + k)
    tx = W * 0.50
    poly(d, [(tx, horizon - 24 * u), (tx + 220 * u, horizon - 26 * u), (tx + 196 * u, horizon - 82 * u), (tx + 30 * u, horizon - 86 * u)], far, u, 3.2, seed=25)
    poly(d, [(tx + 66 * u, horizon - 86 * u), (tx + 156 * u, horizon - 86 * u), (tx + 146 * u, horizon - 124 * u), (tx + 78 * u, horizon - 124 * u)], far, u, 3, seed=26)
    line(d, [(tx + 146 * u, horizon - 108 * u), (tx + 270 * u, horizon - 160 * u), (tx + 300 * u, horizon - 150 * u)], u, 6, seed=27)  # its gun, bent
    for k in range(6):  # tread, hatched
        x = tx + 30 * u + k * 30 * u
        d.line([(x, horizon - 50 * u), (x + 12 * u, horizon - 28 * u)], fill=F.INK, width=max(1, round(1.6 * u)))
    px_, py_ = W * 0.90, horizon - 60 * u  # the pot as big as a house, on its fire's grey smoke
    d.pieslice((px_ - 90 * u, py_ - 76 * u, px_ + 90 * u, py_ + 76 * u), 0, 180, fill=F.mix(F.SLATE, F.PAPER, 0.15), outline=F.INK, width=max(1, round(3.4 * u)))
    d.line([(px_ - 96 * u, py_), (px_ + 96 * u, py_)], fill=F.INK, width=max(2, round(6 * u)))
    for k in range(5):
        x = px_ - 50 * u + k * 22 * u
        d.line([(x, py_ + 20 * u), (x + 10 * u, py_ + 66 * u)], fill=F.INK, width=max(1, round(1.6 * u)))
    for k in range(3):
        line(d, [(px_ - 30 * u + k * 30 * u, py_ - 8 * u), (px_ - 44 * u + k * 32 * u, py_ - 70 * u), (px_ - 20 * u + k * 28 * u, py_ - 130 * u)], u, 2.2, col=F.INK_2, seed=40 + k)
    # the trench: the lip, sandbags and wire on it; the far wall curving down to the floor in near tones
    gy = H * rail
    lip = horizon + 14 * u
    d.rectangle((0, lip, W, H), fill=F.CONCRETE)
    for k in range(6):  # the transition: bands a step darker toward the floor, each a near tone (no edge)
        t = k / 6
        y0 = lip + (gy - lip) * (0.30 + 0.70 * (t ** 0.7))
        d.rectangle((0, y0, W, gy), fill=F.mix(F.CONCRETE, F.CONCRETE_2, 0.12 + 0.13 * k))
    d.rectangle((0, gy, W, H), fill=F.mix(F.CONCRETE, F.PAPER, 0.35))
    d.rectangle((0, gy, W, gy + (H - gy) * 0.14), fill=F.mix(F.MUD, F.CONCRETE, 0.45))
    line(d, [(0, gy), (W, gy)], u, 2.6, col=F.INK_2, seed=42)
    for k in range(12):  # sandbags on the lip, inked
        x = W * (-0.02 + k * 0.09)
        poly(d, [(x, lip + 2 * u), (x + 96 * u, lip - 2 * u), (x + 90 * u, lip - 38 * u), (x + 6 * u, lip - 36 * u)], F.mix(F.MUD, F.PAPER, 0.3), u, 3, seed=50 + k)
        d.line([(x + 50 * u, lip - 8 * u), (x + 80 * u, lip - 30 * u)], fill=F.INK, width=max(1, round(1.6 * u)))
    line(d, [(0, lip + 2 * u), (W, lip - 4 * u)], u, 4, seed=41)  # the lip
    for k in range(5):  # wire on the lip: a few loose coils, above the band
        x = W * (0.55 + k * 0.09)
        d.arc((x - 30 * u, lip - 74 * u, x + 30 * u, lip - 30 * u), 0, 360, fill=F.INK, width=max(1, round(2 * u)))
        d.arc((x - 10 * u, lip - 70 * u, x + 50 * u, lip - 34 * u), 0, 360, fill=F.INK, width=max(1, round(2 * u)))
    return im


def bg_dome_plinth(W, H, rail=0.72, **_):
    """Act 3, the dome: the painted noon in one flat azure with its panel seams, exhibits on plinths behind plum ropes,
    a lifted square going in on its chains; the fight stands on a plaza kept on a plinth, its brass label in front."""
    u = W / 1920
    im = Image.new("RGB", (W, H), F.AZURE)
    d = ImageDraw.Draw(im)
    horizon = H * 0.46
    seam = F.mix(F.AZURE, F.COBALT, 0.18)  # a near tone: the painted panels' seams make no edge
    for k in range(-6, 7):
        x = W / 2 + k * W * 0.16
        d.line([(W / 2 + k * W * 0.04, 0), (x, horizon)], fill=seam, width=max(1, round(3 * u)))
    for y in (0.12, 0.27):
        d.arc((-W * 0.3, H * y, W * 1.3, H * (y + 0.9)), 180, 360, fill=seam, width=max(1, round(3 * u)))
    # a lifted square going in on four chains, small and high
    sx, sy = W * 0.20, H * 0.15
    for k in range(4):
        cx = sx - 60 * u + k * 40 * u
        line(d, [(cx, 0), (sx - 40 * u + k * 27 * u, sy)], u, 2, seed=60 + k)
    poly(d, [(sx - 70 * u, sy), (sx + 70 * u, sy + 6 * u), (sx + 64 * u, sy + 30 * u), (sx - 74 * u, sy + 24 * u)], F.CONCRETE, u, 2.4, seed=64)
    # the floor of the dome, far: pale concrete, the paper itself
    d.rectangle((0, horizon, W, H), fill=F.mix(F.PAPER, F.CONCRETE, 0.35))
    line(d, [(0, horizon), (W, horizon)], u, 2.4, seed=65)
    # exhibits on plinths, small and far: a stair set, a ditch, a fountain
    def plinth(x, w, h, top, label=True):
        y1 = horizon + 10 * u
        poly(d, [(x, y1 - h), (x + w, y1 - h), (x + w, y1), (x, y1)], F.CONCRETE_2, u, 2.4, seed=int(x) % 77)
        if label:
            d.rectangle((x + w / 2 - 16 * u, y1 - h * 0.6, x + w / 2 + 16 * u, y1 - h * 0.4), fill=F.LEMON, outline=F.INK)
        top(x, y1 - h, w)

    def stairs(x, y, w):
        for k in range(5):
            poly(d, [(x + k * w / 6, y - (5 - k) * 12 * u), (x + w, y - (5 - k) * 12 * u), (x + w, y - (4 - k) * 12 * u), (x + k * w / 6, y - (4 - k) * 12 * u)], F.CONCRETE, u, 1.6, seed=k + 70)

    def ditch(x, y, w):
        poly(d, [(x, y - 40 * u), (x + w, y - 40 * u), (x + w, y), (x, y)], F.CONCRETE, u, 1.8, seed=80)
        d.arc((x + 10 * u, y - 100 * u, x + w - 10 * u, y + 4 * u), 0, 180, fill=F.INK, width=max(1, round(2 * u)))

    def fountain(x, y, w):
        poly(d, [(x + w * 0.2, y - 30 * u), (x + w * 0.8, y - 30 * u), (x + w * 0.85, y), (x + w * 0.15, y)], F.CONCRETE, u, 1.8, seed=81)
        line(d, [(x + w / 2, y - 30 * u), (x + w / 2, y - 80 * u)], u, 4, seed=82)
        d.ellipse((x + w / 2 - 22 * u, y - 96 * u, x + w / 2 + 22 * u, y - 76 * u), fill=F.CONCRETE, outline=F.INK, width=max(1, round(2 * u)))

    plinth(W * 0.04, 260 * u, 70 * u, stairs)
    plinth(W * 0.40, 300 * u, 60 * u, ditch)
    plinth(W * 0.74, 220 * u, 80 * u, fountain)
    # rope posts and plum ropes along the far plinths
    for k in range(12):
        x = W * (0.01 + k * 0.088)
        line(d, [(x, horizon + 30 * u), (x, horizon - 20 * u)], u, 3.4, col=F.INK, seed=90 + k)
        d.ellipse((x - 7 * u, horizon - 28 * u, x + 7 * u, horizon - 14 * u), fill=F.LEMON, outline=F.INK)
        if k < 11:
            d.arc((x, horizon - 40 * u, x + W * 0.088, horizon + 10 * u), 20, 160, fill=F.PLUM, width=max(2, round(6 * u)))
    # the near plinth, the plaza the fight stands on: flat pale concrete, its front face a near tone, a brass label
    gy = H * rail
    top = gy - H * 0.20
    d.rectangle((0, top, W, gy), fill=F.mix(F.PAPER, F.CONCRETE, 0.55))
    for k in range(1, 4):  # the plaza's joints, near tone
        y = top + (gy - top) * k / 4
        d.line([(0, y), (W, y)], fill=F.mix(F.PAPER, F.CONCRETE, 0.72), width=max(1, round(3 * u)))
    line(d, [(0, top), (W, top)], u, 3, seed=95)
    d.rectangle((0, gy, W, H), fill=F.mix(F.CONCRETE, F.CONCRETE_2, 0.4))
    line(d, [(0, gy), (W, gy)], u, 3.4, seed=96)
    lx = W * 0.42
    ly = gy + 46 * u
    d.rectangle((lx - 90 * u, ly - 22 * u, lx + 90 * u, ly + 22 * u), fill=F.LEMON, outline=F.INK, width=max(1, round(3 * u)))
    F.text(d, (lx, ly + 1 * u), "PLAZA, KEPT", 22 * u, F.INK, "type-bold", anchor="mm")
    return im


DRAW = {"bg.city.stair": bg_city_stair, "bg.front.trench": bg_front_trench, "bg.dome.plinth": bg_dome_plinth, "bg.city.rail": bg_city_rail}


def draw(name, W, H, **kw):
    return DRAW[name](W, H, **kw)


if __name__ == "__main__":
    out = HERE.parent / "final"
    out.mkdir(exist_ok=True)
    for n in sys.argv[1:] or PLACES:
        draw(n, 1920, 1080).save(out / f"{n}.png")
        print("drew", n)
