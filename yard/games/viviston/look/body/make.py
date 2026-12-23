# Another body for her, in one go: python look/body/make.py <name> <frame.png> [<what lies over it.png> ...]
# Out of her painted frame and the numbers that came with it, `look/body/<name>.json`: `look/art/bays-<name>.webp` and `look/body/<name>.ts`. Nothing else in the game knows a number of her.
# The frame has clear holes, or is painted on pure green. The numbers are in points of the frame, a rectangle by its left, top, right and bottom, in any order:
#   size    may be left out: how large the frame was when the numbers were taken. Then a larger painting of the same frame does as well
#   places  ten rectangles, two to a column: what stands in her. Open at the top or closed, that is read from the frame
#   across  how many containers stand beside one another in a place, two high
#   roots   above and below: [x, y, how broad she is there], where an arm leaves her
#   wounds  five rectangles, one to a column: what is free at the foot of its rib, on her strip, where a blow opens her. Between two of them stand three pieces, side by side
#   hatch   a rectangle
#   eyes    the panes: { outline: [[x, y], ...], sees: 'all', or the place that is watched there, as 'rib:0' or 'arm:2' }
#   tones   may be left out: her hide where an arm leaves her, her skin, and her strip, 0 to 1 each; then they are read at her roots, above and below, and between her wounds
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

WIDE = 1736
LOOK = Path(__file__).resolve().parent.parent

def keyed(path):
    """The picture with clear holes. Soft edges are mixed with the green only, and it is taken out of them."""
    im = Image.open(path)
    if im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] < 128: return im
    a = np.asarray(im.convert('RGB')).astype(np.float32); over = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); solid = over <= 2
    def blur(x):
        for _ in range(2):
            for axis in (0, 1): x = sum(np.roll(x, n, axis) for n in range(-4, 5)) / 9
        return x
    weight = blur(solid.astype(np.float32)); near = np.where(weight > 1e-4, blur(np.where(solid, -over, 0)) / np.maximum(weight, 1e-4), 40)
    alpha = np.where(solid, 1, np.clip((255 - over) / (255 + near), 0, 1)); alpha[alpha < 0.012] = 0
    rgb = np.where(alpha[..., None] > 0, (a - (1 - alpha[..., None]) * np.array([0, 255, 0], np.float32)) / np.maximum(alpha[..., None], 1e-3), 0).clip(0, 255)
    rgb[..., 1] = np.where(solid, rgb[..., 1], np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2])))
    return Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype(np.uint8), 'RGBA')

def laid(frame, over):
    """What lies over her lies only where she is."""
    a, b = np.asarray(frame).astype(np.float32), np.asarray(over.convert('RGBA')).astype(np.float32); m = b[..., 3:] / 255 * (a[..., 3:] > 0)
    return Image.fromarray(np.dstack([a[..., :3] * (1 - m) + b[..., :3] * m, a[..., 3:]]).round().astype(np.uint8), 'RGBA')

def simple(points, off):
    """The same line with as few points as keep it within so many dots."""
    if len(points) < 3: return points
    (ax, ay), (bx, by) = points[0], points[-1]; far = [abs(y - ay - (by - ay) * (x - ax) / (bx - ax)) for x, y in points]; i = int(np.argmax(far))
    return [points[0], points[-1]] if far[i] <= off else simple(points[:i + 1], off)[:-1] + simple(points[i:], off)

def scaled(given, n):
    """The numbers in the dots of a frame that is so many times as large."""
    grow = lambda v: [grow(q) for q in v] if isinstance(v, list) else v * n
    return {**given, **{k: grow(given[k]) for k in ('places', 'wounds', 'hatch')}, 'roots': {k: grow(v) for k, v in given['roots'].items()}, 'eyes': [{**e, 'outline': grow(e['outline'])} for e in given['eyes']]}

