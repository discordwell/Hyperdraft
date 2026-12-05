# A contact sheet: python3 sheet4.py out.png scale cols file...
import sys
from PIL import Image, ImageDraw
out, scale, cols = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
files = sys.argv[4:]
ims = [Image.open(f).convert("RGB") for f in files]
w = max(int(i.width * scale) for i in ims); h = max(int(i.height * scale) for i in ims) + 14
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (w * cols, h * rows), (255, 255, 255))
d = ImageDraw.Draw(sheet)
for k, (f, i) in enumerate(zip(files, ims)):
    x, y = (k % cols) * w, (k // cols) * h
    sheet.paste(i.resize((int(i.width * scale), int(i.height * scale))), (x, y + 14))
    d.text((x + 3, y + 1), f.split("/")[-1][:60], fill=(0, 0, 0))
sheet.save(out)
