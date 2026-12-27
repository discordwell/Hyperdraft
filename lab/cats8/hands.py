"""The hands of some pictures beside each other: hands.py OUT IN..."""
import sys
from PIL import Image

out, *names = sys.argv[1:]
cuts = [i.crop((0, i.height - 220, i.width, i.height)) for i in (Image.open(n).convert("RGB") for n in names)]
sheet = Image.new("RGB", (800, 230 * ((len(cuts) + 1) // 2)), "white")
for n, i in enumerate(cuts):
    sheet.paste(i, ((n % 2) * 400, (n // 2) * 230))
sheet.resize((sheet.width * 2, sheet.height * 2), 3).save(out)
