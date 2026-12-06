#!/usr/bin/env python3
"""Top-up 2 (2026-12-04): a case's pictures with its figures standing where content stages them, drawn as the screen
draws them, to look at the art in place and to check the stage cuts (occluders and ways) by drawing them back.

usage: python3 -B stage_look.py [--final DIR] [--staging staging.json] [--cuts cuts.json] [--out DIR] [--width 1440]
                                [--case ID ...] [--pose STEP=POSE ...] [--outline] [--sheet NAME]

Reads the finals' manifest.json (canvases, baselines, anchors, heights; the backgrounds' occluders and ways unless
--cuts gives a JSON of key -> {occluders, ways}) and staging.json (staging.ts, from content). For each picture a case
shows, and each beat on it whose people differ, writes <out>/<case>.<n>.png at --width:

- the plate whole, flipped for a reverse shot (polygons with it);
- the bystanders at their marks and the waiting figures at theirs, a step upstage (yard-screen shared/layout/stand.ts:
  feet raised by UPSTAGE = 0.15 x 0.42 plus the mark's lift, drawn at 1 - up / 0.42, never under 0.3);
- a wave that comes in by a way: its figures in the way at the way's mark, a fifth of their value with a thin yellow
  rim, clipped to the way's polygon (ui-v2 D12);
- the occluders' plate pixels pasted back over those upstage figures (ui-v2 D15);
- the detective at the beat's first step mark in its pose (--pose STEP=POSE overrides, such as calm_her=lips.left),
  and the case's first wave at the enemy slots 0.62, 0.77, 0.92;
- with --outline, the occluders outlined in yellow and the ways in cyan; with --fit, a way's figures stand on its
  opening's bottom, fitted to its height (the look's rule, not the screen's: the screen places them).

Top-up 3 (2026-12-05): --step KEY stands the detective at that step's mark and pose instead of the beat's first (only
the beats that have it are drawn); --enemies a,b,c draws those characters at the slots in place of the case's first
wave (a Debtor figure, debtors.ts, by its id), at --enemy-x x,y,z when given.

--sheet NAME also writes <out>/NAME.png, every image in a column at half width.
"""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
RUNS = HERE.parents[1]
FEET, HEAD = 0.82, 0.40
DEPTH = FEET - HEAD
UPSTAGE = 0.15 * DEPTH
MIN_SCALE = 0.3
ENEMY_X = (0.62, 0.77, 0.92)
YELLOW = (255, 214, 0, 255)


def final(d, stem):
    for ext in ("webp", "png"):
        p = Path(d) / f"{stem}.{ext}"
        if p.exists():
            return p
    return None


def poly_px(poly, w, h, mirror):
    return [((1 - x) if mirror else x) * w for x, _ in poly], [y * h for _, y in poly]


def mask_of(polys, w, h, mirror):
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    for p in polys:
        xs, ys = poly_px(p, w, h, mirror)
        d.polygon(list(zip(xs, ys)), fill=255)
    return m


class Stage:
    def __init__(self, final_dir, width, cuts):
        self.dir = Path(final_dir)
        self.man = json.loads((self.dir / "manifest.json").read_text())
        self.ppu = self.man["stage"]["spritePxPerUnit"]
        self.W = width
        self.H = round(width * 941 / 1672)
        self.cuts = cuts if cuts is not None else {k: b for k, b in self.man["backgrounds"].items()}

    def sprite(self, stem, entry, scale):
        f = final(self.dir, stem)
        if f is None:
            return None
        k = self.H / self.ppu * scale
        with Image.open(f) as im:
            sp = im.convert("RGBA").resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        return sp, entry["anchor"] * k, entry["baseline"] * k

    def place(self, layer, stem, entry, x, feet, scale):
        s = self.sprite(stem, entry, scale)
        if s is None:
            return False
        sp, ax, by = s
        layer.alpha_composite(sp, (round(x * self.W - ax), round(feet * self.H - by)))
        return True

    def upstage(self, lift):
        up = lift + UPSTAGE
        return FEET - up, max(MIN_SCALE, 1 - up / DEPTH)


