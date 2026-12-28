"""strips.py FOLDER SIZE OUT   The top strip of every game after the end (left or first) and in the look back, one under the other, with the game's name."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

folder, size, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
wide = {'desk': 1728, 'phone': 390, 'side': 844}[size]
games = 'kindling pokemon cats hearthstone clankers scp depths finance yugioh minecraft mtg draft'.split()
rows = []
for g in games:
    pair = []
    for part in ('aside', 'back'):
        at = folder / f'live-{g}-{size}-{part}.png'
        if at.exists():
            im = Image.open(at).convert('RGB')
            k = im.width / wide
            pair.append(im.crop((0, 0, im.width, round(64 * k))).resize((wide, 64)))
        else:
            pair.append(Image.new('RGB', (wide, 64), 'red'))
    rows.append((g, pair))
beside = size == 'phone'
w, h = (wide * 2 + 20 + 90, 70) if beside else (wide + 90, 138)
sheet = Image.new('RGB', (w, h * len(rows)), 'white')
draw = ImageDraw.Draw(sheet)
for i, (g, (a, b)) in enumerate(rows):
    draw.text((4, i * h + 24), g, fill='black')
    sheet.paste(a, (90, i * h))
    sheet.paste(b, (90 + wide + 20, i * h) if beside else (90, i * h + 67))
sheet.save(out)
