"""The kept style's grounds, drawn in code: one plate a place, written to final/gloss as the catalog names a plate.

  python3 grounds.py            writes ../../../final/gloss/bg.<place>.<name>.png (1672 x 941, the tool's plate)

Each place takes the story's own ground (synthesis 5.2) in the packet's tokens: flat gloss colour, tile and tube
light, bright and cold. A plate holds inks of its own (green paint over cyan tile over a blue-grey or cream floor), so
a screen is not one hue. Tile joints are drawn a few steps of luma off the tile, so they read to the eye and add no
edge where figures stand. The wall meets the floor at 60% of the height; figures stand below that line.
"""
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import *  # noqa: E402,F403
from frame import PLUM, play_triangle  # noqa: E402

HERE = Path(__file__).resolve().parent
FINAL = HERE.parents[2] / "final" / "gloss"
PW, PH = 1672, 941
WALL_FOOT = 0.60


def tiles(d, box, step, colour, joint):
    """A tiled face: flat colour with pale joints."""
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=colour)
    y = y0 + step
    while y < y1 - 2:
        d.line((x0, y, x1, y), fill=joint, width=2)
        y += step
    x = x0 + step
    while x < x1:
        d.line((x, y0, x, y1), fill=joint, width=2)
        x += step


def strips(d, W, H, on):
    """The tube lights on the ceiling: flat white bars; a dead one is grey-green."""
    n = len(on)
    for i, lit in enumerate(on):
        cx = W * (i + .5) / n
        d.rectangle((cx - W * .055, H * .026, cx + W * .055, H * .044), fill=(240, 255, 246) if lit else (130, 168, 150), outline=INK, width=3)


def door(d, x, y0, y1, w, colour, state="shut", marks=0, u=2):
    """A cell door: shut (with his chalk marks), or standing open on a deep green dark."""
    d.rectangle((x - 8 * u, y0 - 8 * u, x + w + 8 * u, y1), fill=mix(colour, INK, .45))
    if state == "open":
        d.rectangle((x, y0, x + w, y1), fill=DEEP)
        d.polygon([(x + w, y0), (x + w * 1.34, y0 + (y1 - y0) * .05), (x + w * 1.34, y1 + (y1 - y0) * .04), (x + w, y1)], fill=colour, outline=INK, width=3 * u)
    else:
        d.rectangle((x, y0, x + w, y1), fill=colour, outline=INK, width=3 * u)
        d.rectangle((x + w * .3, y0 + (y1 - y0) * .12, x + w * .7, y0 + (y1 - y0) * .26), fill=mix(colour, INK, .5), outline=INK, width=2 * u)
        d.ellipse((x + w * .8, y0 + (y1 - y0) * .52, x + w * .9, y0 + (y1 - y0) * .52 + w * .1), fill=STEEL)
        if marks:
            tally(d, x + w * .2, y0 + (y1 - y0) * .36, (y1 - y0) * .12, marks, PINK, 3 * u)


def floor(im, W, H, fy, near, far, depth=.22):
    """A floor with no line at the wall's foot: it starts close to the wall's own value and deepens toward the viewer,
    so the place changes hue there and no edge runs under the figures."""
    im.paste(vgrad((W, int(H * depth)), near, far), (0, int(fy)))
    ImageDraw.Draw(im).rectangle((0, int(fy) + int(H * depth), W, H), fill=far)


def cells(W, H):
    """Act 1, the Deep Cells: cream paint, green gloss and a pool-tile dado, slate-blue cell doors, blue-grey concrete."""
    im = Image.new("RGB", (W, H), WALL)
    d = ImageDraw.Draw(im)
    fy = H * WALL_FOOT
    d.rectangle((0, 0, W, H * .07), fill=CEIL)
    d.rectangle((0, H * .07, W, H * .175), fill=CREAM)
    strips(d, W, H, (True, True, False, True))
    tiles(d, (0, H * .38, W, fy), H * .04, TILE, mix(TILE, PAPER, .22))
    floor(im, W, H, fy, FLOOR_L, FLOOR)
    d = ImageDraw.Draw(im)
    for x, st, marks in ((.045, "shut", 3), (.33, "open", 0), (.61, "open", 0), (.865, "shut", 1)):
        door(d, W * x, H * .2, fy, W * .085, DOOR, st, marks)
    # the emergency strip along the wall's foot: a soft pale green-white glow, not a line
    strip = Image.new("L", (W, H), 0)
    ImageDraw.Draw(strip).rectangle((0, fy - H * .008, W, fy + H * .012), fill=255)
    glow(im, strip, (226, 252, 238), .5, H * .012)
    # the far ends of the hall fall off into the place's dark: a deep green, never black
    shade = Image.new("L", (W, H), 0)
    sd = ImageDraw.Draw(shade)
    sd.rectangle((0, 0, W * .04, H), fill=255)
    sd.rectangle((W * .96, 0, W, H), fill=255)
    glow(im, shade, DEEP, .4, W * .05)
    return im


