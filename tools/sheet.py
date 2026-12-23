#!/usr/bin/env python3
"""sheet.py <film dir> [first mark] [last mark] [--every MS] [--cols N]   One sheet of pictures for each mark of a film (film.mjs): from 80 ms before it to the next mark
(3 s at most), pictures in which nothing moved left out, each with its time after the mark, and under it the sounds that begin before the next picture. Prints a line a mark."""
import json, sys, os
from PIL import Image, ImageChops, ImageDraw, ImageFont
a = [x for x in sys.argv[1:] if not x.startswith("--")]; opt = {k: int(sys.argv[sys.argv.index(k) + 1]) for k in ("--every", "--cols") if k in sys.argv}
d = a[0]; nums = [int(x) for x in a[1:] if x.isdigit() and int(x) not in opt.values()] or [0, 10**6]
F = json.load(open(f"{d}/film.json")); marks = F["marks"]; os.makedirs(f"{d}/sheets", exist_ok=True)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
except OSError: font = ImageFont.load_default()
every, cols = opt.get("--every", 70), opt.get("--cols", 5)
for i, m in enumerate(marks):
    if not nums[0] <= i <= nums[-1]: continue
    end = min(marks[i + 1]["ms"] if i + 1 < len(marks) else m["ms"] + 3000, m["ms"] + 3000)
    here = [(t, f) for t, f in F["frames"] if m["ms"] - 80 <= t < end]; picked, last, small = [], -10**9, None
    for t, f in here:
        if t - last < every: continue
        im = Image.open(f"{d}/{f}").convert("RGB"); s = im.resize((im.width // 6, im.height // 6)).convert("L")
        if small is not None and s.size == small.size and max(ImageChops.difference(s, small).getextrema()) < 14: continue
        picked.append((t, im)); last, small = t, s
    upto = min(marks[i + 1]["ms"] if i + 1 < len(marks) else m["ms"] + 8000, m["ms"] + 8000); heard = [s for s in F["sounds"] if m["ms"] - 80 <= s["ms"] < upto]  # later than the pictures go: a script lets go after three seconds
    print(f"{i:3} {m['ms']/1000:7.2f}s {m['say'][:70]:70} {len(here)} pictures, {len(picked)} differ; heard: " + (", ".join(f"{s['name']}@{s['ms']-m['ms']}" for s in heard) or "NOTHING"))
    if not picked: continue
    picked = picked[:cols * 6]; w = 340 if picked[0][1].width > picked[0][1].height else 190; h = round(picked[0][1].height * w / picked[0][1].width)
    rows = -(-len(picked) // cols); S = Image.new("RGB", (cols * (w + 6), rows * (h + 38) + 24), "white"); D = ImageDraw.Draw(S); D.text((4, 4), f"{i}  {m['say']}", fill="black", font=font)
    for k, (t, im) in enumerate(picked):
        x, y = (k % cols) * (w + 6), 24 + (k // cols) * (h + 38); S.paste(im.resize((w, h)), (x, y)); until = picked[k + 1][0] if k + 1 < len(picked) else end
        D.text((x + 2, y + h + 2), f"{t - m['ms']:.0f} ms", fill="black", font=font); D.text((x + 2, y + h + 18), " ".join(s["name"] for s in heard if t <= s["ms"] < until or k == 0 and s["ms"] < t)[:48], fill="#b00020", font=font)
    S.save(f"{d}/sheets/{i:03}.jpg", quality=78)
