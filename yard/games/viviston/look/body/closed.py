# Her hide as it has grown over a cubicle that is not open yet: cut from her own painted hide, drawn tight over the frame, so that this presses through at the edge, a little hollow within, and with a pale scar down its middle, where it will part one day (asked for so, 2026-12-23).
# `make.py` calls it. All lengths are in dots of her picture; the hide is made `FINE` times as large.
import numpy as np
from PIL import Image

FINE, ROUND = 2, 17
# From the upper left and before her, as on the rest of her.
LIGHT = np.array([-0.50, -0.62, 0.72]); LIGHT = LIGHT / np.linalg.norm(LIGHT)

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

def closed(body, room, piece, seed):
    """`body`: her picture, FINE times as large, with the opening cut through; `room`: the cubicle; `piece`: painted hide. The hide over it with clear edges, its left top corner in her picture, and where its scar is."""
    # The opening itself, without the ones beside it: seen from a little further off, for her belly rises in some and they are not all as high as the cubicle.
    MORE = 40; left, top = int(room['x'] - room['wide'] / 2) - MORE, int(room['y'] - room['high'] / 2) - MORE; wide, high = int(room['wide']) + 2 * MORE, int(room['high']) + 2 * MORE
    here = np.asarray(body.crop((left * FINE, top * FINE, (left + wide) * FINE, (top + high) * FINE))).astype(np.float32); clear = here[..., 3] < 128; hole = np.zeros(clear.shape, bool); hole[int((room['y'] - top) * FINE), int((room['x'] - left) * FINE)] = True
    while True:
        more = hole.copy(); more[1:] |= hole[:-1]; more[:-1] |= hole[1:]; more[:, 1:] |= hole[:, :-1]; more[:, :-1] |= hole[:, 1:]; more &= clear
        if (more == hole).all(): break
        hole = more
    ys, xs = (np.flatnonzero(hole.any(axis)) // FINE for axis in (1, 0)); y0, y1, x0, x1 = ys[0] - ROUND, ys[-1] + 1 + ROUND, xs[0] - ROUND, xs[-1] + 1 + ROUND; cut = np.s_[y0 * FINE:y1 * FINE, x0 * FINE:x1 * FINE]
    here, hole, left, top, wide, high = here[cut], hole[cut], int(left + x0), int(top + y0), int(x1 - x0), int(y1 - y0)
    H, W = hole.shape; X, Y = np.meshgrid((np.arange(W) + 0.5) / FINE, (np.arange(H) + 0.5) / FINE); dice = np.random.default_rng(seed)
    d, roof = far(hole, ROUND), Y[hole].min(); over = np.maximum(0, roof - Y)
    # How deep it sinks between its edges, 0 to 1: a skin that is drawn tight and gives a little.
    sinks = np.zeros((H, W))
    for _ in range(2600): sinks[1:-1, 1:-1] = np.where(hole[1:-1, 1:-1], (sinks[:-2, 1:-1] + sinks[2:, 1:-1] + sinks[1:-1, :-2] + sinks[1:-1, 2:]) / 4 + 0.0006, 0)
    sinks /= sinks.max(); held = 1 - np.exp(-3.2 * sinks); held /= held.max()
    # The frame under it: it lies in her wall, and is a low ridge there; where the next cubicle is open the hide goes round its post. Over the opening there is none, there it comes out of her own rim.
    open_ = far(clear[cut] & ~hole, ROUND); frame = np.where(over > 0, 0, 2.3 * np.exp(-((d - 4.6) / 2.9) ** 2)) - 8 * (1 - step(0, 5.5, open_)) ** 2
    # Where it will part: not quite straight, and lost towards both ends.
    on = np.flatnonzero(hole.any(0)); foot = np.interp(np.arange(W), on, [Y[hole[:, x], x].max() for x in on]); mid = room['x'] - left; down = foot[int(mid * FINE)]; v = np.clip((Y - roof) / (down - roof), 0, 1)
    line = mid + 1.5 * np.sin(v * 5.1 + dice.uniform(0, 6)) + 0.7 * np.sin(v * 12.7 + dice.uniform(0, 6)); off = X - line; lasts = step(0.02, 0.16, v) * step(0.99, 0.84, v) * hole
    scar = np.exp(-(off / 2.1) ** 2) * lasts; lips = np.exp(-(off / 0.55) ** 2) * lasts
    # It is drawn from the corners of the frame to both ends of that.
    folds = np.zeros((H, W)); xs = X[hole]
    for cx, cy in ((xs.min(), roof), (xs.max(), roof), (xs.min(), Y[hole & (X < xs.min() + 4)].max()), (xs.max(), Y[hole & (X > xs.max() - 4)].max())):
        a, r = np.arctan2(Y - cy, X - cx), np.hypot(X - cx, Y - cy); folds += np.sin(a * 17 + dice.uniform(0, 6)) * np.exp(-r / 17) * step(0, 5, r)
    height = soft(-8.5 * held + frame, 1.1) + 1.1 * scar - 0.35 * lips + 0.4 * soft(folds * hole, 0.5)
    gy, gx = np.gradient(height * FINE); lit = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / np.sqrt(gx ** 2 + gy ** 2 + 1) / LIGHT[2]
    # Her painted hide, as light at the edge as she is beside it.
    skin = np.asarray(piece.convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32); skin = skin / skin.mean((0, 1)); solid = here[..., 3] > 250
    beside = lambda m: np.median(here[m & solid & (here[..., 0] > 1.35 * here[..., 1]) & (here[..., 0] > 150)][:, :3], axis=0)
    wall, belly = beside((d > 12.5) & (over == 0) & (Y < foot)), beside((d > 9.5) & (Y > foot + 6)); low = step(foot - 14, foot + 10, Y)[..., None]; tone = wall * (1 - low) + belly * low
    shade = np.clip(lit, 0.4, 1.32)[..., None] * (1 - held[..., None] * np.array([0.40, 0.50, 0.42])); out = tone * skin ** 1.25 * shade
    pale = (0.8 * scar * (1 - 0.45 * lips))[..., None]; out = out * (1 - pale) + np.array([240, 184, 188]) * np.clip(lit, 0.6, 1.15)[..., None] * pale
    # It ends in her own hide, and on a post that has an open cubicle behind it, round that.
    ends = step(15.5, 12, d) * step(3.4, 0.8, over); alpha = np.where(d < 4, 1, ends * (here[..., 3] / 255))
    return Image.fromarray(np.dstack([out.clip(0, 255), alpha * 255]).round().astype(np.uint8), 'RGBA'), (left, top, wide, high), round(left + mid, 1)
