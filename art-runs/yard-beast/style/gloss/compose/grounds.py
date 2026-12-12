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


# ---- the Deep Cells' rooms (T7 r7, LN165, 2026-12-12) -------------------------------------------------------------------
# Every fight stood in the one corridor (the lookers, T7 r5 to r7): a room the story names (the laundry, the boiler room,
# the padded cell, the isolation room ...) gets a plate of its own, in the Deep Cells' paint, its own furniture on its
# wall. All of it stands above the wall's foot, where no figure stands, so the figure band of a composed screen reads the
# floor as before (probed: yard/runs/beast/results/T7/r7/p0/fixer.md); what tells the room stands below a third of the
# plate's height, since a fight's stage shows the plate from about there down.


def room(W, H, doors=((.045, "shut", 0),), dado=.38):
    """A room of the Deep Cells: the hall's ceiling, frieze, tube lights, green gloss over a pool-tile dado, the same floor,
    and only the doors given (a room has one way in, not the hall's row of cells)."""
    im = Image.new("RGB", (W, H), WALL)
    d = ImageDraw.Draw(im)
    fy = H * WALL_FOOT
    d.rectangle((0, 0, W, H * .07), fill=CEIL)
    d.rectangle((0, H * .07, W, H * .175), fill=CREAM)
    strips(d, W, H, (True, True, True, False))
    tiles(d, (0, H * dado, W, fy), H * .04, TILE, mix(TILE, PAPER, .22))
    floor(im, W, H, fy, FLOOR_L, FLOOR)
    d = ImageDraw.Draw(im)
    for x, st, marks in doors:
        door(d, W * x, H * .2, fy, W * .085, DOOR, st, marks)
    return im, d, fy


def finish(im, W, H, fy):
    """The hall's emergency strip at the wall's foot and its ends falling off to the dark, on a room too."""
    strip = Image.new("L", (W, H), 0)
    ImageDraw.Draw(strip).rectangle((0, fy - H * .008, W, fy + H * .012), fill=255)
    glow(im, strip, (226, 252, 238), .5, H * .012)
    shade = Image.new("L", (W, H), 0)
    sd = ImageDraw.Draw(shade)
    sd.rectangle((0, 0, W * .04, H), fill=255)
    sd.rectangle((W * .96, 0, W, H), fill=255)
    glow(im, shade, DEEP, .4, W * .05)
    return im


def laundry(W, H):
    """The laundry (story a1-laundry): a row of dryers along the wall, each round door dark and going round."""
    im, d, fy = room(W, H)
    u = H / 470
    w = W * .1
    for i in range(6):
        x = W * .2 + i * w * 1.18
        top = fy - w * 1.05
        d.rectangle((x, top, x + w, fy), fill=CREAM_L, outline=INK, width=int(3 * u))
        d.rectangle((x, top, x + w, top + w * .18), fill=STEEL, outline=INK, width=int(3 * u))
        cx, cy, r = x + w / 2, top + w * .6, w * .32
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=STEEL_D, outline=INK, width=int(3 * u))
        d.ellipse((cx - r * .74, cy - r * .74, cx + r * .74, cy + r * .74), fill=DEEP)
        d.arc((cx - r * .5, cy - r * .5, cx + r * .5, cy + r * .5), 200 + i * 40, 320 + i * 40, fill=TILE_L, width=int(4 * u))
    return finish(im, W, H, fy)


def boiler(W, H):
    """The boiler room (story a1-barricade): a great round-ended boiler, its gauges, and pipes along the wall."""
    im, d, fy = room(W, H)
    u = H / 470
    for y in (.36, .41):
        d.rectangle((W * .12, H * y, W * .98, H * y + H * .022), fill=STEEL, outline=INK, width=int(3 * u))
    for x in (.18, .3, .42):
        d.rectangle((W * x, H * .36, W * x + H * .022, fy), fill=STEEL, outline=INK, width=int(3 * u))
    bx0, bx1, by0 = W * .55, W * .9, H * .24
    # the flue up out of its top into the ceiling, then the tank, a firebox door with a grille, one gauge, rivets
    d.rectangle((W * .8, 0, W * .8 + H * .05, by0 + H * .02), fill=STEEL_D, outline=INK, width=int(3 * u))
    d.rounded_rectangle((bx0, by0, bx1, fy), radius=(fy - by0) * .2, fill=DOOR, outline=INK, width=int(3 * u))
    fx0, fy0 = bx0 + (bx1 - bx0) * .12, by0 + (fy - by0) * .48
    d.rectangle((fx0, fy0, fx0 + (bx1 - bx0) * .3, fy - (fy - by0) * .1), fill=DOOR_D, outline=INK, width=int(3 * u))
    for k in range(1, 4):
        gx = fx0 + (bx1 - bx0) * .3 * k / 4
        d.line((gx, fy0 + H * .01, gx, fy - (fy - by0) * .1 - H * .01), fill=INK, width=int(2 * u))
    r = H * .03
    cx, cy = bx0 + (bx1 - bx0) * .72, by0 + (fy - by0) * .62
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=PAPER, outline=INK, width=int(3 * u))
    d.line((cx, cy, cx + r * .7, cy - r * .5), fill=INK, width=int(3 * u))
    for k in range(7):
        rx = bx0 + (bx1 - bx0) * (.1 + k * .13)
        d.ellipse((rx - 2 * u, by0 + H * .02 - 2 * u, rx + 2 * u, by0 + H * .02 + 2 * u), fill=DOOR_D)
    return finish(im, W, H, fy)


