# Machines for her bays, in one go: python look/body/machine.py <machine-(people)-(1|2)-(above|below).webp> ...
# Each becomes `look/art/<the same name>`, as wide as a page needs it and half as high. What is painted reaches from wall to wall, stands with its foot on the floor of its bay above her strip, and hangs from the ceiling of its bay under it, whatever was left clear round it. No line of code names one.
import sys
from pathlib import Path
from PIL import Image

WIDE, HIGH = 500, 250
ART = Path(__file__).resolve().parent.parent / 'art'
for path in map(Path, sys.argv[1:]):
    im = Image.open(path).convert('RGBA'); l, t, r, b = im.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
    im = im.crop((l, t, r, b)).convert('RGBa'); high = min(HIGH, round(im.height * WIDE / im.width)); out = Image.new('RGBa', (WIDE, HIGH))
    # What is nearly as high as its bay fills it.
    if high > 0.93 * HIGH: high = HIGH
    out.paste(im.resize((WIDE, high), Image.LANCZOS), (0, HIGH - high if path.stem.endswith('-above') else 0)); out.convert('RGBA').save(ART / f'{path.stem}.webp', quality=88, method=6, alpha_quality=95); print(path.stem, high)
