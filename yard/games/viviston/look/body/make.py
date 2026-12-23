# Another body for her, in one go: python look/body/make.py <name> <frame.png> [<what lies over it.png> ...]
# What lies over her stands beside the frame: the doors of her back, piece by piece as `doors` names them; the larger ones (`-x2`) where they are there. They become `look/art/bays-<name>-doors.webp`, and her body without posts `-bare.webp`.
# Out of her painted frame and the numbers that came with it, `look/body/<name>.json`: `look/art/bays-<name>.webp` and `look/body/<name>.ts`. Nothing else in the game knows a number of her.
# The frame has clear holes, or is painted on pure green. The numbers are in points of the frame, a rectangle by its left, top, right and bottom, in any order:
#   size    may be left out: how large the frame was when the numbers were taken. Then a larger painting of the same frame does as well
#   places  ten rectangles, two to a column: what stands in her. Open at the top or closed, that is read from the frame
#   cubicles for each column, from her tail on, the four in it: two above, then two below, each time the one nearer her tail first
#   crate   how wide and high a container is
#   back    the line of her back, from her stern on, and `armour` the same with her doors shut
#   doors   the doors over her back in single pieces: `flat`, the leaves as they lie when they are shut, and `still`, what lies there with them and does not move, each by its picture and its left top corner, `hinges` where the flat ones turn and to which side they fall, 1 towards her head,
#           from her tail on, `upright` the two pictures of one that stands, `hinge` where it turns in those, and `lean` how far it leans over, in degrees. They become one sheet, `-doors.webp`
#   bare    the same body without the posts in the middle of her bays, a picture beside the frame: a half that has become a machine is taken from it
#   closed  the cubicles that are not open from the first, by their number as in `rules/cubicles.ts`, and `hide`, where on her the hide is cut that has grown over them (`closed.py`). They become one sheet, `-closed.webp`
#   roots   above and below: [x, y, how broad she is there], where an arm leaves her
#   wounds  five rectangles, one to a column: what is free at the foot of its rib, on her strip, where a blow opens her. Between two of them stand three pieces, side by side
#   neck    may be left out: how far to the right the three pieces at the last post go. Without it there are four, as wide as those at the first
#   stem    may be left out: rectangles on her tail, from her strip outwards, for more pieces than those
#   hatch   a rectangle
#   eyes    { side, watch }: the outlines of her panes, [[x, y], ...] each: the great one, and the small ones all over her (`bench/trace.py` finds them).
#           Whatever is painted in such a pane is taken out of it: what looks out there is drawn (`eyes.ts`). Eyes that are to stay as they are painted are left out
#   tones   may be left out: her hide where an arm leaves her, her skin, and her strip, 0 to 1 each; then they are read at her roots, above and below, and between her wounds
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from closed import FINE, closed

WIDE, GLASS = 1736, (13, 7, 17)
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

def glazed(picture, panes):
    """Every pane is plain dark glass, up to its edge. Where the frame has hide at that edge none is painted, and one is let into it: the rim falls away into the dark, and its lower right takes the light."""
    lum = np.asarray(picture.convert('RGB')).astype(np.float32) @ [0.3, 0.59, 0.11]; size = picture.size
    def shape(q, grow=0, dx=0, dy=0):
        mask = Image.new('L', (size[0] * 4, size[1] * 4), 0); draw = ImageDraw.Draw(mask); at = [((x + dx) * 4, (y + dy) * 4) for x, y in q]; draw.polygon(at, fill=255)
        if grow > 0: draw.line(at + at[:2], fill=255, width=round(8 * grow), joint='curve')
        return mask.resize(size, Image.LANCZOS)
    for q in panes:
        cx, cy = np.mean(q, axis=0); edge = np.median([lum[int(cy + (y - cy) * 0.86), int(cx + (x - cx) * 0.94)] for x, y in q])
        if edge > 40:
            for tint, a, mask in (((0, 0, 0), 0.30, shape(q, 3.4)), ((255, 178, 190), 0.4, shape(q, 1.6, 0.7, 1.1)), ((8, 3, 10), 0.72, shape(q, 1.3))):
                picture = Image.composite(Image.composite(Image.new('RGBA', size, tint + (255,)), picture, Image.new('L', size, round(255 * a))), picture, mask)
        picture = Image.composite(Image.new('RGBA', size, GLASS + (255,)), picture, shape(q))
    return picture

def simple(points, off):
    """The same line with as few points as keep it within so many dots."""
    if len(points) < 3: return points
    (ax, ay), (bx, by) = points[0], points[-1]; far = [abs(y - ay - (by - ay) * (x - ax) / (bx - ax)) for x, y in points]; i = int(np.argmax(far))
    return [points[0], points[-1]] if far[i] <= off else simple(points[:i + 1], off)[:-1] + simple(points[i:], off)

def scaled(given, n):
    """The numbers in the dots of a frame that is so many times as large."""
    grow = lambda v: [grow(q) for q in v] if isinstance(v, list) else v * n
    return {**given, **{k: grow(given[k]) for k in ('places', 'cubicles', 'wounds', 'hatch', 'neck', 'stem', 'crate', 'back', 'armour', 'hide') if k in given}, **{k: {q: grow(v) for q, v in given.get(k, {}).items()} for k in ('roots', 'eyes')}}

