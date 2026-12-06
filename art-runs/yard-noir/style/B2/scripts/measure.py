"""Put numbers on "busy" and "vibrant" for B2's screens, backgrounds, sprites and cards.

usage: python3 measure.py   reads ../mock/battle_*.png and ../mock/placements.json, writes ../mock/numbers.json

Measures (all on 8-bit sRGB, at the size the player sees):
  edge share       share of pixels whose Sobel gradient magnitude on luma (Y = .299R + .587G + .114B, 0..255,
                   unnormalised 3x3 Sobel kernels, so a clean step of d levels gives 4d) is above 80, i.e. a
                   step of about 20 levels
  local contrast   standard deviation of luma in a 15 x 15 px window, averaged over the region
  saturation       HSV saturation (max - min) / max, averaged over the frame (0 where max is 0)
  chroma           CIELAB C* (D65), averaged over the frame
  figure-ground    for each placed sprite: the silhouette's 2-to-8 px inside band and 2-to-8 px outside band in the
                   composed screen, compared tile by tile (24 px tiles along the edge) as the CIE76 colour
                   difference and the L* difference of the two bands' mean colours. Reported as the median over
                   tiles and as the share of tiles with a colour difference under 15 ("lost edge").
  band light       for a background alone: mean L* above the band (rows 0 to 38%) and in it, and the share of
                   pixels in rows 40% to 55% (heads and shoulders) with L* above 50, as light as a lit coat
Regions: the whole frame, and the band where the figures stand (y 430 to 880 of 1080, full width; the tallest
figure's top is at y 435 and the feet are on y 880).
Screens are 1920 x 1080. A background alone is measured after the same cover-crop to 1920 x 1080 as the mocks.
A sprite is measured inside its silhouette (eroded 4 px) at 400 px tall; a card picture at 300 px wide.
"""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

B2 = Path(__file__).resolve().parent.parent
BDIR = B2.parent / 'B'
W, H = 1920, 1080
BAND = (430, 880)
SOBEL_T = 80
WIN = 15
TILE = 24
LOST_DE = 15


def luma(rgb):
    return rgb[..., :3] @ np.array([0.299, 0.587, 0.114])


def edges(y):
    gx, gy = ndimage.sobel(y, 1), ndimage.sobel(y, 0)
    return np.hypot(gx, gy) > SOBEL_T


def local_std(y):
    m = ndimage.uniform_filter(y, WIN)
    m2 = ndimage.uniform_filter(y * y, WIN)
    return np.sqrt(np.clip(m2 - m * m, 0, None))


def lab(rgb):
    c = rgb[..., :3] / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T
    xyz /= np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.dstack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])])


def hsv_s(rgb):
    mx, mn = rgb[..., :3].max(-1), rgb[..., :3].min(-1)
    return np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-9), 0)


def frame_numbers(rgb):
    y = luma(rgb)
    e, ls = edges(y), local_std(y)
    b = slice(*BAND)
    L = lab(rgb)
    return {
        'edge_share': round(float(e.mean()), 4), 'edge_share_band': round(float(e[b].mean()), 4),
        'local_contrast': round(float(ls.mean()), 2), 'local_contrast_band': round(float(ls[b].mean()), 2),
        'saturation': round(float(hsv_s(rgb).mean()), 3), 'chroma': round(float(np.hypot(L[..., 1], L[..., 2]).mean()), 1),
    }


def arr(im):
    return np.asarray(im.convert('RGB')).astype(float)


def cover(path):
    bg = Image.open(path).convert('RGB')
    s = max(W / bg.width, H / bg.height)
    bg = bg.resize((math.ceil(bg.width * s), math.ceil(bg.height * s)), Image.LANCZOS)
    x0, y0 = (bg.width - W) // 2, (bg.height - H) // 2
    return bg.crop((x0, y0, x0 + W, y0 + H))


