"""Style draft-1 (*Arc Haze*): the palette, the faces and the drawing helpers every composing script shares.

The light and the air are blue and azure (research direction A); every figure keeps its own colour, never blue (L58).
Panels are flat (L61): one fill, one line, no bevel, no texture. Nothing is drawn near black: the darkest tone is a
deep slate blue.
"""
from pathlib import Path

from PIL import Image, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
FINAL = DRAFT / "final"


def hexc(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# The light and the air: blue haze lit from behind.
HAZE_DEEP = hexc("#26385a")
HAZE = hexc("#3d5a86")
HAZE_MID = hexc("#6487b6")
HAZE_PALE = hexc("#a8c3e2")
ARC = hexc("#eaf5ff")
RIM = hexc("#a6ecff")
WINDOW = hexc("#a493ec")      # the naves' violet windows (Act 1)
NOON = hexc("#4aa3e6")        # the dome's painted noon (Act 3)
NOON_PALE = hexc("#c4e4f8")
# Grounds (story 5.2): Act 1 wet slate, Act 2 pale concrete and dried mud, Act 3 sun-bleached concrete.
SLATE = hexc("#56657c")
SLATE_DEEP = hexc("#3a4760")
SLATE_SHEEN = hexc("#8fa9cc")
CONCRETE = hexc("#b9bec4")
MUD = hexc("#8f9497")
BLEACHED = hexc("#e3e6e4")
# The figures' own colours, which only figures and their marks wear.
LEMON = hexc("#f3dc35")       # Scuff, and only Scuff
LEMON_PALE = hexc("#fbf0a2")
OLIVE = hexc("#76783f")       # the Levy
IVORY = hexc("#e7e0cc")       # the Unbending
MOSS = hexc("#5f9c39")        # the Greedyguts
PLUM = hexc("#74306a")        # the Attendants' coats and ropes
JADE = hexc("#2ea88b")        # Wheels
# The dark gods' price: a crack of dark light.
DARK_LIGHT = hexc("#2c1648")
DARK_GLOW = hexc("#b783ff")
# The interface: flat slate-blue panels with a thin line.
PANEL = hexc("#203150")
PANEL_DEEP = hexc("#1a2843")
PANEL_LINE = hexc("#5d7ca8")
INK = hexc("#eef4fb")         # words on a panel
INK_MUTED = hexc("#a9bbd3")
STEEL = hexc("#bcc7d4")
MINT = hexc("#6fdcb4")
ICE = hexc("#dbe9f6")
# The zine (the run page): pale paper in a cold light, drawn in many inks.
PAPER = hexc("#e4e8ea")
PAPER_SHADE = hexc("#c3cad2")
INK_BLUE = hexc("#22304a")    # the old skaters' ink
PENCIL = hexc("#7b8796")      # their dotted pencil
# Rarity marks on a card's frame: one, two or three notches, in steel, mint and lemon.
RARITY = {"common": (1, STEEL), "uncommon": (2, MINT), "rare": (3, LEMON)}

FONTS = {
    "title": ("/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf", 0),
    "body": ("/System/Library/Fonts/Avenir Next Condensed.ttc", 2),
    "bold": ("/System/Library/Fonts/Avenir Next Condensed.ttc", 0),
    "hand": ("/System/Library/Fonts/MarkerFelt.ttc", 1),
}
_faces = {}


def font(size, face="body"):
    """`title`: a condensed stencil-plain face for names and buttons; `body`: a condensed sans for words and numbers;
    `hand`: a felt pen, for the zine's hands."""
    size = max(6, int(round(size)))
    key = (face, size)
    if key not in _faces:
        path, index = FONTS[face]
        _faces[key] = ImageFont.truetype(path, size, index=index)
    return _faces[key]


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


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
    base.paste(Image.new("RGB", base.size, colour), (0, 0), m)


def alpha_box(im):
    return im.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()


def crop_alpha(im):
    return im.crop(alpha_box(im))


def scaled(im, k):
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def cover(im, W, H):
    """Scale and centre-crop a picture to fill W by H."""
    k = max(W / im.width, H / im.height)
    s = scaled(im, k)
    x, y = (s.width - W) // 2, (s.height - H) // 2
    return s.crop((x, y, x + W, y + H))


def text(d, xy, s, f, fill, anchor="la"):
    d.text(xy, s, font=f, fill=fill, anchor=anchor)


def flat_panel(d, box, r, fill=PANEL, line=PANEL_LINE, width=2):
    d.rounded_rectangle(box, radius=max(0, r), fill=fill, outline=line, width=max(1, round(width)))


def design_box(W, H):
    """The shell's design box on a W by H screen (packages/shell/src/layout/screens.ts): each side held between 1024 by
    768 and 1440 by 900, scaled uniformly to fit, centred. Returns the box and its scale, every part's `k`."""
    sw, sh = min(max(W, 1024), 1440), min(max(H, 768), 900)
    s = min(W / sw, H / sh)
    return ((W - sw * s) / 2, (H - sh * s) / 2, sw * s, sh * s), s


def final(name):
    for e in ("png", "webp"):
        f = FINAL / f"{name}.{e}"
        if f.exists():
            return Image.open(f).convert("RGBA")
    raise SystemExit(f"no final named {name}: run finish.py")
