# Her hands with their parts in ink, for the fight: python3 look/body/hands.py <folder>
# Each picture in the folder is 1080 by 1040, a hand from the wrist down on clear ground: 100 dots are a unit of hers, the wrist is on dot (540, 100) and comes straight from above, 2.4 units wide.
# Writes look/art/part-ink-NAME.webp too, the same with its fingers up and its arm from below, for every page that shows it large, and look/body/ink-held.ts: how far it goes out beside its wrist there.
# Writes look/art/grip-ink-NAME.webp, turned so that the arm comes from the left and half as large, and look/body/ink-hands.ts: where each works.
import json, sys; from pathlib import Path; import numpy as np; from PIL import Image
LOOK = Path(__file__).resolve().parent.parent; out = {}; held = {}; STEP = 40
for f in sorted(Path(sys.argv[1]).glob('*.png')):
    im = Image.open(f).convert('RGBA'); assert im.size == (1080, 1040), f
    im = im.convert('RGBa').transpose(Image.ROTATE_90).resize((520, 540), Image.LANCZOS).convert('RGBA'); a = np.asarray(im)[..., 3] > 127       # (x, y) goes to (y, 1080 - x)
    far = np.where(a.any(0))[0]; edge = int(far[-1]); rows = np.where(a[:, max(0, edge-7):edge+1].any(1))[0]
    out[f.stem] = {'end': edge, 'at': int(round((rows[0]+rows[-1])/2))}
    im.save(LOOK/'art'/f'grip-ink-{f.stem}.webp', quality=88, method=6, alpha_quality=95)
    up = im.transpose(Image.ROTATE_90); b = np.asarray(up)[..., 3] > 127; assert up.size == (540, 520); up.save(LOOK/'art'/f'part-ink-{f.stem}.webp', quality=88, method=6, alpha_quality=95)       # (x, y) of the fight goes to (y, 520 - x)
    rows = [b[max(0, 520-STEP*(i+1)):max(0, 520-STEP*i)] for i in range(22)]; ends = [np.where(r.any(0))[0] if r.size else [] for r in rows]; thing = b[:402]; ys, xs = np.where(thing)
    held[f.stem] = {'pinch': [int((xs.min()+xs.max())/2), int((ys.min()+ys.max())/2)], 'left': [max(0, 270-int(e[0])) if len(e) else 0 for e in ends], 'right': [max(0, int(e[-1])-270) if len(e) else 0 for e in ends], 'top': int(np.where(b.any(1))[0][0])}
(LOOK/'body'/'ink-hands.ts').write_text('// Written by hands.py out of the painted hands: how far each reaches, and where across it its working end is.\nexport const AT = {\n'+''.join(f"  '{k}': {{ end: {v['end']}, at: {v['at']} }},\n" for k, v in out.items() if not k.startswith('plain'))+'} as const;\n'); (LOOK/'body'/'ink-held.ts').write_text('// Written by hands.py out of the painted hands, for the pages that show one large: its fingers are up and its wrist is on dot (270, 520). `pinch`: the middle of what is beyond the heel of the hand; `left` and `right`: how far it goes out beside the wrist, in steps of 40 dots upwards; `top`: its highest dot.\nexport const HELD = {\n'+''.join(f"  '{k}': {{ pinch: {v['pinch']}, left: {v['left']}, right: {v['right']}, top: {v['top']} }},\n" for k, v in held.items())+'} as const;\n'); print(len(out), 'hands', round(sum((LOOK/'art'/f'grip-ink-{k}.webp').stat().st_size for k in out)/1024), 'KB')
# The small ones at the ends of her cranes on a page (`look/cranes.ts`), as large and with their wrist where the old ones had it: three open, two that grip.
for n, name, high, k in ((1, 'plain-bare', 148, .145), (2, 'plain-bare', 156, .152), (3, 'plain-grip', 108, .135), (4, 'plain-hold', 168, .15), (5, 'plain-grip', 114, .14)):
    f = Path(sys.argv[1])/f'{name}.png'
    if not f.exists(): continue
    im = Image.open(f).convert('RGBa'); im = im.resize((round(1080*k), round(1040*k)), Image.LANCZOS).convert('RGBA'); o = Image.new('RGBA', (122, high), (0, 0, 0, 0)); o.paste(im, (61-round(540*k), 20-round(100*k))); o.save(LOOK/'art'/f'jib-hand-{n}.ink.webp', quality=90, method=6, alpha_quality=95)
