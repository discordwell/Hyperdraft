# Her comic body, in one go: python3 look/body/comic.py <bare.png> <anchors.json> [drift]
# `bare`: she open and alone on clear ground, without arms, boxes and skin, bow to the right. `anchors`: what look/comic3d/anchors.py writes out of the model.
# drift: the painter sets her ribs a little nearer to her tail than the model has them; so many units, measured on the painting.
# Writes look/art/bays-comic.webp and look/body/comic.ts. The numbers are in dots of a picture 1736 wide, whatever the file is; the file is up to twice as fine.
import json, sys; from pathlib import Path; import numpy as np; from PIL import Image
LOOK = Path(__file__).resolve().parent.parent; WIDE = 1736; im = Image.open(sys.argv[1]).convert('RGBA'); A = json.loads(Path(sys.argv[2]).read_text()); drift = float(sys.argv[3]) if len(sys.argv) > 3 else 0.
im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()); s = WIDE/im.width; high = round(im.height*s); n = WIDE/A['size'][0]; dy = high/(A['size'][1]*n); U = WIDE/118.; d = -drift*U
X = lambda x, w=1.: round(x*n+d*w, 1); Y = lambda y: round(y*n*dy, 1)
room = lambda q, w=1.: {'x': round((X(q[0], w)+X(q[2], w))/2, 1), 'y': round((Y(q[1])+Y(q[3]))/2, 1), 'wide': round(X(q[2], w)-X(q[0], w)), 'high': round(Y(q[3])-Y(q[1]))}
small = im.convert('RGBa').resize((WIDE, high), Image.LANCZOS).convert('RGBA'); a = np.asarray(small)[..., 3] > 127; rgb = np.asarray(small)[..., :3]/255
def simple(p, off):
    if len(p) < 3: return p
    (ax, ay), (bx, by) = p[0], p[-1]; f = [abs(y-ay-(by-ay)*(x-ax)/(bx-ax)) for x, y in p]; i = int(np.argmax(f)); return [p[0], p[-1]] if f[i] <= off else simple(p[:i+1], off)[:-1]+simple(p[i:], off)
cub = [[room(q) for q in four] for four in A['cubicles']]; wounds = [room(q) for q in A['wounds']]; roots = {k: [{'x': X(q[0]), 'y': Y(q[1]), 'wide': round(q[2]*n)} for q in v] for k, v in A['roots'].items()}
top = lambda x: int(np.argmax(a[:, int(x)])); low = lambda x: int(high-1-np.argmax(a[::-1, int(x)])); xs = np.arange(roots['above'][0]['x']-90, X(A['neck'])+230, 12); back = simple([(float(x), float(top(x))) for x in xs], 2.5)
cols = []
for i in range(5):                                           # by rib, 0 at her bow
    four, w = cub[4-i], wounds[4-i]; h, l = four[:2], four[2:]; join = lambda two: {'x': round((two[0]['x']+two[1]['x'])/2, 1), 'y': round((two[0]['y']+two[1]['y'])/2, 1), 'wide': round(two[1]['x']-two[0]['x']+two[0]['wide']), 'high': max(q['high'] for q in two)}; b = join(l); cols.append({'high': join(h), 'low': b, 'wound': w, 'belly': low(b['x'])})
eyes = {k: [[[X(x, .4), Y(y)] for x, y in q] for q in v] for k, v in A['eyes'].items()}; tone = lambda pts: [round(float(v), 2) for v in np.median([rgb[int(y), int(x)] for x, y in pts], axis=0)]
strip = tone([(q['x']+40, q['y']-6) for q in wounds]); tones = {'dark': strip, 'pale': strip, 'strip': strip}
say = lambda v: '['+', '.join(map(say, v))+']' if isinstance(v, (list, tuple)) else '{ '+', '.join(f'{k}: {say(q)}' for k, q in v.items())+' }' if isinstance(v, dict) else f"'{v}'" if isinstance(v, str) else f'{v:g}'
out = {'picture': 'bays-comic', 'bare': 'bays-comic', 'w': WIDE, 'h': high, 'back': back, 'columns': cols, 'cubicles': cub, 'roots': roots, 'crate': {'wide': round(A['crate'][0]*n), 'high': round(A['crate'][1]*n*dy)}, 'neck': X(A['neck']), 'stem': [room(q) for q in A['stem']], 'hatch': room(A['hatch'], .4), 'eyes': {'side': [], 'watch': []}, 'tones': tones}
(LOOK/'body'/'comic.ts').write_text("// Written by comic.py out of her painted body and the model's numbers: nobody changes one here by hand.\nimport type { Painted } from '../bays.ts';\n\nexport const BODY: Omit<Painted, 'armour' | 'doors' | 'closed'> = {\n"+''.join(f'  {k}: {say(v)},\n' for k, v in out.items())+'};\n')
if im.width > 2*WIDE: im = im.convert('RGBa').resize((2*WIDE, round(im.height*2*WIDE/im.width)), Image.LANCZOS).convert('RGBA')
im.save(LOOK/'art'/'bays-comic.webp', quality=90, method=6, alpha_quality=96); print(WIDE, 'by', high, 'dots; the file', im.size, round((LOOK/'art'/'bays-comic.webp').stat().st_size/1024), 'KB; the ribs at', [q['x'] for q in wounds])
