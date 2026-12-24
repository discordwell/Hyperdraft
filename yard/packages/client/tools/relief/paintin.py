"""Cloth carried on under what lies over it, made of pieces of the same cloth.

`paint_in` fills a hole in a picture so that every small patch of it looks like a patch that is there (coarse to fine; each
patch looks for its like by its neighbours' finds and by chance: PatchMatch, Barnes and others 2009, with Wexler's vote).
A patch must also have the hue the hole's surroundings give it, and one from close by is worth more: a shirt is made of
shirt and not of the trousers.
"""
import cv2
import numpy as np

R = 3  # a patch is 7 by 7
# What it costs to take a patch from as far off as the picture is tall, in squares of a colour's 255 steps; sideways costs a fifth.
FAR = 6000.0
# And what a wrong hue costs (its distance runs from 0 to about 1); a lighter or darker fold of the same cloth costs nothing.
HUE = 90000.0


def _offsets():
    q = np.arange(-R, R + 1)
    dy, dx = np.meshgrid(q, q, indexing="ij")
    return dy.ravel(), dx.ravel()


def _hue(q):
    return q / (q.sum(-1, keepdims=True) + 40)


def _level(im, hole, seen, guess, start, rounds, rng):
    """One size of the picture: `im` with a first guess in the hole, `seen` where a patch may be taken from, `guess` the smooth filling."""
    H, W = hole.shape
    dy, dx = _offsets()
    P = lambda q: np.pad(q, ((R, R), (R, R)) + ((0, 0),) * (q.ndim - 2), mode="edge")
    near = cv2.dilate(hole.astype(np.uint8), np.ones((2 * R + 1, 2 * R + 1))) > 0
    whole = cv2.erode(np.pad(seen, R).astype(np.uint8), np.ones((2 * R + 1, 2 * R + 1)))[R:-R, R:-R] > 0
    sy, sx = np.where(whole)
    if len(sy) < 20:
        return im, None
    ty, tx = np.where(near)
    n = len(ty)
    slot = np.full((H + 2, W + 2), -1)
    slot[ty + 1, tx + 1] = np.arange(n)
    if start is None:
        k = rng.integers(0, len(sy), n)
        fy, fx = sy[k], sx[k]
    else:
        fy = np.clip(start[0][np.minimum(ty // 2, start[0].shape[0] - 1), np.minimum(tx // 2, start[0].shape[1] - 1)] * 2 + ty % 2, 0, H - 1)
        fx = np.clip(start[1][np.minimum(ty // 2, start[0].shape[0] - 1), np.minimum(tx // 2, start[0].shape[1] - 1)] * 2 + tx % 2, 0, W - 1)
        bad = ~whole[fy, fx]
        k = rng.integers(0, len(sy), n)
        fy, fx = np.where(bad, sy[k], fy), np.where(bad, sx[k], fx)
    hw = P(np.where(hole, 0.35, 1.0).astype(np.float32))
    weight = hw[ty[:, None] + R + dy, tx[:, None] + R + dx]
    weight /= weight.sum(1, keepdims=True)
    source = P(im)
    has, wants = _hue(cv2.blur(im, (2 * R + 1, 2 * R + 1))), _hue(guess)[ty, tx]
    off = lambda y, x, i=slice(None): FAR * (((y - ty[i]) / H) ** 2 + 0.2 * ((x - tx[i]) / H) ** 2) + HUE * ((has[y, x] - wants[i]) ** 2).sum(-1)

    for _ in range(rounds):
        now = P(im)
        want = now[ty[:, None] + R + dy, tx[:, None] + R + dx]

        def cost(y, x):
            d = source[y[:, None] + R + dy, x[:, None] + R + dx] - want
            return ((d * d).sum(-1) * weight).sum(-1) + off(y, x)

        best = cost(fy, fx)

        def offer(y, x, ok):
            nonlocal best
            i = np.where(ok)[0]
            if len(i) == 0:
                return
            d = source[y[i][:, None] + R + dy, x[i][:, None] + R + dx] - want[i]
            c = ((d * d).sum(-1) * weight[i]).sum(-1) + off(y[i], x[i], i)
            w = c < best[i]
            fy[i[w]], fx[i[w]], best[i[w]] = y[i[w]], x[i[w]], c[w]

        for _ in range(3):
            for jump in (4, 1):
                for ay, ax in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                    qy, qx = np.clip(ty + ay * jump, -1, H), np.clip(tx + ax * jump, -1, W)
                    s = slot[qy + 1, qx + 1]
                    ok = s >= 0
                    y = np.clip(np.where(ok, fy[s] - ay * jump, 0), 0, H - 1)
                    x = np.clip(np.where(ok, fx[s] - ax * jump, 0), 0, W - 1)
                    offer(y, x, ok & whole[y, x])
            r = max(H, W)
            while r > 1:
                y = np.clip(fy + rng.integers(-r, r + 1, n), 0, H - 1)
                x = np.clip(fx + rng.integers(-r, r + 1, n), 0, W - 1)
                offer(y, x, whole[y, x])
                r //= 3
        # Every patch over a pixel votes for its colour.
        vote = np.exp(-best / (2 * max(1e-6, np.percentile(best, 60))))
        sum_, much = np.zeros((H + 2 * R, W + 2 * R, 3), np.float32), np.zeros((H + 2 * R, W + 2 * R), np.float32)
        for a, b in zip(dy, dx):
            sum_[ty + R + a, tx + R + b] += source[fy + R + a, fx + R + b] * vote[:, None]
            much[ty + R + a, tx + R + b] += vote
        got = sum_[R:-R, R:-R] / np.maximum(much[R:-R, R:-R, None], 1e-6)
        im = np.where(hole[..., None], got, im)
        source = P(np.where(hole[..., None], source[R:-R, R:-R], im))
    ny, nx = np.zeros((H, W), int), np.zeros((H, W), int)
    ny[ty, tx], nx[ty, tx] = fy, fx
    return im.astype(np.float32), (ny, nx)


def paint_in(rgb, seen, hole, guess):
    """`rgb` with `hole` filled from where it is `seen`; `guess` is a smooth filling to begin with."""
    if not hole.any() or seen.sum() < 400:
        return np.where(hole[..., None], guess, rgb)
    rng = np.random.default_rng(1)
    im = np.where(hole[..., None], guess, rgb).astype(np.float32)
    # Outside both nothing matters; it is given the guess, so no patch is drawn to it.
    im = np.where((hole | seen)[..., None], im, guess)
    sizes = [(im, seen, hole, guess.astype(np.float32))]
    while min(sizes[-1][1].shape) > 40 and len(sizes) < 5:
        a, s, h, g = sizes[-1]
        H, W = (s.shape[0] + 1) // 2, (s.shape[1] + 1) // 2
        small = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)
        ss = cv2.resize(s.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA) > 0.99
        hh = cv2.resize(h.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA) > 0.01
        if (cv2.erode(ss.astype(np.uint8), np.ones((7, 7))) > 0).sum() < 60:
            break
        sizes.append((small, ss, hh, cv2.resize(g, (W, H), interpolation=cv2.INTER_AREA)))
    found = None
    for i in range(len(sizes) - 1, -1, -1):
        a, s, h, g = sizes[i]
        if i < len(sizes) - 1:
            up = cv2.resize(im, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_LINEAR)
            a = np.where(h[..., None], up, a)
        else:
            a = a.copy()
        im, found = _level(a.astype(np.float32), h, s, g, found, 5 if i else 2, rng)
        if found is None:
            return np.where(hole[..., None], guess, rgb)
    return im