def render(st, case, pic, beat, people, args):
    W, H = st.W, st.H
    f = final(st.dir, pic["plate"].replace("/", "."))
    with Image.open(f) as im:
        plate = im.convert("RGBA").resize((W, H), Image.LANCZOS)
    mirror = pic["mirror"]
    if mirror:
        plate = plate.transpose(Image.FLIP_LEFT_RIGHT)
    cut = st.cuts.get(pic["plate"], {})
    occ = cut.get("occluders", []) or []
    ways = cut.get("ways", {}) or {}
    canvas = plate.copy()
    up = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    chars, ppl = st.man["characters"], st.man["people"]
    # Bystanders, then waiting figures, a step upstage.
    for p in people:
        feet, scale = st.upstage(p["lift"])
        e = ppl.get(p["who"])
        if e is not None:
            st.place(up, f"person.{p['who']}", e, p["x"], feet, scale)
    for w in case["waiting"]:
        if w["via"] is not None:
            continue
        feet, scale = st.upstage(w["lift"])
        for i, en in enumerate(w["enemies"]):
            e = chars.get(en)
            if e is not None:
                st.place(up, f"char.{e.get('shows', en)}.idle", e, w["x"] + 0.05 * i, feet, scale)
    # Figures in a way while their tell shows: a fifth of their value, a thin yellow rim, clipped to the opening.
    for v in case["vias"]:
        way = next((x for x in pic["ways"] if x["id"] == v["via"]), None)
        poly = ways.get(v["via"])
        if way is None or poly is None:
            continue
        m = v["waits"] or way
        feet, scale = st.upstage(m["lift"])
        if args.fit:
            # The look's rule, not the screen's: the figures stand on the opening's bottom and fit its height.
            xs, ys = poly_px(poly, 1, 1, False)
            feet = max(ys) - 0.005
            tallest = max((chars[en]["height"] for en in v["enemies"] if en in chars), default=DEPTH)
            scale = min(scale, 0.95 * (max(ys) - min(ys)) / tallest)
        fig = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        for i, en in enumerate(v["enemies"]):
            e = chars.get(en)
            if e is not None:
                st.place(fig, f"char.{e.get('shows', en)}.idle", e, m["x"] + 0.03 * i, feet, scale)
        a = fig.getchannel("A")
        rim = Image.new("RGBA", (W, H), YELLOW)
        rim.putalpha(a.filter(ImageFilter.MaxFilter(5)))
        dark = Image.merge("RGBA", [c.point(lambda v: v // 5) for c in fig.split()[:3]] + [a])
        rim.alpha_composite(dark)
        clip = mask_of([poly], W, H, mirror)
        rim.putalpha(ImageChops.multiply(rim.getchannel("A"), clip))
        up.alpha_composite(rim)
    canvas.alpha_composite(up)
    if occ:
        m = mask_of(occ, W, H, mirror)
        canvas.paste(plate, (0, 0), m)
    # The fight line: the detective at the beat's first step, the first wave at the enemy slots.
    steps = [s for s in pic["steps"] if s["beat"] == beat and (args.step is None or s["key"] == args.step)]
    if steps:
        s = steps[0]
        pose = args.pose.get(s["key"], s["pose"])
        st.place(canvas, f"char.augie.{pose}", chars["augie"], s["x"], FEET - s["lift"], max(MIN_SCALE, 1 - s["lift"] / DEPTH))
    for en, x in zip(args.enemies or case["enemies"], args.enemy_x or ENEMY_X):
        e = chars.get(en)
        if e is not None:
            st.place(canvas, f"char.{e.get('shows', en)}.idle", e, x, FEET, 1)
    d = ImageDraw.Draw(canvas)
    if args.outline:
        for p in occ:
            xs, ys = poly_px(p, W, H, mirror)
            d.line(list(zip(xs, ys)) + [(xs[0], ys[0])], fill=YELLOW, width=2)
        for p in ways.values():
            xs, ys = poly_px(p, W, H, mirror)
            d.line(list(zip(xs, ys)) + [(xs[0], ys[0])], fill=(0, 230, 255, 255), width=2)
        # Each way's spot (content's Mark: x of the picture as shown, lift above the feet line), a cyan cross.
        for w in pic["ways"]:
            x, y = w["x"] * W, (FEET - w["lift"]) * H
            d.line((x - 8, y, x + 8, y), fill=(0, 230, 255, 255), width=2)
            d.line((x, y - 8, x, y + 8), fill=(0, 230, 255, 255), width=2)
            d.text((x + 6, y + 4), w["id"], fill=(0, 230, 255, 255))
    label = f"{case['case']}  beat {beat}{'  (reverse shot)' if mirror else ''}"
    d.rectangle((0, 0, 9 * len(label) + 12, 20), fill=(0, 0, 0, 255))
    d.text((6, 4), label, fill=(255, 255, 255, 255))
    return canvas.convert("RGB")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--final", default=str(RUNS / "final" / "B"))
    ap.add_argument("--staging", default=str(HERE / "staging.json"))
    ap.add_argument("--cuts")
    ap.add_argument("--out", required=True)
    ap.add_argument("--width", type=int, default=1440)
    ap.add_argument("--case", nargs="*")
    ap.add_argument("--pose", nargs="*", default=[])
    ap.add_argument("--outline", action="store_true")
    ap.add_argument("--fit", action="store_true", help="stand a way's figures on its opening's bottom, fitted to its height (the look's rule)")
    ap.add_argument("--sheet")
    ap.add_argument("--step")
    ap.add_argument("--enemies", type=lambda v: v.split(","))
    ap.add_argument("--enemy-x", type=lambda v: [float(x) for x in v.split(",")])
    a = ap.parse_args()
    a.pose = dict(p.split("=", 1) for p in a.pose)
    cuts = json.loads(Path(a.cuts).read_text()) if a.cuts else None
    st = Stage(a.final, a.width, cuts)
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    made = []
    for case in json.loads(Path(a.staging).read_text()):
        if a.case and case["case"] not in a.case:
            continue
        n = 0
        for pic in case["pictures"]:
            seen = set()
            for beat in pic["beats"]:
                if a.step is not None and not any(s["beat"] == beat and s["key"] == a.step for s in pic["steps"]):
                    continue
                people = [p for p in pic["people"] if p["beat"] == beat]
                sig = json.dumps(people) + json.dumps([s for s in pic["steps"] if s["beat"] == beat][:1])
                if sig in seen:
                    continue
                seen.add(sig)
                n += 1
                p = out / f"{case['case']}.{n}.png"
                render(st, case, pic, beat, people, a).save(p)
                made.append(p)
    if a.sheet and made:
        ims = [Image.open(p) for p in made]
        w = a.width // 2
        h = round(w * 941 / 1672)
        sheet = Image.new("RGB", (w, h * len(ims)))
        for i, im in enumerate(ims):
            sheet.paste(im.resize((w, h), Image.LANCZOS), (0, i * h))
        sheet.save(out / f"{a.sheet}.png")
    print(json.dumps({"out": str(out), "images": len(made)}))


if __name__ == "__main__":
    main()