def showers(W, H):
    """The staff showers (story a1-showers): tile to the frieze, stalls with steel walls, a shower head over each."""
    im, d, fy = room(W, H, dado=.175)
    u = H / 470
    step = W * .13
    for i in range(6):
        x = W * .2 + i * step
        d.rectangle((x - H * .008, H * .3, x + H * .008, fy), fill=STEEL, outline=INK, width=int(2 * u))
        hx = x + step / 2
        d.rectangle((hx - H * .004, H * .3, hx + H * .004, H * .36), fill=STEEL_D)
        d.chord((hx - H * .03, H * .35, hx + H * .03, H * .4), 180, 360, fill=STEEL, outline=INK, width=int(2 * u))
    return finish(im, W, H, fy)


def padded(W, H):
    """The padded cell (story a1-padded): cream felt quilted in diamonds with a button at each corner, wall to floor."""
    im, d, fy = room(W, H, doors=())
    u = H / 470
    top = H * .175
    d.rectangle((0, top, W, fy), fill=CREAM_L)
    step = H * .11
    joint = mix(CREAM_L, INK, .16)
    x = -fy
    while x < W + fy:
        d.line((x, top, x + (fy - top), fy), fill=joint, width=int(2 * u))
        d.line((x, fy, x + (fy - top), top), fill=joint, width=int(2 * u))
        x += step
    y = top + step / 2
    row = 0
    while y < fy:
        x = (step / 2 if row % 2 else 0)
        while x < W:
            d.ellipse((x - 2.5 * u, y - 2.5 * u, x + 2.5 * u, y + 2.5 * u), fill=joint)
            x += step
        y += step / 2
        row += 1
    return finish(im, W, H, fy)


def isolation(W, H):
    """The isolation room (story a1-isolation): two heavy shut doors, a long observation window of night-blue glass, and
    the Site's hazard stripes along the wall. Its blank walls alone left a screen of it under the accepted screens' hues
    (T7 r7's probe: 3.66 against 3.83), since the hall's slate doors carry its blues."""
    im, d, fy = room(W, H, doors=((.045, "shut", 0), (.865, "shut", 0)))
    u = H / 470
    x0, x1, y0, y1 = W * .26, W * .78, H * .36, H * .48
    d.rectangle((x0 - 8 * u, y0 - 8 * u, x1 + 8 * u, y1 + 8 * u), fill=DOOR, outline=INK, width=int(3 * u))
    d.rectangle((x0, y0, x1, y1), fill=NIGHT_L, outline=INK, width=int(2 * u))
    d.polygon([(x0 + (x1 - x0) * .1, y1), (x0 + (x1 - x0) * .22, y0), (x0 + (x1 - x0) * .3, y0), (x0 + (x1 - x0) * .18, y1)], fill=mix(NIGHT_L, PAPER, .35))
    sy0, sy1 = H * .515, H * .545
    d.rectangle((W * .15, sy0, W * .84, sy1), fill=LEMON)
    x = W * .15
    while x + (sy1 - sy0) * 2 < W * .84:
        d.polygon([(x, sy1), (x + (sy1 - sy0), sy0), (x + (sy1 - sy0) * 2, sy0), (x + (sy1 - sy0), sy1)], fill=INK)
        x += (sy1 - sy0) * 2.4
    d.rectangle((W * .15, sy0, W * .84, sy1), outline=INK, width=int(2 * u))
    return finish(im, W, H, fy)


def fire_door(W, H):
    """The room with no door (story a1-fire-door): four blank walls and a brand-new fire door standing open in one."""
    im, d, fy = room(W, H, doors=((.46, "open", 0),))
    u = H / 470
    d.rectangle((W * .47, H * .145, W * .53, H * .18), fill=GREEN, outline=INK, width=int(2 * u))
    return finish(im, W, H, fy)


