# still.py <dir>...: frames named by 10000 + ms after the press: the longest time nothing moves between the press and 4 s, and when the first new picture after it comes
import sys, glob, os, json
from PIL import Image, ImageChops, ImageStat
for d in sys.argv[1:]:
    fs = sorted(glob.glob(d + '/*.jpg')); was = None; moved = []; 
    for f in fs:
        t = int(os.path.basename(f)[:-4]) - 10000
        im = Image.open(f).convert('L').resize((160, 160 * Image.open(f).height // Image.open(f).width))
        if was is not None:
            diff = ImageChops.difference(im, was); n = sum(diff.histogram()[10:]) / (im.width * im.height)
            if n > 0.004: moved.append((t, round(n * 100)))
        was = im
    ts = [0] + [t for t, _ in moved if 0 < t < 4500]; gaps = sorted(((b - a, a, b) for a, b in zip(ts, ts[1:])), reverse=True)[:2]
    m = json.load(open(d + '/film.json')); print(os.path.basename(d), 'turned', m['turned'], 'still for', ' and '.join(f'{g} ms ({a} to {b})' for g, a, b in gaps), '| first big change', next((t for t, n in moved if t > 60 and n >= 25), None))