def on_screen(d, box, u=2):
    """A small monitor showing his video (story 5.2 and 5.4: tonight his camera is the only picture the Site has): a
    bezel, a pale screen, him in it waving, and a play triangle under him. The video inside the video is a flat plum
    mop with a grin on a teal body, the size of a thumbnail: it reads as him and adds almost no edge."""
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=mix(DOOR_D, INK, .3), outline=INK, width=3 * u)
    sx0, sy0, sx1, sy1 = x0 + 6 * u, y0 + 6 * u, x1 - 6 * u, y1 - 6 * u
    d.rectangle((sx0, sy0, sx1, sy1), fill=mix(TILE, PAPER, .45))
    w, h = sx1 - sx0, sy1 - sy0
    cx = sx0 + w * .5
    d.rectangle((cx - w * .2, sy0 + h * .55, cx + w * .2, sy1), fill=TEAL)  # his boilersuit
    d.ellipse((cx - w * .24, sy0 + h * .12, cx + w * .24, sy0 + h * .7), fill=PLUM)  # his mop of plum fur
    d.chord((cx - w * .13, sy0 + h * .36, cx + w * .13, sy0 + h * .58), 0, 180, fill=PAPER)  # his grin
    d.rectangle((cx - w * .06, sy0 + h * .05, cx - w * .02, sy0 + h * .2), fill=PINK)  # his chalk
    d.ellipse((cx + w * .24, sy0 + h * .2, cx + w * .36, sy0 + h * .38), fill=LILAC_D)  # a waving hand
    play_triangle(d, sx0 + w * .1, sy1 - h * .12, h * .16, PAPER)
    d.line((sx0 + w * .2, sy1 - h * .12, sx1 - w * .06, sy1 - h * .12), fill=PAPER, width=2 * u)


def offices(W, H):
    """Act 2, the Offices: cream paint over a tiled dado, sage cabinets, a grey-blue carpet; every light on, and every
    monitor on his video."""
    im = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(im)
    fy = H * WALL_FOOT
    d.rectangle((0, 0, W, H * .07), fill=(206, 226, 214))
    strips(d, W, H, (True, True, True, True, True))
    tiles(d, (0, H * .38, W, fy), H * .04, TILE, mix(TILE, PAPER, .22))
    floor(im, W, H, fy, FLOOR_L, CARPET)
    d = ImageDraw.Draw(im)
    # filing cabinets, a notice board, a shelter door shut and chalked
    for x0 in (.02, .76):  # two banks of three: one flat block each, its joints a few steps of luma off the sage, so a
        # bank adds no edge where figures stand (six cabinets apart cost the Offices fight most of a point of its band)
        d.rectangle((W * x0, H * .27, W * (x0 + .218), fy), fill=SAGE)
        for k in range(3):
            x = x0 + .075 * k
            if k:
                d.line((W * x - 3, H * .27, W * x - 3, fy), fill=mix(SAGE, INK, .08), width=3)
            d.line((W * x + 8, H * .36, W * (x + .07) - 8, H * .36), fill=mix(SAGE, INK, .18), width=3)
    d.rectangle((W * .29, H * .11, W * .47, H * .33), fill=WALL_D, outline=INK, width=6)
    for i in range(6):
        px, py = W * (.305 + .026 * i), H * (.14 + .08 * (i % 2))
        d.rectangle((px, py, px + W * .018, py + H * .05), fill=PAPER)
    door(d, W * .575, H * .2, fy, W * .085, DOOR, "shut", 2)
    on_screen(d, (W * .675, H * .23, W * .735, H * .315))  # the shelter door's small screen, beside it on the wall
    for x in (.035, .11, .775, .85):  # the office's monitors, on the wall above the cabinets
        on_screen(d, (W * x, H * .12, W * (x + .06), H * .205))
    rnd = random.Random(3)
    for i in range(7):  # paper on the carpet, kept below where figures stand
        px, py = W * rnd.uniform(.05, .95), H * rnd.uniform(.87, .97)
        d.polygon([(px, py), (px + W * .022, py - H * .006), (px + W * .026, py + H * .016), (px + W * .004, py + H * .022)], fill=PAPER)
    return im


