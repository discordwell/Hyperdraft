# Her body in ink, in one go: python3 look/body/ship.py <folder> <places.json>
# The folder holds, all from the view `game` of look/comic3d/ship_d.py: her painted on clear ground at four moments of her doors, shut-cut, mid1-cut, mid2-cut and open-cut.png, without arms and containers; and for each moment two masks out of the model,
# do-*.png, white where a roof, a door or a hold is, and in-*.png, white where one sees into a hold. `places`: what body_d.py writes.
# With a third word, as `.a`, the same out of a painting in another hand: NAME.a.webp beside each, and no numbers, for all places stay as they are.
# Writes look/art/ship-her.webp (she without her doors), ship-doors-0 to -3 (the doors at the four moments, shut to open), ship-holds (the walls of her holds) and look/body/comic.ts. The numbers are in dots of a picture 1736 wide; the files are finer.
import json, sys; from pathlib import Path; import numpy as np; from PIL import Image, ImageFilter
LOOK = Path(__file__).resolve().parent.parent; AT = Path(sys.argv[1]); WIDE = 1736; ALSO = sys.argv[3] if len(sys.argv) > 3 else ''; ACROSS, MIDDLE, HIGH = 119., -2.2, 2.5            # the camera of that view: so many units across, its middle
X0, X1, Z0, Z1 = -60.6, 56.4, -14.2, 19.0                         # what of it is kept, in units
A = json.loads(Path(sys.argv[2]).read_text())['at']; MOMENTS = ('shut', 'mid1', 'mid2', 'open'); load = lambda n: Image.open(AT/f'{n}.png').convert('RGBA'); u = load('open-cut').width/ACROSS; W, H = load('open-cut').size
px, pz = lambda x: (x-MIDDLE)*u+W/2, lambda z: H/2-(z-HIGH)*u; JOINTS = [*sorted(q[0] for q in A['wounds']), A['neck']]
def settled(im):
    """the painter sets her a little otherwise each time: her joints and her two ends are brought to where the model has them"""
    a = np.asarray(im).astype(float); g = a[..., :3].mean(2)*a[..., 3]/255+255-a[..., 3]; s = np.convolve(g[int(pz(1.)):int(pz(-2.2))].mean(0), np.ones(9)/9, 'same'); has = np.where((a[..., 3] > 127).any(0))[0]; r = round(1.45*u); at = [has[0]]
    for x in JOINTS: c = round(px(x)); w = s[c-r:c+r+1]; at.append(c-r+float(np.arange(len(w))[w < w.min()+18].mean()))
    at.append(has[-1]); to = [px(-60), *(px(x) for x in JOINTS), px(55.7)]; f, t = [at[0]-(to[0])*1., *at, at[-1]+(W-to[-1])], [0, *to, W]; print('  moved by', [round(q-v, 1) for q, v in zip(to, at)])
    return im.convert('RGBa').transform((W, H), Image.MESH, [((round(t[i]), 0, round(t[i+1]), H), (f[i], 0, f[i], H, f[i+1], H, f[i+1], 0)) for i in range(len(t)-1)], Image.BICUBIC).convert('RGBA')
