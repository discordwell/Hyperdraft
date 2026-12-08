"""The treatment's grade, the last step before a figure is used: raise colour, keep skin as painted.

  python3 grade.py [K]     writes ../finals/<name>.png for every matted figure and model sheet (K defaults to 1.7)

The cast came back chalky: its mean chroma was 10.4, under its references' spread (measure/measures.json). This
multiplies CIELAB chroma by K at every pixel whose hue lies outside painted skin's (CIELAB hue 20 to 85 degrees, the
art check's own skin range in measure.py), and by 1.1 inside it, so clothes, stone and paint get stronger while faces
stay peach and do not drift toward orange. Lightness is unchanged. The result is clipped to sRGB.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parents[5] / "yard/tools/art/check"))
from measure import lab  # noqa: E402


def lab_to_rgb(L):
    fy = (L[..., 0] + 16) / 116
    fx, fz = fy + L[..., 1] / 500, fy - L[..., 2] / 200

    def finv(t):
        return np.where(t ** 3 > 216 / 24389, t ** 3, (116 * t - 16) / (24389 / 27))

    xyz = np.stack([finv(fx) * 0.95047, finv(fy), finv(fz) * 1.08883], -1)
    m = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]])
    c = np.clip(xyz @ m.T, 0, 1)
    c = np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055)
    return np.clip(c * 255 + .5, 0, 255)


def grade(im, k):
    a = np.asarray(im.convert("RGBA")).astype(float)
    L = lab(a[..., :3])
    hue = np.degrees(np.arctan2(L[..., 2], L[..., 1])) % 360
    skin = (hue > 20) & (hue < 85) & (L[..., 0] > 38) & (L[..., 0] < 93)
    f = np.where(skin, 1.1, k)[..., None]
    L[..., 1:] *= f
    a[..., :3] = lab_to_rgb(L)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def main(k=1.7):
    out = ROOT / "finals"
    out.mkdir(exist_ok=True)
    srcs = sorted((ROOT / "sprites").glob("char.*.png")) + sorted((ROOT / "raw").glob("sheet.*.png"))
    for p in srcs:
        im = Image.open(p)
        g = grade(im, k)
        if p.name.startswith("sheet."):
            g = g.convert("RGB")
        g.save(out / p.name)
    print(f"graded {len(srcs)} at K={k}")


if __name__ == "__main__":
    main(float(sys.argv[1]) if len(sys.argv) > 1 else 1.7)
