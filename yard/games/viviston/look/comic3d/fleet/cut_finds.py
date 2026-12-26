# What a wreck field has that is no tool of a hand, and the tools fingers lay round, out of their one sheet of twelve. cut_finds.py SHEET GAME
import sys; import numpy as np; from PIL import Image; from pieces import box
S = Image.open(sys.argv[1]).convert('RGBA'); G = sys.argv[2]; a = np.asarray(S).copy(); a[..., 3] = np.where(a[..., 3] < 50, 0, a[..., 3]); S = Image.fromarray(a)
def one(i): c = S.crop((i % 4*418, round(i//4*313.6), i % 4*418+418, round(i//4*313.6)+313)); return c.crop(box(c))
def into(im, W, H, b): k = min((b[2]-b[0])/im.width, (b[3]-b[1])/im.height); im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); o = Image.new('RGBA', (W, H)); o.alpha_composite(im, (round((b[0]+b[2]-im.width)/2), round((b[1]+b[3]-im.height)/2))); return o
def save(im, at): im.save(at, quality=90, method=6); print(at.split('/')[-1], im.size)
for i, n in enumerate(('larder', 'keel', 'logbook', 'room', 'tank', 'beacon')): was = Image.open(f'{G}/client/art/deed/{n}.webp').convert('RGBA'); save(into(one(i), *was.size, box(was)), f'{G}/client/art/deed/{n}.ink.webp')
for i, n in ((6, 'slow-fuse'), (7, 'long-lance'), (8, 'hull-iron'), (9, 'ram-plate'), (11, 'torn-hull')): im = one(i); k = 520/max(im.size); save(im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS), f'{G}/look/art/loose-{n}.ink.webp')
save(into(one(10), 587, 620, (40, 40, 547, 580)), f'{G}/look/art/loose-keeper.ink.webp')
