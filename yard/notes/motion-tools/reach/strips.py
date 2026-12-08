# This stage's strips (a blow reaches the man it hits): for each picked scene (reach/scenes.json, reach/pick.ts), the
# followed blow from before its striker's act to its walk home, one row a build and level: the starting commit's at
# light, this stage's at light, then both at lively. Each row finds its own moment (the first frame of the followed blow's
# number: Augie in a hit painting, the striker in its blow's painting), so the rows line up on the blow though a build times
# it differently. A red tick under each tile marks Augie's front as drawn; the striker is outlined in yellow.
# Usage, from yard/: python3 notes/motion-tools/reach/strips.py <capture root> <out dir> [scene...]
import json, os, sys
from PIL import Image, ImageDraw

ROWS = [("before-light", "the starting commit, light"), ("light", "this stage, light"), ("before-lively", "the starting commit, lively"), ("lively", "this stage, lively")]
STRIKES = {"attack", "attack1", "attack2", "contact"}
# Frames (30 a second) around the blow's number.
OFFSETS = [-16, -13, -10, -8, -6, -4, -2, -1, 0, 3, 8, 14, 20, 28]


def load(root, row, scene):
    path = f"{root}/{row}/{scene}.jsonl"
    return [json.loads(l) for l in open(path) if l.strip()] if os.path.exists(path) else None


def enemies_by_x(r):
    return sorted([f for f in r["figures"] if f["kind"] == "fighter" and f["who"] != "augie"], key=lambda f: f["x"])


def moment(rows, who, nth=0):
    """The first frame of `who`'s blow on Augie: a number shows, he is in a hit painting, it in its blow's."""
    seen, was = 0, False
    for i, r in enumerate(rows):
        a = next((f for f in r["figures"] if f["who"] == "augie"), None)
        s = next((f for f in r["figures"] if f["who"] == who), None)
        now = len(r["pops"]) > 0 and a is not None and a["pose"] in ("hurt", "stagger", "guard") and s is not None and s["pose"] in STRIKES
        if now and not was:
            if seen == nth:
                return i
            seen += 1
        was = now
    return None


def main():
    root, out = sys.argv[1], sys.argv[2]
    only = sys.argv[3:]
    scenes = json.load(open("notes/motion-tools/reach/scenes.json"))
    os.makedirs(out, exist_ok=True)
    for sc in scenes:
        name = sc["name"]
        if only and name not in only:
            continue
        for k, at in enumerate(sc["strikers"]):
            picks = []
            for row, title in ROWS:
                rows = load(root, row, name)
                if rows is None:
                    continue
                order = enemies_by_x(rows[0])
                if at >= len(order):
                    continue
                who = order[at]["who"]
                m = moment(rows, who)
                if m is None:
                    print(f"{name} #{k}: no blow in {row}")
                    continue
                idx = [min(len(rows) - 1, max(0, m + o)) for o in OFFSETS]
                picks.append((row, title, rows, m, idx, who))
            if not picks:
                continue
            boxes = [f["box"] for _, _, rows, _, idx, who in picks for i in idx for f in rows[i]["figures"] if f["box"] is not None and (f["who"] == who or f["who"] == "augie")]
            x0 = max(0, min(b["x"] for b in boxes) - 40)
            y0 = max(0, min(b["y"] for b in boxes) - 40)
            x1 = min(1440, max(b["x"] + b["w"] for b in boxes) + 40)
            y1 = min(900, max(b["y"] + b["h"] for b in boxes) + 20)
            # Seven tiles a line, two lines a row, each tile 360 px wide at most.
            per = 7
            scale = min(0.5, 360 / (x1 - x0))
            w, h = int((x1 - x0) * scale), int((y1 - y0) * scale)
            head = 22
            lines = (len(OFFSETS) + per - 1) // per
            sheet = Image.new("RGB", (w * per, (head + h * lines) * len(picks)), "black")
            d = ImageDraw.Draw(sheet)
            for ri, (row, title, rows, m, idx, who) in enumerate(picks):
                top = ri * (head + h * lines)
                what = sc["what"].split(", then ")[k] if ", then " in sc["what"] else sc["what"]
                d.text((6, top + 4), f"{title}: {what}, frames {idx[0]}-{idx[-1]} (30 a second; ms from its number; yellow: the striker; red: Augie's front)", fill="white")
                for ci, i in enumerate(idx):
                    r = rows[i]
                    im = Image.open(f"{root}/{row}/{name}/{r['file']}").crop((int(x0), int(y0), int(x1), int(y1))).resize((w, h))
                    dd = ImageDraw.Draw(im)
                    s = next((f for f in r["figures"] if f["who"] == who), None)
                    a = next((f for f in r["figures"] if f["who"] == "augie"), None)
                    if s is not None and s["box"] is not None:
                        b = s["box"]
                        dd.rectangle(((b["x"] - x0) * scale, (b["y"] - y0) * scale, (b["x"] + b["w"] - x0) * scale, (b["y"] + b["h"] - y0) * scale), outline=(255, 220, 0))
                    if a is not None and a["box"] is not None:
                        fx = (a["box"]["x"] + a["box"]["w"] - x0) * scale
                        dd.line((fx, h - 14, fx, h), fill=(255, 40, 40), width=3)
                    tx, ty = (ci % per) * w, top + head + (ci // per) * h
                    sheet.paste(im, (tx, ty))
                    label = f"{r['t'] - rows[m]['t']:+.0f} ms"
                    d.rectangle((tx, ty, tx + 7 * len(label) + 6, ty + 14), fill="black")
                    d.text((tx + 3, ty + 1), label, fill="white")
            dest = f"{out}/{name}{'' if len(sc['strikers']) == 1 else f'-{k + 1}'}.jpg"
            sheet.save(dest, quality=82)
            print(f"{dest}: {len(picks)} rows")


main()
