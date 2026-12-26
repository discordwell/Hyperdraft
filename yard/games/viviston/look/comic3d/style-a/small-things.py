# A tether's four strands with its clamp, and her two wounds, in the clear line: what is so small is drawn by program. python3 small-things.py
from pathlib import Path; import numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
A = Path(__file__).resolve().parents[2]/'art'; INK = (24, 21, 29); K = 4
def tether():
    w, h = 366, 189; o = Image.new('RGBA', (w*K, h*K), (0, 0, 0, 0)); d = ImageDraw.Draw(o); n = 4; gap = h*.74/n; top = h*.13; r = lambda x0, y0, x1, y1, c: d.rectangle([x0*K, y0*K, x1*K, y1*K], fill=c+(255,))
    for i in range(n): y = top+i*gap; r(0, y+2, w, y+gap-2, INK); r(0, y+8, w, y+gap-8, (246, 232, 208)); r(0, y+gap*.62, w, y+gap-8, (214, 196, 172))
    d.rounded_rectangle([2*K, 2*K, .235*w*K, (h-2)*K], 10*K, fill=INK+(255,)); d.rounded_rectangle([9*K, 9*K, (.235*w-7)*K, (h-9)*K], 6*K, fill=(146, 146, 158, 255)); r(9, h*.6, .235*w-7, h-12, (112, 112, 126)); return o.resize((w, h), Image.LANCZOS)
def wound(name):
    im = Image.open(A/f'{name}.webp').convert('RGBA'); S = 4; im = im.resize((im.width*S, im.height*S), Image.LANCZOS); a = np.asarray(im).astype(float); red = a[..., 3] > 90; lab, n = nd.label(red); size = nd.sum(red, lab, range(1, n+1)); red = np.isin(lab, 1+np.where(size > 900)[0])
    red = nd.gaussian_filter(red.astype(float), 2.4) > .4; near = nd.distance_transform_edt(~red); full = nd.distance_transform_edt(red); k = np.clip(8.5-near, 0, 1); f = np.clip(full-2.5, 0, 1)[..., None]; o = np.array(INK)*(1-f)+np.array((222, 45, 42))*f; return Image.fromarray(np.dstack([o, k*255]).astype(np.uint8), 'RGBA').resize((im.width//S, im.height//S), Image.LANCZOS)
def spear():
    im = Image.open(A/'lance.webp').convert('RGBA'); S = 3; W, H = im.width*S, im.height*S; a = np.asarray(im.resize((W, H), Image.LANCZOS))[..., 3] > 110; o = np.zeros((H, W, 3)); o[:] = (244, 230, 204); Y = np.arange(H)[:, None]; mid = np.array([np.where(a[:, x])[0].mean() if a[:, x].any() else H/2 for x in range(W)]); o[(Y > mid+1.2*S)] = (196, 178, 152)
    d = nd.distance_transform_edt(np.pad(a, 1))[1:-1, 1:-1]; k = np.clip(1.5*S-d, 0, 1)
    for x in (197, 317): k[:, int(x*S):int((x+1.6)*S)] = 1
    return Image.fromarray(np.dstack([o*(1-k[..., None])+np.array(INK)*k[..., None], a*255]).astype(np.uint8), 'RGBA').resize(im.size, Image.LANCZOS)
save = lambda im, n: im.save(A/f'{n}.a.webp', quality=92, method=6, alpha_quality=96)
save(tether(), 'tether'); save(spear(), 'lance'); [save(wound(n), n) for n in ('wound-small-lit', 'wound-large-lit')]
