# sheet.py <out.jpg> <columns> <width> files...
import sys
from PIL import Image
out, cols, w, *fs = sys.argv[1:]; cols, w = int(cols), int(w)
ims = [Image.open(f).convert('RGB') for f in fs]; ims = [m.resize((w, int(w * m.height / m.width)), Image.LANCZOS) for m in ims]
h = max(m.height for m in ims); s = Image.new('RGB', (w * cols, h * ((len(ims) + cols - 1) // cols)))
for i, m in enumerate(ims): s.paste(m, ((i % cols) * w, (i // cols) * h))
s.save(out, quality=86); print(s.size)
