# The hands that are not painted yet, out of their clay: the same dots with a line of ink round all that is seen of them and a few strokes in the shade. python3 hands_ink.py CLAY OUT INTO
import sys, glob, os; from pathlib import Path; import numpy as np; from PIL import Image, ImageFilter; from scipy import ndimage as nd
CLAY, OUT, INTO = map(Path, sys.argv[1:4]); BARE = {'fist', 'grip', 'hold', 'tired', 'thumb', 'plain'}; INTO.mkdir(exist_ok=True); INK = np.array([38, 35, 46.])
for f in INTO.glob('*.png'): f.unlink()
done = {f.stem for f in OUT.glob('*.png')}; n = 0
for f in OUT.glob('*.png'): os.link(f, INTO/f.name)
for f in sorted(CLAY.glob('*.png')):
    if f.stem in done or f.stem in BARE: continue
    a = np.asarray(Image.open(f).convert('RGBA')).astype(float); rgb, al = a[..., :3], a[..., 3]/255; g = nd.gaussian_filter(rgb@[.3, .59, .11], 1.2)
    # where one form ends before another: a jump of light, and thin
    e = np.hypot(nd.sobel(g, 0), nd.sobel(g, 1))/8; line = np.clip((e-5.5)/7, 0, 1); line = nd.gaussian_filter(nd.grey_closing(line, 3), .8)*1.25
    edge = np.clip(nd.gaussian_filter(nd.grey_dilation(al, 7), .9)*1.2, 0, 1); inner = np.clip((nd.gaussian_filter(al, 3.0) < .72)*1., 0, 1)*(al > .5)
    y, x = np.mgrid[:g.shape[0], :g.shape[1]]; seed = np.random.default_rng(len(f.stem)+ord(f.stem[0])); wob = nd.gaussian_filter(seed.normal(size=g.shape), 9)*22
    shade = np.clip((118-g)/60, 0, 1); hatch = np.clip(1-np.abs(((x*.55+y+wob) % 13)-6.5)/1.5, 0, 1)*np.clip(shade*1.7-.25, 0, .55)
    grain = nd.gaussian_filter(seed.normal(size=g.shape), .9)*9; q = rgb*np.array([.90, .91, .94])+grain[..., None]
    k = np.clip(np.maximum.reduce([line, inner, hatch]), 0, .96)[..., None]; q = q*(1-k)+INK*k
    out = np.zeros_like(a); A = np.maximum(edge, al); m = np.clip(al/np.maximum(A, 1e-3), 0, 1)[..., None]; out[..., :3] = q*m+INK*(1-m); out[..., 3] = A*255
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').save(INTO/f.name); n += 1
print(n, 'inked,', len(done), 'painted')
