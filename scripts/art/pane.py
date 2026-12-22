"""pane.py <out.png> <painting...>: the painted figure whole, held by one lead line; the ground behind it cut into glass."""
import sys, cv2, numpy as np
from rembg import remove, new_session
from PIL import Image
S = 640
ses = new_session("isnet-general-use")
rng = np.random.default_rng(5)
def noise(n, sx, sy, seed):
    r = np.random.default_rng(seed).normal(0, 1, (n, n)).astype(np.float32)
    r = cv2.GaussianBlur(r, (0, 0), sx, sigmaY=sy); return r / r.std()
def pane(path):
    im = Image.open(path).convert("RGB").resize((S, S), Image.LANCZOS)
    a = np.asarray(remove(im, session=ses).getchannel("A"), np.float32) / 255
    f = np.asarray(im, np.float32)[..., ::-1] / 255
    m = (cv2.GaussianBlur(a, (0, 0), 3.2) > .5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)       # small crumbs belong to the ground
    for i in range(1, n):
        if st[i, 4] < S * S * .006: m[lab == i] = 0
    inv = 1 - m; n, lab, st, _ = cv2.connectedComponentsWithStats(inv)
    for i in range(1, n):
        if st[i, 4] < S * S * .003: m[lab == i] = 1
    m = (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3.5) > .5).astype(np.uint8)
    ys, xs = np.nonzero(m); cx, cy = xs.mean(), ys.min() + (ys.max() - ys.min()) * .3
    Y, X = np.mgrid[0:S, 0:S].astype(np.float32)
    ang = (np.arctan2(Y - cy, X - cx) / (2 * np.pi) + 1.02) % 1; r = np.hypot(X - cx, Y - cy)
    ring = np.digitize(r, [S * .26, S * .42, S * .6]); k = 18
    key = np.floor(ang * k + (ring % 2) * .5) % k + ring * 64
    key = np.where(m > 0, 9999, key).astype(np.int32)
    out = np.zeros_like(f); hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    glow = np.clip(1.15 - r / S * .55, .55, 1.15)
    for i in np.unique(key):
        q = key == i
        if i == 9999: continue
        px = f[q]; w = hsv[q][:, 1] * hsv[q][:, 2] + .02     # the strongest colour of that part, not its mud
        c = (px * w[:, None]).sum(0) / w.sum(); h = cv2.cvtColor(c.reshape(1, 1, 3).astype(np.float32), cv2.COLOR_BGR2HSV)[0, 0]
        h[1] = np.clip(h[1] * 1.45 + .1, 0, .95); h[2] = np.clip(.42 + h[2] * .75 + rng.normal(0, .05), .3, 1)
        out[q] = cv2.cvtColor(h.reshape(1, 1, 3), cv2.COLOR_HSV2BGR)[0, 0]
    streak = noise(S, 16, 5, 3) * .05 + noise(S, 40, 14, 4) * .06
    L = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY); own = np.clip(L / (cv2.GaussianBlur(L, (0, 0), 30) + .08), .7, 1.5)
    out *= ((1 + streak) * glow * (1 + (own - 1) * .35))[..., None]
    fig = hsv.copy(); fig[..., 1] = np.clip(fig[..., 1] * 1.25, 0, 1); fig[..., 2] = np.clip(fig[..., 2] ** .74 * 1.08, 0, 1)
    fig = cv2.cvtColor(fig, cv2.COLOR_HSV2BGR) * (1 + streak * .5)[..., None]
    out = np.where(m[..., None] > 0, fig, out)
    e = np.zeros((S, S), np.uint8); d = key[:, 1:] != key[:, :-1]; e[:, 1:] |= d; d = key[1:] != key[:-1]; e[1:] |= d
    edge = cv2.morphologyEx(m, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0
    d1 = cv2.distanceTransform((~edge).astype(np.uint8), cv2.DIST_L2, 5); thin = (e > 0) & ~edge
    d2 = cv2.distanceTransform((~thin).astype(np.uint8), cv2.DIST_L2, 5)
    def lead(img, d, w):
        img = img * (1 - .34 * np.exp(-np.maximum(d - w, 0) / 7))[..., None]
        t = np.clip((w + .8 - d) / 1.6, 0, 1)[..., None]; bar = np.array([.10, .085, .08]) + .16 * np.clip(1 - d / w, 0, 1)[..., None] ** 2
        return img * (1 - t) + bar * t
    out = lead(lead(out, d2, 2.6), d1, 4.2)
    b = cv2.GaussianBlur(out.astype(np.float32), (0, 0), 14); out = 1 - (1 - np.clip(out, 0, 1)) * (1 - .2 * np.clip(b, 0, 1))
    return np.clip(out, 0, 1), f
def arch(img, w, h):
    c = img[:, int(S * .125):int(S * .875)] if h > w else img
    c = cv2.resize(c.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA); Y, X = np.mgrid[0:h, 0:w]
    rise = h * .24; R = (w * w / 4 + rise * rise) / (2 * rise); d = np.minimum.reduce([X, w - 1 - X, h - 1 - Y]).astype(np.float32)
    d = np.where(Y < R, np.minimum(d, R - np.hypot(X - w / 2, Y - R)), d); t = np.clip(d + .5, 0, 1)[..., None]; l = np.clip((4.5 - d), 0, 1)[..., None]
    c = c * (1 - l) + .1 * l; return c * t + np.array([.57, .67, .73]) * (1 - t)
rows = []
for p in sys.argv[2:]:
    g, f = pane(p); bg = np.ones((S // 2 + 6, 780, 3), np.float32) * np.array([.57, .67, .73])
    half = lambda i: cv2.resize(i.astype(np.float32), (320, 320), interpolation=cv2.INTER_AREA)
    bg[3:323, 0:320] = half(f); bg[3:323, 326:646] = half(g); bg[3:163, 652:778] = arch(g, 126, 160); bg[166:326, 652:778] = arch(g * np.array([.42, .36, .34]) + .05, 126, 160)
    rows.append(bg)
if len(rows) % 2: rows.append(np.ones_like(rows[0]))
cv2.imwrite(sys.argv[1], (np.vstack([np.hstack(rows[i:i + 2]) for i in range(0, len(rows), 2)]) * 255).astype(np.uint8))
