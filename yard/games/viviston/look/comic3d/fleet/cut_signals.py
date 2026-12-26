# The things of the signals, each out of its sheet into the box of the old picture, so that a page finds every place of it where it was. cut_signals.py PAINT ART [sheet...]
import sys; import numpy as np; from PIL import Image; from pieces import box
PAINT, ART = sys.argv[1:3]
# sheet: name: (where it lies in the sheet, where in its own picture; None: where the old one lies)
OF = {'signals-1': {'box-knocked': ((20, 30, 560, 280), None), 'sprout': ((562, 25, 1110, 300), None), 'loot': ((1120, 15, 1660, 365), None), 'crane-arm': ((50, 395, 840, 690), None), 'crane-grab': ((1040, 385, 1500, 725), None), 'missile': ((220, 775, 1370, 925), None)},
      'signals-2': {'dummy': ((30, 40, 830, 365), (9, 20, 1271, 460)), 'dummy-warm': ((845, 40, 1660, 365), (9, 20, 1271, 460)), 'sentry': ((30, 415, 1160, 575), None), 'hire-tag': ((1170, 430, 1650, 550), None), 'usher-boat': ((95, 595, 510, 910), None), 'usher-hammer': ((725, 590, 1575, 915), None)},
      'signals-3': {'nest-ship': ((10, 10, 910, 380), None), 'calf': ((975, 5, 1640, 395), None), 'whale-2': ((25, 355, 975, 640), (0, 0, 1490, 388)), 'rook': ((1040, 395, 1620, 595), None), 'mirror-taut': ((95, 660, 525, 941), None), 'mirror-slack': ((690, 660, 1130, 941), None)},
      'signals-4': {'pod': ((10, 10, 612, 440), None), 'pod-wilf': ((645, 30, 1235, 330), None), 'court-ribbon': ((1315, 5, 1580, 570), None), 'appeal-page': ((12, 490, 1175, 765), None), 'appeal-shut': ((1240, 580, 1620, 905), None), 'box-supper': ((40, 765, 550, 935), None)},
      'signals-5': {'hand-open': ((40, 50, 890, 520), None), 'fight-finger': ((1015, 25, 1440, 620), None)},
      'signals-6': {'box-asleep': ((25, 5, 945, 470), None), 'box-full': ((720, 470, 1640, 938), None)}}
def run(sheet):
    S = Image.open(f'{PAINT}/{sheet}.png').convert('RGBA'); a = np.asarray(S).copy(); a[..., 3] = np.where(a[..., 3] < 60, 0, a[..., 3]); S = Image.fromarray(a)
    for name, (at, to) in OF[sheet].items():
        old = Image.open(f'{ART}/{name}.webp').convert('RGBA'); im = S.crop(at); im = im.crop(box(im)); b = to or box(old); w, h = b[2]-b[0], b[3]-b[1]; kx, ky = w/im.width, h/im.height; k = min(kx, ky); kx, ky = (min(v, k*(1.12 if name in ('appeal-page', 'appeal-shut') else 1.06)) for v in (kx, ky))   # it may be stretched by a hair to lie where the old one lies
        im = im.resize((round(im.width*kx), round(im.height*ky)), Image.LANCZOS); o = Image.new('RGBA', old.size); o.alpha_composite(im, (max(0, round((b[0]+b[2]-im.width)/2)), max(0, round((b[1]+b[3]-im.height)/2)))); o.save(f"{ART}/{ {'hand-open': 'sister-hand'}.get(name, name)}.ink.webp", quality=88, method=6); print(name, old.size, f'{kx/ky:.3f}', box(o), b)
def last(S):
    """the bowl, twice as fine as the old one; and the stone, stretched between its edges to the shape of the old one, for a wall is built out of it"""
    S = Image.open(S).convert('RGBA'); b = S.crop((815, 640, 1145, 935)); b = b.crop(box(b)); b = b.resize((168, round(168*b.height/b.width)), Image.LANCZOS); b.save(f'{ART}/supper-bowl.ink.webp', quality=90, method=6)
    from PIL import ImageFilter; f = (194, 572, 668, 848); S.paste(S.crop(f).filter(ImageFilter.MedianFilter(9)), f[:2])      # its specks would be spots when it is drawn so large
    X, Y, U, V = (133, 187, 676), (564, 855, 920), (0, 68, 982), (0, 745, 898); o = Image.new('RGBA', (982, 898)); [o.paste(S.crop((X[i], Y[j], X[i+1], Y[j+1])).resize((U[i+1]-U[i], V[j+1]-V[j]), Image.LANCZOS), (U[i], V[j])) for i in (0, 1) for j in (0, 1)]; o.save(f'{ART}/court-over.ink.webp', quality=90, method=6)
def gate(S):
    """the city from near, as large as it was painted; the dark in its gate is one flat colour"""
    im = Image.open(S).convert('RGBA'); a = np.asarray(im).copy(); y, x = np.mgrid[:a.shape[0], :a.shape[1]]; r = np.hypot(x-821, y-688); a[r < 199] = (58, 70, 98, 255); a[..., 3] = np.where(a[..., 3] < 60, 0, a[..., 3]); Image.fromarray(a).save(f'{ART}/city-near.ink.webp', quality=86, method=6)
for s in sys.argv[3:] or (*OF, 'signals-7'):
    if s == 'signals-7': gate(f'{PAINT}/{s}.png'); continue
    run(s)
    if s == 'signals-5': last(f'{PAINT}/{s}.png')
