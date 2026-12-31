#!/usr/bin/env python3
"""Cuts sheets of painted poses into the pictures the fight stands its people in.

  python3 cut.py PLAN.json [--look DIR]

PLAN.json: {"out": folder of the pictures, "ts": the table for the client,
 "figures": {name: {"unit": the height in px of its first sheet that is 1 in the game,
   "sheets": [{"file", "poses": [names, left to right, row by row], "rows"?: n, "size"?: how much larger this sheet is drawn than the first,
     "foot"?: {pose: [x, y]}, a point of the cut as shares of it, where the foot is not where it touches the ground,
     "turn"?: {pose: degrees}}]}}}

Every pose is cut out where the sheet is clear round it, and all of one figure go onto one picture (NAME.webp). A pose stands by its foot:
the middle of what touches the ground, at the lowest line of its row. --look writes NAME.look.png, every pose at one scale on one line.
"""
import json, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

FLOOR = 24      # alpha under this is the sheet's own dirt
PAD = 6         # px clear round a cut
MOST = 2048     # px a side of a picture


def cuts(im, n, rows):
    """The n figures of a sheet as (x0, y0, x1, y1, mask), row by row and left to right."""
    a = np.asarray(im)[..., 3]
    on = ndimage.binary_dilation(a > FLOOR, iterations=3)
    lab, k = ndimage.label(on)
    # Two who touch, a blade's end on a veil: the thinnest line between them is cut, as much as it takes.
    thin = 1
    while thin < 24 and (k < n or np.sort(ndimage.sum_labels(on, lab, range(1, k + 1)))[-n] < .12 * ndimage.sum_labels(on, lab, range(1, k + 1)).max()):
        thin += 2; core, c = ndimage.label(ndimage.binary_erosion(a > FLOOR, iterations=thin))
        big = [i + 1 for i, s in enumerate(ndimage.sum_labels(core > 0, core, range(1, c + 1))) if s > .02 * (core > 0).sum()]
        if len(big) < n: continue
        near = ndimage.distance_transform_edt(~np.isin(core, big), return_distances=False, return_indices=True); own = core[near[0], near[1]]; lab = np.where(on, np.searchsorted(big, own) + 1, 0); k = len(big)
    if k < n: raise SystemExit(f"{k} pieces where {n} were ordered")
    sizes = ndimage.sum_labels(on, lab, range(1, k + 1))
    boxes = ndimage.find_objects(lab)
    main = list(np.argsort(sizes)[::-1][:n])
    mid = lambda i: ((boxes[i][1].start + boxes[i][1].stop) / 2, (boxes[i][0].start + boxes[i][0].stop) / 2)
    groups = {i: [i] for i in main}
    for i in range(k):
        if i in groups or sizes[i] < 60: continue
        x, y = mid(i)
        def far(m):
            b = boxes[m]; dx = max(b[1].start - x, 0, x - b[1].stop); dy = max(b[0].start - y, 0, y - b[0].stop)
            return dx * dx + dy * dy
        groups[min(main, key=far)].append(i)
    out = []
    for m, g in groups.items():
        mask = np.isin(lab, [i + 1 for i in g])
        ys, xs = np.where(mask & (a > FLOOR))
        out.append([xs.min(), ys.min(), xs.max() + 1, ys.max() + 1, mask])
    if rows > 1:
        out.sort(key=lambda c: (c[1] + c[3]) / 2)
        per = n // rows + (n % rows > 0)
        out = [c for r in range(rows) for c in sorted(out[r * per:(r + 1) * per], key=lambda c: c[0] + c[2])]
    else:
        out.sort(key=lambda c: c[0] + c[2])
    return out


def bleed(rgba, by=4):
    """Carries the colour at a cut's edge outwards under the clear pixels, so no edge is drawn with what stood behind it."""
    a = rgba[..., 3] > 200
    if not a.any(): return rgba
    at = ndimage.distance_transform_edt(~a, return_distances=False, return_indices=True)
    out = rgba.copy()
    out[..., :3] = rgba[at[0], at[1], :3] * (~a)[..., None] + rgba[..., :3] * a[..., None]
    return out


