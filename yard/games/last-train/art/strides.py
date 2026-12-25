"""Cut a painted run into the game: one sheet with four drawings of a stride in a two by two of equal fields (gathered,
pushing off, stretched, landing), as art-runs/yard-last-train/place/runs.jobs-1.json asks for it.

    python art/strides.py <id> <sheet.png> [<id> <sheet.png> ...]
    python art/strides.py --rope <id> <sheet.png> [<id> <sheet.png> ...]

It writes gear/stride-<id>.webp (the four drawings and their pale rims) and that figure's row of client/rail/strides.json:
each cut's place in the sheet, and where it lies in the px of the figure's idle painting, `px` of them to one of the
sheet's. All four are laid at one scale, sideways each with its head where the idle painting has it; the two with feet on
the ground stand on that painting's ground, and the two in the air are as far over it as they are painted.

With --rope the figure is one who swings a rope: the loop over his head is a drawing of its own there, so that it turns and
is thrown, and a fifth drawing is his attack painting without the rope in it, which the game draws to what he throws at
(rail/ropes.ts). Its files are gear/stride-<id>-rope.webp and the row <id>-rope.
"""
from pathlib import Path
import json
import sys
import numpy as np
from scipy.ndimage import distance_transform_edt, label
from scipy.signal import fftconvolve
from PIL import Image, ImageDraw

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / "art-runs/yard-last-train/final/night-line"
ROWS = GAME / "client/rail/strides.json"
RIM = 5.4  # as art/horses.py has it
KEEP = 0.8  # of the idle painting's size: the largest page draws a foe at about 0.75 of it
SMALL = 4  # heads are looked for in pictures this many times smaller
# px of the idle painting to one of the sheet, by the brim of his hat (188 to 139): his idle painting is a wide step on longer legs.
LARGE = {"repo_man": 1.35}
# Where his hand is in each of the four drawings, px of the cut, and how far right of it the tip of his far horn, over
# which the loop hangs; and the loop's outline from the hand.
HANDS = [(216, 85, 116), (245, 80, 116), (330, 78, 80), (270, 80, 80)]
LOOP = [(28, -200), (28, -8), (40, -2), (0, -2), (6, 10), (480, 10), (480, -200)]
# In his attack painting, px of it from his tail's end and from the ground: how high the rope he holds out runs, a place on it,
# the row its lower line ends on; and the loop at its end, how far right it reaches and how far down.
ROPE = {"runs": 463, "from": 1300, "under": 451, "loop": (1395, 263)}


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


def with_rim(im, edge):
    a = np.asarray(im)[..., 3]
    ring = (np.clip(edge + 0.5 - distance_transform_edt(a < 128), 0, 1) * 255).astype(np.uint8)
    return im, Image.fromarray(np.dstack([np.full_like(ring, 255)] * 3 + [ring]))


def part_loop(im, i):
    """A drawing without the loop over his head, and that loop alone."""
    mask = Image.new("L", im.size)
    hx, hy, horn = HANDS[i]
    ImageDraw.Draw(mask).polygon([(hx + x + (horn if j in (3, 4) else 0), hy + y) for j, (x, y) in enumerate(LOOP)], fill=255)
    m, whole = np.asarray(mask) / 255, np.asarray(im)
    alone = [np.dstack([whole[..., :3], (whole[..., 3] * by).astype(np.uint8)]) for by in (1 - m, m)]
    # What the cut has left of the other is no part of either: each is one drawing.
    for a in alone:
        parts, _ = label(a[..., 3] > 40, structure=np.ones((3, 3)))
        size = np.bincount(parts.ravel())
        size[0] = 0
        a[..., 3] = np.where(distance_transform_edt(parts != size.argmax()) < 3, a[..., 3], 0)
    return [Image.fromarray(a) for a in alone]