def yard(W, H):
    """Act 3, the Yard: a night-blue sky, white floodlight on wet concrete, and the front gate in hazard stripes."""
    im = Image.new("RGB", (W, H), DUSK)
    im.paste(vgrad((W, int(H * .3)), NIGHT, DUSK), (0, 0))
    d = ImageDraw.Draw(im)
    fy = H * WALL_FOOT
    rnd = random.Random(5)
    for i in range(30):  # the town's lights, far down the hill
        x, y = W * rnd.uniform(.02, .56), H * rnd.uniform(.4, .46)
        d.rectangle((x, y, x + 6, y + 6), fill=mix(LEMON, PAPER, .3))
    # the gatehouse, in the Site's green paint with one lit window, and a hedge along the fence's foot
    d.rectangle((W * .6, H * .2, W * .86, fy), fill=WALL_D)
    d.rectangle((W * .665, H * .27, W * .745, H * .36), fill=CREAM)
    d.rectangle((0, H * .47, W * .6, fy), fill=HEDGE)
    # the fence: posts and a top rail, the mesh left to the eye
    rail = (126, 150, 214)
    d.line((0, H * .25, W * .6, H * .25), fill=rail, width=5)
    for i in range(6):
        x = W * (.03 + i * .115)
        d.line((x, H * .25, x, H * .47), fill=rail, width=5)
    floor(im, W, H, fy, mix(CONCRETE, HEDGE, .6), CONCRETE, .05)
    # two floodlights: a pole, a head, a cone of white light and its pool on the wet concrete
    for cx in (.3, .66):
        cone = Image.new("L", (W, H), 0)
        ImageDraw.Draw(cone).polygon([(W * cx - W * .012, H * .09), (W * cx + W * .012, H * .09), (W * cx + W * .13, fy), (W * cx - W * .13, fy)], fill=255)
        glow(im, cone, (214, 236, 250), .16, W * .01)
        pool = Image.new("L", (W, H), 0)
        ImageDraw.Draw(pool).ellipse((W * cx - W * .23, fy + H * .0, W * cx + W * .23, fy + H * .34), fill=255)
        glow(im, pool, POOL, .85, W * .02)
        d = ImageDraw.Draw(im)
        d.line((W * cx, H * .06, W * cx, H * .47), fill=rail, width=8)
        d.rectangle((W * cx - W * .03, H * .05, W * cx + W * .03, H * .075), fill=(240, 250, 255), outline=INK, width=4)
    # the front gate at the right: posts in hazard stripes, the way out between them
    gx0, gx1 = W * .86, W * .995
    d.rectangle((gx0, H * .16, gx1, fy), fill=NIGHT)
    for gx in (gx0, gx1 - W * .034):
        post = (gx, H * .12, gx + W * .034, fy)
        d.rectangle(post, fill=LEMON)
        for k in range(6):
            y = H * .12 + (fy - H * .12) * k / 6
            d.polygon([(post[0], y), (post[2], y + H * .035), (post[2], y + H * .075), (post[0], y + H * .04)], fill=DOOR_D)
        d.rectangle(post, outline=INK, width=5)
    # his cages by the fence, filled and tagged, waiting to go down the stair
    for i in range(3):
        cx, cw = W * (.335 + i * .052), W * .04
        d.rectangle((cx, H * .385, cx + cw, H * .468), fill=mix(NIGHT_L, STEEL, .45), outline=INK, width=4)
        for k in (.33, .66):
            d.line((cx + cw * k, H * .385, cx + cw * k, H * .468), fill=INK, width=4)
        d.rectangle((cx + cw * .6, H * .395, cx + cw * .92, H * .437), fill=PINK)
    return im


