import sys, json
from PIL import Image, ImageDraw
# crop.py FILM MARK from to every cols width x0,y0,x1,y1 (in parts of the picture, percent)
d, m, fr, to, ev, cols, w, box = sys.argv[1], *map(int, sys.argv[2:8]), [float(x) / 100 for x in sys.argv[8].split(',')]
F = json.load(open(f'shots/{d}/film.json')); t0 = F['marks'][m]['ms']; keep = []; last = -10**9
for t, f in F['frames']:
    t -= t0
    if not fr <= t <= to or t - last < ev: continue
    last = t; im = Image.open(f'shots/{d}/{f}').convert('RGB'); W, H = im.size; keep.append((t, im.crop((int(box[0]*W), int(box[1]*H), int(box[2]*W), int(box[3]*H)))))
h = round(keep[0][1].height * w / keep[0][1].width); S = Image.new('RGB', (cols * w, -(-len(keep) // cols) * (h + 15)), 'white'); D = ImageDraw.Draw(S)
for i, (t, im) in enumerate(keep):
    x, y = i % cols * w, i // cols * (h + 15); S.paste(im.resize((w, h), Image.LANCZOS), (x, y)); nx = keep[i + 1][0] if i + 1 < len(keep) else t + 100
    D.text((x + 3, y + h + 1), f"{t:.0f}  " + ' '.join(s['name'] for s in F['sounds'] if t <= s['ms'] - t0 < nx)[:60], fill='black')
S.save(f'crop-{d}-{m}.jpg', quality=85); print(f'crop-{d}-{m}.jpg', S.size, len(keep))