def placed_mask(p):
    sp = Image.open(p['sprite']).convert('RGBA')
    sp = sp.crop(sp.getchannel('A').getbbox()).resize((p['w'], p['h']), Image.LANCZOS)
    m = np.zeros((H, W), bool)
    a = np.asarray(sp.getchannel('A')) > 127
    x0, y0 = p['x'], p['y']
    xs, ys = slice(max(0, x0), min(W, x0 + p['w'])), slice(max(0, y0), min(H, y0 + p['h']))
    m[ys, xs] = a[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
    return m


def figure_ground(rgb, mask):
    L = lab(rgb)
    inner = ndimage.binary_erosion(mask, iterations=2) & ~ndimage.binary_erosion(mask, iterations=8)
    outer = ndimage.binary_dilation(mask, iterations=8) & ~ndimage.binary_dilation(mask, iterations=2)
    des, dls = [], []
    for ty in range(0, H, TILE):
        for tx in range(0, W, TILE):
            i, o = inner[ty:ty + TILE, tx:tx + TILE], outer[ty:ty + TILE, tx:tx + TILE]
            if i.sum() < 20 or o.sum() < 20:
                continue
            li, lo = L[ty:ty + TILE, tx:tx + TILE][i].mean(0), L[ty:ty + TILE, tx:tx + TILE][o].mean(0)
            des.append(float(np.linalg.norm(li - lo)))
            dls.append(abs(float(li[0] - lo[0])))
    des, dls = np.array(des), np.array(dls)
    return {'edge_tiles': int(len(des)), 'median_dE': round(float(np.median(des)), 1),
            'median_dL': round(float(np.median(dls)), 1), 'lost_edge_share': round(float((des < LOST_DE).mean()), 3)}


def sprite_texture(path, h=400):
    sp = Image.open(path).convert('RGBA')
    sp = sp.crop(sp.getchannel('A').getbbox())
    sp = sp.resize((round(sp.width * h / sp.height), h), Image.LANCZOS)
    a = np.asarray(sp).astype(float)
    inside = ndimage.binary_erosion(a[..., 3] > 127, iterations=4)
    e = edges(luma(a))
    return round(float(e[inside].mean()), 4)


def card_texture(path, w=300):
    im = Image.open(path).convert('RGB')
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    return round(float(edges(luma(arr(im))).mean()), 4)


SCREENS = {'B_shown': 'B as shown', 'B_calm': 'B, calm interface', 'B_calm_rain': 'B, calm interface, code rain kept',
           'quiet': 'quiet', 'poster': 'poster', 'cleared': 'cleared',
           'cleared_office': 'cleared, office, nightbird', 'cleared_rooftop': 'cleared, rooftop, nightbird'}
BACKGROUNDS = {
    'B alley': BDIR / 'raw/bg_alley.png',
    "B's paint, quiet scene (test)": B2 / 'pilot/bg_alley_Bstyle_quietscene.png',
    'quiet alley': B2 / 'quiet/raw/bg_alley.png', 'poster alley': B2 / 'poster/raw/bg_alley.png',
    'quiet office': B2 / 'quiet/raw/bg_office.png', 'poster office': B2 / 'poster/raw/bg_office.png',
    'cleared alley': B2 / 'cleared/raw/bg_alley.png', 'cleared office': B2 / 'cleared/raw/bg_office.png',
    'cleared rooftop': B2 / 'cleared/raw/bg_rooftop.png',
}
SETDIRS = {'B': (BDIR / 'sprites', BDIR / 'raw'), 'quiet': (B2 / 'quiet/sprites', B2 / 'quiet/raw'),
           'poster': (B2 / 'poster/sprites', B2 / 'poster/raw'), 'cleared': (B2 / 'cleared/sprites', B2 / 'cleared/raw')}
SPRITES = {'B': ('detective_idle', 'hoodlum_idle', 'hoodlum_attack'), 'quiet': ('detective_idle', 'hoodlum_idle', 'hoodlum_attack'),
           'poster': ('detective_idle', 'hoodlum_idle', 'hoodlum_attack'),
           'cleared': ('detective_idle', 'hoodlum_idle', 'hoodlum_attack', 'nightbird_idle')}
HEAD_ZONE = (432, 594)  # rows 40% to 55%: heads and shoulders in the mock
BRIGHT_L = 50  # L* of a background pixel as light as the figures' lit coats (tan #B8894A is L* 61)


def band_numbers(rgb):
    """Where the light sits in a background: mean L* above the band, in it, and the bright share behind heads."""
    L = lab(rgb)[..., 0]
    top = int(0.38 * H)
    return {'L_top': round(float(L[:top].mean()), 1), 'L_band': round(float(L[slice(*BAND)].mean()), 1),
            'head_zone_bright_share': round(float((L[slice(*HEAD_ZONE)] > BRIGHT_L).mean()), 3)}


def controls():
    """Seeded checks that each measure moves the way it claims, run before the real numbers."""
    rgb = arr(cover(B2 / 'quiet/raw/bg_alley.png'))
    base = frame_numbers(rgb)
    noisy = frame_numbers(np.clip(rgb + np.random.default_rng(0).normal(0, 12, rgb.shape), 0, 255))
    grey = frame_numbers(np.repeat(luma(rgb)[..., None], 3, -1))
    flat = np.full((H, W, 3), (43.0, 58, 140))  # ultramarine
    m = np.zeros((H, W), bool)
    m[300:800, 800:1000] = True
    same = figure_ground(flat, m)
    flat2 = flat.copy()
    flat2[m] = (245, 192, 44)  # chrome yellow figure on ultramarine
    apart = figure_ground(flat2, m)
    checks = {
        'added texture at least doubles edge share': noisy['edge_share'] > 2 * base['edge_share'],
        'added texture raises local contrast': noisy['local_contrast'] > base['local_contrast'],
        'grey copy has zero saturation and chroma': grey['saturation'] == 0 and grey['chroma'] < 0.5,
        'figure the colour of its ground loses every edge tile': same['lost_edge_share'] == 1.0,
        'yellow figure on ultramarine loses none': apart['lost_edge_share'] == 0.0 and apart['median_dE'] > 50,
    }
    return {'base': base, 'noisy': noisy, 'grey': grey, 'same': same, 'apart': apart, 'pass': checks}


if __name__ == '__main__':
    ctl = controls()
    if not all(ctl['pass'].values()):
        raise SystemExit(f'a control failed: {json.dumps(ctl, indent=1)}')
    mock = B2 / 'mock'
    places = json.loads((mock / 'placements.json').read_text())
    out = {'method': __doc__.split('Measures')[1].strip(), 'screens': {}, 'figure_ground': {}, 'backgrounds': {},
           'sprite_interior_edge_share_400px': {}, 'card_edge_share_300px': {}}
    for key, label in SCREENS.items():
        rgb = arr(Image.open(mock / f'battle_{key}.png'))
        out['screens'][key] = {'label': label, **frame_numbers(rgb)}
        out['figure_ground'][key] = {p['name']: figure_ground(rgb, placed_mask(p)) for p in places[key]['sprites']}
    for name, path in BACKGROUNDS.items():
        rgb = arr(cover(path))
        out['backgrounds'][name] = {**frame_numbers(rgb), **band_numbers(rgb)}
    for s, (sd, rd) in SETDIRS.items():
        out['sprite_interior_edge_share_400px'][s] = {n: sprite_texture(sd / f'{n}.png')
                                                      for n in SPRITES[s]}
        out['card_edge_share_300px'][s] = {n: card_texture(rd / f'card_{n}.png') for n in ('haymaker', 'rye')}
    # Run-to-run spread: the same prompt made three detective sheets in B and three in quiet.
    sheets = {'B': [BDIR / 'rejected/detective_sheet_r1.png', BDIR / 'rejected/detective_sheet_r2.png',
                    BDIR / 'raw/detective_sheet.png'],
              'quiet': [B2 / 'quiet/rejected/detective_sheet_r1.png', B2 / 'quiet/rejected/detective_sheet_r2.png',
                        B2 / 'quiet/raw/detective_sheet.png']}
    out['noise_floor_sheet_edge_share'] = {k: [card_texture(p, w=1536) for p in v] for k, v in sheets.items()}
    out['controls'] = ctl['pass']
    (mock / 'numbers.json').write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps(out, indent=1))