def block(W, H):
    """Home, his own block: his wall of chalk tallies, his door with no lock, and Cell One in faded lilac."""
    im = Image.new("RGB", (W, H), WALL)
    d = ImageDraw.Draw(im)
    fy = H * WALL_FOOT
    d.rectangle((0, 0, W, H * .07), fill=CEIL)
    strips(d, W, H, (True, True, True))
    tiles(d, (0, H * .38, W, fy), H * .04, TILE, mix(TILE, PAPER, .22))
    tiles(d, (0, fy, W, fy + H * .1), H * .08, CREAM, mix(CREAM, PAPER, .45))  # a run of cream tile, then the block's concrete
    im.paste(vgrad((W, int(H * .1)), CREAM, FLOOR), (0, int(fy + H * .1)))
    d.rectangle((0, int(fy + H * .2) - 1, W, H), fill=FLOOR)
    # his cell's wall, seen through its wide doorway: ninety-nine days in chalk
    d.rectangle((W * .04, H * .11, W * .37, fy), fill=WALL_D, outline=INK, width=6)
    n = 0
    for row in range(5):
        x = W * .058
        for g in range(4):
            k = 5 if n + 5 <= 99 else 99 - n
            if row == 4 and g == 3:
                k = 4
            x = tally(d, x + W * .012, H * (.135 + row * .084), H * .058, k, PINK, 6) + W * .02
            n += k
    d.rectangle((W * .335, H * .085, W * .365, H * .115), fill=STEEL, outline=INK, width=4)  # the Site's camera
    d.ellipse((W * .343, H * .092, W * .357, H * .108), fill=DOOR_D)
    door(d, W * .44, H * .15, fy, W * .085, DOOR, "open", 0)
    # Cell One: faded lilac paper, and a shadow on it far too big for her
    cx0, cx1 = W * .68, W * .86
    d.rectangle((cx0 - 16, H * .11 - 16, cx1 + 16, fy), fill=mix(DOOR, INK, .45))
    d.rectangle((cx0, H * .11, cx1, fy), fill=LILAC)
    sh = Image.new("L", (W, H), 0)
    sd = ImageDraw.Draw(sh)
    mid = (cx0 + cx1) / 2
    sd.ellipse((mid - W * .05, H * .13, mid + W * .05, H * .31), fill=255)  # a head far too big, and bent to fit
    sd.polygon([(mid - W * .1, fy), (mid - W * .085, H * .3), (mid + W * .085, H * .3), (mid + W * .1, fy)], fill=255)
    for side in (-1, 1):  # two hands held up, each finger far too long
        for k in range(4):
            fx = mid + side * W * (.052 + k * .011)
            sd.polygon([(fx - W * .004, H * .34), (fx + W * .004, H * .34), (fx + side * W * .004, H * (.13 + .02 * k))], fill=255)
    clip = Image.new("L", (W, H), 0)
    ImageDraw.Draw(clip).rectangle((cx0, H * .11, cx1, fy), fill=255)
    from PIL import ImageChops
    glow(im, ImageChops.multiply(sh, clip), LILAC_D, .9, 0)
    d = ImageDraw.Draw(im)
    for k in (.25, .5, .75):  # her bars
        x = cx0 + (cx1 - cx0) * k
        d.rectangle((x - 7, H * .11, x + 7, fy), fill=STEEL, outline=INK, width=3)
    d.rectangle((cx0, H * .11, cx1, fy), outline=INK, width=6)
    return im


def post(W, H):
    """The guard post's wall at the foot of the stair, where the floor's plan hangs (story 6.1), in the Deep Cells' own
    paint: a cream frieze, green gloss, a pool-tile dado, the blue-grey concrete floor."""
    im = Image.new("RGB", (W, H), WALL)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, H * .07), fill=CEIL)
    d.rectangle((0, H * .07, W, H * .3), fill=CREAM)
    strips(d, W, H, (True, True, True))
    tiles(d, (0, H * .62, W, H * .86), H * .04, TILE, mix(TILE, PAPER, .22))
    floor(im, W, H, H * .86, FLOOR_L, FLOOR, .14)
    return im


PLATES = {"bg.cells.hall": cells, "bg.cells.post": post, "bg.offices.filing": offices, "bg.yard.gate": yard, "bg.block.home": block}


def draw(name):
    """A plate at the tool's plate size, drawn at twice that and reduced."""
    return PLATES[name](PW * SS, PH * SS).resize((PW, PH), Image.LANCZOS)


if __name__ == "__main__":
    FINAL.mkdir(parents=True, exist_ok=True)
    for name in PLATES:
        draw(name).save(FINAL / f"{name}.png")
        print("wrote", f"final/gloss/{name}.png")
