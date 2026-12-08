# A strip of frames for a reviewer (notes/motion-design.md, part 5): from capture.ts's record, the frames named (a
# range "a-b" every k, or a list), cropped to the box every fighter stands in over those frames, in rows, each tile
# labelled with its frame, its ms from the first tile and what was pressed. Usage, from yard/:
# python3 notes/motion-tools/strip.py <capture out> <scene> <frames: 10-40/2 or 3,7,9> <out.jpg> [--cols 8] [--scale 0.5]
import json, sys
from PIL import Image, ImageDraw


def frames_of(spec, last):
    if "-" in spec:
        a, rest = spec.split("-", 1)
        b, _, k = rest.partition("/")
        return list(range(int(a), min(int(b), last) + 1, int(k or 1)))
    return [int(x) for x in spec.split(",")]


def main():
    args = sys.argv[1:]
    cols = int(args[args.index("--cols") + 1]) if "--cols" in args else 8
    scale = float(args[args.index("--scale") + 1]) if "--scale" in args else 0.5
    out, scene, spec, dest = args[:4]
    rows = [json.loads(l) for l in open(f"{out}/{scene}.jsonl") if l.strip()]
    pick = [rows[i] for i in frames_of(spec, len(rows) - 1)]
    boxes = [f["box"] for r in pick for f in r["figures"] if f["box"] is not None and f["kind"] == "fighter"]
    x0 = max(0, min(b["x"] for b in boxes) - 40)
    y0 = max(0, min(b["y"] for b in boxes) - 60)
    x1 = min(1440, max(b["x"] + b["w"] for b in boxes) + 40)
    y1 = min(900, max(b["y"] + b["h"] for b in boxes) + 40)
    w, h = int((x1 - x0) * scale), int((y1 - y0) * scale)
    n = len(pick)
    sheet = Image.new("RGB", (w * min(cols, n), h * ((n + cols - 1) // cols)), "black")
    d = ImageDraw.Draw(sheet)
    for i, r in enumerate(pick):
        im = Image.open(f"{out}/{scene}/{r['file']}").crop((int(x0), int(y0), int(x1), int(y1))).resize((w, h))
        px, py = (i % cols) * w, (i // cols) * h
        sheet.paste(im, (px, py))
        label = f"f{r['n']} +{r['t'] - pick[0]['t']:.0f}ms {r['label'][:16]}"
        d.rectangle((px, py, px + 7 * len(label) + 6, py + 14), fill="black")
        d.text((px + 3, py + 1), label, fill="white")
    sheet.save(dest, quality=82)
    print(f"{dest}: {n} frames, crop {int(x0)},{int(y0)} {int(x1 - x0)}x{int(y1 - y0)} at {scale}")


main()
