"""corner.py OUT FOLDER GAMES   The corner with the button that would lose the match, each game at the three sizes."""
import sys
from pathlib import Path
from PIL import Image

out, folder, games = sys.argv[1], Path(sys.argv[2]), sys.argv[3].split(',')
wide = {'desk': 1728, 'phone': 390, 'side': 844}
W, H = 390, 210
two = 2 if len(games) > 4 else 1
sheet = Image.new('RGB', (two * 3 * (W + 8), -(-len(games) // two) * (H + 8)), 'white')
for i, g in enumerate(games):
    for j, z in enumerate(['desk', 'phone', 'side']):
        at = folder / f'{g}-{z}-loses-1-once.png'
        if not at.exists():
            continue
        im = Image.open(at).convert('RGB')
        k = im.width / wide[z]
        below = 60 if g in ('pokemon', 'scp', 'kindling', 'yugioh') and z == 'phone' else 0
        if g == 'yugioh' and z == 'phone' and 'once21' in str(folder):
            below = 200
        cut = im.crop((round(im.width - W * k), round(im.height - (H + below) * k), im.width, round(im.height - below * k))).resize((W, H))
        sheet.paste(cut, ((i % two * 3 + j) * (W + 8), i // two * (H + 8)))
sheet.save(out)
