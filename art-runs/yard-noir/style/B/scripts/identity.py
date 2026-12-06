"""Identity numbers for style B: per-pose tone of named costume parts against the model sheet, colour-histogram
overlap, near-copy correlation against each sheet view, and figure scale. Feature checklist is by eye (FEATURES)."""
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

B = Path(__file__).resolve().parent.parent

# Judged by eye from 3x crops (measure/crops/*_heads.png, previews). 1 held, 0 lost, None hidden by the pose.
FEATURES = {
    'detective': ['fedora_brown_dark_band', 'tan_trench_epaulettes', 'belt_knotted_not_buckled', 'offwhite_open_collar',
                  'oxblood_tie_loosened', 'stubble', 'tired_eyes_bags', 'greying_temples', 'plaster_right_cheek_only',
                  'watch_right_wrist_only', 'navy_trousers', 'brown_oxfords', 'broken_nose_hollow_cheeks'],
    'hoodlum': ['slate_flat_cap', 'striped_jersey', 'mustard_oilskin_open', 'red_braces', 'brown_trousers', 'work_boots',
                'cauliflower_left_ear', 'pipe_in_unbandaged_hand', 'bandaged_knuckles_other_hand', 'flat_nose_heavy_jaw'],
}
CHECK = {
    'detective_idle': dict.fromkeys(FEATURES['detective'], 1),
    'detective_punch': dict.fromkeys(FEATURES['detective'], 1),
    'detective_examine': dict.fromkeys(FEATURES['detective'], 1),
    'card_haymaker': dict.fromkeys(FEATURES['detective'], 1) | {'navy_trousers': None, 'brown_oxfords': None},
    'hoodlum_idle': dict.fromkeys(FEATURES['hoodlum'], 1),
    'hoodlum_attack': dict.fromkeys(FEATURES['hoodlum'], 1),
}

# Costume parts by hue/saturation/value: (hue lo, hue hi) in degrees, min sat, min val, max val
PARTS = {
    'detective': {'coat_tan_orange': ((22, 50), 0.45, 0.45, 1.01), 'tie_red': ((340, 372), 0.55, 0.25, 0.85),
                  'trousers_violet': ((225, 285), 0.25, 0.12, 0.7)},
    'hoodlum': {'jacket_mustard': ((32, 56), 0.5, 0.5, 1.01), 'braces_red': ((345, 375), 0.6, 0.35, 0.95),
                'trousers_brown': ((10, 32), 0.45, 0.2, 0.6), 'cap_slate': ((215, 260), 0.2, 0.15, 0.6)},
}


def load(path, sheet=False):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im.getchannel('A')) >= 250
    return np.asarray(im.convert('RGB')).astype(float), a


def hsv(rgb):
    px = rgb / 255
    mx, mn = px.max(-1), px.min(-1)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    r, g, b = px[..., 0], px[..., 1], px[..., 2]
    h = np.degrees(np.arctan2(np.sqrt(3) * (g - b), 2 * r - g - b)) % 360
    return h, s, mx


def parts(rgb, a, who):
    h, s, v = hsv(rgb)
    out = {}
    for name, ((lo, hi), smin, vmin, vmax) in PARTS[who].items():
        hh = np.where(h < lo, h + 360, h) if hi > 360 else h
        m = a & (hh >= lo) & (hh <= hi) & (s >= smin) & (v >= vmin) & (v <= vmax)
        out[name] = {'share': round(float(m.sum() / a.sum()), 3),
                     'median_rgb': [int(x) for x in np.median(rgb[m], 0)] if m.sum() > 50 else None}
    return out


def hist(rgb, a, q=8):
    idx = (rgb[a] // (256 / q)).astype(int)
    hh = np.bincount(idx[:, 0] * q * q + idx[:, 1] * q + idx[:, 2], minlength=q ** 3).astype(float)
    return hh / hh.sum()


def thumb(rgb, a, size=(48, 144)):
    ys, xs = np.nonzero(a)
    g = np.where(a, rgb.mean(2), 255)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return np.asarray(Image.fromarray(g.astype('uint8')).resize(size, Image.BILINEAR)).astype(float).ravel()


def views(sheet_png):
    rgb, a = load(sheet_png)
    lab, n = ndimage.label(a)
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    keep = sorted(np.argsort(sizes)[::-1][:3] + 1, key=lambda i: np.nonzero(lab == i)[1].mean())
    return rgb, [lab == i for i in keep]


rows = {}
for who, poses in (('detective', ['idle', 'punch', 'examine']), ('hoodlum', ['idle', 'attack'])):
    srgb, sviews = views(B / 'sprites' / f'{who}_sheet.png')
    sall = np.any(sviews, 0)
    ref_parts, ref_hist = parts(srgb, sall, who), hist(srgb, sall)
    rows[f'{who}_sheet'] = {'parts': ref_parts}
    for p in poses:
        n = f'{who}_{p}'
        rgb, a = load(B / 'sprites' / f'{n}.png')
        pp = parts(rgb, a, who)
        drift = {k: (max(abs(x - y) for x, y in zip(pp[k]['median_rgb'], ref_parts[k]['median_rgb']))
                     if pp[k]['median_rgb'] and ref_parts[k]['median_rgb'] else None) for k in pp}
        t = thumb(rgb, a)
        rs = [round(float(np.corrcoef(t, thumb(srgb, v))[0, 1]), 2) for v in sviews]
        feats = CHECK[n]
        rows[n] = {'parts': pp, 'tone_drift_max_channel': drift,
                   'hist_overlap_vs_sheet': round(float(np.minimum(hist(rgb, a), ref_hist).sum()), 3),
                   'thumb_r_vs_sheet_views_front_34_profile': rs,
                   'features_kept': f"{sum(v == 1 for v in feats.values())}/{sum(v is not None for v in feats.values())}"}
rows['card_haymaker'] = {'features_kept': '11/11 (trousers and shoes out of frame)'}
for k, v in rows.items():
    print(k, json.dumps({x: y for x, y in v.items() if x != 'parts'}))
(B / 'measure' / 'identity.json').write_text(json.dumps(rows, indent=1) + '\n')
