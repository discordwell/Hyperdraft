"""Measure the colour of any image or folder of images: how much of it is each hue, how much is black, white or
neutral, how saturated it is on average, and what its ground, light and shadow colours are.

usage:
  python3 -I hue.py <image-or-folder> [...] [--crop T,B,L,R] [--key auto] [--json out.json] [--label NAME]

  --crop T,B,L,R  measure only rows T..B and columns L..R, as fractions of the height and width (default 0,1,0,1)
  --key auto      drop the flat ground a model sheet stands on: pixels within 14 RGB levels of the border's median
                  colour that connect to the border (a flood from the edge, as the matte does)
  RGBA images are measured inside their alpha (alpha > 127) only.

Method (all on 8-bit sRGB, CIELAB D65; every image is first box-filtered so its long side is 512 px, which also
merges a printed halftone into its colour):
  near-black      L* < 20
  near-white      L* > 88 and C* < 15 (aged paper and white ink both land here)
  near-neutral    C* < 12, and neither near-black nor near-white
  muted           12 <= C* < 20 (not near-black or near-white): weak colour, counted in no hue band
  saturated       C* >= 20 and L* >= 20: put into one of 12 hue bands by HSV hue, 30 degrees wide, centred on
                  red 0, orange 30, yellow 60, lime 90, green 120, emerald 150, cyan 180, azure 210,
                  blue 240, violet 270, magenta 300, rose 330. Brown and tan are dark or dull orange here, and the old
                  palette's chrome yellow (#F5C02C, hue 44) falls in orange, at its edge with yellow.
  band share      share of all measured pixels that are saturated and in that band
  bands_over_8    number of bands whose share is 8% or more of all measured pixels
  chroma          mean C* over all measured pixels
  ground          the largest of 6 k-means colour clusters (Lab), with its share and band (or black/white/neutral)
  light           mean colour of the lightest 3% of pixels; shadow: mean colour of the darkest 10%
Added after the first look at the covers, to say where the colour sits rather than only which band:
  L_mean          mean L*; light_share: L* > 70; dark_share: L* < 30
  warm_hue        median HSV hue of the saturated pixels in red, orange and yellow (a cadmium orange is 26,
                  a scan's aged yellow ground 40 to 45, a lemon yellow 55 to 60)
  cool_cast       share of pixels with any visible cool cast: C* >= 6 and CIELAB hue angle from 140 to 330 (green,
                  cyan, blue, violet), whatever their lightness, so a grey-blue sky and a violet-black count too
  black_C         mean C* of the near-black pixels: near 0 is a neutral black ink, above 10 a coloured dark
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

BANDS = ['red', 'orange', 'yellow', 'lime', 'green', 'emerald', 'cyan', 'azure', 'blue', 'violet', 'magenta',
         'rose']
SIDE = 512
EXT = ('.png', '.jpg', '.jpeg', '.tif', '.tiff', '.webp')


def lab(rgb):
    c = rgb / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T
    xyz /= np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def lab_to_rgb(L):
    fy = (L[..., 0] + 16) / 116
    fx, fz = fy + L[..., 1] / 500, fy - L[..., 2] / 200
    f = np.stack([fx, fy, fz], -1)
    xyz = np.where(f ** 3 > 216 / 24389, f ** 3, (116 * f - 16) / (24389 / 27)) * np.array([0.95047, 1.0, 1.08883])
    c = xyz @ np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]]).T
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055) * 255


def hsv_hue(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = np.maximum(mx - mn, 1e-9)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h % 360


def band_of(h):
    return ((h + 15) % 360 // 30).astype(int)


def hexof(rgb):
    return '#' + ''.join(f'{int(round(v)):02X}' for v in rgb)


def describe(labv):
    """Name one Lab colour by the same rules as a pixel."""
    L, C = labv[0], float(np.hypot(labv[1], labv[2]))
    rgb = lab_to_rgb(labv[None, None, :])[0, 0]
    if L < 20:
        name = 'black'
    elif L > 88 and C < 15:
        name = 'white'
    elif C < 12:
        name = 'neutral'
    else:
        name = BANDS[int(band_of(hsv_hue(rgb[None, :]))[0])] + ('' if C >= 20 else ' (muted)')
    return {'hex': hexof(rgb), 'L': round(float(L), 1), 'C': round(C, 1), 'name': name}


def kmeans(x, k=6, iters=25, seed=0):
    rng = np.random.default_rng(seed)
    c = [x[rng.integers(len(x))]]
    for _ in range(k - 1):  # k-means++ seeding
        d = np.min([((x - ci) ** 2).sum(1) for ci in c], 0)
        c.append(x[rng.choice(len(x), p=d / d.sum())] if d.sum() > 0 else c[0])  # a flat image has one colour
    c = np.array(c)
    for _ in range(iters):
        lab_ = np.argmin(((x[:, None, :] - c[None]) ** 2).sum(-1), 1)
        c = np.array([x[lab_ == j].mean(0) if (lab_ == j).any() else c[j] for j in range(k)])
    return c, np.bincount(lab_, minlength=k) / len(x)


def load(path, crop=(0, 1, 0, 1), key=None):
    im = Image.open(path)
    im.load()
    has_alpha = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
    im = im.convert('RGBA' if has_alpha else 'RGB')
    w, h = im.size
    t, b, l, r = crop
    im = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    s = SIDE / max(im.size)
    if s < 1:
        im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.BOX)
    a = np.asarray(im).astype(float)
    rgb = a[..., :3]
    mask = a[..., 3] > 127 if has_alpha else np.ones(rgb.shape[:2], bool)
    if key == 'auto':
        border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
        k = np.median(border, 0)
        near = np.abs(rgb - k).max(-1) <= 14
        lbl, _ = ndimage.label(near)
        edge_ids = np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))
        mask &= ~np.isin(lbl, edge_ids[edge_ids > 0])
    return rgb, mask


def measure(path, crop=(0, 1, 0, 1), key=None):
    rgb, mask = load(path, crop, key)
    px = rgb[mask]
    L = lab(px)
    C = np.hypot(L[:, 1], L[:, 2])
    black = L[:, 0] < 20
    white = (L[:, 0] > 88) & (C < 15)
    neutral = (C < 12) & ~black & ~white
    muted = (C >= 12) & (C < 20) & ~black & ~white
    sat = (C >= 20) & ~black & ~white
    hh = hsv_hue(px[sat])
    bands = np.bincount(band_of(hh), minlength=12) / len(px)
    warm = (band_of(hh) <= 2)
    lab_h = np.degrees(np.arctan2(L[:, 2], L[:, 1])) % 360
    cool = (C >= 6) & (lab_h >= 140) & (lab_h < 330)
    order = np.argsort(L[:, 0])
    n = len(px)
    cent, share = kmeans(L[np.random.default_rng(1).choice(n, min(n, 6000), replace=False)])
    top = int(np.argmax(share))
    pal = [dict(describe(cent[j]), share=round(float(share[j]), 3)) for j in np.argsort(-share)[:3]]
    return {
        'pixels': int(n),
        'bands': {b: round(float(v), 4) for b, v in zip(BANDS, bands)},
        'saturated': round(float(sat.mean()), 4), 'muted': round(float(muted.mean()), 4),
        'neutral': round(float(neutral.mean()), 4), 'black': round(float(black.mean()), 4),
        'white': round(float(white.mean()), 4),
        'chroma': round(float(C.mean()), 1),
        'L_mean': round(float(L[:, 0].mean()), 1), 'light_share': round(float((L[:, 0] > 70).mean()), 4),
        'dark_share': round(float((L[:, 0] < 30).mean()), 4),
        'warm_hue': round(float(np.median(hh[warm])), 1) if warm.any() else None,
        'cool_cast': round(float(cool.mean()), 4),
        'black_C': round(float(C[black].mean()), 1) if black.any() else None,
        'bands_over_8': int((bands >= 0.08).sum()),
        'top_band': BANDS[int(np.argmax(bands))], 'top_band_share': round(float(bands.max()), 4),
        'ground': dict(describe(cent[top]), share=round(float(share[top]), 3)),
        'palette': pal,
        'light': describe(L[order[-max(1, n * 3 // 100):]].mean(0)),
        'shadow': describe(L[order[:max(1, n // 10)]].mean(0)),
    }


def files(args):
    out = []
    for a in args:
        p = Path(a)
        out += sorted(q for q in p.iterdir() if q.suffix.lower() in EXT) if p.is_dir() else [p]
    return out


def summary(rows):
    keys = ['saturated', 'muted', 'neutral', 'black', 'white', 'chroma', 'bands_over_8', 'top_band_share', 'L_mean',
            'light_share', 'dark_share', 'warm_hue', 'cool_cast', 'black_C']
    s = {}
    for k in keys:
        v = np.array([r[k] for r in rows if r[k] is not None], float)
        if len(v) == 0:
            continue
        s[k] = {'p10': round(float(np.percentile(v, 10)), 4), 'median': round(float(np.median(v)), 4),
                'p90': round(float(np.percentile(v, 90)), 4), 'min': round(float(v.min()), 4),
                'max': round(float(v.max()), 4)}
    for b in BANDS:
        v = np.array([r['bands'][b] for r in rows])
        s['band_' + b] = {'mean': round(float(v.mean()), 4), 'median': round(float(np.median(v)), 4),
                          'p90': round(float(np.percentile(v, 90)), 4), 'max': round(float(v.max()), 4)}
    tb = {}
    for r in rows:
        tb[r['top_band']] = tb.get(r['top_band'], 0) + 1
    s['top_band_counts'] = dict(sorted(tb.items(), key=lambda x: -x[1]))
    gb = {}
    for r in rows:
        g = r['ground']['name'].split(' ')[0]
        gb[g] = gb.get(g, 0) + 1
    s['ground_counts'] = dict(sorted(gb.items(), key=lambda x: -x[1]))
    return s


def table(rows, names):
    head = (f"{'image':34s} sat  neu  blk  wht  C*  n8 " + ' '.join(f'{b[:4]:>4s}' for b in BANDS)
            + '   L* lite dark wHue cool blkC  ground')
    lines = [head]
    for n, r in zip(names, rows):
        lines.append(f"{n[:34]:34s} {r['saturated']*100:3.0f}  {r['neutral']*100:3.0f}  {r['black']*100:3.0f}  "
                     f"{r['white']*100:3.0f} {r['chroma']:4.1f} {r['bands_over_8']:2d} "
                     + ' '.join(f"{r['bands'][b]*100:4.0f}" for b in BANDS)
                     + f" {r['L_mean']:4.0f} {r['light_share']*100:4.0f} {r['dark_share']*100:4.0f} "
                     + f"{r['warm_hue'] if r['warm_hue'] is not None else -1:4.0f} {r['cool_cast']*100:4.0f} "
                     + f"{r['black_C'] if r['black_C'] is not None else -1:4.0f}"
                     + f"  {r['ground']['hex']} {r['ground']['name']} {r['ground']['share']*100:.0f}%")
    return '\n'.join(lines)


if __name__ == '__main__':
    args, crop, key, jout, label = [], (0, 1, 0, 1), None, None, None
    it = iter(sys.argv[1:])
    for a in it:
        if a == '--crop':
            crop = tuple(float(x) for x in next(it).split(','))
        elif a == '--key':
            key = next(it)
        elif a == '--json':
            jout = next(it)
        elif a == '--label':
            label = next(it)
        else:
            args.append(a)
    fs = files(args)
    rows = [measure(f, crop, key) for f in fs]
    names = [f.name for f in fs]
    print(table(rows, names))
    res = {'label': label, 'method': __doc__.split('Method')[1].strip(), 'crop': crop, 'key': key,
           'images': {n: r for n, r in zip(names, rows)}}
    if len(rows) > 1:
        res['summary'] = summary(rows)
        print(json.dumps({k: v for k, v in res['summary'].items() if not k.startswith('band_')}, indent=None))
        print('band means:', {b: res['summary']['band_' + b]['mean'] for b in BANDS})
    if jout:
        Path(jout).write_text(json.dumps(res, indent=1) + '\n')
