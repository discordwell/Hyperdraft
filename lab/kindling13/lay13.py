"""lay10.py <dir>: sheets with times in ms from the coming of the last page, sounds under each picture. a.jpg = all (coarse), b.jpg = around the last blow (fine)"""
import json, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont
d = sys.argv[1]; F = json.load(open(f'{d}/film.json')); fs = F['frames']; S = F['sounds']; T = F['touched']
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
print('==', d, F['over']); print('steps:', *(f"{s['by']}:{s['kind']}:{s['label'][:70]} {s['beats']}" for s in F['steps']), sep='\n   ')
print('sounds:', ' '.join(f"{s['name']}@{s['ms']}({s['gain']})" for s in S)); print('touched:', ' '.join(f"{t['is']}:{t['id']}:{t['heavy']}@{t['ms']}" for t in T)); print('page:', ' | '.join(f'{k}={v[:50]}@{t}' for t, k, v in F['t'] if t >= F['go'] - 50))
def sheet(name, t0, t1, every, cols, w, most):
    got, last, small = [], -1e9, None
    for t, f in fs:
        if not t0 <= t <= t1 or t - last < every: continue
        im = Image.open(f'{d}/{f}').convert('RGB'); s = im.resize((im.width // 6, im.height // 6)).convert('L')
        if small is not None and max(ImageChops.difference(s, small).getextrema()) < 16: continue
        got.append((t, im)); last, small = t, s
    if len(got) > most: k = len(got) / most; got = [got[int(i * k)] for i in range(most)]
    if not got: return
    h = round(got[0][1].height * w / got[0][1].width); rows = -(-len(got) // cols); O = Image.new('RGB', (cols * (w + 5), rows * (h + 34)), 'white'); D = ImageDraw.Draw(O)
    for i, (t, im) in enumerate(got):
        x, y = i % cols * (w + 5), i // cols * (h + 34); O.paste(im.resize((w, h)), (x, y)); u = got[i + 1][0] if i + 1 < len(got) else t1
        D.text((x + 2, y + h + 1), f'{t} ms', fill='black', font=font); D.text((x + 2, y + h + 16), ' '.join(s['name'].split('.')[0] for s in S if t <= s['ms'] < u)[:w // 7], fill='#b00020', font=font)
    O.save(f'{d}/{name}.jpg', quality=80); print(name, len(got), O.size)
phone = F['size'] == 'phone'; go = F['go']
sheet('a', max(go, -14000), 5000, 260, 8 if phone else 5, 190 if phone else 380, 40 if phone else 30)
blows = [t['ms'] for t in T if t['is'] == 't-blow' and t['ms'] < 0]; b = blows[-1] if blows else -1800
t0 = float(sys.argv[2]) if len(sys.argv) > 2 else b - 900; t1 = float(sys.argv[3]) if len(sys.argv) > 3 else b + 1500
sheet('b', t0, t1, 60, 8 if phone else 5, 190 if phone else 380, 32 if phone else 25)
