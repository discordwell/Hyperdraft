# python cranes.py <folder with jib-1..5, tube, hand-1..5 and guide.json>
# Lays each painted crane (jib and hanging part) straight along its own middle line, so that `cranes.ts` can bend it as a crane bends: art/jib-N.webp, upright, its foot below, and its angles for the table there. The hands go into art/ as they are.
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
FROM, ART = Path(sys.argv[1]), Path(__file__).resolve().parents[1] / 'art'
guide = json.loads((FROM / 'guide.json').read_text()); S = 2                       # the files are twice as large as the dots
UNDER, STEP, HALF = 42, 6, 19                                                       # so far under the head of its wall it begins; an angle at each so many dots; half of the strip across
rgba = lambda name: np.asarray(Image.open(FROM / f'{name}.png').convert('RGBA')).astype(float)
tube = rgba(guide['tube']['file'])
def along(angles, long, fine=.5):                                                   # angles: 0 up, 180 down, by the bow; from the foot on
    s = np.arange(0, long + fine / 2, fine); th = np.radians(np.interp(s, np.arange(len(angles)) * STEP, angles)); m = (th[1:] + th[:-1]) / 2
    return s, np.concatenate([[0], np.cumsum(np.sin(m) * fine)]), np.concatenate([[0], np.cumsum(-np.cos(m) * fine)]), th
def lay(pic, x, y, th, across):                                                     # the picture's colours beside a line
    X = x[:, None] + np.cos(th)[:, None] * across; Y = y[:, None] + np.sin(th)[:, None] * across
    pre = pic.copy(); pre[..., :3] *= pic[..., 3:] / 255; out = np.dstack([nd.map_coordinates(pre[..., k], [Y * S - .5, X * S - .5], order=1, mode='constant') for k in range(4)]); return out
