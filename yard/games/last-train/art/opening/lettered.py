"""Letters and small signs set on a painting by code, so that a word is changed without painting anything again."""
import tempfile
from pathlib import Path

import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

YARD = Path(__file__).resolve().parents[4]
FACES = {"sign": YARD / "packages/client/src/shared/ui/faces/league-gothic-400-normal.woff2", "words": YARD / "games/last-train/client/fonts/archivo-words.woff2"}
INK = (43, 18, 49)
FINE = 3
_made: dict[str, str] = {}


def _font(face, px):
    if face not in _made:
        f = TTFont(FACES[face])
        f.flavor = None
        _made[face] = tempfile.mkstemp(suffix=".ttf")[1]
        f.save(_made[face])
    font = ImageFont.truetype(_made[face], px)
    if face == "words":
        font.set_variation_by_axes([700, 90])
    return font


def _coeffs(src, dst):
    a, b = [], []
    for (u, v), (x, y) in zip(src, dst):
        a += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        b += [u, v]
    return np.linalg.solve(np.array(a, float), np.array(b, float))


def box(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def words(im, quad, lines, face="sign", color="#38205c", fill=0.86, lead=0.98, wide=1.0, high=0.82, most=None, drop=0.0):
    """`lines` as large as they fit a blank sign, whose corners are `quad` (from the upper left, clockwise, px of the painting). `wide`: how far the letters are drawn out; `most`: their size at most; `drop`: how far up they are moved for letters that hang."""
    side = lambda p, q: ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) ** 0.5
    w = int(max(side(quad[0], quad[1]), side(quad[3], quad[2])) * FINE)
    h = int(max(side(quad[0], quad[3]), side(quad[1], quad[2])) * FINE)

    def fits(px):
        f = _font(face, px)
        cap = f.getbbox("H")
        return max(f.getlength(t) * wide for t in lines) <= w * fill and cap[3] - cap[1] + (len(lines) - 1) * px * lead <= h * high

    px = 10
    while fits(px + 2) and (most is None or px + 2 <= most * FINE):
        px += 2
    f = _font(face, px)
    cap = f.getbbox("H")
    drawn = Image.new("L", (int(w / wide), h), 0)
    pen = ImageDraw.Draw(drawn)
    y = (h - (cap[3] - cap[1] + (len(lines) - 1) * px * lead)) / 2 - cap[1] - drop * px
    for t in lines:
        pen.text(((w / wide - f.getlength(t)) / 2, y), t, font=f, fill=255)
        y += px * lead
    drawn = drawn.resize((w, h), Image.LANCZOS)
    x0, y0 = int(min(p[0] for p in quad)) - 2, int(min(p[1] for p in quad)) - 2
    W, H = int(max(p[0] for p in quad)) + 3 - x0, int(max(p[1] for p in quad)) + 3 - y0
    at = [((x - x0) * FINE, (y - y0) * FINE) for x, y in quad]
    mask = drawn.transform((W * FINE, H * FINE), Image.PERSPECTIVE, _coeffs([(0, 0), (w, 0), (w, h), (0, h)], at), Image.BICUBIC).resize((W, H), Image.BOX)
    im.paste(Image.new("RGB", (W, H), color), (x0, y0), mask)


def tag(im, quad, color="#4a2a3f"):
    """The number on her ear, wherever her tag is seen: what the Devil calls her by ("Back in line, nine hundred and four.")."""
    words(im, quad, ["904"], color=color, fill=0.95, high=0.8)


def badge(im, cx, cy, w, turn, head, name):
    """A staff badge `w` px wide on its clip, drawn in the paintings' hand; `turn`: degrees, against the clock."""
    k, h = 6, w * 0.68
    W, H = int(w * 1.3 * k), int((h + w * 0.34) * k * 1.15)
    s = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(s)
    ln, r = max(2.2, w * 0.034) * k, w * 0.07 * k
    x0, y0 = (W - w * k) / 2, w * 0.30 * k
    x1, y1, band = x0 + w * k, y0 + h * k, y0 + h * 0.44 * k
    d.rounded_rectangle([W / 2 - w * 0.09 * k, y0 - w * 0.22 * k, W / 2 + w * 0.09 * k, y0 + w * 0.06 * k], r * 0.8, fill=(178, 176, 198), outline=INK, width=int(ln * 0.9))
    d.rounded_rectangle([x0 - ln, y0 - ln, x1 + ln, y1 + ln], r + ln, fill=INK)
    d.rounded_rectangle([x0, y0, x1, y1], r, fill=(247, 240, 226))
    d.rounded_rectangle([x0, y0, x1, band], r, fill=(194, 58, 114))
    d.rectangle([x0, y0 + h * 0.3 * k, x1, band], fill=(194, 58, 114))
    for text, top, foot, fill in ((head, y0, band, (255, 250, 240)), (name, band, y1, (56, 32, 92))):
        px, tall = 8, lambda f: f.getbbox("H")[3] - f.getbbox("H")[1]
        while (f := _font("words", px + 2)).getlength(text) <= w * 0.84 * k and tall(f) <= (foot - top) * 0.66:
            px += 2
        f = _font("words", px)
        b, c = f.getbbox(text), f.getbbox("H")
        d.text((W / 2 - (b[0] + b[2]) / 2, (top + foot) / 2 - (c[1] + c[3]) / 2), text, font=f, fill=fill)
    s = s.rotate(turn, Image.BICUBIC).resize((W // k, H // k), Image.LANCZOS)
    im.paste(s, (int(cx - s.width / 2), int(cy - s.height / 2)), s)
