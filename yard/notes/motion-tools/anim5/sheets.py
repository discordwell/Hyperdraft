# Contact sheets of a recorded fight (anim5/fight.ts) for the look: the room at rest (its first 3 s, every 6th frame),
# then each blow, from 200 ms before its number to 800 ms after, every 2nd frame (67 ms a tile at 30 a second), cropped
# to the fighters whose painting changes (the striker and its victim), every tile labelled with its frame, its ms from the number, what was pressed and the
# paintings shown (who:pose). Usage, from yard/:
#   python3 notes/motion-tools/anim5/sheets.py <fight record dir> <fight> <out dir> [--every 2] [--before 6] [--after 24]
import json, os, sys
from PIL import Image, ImageDraw


def arg(name, default):
    a = sys.argv
    return int(a[a.index(name) + 1]) if name in a else default


def rows(path):
    return [json.loads(l) for l in open(path) if l.strip()]


def crop_of(rs, idx, size):
    # The fighters whose painting changes in these frames (the striker and its victim), else every fighter.
    poses = {}
    for i in idx:
        for f in rs[i]["figures"]:
            if f["kind"] == "fighter":
                poses.setdefault(f["who"], set()).add(f["pose"])
    moving = {w for w, p in poses.items() if len(p) > 1}
    boxes = [f["box"] for i in idx for f in rs[i]["figures"] if f["box"] is not None and f["kind"] == "fighter" and (not moving or f["who"] in moving)]
    if not boxes:
        return (0, 0, size[0], size[1])
    x0 = max(0, min(b["x"] for b in boxes) - 40)
    y0 = max(0, min(b["y"] for b in boxes) - 60)
    x1 = min(size[0], max(b["x"] + b["w"] for b in boxes) + 40)
    y1 = min(size[1], max(b["y"] + b["h"] for b in boxes) + 60)
    return (int(x0), int(y0), int(x1), int(y1))


def sheet(d, rs, idx, origin, dest, cols=6, scale=0.6):
    first = Image.open(f"{d}/{rs[idx[0]]['file']}")
    box = crop_of(rs, idx, first.size)
    w, h = int((box[2] - box[0]) * scale), int((box[3] - box[1]) * scale)
    n = len(idx)
    r = (n + cols - 1) // cols
    out = Image.new("RGB", (cols * w, r * (h + 30)), (20, 20, 20))
    dr = ImageDraw.Draw(out)
    for k, i in enumerate(idx):
        row = rs[i]
        if row["file"] is None:
            continue
        im = Image.open(f"{d}/{row['file']}").crop(box).resize((w, h))
        x, y = (k % cols) * w, (k // cols) * (h + 30)
        out.paste(im, (x, y + 30))
        ms = round(row["t"] - rs[origin]["t"])
        poses = " ".join(f"{str(f['who'])[:5]}:{f['pose']}" for f in row["figures"] if f["kind"] == "fighter")
        dr.text((x + 3, y + 2), f"f{i} {ms:+d}ms {row['label'][:22]}", fill=(255, 220, 120))
        dr.text((x + 3, y + 15), poses[:60], fill=(200, 200, 200))
    out.save(dest, quality=82)


def main():
    d, name, dest = sys.argv[1], sys.argv[2], sys.argv[3]
    every, before, after = arg("--every", 2), arg("--before", 6), arg("--after", 24)
    rs = rows(f"{d}/{name}.jsonl")
    os.makedirs(dest, exist_ok=True)
    folder = f"{d}/{name}"
    rest = [i for i, r in enumerate(rs) if r["label"] == "rest"][::6]
    if rest:
        sheet(folder, rs, rest, rest[0], f"{dest}/{name}-rest.jpg")
    was = 0
    blows = []
    for i, r in enumerate(rs):
        if len(r["pops"]) > was:
            blows.append(i)
        was = len(r["pops"])
    # One sheet a blow, blows closer than the sheet's span merged into the first.
    k = 0
    last = -10**9
    for b in blows:
        if b - last < after:
            continue
        last = b
        idx = [i for i in range(max(0, b - before), min(len(rs), b + after + 1), every)]
        sheet(folder, rs, idx, b, f"{dest}/{name}-blow{k:02d}.jpg")
        k += 1
    print(f"{name}: {len(rs)} frames, {len(blows)} numbers, {k} sheets")


if __name__ == "__main__":
    main()