def thrown(key, edge):
    """His attack painting without its rope, at the sheet's scale, where it lies in that painting, and where the rope leaves his hand there."""
    a = np.asarray(Image.open(ART / f"char.{key}.attack.webp").convert("RGBA")).copy()
    _, _, tail, ground = box(a[..., 3])
    runs, along = ground - ROPE["runs"], tail - ROPE["from"]
    # The rope is pale, and ends at the contour of his fist.
    fist = along + int((a[runs, along:, :3].mean(axis=1) < 110).argmax())
    a[:ground - ROPE["under"], :fist, 3] = 0
    a[:ground - ROPE["loop"][1], :tail - ROPE["loop"][0], 3] = 0
    l, t, r, b = box(a[..., 3])
    pad = 8
    whole = np.pad(a, ((pad, pad), (pad, pad), (0, 0)))[t:b + 2 * pad, l:r + 2 * pad]
    im = Image.fromarray(whole)
    im = im.resize((round(im.width * KEEP), round(im.height * KEEP)), Image.LANCZOS)
    return (*with_rim(im, edge), (l - pad, t - pad)), [int(fist) + 3, int(runs)]


def cut(key, sheet, rope=False):
    figures = fields(sheet)
    idle = np.asarray(Image.open(ART / f"char.{key}.idle.webp").convert("RGBA"))
    il, it, ir, ib = box(idle[..., 3])
    boxes = [box(f[..., 3]) for f in figures]
    ground = [boxes[1][3], boxes[3][3]]
    # The two that stand say where the ground is, each for itself; in the air it is their mean.
    under = [sum(ground) / 2, ground[0], sum(ground) / 2, ground[1]]
    # One scale for all: standing, the figure is as tall as its idle painting, but where that is no measure (LARGE).
    k = LARGE.get(key, (ib - it) / np.mean([under[i] - boxes[i][1] for i in (1, 3)]))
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
        at = (round((l - pad - o + there) * k), round(ib + (t - pad - y0) * k))
        if rope:
            im, loop = part_loop(im, len(pieces))
            if not pieces:
                l0, t0, r0, b0 = box(np.asarray(loop)[..., 3])
                room = (l0 - 6, max(0, t0 - 6), r0 + 6, b0 + 6)
                ring = (*with_rim(loop.crop(room), edge), (round(at[0] + room[0] / KEEP), round(at[1] + room[1] / KEEP)))
                hand = [round(at[0] + (HANDS[0][0] + LOOP[0][0]) / KEEP), round(at[1] + (HANDS[0][1] - 20) / KEEP)]
        pieces.append((*with_rim(im, edge), at))
    if rope:
        threw, fist = thrown(key, edge)
        pieces += [ring, threw]
        key = f"{key}-rope"
    width = max(im.width for im, _, _ in pieces) * 2 + 6
    out = Image.new("RGBA", (width, sum(im.height + 4 for im, _, _ in pieces)))
    rows, y = [], 2
    for im, rim, at in pieces:
        out.paste(im, (2, y))
        out.paste(rim, (im.width + 4, y))
        rows.append([int(v) for v in (2, y, im.width + 4, im.width, im.height, *at)])
        y += im.height + 4
    out.save(ART / f"gear/stride-{key}.webp", quality=84, method=6)
    table = json.loads(ROWS.read_text())
    table[key] = {"of": [idle.shape[1], idle.shape[0]], "wide": int(ir - il), "tall": int(ib - it), "px": 1 / KEEP, "cuts": rows[:4]}
    if rope:
        table[key] |= {"loop": rows[4], "hand": hand, "throw": rows[5], "fist": fist}
    ROWS.write_text("{\n" + ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in sorted(table.items())) + "\n}\n")
    print(key, out.size, rows)


rope = sys.argv[1] == "--rope"
named = sys.argv[2 if rope else 1:]
for key, path in zip(named[::2], named[1::2]):
    print(key)
    cut(key, np.asarray(Image.open(path).convert("RGBA")), rope)
