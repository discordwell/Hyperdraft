# Her body in ink, in one go: python3 look/body/ship.py <open.png> <mask.png> <places.json> [shut.png ...]
# `open`: she from the side on clear ground with her holds open and empty, no arms, no containers, as look/comic3d/ship_d.py's view `game` shows her; `mask`: from the same view, white where one sees into a hold; `places`: what body_d.py writes.
# Writes look/art/ship-her.webp (she, with her holds cut out), ship-holds.webp (what is behind: the walls of the holds) and look/body/comic.ts. The numbers are in dots of a picture 1736 wide; the files are finer.
import json, sys; from pathlib import Path; import numpy as np; from PIL import Image, ImageFilter
LOOK = Path(__file__).resolve().parent.parent; WIDE = 1736; ACROSS, MIDDLE, HIGH = 119., -2.2, 2.5            # the camera of that view: so many units across, its middle
X0, X1, Z0, Z1 = -60.6, 56.4, -14.2, 19.0                         # what of it is kept, in units
im = Image.open(sys.argv[1]).convert('RGBA'); mask = Image.open(sys.argv[2]).convert('RGBA'); A = json.loads(Path(sys.argv[3]).read_text())['at']; u = im.width/ACROSS
if mask.size != im.size: mask = mask.resize(im.size, Image.LANCZOS)
box = lambda i: (round((X0-MIDDLE)*u+i.width/2), round(i.height/2-(Z1-HIGH)*u), round((X1-MIDDLE)*u+i.width/2), round(i.height/2-(Z0-HIGH)*u))
im, mask = im.crop(box(im)), mask.crop(box(mask)); m = np.asarray(mask).astype(float); hole = m[..., 0]/255*(m[..., 3]/255)
# the line round a hold belongs to her: what is cut out is a little smaller than the hole
hole = np.asarray(Image.fromarray((hole*255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(.7))).astype(float)/255
p = np.asarray(im).astype(float); front = p.copy(); front[..., 3] = p[..., 3]*(1-hole)
k = WIDE/im.width; h = round(im.height*k); U = u*k; X = lambda x: round((x-X0)*U, 1); Y = lambda z: round((Z1-z)*U, 1)
room = lambda q: {'x': X(q[0]), 'y': Y(q[1]), 'wide': round(q[2]*U), 'high': round(q[3]*U)}; cub = [[room(q) for q in four] for four in A['cubicles']]; wounds = [room(q) for q in A['wounds']]
small = np.asarray(im.convert('RGBa').resize((WIDE, h), Image.LANCZOS).convert('RGBA')); solid = small[..., 3] > 127; low = lambda x: int(h-1-np.argmax(solid[::-1, int(x)]))
join = lambda two: {'x': round((two[0]['x']+two[1]['x'])/2, 1), 'y': round((two[0]['y']+two[1]['y'])/2, 1), 'wide': round(two[1]['x']-two[0]['x']+two[0]['wide']), 'high': max(q['high'] for q in two)}
cols = [{'high': join(cub[4-i][:2]), 'low': join(cub[4-i][2:]), 'wound': wounds[4-i], 'belly': low(join(cub[4-i][2:])['x'])} for i in range(5)]      # by rib, 0 at her bow
deck = [(X(x), Y(z-.95)) for x, z, _ in A['above']]; back = [(X(-56), Y(5.6)), (X(-48), Y(7.6)), *deck, (X(24.8), Y(12.4)), (X(39), Y(13.3)), (X(48), Y(12.1))]
tone = [round(float(v)/255, 2) for v in np.median([small[int(q['y']-6), int(q['x']+44), :3] for q in wounds], axis=0)]
say = lambda v: '['+', '.join(map(say, v))+']' if isinstance(v, (list, tuple)) else '{ '+', '.join(f'{k}: {say(q)}' for k, q in v.items())+' }' if isinstance(v, dict) else f"'{v}'" if isinstance(v, str) else f'{v:g}'
out = {'picture': 'ship-her', 'inside': 'ship-holds', 'w': WIDE, 'h': h, 'back': back, 'columns': cols, 'cubicles': cub, 'roots': {q: [{'x': X(x), 'y': Y(z), 'wide': round(w*U)} for x, z, w in A[q]] for q in ('above', 'below')},
       'crate': {'wide': round(A['crate'][0]*U), 'high': round(A['crate'][1]*U)}, 'neck': X(A['neck']), 'stem': [room(q) for q in A['stem']], 'hatch': room(A['hatch']), 'eyes': {'side': [], 'watch': []}, 'tones': {'dark': tone, 'pale': tone, 'strip': tone}}
(LOOK/'body'/'comic.ts').write_text("// Written by ship.py out of her painted body and the model's numbers: nobody changes one here by hand.\nimport type { Painted } from '../bays.ts';\n\nexport const BODY: Omit<Painted, 'armour' | 'doors' | 'closed' | 'bare'> = {\n"+''.join(f'  {k}: {say(v)},\n' for k, v in out.items())+'};\n/** The line under her, from the stern on. */\nexport const BELLY: readonly (readonly [number, number])[] = '+say([(x, low(x)) for x in range(14, WIDE-8, 40)])+';\n')
def put(a, name):
    i = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'); i.save(LOOK/'art'/f'{name}.webp', quality=90, method=6, alpha_quality=96); print(name, i.size, round((LOOK/'art'/f'{name}.webp').stat().st_size/1024), 'KB')
back_ = p.copy(); wide = np.asarray(Image.fromarray((hole*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))).astype(float)/255; back_[..., 3] = p[..., 3]*wide; put(front, 'ship-her'); put(back_, 'ship-holds'); print(WIDE, 'by', h, 'dots, the ribs at', [q['x'] for q in wounds], 'crate', out['crate'])
