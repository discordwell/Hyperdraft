"""Cut a painted run into the game: one sheet with four drawings of a stride in a two by two of equal fields (gathered,
pushing off, stretched, landing), as art-runs/yard-last-train/place/runs.jobs-1.json asks for it.

    python art/strides.py <id> <sheet.png> [<id> <sheet.png> ...]

It writes gear/stride-<id>.webp (the four drawings and their pale rims) and that figure's row of client/rail/strides.json:
each cut's place in the sheet, and where it lies in the px of the figure's idle painting, `px` of them to one of the
sheet's. All four are laid at one scale, sideways each with its head where the idle painting has it; the two with feet on
the ground stand on that painting's ground, and the two in the air are as far over it as they are painted.
"""
from pathlib import Path
import json
import sys
import numpy as np
from scipy.ndimage import distance_transform_edt, label
from scipy.signal import fftconvolve
from PIL import Image

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / "art-runs/yard-last-train/final/night-line"
ROWS = GAME / "client/rail/strides.json"
RIM = 5.4  # as art/horses.py has it
KEEP = 0.8  # of the idle painting's size: the largest page draws a foe at about 0.75 of it
SMALL = 4  # heads are looked for in pictures this many times smaller


def box(alpha):
    ys, xs = np.where(alpha > 40)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def fields(sheet):
    """The four figures, each alone in its field: the largest connected drawing there and what lies close round it."""
    h, w = sheet.shape[0] // 2, sheet.shape[1] // 2
    out = []
    for i in range(4):
        f = sheet[(i // 2) * h:(i // 2 + 1) * h, (i % 2) * w:(i % 2 + 1) * w].copy()
        parts, n = label(f[..., 3] > 40, structure=np.ones((3, 3)))
        assert n > 0, f"field {i + 1} is empty"
        size = np.bincount(parts.ravel())
        size[0] = 0
        near = distance_transform_edt(parts != size.argmax()) < 0.04 * w
        loose = [k for k in range(1, n + 1) if size[k] > 60 and not near[parts == k].any()]
        assert not loose, f"field {i + 1} holds {len(loose)} drawings apart from its figure"
        f[..., 3] = np.where(near, f[..., 3], 0)
        l, t, r, b = box(f[..., 3])
        assert l > 0 and t > 0 and r < w and b < h, f"field {i + 1}'s figure touches its edge"
        out.append(f)
    return out


def light(f):
    a = f[..., 3] / 255
    im = Image.fromarray((f[..., :3].mean(axis=2) * a).astype(np.uint8))
    return np.asarray(im.resize((im.width // SMALL, im.height // SMALL), Image.BOX)).astype(float)


def heads(figures):
    """How far right each figure's head stands of the first one's, in px of the sheet."""
    first = light(figures[0])
    l, t, r, b = (v // SMALL for v in box(figures[0][..., 3]))
    patch = first[t:t + (b - t) // 2, l:l + (r - l) * 2 // 5]
    patch = patch - patch.mean()
    out = []
    for f in figures:
        im = light(f)
        ones = np.ones_like(patch)
        spread = fftconvolve(im * im, ones, "valid") - fftconvolve(im, ones, "valid") ** 2 / patch.size
        score = fftconvolve(im, patch[::-1, ::-1], "valid") / np.sqrt(np.maximum(spread, 1) * (patch ** 2).sum())
        y, x = np.unravel_index(score.argmax(), score.shape)
        print(f"  head found at {x * SMALL},{y * SMALL}, {score.max():.2f} like the first")
        assert score.max() > 0.6, "a head that is not the first one's"
        out.append(int(x - l) * SMALL)
    return out


def cut(key, sheet):
    figures = fields(sheet)
    idle = np.asarray(Image.open(ART / f"char.{key}.idle.webp").convert("RGBA"))
    il, it, ir, ib = box(idle[..., 3])
    boxes = [box(f[..., 3]) for f in figures]
    ground = [boxes[1][3], boxes[3][3]]
    # The two that stand say where the ground is, each for itself; in the air it is their mean.
    under = [sum(ground) / 2, ground[0], sum(ground) / 2, ground[1]]
    # One scale for all: standing, the figure is as tall as its idle painting.
    k = (ib - it) / np.mean([under[i] - boxes[i][1] for i in (1, 3)])
    still = Image.fromarray(idle).resize((round(idle.shape[1] / k), round(idle.shape[0] / k)), Image.LANCZOS)
    *off, there = heads([*figures, np.asarray(still)])
    s = k * KEEP
    edge = RIM * KEEP
    pieces = []
    for f, (l, t, r, b), o, y0 in zip(figures, boxes, off, under):
        pad = int(np.ceil(RIM / k)) + 3
        whole = np.pad(f, ((pad, pad), (pad, pad), (0, 0)))[t:b + 2 * pad, l:r + 2 * pad]
        im = Image.fromarray(whole)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        a = np.asarray(im)[..., 3]
        ring = (np.clip(edge + 0.5 - distance_transform_edt(a < 128), 0, 1) * 255).astype(np.uint8)
        rim = Image.fromarray(np.dstack([np.full_like(ring, 255)] * 3 + [ring]))
        at = (round((l - pad - o + there) * k), round(ib + (t - pad - y0) * k))
        pieces.append((im, rim, at))
    width = max(im.width for im, _, _ in pieces) * 2 + 6
    out = Image.new("RGBA", (width, sum(im.height + 4 for im, _, _ in pieces)))
    rows, y = [], 2
    for im, rim, at in pieces:
        out.paste(im, (2, y))
        out.paste(rim, (im.width + 4, y))
        rows.append([2, y, im.width + 4, im.width, im.height, *at])
        y += im.height + 4
    out.save(ART / f"gear/stride-{key}.webp", quality=84, method=6)
    table = json.loads(ROWS.read_text())
    table[key] = {"of": [idle.shape[1], idle.shape[0]], "wide": int(ir - il), "tall": int(ib - it), "px": 1 / KEEP, "cuts": rows}
    ROWS.write_text("{\n" + ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in sorted(table.items())) + "\n}\n")
    print(key, out.size, rows)


for key, path in zip(sys.argv[1::2], sys.argv[2::2]):
    print(key)
    cut(key, np.asarray(Image.open(path).convert("RGBA")))
