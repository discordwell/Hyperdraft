# Lays the parts of a ship, all rendered from the same place, well apart on one sheet for the painter, and says where each came from.
# python3 lay.py OUT.png WxH part.png@x,y,scale ... ; writes OUT.png.lay.json, and OUT.clay.png, the same on clear ground: it stands in for the painting until that is there.
# python3 lay.py --clay OUT.png ... makes only the stand-ins again, from what the .lay.json says.
import sys, json; from PIL import Image


def clay(out):
    J = json.load(open(out+'.lay.json')); T = Image.new('RGBA', tuple(J['size']), (0, 0, 0, 0))
    for q in J['parts']:
        a = Image.open(q['file']).convert('RGBA').crop(q['box']).resize(tuple(q['at'][2:]), Image.LANCZOS); L = Image.new('RGBA', T.size, (0, 0, 0, 0)); L.paste(a, tuple(q['at'][:2])); T.alpha_composite(L)
    T.save(out[:-4]+'.clay.png')


if sys.argv[1] == '--clay': [clay(o) for o in sys.argv[2:]]; sys.exit()
out, size, *P = sys.argv[1:]; w, h = map(int, size.split('x')); S = Image.new('RGBA', (w, h), (239, 224, 200, 255)); J = {'size': [w, h], 'parts': []}
for p in P:
    f, at = p.rsplit('@', 1); x, y, k = map(float, at.split(',')); a = Image.open(f).convert('RGBA'); b = a.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox(); c = a.crop(b); c = c.resize((round(c.width*k), round(c.height*k)), Image.LANCZOS); S.paste(c, (round(x), round(y)), c)
    J['parts'].append({'file': f, 'frame': list(a.size), 'box': list(b), 'at': [round(x), round(y), c.width, c.height], 'scale': k}); print(f, 'box', b, 'lies', round(x), round(y), round(x)+c.width, round(y)+c.height)
S.convert('RGB').save(out); json.dump(J, open(out+'.lay.json', 'w'), indent=1); clay(out)
