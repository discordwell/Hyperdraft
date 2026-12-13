"""This draft's places, drawn in code: the three countries of the line and the cab, each from the story's own ground,
light and dark (story synthesis 5.2 and 13), lit by the lime moon. Nothing here is generated.

  python3 grounds.py          writes ../final/bg.<act>.<place>.png at 1920 x 1080 (what the art check reads as plates)

Each place is a function of the screen's size, so a composed screen draws its own at its own aspect: `draw(name, W,
H, rail)` returns the picture, with the rail (where the train's wheels and the foes' feet stand) at `rail` of the height.

- The Low Country (Act 1): a violet dusk that never ends, the moon high in it; grey-green dead grass lit lime; bone-pale
  dust under the line; pens to the horizon; small blue-white branding fires far off; plum shadow.
- The Steerworks (Act 2): iron-blue smoke; the moon on the horizon behind white steam that it lights lime; chimneys
  stacked like haystacks; blue-white furnace mouths; blue-grey slag; loudspeakers on poles beside the line.
- Over the Moon (Act 3): deep bottle green above, the moon below the line lighting everything from beneath; violet
  rock; a trestle burning lime-white behind the train; an ash-grey ridge ahead; the Drovers as enormous silhouettes in
  the smoke; pale rose and lemon at the rim.
- The cab (home): black-green iron, the firebox's lime-white fire, the gauges, the Devil's coat on its hook, and the
  violet dusk through the pointed window.

Shapes are flat with soft gradients, few edges in the band where figures stand (L57): the busy work is kept to the sky
and the ground under the hand.
"""
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from frame import BOTTLE, BOTTLE_2, LIME, LIME_W, PLUM, IRON, STEEL, STEEL_D, ROSE, WHITE_BLUE, mix, glow  # noqa: E402

FINAL = HERE.parent / "final"


def vgrad(W, H, stops):
    """A vertical gradient through (t, rgb) stops."""
    ys = np.linspace(0, 1, H)[:, None]
    ts = [s[0] for s in stops]
    out = np.zeros((H, 1, 3))
    for c in range(3):
        out[:, 0, c] = np.interp(ys[:, 0], ts, [s[1][c] for s in stops])
    return Image.fromarray(np.repeat(out, W, axis=1).astype(np.uint8), "RGB")


