"""The kept style `night-line`: the palette, the faces and the drawing helpers every composing script shares.

Everything drawn in code is drawn from these colours (the packet, "Colour by role"). Each act's night is its own
(violet, iron blue, bottle green); lamps and sparks are lemon and white; iron is slate; raspberry is the Devil's; jade
is the train's. Panels are flat (L61): one fill, one line, no bevel and no texture.
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
STYLE = HERE.parent  # art-runs/yard-last-train/style/night-line
RUN = STYLE.parent.parent  # art-runs/yard-last-train
FINAL = RUN / "final" / "night-line"
RAW = RUN / "raw" / "night-line"


def hexc(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# The light and the air.
VIOLET_DEEP = hexc("#3d2a63")
VIOLET = hexc("#6a43a0")
LILAC = hexc("#b48ad6")
ROSE = hexc("#e07fb4")
ROSE_PALE = hexc("#f2c3dc")
# Lamps, sparks, the heart of a fire; the blue of brimstone and furnaces.
LEMON = hexc("#f3ef7c")
LEMON_WHITE = hexc("#fffbe0")
BLUE_FIRE = hexc("#8cc4ff")
# The Devil's own: a cool raspberry, never scarlet.
RASPBERRY = hexc("#c2265f")
RASPBERRY_PALE = hexc("#e58aa9")
# The paint of a carriage, by what its card does (a stand-in split for T3): Heat, a strike, cards and energy, and the
# cars that work the train itself.
ROLE = {"heat": hexc("#efe35a"), "hit": hexc("#4fa3e8"), "draw": hexc("#3fb88e"), "train": hexc("#efe9dc")}
# Line and iron.
PLUM_LINE = hexc("#2c1838")
SLATE = hexc("#2f3550")
SLATE_MID = hexc("#4a5374")
STEEL = hexc("#c9cbdc")
# Cloth and lining.
JADE = hexc("#38b48c")
JADE_DEEP = hexc("#1f6f5a")
# Grounds (story 5.2).
BONE = hexc("#e7dccb")
DUST = hexc("#cfc0c4")
DEAD_GRASS = hexc("#8f9a7f")
SLAG = hexc("#6f7a92")
IRON_BLUE = hexc("#3a4766")
ASH = hexc("#b7b0b8")
VIOLET_ROCK = hexc("#6d4f86")
BOTTLE = hexc("#22463c")
LIME_MOON = hexc("#c8f07a")
# Danger on the chart is the Devil's raspberry: his flags, his discs on the ways shut.
DANGER = RASPBERRY
# Panels (flat).
PANEL = hexc("#3a2b55")
PANEL_LINE = hexc("#7c62a8")
INK_ON_PANEL = hexc("#f6eef6")
# The owners' inks on a plate: the train's and a foe's.
INK_TRAIN = JADE
INK_FOE = RASPBERRY_PALE

FONTS = Path("/System/Library/Fonts/Supplemental")
_faces = {}


def font(size, face="body"):
    """`title`: a slab wood-type face for names; `body`: a plain slab for numbers and words."""
    size = max(6, int(round(size)))
    key = (face, size)
    if key not in _faces:
        f = {"title": ("SuperClarendon.ttc", 0), "body": ("Rockwell.ttc", 0), "bold": ("Rockwell.ttc", 2)}[face]
        _faces[key] = ImageFont.truetype(str(FONTS / f[0]), size, index=f[1])
    return _faces[key]


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def rgba(c, a=255):
    return (*c, a)


def vgrad(size, stops):
    """A vertical gradient: stops are (share of the height, colour)."""
    w, h = size
    col = Image.new("RGB", (1, h))
    px = col.load()
    for y in range(h):
        t = y / max(1, h - 1)
        for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
            if t0 <= t <= t1:
                px[0, y] = mix(c0, c1, (t - t0) / max(1e-6, t1 - t0))
                break
    return col.resize((w, h))


def glow(base, mask, colour, strength, radius):
    """Lay colour over base through a blurred mask (light, haze, a shadow)."""
    m = mask.filter(ImageFilter.GaussianBlur(radius)) if radius > 0 else mask
    m = m.point(lambda v: round(v * strength))
    layer = Image.new("RGB", base.size, colour)
    base.paste(layer, (0, 0), m)


def paste(base, im, xy):
    base.paste(im, (round(xy[0]), round(xy[1])), im if im.mode == "RGBA" else None)


def alpha_box(im):
    return im.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()


def crop_alpha(im):
    return im.crop(alpha_box(im))


def scaled(im, k):
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def text(d, xy, s, f, fill, anchor="la", shadow=None):
    if shadow is not None:
        d.text((xy[0] + max(1, f.size // 14), xy[1] + max(1, f.size // 14)), s, font=f, fill=shadow, anchor=anchor)
    d.text(xy, s, font=f, fill=fill, anchor=anchor)


def flat_panel(d, box, r, fill=PANEL, line=PANEL_LINE, width=2):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=line, width=max(1, round(width)))


def design_box(W, H):
    """The shell's design box on a W by H screen (packages/shell/src/layout/screens.ts): each side held between 1024 by
    768 and 1440 by 900, scaled uniformly to fit, centred. Returns the box and its scale, which is every part's `k`."""
    sw, sh = min(max(W, 1024), 1440), min(max(H, 768), 900)
    s = min(W / sw, H / sh)
    return ((W - sw * s) / 2, (H - sh * s) / 2, sw * s, sh * s), s


def final(name):
    for e in ("png", "webp"):
        f = FINAL / f"{name}.{e}"
        if f.exists():
            return Image.open(f).convert("RGBA")
    raise SystemExit(f"no final named {name} in {FINAL}: run pnpm art:finals --game last-train")
