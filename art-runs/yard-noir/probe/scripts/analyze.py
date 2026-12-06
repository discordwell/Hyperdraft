"""Measure the YARD noir art-route probe: alpha mode, keys, mattes, fringe, identity numbers."""
import colorsys
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

TOOL = Path('/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/tools/art')
sys.path.insert(0, str(TOOL))
import codex_image as ci  # noqa: E402

ROOT = Path('/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/art-runs/yard-noir/probe')
OUT = ROOT / 'measure'
OUT.mkdir(exist_ok=True)
SCR = Path(__file__).parent / 'tmp'
SCR.mkdir(exist_ok=True)


def meta(p):
    f = Path(str(p) + '.json')
    return json.loads(f.read_text()) if f.exists() else {}


def alpha_stats(im):
    a = np.asarray(im.getchannel('A'))
    body = a >= 250
    dist = ndimage.distance_transform_edt(~body)
    mid = (a > 0) & (a < 250)
    lab, n = ndimage.label(a > 0)
    sizes = np.bincount(lab.ravel())[1:]
    return {
        'clear': round(float((a == 0).mean()), 4), 'opaque': round(float((a == 255).mean()), 4),
        'near_opaque_250_254': round(float(((a >= 250) & (a < 255)).mean()), 4),
        'mid_1_249': round(float(mid.mean()), 4),
        'mid_within2px_share': round(float((mid & (dist <= 2)).sum() / max(mid.sum(), 1)), 3),
        'mid_detached_gt3px': int((mid & (dist > 3)).sum()),
        'components_alpha_gt0': int(n), 'components_ge64px': int((sizes >= 64).sum()),
    }


def border_profile(rgb, band=8):
    h, w, _ = rgb.shape
    b = np.concatenate([rgb[:band].reshape(-1, 3), rgb[-band:].reshape(-1, 3),
                        rgb[:, :band].reshape(-1, 3), rgb[:, -band:].reshape(-1, 3)]).astype(int)
    med = np.median(b, axis=0)
    within = (np.abs(b - med).max(axis=1) <= 6).mean()
    lum = b.mean(axis=1)
    # checkerboard: two separated luminance populations, each a real share of the border
    lo, hi = np.percentile(lum, 10), np.percentile(lum, 90)
    checker = bool(hi - lo > 20 and ((lum < (lo + hi) / 2).mean() > 0.2) and ((lum >= (lo + hi) / 2).mean() > 0.2))
    return {'border_median': '#%02x%02x%02x' % tuple(int(v) for v in med), 'border_within6_8px': round(float(within), 4),
            'checkerboard': checker}


def enclosed_regions(src, key, tol):
    rgb = np.asarray(Image.open(src).convert('RGB')).astype(int)
    near = np.abs(rgb - np.array(key)).max(axis=2) <= tol
    lab, n = ndimage.label(near)  # 4-connected by default
    h, w = near.shape
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = np.bincount(lab.ravel())
    inner = [int(sizes[i]) for i in range(1, n + 1) if i not in edge]
    return {'enclosed_regions': len(inner), 'enclosed_ge64px_regions': sum(s >= 64 for s in inner),
            'enclosed_ge64px_px': sum(s for s in inner if s >= 64), 'enclosed_lt64px_px': sum(s for s in inner if s < 64)}


def spill(matted, key):
    """Share of the outer two rings whose hue sits near a saturated key's hue."""
    a = np.asarray(matted.getchannel('A')) > 0
    rgb = np.asarray(matted.convert('RGB')).astype(float) / 255
    r1 = a & ~ndimage.binary_erosion(a, iterations=2)
    kh, ks, kv = colorsys.rgb_to_hsv(*(np.array(key) / 255))
    if ks < 0.3:
        return None
    px = rgb[r1]
    mx, mn = px.max(1), px.min(1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    hues = np.array([colorsys.rgb_to_hsv(*p)[0] for p in px[:: max(1, len(px) // 20000)]])
    sats = sat[:: max(1, len(px) // 20000)]
    vals = mx[:: max(1, len(px) // 20000)]
    dh = np.minimum(np.abs(hues - kh), 1 - np.abs(hues - kh)) * 360
    return round(float(((dh < 25) & (sats > 0.3) & (vals > 0.25)).mean()), 4)


def composite(matted, bg):
    base = Image.new('RGBA', matted.size, bg + (255,))
    base.alpha_composite(matted)
    return base.convert('RGB')


def edge_crop(matted, size=160):
    a = np.asarray(matted.getchannel('A')) > 0
    ys, xs = np.nonzero(a)
    y0 = int(ys.min())
    x0 = int(xs[ys == y0].mean())
    box = (max(0, x0 - size // 2), max(0, y0 - 20), max(0, x0 - size // 2) + size, max(0, y0 - 20) + size)
    return box


def sheet(images, path, cell=320, labels=None):
    rows = (len(images) + 5) // 6
    canvas = Image.new('RGB', (6 * cell, rows * cell), (90, 90, 90))
    for i, im in enumerate(images):
        im = im.copy()
        im.thumbnail((cell - 8, cell - 8))
        canvas.paste(im, ((i % 6) * cell + 4, (i // 6) * cell + 4))
    canvas.save(path)


def run_alpha():
    rows = []
    for p in sorted((ROOT / 'alpha').glob('*.png')):
        im = Image.open(p)
        m = meta(p)
        row = {'file': p.name, 'mode': im.mode, 'size': f'{im.width}x{im.height}', 'wall_s': m.get('wall_seconds'),
               'tool_s': m.get('tool_seconds')}
        rgb = np.asarray(im.convert('RGB'))
        row.update(border_profile(rgb))
        if 'A' in im.getbands():
            row.update(alpha_stats(im))
        rows.append(row)
    return rows


def run_key(folder, tols=(8, 12, 16, 24, 32, 48)):
    rows = []
    for p in sorted((ROOT / folder).glob('*.png')):
        m = meta(p)
        im = Image.open(p)
        row = {'file': p.name, 'mode': im.mode, 'size': f'{im.width}x{im.height}', 'wall_s': m.get('wall_seconds'),
               'tool_s': m.get('tool_seconds')}
        row.update(border_profile(np.asarray(im.convert('RGB'))))
        sweep = {}
        for t in tols:
            r = ci.matte(p, SCR / 'x.png', 'auto', t, 1)
            sweep[t] = {k: r[k] for k in ('background_share', 'components', 'largest_share', 'enclosed_key_px',
                                          'fringe_px', 'edge_blend_share')}
            if t == 16:
                row['key'] = r['key']
                row.update({f'm16_{k}': v for k, v in sweep[t].items()})
                key = tuple(int(r['key'][i:i + 2], 16) for i in (1, 3, 5))
                row.update(enclosed_regions(p, key, t))
                c0 = ci.matte(p, SCR / 'y.png', 'auto', t, 0)
                row['m16_c0_fringe_px'] = c0['fringe_px']
                row['m16_c0_edge_blend'] = c0['edge_blend_share']
                matted = Image.open(SCR / 'x.png')
                matted.save(OUT / f'{folder}_{p.stem}_matte.png')
                row['spill_share'] = spill(matted, key)
        row['sweep'] = sweep
        rows.append(row)
    return rows


if __name__ == '__main__':
    what = sys.argv[1]
    if what == 'alpha':
        res = run_alpha()
    else:
        res = run_key(what)
    (OUT / f'{what}.json').write_text(json.dumps(res, indent=1))
    for r in res:
        print(json.dumps({k: v for k, v in r.items() if k != 'sweep'}))