def soft_noise(W, H, seed, scale, amp):
    """Low-frequency paint: a few big soft blotches, too gentle to make an edge."""
    rnd = np.random.default_rng(seed)
    small = rnd.normal(0, 1, (max(2, H // scale), max(2, W // scale)))
    im = Image.fromarray(((small - small.min()) / (np.ptp(small) + 1e-9) * 255).astype(np.uint8), "L").resize((W, H), Image.BICUBIC)
    return (np.asarray(im).astype(float) / 255 - 0.5) * 2 * amp


def paint(im, seed, amp=4, scale=90):
    a = np.asarray(im).astype(float)
    n = soft_noise(im.width, im.height, seed, scale, amp)
    return Image.fromarray(np.clip(a + n[..., None], 0, 255).astype(np.uint8), "RGB")


def ridge(W, base, amp, seed, step=None, rough=0.55):
    """A skyline: points along the width by midpoint displacement."""
    rnd = random.Random(seed)
    n = 65
    ys = [0.0] * n
    ys[0], ys[-1] = rnd.uniform(-1, 1), rnd.uniform(-1, 1)
    span, a = n - 1, 1.0
    while span > 1:
        half = span // 2
        for i in range(half, n - 1, span):
            ys[i] = (ys[i - half] + ys[i + half]) / 2 + rnd.uniform(-a, a)
        span, a = half, a * rough
    return [(W * i / (n - 1), base + amp * y) for i, y in enumerate(ys)]


def band(d, W, y0, H, col):
    """A flat band from y0 to the bottom, when y0 is on the picture."""
    if y0 < H:
        d.rectangle((0, y0, W, H), fill=col)


def fill_below(d, pts, H, col):
    d.polygon(pts + [(pts[-1][0], H), (pts[0][0], H)], fill=col)


def moon(im, cx, cy, r, halo=2.6, face=(216, 242, 150)):
    """The lime moon: a wide soft halo, the disc, and its seas laid in a slightly deeper lime."""
    W, H = im.size
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse((cx - r * halo, cy - r * halo, cx + r * halo, cy + r * halo), fill=150)
    glow(im, m, LIME, 0.35, r * 1.1)
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse((cx - r * 1.25, cy - r * 1.25, cx + r * 1.25, cy + r * 1.25), fill=255)
    glow(im, m, mix(LIME, LIME_W, .4), 0.45, r * 0.25)
    d = ImageDraw.Draw(im)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=face)
    sea = mix(face, LIME, .45)
    rnd = random.Random(7)
    for _ in range(5):
        a, rr_ = rnd.uniform(0, math.tau), rnd.uniform(0.15, 0.55) * r
        sx, sy = cx + math.cos(a) * rr_ * 0.9, cy + math.sin(a) * rr_ * 0.9
        s = rnd.uniform(0.14, 0.3) * r
        lay = Image.new("L", (W, H), 0)
        ImageDraw.Draw(lay).ellipse((sx - s, sy - s * 0.8, sx + s, sy + s * 0.8), fill=255)
        disc = Image.new("L", (W, H), 0)
        ImageDraw.Draw(disc).ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
        lay = Image.fromarray(np.minimum(np.asarray(lay.filter(ImageFilter.GaussianBlur(s * 0.3))), np.asarray(disc)))
        im.paste(Image.new("RGB", (W, H), sea), (0, 0), lay.point(lambda v: int(v * 0.6)))


def blob(im, box, col, alpha, blur):
    W, H = im.size
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse(box, fill=255)
    glow(im, m, col, alpha, blur)


def smoke(im, cx, cy, w, h, col, alpha, seed, n=7):
    """A drift of smoke or steam: overlapping soft ellipses."""
    rnd = random.Random(seed)
    for _ in range(n):
        x = cx + rnd.uniform(-w / 2, w / 2)
        y = cy + rnd.uniform(-h / 2, h / 2)
        s = rnd.uniform(0.25, 0.5) * h
        blob(im, (x - s * 1.6, y - s, x + s * 1.6, y + s), col, alpha, s * 0.5)


def track(d, W, y, u, bed, tie, rail=STEEL, lit=LIME, x0=0, x1=None):
    """The line, side-on: a bed under it, the ends of the ties, and the near rail with the moon on its top."""
    x1 = W if x1 is None else x1
    d.rectangle((x0, y + 4 * u, x1, y + 26 * u), fill=bed)
    step = 34 * u
    x = x0 - (x0 % step)
    while x < x1:
        d.rectangle((x, y + 6 * u, x + 20 * u, y + 16 * u), fill=tie)
        x += step
    d.rectangle((x0, y - 5 * u, x1, y + 6 * u), fill=mix(rail, BOTTLE, .35))
    d.rectangle((x0, y - 5 * u, x1, y - 2 * u), fill=lit)


def fence(d, W, y, h, u, col, seed, x0=0, x1=None, gap=110):
    """A wire fence: posts and three slack wires."""
    x1 = W if x1 is None else x1
    rnd = random.Random(seed)
    xs = []
    x = x0
    while x < x1:
        xs.append(x)
        x += gap * u * rnd.uniform(0.85, 1.15)
    for x in xs:
        d.line([(x, y), (x + rnd.uniform(-2, 2) * u, y - h)], fill=col, width=max(1, int(4 * u)))
    for k in (0.3, 0.6, 0.9):
        for a, b in zip(xs, xs[1:]):
            d.line([(a, y - h * k), ((a + b) / 2, y - h * k + 4 * u), (b, y - h * k)], fill=col, width=max(1, int(1.5 * u)), joint="curve")


def rider(d, x, y, s, col, facing=1, hat_horns=True):
    """A rider on a horse as one flat silhouette: what the Drovers are in the smoke."""
    f = facing
    body = [(x - 0.55 * s * f, y - 0.95 * s), (x + 0.55 * s * f, y - 1.0 * s), (x + 0.6 * s * f, y - 0.7 * s), (x - 0.6 * s * f, y - 0.62 * s)]
    d.polygon(body, fill=col)
    d.polygon([(x + 0.45 * s * f, y - 0.98 * s), (x + 0.8 * s * f, y - 1.45 * s), (x + 1.0 * s * f, y - 1.42 * s), (x + 0.75 * s * f, y - 0.85 * s)], fill=col)  # neck
    d.polygon([(x + 0.8 * s * f, y - 1.48 * s), (x + 1.18 * s * f, y - 1.3 * s), (x + 1.12 * s * f, y - 1.2 * s), (x + 0.86 * s * f, y - 1.3 * s)], fill=col)  # head
    for lx, ang in ((-0.45, -0.25), (-0.3, 0.2), (0.35, -0.2), (0.5, 0.3)):
        bx = x + lx * s * f
        d.line([(bx, y - 0.7 * s), (bx + ang * s * 0.4 * f, y - 0.35 * s), (bx + ang * s * 0.2 * f, y)], fill=col, width=max(1, int(s * 0.09)))
    d.polygon([(x - 0.6 * s * f, y - 0.92 * s), (x - 1.0 * s * f, y - 0.6 * s), (x - 0.9 * s * f, y - 0.55 * s), (x - 0.55 * s * f, y - 0.8 * s)], fill=col)  # tail
    d.polygon([(x - 0.15 * s * f, y - 0.98 * s), (x + 0.2 * s * f, y - 0.98 * s), (x + 0.14 * s * f, y - 1.6 * s), (x - 0.12 * s * f, y - 1.6 * s)], fill=col)  # torso
    d.ellipse((x - 0.12 * s, y - 1.82 * s, x + 0.14 * s, y - 1.56 * s), fill=col)
    d.ellipse((x - 0.42 * s, y - 1.76 * s, x + 0.44 * s, y - 1.66 * s), fill=col)  # brim
    if hat_horns:
        for sgn in (-1, 1):
            d.line([(x + sgn * 0.12 * s, y - 1.74 * s), (x + sgn * 0.24 * s, y - 1.95 * s)], fill=col, width=max(1, int(s * 0.05)))


def tongue(x, y, h, w, lean, n=12):
    """One tongue of flame: two curved sides from a wide base to a tip that leans."""
    tip = (x + lean, y - h)
    left = [((1 - t) ** 2 * (x - w) + 2 * (1 - t) * t * (x - w * 0.5 + lean * 0.2) + t * t * tip[0], (1 - t) ** 2 * y + 2 * (1 - t) * t * (y - h * 0.55) + t * t * tip[1]) for t in [i / n for i in range(n + 1)]]
    right = [((1 - t) ** 2 * (x + w) + 2 * (1 - t) * t * (x + w * 0.4 + lean * 0.6) + t * t * tip[0], (1 - t) ** 2 * y + 2 * (1 - t) * t * (y - h * 0.4) + t * t * tip[1]) for t in [i / n for i in range(n + 1)]]
    return left + right[::-1]


def drovers(im, W, H, u, at):
    """The Drovers, enormous riders in the smoke (story 5.2; LN221 "enormous silhouettes moving through the smoke"):
    the mounted rider's own painted outline (the Devil's final, his hands ride as he does), filled with the act's
    dark and softened by the smoke; drawn in code from a painted alpha, with no face, no eyes and nothing of his but
    the shape. With no such final yet, a rider drawn in code stands in."""
    src = FINAL / "char.villain.idle.png"
    for x, base, h in at:
        if src.exists():
            a = Image.open(src).getchannel("A")
            a = a.crop(a.getbbox())
            k = H * h / a.height
            a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.LANCZOS)
            m = Image.new("L", (W, H), 0)
            m.paste(a, (round(W * x - a.width / 2), round(H * base - a.height)))
        else:
            m = Image.new("L", (W, H), 0)
            rider(ImageDraw.Draw(m), W * x, H * base, H * h * 0.55, 255, 1)
        im.paste(Image.new("RGB", (W, H), (22, 44, 36)), (0, 0), m.filter(ImageFilter.GaussianBlur(7 * u)).point(lambda v: int(v * 0.85)))


def flames(im, x0, x1, y, h, u, seed, col=(206, 244, 140), core=(246, 252, 210), n=None):
    """Fire on the trestle: lime-white and lemon tongues that curl back in the train's wind, never orange."""
    rnd = random.Random(seed)
    W, H = im.size
    n = n or max(3, int((x1 - x0) / (34 * u)))
    tongues = []
    for i in range(n):
        x = x0 + (x1 - x0) * (i + rnd.uniform(0.1, 0.9)) / n
        hh = h * rnd.uniform(0.45, 1.0)
        wd = 40 * u * rnd.uniform(0.8, 1.3)
        lean = -hh * rnd.uniform(0.15, 0.45)  # the wind of the train's passing bends them back
        tongues.append((x, hh, wd, lean))
    m = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(m)
    for x, hh, wd, lean in tongues:
        md.polygon(tongue(x, y, hh, wd, lean), fill=255)
    glow(im, m, LIME, 0.6, 28 * u)
    d = ImageDraw.Draw(im)
    for x, hh, wd, lean in sorted(tongues, key=lambda t: -t[1]):
        d.polygon(tongue(x, y, hh, wd, lean), fill=col)
        d.polygon(tongue(x + wd * 0.1, y, hh * 0.55, wd * 0.5, lean * 0.6), fill=core)


def trestle(im, W, H, y, u, x0, x1, wood=(104, 98, 88), lit=LIME, seed=3):
    """A timber trestle under the line, side-on: a deck of heavy beams; under it a post at every bent, girts across the
    whole span at every storey, and a pair of cross braces in every panel between two bents, going down out of sight.
    The moon below lights the undersides lime."""
    d = ImageDraw.Draw(im)
    deck_h = 26 * u
    dark = mix(wood, BOTTLE, .4)
    edge = mix(dark, lit, .45)
    top = y + 4 * u + deck_h
    d.rectangle((x0, y + 4 * u, x1, top), fill=wood)
    d.rectangle((x0, top - 6 * u, x1, top), fill=mix(wood, lit, .6))
    bent, storey = 210 * u, 165 * u
    xs = []
    x = x0 + 40 * u
    while x <= x1:
        xs.append(x)
        x += bent
    rows = []
    yy = top + storey
    while yy < H + storey:
        rows.append(yy)
        yy += storey
    brace = mix(dark, lit, .45)
    for a_, b_ in zip([x0 - bent + 40 * u] + xs, xs):  # cross braces, thin and soft, behind
        ya = top
        for yb in rows:
            d.line([(a_, ya), (b_, yb)], fill=brace, width=max(1, int(5 * u)))
            d.line([(b_, ya), (a_, yb)], fill=brace, width=max(1, int(5 * u)))
            ya = yb
    for yb in rows:  # girts across the span
        d.line([(x0, yb), (xs[-1], yb)], fill=dark, width=max(1, int(9 * u)))
        d.line([(x0, yb + 4 * u), (xs[-1], yb + 4 * u)], fill=edge, width=max(1, int(3 * u)))
    for x in xs:  # the posts, heavy, lit on their undersides
        d.line([(x, top), (x, H)], fill=dark, width=max(1, int(18 * u)))
        d.line([(x + 7 * u, top), (x + 7 * u, H)], fill=edge, width=max(1, int(4 * u)))


# ---- the places ---------------------------------------------------------------------------------------------------

def low_country(W, H, rail=0.66, moon_at=(0.80, 0.16, 0.085), hz_at=0.47):
    """Act 1: the Low Country."""
    u = H / 1440
    hz = H * hz_at
    im = vgrad(W, H, [(0, (52, 42, 82)), (0.28, (84, 68, 116)), (hz / H - 0.02, (150, 120, 156)), (hz / H, (164, 140, 160)), (1, (60, 60, 56))])
    im = paint(im, 11, 4)
    moon(im, W * moon_at[0], H * moon_at[1], H * moon_at[2])
    smoke(im, W * 0.35, H * 0.2, W * 0.5, H * 0.08, (122, 102, 146), 0.35, 4)
    d = ImageDraw.Draw(im)
    # the range: three planes, far to near, each a little greener and brighter where the moon falls on it
    far = ridge(W, hz, 6 * u, 21, rough=0.5)
    fill_below(d, far, H, (118, 120, 120))
    # pens to the horizon: rows of low fence
    for row, (yy, col) in enumerate(((hz + 6 * u, (96, 86, 112)), (hz + 18 * u, (88, 78, 104)), (hz + 34 * u, (80, 70, 96)))):
        x = -((row * 37) % 60) * u
        while x < W:
            d.rectangle((x, yy - (5 + row * 2) * u, x + (48 + row * 10) * u, yy), outline=col, width=max(1, int((1 + row) * u)))
            x += (64 + row * 14) * u
    for fx in (0.18, 0.47, 0.71):  # branding fires far off, blue-white
        cx, cy = W * fx, hz + 16 * u
        blob(im, (cx - 40 * u, cy - 30 * u, cx + 40 * u, cy + 20 * u), WHITE_BLUE, 0.5, 14 * u)
        ImageDraw.Draw(im).ellipse((cx - 5 * u, cy - 7 * u, cx + 5 * u, cy + 3 * u), fill=(226, 238, 255))
    d = ImageDraw.Draw(im)
    mid = ridge(W, hz + 70 * u, 14 * u, 22)
    fill_below(d, mid, H, (112, 136, 92))
    lit = ridge(W, hz + 120 * u, 18 * u, 23)
    fill_below(d, lit, H, (130, 160, 88))
    fence(d, W, hz + 112 * u, 46 * u, u, PLUM, 5, gap=150)
    # the moon lays lime on the tops of the grass; the dust of the line is bone-pale
    y = H * rail
    top = int(min(p[1] for p in lit))
    grad = vgrad(W, H - top, [(0, (136, 168, 90)), (0.5, (118, 146, 84)), (1, (92, 112, 70))])
    mask = Image.new("L", (W, H), 0)
    fill_below(ImageDraw.Draw(mask), lit, H, 255)
    im.paste(grad, (0, top), mask.crop((0, top, W, H)))
    d = ImageDraw.Draw(im)
    d.rectangle((0, y - 30 * u, W, y + 40 * u), fill=(196, 200, 166))
    d.rectangle((0, y + 40 * u, W, y + 52 * u), fill=(160, 166, 132))
    track(d, W, y, u, (164, 166, 140), (130, 124, 126))
    band(d, W, y + 52 * u, H, (78, 92, 64))
    band(d, W, y + 140 * u, H, (62, 74, 56))
    return paint(im, 12, 3, 60)


def steerworks(W, H, rail=0.66):
    """Act 2: the Steerworks."""
    u = H / 1440
    hz = H * 0.5
    im = vgrad(W, H, [(0, (30, 44, 80)), (0.3, (50, 72, 116)), (hz / H, (104, 130, 164)), (hz / H + 0.01, (92, 104, 124)), (1, (70, 76, 86))])
    im = paint(im, 31, 4)
    moon(im, W * 0.30, hz - H * 0.02, H * 0.13, halo=2.2)
    # steam in front of the moon, lit lime on its moon side
    smoke(im, W * 0.32, hz - H * 0.06, W * 0.36, H * 0.12, (214, 236, 176), 0.45, 8, n=9)
    smoke(im, W * 0.62, H * 0.24, W * 0.4, H * 0.1, (150, 166, 186), 0.35, 9)
    d = ImageDraw.Draw(im)
    gun = (52, 62, 80)
    # the works: sheds with sawtooth roofs, chimneys stacked like haystacks, a crane
    rnd = random.Random(41)
    x = 0
    while x < W:
        w = rnd.uniform(140, 260) * u
        h = rnd.uniform(60, 120) * u
        teeth = max(2, int(w / (40 * u)))
        pts = [(x, hz)]
        for t in range(teeth):
            tx = x + w * t / teeth
            pts += [(tx, hz - h), (tx + w / teeth, hz - h - 26 * u), (tx + w / teeth, hz - h)]
        pts += [(x + w, hz)]
        d.polygon(pts, fill=gun)
        x += w + rnd.uniform(10, 60) * u
    for cx in (0.08, 0.14, 0.52, 0.58, 0.63, 0.86, 0.9):  # the stacks, in clumps
        sx, top = W * cx, hz - rnd.uniform(220, 330) * u
        d.polygon([(sx - 18 * u, hz), (sx - 9 * u, top), (sx + 9 * u, top), (sx + 18 * u, hz)], fill=mix(gun, BOTTLE, .2))
        smoke(im, sx + 60 * u, top - 50 * u, 160 * u, 70 * u, (128, 140, 160), 0.3, int(cx * 100), n=4)
        d = ImageDraw.Draw(im)
    d.line([(W * 0.72, hz), (W * 0.72, hz - 260 * u), (W * 0.82, hz - 240 * u)], fill=gun, width=max(1, int(8 * u)))
    d.line([(W * 0.82, hz - 240 * u), (W * 0.82, hz - 160 * u)], fill=gun, width=max(1, int(3 * u)))
    for fx in (0.11, 0.55, 0.88):  # furnace mouths, blue-white
        cx, cy = W * fx, hz - 30 * u
        blob(im, (cx - 70 * u, cy - 50 * u, cx + 70 * u, cy + 40 * u), WHITE_BLUE, 0.6, 18 * u)
        ImageDraw.Draw(im).rounded_rectangle((cx - 20 * u, cy - 22 * u, cx + 20 * u, cy + 10 * u), radius=int(12 * u), fill=(220, 234, 255))
    d = ImageDraw.Draw(im)
    # the slag flats
    flats = ridge(W, hz + 30 * u, 8 * u, 43)
    fill_below(d, flats, H, (110, 126, 150))
    nearer = ridge(W, hz + 110 * u, 12 * u, 44)
    fill_below(d, nearer, H, (150, 166, 184))
    blob(im, (W * 0.05, hz + 60 * u, W * 0.6, hz + 220 * u), (200, 230, 160), 0.35, 60 * u)  # the moon's sheen on the slag
    d = ImageDraw.Draw(im)
    y = H * rail
    for px in (0.12, 0.42, 0.74):  # loudspeakers on poles beside the line
        x0 = W * px
        d.line([(x0, y - 20 * u), (x0, y - 330 * u)], fill=gun, width=max(1, int(7 * u)))
        d.polygon([(x0, y - 320 * u), (x0 + 50 * u, y - 350 * u), (x0 + 50 * u, y - 286 * u), (x0, y - 304 * u)], fill=gun)
        d.line([(x0 - 30 * u, y - 260 * u), (x0 + 30 * u, y - 260 * u)], fill=gun, width=max(1, int(4 * u)))
    d.rectangle((0, y - 24 * u, W, y + 40 * u), fill=(118, 128, 142))
    track(d, W, y, u, (96, 104, 118), (80, 88, 104))
    band(d, W, y + 40 * u, H, (78, 86, 98))
    band(d, W, y + 140 * u, H, (62, 70, 84))
    return paint(im, 32, 3, 60)


def buttes(W, base, seed, u, n=7, hmin=60, hmax=220):
    """A line of flat-topped buttes and mesas along `base`: a list of polygons, each standing on the base."""
    rnd = random.Random(seed)
    shapes = []
    x = -rnd.uniform(0, 80) * u
    while x < W:
        w = rnd.uniform(0.6, 1.6) * W / n
        h = rnd.uniform(hmin, hmax) * u
        slope = rnd.uniform(0.08, 0.2) * w
        shapes.append([(x, base + 2 * u), (x + slope, base - h), (x + w - slope, base - h - rnd.uniform(-8, 8) * u), (x + w, base + 2 * u)])
        x += w * rnd.uniform(0.55, 0.9)
    return shapes


def lit_from_below(im, shapes, H, top_col, foot_col, y0, y1, base=None):
    """Fill shapes (and everything under `base`) with a gradient: their own colour at y0, the moon's light at y1."""
    W = im.width
    g = vgrad(W, H, [(0, top_col), (max(0.0, y0 / H), top_col), (min(1.0, y1 / H), foot_col), (1, foot_col)])
    m = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(m)
    for sh in shapes:
        md.polygon(sh, fill=255)
    if base is not None:
        md.rectangle((0, base, W, H), fill=255)
    im.paste(g, (0, 0), m)


def over_the_moon(W, H, rail=0.62, ridge_from=0.66):
    """Act 3: over the moon. The line is on a trestle over the canyon from the left edge to `ridge_from` of the width,
    where it runs onto an ash-grey ridge level with the track. The moon is below the line."""
    u = H / 1440
    y = H * rail
    im = vgrad(W, H, [(0, (28, 58, 44)), (0.3, (36, 74, 56)), (0.5, (58, 100, 70)), (0.75, (140, 186, 96)), (1, (196, 232, 120))])
    im = paint(im, 51, 4)
    # first light at the rim, far ahead: pale rose over lemon, low on the right
    blob(im, (W * 0.70, H * 0.26, W * 1.3, H * 0.46), (228, 196, 210), 0.6, 70 * u)
    blob(im, (W * 0.82, H * 0.34, W * 1.2, H * 0.44), (238, 240, 178), 0.55, 34 * u)
    # the Drovers: enormous riders in the smoke, darker than the sky, their tops lost in it
    drovers(im, W, H, u, [(0.24, 0.52, 0.40), (0.52, 0.49, 0.33)])
    smoke(im, W * 0.38, H * 0.16, W * 0.8, H * 0.12, (60, 92, 72), 0.55, 52, n=12)
    smoke(im, W * 0.30, H * 0.30, W * 0.5, H * 0.06, (76, 110, 84), 0.4, 57, n=6)
    # violet rock: two lines of buttes, the far one hazed, both lit lime from below at their feet
    far = buttes(W, H * 0.47, 61, u, n=6, hmin=50, hmax=150)
    lit_from_below(im, far, H, (112, 96, 132), (176, 200, 128), H * 0.36, H * 0.56, base=H * 0.47)
    near = buttes(W, H * 0.55, 62, u, n=5, hmin=70, hmax=200)
    lit_from_below(im, near, H, (88, 66, 110), (170, 196, 116), H * 0.42, H * 0.66, base=H * 0.55)
    # the canyon's depth under the line: a deep green, so the moon down in it reads as a disc
    depth = vgrad(W, H - int(y), [(0, (92, 120, 84)), (0.25, (52, 90, 66)), (1, (34, 66, 50))])
    im.paste(depth, (0, int(y)))
    moon(im, W * 0.15, H * 0.95, H * 0.25, halo=2.0)
    d = ImageDraw.Draw(im)
    # the ash-grey ridge ahead, level with the track: grass on top, violet rock under it lit lime from below
    rx = W * ridge_from
    top = [(rx + 40 * u, y + 8 * u)] + [(xx, y + 8 * u + 6 * u * math.sin(xx / (70 * u))) for xx in np.linspace(rx + 120 * u, W, 16)]
    face = [(rx - 140 * u, H), (rx - 60 * u, y + 120 * u), (rx + 40 * u, y + 8 * u)] + top[1:] + [(W, H)]
    lit_from_below(im, [face], H, (100, 76, 120), (168, 190, 120), y + 60 * u, H)
    d = ImageDraw.Draw(im)
    grass = [(rx - 50 * u, y + 84 * u), (rx + 40 * u, y + 8 * u)] + top[1:] + [(W, y + 110 * u)] + [(xx, y + 100 * u + 10 * u * math.sin(xx / (50 * u))) for xx in np.linspace(W, rx + 40 * u, 14)]
    d.polygon(grass, fill=(150, 156, 136))
    d.line([(rx + 40 * u, y + 8 * u)] + top[1:], fill=(200, 224, 150), width=max(1, int(6 * u)))
    d.line([(rx + 40 * u, y + 8 * u)] + top[1:], fill=(196, 214, 150), width=max(1, int(5 * u)))
    # the trestle, and the fire on it behind the train
    trestle(im, W, H, y, u, 0, rx + 60 * u)
    d = ImageDraw.Draw(im)
    track(d, W, y, u, (84, 82, 76), (70, 66, 64))
    smoke(im, W * 0.05, y - 260 * u, W * 0.12, 220 * u, (88, 120, 90), 0.5, 58, n=8)
    flames(im, -10 * u, W * 0.10, y + 4 * u, 120 * u, u, 55)
    blob(im, (W * 0.08, H * 0.40, W * 0.26, H * 0.52), LIME, 0.45, 30 * u)  # a far trestle burning on the canyon's rim
    flames(im, W * 0.11, W * 0.22, H * 0.47, 40 * u, u, 56, n=4)
    return paint(im, 52, 3, 60)


def pointed_arch(x0, y0, x1, y1, n=24):
    """A Gothic pointed window: two arcs of radius its width meeting at the apex on y0, straight sides to y1."""
    w = x1 - x0
    ys = y0 + w * math.sqrt(3) / 2
    pts = [(x0, y1), (x0, ys)]
    pts += [(x1 + w * math.cos(math.radians(180 - 60 * i / n)), ys - w * math.sin(math.radians(180 - 60 * i / n))) for i in range(1, n + 1)]
    pts += [(x0 + w * math.cos(math.radians(60 - 60 * i / n)), ys - w * math.sin(math.radians(60 - 60 * i / n))) for i in range(1, n + 1)]
    pts += [(x1, y1)]
    return pts


def cab(W, H, rail=None):
    """Home: the cab of the stolen engine."""
    u = H / 1440
    iron = (40, 66, 54)
    im = vgrad(W, H, [(0, (34, 58, 46)), (0.7, (44, 72, 58)), (1, (52, 80, 62))])
    im = paint(im, 61, 3)
    d = ImageDraw.Draw(im)
    for sx in np.linspace(W * 0.08, W, 6):  # plate seams and rivets
        d.line([(sx, 0), (sx, H * 0.78)], fill=mix(iron, BOTTLE, .5), width=max(1, int(4 * u)))
        for yy in np.arange(40 * u, H * 0.78, 70 * u):
            d.ellipse((sx + 10 * u, yy, sx + 18 * u, yy + 8 * u), fill=mix(iron, STEEL, .4))
    # the window: a pointed arch on the right, the violet dusk and the moon through it
    narrow = W / H < 1.5  # a 4:3 screen: the window and the firebox move out to the sides, so Daisy stands on iron
    wx0, wx1, wy0, wy1 = W * (0.70 if narrow else 0.64), W * (0.96 if narrow else 0.92), H * 0.10, H * 0.58
    win = low_country(int(wx1 - wx0), int(wy1 - wy0), rail=0.98, moon_at=(0.62, 0.42, 0.11), hz_at=0.62)
    arch = pointed_arch(0, 0, win.width, win.height)
    wm = Image.new("L", win.size, 0)
    ImageDraw.Draw(wm).polygon(arch, fill=255)
    im.paste(win, (int(wx0), int(wy0)), wm)
    d = ImageDraw.Draw(im)
    d.line([(wx0 + x, wy0 + yy) for x, yy in arch] + [(wx0 + arch[0][0], wy0 + arch[0][1])], fill=STEEL_D, width=max(1, int(16 * u)), joint="curve")
    d.line([((wx0 + wx1) / 2, wy0 + win.height * 0.2), ((wx0 + wx1) / 2, wy1)], fill=STEEL_D, width=max(1, int(8 * u)))
    # the throttle: a long steel lever with a round knob, under the window
    tx = W * (0.08 if narrow else 0.0)
    d.line([(W * 0.66 + tx, H * 0.84), (W * 0.74 + tx, H * 0.6)], fill=STEEL, width=max(1, int(14 * u)))
    d.ellipse((W * 0.74 + tx - 18 * u, H * 0.6 - 18 * u, W * 0.74 + tx + 18 * u, H * 0.6 + 18 * u), fill=STEEL)
    # the coal at the tender's door, on the far left: one heap, lumps on its face, lime between them
    floor_y = H * 0.86
    heap = [(-20 * u, floor_y), (-20 * u, H * 0.58), (90 * u, H * 0.6), (230 * u, H * 0.72), (300 * u, floor_y)]
    d.polygon(heap, fill=(52, 58, 60))
    rnd = random.Random(63)
    for _ in range(26):
        cx, cy = rnd.uniform(0, 260) * u, rnd.uniform(H * 0.62, floor_y - 10 * u)
        if cx > 300 * u * (cy - H * 0.58) / (floor_y - H * 0.58) + 40 * u:
            continue
        r = rnd.uniform(14, 26) * u
        d.polygon([(cx - r, cy), (cx - r * 0.3, cy - r * 0.8), (cx + r * 0.7, cy - r * 0.5), (cx + r, cy + r * 0.3), (cx, cy + r * 0.7)], fill=(70, 76, 78), outline=(150, 210, 90) if rnd.random() < 0.35 else None, width=max(1, int(3 * u)))
    # the firebox door, open on the fire; its light lies on the floor and the walls
    fx, fy, fr = W * (0.17 if narrow else 0.26), H * 0.6, H * 0.12
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse((fx - fr * 3.6, fy - fr * 2.6, fx + fr * 3.6, fy + fr * 3.4), fill=255)
    glow(im, m, LIME, 0.32, fr * 1.4)
    d = ImageDraw.Draw(im)
    d.rectangle((fx - fr * 1.5, fy - fr * 1.3, fx + fr * 1.5, H * 0.86), fill=mix(iron, BOTTLE, .35))
    d.ellipse((fx - fr * 1.12, fy - fr * 1.12, fx + fr * 1.12, fy + fr * 1.12), fill=STEEL_D)
    d.ellipse((fx - fr, fy - fr, fx + fr, fy + fr), fill=(214, 246, 150))
    d.ellipse((fx - fr * 0.6, fy - fr * 0.5, fx + fr * 0.6, fy + fr * 0.7), fill=LIME_W)
    d.polygon([(fx + fr * 1.12, fy - fr * 0.9), (fx + fr * 1.9, fy - fr * 1.4), (fx + fr * 1.95, fy + fr * 0.7), (fx + fr * 1.12, fy + fr * 0.9)], fill=mix(iron, STEEL, .3))
    # gauges and the whistle cord
    for gx, gy, gr in ((W * (0.33 if narrow else 0.40), H * 0.24, H * 0.06), (W * (0.43 if narrow else 0.48), H * 0.21, H * 0.042)):
        d.ellipse((gx - gr * 1.2, gy - gr * 1.2, gx + gr * 1.2, gy + gr * 1.2), fill=STEEL_D)
        d.ellipse((gx - gr, gy - gr, gx + gr, gy + gr), fill=(230, 228, 206))
        for i in range(9):
            a = math.radians(135 + 270 * i / 8)
            d.line([(gx + gr * 0.72 * math.cos(a), gy + gr * 0.72 * math.sin(a)), (gx + gr * 0.88 * math.cos(a), gy + gr * 0.88 * math.sin(a))], fill=BOTTLE, width=max(1, int(3 * u)))
        d.arc((gx - gr * 0.8, gy - gr * 0.8, gx + gr * 0.8, gy + gr * 0.8), 330, 405, fill=ROSE, width=max(1, int(5 * u)))
        d.line([(gx, gy), (gx + gr * 0.6, gy - gr * 0.5)], fill=BOTTLE, width=max(1, int(4 * u)))
        d.ellipse((gx - 5 * u, gy - 5 * u, gx + 5 * u, gy + 5 * u), fill=BOTTLE)
    d.line([(0, H * 0.07), (W, H * 0.05)], fill=(196, 194, 168), width=max(1, int(5 * u)))
    # the Devil's black frock coat on its hook, between the gauges and the window: shoulders, sleeves, skirts
    cx_, cy_ = W * (0.58 if narrow else 0.575), H * 0.12
    coat_col, coat_hi = (46, 36, 52), (70, 58, 80)
    d.ellipse((cx_ - 9 * u, cy_ - 9 * u, cx_ + 9 * u, cy_ + 9 * u), fill=STEEL)
    body = [(cx_ - 20 * u, cy_ + 14 * u), (cx_ + 20 * u, cy_ + 14 * u), (cx_ + 72 * u, cy_ + 46 * u), (cx_ + 70 * u, cy_ + 250 * u),
            (cx_ + 120 * u, cy_ + 560 * u), (cx_ + 14 * u, cy_ + 575 * u), (cx_, cy_ + 360 * u), (cx_ - 14 * u, cy_ + 575 * u),
            (cx_ - 120 * u, cy_ + 560 * u), (cx_ - 70 * u, cy_ + 250 * u), (cx_ - 72 * u, cy_ + 46 * u)]
    d.polygon(body, fill=coat_col)
    for sgn in (-1, 1):  # the sleeves, hanging in front of the skirts
        d.polygon([(cx_ + sgn * 64 * u, cy_ + 44 * u), (cx_ + sgn * 86 * u, cy_ + 70 * u), (cx_ + sgn * 92 * u, cy_ + 330 * u), (cx_ + sgn * 62 * u, cy_ + 336 * u), (cx_ + sgn * 54 * u, cy_ + 90 * u)], fill=coat_hi)
    d.polygon([(cx_ - 20 * u, cy_ + 14 * u), (cx_ + 20 * u, cy_ + 14 * u), (cx_ + 34 * u, cy_ + 130 * u), (cx_, cy_ + 170 * u), (cx_ - 34 * u, cy_ + 130 * u)], fill=ROSE)  # the lining, where the lapels part
    d.polygon([(cx_ - 20 * u, cy_ + 14 * u), (cx_ - 46 * u, cy_ + 30 * u), (cx_ - 8 * u, cy_ + 150 * u)], fill=coat_hi)
    d.polygon([(cx_ + 20 * u, cy_ + 14 * u), (cx_ + 46 * u, cy_ + 30 * u), (cx_ + 8 * u, cy_ + 150 * u)], fill=coat_hi)
    d.line([(cx_ + 72 * u, cy_ + 46 * u), (cx_ + 70 * u, cy_ + 250 * u), (cx_ + 120 * u, cy_ + 560 * u)], fill=mix(coat_col, LIME, .4), width=max(1, int(3 * u)))
    # the footplate
    d.rectangle((0, H * 0.86, W, H), fill=(58, 70, 66))
    for xx in np.arange(0, W, 46 * u):
        d.line([(xx, H * 0.88), (xx + 20 * u, H * 0.92)], fill=(70, 84, 78), width=max(1, int(3 * u)))
    d.rectangle((0, H * 0.86, W, H * 0.87), fill=mix(LIME, (58, 70, 66), .5))
    return paint(im, 62, 2, 60)


PLACES = {
    "bg.low.range": low_country,
    "bg.works.slag": steerworks,
    "bg.high.trestle": over_the_moon,
    "bg.cab.home": cab,
}


def draw(name, W, H, **kw):
    return PLACES[name](W, H, **kw)


def main():
    FINAL.mkdir(parents=True, exist_ok=True)
    for name, fn in PLACES.items():
        fn(1920, 1080).save(FINAL / f"{name}.png")
        print("drew", f"final/{name}.png")


if __name__ == "__main__":
    main()