def main():
    body = sys.argv[1]; given = json.loads((LOOK / 'body' / f'{body}.json').read_text()); frame = keyed(sys.argv[2])
    for path in sys.argv[3:]: frame = laid(frame, Image.open(path))
    def beside(name): folder = Path(sys.argv[2]).parent; large = folder / f'{name}-x2.png'; return Image.open(large if large.exists() else folder / f'{name}.png').convert('RGBA')
    if 'size' in given:
        n = frame.width / given['size'][0]
        if abs(frame.height / given['size'][1] - n) > 0.01: sys.exit(f"the numbers are for a frame of {given['size']}, here is one of {frame.size}")
        given = scaled(given, n)
    bare = keyed(Path(sys.argv[2]).with_name(given['bare'] + ('-x2' if sys.argv[2].endswith('-x2.png') else '') + '.png'))
    l, t, r, b = frame.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox(); s = WIDE / (r - l); high = round((b - t) * s)
    cut = lambda im: im.crop((l, t, r, b)).convert('RGBa').resize((WIDE, high), Image.LANCZOS).convert('RGBA'); picture = cut(frame); solid = np.asarray(picture)[..., 3] > 127
    X, Y = lambda x: round((x - l) * s), lambda y: round((y - t) * s)
    def room(q): x0, y0, x1, y1 = X(q[0]), Y(q[1]), X(q[2]), Y(q[3]); return {'x': (x0 + x1) / 2, 'y': (y0 + y1) / 2, 'wide': x1 - x0, 'high': y1 - y0}
    root = lambda q: {'x': X(q[0]), 'y': Y(q[1]), 'wide': round(q[2] * s)}
    panes = {k: [[(round((x - l) * s, 1), round((y - t) * s, 1)) for x, y in q] for q in given.get('eyes', {}).get(k, [])] for k in ('side', 'watch')}
    picture, bare = (glazed(im, [q for k in panes for q in panes[k]]) for im in (picture, cut(bare)))
    places, wounds = sorted(map(room, given['places']), key=lambda p: -p['x']), sorted(map(room, given['wounds']), key=lambda p: -p['x'])
    if len(places) != 10 or len(wounds) != 5: sys.exit(f'ten places and five wounds are needed, here are {len(places)} and {len(wounds)}')
    columns = [dict(zip(('high', 'low'), sorted(places[2 * i:2 * i + 2], key=lambda p: p['y'])), wound=wounds[i]) for i in range(5)]
    above, below = (sorted(map(root, given['roots'][k]), key=lambda p: p['x']) for k in ('above', 'below'))
    line = lambda k: simple([(X(x), Y(y)) for x, y in given[k]], 1.5); back, armour = line('back'), line('armour')
    cubicles = [[room(q) for q in four] for four in given['cubicles']]
    # Her belly under each column, whatever hangs lower: a fin is not her belly.
    def ends(x, y):
        while y < high - 1 and solid[y, x]: y += 1
        return y
    for c in columns: c['belly'] = ends(int(c['low']['x']), int(c['low']['y'] + c['low']['high'] / 2) + 4)
    colour = np.asarray(picture)[..., :3] / 255; mean = lambda spots: [round(float(v), 2) for v in np.median([colour[y, x] for x, y in spots], axis=0)]
    tones = given.get('tones') or {'dark': mean([(q['x'], q['y'] + 40) for q in above]), 'pale': mean([(q['x'], q['y'] - 40) for q in below[1:]] or [(int(c['wound']['x']), int(c['low']['y'])) for c in columns]), 'strip': mean([(int(c['low']['x']), int(c['wound']['y'])) for c in columns])}
    # What does not agree with the picture is said, and written all the same.
    def part(q): x0, y0 = int(q['x'] - q['wide'] / 2), int(q['y'] - q['high'] / 2); return float(solid[max(0, y0):y0 + q['high'], max(0, x0):x0 + q['wide']].mean())
    for i, c in enumerate(columns):
        for k in ('high', 'low'):
            if part(c[k]) > 0.12: print(f'column {i}, {k}: {part(c[k]):.0%} of the place is not open')
        if part(c['wound']) < 0.95: print(f"column {i}: {1 - part(c['wound']):.0%} of the strip for a wound is not on her")
    for name, all_, inward in (('above', above, 7), ('below', below, -7)):
        for q in all_:
            if not solid[min(high - 1, q['y'] + inward), q['x']]: print(f"root {name} at {q['x']}, {q['y']}: she is not there")
    for im, to in ((picture, ''), (bare, '-bare')): im.save(LOOK / 'art' / f'bays-{body}{to}.webp', quality=88, method=6, alpha_quality=95)
    # What lies over her, on one sheet.
    def lids(v, n):
        # Two rows: what lies flat, and under it what does not move and the two that stand.
        def cut(name): im = beside(name); return im.convert('RGBa').resize((round(im.width * s), round(im.height * s)), Image.LANCZOS).convert('RGBA')
        rows = [[cut(q[0]) for q in v['flat']], [cut(q[0]) for q in v['still']] + [cut(name) for name in v['upright']]]; tall = max(im.height for im in rows[0]) + 2
        sheet = Image.new('RGBA', (max(sum(im.width + 2 for im in row) for row in rows), tall + max(im.height for im in rows[1]))); cuts = []
        for i, row in enumerate(rows):
            at = 0
            for im in row: sheet.paste(im, (at, i * tall)); cuts.append([at, i * tall, im.width, im.height]); at += im.width + 2
        sheet.save(LOOK / 'art' / f'bays-{body}-doors.webp', quality=88, method=6, alpha_quality=95); on = lambda x, y: [round((x * n - l) * s, 1), round((y * n - t) * s, 1)]; f = len(v['flat'])
        return {'picture': f'bays-{body}-doors', 'lean': v['lean'], 'flat': [{'cut': c, 'at': on(*q[1:]), 'hinge': on(*h[:2]), 'way': h[2]} for c, q, h in zip(cuts, v['flat'], v['hinges'])], 'still': [{'cut': c, 'at': on(*q[1:])} for c, q in zip(cuts[f:], v['still'])], 'upright': [{'cut': c, 'hinge': [round(q * n * s, 1) for q in v['hinge']]} for c in cuts[-2:]]}
    doors = lids(given['doors'], frame.width / given['size'][0] if 'size' in given else 1)
    # Her hide over the cubicles that are not open yet, each of its own: the same piece of her turned another way.
    fine, x0, y0 = frame.crop((l, t, r, b)).convert('RGBa').resize((WIDE * FINE, high * FINE), Image.LANCZOS).convert('RGBA'), *map(round, given['hide'][:2]); piece, hides = frame.crop((x0, y0, *map(round, given['hide'][2:]))), []
    for i, n in enumerate(given['closed']):
        im, at, seam = closed(fine, cubicles[4 - n // 4][n % 4], piece if i % 4 == 0 else piece.transpose((Image.FLIP_LEFT_RIGHT, Image.ROTATE_180, Image.FLIP_TOP_BOTTOM)[i % 4 - 1]), n); hides.append((n, im, at, seam))
    sheet = Image.new('RGBA', (sum(im.width + 2 for _, im, _, _ in hides), max(im.height for _, im, _, _ in hides))); over = []
    for n, im, at, seam in hides: x = sum(q['cut'][2] + 2 for q in over); sheet.paste(im, (x, 0)); over.append({'n': n, 'cut': [x, 0, im.width, im.height], 'at': at, 'seam': seam})
    sheet.save(LOOK / 'art' / f'bays-{body}-closed.webp', quality=88, method=6, alpha_quality=95)
    say = lambda v: '[' + ', '.join(map(say, v)) + ']' if isinstance(v, (list, tuple)) else '{ ' + ', '.join(f'{k}: {say(q)}' for k, q in v.items()) + ' }' if isinstance(v, dict) else f"'{v}'" if isinstance(v, str) else f'{v:g}'
    row = lambda name, all_: f'  {name}: [],\n' if not all_ else f'  {name}: [\n' + ''.join(f'    {say(q)},\n' for q in all_) + '  ],\n'
    (LOOK / 'body' / f'{body}.ts').write_text("// Written by make.py out of her painted frame and its numbers: nobody changes one here by hand.\nimport type { Painted } from '../bays.ts';\n\nexport const BODY: Painted = {\n"
        + f"  picture: 'bays-{body}', bare: 'bays-{body}-bare', w: {WIDE}, h: {high},\n  back: {say(back)},\n  armour: {say(armour)},\n  doors: {{\n    picture: '{doors['picture']}', lean: {doors['lean']:g},\n" + ''.join('  ' + row(k, doors[k]).replace('\n  ', '\n    ').rstrip(' ') for k in ('flat', 'still', 'upright')) + f"  }},\n  closed: {{\n    picture: 'bays-{body}-closed',\n  " + row('all', over).replace('\n  ', '\n    ').rstrip(' ') + '  },\n' + row('columns', columns) + row('cubicles', cubicles) + '  roots: {\n  ' + row('above', above).replace('\n  ', '\n    ').rstrip() + '\n  ' + row('below', below).replace('\n  ', '\n    ').rstrip() + '\n  },\n'
        + f"  crate: {{ wide: {round(given['crate'][0] * s)}, high: {round(given['crate'][1] * s)} }},\n" + (f"  neck: {X(given['neck'])},\n" if 'neck' in given else '') + (row('stem', [room(q) for q in given['stem']]) if 'stem' in given else '')
        + f"  hatch: {say(room(given['hatch']))},\n" + '  eyes: {\n  ' + ''.join(row(k, panes[k]).replace('\n  ', '\n    ') for k in panes).rstrip(' ') + '  },\n' + f"  tones: {say(tones)},\n}};\n")
    print(f'{WIDE} by {high} dots, {len(above)} roots above and {len(below)} below')

if __name__ == '__main__': main()
