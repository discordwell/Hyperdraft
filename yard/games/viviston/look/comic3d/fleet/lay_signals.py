# What of the signals can be laid together out of the fleet as it is painted. lay_signals.py ART
import sys; from PIL import Image
from pieces import largest
ART = sys.argv[1]; R = lambda n: Image.open(f'{ART}/{n}.webp').convert('RGBA'); PLATES = [(9, 41, 134, 78), (269, 30, 125, 94), (399, 39, 123, 82), (381, 154, 140, 87), (140, 28, 116, 95)]
def put(S, im, mid, long, turn):
    k = long/im.width; b = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS).rotate(-turn, expand=True, resample=Image.BICUBIC); o = Image.new('RGBA', S.size); o.paste(b, (round(mid[0]-b.width/2), round(mid[1]-b.height/2))); S.alpha_composite(o)
def plates(S, lie):
    T = R('splinters.ink'); f = T.width/532
    for n, x, y, turn, long in lie: a, b, w, h = PLATES[n]; put(S, T.crop([round(v*f) for v in (a, b, a+w, b+h)]), (x, y), long, turn)
def gangs():
    """the Boarder has its teeth in the neck of the Grinder"""
    S = Image.new('RGBA', (1120, 800)); put(S, R('grinder-ink-page'), (600, 508), 936, -8); put(S, R('boarder-ink'), (716, 330), 590, -60); plates(S, [(0, 470, 398, 20, 70), (1, 700, 628, -30, 60), (2, 800, 678, 40, 54), (3, 560, 708, 0, 60), (4, 400, 278, 10, 44)]); S.save(f'{ART}/two-gangs.ink.webp', quality=88, method=6); return S
def before():
    """the freighter that came before her: shut and cold, one bay open, and two of her hands still on the container in it; one arm by itself, for it can be taken"""
    from PIL import ImageDraw, ImageEnhance; import numpy as np
    full, shut, wide, naps, box = R('ship-her'), R('ship-doors-0'), R('ship-doors-3'), R('ship-naps'), R('box-1.ink'); bay = (1322, 0, 1545, 335)
    shut.paste((0, 0, 0, 0), bay); o = Image.new('RGBA', full.size); o.paste(wide.crop(bay), bay[:2]); d = ImageDraw.Draw(full); d.rectangle((1336, 190, 1524, 322), fill=(70, 64, 78, 255)); full.alpha_composite(box.resize((176, 90), Image.LANCZOS), (1342, 226)); full.alpha_composite(shut); full.alpha_composite(o)
    arm = lambda x0, x1: largest(naps.crop((x0, 0, x1, naps.height))); one, last = arm(400, 660), arm(1068, 1310); full.alpha_composite(last, (1068+72, 24)); full.alpha_composite(last.transpose(Image.FLIP_LEFT_RIGHT), (1462, 30)); mid = arm(840, 1080); full.alpha_composite(mid, (840, 0)); alone = Image.new('RGBA', full.size); alone.alpha_composite(one, (400, 0))
    def cold(im): a = np.asarray(im).astype(float); g = a[..., :3]@[.3, .59, .11]; a[..., :3] = np.clip((a[..., :3]*.34+g[..., None]*.66)*.95+np.array([2, 5, 10]), 0, 255); return Image.fromarray(a.astype(np.uint8))
    for im, name in ((full, 'before-ink'), (alone, 'before-ink-arm')): im = cold(im).crop((10, 10, 2125, 578)); k = 402/568; im = im.resize((round(im.width*k), 402), Image.LANCZOS); c = Image.new('RGBA', (1736, 402)); c.alpha_composite(im, ((1736-im.width)//2, 0)); c.save(f'{ART}/{name}.webp', quality=88, method=6); print(name, box_of(c))
def sunk():
    """the Court's list: a stone for each ship, and that ship cut into it; hers is the fourth, and under it one stone is gone"""
    from PIL import ImageDraw; import numpy as np
    S = Image.new('RGBA', (1179, 363)); stone = R('sentence-block.ink'); stone = stone.crop(stone.getbbox()); her = R('ship-her'); her.alpha_composite(R('ship-doors-0'))
    who = ['raider-ink', 'boarder-ink', 'eider-ink', her, 'snatcher-ink', 'swift-ink', 'grinder-ink-page', 'shrike-ink', 'lurker-ink', None, 'strongarm-ink', 'magpie-ink']
    for i, w in enumerate(who):
        x, y = i % 6*196.5, i//6*181.5
        if w is not None: S.alpha_composite(stone.resize((194, 178), Image.LANCZOS), (round(x+1), round(y+1)))
        if w is None: ImageDraw.Draw(S).rectangle((608, 189, 778, 354), fill=(86, 99, 122, 255), outline=(43, 38, 48, 255), width=3); continue
        im = R(w) if isinstance(w, str) else w; im = im.crop(box_of(im)); k = min(150/im.width, 104/im.height); im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); a = np.asarray(im).astype(float); g = a[..., :3]@[.3, .59, .11]; o = np.zeros_like(a); o[..., :3] = (74, 82, 98); o[..., 3] = a[..., 3]*np.clip(.16+(205-g)/190, .16, .92); S.alpha_composite(Image.fromarray(o.astype(np.uint8)), (round(x+103-im.width/2), round(y+78-im.height/2)))
    S.save(f'{ART}/court-list.ink.webp', quality=90, method=6)
def broken():
    """the Raider broken in two, its plates between the halves"""
    S = Image.new('RGBA', (1185, 470)); put(S, R('raider-ink-bow'), (285, 262), 560, -3); put(S, R('raider-ink-stern'), (930, 226), 500, 4); plates(S, [(0, 610, 90, 30, 90), (2, 622, 390, -20, 80), (3, 640, 236, 70, 70), (4, 520, 60, 0, 50)]); S.save(f'{ART}/corvette-broken.ink.webp', quality=88, method=6)
def court():
    """the ship of the Court that a page of the first look shows (client/signals/table.ts), in its place"""
    im = R('successor-ink'); im = im.crop(box_of(im)); k = min(760/im.width, 420/im.height); im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); o = Image.new('RGBA', (1000, 480)); o.alpha_composite(im, ((1000-im.width)//2, (480-im.height)//2)); o.save(f'{ART}/../../art/foe/court1.ink.webp', quality=88, method=6)
box_of = lambda im: im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
if __name__ == '__main__':
    for f in sys.argv[2:] or ('gangs', 'before', 'sunk', 'broken', 'court'): globals()[f]()
