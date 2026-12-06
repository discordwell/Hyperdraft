"""Identity numbers: palette shares and colour-histogram overlap against the model sheet,
repeat-to-repeat overlap, near-copy correlation, canvas and figure scale, and the feature checklist."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/tools/art')
import codex_image as ci  # noqa: E402

P = Path('/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/art-runs/yard-noir/probe/identity')
T = Path(__file__).parent / 'tmp/id'
OUT = Path('/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/art-runs/yard-noir/probe/measure')
COLS = ['idle_1', 'idle_2', 'punch_1', 'punch_2', 'recoil_1', 'investigate_1']
FEATURES = ['hat', 'amber_band', 'black_bob', 'scar', 'cream_coat', 'square_buckle', 'striped_tie', 'one_glove_right',
            'spectator_shoes', 'key_pin']
# Judged by eye from 3x crops (1 held, 0 lost, None hidden by the pose). See PROBE.md.
CHECK = {n: dict.fromkeys(FEATURES, 1) for n in [f'{a}_{c}' for a in ('R', 'T', 'RT') for c in COLS]}
CHECK['R_idle_1']['key_pin'] = None  # far lapel in a right-facing profile, as on the sheet's profile view
for n in ('R_punch_1', 'R_punch_2', 'R_recoil_1'):
    CHECK[n]['one_glove_right'] = 0  # both hands gloved


def figure(path):
    if not (T / f'{path.stem}_m.png').exists():
        ci.matte(path, T / f'{path.stem}_m.png')
    im = Image.open(T / f'{path.stem}_m.png')
    a = np.asarray(im.getchannel('A')) == 255
    return np.asarray(im.convert('RGB')).astype(float), a, im.size


def palette(rgb, a):
    px = rgb[a] / 255
    mx, mn = px.max(1), px.min(1)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    r, g, b = px.T
    hue = np.degrees(np.arctan2(np.sqrt(3) * (g - b), 2 * r - g - b)) % 360
    black = mx < 0.32
    amber = ~black & (hue > 22) & (hue < 52) & (s > 0.55) & (mx > 0.55)
    cream = ~black & ~amber & (mx > 0.72) & (s < 0.45)
    other = ~(black | amber | cream)
    return np.array([black.mean(), cream.mean(), amber.mean(), other.mean()])


def hist(rgb, a, q=8):
    idx = (rgb[a] // (256 / q)).astype(int)
    h = np.bincount(idx[:, 0] * q * q + idx[:, 1] * q + idx[:, 2], minlength=q ** 3).astype(float)
    return h / h.sum()


def thumb(rgb, a, size=(48, 144)):
    ys, xs = np.nonzero(a)
    g = rgb.mean(2)
    g = np.where(a, g, 255)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return np.asarray(Image.fromarray(g.astype('uint8')).resize(size, Image.BILINEAR)).astype(float).ravel()


sheet_rgb, sheet_a, _ = figure(P / 'sheet.png')
lab, n = ndimage.label(sheet_a)
sizes = ndimage.sum(sheet_a, lab, range(1, n + 1))
views = sorted((np.argsort(sizes)[::-1][:3] + 1), key=lambda i: np.nonzero(lab == i)[1].mean())
profile = lab == views[1]
S_pal, S_hist = palette(sheet_rgb, sheet_a), hist(sheet_rgb, sheet_a)
S_prof = thumb(sheet_rgb, profile)
rows, H = {}, {}
for arm in ('R', 'T', 'RT'):
    for c in COLS:
        name = f'{arm}_{c}'
        rgb, a, size = figure(P / f'{name}.png')
        pal, H[name] = palette(rgb, a), hist(rgb, a)
        ys, xs = np.nonzero(a)
        h, w = a.shape
        rows[name] = {
            'canvas': f'{size[0]}x{size[1]}', 'figure_h_px': int(ys.max() - ys.min() + 1),
            'margin_min_px': int(min(ys.min(), xs.min(), h - 1 - ys.max(), w - 1 - xs.max())),
            'palette_black_cream_amber_other': [round(v, 3) for v in pal],
            'palette_L1_vs_sheet': round(float(np.abs(pal - S_pal).sum()), 3),
            'hist_overlap_vs_sheet': round(float(np.minimum(H[name], S_hist).sum()), 3),
            'r_vs_sheet_profile': round(float(np.corrcoef(thumb(rgb, a), S_prof)[0, 1]), 3),
            'features_held': sum(v == 1 for v in CHECK[name].values()),
            'features_scored': sum(v is not None for v in CHECK[name].values()),
        }
for arm in ('R', 'T', 'RT'):
    for pose in ('idle', 'punch'):
        rows[f'{arm}_{pose}_1']['hist_overlap_repeat'] = round(float(np.minimum(H[f'{arm}_{pose}_1'], H[f'{arm}_{pose}_2']).sum()), 3)
summary = {}
for arm in ('R', 'T', 'RT'):
    rs = [rows[f'{arm}_{c}'] for c in COLS]
    summary[arm] = {
        'features_held': f"{sum(r['features_held'] for r in rs)}/{sum(r['features_scored'] for r in rs)}",
        'mean_palette_L1': round(np.mean([r['palette_L1_vs_sheet'] for r in rs]), 3),
        'mean_hist_overlap': round(np.mean([r['hist_overlap_vs_sheet'] for r in rs]), 3),
        'repeat_overlap_idle_punch': [rows[f'{arm}_idle_1']['hist_overlap_repeat'], rows[f'{arm}_punch_1']['hist_overlap_repeat']],
        'idle_r_vs_sheet_profile': [rows[f'{arm}_idle_1']['r_vs_sheet_profile'], rows[f'{arm}_idle_2']['r_vs_sheet_profile']],
        'canvases': sorted({r['canvas'] for r in rs}),
        'figure_h_px': [r['figure_h_px'] for r in rs],
    }
summary['sheet_palette'] = [round(v, 3) for v in S_pal]
(OUT / 'identity.json').write_text(json.dumps({'rows': rows, 'summary': summary, 'checklist': CHECK}, indent=1))
for k, v in rows.items():
    print(k, v)
print(json.dumps(summary, indent=1))
