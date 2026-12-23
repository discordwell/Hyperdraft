"""lay.py OUT COLS WIDTH name[:x,y,w,h]...: pictures of ./shots side by side"""
import sys
from PIL import Image, ImageDraw
out, cols, w, *names = sys.argv[1:]; cols, w = int(cols), int(w); ims = []
for n in names:
    n, _, box = n.partition(':'); im = Image.open(f'~/lab/dep8/shots/{n}.png').convert('RGB')
    if box: x, y, ww, h = map(int, box.split(',')); im = im.crop((x, y, x + ww, y + h))
    ims.append((n, im.resize((w, round(im.height * w / im.width)))))
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]; H = sum(max(i.height for _, i in r) + 18 for r in rows)
S = Image.new('RGB', (cols * (w + 6), H), 'white'); D = ImageDraw.Draw(S); y = 0
for r in rows:
    for k, (n, im) in enumerate(r): S.paste(im, (k * (w + 6), y)); D.text((k * (w + 6) + 3, y + im.height + 2), n, fill='black')
    y += max(i.height for _, i in r) + 18
S.save(out, quality=88); print(S.size)
