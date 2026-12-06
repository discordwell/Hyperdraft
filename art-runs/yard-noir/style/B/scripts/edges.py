"""Edge numbers for matted sprites: soft-edge width, halo test, and fringe over both backgrounds.

For each sprite in ../sprites:
- ring_partial: share of partial-alpha pixels in rings 1-6 inward from the silhouette edge.
- edge_minus_inner_L: mean luminance of partial-alpha edge pixels minus that of opaque pixels 2-4 px inside.
  A light halo (a haze left from a light ground) shows as a large positive number.
- halo_px: partial-alpha edge pixels more than 40 luminance levels lighter than the opaque pixels next to them.
- per background, at game scale (figure 460 px tall): edge_contrast, the mean luminance step across the composited
  silhouette edge between ring 1 (blended) and the background 2 px outside; and light_fringe_px, edge pixels lighter than
  both the background just outside and the body just inside by more than 25 levels.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

B = Path(__file__).resolve().parent.parent
NAMES = ['detective_idle', 'detective_punch', 'detective_examine', 'hoodlum_idle', 'hoodlum_attack', 'cultist_idle']
BGS = {'alley': B / 'raw/bg_alley.png', 'lodge': B / 'raw/bg_lodge.png'}


def lum(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


def rings(solid, n):
    out, inner = [], solid
    for _ in range(n):
        nxt = ndimage.binary_erosion(inner, structure=np.ones((3, 3)))
        out.append(inner & ~nxt)
        inner = nxt
    return out


def sprite_numbers(path):
    im = np.asarray(Image.open(path).convert('RGBA')).astype(float)
    a, rgb = im[..., 3], im[..., :3]
    solid = a > 0
    rs = rings(solid, 6)
    partial = (a > 0) & (a < 250)
    ring_partial = [round(float(partial[r].mean()), 3) for r in rs]
    L = lum(rgb)
    inner = rs[2] | rs[3]
    opaque_inner = inner & (a >= 250)
    # local mean of opaque inner luminance, spread outward so each edge pixel has a neighbour value
    num = ndimage.uniform_filter(np.where(opaque_inner, L, 0), 9)
    den = ndimage.uniform_filter(opaque_inner.astype(float), 9)
    near_inner = np.where(den > 0, num / np.maximum(den, 1e-6), np.nan)
    e = partial & ~np.isnan(near_inner)
    diff = L[e] - near_inner[e]
    return {'ring_partial_1to6': ring_partial, 'edge_minus_inner_L': round(float(diff.mean()), 1),
            'halo_px': int((diff > 40).sum()), 'edge_px': int(e.sum())}


def over(path, bg_path, fig_h=460):
    sp = Image.open(path).convert('RGBA')
    sp = sp.crop(sp.getchannel('A').getbbox())
    s = fig_h / sp.height
    sp = sp.resize((round(sp.width * s), fig_h), Image.LANCZOS)
    bg = Image.open(bg_path).convert('RGB').resize((1920, 1080), Image.LANCZOS)
    x0, y0 = 960 - sp.width // 2, 1000 - fig_h
    patch = bg.crop((x0, y0, x0 + sp.width, y0 + fig_h)).convert('RGBA')
    comp = Image.alpha_composite(patch, sp)
    a = np.asarray(sp)[..., 3] > 0
    C = lum(np.asarray(comp)[..., :3].astype(float))
    Bk = lum(np.asarray(patch)[..., :3].astype(float))
    ring1 = a & ~ndimage.binary_erosion(a, np.ones((3, 3)))
    outside = ndimage.binary_dilation(a, np.ones((5, 5))) & ~ndimage.binary_dilation(a, np.ones((3, 3)))
    inside = ndimage.binary_erosion(a, np.ones((5, 5))) & ~ndimage.binary_erosion(a, np.ones((7, 7)))
    nb_out = ndimage.uniform_filter(np.where(outside, Bk, 0), 7) / np.maximum(ndimage.uniform_filter(outside * 1.0, 7), 1e-6)
    nb_in = ndimage.uniform_filter(np.where(inside, C, 0), 7) / np.maximum(ndimage.uniform_filter(inside * 1.0, 7), 1e-6)
    ok = ring1 & (ndimage.uniform_filter(outside * 1.0, 7) > 0) & (ndimage.uniform_filter(inside * 1.0, 7) > 0)
    light = ok & (C > nb_out + 25) & (C > nb_in + 25)
    return {'edge_contrast_L': round(float(np.abs(C[ok] - nb_out[ok]).mean()), 1), 'light_fringe_px': int(light.sum()),
            'ring1_px': int(ok.sum())}


if __name__ == '__main__':
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else B / 'sprites'
    rows = {}
    for n in NAMES:
        p = src / f'{n}.png'
        rows[n] = sprite_numbers(p) | {bg: over(p, bp) for bg, bp in BGS.items()}
        print(n, json.dumps(rows[n]))
    (B / 'measure' / f'edges_{src.name}.json').write_text(json.dumps(rows, indent=1) + '\n')
