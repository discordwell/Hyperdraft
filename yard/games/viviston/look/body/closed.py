# A plate of her own armour in a cubicle that is not open yet: cut from the horn of her brow, one whole plate, a little sunk, and the rim of her hide lies close round it (asked for so, 2026-12-23).
# `make.py` calls it. All lengths are in dots of her picture; what comes out is made `FINE` times as large. The rim and the plate are two pictures: a find lifts the plate away behind the rim.
import numpy as np
from PIL import Image

FINE, ROUND, CORNER = 2, 17, 8
# From the upper left and before her, as on the rest of her.
LIGHT = np.array([-0.50, -0.62, 0.72]); LIGHT = LIGHT / np.linalg.norm(LIGHT)

# How light and of what colour her brow is.
HORN = np.array([104, 91, 98])

def soft(a, r):
    n = int(3 * r * FINE) + 1; w = np.exp(-(np.arange(-n, n + 1) / (r * FINE)) ** 2 / 2); w /= w.sum()
    for axis in (0, 1): a = np.apply_along_axis(lambda q: np.convolve(np.pad(q, n, 'edge'), w, 'valid'), axis, a)
    return a
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def far(mask, most):
    """How far each dot is from the mask, up to so many dots."""
    out, n = np.full(mask.shape, float(most)), int(most * FINE); ys, xs = np.mgrid[-n:n + 1, -n:n + 1]; reach = np.hypot(xs, ys) / FINE; padded = np.pad(mask, n)
    for y, x, d in sorted(zip(ys.ravel(), xs.ravel(), reach.ravel()), key=lambda q: -q[2]):
        if d < most: out[padded[n + y:n + y + mask.shape[0], n + x:n + x + mask.shape[1]]] = d
    return out

def closed(body, room, horn):
    """`body`: her picture, FINE times as large, with the opening cut through; `room`: the cubicle; `horn`: painted horn. The rim, the plate, where both lie in her picture, and the opening there."""
    # The opening itself, without the ones beside it: seen from a little further off, for her belly rises in some and they are not all as high as the cubicle.
    MORE = 40; left, top = int(room['x'] - room['wide'] / 2) - MORE, int(room['y'] - room['high'] / 2) - MORE; wide, high = int(room['wide']) + 2 * MORE, int(room['high']) + 2 * MORE
    here = np.asarray(body.crop((left * FINE, top * FINE, (left + wide) * FINE, (top + high) * FINE))).astype(np.float32); clear = here[..., 3] < 128; hole = np.zeros(clear.shape, bool); hole[int((room['y'] - top) * FINE), int((room['x'] - left) * FINE)] = True
    while True:
        more = hole.copy(); more[1:] |= hole[:-1]; more[:-1] |= hole[1:]; more[:, 1:] |= hole[:, :-1]; more[:, :-1] |= hole[:, 1:]; more &= clear
        if (more == hole).all(): break
        hole = more
    ys, xs = (np.flatnonzero(hole.any(axis)) // FINE for axis in (1, 0)); y0, y1, x0, x1 = ys[0] - ROUND, ys[-1] + 1 + ROUND, xs[0] - ROUND, xs[-1] + 1 + ROUND; cut = np.s_[y0 * FINE:y1 * FINE, x0 * FINE:x1 * FINE]
    here, hole, left, top, wide, high = here[cut], hole[cut], int(left + x0), int(top + y0), int(x1 - x0), int(y1 - y0)
    H, W = hole.shape; X, Y = np.meshgrid((np.arange(W) + 0.5) / FINE, (np.arange(H) + 0.5) / FINE)
    d, inside = far(hole, ROUND), far(~hole, ROUND); roof, across = Y[hole].min(), X[hole]; over = np.maximum(0, roof - Y); on = np.flatnonzero(hole.any(0)); foot = np.interp(np.arange(W), on, [Y[hole[:, x], x].max() for x in on])
    def lit(height):
        gy, gx = np.gradient(height * FINE); return (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / np.sqrt(gx ** 2 + gy ** 2 + 1) / LIGHT[2]
    # The rim: her hide goes over the frame, rolls in at the plate, round in its corners, and ends in the hide round it; where the next cubicle is open it goes round its post.
    held = far(inside >= CORNER, ROUND) - CORNER; out = np.where(inside >= CORNER, -inside, np.where(held < 0, held, np.minimum(held, np.where(hole, held, np.maximum(d, 0)))))
    open_ = far(clear[cut] & ~hole, ROUND); roll = np.where(over > 0, 0.5, 1) * 3.0 * np.exp(-((out - 3.4) / 4.0) ** 2) - 4.5 * step(1.6, -1.8, out) - 8 * (1 - step(0, 5.5, open_)) ** 2; solid = here[..., 3] > 250
    beside = lambda m: np.median(here[m & solid & (here[..., 0] > 1.35 * here[..., 1]) & (here[..., 0] > 150)][:, :3], axis=0)
    wall, belly = beside((d > 12.5) & (over == 0) & (Y < foot)), beside((d > 9.5) & (Y > foot + 6)); low = step(foot - 14, foot + 10, Y)[..., None]; hide = (wall * (1 - low) + belly * low) * np.clip(lit(soft(roll, 1.0)), 0.42, 1.25)[..., None]
    skin = step(-1.6, -0.6, out) * np.where(d < 4, 1, step(15.5, 12, d) * step(3.4, 0.8, over) * (here[..., 3] / 255))
    # And its shade on the plate, which lies a little deeper: from the upper left.
    near = np.minimum(X - across.min(), Y - roof); shade = np.where(hole, np.maximum(0.62 * np.exp(-np.maximum(0, near) / 4.2), 0.34 * np.exp(-inside / 2.2)), 0); both = skin + shade * (1 - skin)
    rim = np.dstack([hide * (skin / np.maximum(both, 1e-4))[..., None], both * 255])
    # The plate goes on under the rim. Its own edge is worn round.
    stone = np.asarray(horn.convert('RGB').resize((int(np.ptp(across) * FINE) + 8 * FINE, int((foot.max() - roof) * FINE) + 8 * FINE), Image.LANCZOS)).astype(np.float32); stone *= HORN / stone.mean((0, 1)); x0, y0 = int((across.min() - 4) * FINE), int((roof - 4) * FINE)
    plate = np.zeros((H, W, 4), np.float32); part = plate[y0:y0 + stone.shape[0], x0:x0 + stone.shape[1]]; part[..., :3] = stone[:part.shape[0], :part.shape[1]]; edge = np.where(hole, -2.2 * np.exp(-inside / 2.4), -2.2); plate[..., :3] *= np.clip(lit(soft(edge, 0.6)), 0.6, 1.3)[..., None]; plate[..., 3] = step(3.4, 2.6, d) * 255
    done = lambda a: Image.fromarray(a.clip(0, 255).round().astype(np.uint8), 'RGBA')
    return done(rim), done(plate), (left, top, wide, high), [round(float(v), 1) for v in (left + across.min(), top + roof, np.ptp(across), foot.max() - roof)]
