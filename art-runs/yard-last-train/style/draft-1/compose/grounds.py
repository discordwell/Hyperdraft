"""Style draft-1's grounds, drawn in code: each act's near ground, the line (ballast, ties and rails), a second track
where the act has one, the engine's smoke and sparks, and the sky above a backdrop.

A fight's stage is three depths. Far: the act's painted backdrop (`bg.<act>.<name>`, generated), its horizon set at
HORIZON of the screen. Middle: the line, on which the train runs side-on, its rails at RAIL of the screen. Near: the
ground in front of the line, where foes alongside stand at a nearer scale, their feet at FEET. Colours are each act's
own (story 5.2); only the light (violet, rose) and the lamps (lemon) are the treatment's.
"""
import math
import random

from PIL import Image, ImageDraw, ImageFilter

from kit import *  # noqa: F401,F403
from kit import hexc, ASH, BONE, BOTTLE, DEAD_GRASS, DUST, IRON_BLUE, LEMON, LEMON_WHITE, LILAC, PLUM_LINE, ROSE, ROSE_PALE, SLAG, SLATE, SLATE_MID, STEEL, VIOLET, VIOLET_DEEP, VIOLET_ROCK, final, glow, mix, vgrad

HORIZON = 0.44  # where the backdrop's horizon sits on the screen
RAIL = 0.505    # the rails' top: where the train's wheels stand
FEET = 0.745    # where a near figure's feet stand

# Each act: its backdrop, the top of the backdrop's own ground band (share of its height, read off the picture's rows),
# and its ground.
ACTS = {
    1: {"plate": "bg.low_country.line", "horizon": 0.71, "near": hexc("#97a274"), "far": mix(DUST, VIOLET, .25), "shade": mix(VIOLET_DEEP, DUST, .25), "ballast": mix(DUST, SLATE_MID, .45), "tuft": DEAD_GRASS, "second": False},
    2: {"plate": "bg.steerworks.flats", "horizon": 0.69, "near": hexc("#a4adc8"), "far": mix(SLAG, VIOLET, .2), "shade": mix(IRON_BLUE, VIOLET_DEEP, .4), "ballast": mix(SLAG, SLATE, .5), "tuft": mix(SLAG, BONE, .35), "second": True},
    3: {"plate": "bg.over_the_moon.trestles", "horizon": 0.74, "near": hexc("#a3b5a6"), "far": mix(ASH, VIOLET_ROCK, .3), "shade": mix(BOTTLE, VIOLET_DEEP, .35), "ballast": mix(ASH, SLATE_MID, .45), "tuft": mix(ASH, BOTTLE, .35), "second": False, "anchor": 0.8},
}


def backdrop(W, H, act):
    """The act's painted far distance, its horizon at HORIZON, with the sky carried up above it."""
    a = ACTS[act]
    p = final(a["plate"]).convert("RGB")
    k = max(W / p.width, 0.62 * H / p.height)
    p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
    x0 = round((p.width - W) * a.get("anchor", 0.5))
    p = p.crop((x0, 0, x0 + W, p.height))
    top = round(HORIZON * H - a["horizon"] * p.height)
    im = Image.new("RGB", (W, H))
    if top > 0:
        row = p.crop((0, 0, W, 8)).resize((1, 1), Image.LANCZOS).getpixel((0, 0))
        im.paste(vgrad((W, top + 40), [(0, mix(row, VIOLET_DEEP, .45)), (1, row)]), (0, 0))
        fade = Image.new("L", (W, p.height), 255)
        fd = ImageDraw.Draw(fade)
        for y in range(40):
            fd.line([(0, y), (W, y)], fill=round(255 * y / 40))
        im.paste(p, (0, top), fade)
    else:
        im.paste(p.crop((0, -top, W, min(p.height, H - top))), (0, 0))
    bottom = top + p.height
    if bottom < H:
        im.paste(vgrad((W, H - bottom), [(0, a["far"]), (1, a["shade"])]), (0, bottom))
    return im


