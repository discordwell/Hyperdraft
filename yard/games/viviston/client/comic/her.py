# Her, on the comic's pages, out of the cut-outs of the ship (side view, bow to the right, on clear ground): three small ones
# for the drawings that still stand for a painting, and the pieces that she fills alone, on skies that are painted. To be run
# again when her look changes.   python3 her.py SHUT.png OPEN.png WORK.png ART_DIR
import subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance

shut, opened, work = (Image.open(p).convert("RGBA") for p in sys.argv[1:4]); ART = Path(sys.argv[4]); INK = (21, 18, 15, 255)

def webp(im, name, q=86):
    with tempfile.NamedTemporaryFile(suffix=".png") as f: im.save(f.name); subprocess.run(["cwebp", "-quiet", "-q", str(q), "-m", "6", "-alpha_q", "90", f.name, "-o", str(ART / f"{name}.webp")], check=True)
def sky(name, size, tint=None):
    im = Image.open(ART / f"{name}.webp").convert("RGB").resize(size, Image.LANCZOS)
    if tint is not None: im = Image.fromarray(np.clip(np.asarray(im).astype(float) * np.array(tint), 0, 255).astype(np.uint8))
    return im.convert("RGBA")
def fit(im, wide): return im.resize((round(wide), round(im.height * wide / im.width)), Image.LANCZOS)
def asleep(im):
    """The shutter of her round port is down: hull colour, one line."""
    im = im.copy(); d = ImageDraw.Draw(im); w = im.width; x, y, r = 0.7795 * w, 0.2175 * w, 0.0195 * w
    d.ellipse((x - r, y - r, x + r, y + r), fill=(201, 143, 139, 255), outline=INK, width=max(2, round(w / 700))); d.arc((x - r * 0.9, y - r * 1.1, x + r * 0.9, y + r * 0.45), 25, 155, fill=INK, width=max(2, round(w / 600))); return im
def tent(d, x, y, s):
    d.polygon([(x - s, y), (x + 0.1 * s, y - 1.15 * s), (x + 1.2 * s, y - 0.06 * s)], fill=(214, 168, 70, 255), outline=INK, width=3); d.polygon([(x - s, y), (x + 0.1 * s, y - 1.15 * s), (x - 0.12 * s, y)], fill=(186, 136, 52, 255), outline=INK, width=3)
    for i in range(6): t = 0.2 + i * 0.13; d.line((x + 0.1 * s + t * 0.9 * s, y - 1.15 * s + t * 1.12 * s, x + 0.02 * s + t * 0.8 * s, y - 0.1 * s), fill=(120, 84, 34, 255), width=1)

for im, name in ((shut, "her-shut"), (opened, "her-open"), (work, "her-work")): webp(fit(im, 1100), name)

W, H = 1250, 1000
def alone(ground, ship, wide, at, tint=None): im = sky(ground, (W, H), tint); s = fit(ship, wide * W); im.alpha_composite(s, (round(at[0] * W - s.width / 2), round(at[1] * H - s.height / 2))); return im
webp(alone("whole-none", shut, 0.84, (0.5, 0.63)).convert("RGB"), "whole")

NIGHT = (0.43, 0.54, 0.74); s = asleep(shut); dim = ImageEnhance.Brightness(s).enhance(0.74); dim.putalpha(s.getchannel("A"))
im = alone("whole-none", dim, 0.88, (0.5, 0.57), NIGHT); d = ImageDraw.Draw(im); tent(d, 0.47 * W, 0.57 * H - 0.0735 * W, 0.034 * W); webp(im.convert("RGB"), "whole-asleep")

im = sky("two-hands-none", (W, H)); k = W / (0.535 * opened.width); s = opened.resize((round(opened.width * k), round(opened.height * k)), Image.LANCZOS); s = s.crop((round(0.202 * s.width), 0, round(0.202 * s.width) + W, s.height)); im.alpha_composite(s, (0, round(0.5 * H - s.height / 2))); webp(im.convert("RGB"), "bays")

w, h = 1524, 1016; im = sky("two-hands-none", (w, h), (1.12, 1.03, 0.9)); s = shut.resize((round(shut.width * 1.24), round(shut.height * 1.24)), Image.LANCZOS); im.alpha_composite(s.crop((s.width - round(0.57 * w), 0, s.width, s.height)), (0, round(0.5 * h - 0.51 * s.height))); webp(im.convert("RGB"), "head-shut")
