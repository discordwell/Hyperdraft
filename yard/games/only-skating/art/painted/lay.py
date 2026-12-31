#!/usr/bin/env python3
"""Lays the painted sheets into the game: whoever has all his sheets can stand in a painted fight from then on, and a place
that has its pictures is painted. What is not there yet stays as it was (client/skin/cutouts/fight.ts).

  python3 lay.py RAW [--look DIR]

RAW holds what orders.py ordered, by its names: KEY-1.png, KEY-2.png ... of a figure (people.json: which poses each sheet has),
PLACE-far.png and PLACE-ground.png of a place, moves-GROUP.png of the things that move there (places.json).

Written: one picture a figure, the places' pictures, the figure small for the map and his head for a sign (all in
art-runs/yard-only-skating/final/vigil/cutouts), and client/skin/cutouts/sheets.ts, which says where everything lies.
plan.json has the few that were laid by hand, by the same rules as cut.py's plans.

Of a figure people.json may say: "self" how much of the height of its first pose is himself, where he holds something over
his head; "head" [x, y, side] of the square his head is in, in shares of that pose's height from its upper left; and of a
sheet "size", how much larger it is drawn than the first; "right" that his feet are so far from the right edge of every pose, in
heights of the first: whatever he sits in stays where it is. Of a place places.json may say "tone", how much of its light the far
picture keeps, where whoever stands before it looks like what is painted there. Whether she is found before it is measured (lane.py).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
from cut import bleed, cuts
import lane

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
OUT = ROOT / "art-runs/yard-only-skating/final/vigil/cutouts"
TS = ROOT / "yard/games/only-skating/client/skin/cutouts/sheets.ts"


def saved(im, name, q=86):
    OUT.joinpath(name).parent.mkdir(parents=True, exist_ok=True)
    im.save(OUT / f"{name}.webp", quality=q, method=5, alpha_quality=95, exact=im.mode == "RGBA")


def ground(raw, key):
    """The ground of a place, cut to what is in it, and where in it the ledge she rides and the floor below it lie, px."""
    im = Image.open(raw).convert("RGBA"); a = np.asarray(im).copy(); a[..., 3] = np.where(a[..., 3] < 24, 0, a[..., 3])
    solid = a[..., 3] > 128; h, w = solid.shape
    # The upper edge of each column, where there is ground under it all the way down.
    top = np.where(solid.any(0), solid.argmax(0), h)
    mode = lambda part: int(np.bincount(part[part < h]).argmax())
    ledge, floor = mode(top[int(w * .04):int(w * .4)]), mode(top[int(w * .68):int(w * .97)])
    mid = (ledge + floor) / 2
    near = lambda line: np.where(np.abs(top - line) <= max(5, h * .009))[0]
    on, off = near(ledge), near(floor)
    ends = int(on[on < off.max()].max()); toe = int(off[off > ends].min())
    y0 = max(0, int(min(top.min(), ledge)))
    saved(Image.fromarray(bleed(a[y0:])), f"place.{key}-ground", 88)
    return {"wide": w, "high": h - y0, "ledge": ledge - y0, "floor": floor - y0, "ends": ends, "toe": toe}


def main():
    raw = Path(sys.argv[1]).resolve(); look = sys.argv[sys.argv.index("--look") + 1] if "--look" in sys.argv else None
    people, places, plan = (json.loads((HERE / f"{n}.json").read_text()) for n in ("people", "places", "plan"))
    figures = {}
    for name, fig in plan["figures"].items():
        # The sheets that are not here any more are in the game already: those stay as sheets.ts has them.
        figures[name] = {**fig, "sheets": [{**s, "file": str(raw / Path(s["file"]).name if (raw / Path(s["file"]).name).exists() else raw.parent.parent / s["file"])} for s in fig["sheets"]]}
    small = []
    for key, p in people.items():
        files = [raw / f"{key}-{n + 1}.png" for n in range(len(p["sheets"]))]
        if key in figures or key in plan["not"] or "like" in p or not all(f.exists() for f in files): continue
        sheets = []
        for f, s in zip(files, p["sheets"]):
            n = len(s["poses"]); sheets.append({"file": str(f), "poses": list(s["poses"]), "rows": 2 if n > 3 else 1, **({"size": s["size"]} if "size" in s else {}), **({"foot": s["foot"]} if "foot" in s else {})})
        got = [cuts(Image.open(s["file"]).convert("RGBA"), len(s["poses"]), s["rows"]) for s in sheets]; first = got[0][0]; tall = first[3] - first[1]
        # What he stands on or in is at his right in every pose, and is not to move when he does.
        if "right" in p:
            for s, all_ in zip(sheets, got): s["foot"] = {**{q: [1 - p["right"] * tall * s.get("size", 1) / (c[2] - c[0]), 1] for q, c in zip(s["poses"], all_)}, **s.get("foot", {})}
        figures[key] = {"unit": round((first[3] - first[1]) * p.get("self", 1)), "sheets": sheets}
        small.append((key, p, files[0], first))
    for group, m in places["moves"].items():
        f = raw / f"moves-{group}.png"
        if "names" in m and f.exists(): figures[f"moves-{group}"] = {"unit": 1, "sheets": [{"file": str(f), "poses": m["names"], "rows": m.get("cut", 1), "foot": m.get("foot", {})}]}
    grounds = {}; finds = []; she = lane.her()
    for key in places["places"]:
        far, near = raw / f"{key}-far.png", raw / f"{key}-ground.png"
        if not (far.exists() and near.exists()): continue
        im = Image.open(far).convert("RGB"); hero, floor = lane.levels(key); tone = places["places"][key].get("tone")
        if tone: im = Image.fromarray((np.asarray(im) * np.array(tone)).astype("uint8"))
        im = lane.calms(im, hero, floor, she); finds.append(lane.told(key, lane.seen(im, hero, floor, she))[1])
        saved(im, f"place.{key}-far", 84); grounds[key] = ground(near, key)
    # Those of the plan as well, by whose names they go; one in another's clothes has that one's.
    for key, name in plan["small"].items():
        s = figures[name]["sheets"][0]; f = Path(s["file"]); small.append((key, people.get(name, {}), f, cuts(Image.open(f).convert("RGBA"), len(s["poses"]), s.get("rows", 1))[0]))
    # Whoever stands ready is on the map as he is painted, and his head on a sign.
    for key, p, f, (x0, y0, x1, y1, mask) in small:
        a = np.asarray(Image.open(f).convert("RGBA")).copy(); a[..., 3] = np.where(mask, a[..., 3], 0); one = Image.fromarray(bleed(a[y0:y1, x0:x1])); h = one.height
        x, y, side = p.get("head", (max(0, (one.width / h - .5) / 2), 0, .5)); head = Image.new("RGBA", (round(side * h),) * 2); head.paste(one, (-round(x * h), -round(y * h)))
        one.thumbnail((480, 480), Image.LANCZOS); saved(one, f"small/foe.{key}", 84); saved(head.resize((160, 160), Image.LANCZOS), f"small/sign.{key}", 84)
    job = HERE / ".laying.json"; job.write_text(json.dumps({**{k: v for k, v in plan.items() if k == "quality"}, "out": str(OUT), "ts": str(TS), "figures": figures}))
    try: subprocess.run([sys.executable, str(HERE / "cut.py"), str(job), *(["--look", look] if look else [])], check=True)
    finally: job.unlink()
    rows = [f"  {json.dumps(k)}: {{ {', '.join(f'{n}: {v}' for n, v in g.items())} }}," for k, g in grounds.items()]
    with TS.open("a") as t:
        t.write("\n/** The painted places: how large each one's ground is, px, and where in it the ledge she rides and the floor before it lie, where the ledge ends and where the floor begins. */\nexport type Ground = { readonly wide: number; readonly high: number; readonly ledge: number; readonly floor: number; readonly ends: number; readonly toe: number };\nexport const GROUNDS: Readonly<Record<string, Ground>> = {\n" + "\n".join(rows) + "\n};\n")
    print("\n".join(finds))
    print("places:", ", ".join(grounds) or "none", "| people:", ", ".join(k for k, *_ in small) or "none")


if __name__ == "__main__": main()