for n, c in enumerate(guide['cranes'], 1):
    jib = rgba(c['jib']); more = 60; h = max(jib.shape[0], int((c['cut'][1] - c['at'][1] + 75) * S)); pic = np.zeros((h, jib.shape[1] + more, 4)); ox, oy = c['at']
    tx, ty = round((c['cut'][0] - guide['tube']['eye'] - ox) * S), round((c['cut'][1] - oy) * S); pic[ty:ty + tube.shape[0], tx:tx + tube.shape[1]] = tube
    a = jib[..., 3:] / 255; p = pic[:jib.shape[0], :jib.shape[1]]; A = a + p[..., 3:] / 255 * (1 - a); p[..., :3] = (jib[..., :3] * a + p[..., :3] * p[..., 3:] / 255 * (1 - a)) / np.maximum(A, 1e-6); p[..., 3:] = A * 255
    px, py = c['post'][0] - ox, c['post'][1] - oy; cx, cy = c['cut'][0] - ox, c['cut'][1] - oy
    # a first line, then the middle of what is there, some times over
    m = pic[..., 3] > 127; pts = [(px, py + UNDER), (px, py)]
    for y in np.arange(py - 6, cy + 16, -6):
        r = np.where(m[int(y * S)])[0]; e = r[0]; f = e + int(np.argmin(np.append(np.diff(r) == 1, False))); pts.append(((e + f + 1) / 2 / S, y))
    lx, ly = pts[-1]; R = (cx - lx) / 2; pts += [(lx + (cx - lx) * t, cy - (cy - 10) * np.sin(np.pi * t) ** .6 + 0) for t in (.2, .4, .6, .8)]; pts += [(cx, cy + d) for d in (4, 20, 40, 60)]
    x, y = map(np.array, zip(*pts))
    for turn in range(14):
        d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))]); s = np.arange(0, d[-1], 1.); x, y = np.interp(s, d, x), np.interp(s, d, y)
        w = 5 if turn < 8 else 3; pad = lambda v: np.concatenate([2 * v[0] - v[12:0:-1], v, 2 * v[-1] - v[-2:-14:-1]]); x, y = (nd.gaussian_filter1d(pad(v), w)[12:-12] for v in (x, y))
        th = np.unwrap(np.arctan2(np.gradient(x), -np.gradient(y))); ac = np.arange(-HALF, HALF + .01, .25); al = lay(pic, x, y, th, ac)[..., 3] > 127; k0 = len(ac) // 2
        off = np.zeros(len(x))
        for i, row in enumerate(al):
            if not row[k0]: continue
            l = k0 - int(np.argmin(np.append(row[k0::-1], False))); r = k0 + int(np.argmin(np.append(row[k0:], False))); off[i] = (ac[max(l, 0)] + ac[min(r, len(ac) - 1)]) / 2
        off = nd.gaussian_filter1d(off, 3) * .8; x, y = x + np.cos(th) * off, y + np.sin(th) * off
    d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))]); long = np.floor(d[-1] / STEP) * STEP; th = np.degrees(np.unwrap(np.arctan2(np.gradient(x), -np.gradient(y))))
    angles = np.interp(np.arange(0, long + 1, STEP), d, th); angles[np.arange(len(angles)) * STEP <= UNDER - 6] = 0; low = np.interp(np.arange(0, long + 1, STEP), d, y); angles[(np.arange(len(angles)) > np.argmin(low)) & (low > cy + 8)] = 180; turns = int(np.argmax(angles > 90)) - 1
    while angles[turns] - angles[turns - 1] > 5: turns -= 1
    b = angles[:turns + 1]; angles[:turns + 1] = np.interp(np.arange(turns + 1), [0, 6, *range(8, turns + 1)], [0, 0, *nd.gaussian_filter1d(b, 1.6, mode='nearest')[8:]]); angles = angles.round(1)
    # the angles alone say where it goes: a last correction, so that it hangs where it hangs in the painting
    s, X, Y, T = along(angles, long); at = int(np.argmin(np.where(np.arange(len(s)) > np.argmin(Y), np.abs(Y + py + UNDER - cy), 1e9)))
    print(n, 'long', long, 'bends from', turns * STEP, 'the cut at', s[at], 'hangs beside', round(X[at], 1), 'painted', round(cx - px, 1))
    across = np.arange(-HALF + .25, HALF, .5); out = lay(pic, X + px, Y + py + UNDER, T, across); al = out[..., 3] / 255; col = out[..., :3] / np.maximum(al[..., None], 1e-6)
    # its two edges told anew, smooth along the whole of it, and its colours carried out over them
    mid = len(across) // 2; full = np.maximum(al[:, mid - 6:mid + 6].max(1), 1e-3); on = al / full[:, None] > .5; l = np.array([across[mid - int(np.argmin(np.append(r[mid::-1], False))) + 1] for r in on]) - .25; r_ = np.array([across[mid + int(np.argmin(np.append(r[mid:], False))) - 1] for r in on]) + .25
    know = np.where(full > .3)[0]; l, r_ = (nd.gaussian_filter1d(nd.median_filter(np.interp(np.arange(len(s)), know, v[know]), 41, mode='nearest'), 14, mode='nearest') for v in (l, r_))
    inside = (across > l[:, None] + 1.2) & (across < r_[:, None] - 1.2) & (al > .02); i = nd.distance_transform_edt(~inside, return_distances=False, return_indices=True); col = col[i[0], i[1]]
    al = (np.clip((across - l[:, None]) / .9 + .5, 0, 1) * np.clip((r_[:, None] - across) / .9 + .5, 0, 1) * nd.gaussian_filter1d(np.minimum(full, 1), 4, mode='nearest')[:, None] * 255)[..., None]
    off = nd.gaussian_filter1d((l + r_) / 2, 10, mode='nearest') * np.clip((s - UNDER) / 40, 0, 1)      # its middle is the line
    shift = lambda a: np.dstack([nd.map_coordinates(a[..., k], [np.arange(len(s))[:, None] + 0 * across, np.arange(len(across)) + off[:, None] * S], order=1, mode='nearest') for k in range(a.shape[2])]); col, al = shift(col), shift(al)
    print('    broad', [round(float(r_[k] - l[k]), 1) for k in range(0, len(s), 60)])
    Image.fromarray(np.dstack([col, al]).clip(0, 255).round().astype('uint8')[::-1], 'RGBA').save(ART / f'jib-{n}.webp', quality=93, method=6, alpha_quality=98, exact=True)
    print('   ', json.dumps(angles.tolist()))
for name in guide['hands']: Image.open(FROM / f'{name}.png').save(ART / f'jib-{name}.webp', quality=93, method=6, alpha_quality=98)