def line(im, act, W, H, x0=0, x1=None, seed=1, rail=RAIL):
    """The line side-on: an embankment of ballast, the ties' ends under the rail, and one pale steel rail on top."""
    a = ACTS[act]
    x1 = W if x1 is None else x1
    d = ImageDraw.Draw(im)
    u = H / 1000
    y = rail * H
    # the near ground, from just below the embankment to the bottom, darkening into plum shade
    near_top = y + 26 * u
    im.paste(vgrad((W, round(H - near_top)), [(0, mix(a["near"], a["shade"], .12)), (0.5, mix(a["near"], a["shade"], .45)), (1, a["shade"])]), (0, round(near_top)))
    # the embankment
    d.polygon([(x0, y + 2 * u), (x1, y + 2 * u), (x1, near_top + 6 * u), (x0, near_top + 6 * u)], fill=a["ballast"])
    # ties' ends, then the rail
    step = 46 * u
    tx = x0 - (x0 % step)
    while tx < x1:
        d.rectangle([tx, y + 5 * u, tx + 14 * u, y + 13 * u], fill=mix(SLATE, a["ballast"], .55))
        tx += step
    d.rectangle([x0, y - 1 * u, x1, y + 6 * u], fill=STEEL)
    d.line([(x0, y - 1 * u), (x1, y - 1 * u)], fill=LEMON_WHITE, width=max(1, round(1.5 * u)))
    d.line([(x0, y + 6 * u), (x1, y + 6 * u)], fill=PLUM_LINE, width=max(1, round(1.5 * u)))
    return near_top


def near_details(im, act, W, H, near_top, seed=2, keep_clear=()):
    """A few tufts on the near ground, kept out from under the figures: the figure band stays quiet."""
    a = ACTS[act]
    d = ImageDraw.Draw(im)
    u = H / 1000
    rnd = random.Random(seed)
    for _ in range(7):
        tx = rnd.uniform(0, W)
        ty = rnd.uniform(near_top + 30 * u, H * 0.98)
        if any(x0 <= tx <= x1 for x0, x1 in keep_clear) and ty < FEET * H + 20 * u:
            continue
        s = rnd.uniform(10, 22) * u * (0.6 + ty / H)
        for i in range(5):
            ang = math.radians(-150 + i * 30)
            d.line([(tx, ty), (tx + math.cos(ang) * s, ty + math.sin(ang) * s)], fill=a["tuft"], width=max(1, round(3 * u)))


def second_track(im, act, W, H, y):
    """A nearer track (the Steerworks' works line), where its machines run alongside."""
    d = ImageDraw.Draw(im)
    u = H / 1000
    a = ACTS[act]
    d.rectangle([0, y + 4 * u, W, y + 22 * u], fill=a["ballast"])
    step = 52 * u
    tx = 0
    while tx < W:
        d.rectangle([tx, y + 6 * u, tx + 22 * u, y + 18 * u], fill=mix(SLATE, a["ballast"], .3))
        tx += step
    d.rectangle([0, y - 2 * u, W, y + 8 * u], fill=STEEL)
    d.line([(0, y - 2 * u), (W, y - 2 * u)], fill=LEMON_WHITE, width=max(1, round(2 * u)))
    d.line([(0, y + 8 * u), (W, y + 8 * u)], fill=PLUM_LINE, width=max(1, round(2 * u)))


def smoke(im, stack, length, H, seed=3):
    """The engine's smoke: soft lavender billows streaming back from the stack, lit rose from below, with lemon sparks."""
    u = H / 1000
    rnd = random.Random(seed)
    sx, sy = stack
    body = Image.new("L", im.size, 0)
    under = Image.new("L", im.size, 0)
    bd, ud = ImageDraw.Draw(body), ImageDraw.Draw(under)
    n = 22
    for i in range(n):
        t = i / (n - 1)
        x = sx - t * length
        y = sy - 40 * u * math.sqrt(t) * 3 - rnd.uniform(0, 30) * u * t
        r = (24 + 92 * t) * u * rnd.uniform(.85, 1.15)
        a = round(235 * (1 - t) ** 1.2)
        bd.ellipse([x - r, y - r, x + r, y + r], fill=a)
        ud.ellipse([x - r * .8, y + r * .1, x + r * .8, y + r * 1.0], fill=a)
    glow(im, body, mix(LILAC, SLATE_MID, .45), .92, 6 * u)
    glow(im, under, ROSE_PALE, .5, 10 * u)
    sparks = Image.new("L", im.size, 0)
    spd = ImageDraw.Draw(sparks)
    for _ in range(40):
        t = rnd.uniform(0, .6)
        x = sx - t * length + rnd.uniform(-20, 20) * u
        y = sy - rnd.uniform(0, 160) * u * (0.3 + t)
        r = rnd.uniform(1.2, 3.2) * u
        spd.ellipse([x - r, y - r, x + r, y + r], fill=255)
    glow(im, sparks, LEMON, .9, 2.5 * u)
    glow(im, sparks, LEMON_WHITE, 1.0, 0)