def main():
    plan = json.load(open(sys.argv[1])); base = Path(sys.argv[1]).parent
    look = Path(sys.argv[sys.argv.index("--look") + 1]) if "--look" in sys.argv else None
    out = Path(plan["out"]); out = out if out.is_absolute() else base / out; out.mkdir(parents=True, exist_ok=True)
    table = {}
    for name, fig in plan["figures"].items():
        poses = []
        for sheet in fig["sheets"]:
            im = Image.open(base / sheet["file"]).convert("RGBA"); k = 1 / sheet.get("size", 1)
            got = cuts(im, len(sheet["poses"]), sheet.get("rows", 1))
            px = np.asarray(im)
            for pose, (x0, y0, x1, y1, mask) in zip(sheet["poses"], got):
                if pose is None: continue
                part = px[y0:y1, x0:x1].copy(); part[..., 3] = np.where(mask[y0:y1, x0:x1] & (part[..., 3] > FLOOR), part[..., 3], 0)
                h, w = part.shape[:2]
                low = part[-max(4, h // 14):, :, 3] > 128; xs = np.where(low.any(0))[0]
                foot = [(xs.min() + xs.max() + 1) / 2 if len(xs) else w / 2, float(h)]
                # What it reaches out with: how far down its furthest point to the left is; and half of what it stands on.
                tip = float(np.where((part[:, :max(2, w // 60), 3] > 128).any(1))[0].mean() / h) if (part[:, :max(2, w // 60), 3] > 128).any() else .5; half = (xs.max() - xs.min() + 1) / 2 if len(xs) else w / 2
                if pose in sheet.get("foot", {}): fx, fy = sheet["foot"][pose]; foot = [fx * w, fy * h]
                p = Image.fromarray(bleed(part))
                if k != 1: p = p.resize((round(w * k), round(h * k)), Image.LANCZOS); foot = [foot[0] * k, foot[1] * k]
                poses.append((pose, p, foot, (round(tip, 3), round(half * k, 1))))
        # shelves, the tallest first
        most = max(max(p.width for _, p, *_ in poses) + 2 * PAD, 1024 if len(poses) < 4 else MOST)
        x = y = shelf = 0; at = {}
        for pose, p, foot, _ in sorted(poses, key=lambda q: -q[1].height):
            if x + p.width + 2 * PAD > most: x, y, shelf = 0, y + shelf, 0
            at[pose] = (x + PAD, y + PAD); x += p.width + 2 * PAD; shelf = max(shelf, p.height + 2 * PAD)
        high = y + shelf
        page = Image.new("RGBA", (most, high))
        for pose, p, *_ in poses: page.paste(p, at[pose])
        page.save(out / f"{name}.webp", quality=fig.get("quality", 88), method=5, alpha_quality=95, exact=True)
        unit = fig["unit"]
        table[name] = {"wide": most, "high": high, "unit": unit, "cuts": {pose: [*at[pose], p.width, p.height, round(foot[0], 1), round(foot[1], 1), *more] for pose, p, foot, more in poses}}
        print(f"{name}: {len(poses)} poses on {most} x {high}, {os.path.getsize(out / f'{name}.webp') // 1024} KB")
        if look:
            look.mkdir(parents=True, exist_ok=True)
            up = max(f[1] for _, _, f, _ in poses); down = max(p.height - f[1] for _, p, f, _ in poses); wide = sum(p.width + 30 for _, p, *_ in poses)
            s = Image.new("RGB", (int(wide), int(up + down) + 40), (74, 78, 92)); d = ImageDraw.Draw(s); d.line([(0, up), (wide, up)], fill=(230, 180, 60)); d.line([(0, up - unit), (wide, up - unit)], fill=(120, 160, 90)); x = 15
            for pose, p, f, _ in poses:
                s.paste(p, (int(x), int(up - f[1])), p); d.line([(x + f[0], up - 12), (x + f[0], up + 12)], fill=(255, 80, 60)); d.text((x + 4, up + down + 12), pose, fill="white"); x += p.width + 30
            s.thumbnail((2400, 2400)); s.save(look / f"{name}.look.png")
    if "ts" in plan:
        p = Path(plan["ts"]); p = p if p.is_absolute() else base / p
        rows = [f"  {json.dumps(n)}: {{ wide: {t['wide']}, high: {t['high']}, unit: {t['unit']}, cuts: {{ " + ", ".join(f"{json.dumps(c)}: [{', '.join(str(v) for v in box)}]" for c, box in t["cuts"].items()) + " } }," for n, t in table.items()]
        p.write_text("// Written by art/painted/cut.py: do not edit. Each painted person's one picture, how many of its px are 1 in the game, and each pose on it:\n// where it lies, how large it is, where in that its foot is, how far down its furthest point to the left is (a share), and half of what it stands on.\n\nexport type Cut = readonly [x: number, y: number, wide: number, high: number, footX: number, footY: number, tip: number, half: number];\nexport type Sheet = { readonly wide: number; readonly high: number; readonly unit: number; readonly cuts: Readonly<Record<string, Cut>> };\n\nexport const SHEETS = {\n" + "\n".join(rows) + "\n} as const satisfies Readonly<Record<string, Sheet>>;\n")


if __name__ == "__main__": main()
