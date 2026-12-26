# The things of the signals, each out of its sheet into the box of the old picture, so that a page finds every place of it where it was. cut_signals.py PAINT ART [sheet...]
import sys; import numpy as np; from PIL import Image; from pieces import box
PAINT, ART = sys.argv[1:3]
# sheet: name: (where it lies in the sheet, where in its own picture; None: where the old one lies)
OF = {'signals-1': {'box-knocked': ((20, 30, 560, 280), None), 'sprout': ((562, 25, 1110, 300), None), 'loot': ((1120, 15, 1660, 365), None), 'crane-arm': ((50, 395, 840, 690), None), 'crane-grab': ((1040, 385, 1500, 725), None), 'missile': ((220, 775, 1370, 925), None)},
      'signals-2': {'dummy': ((30, 40, 830, 365), (9, 20, 1271, 460)), 'dummy-warm': ((845, 40, 1660, 365), (9, 20, 1271, 460)), 'sentry': ((30, 415, 1160, 575), None), 'hire-tag': ((1170, 430, 1650, 550), None), 'usher-boat': ((95, 595, 510, 910), None), 'usher-hammer': ((725, 590, 1575, 915), None)}}
def run(sheet):
    S = Image.open(f'{PAINT}/{sheet}.png').convert('RGBA'); a = np.asarray(S).copy(); a[..., 3] = np.where(a[..., 3] < 60, 0, a[..., 3]); S = Image.fromarray(a)
    for name, (at, to) in OF[sheet].items():
        old = Image.open(f'{ART}/{name}.webp').convert('RGBA'); im = S.crop(at); im = im.crop(box(im)); b = to or box(old); w, h = b[2]-b[0], b[3]-b[1]; kx, ky = w/im.width, h/im.height; k = min(kx, ky); kx, ky = (min(v, k*1.06) for v in (kx, ky))   # it may be stretched by a hair to lie where the old one lies
        im = im.resize((round(im.width*kx), round(im.height*ky)), Image.LANCZOS); o = Image.new('RGBA', old.size); o.alpha_composite(im, (max(0, round((b[0]+b[2]-im.width)/2)), max(0, round((b[1]+b[3]-im.height)/2)))); o.save(f'{ART}/{name}.ink.webp', quality=88, method=6); print(name, old.size, f'{kx/ky:.3f}', box(o), b)
for s in sys.argv[3:] or OF: run(s)
