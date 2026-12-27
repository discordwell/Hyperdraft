# beside.py LOOK: writes `beside.ts` from `parts.ts` and the pictures: how far each hand with its part goes out to both sides of the wrist, in steps of 40 dots upwards from there: what it costs at a dock stands where nothing of that is (asked for so, 2026-12-23).
# And how far the hand goes by itself, without the thing, so that it is as tall there as an empty one, whatever it holds (asked for so, 2026-12-24). Run again when a row or a picture of `parts.ts` is new.
import re, sys
import numpy as np
from PIL import Image, ImageFilter
L = sys.argv[1]; STEP, MANY = 40, 22; out, hands = [], []
# Left, right and up from the wrist, measured by eye, where the thing has the colour of her hands (0: all of the picture is hand).
SEEN = {'arm-dead-ahead': (223, 71, 318), 'arm-breastbone': (133, 143, 397), 'in-tow': (111, 75, 419), 'keelhaul': (153, 127, 383), 'long-lance': (45, 50, 175), 'arm-phantom-limb': 0, 'magnet': 0}
soft = lambda x: np.asarray(Image.fromarray((x * 255 + .5).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5))).astype(np.float32) / 255
def pieces(m):
    left = {(int(y), int(x)) for y, x in zip(*np.nonzero(m))}
    while left:
        todo = [left.pop()]; one = []
        while todo:
            y, x = todo.pop(); one.append((y, x))
            for q in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if q in left: left.remove(q); todo.append(q)
        yield one
def hand(im, knuckles, x, y, g=6):
    a = np.asarray(im).astype(np.float32) / 255; al = a[..., 3]; near = np.dstack([soft(a[..., i] * al) for i in range(3)]) / np.maximum(soft(al), .02)[..., None]
    r, gr, b = near[..., 0], near[..., 1], near[..., 2]; mx, mn = near.max(-1), near.min(-1); d = np.maximum(mx - mn, 1e-6); s = d / np.maximum(mx, 1e-6)
    h = np.where(mx == r, ((gr - b) / d) % 6, np.where(mx == gr, (b - r) / d + 2, (r - gr) / d + 4)) * 60; h = np.where(h > 180, h - 360, h)
    m = (al > .5) & (s > .2) & (s < .62) & (h > -32) & (h < 24) & (mx > .3); H, W = m.shape[0] // g, m.shape[1] // g
    at = [q for one in pieces(m[:H * g, :W * g].reshape(H, g, W, g).mean((1, 3)) > .55) if len(one) * g * g > (knuckles * .28) ** 2 for q in one]; ys, xs = [q[0] for q in at], [q[1] for q in at]
    return x - min(xs) * g, (max(xs) + 1) * g - x, y - min(ys) * g
for n, k, x, y in re.findall(r"^  '([a-z-]+)': \{ w: \d+, h: \d+, knuckles: (\d+), wrist: \{ x: (\d+), y: (\d+) \}", open(f'{L}/parts.ts').read(), re.M):
    im = Image.open(f"{L}/art/{n if n.startswith('arm-') else 'part-' + n}.webp").convert('RGBA'); al = np.asarray(im)[..., 3] > 60; x, y = int(x), int(y); sides = ([], [])
    for i in range(MANY):
        at = np.flatnonzero(al[max(0, y - (i + 1) * STEP):max(0, y - i * STEP)].any(0)); sides[0].append(max(0, x - int(at[0])) if len(at) else 0); sides[1].append(max(0, int(at[-1]) + 1 - x) if len(at) else 0)
    out.append(f"  '{n}': [[{', '.join(map(str, sides[0]))}], [{', '.join(map(str, sides[1]))}]],"); hands.append(f"  '{n}': [{', '.join(map(str, SEEN.get(n, None) or ((x, im.width - x, y) if n in SEEN else hand(im, int(k), x, y))))}],")
open(f'{L}/beside.ts', 'w').write('// Written by `bench/beside.py`: how far each painted hand with its part goes out to the left and to the right of its wrist, in dots of its picture, in steps of so many upwards from there.\n'
  f'export const STEP = {STEP};\nexport const BESIDE: Readonly<Record<string, readonly [readonly number[], readonly number[]]>> = {{\n' + '\n'.join(out) + '\n};\n'
  '/** How far the hand goes by itself, without what it holds: to the left of its wrist, to the right, and up to its fingertips. */\nexport const ITSELF: Readonly<Record<string, readonly [left: number, right: number, up: number]>> = {\n' + '\n'.join(hands) + '\n};\n'); print(len(out), 'hands')