def main():
    body = sys.argv[1]; given = json.loads((LOOK / 'body' / f'{body}.json').read_text()); frame = keyed(sys.argv[2])
    for path in sys.argv[3:]: frame = laid(frame, Image.open(path))
    if 'size' in given:
        n = frame.width / given['size'][0]
        if abs(frame.height / given['size'][1] - n) > 0.01: sys.exit(f"the numbers are for a frame of {given['size']}, here is one of {frame.size}")
        given = scaled(given, n)
    l, t, r, b = frame.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox(); s = WIDE / (r - l); high = round((b - t) * s)
    picture = frame.crop((l, t, r, b)).convert('RGBa').resize((WIDE, high), Image.LANCZOS).convert('RGBA'); solid = np.asarray(picture)[..., 3] > 127
    X, Y = lambda x: round((x - l) * s), lambda y: round((y - t) * s)
    def room(q): x0, y0, x1, y1 = X(q[0]), Y(q[1]), X(q[2]), Y(q[3]); return {'x': (x0 + x1) / 2, 'y': (y0 + y1) / 2, 'wide': x1 - x0, 'high': y1 - y0}
    root = lambda q: {'x': X(q[0]), 'y': Y(q[1]), 'wide': round(q[2] * s)}
    pane = lambda q: {'outline': [(X(x), Y(y)) for x, y in q['outline']], 'sees': q['sees']}
    places, wounds = sorted(map(room, given['places']), key=lambda p: -p['x']), sorted(map(room, given['wounds']), key=lambda p: -p['x'])
    if len(places) != 10 or len(wounds) != 5: sys.exit(f'ten places and five wounds are needed, here are {len(places)} and {len(wounds)}')
    columns = [dict(zip(('high', 'low'), sorted(places[2 * i:2 * i + 2], key=lambda p: p['y'])), wound=wounds[i]) for i in range(5)]
    above, below = (sorted(map(root, given['roots'][k]), key=lambda p: p['x']) for k in ('above', 'below'))
    # Her back; over a place that is open at the top it goes on from wall to wall.
    top = lambda x: int(np.argmax(solid[:, x])); first, last = max(0, int(min(above[0]['x'] - 40, columns[4]['high']['x'] - columns[4]['high']['wide'] / 2))), int(np.where(solid.any(0))[0][-1]) - 40
    free = [x for x in range(first, last, 4) if solid[:, x].any() and not any(abs(x - c['high']['x']) < c['high']['wide'] / 2 and top(x) > c['high']['y'] - c['high']['high'] / 2 + 4 for c in columns)]
    back = simple([(x, top(x)) for x in free], 3)
    # Her belly under each column, whatever hangs lower: a fin is not her belly.
    def ends(x, y):
        while y < high - 1 and solid[y, x]: y += 1
        return y
    for c in columns: c['belly'] = ends(int(c['low']['x']), int(c['low']['y'] + c['low']['high'] / 2) + 4)
    colour = np.asarray(picture)[..., :3] / 255; mean = lambda spots: [round(float(v), 2) for v in np.median([colour[y, x] for x, y in spots], axis=0)]
    tones = given.get('tones') or {'dark': mean([(q['x'] - 10, q['y'] + 52) for q in above]), 'pale': mean([(q['x'], q['y'] - 40) for q in below[1:]] or [(int(c['wound']['x']), int(c['low']['y'])) for c in columns]), 'strip': mean([(int(c['low']['x']), int(c['wound']['y'])) for c in columns])}
    # What does not agree with the picture is said, and written all the same.
    def part(q): x0, y0 = int(q['x'] - q['wide'] / 2), int(q['y'] - q['high'] / 2); return float(solid[max(0, y0):y0 + q['high'], max(0, x0):x0 + q['wide']].mean())
    for i, c in enumerate(columns):
        for k in ('high', 'low'):
            if part(c[k]) > 0.12: print(f'column {i}, {k}: {part(c[k]):.0%} of the place is not open')
        if part(c['wound']) < 0.95: print(f"column {i}: {1 - part(c['wound']):.0%} of the strip for a wound is not on her")
    for name, all_, inward in (('above', above, 7), ('below', below, -7)):
        for q in all_:
            if not solid[min(high - 1, q['y'] + inward), q['x']]: print(f"root {name} at {q['x']}, {q['y']}: she is not there")
    picture.save(LOOK / 'art' / f'bays-{body}.webp', quality=88, method=6, alpha_quality=95)
    say = lambda v: '[' + ', '.join(map(say, v)) + ']' if isinstance(v, (list, tuple)) else '{ ' + ', '.join(f'{k}: {say(q)}' for k, q in v.items()) + ' }' if isinstance(v, dict) else f"'{v}'" if isinstance(v, str) else f'{v:g}'
    row = lambda name, all_: f'  {name}: [],\n' if not all_ else f'  {name}: [\n' + ''.join(f'    {say(q)},\n' for q in all_) + '  ],\n'
    (LOOK / 'body' / f'{body}.ts').write_text("// Written by make.py out of her painted frame and its numbers: nobody changes one here by hand.\nimport type { Painted } from '../bays.ts';\n\nexport const BODY: Painted = {\n"
        + f"  picture: 'bays-{body}', w: {WIDE}, h: {high}, across: {given['across']},\n  back: {say(back)},\n" + row('columns', columns) + '  roots: {\n  ' + row('above', above).replace('\n  ', '\n    ').rstrip() + '\n  ' + row('below', below).replace('\n  ', '\n    ').rstrip() + '\n  },\n'
        + f"  hatch: {say(room(given['hatch']))},\n" + row('eyes', list(map(pane, given['eyes']))) + f"  tones: {say(tones)},\n}};\n")
    print(f'{WIDE} by {high} dots, {len(above)} roots above and {len(below)} below')

main()