def crates(W, H):
    """The deep store (story a1-crates): crates stacked high along the wall, slate and sea-green."""
    im, d, fy = room(W, H)
    u = H / 470
    c = H * .12
    for i, (x, n) in enumerate(((.18, 3), (.31, 2), (.58, 3), (.71, 3), (.84, 2))):
        for k in range(n):
            x0, y1 = W * x, fy - k * c
            fill = (DOOR, SAGE, STEEL_D)[(i + k) % 3]
            d.rectangle((x0, y1 - c, x0 + c * 1.3, y1), fill=fill, outline=INK, width=int(3 * u))
            d.line((x0, y1 - c, x0 + c * 1.3, y1), fill=mix(fill, INK, .4), width=int(3 * u))
    return finish(im, W, H, fy)


def cupboard(W, H):
    """The prize cupboard (story a1-prizes): steel shelves of things nobody wanted: left shoes, a box of keys, a cup."""
    im, d, fy = room(W, H)
    u = H / 470
    for y in (.38, .46, .54):
        d.rectangle((W * .2, H * y, W * .92, H * y + H * .016), fill=STEEL, outline=INK, width=int(2 * u))
        for i in range(7):
            sx = W * (.23 + i * .1)
            d.chord((sx, H * y - H * .035, sx + W * .04, H * y + H * .02), 180, 360, fill=(CREAM, LILAC, TILE_L)[i % 3], outline=INK, width=int(2 * u))
    d.rectangle((W * .5, H * .49, W * .56, H * .54), fill=DOOR_D, outline=INK, width=int(2 * u))
    d.polygon([(W * .8, H * .31), (W * .84, H * .31), (W * .83, H * .36), (W * .81, H * .36)], fill=STEEL, outline=INK)
    return finish(im, W, H, fy)


def gym(W, H):
    """The gym (story a1-gym): wall bars from the frieze to the floor, a ladder of rungs."""
    im, d, fy = room(W, H)
    u = H / 470
    for k in range(4):
        x0 = W * (.36 + k * .14)
        x1 = x0 + W * .1
        for x in (x0, x1):
            d.rectangle((x - H * .007, H * .19, x + H * .007, fy), fill=CREAM_L, outline=INK, width=int(2 * u))
        y = H * .23
        while y < fy - H * .02:
            d.line((x0, y, x1, y), fill=INK, width=int(4 * u))
            y += H * .045
    return finish(im, W, H, fy)


def lockers(W, H):
    """The night shift's lockers (story a1-mid): a row of tall steel lockers, every one hanging open but the one on the end."""
    im, d, fy = room(W, H)
    u = H / 470
    n = 9
    lw = W * .075
    top = H * .2
    # every inside first, then the doors swung out over them, so each open door stands in front of its neighbour
    for i in range(n):
        x = W * .18 + i * lw
        d.rectangle((x, top, x + lw * .92, fy), fill=STEEL if i == n - 1 else DEEP, outline=INK, width=int(3 * u))
    for i in range(n):
        x = W * .18 + i * lw
        if i == n - 1:
            for v in (.1, .14):
                d.line((x + lw * .2, top + (fy - top) * v, x + lw * .7, top + (fy - top) * v), fill=STEEL_D, width=int(3 * u))
            continue
        d.polygon([(x + lw * .92, top), (x + lw * 1.3, top + (fy - top) * .05), (x + lw * 1.3, fy - (fy - top) * .03), (x + lw * .92, fy)], fill=STEEL, outline=INK, width=int(3 * u))
    return finish(im, W, H, fy)


def nine(W, H):
    """Cell Nine (story a1-late): its walls covered in tally marks, in rows of a hundred."""
    im, d, fy = room(W, H, doors=((.045, "open", 0),))
    u = H / 470
    for r in range(4):
        y = H * (.35 + r * .055)
        x = W * .16 + (r % 2) * W * .02
        while x < W * .95:
            tally(d, x, y, H * .03, 5, INK, int(2 * u))
            x += W * .045
    return finish(im, W, H, fy)


PLATES = {"bg.cells.hall": cells, "bg.cells.post": post, "bg.offices.filing": offices, "bg.yard.gate": yard, "bg.block.home": block}
# The rooms of the Deep Cells (LN165): each `bg.cells.<room>`, read by the client's backdrop by case (client/art.tsx).
ROOMS = {"bg.cells.laundry": laundry, "bg.cells.boiler": boiler, "bg.cells.showers": showers, "bg.cells.padded": padded, "bg.cells.isolation": isolation, "bg.cells.fire_door": fire_door, "bg.cells.crates": crates, "bg.cells.cupboard": cupboard, "bg.cells.gym": gym, "bg.cells.lockers": lockers, "bg.cells.nine": nine}
PLATES.update(ROOMS)


def draw(name):
    """A plate at the tool's plate size, drawn at twice that and reduced."""
    return PLATES[name](PW * SS, PH * SS).resize((PW, PH), Image.LANCZOS)


if __name__ == "__main__":
    FINAL.mkdir(parents=True, exist_ok=True)
    for name in PLATES:
        draw(name).save(FINAL / f"{name}.png")
        print("wrote", f"final/gloss/{name}.png")
