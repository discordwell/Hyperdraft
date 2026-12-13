"""Style draft-1: each act's near ground, drawn in code under the figures' feet, over the painted place.

The painted place (bg.<act>.<name>) is the far and middle distance; from the ground line down, the ground is drawn
here, in the act's own ground colour (story 5.2), lit by the act's light. Grounds are kept quiet: a few large slabs or
seams in low contrast and soft sheen, nothing small where figures stand (L57).

  Act 1, Holy Ground: wet grey slate flags, the blue haze and the violet windows caught in them.
  Act 2, No Man's Land: pale grey concrete and dried mud, the trench's curve, the flares' white light.
  Act 3, The Deep End: sun-bleached pale concrete under the painted noon, a plinth's edge (its ropes are painted).
  Home: the old slate steps' landing under the rail.
"""
from PIL import Image, ImageDraw, ImageFilter

from kit import (BLEACHED, CONCRETE, HAZE, HAZE_DEEP, HAZE_PALE, MUD, NOON_PALE, SLATE, SLATE_DEEP, SLATE_SHEEN, STEEL,
                 WINDOW, glow, mix, vgrad)

ACT_GROUND = {
    "holy_ground": dict(top=mix(SLATE, HAZE_PALE, .25), mid=SLATE, bottom=SLATE_DEEP, seam=mix(SLATE_DEEP, HAZE_DEEP, .4), sheen=[(SLATE_SHEEN, .55), (WINDOW, .35)]),
    "no_mans_land": dict(top=mix(CONCRETE, HAZE_PALE, .3), mid=CONCRETE, bottom=mix(MUD, HAZE, .25), seam=mix(MUD, HAZE_DEEP, .25), sheen=[(HAZE_PALE, .35)]),
    "deep_end": dict(top=mix(BLEACHED, NOON_PALE, .35), mid=BLEACHED, bottom=mix(CONCRETE, HAZE_PALE, .3), seam=mix(CONCRETE, HAZE, .25), sheen=[(NOON_PALE, .3)]),
    "home": dict(top=mix(SLATE, HAZE_PALE, .2), mid=SLATE, bottom=SLATE_DEEP, seam=mix(SLATE_DEEP, HAZE_DEEP, .4), sheen=[(SLATE_SHEEN, .5)]),
}


def ground(im, act, y_g, W, H):
    """Draw the act's ground from y_g down to the bottom of a W by H screen, blending into the painted ground above."""
    g = ACT_GROUND[act]
    h = H - y_g
    band = vgrad((W, h), [(0, g["top"]), (.35, g["mid"]), (1, g["bottom"])])
    blend = Image.new("L", (W, h), 255)
    bd = ImageDraw.Draw(blend)
    fade = max(4, round(h * .1))
    for y in range(fade):
        bd.line([(0, y), (W, y)], fill=round(255 * y / fade))
    im.paste(band, (0, y_g), blend)
    d = ImageDraw.Draw(im)
    u = H / 1000
    vx = W * .5  # the vanishing point's x, far above
    if act in ("holy_ground", "home"):
        # big flags: rows that widen toward the viewer, joints that run back to the vanishing point
        ys = [y_g + h * t for t in (.14, .34, .62, 1.0)]
        for y in ys[:-1]:
            d.line([(0, y), (W, y)], fill=g["seam"], width=max(1, round(2 * u)))
        for i in range(-6, 7):
            x_far = vx + i * W * .11
            x_near = vx + i * W * .34
            d.line([(x_far, y_g + h * .14), (x_near, H)], fill=g["seam"], width=max(1, round(2 * u)))
    elif act == "no_mans_land":
        # the trench floor: its camber as one shallow line, and two long cracks between the plates and the hand
        pts = [(W * t, y_g + h * (.3 - .08 * (1 - (2 * t - 1) ** 2))) for t in [i / 24 for i in range(25)]]
        d.line(pts, fill=g["seam"], width=max(1, round(3 * u)), joint="curve")
        d.line([(W * .08, y_g + h * .42), (W * .3, y_g + h * .38), (W * .41, y_g + h * .45)], fill=g["seam"], width=max(1, round(2 * u)))
        d.line([(W * .62, y_g + h * .4), (W * .8, y_g + h * .46), (W * .95, y_g + h * .42)], fill=g["seam"], width=max(1, round(2 * u)))
    elif act == "deep_end":
        # the plinth's front edge and the slab joints
        edge = y_g + h * .08
        d.line([(0, edge), (W, edge)], fill=mix(g["seam"], STEEL, .2), width=max(1, round(3 * u)))
        for t in (.42, .8):
            d.line([(0, y_g + h * t), (W, y_g + h * t)], fill=g["seam"], width=max(1, round(1.5 * u)))
        for i in range(-5, 6):
            d.line([(vx + i * W * .16, edge), (vx + i * W * .42, H)], fill=g["seam"], width=max(1, round(1.5 * u)))
    # sheen: the light of the place caught in the ground, as long soft upright streaks
    for colour, strength in g["sheen"]:
        m = Image.new("L", (W, H), 0)
        md = ImageDraw.Draw(m)
        for cx, w in ((.18, .05), (.47, .08), (.78, .04)):
            md.rectangle([W * (cx - w / 2), y_g, W * (cx + w / 2), y_g + h * .7], fill=110)
        glow(im, m, colour, strength * .5, 24 * u)


def shadow(im, cx, y, w, H):
    """A figure's contact shadow on the ground: a soft deep-blue ellipse, never black."""
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).ellipse([cx - w / 2, y - w * .07, cx + w / 2, y + w * .07], fill=255)
    glow(im, m, HAZE_DEEP, .55, 5 * H / 1000)


def haze(im, y0, y1, colour, strength, H):
    """A band of the act's haze over the ground's far edge, so the figures stand in the air of the place."""
    W = im.width
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rectangle([0, y0, W, y1], fill=255)
    m = m.filter(ImageFilter.GaussianBlur((y1 - y0) * .5))
    glow(im, m, colour, strength, 0)