box = (round(px(X0)), round(pz(Z1)), round(px(X1)), round(pz(Z0))); P = {}
for n in MOMENTS: print(n); P[n] = np.asarray(settled(load(n+'-cut')).crop(box)).astype(float)
def mask(n, grow=0): m = np.asarray(load(n).crop(box)).astype(float); m = Image.fromarray((m[..., 0]*m[..., 3]/255).astype(np.uint8)); return np.asarray(m.filter((ImageFilter.MaxFilter if grow > 0 else ImageFilter.MinFilter)(2*abs(grow)+1)) if grow else m).astype(float)/255
soft = lambda m: np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))).astype(float)/255
doors = np.max([mask(f'do-{n}') for n in MOMENTS], 0); wider = lambda m, k: np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter((ImageFilter.MaxFilter if k > 0 else ImageFilter.MinFilter)(2*abs(k)+1))).astype(float)/255
im = Image.fromarray(P['open'].astype(np.uint8), 'RGBA'); p = P['open']
k = WIDE/im.width; h = round(im.height*k); U = u*k; X = lambda x: round((x-X0)*U, 1); Y = lambda z: round((Z1-z)*U, 1)
room = lambda q: {'x': X(q[0]), 'y': Y(q[1]), 'wide': round(q[2]*U), 'high': round(q[3]*U)}; cub = [[room(q) for q in four] for four in A['cubicles']]; wounds = [room(q) for q in A['wounds']]
small = np.asarray(im.convert('RGBa').resize((WIDE, h), Image.LANCZOS).convert('RGBA')); solid = small[..., 3] > 127; low = lambda x: int(h-1-np.argmax(solid[::-1, int(x)]))
join = lambda two: {'x': round((two[0]['x']+two[1]['x'])/2, 1), 'y': round((two[0]['y']+two[1]['y'])/2, 1), 'wide': round(two[1]['x']-two[0]['x']+two[0]['wide']), 'high': max(q['high'] for q in two)}
cols = [{'high': join(cub[4-i][:2]), 'low': join(cub[4-i][2:]), 'wound': wounds[4-i], 'belly': low(join(cub[4-i][2:])['x'])} for i in range(5)]      # by rib, 0 at her bow
deck = [(X(x), Y(z-.95)) for x, z, _ in A['above']]; back = [(X(-56), Y(5.6)), (X(-48), Y(7.6)), *deck, (X(24.8), Y(12.4)), (X(39), Y(13.3)), (X(48), Y(12.1))]
tone = [round(float(v)/255, 2) for v in np.median(small[int(Y(10)):int(Y(5)), int(X(33)):int(X(45)), :3].reshape(-1, 3), axis=0)]          # her slate, in the light
say = lambda v: '['+', '.join(map(say, v))+']' if isinstance(v, (list, tuple)) else '{ '+', '.join(f'{k}: {say(q)}' for k, q in v.items())+' }' if isinstance(v, dict) else f"'{v}'" if isinstance(v, str) else f'{v:g}'
out = {'picture': 'ship-her', 'inside': 'ship-holds', 'moments': [f'ship-doors-{i}' for i in range(4)], 'naps': 'ship-naps', 'w': WIDE, 'h': h, 'back': back, 'columns': cols, 'cubicles': cub, 'roots': {q: [{'x': X(x), 'y': Y(z), 'wide': round(w*U)} for x, z, w in A[q]] for q in ('above', 'below')},
       'crate': {'wide': round(A['crate'][0]*U), 'high': round(A['crate'][1]*U)}, 'neck': X(A['neck']), 'stem': [room(q) for q in A['stem']], 'hatch': room(A['hatch']), 'eyes': {'side': [], 'watch': []}, 'tones': {'dark': tone, 'pale': tone, 'strip': tone}}
ALSO or (LOOK/'body'/'comic.ts').write_text("// Written by ship.py out of her painted body and the model's numbers: nobody changes one here by hand.\nimport type { Painted } from '../bays.ts';\n\nexport const BODY: Omit<Painted, 'armour' | 'doors' | 'closed' | 'bare'> = {\n"+''.join(f'  {k}: {say(v)},\n' for k, v in out.items())+'};\n/** The line under her, from the stern on. */\nexport const BELLY: readonly (readonly [number, number])[] = '+say([(x, low(x)) for x in range(14, WIDE-8, 14)])+';\n')
def put(a, name):
    i = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'); i.save(LOOK/'art'/f'{name}{ALSO}.webp', quality=90, method=6, alpha_quality=96); print(name, i.size, round((LOOK/'art'/f'{name}{ALSO}.webp').stat().st_size/1024), 'KB')
# what belongs to the doors: they and what is round them, and beside a bay all that stands out over her as she lies shut. The band between them is taken from where she is shut, with nothing hanging over it
xs = (np.arange(p.shape[1])/u+X0)[None, :]; bay = np.zeros(p.shape[:2]); shut = mask('do-shut'); all_shut = np.asarray(load('shut-clean').crop(box)).astype(float)[..., 3]/255; hull = wider((all_shut > .5).astype(float), 3)
for x in JOINTS[:-1]: bay = np.maximum(bay, ((xs > x+.95) & (xs < x+11.1))*1.)
near = np.maximum.reduce([((xs > x-1.7) & (xs < x+11.6))*1. for x in JOINTS[:-1]]); zone = np.maximum(wider(doors, 4), near*(1-hull)); leaves = soft(zone)
q = np.where((bay > 0)[..., None], P['shut'], p); q[..., 3] *= 1-soft(wider(zone, -2)); put(q, 'ship-her')
for i, n in enumerate(MOMENTS): q = P[n].copy(); q[..., 3] *= leaves*(1-soft(mask(f'in-{n}', -2))); put(q, f'ship-doors-{i}')
q = p.copy(); q[..., 3] *= soft(mask('in-open', 4)); put(q, 'ship-holds'); print(WIDE, 'by', h, 'dots, the ribs at', [q['x'] for q in wounds], 'crate', out['crate'])
if (AT/'nap-arms-cut.png').exists():              # three arms asleep for the title, and where the model sees them
    q = np.asarray(load('nap-arms-cut').crop(box)).astype(float).copy(); q[..., 3] *= soft(mask('nap-mask', 4)); al = Image.fromarray(np.clip(q[..., 3], 0, 255).astype(np.uint8)); line = Image.new('RGBA', al.size, (36, 33, 44, 255)); line.putalpha(al.filter(ImageFilter.GaussianBlur(.7)).point(lambda v: min(255, v*3))); line.alpha_composite(Image.fromarray(np.clip(q, 0, 255).astype(np.uint8), 'RGBA')); put(np.asarray(line), 'ship-naps')      # a thin firm line round them, as thin as every other in the picture
