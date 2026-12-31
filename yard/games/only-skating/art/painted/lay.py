#!/usr/bin/env python3
"""Lays the painted sheets into the game: whoever has his first sheet stands so in every fight from then on, and a place
that has its pictures is painted. What is not there yet stays as it was (client/skin/cutouts/fight.ts).

  python3 lay.py RAW [--look DIR]

Of one who is like another ("like"), people.json may say which of his own poses are not taken ("drop").

RAW holds what orders.py ordered, by its names: KEY-1.png, KEY-2.png ... of a figure (people.json: which poses each sheet has),
PLACE.png of a place and rides-GROUP.png of what she rides in three of them, moves-GROUP.png of the things that move there (places.json).

Written: one picture a figure, the places' pictures, the figure small for the map and his head for a sign (all in
art-runs/yard-only-skating/final/vigil/cutouts), client/skin/cutouts/sheets.ts, which says where everything lies, and client/painted-spans.ts.
plan.json has the few that were laid by hand, by the same rules as cut.py's plans.

Of a figure people.json may say: "self" how much of the height of its first pose is himself, where he holds something over
his head; "head" [x, y, side] of the square his head is in, in shares of that pose's height from its upper left; and "top" how high he is with what he holds up as he waits, where that is over his head; of a
sheet "size", how much larger it is drawn than the first; "right" that his feet are so far from the right edge of every pose, in
heights of the first: whatever he sits in stays where it is. Of a place places.json may say "tone", how much of its light the far
picture keeps, where whoever stands before it looks like what is painted there. Whether she is found before it is measured (lane.py).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from cut import bleed, cuts
import lane

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
OUT = ROOT / "art-runs/yard-only-skating/final/vigil/cutouts"
TS = ROOT / "yard/games/only-skating/client/skin/cutouts/sheets.ts"
SPANS = ROOT / "yard/games/only-skating/client/painted-spans.ts"


def saved(im, name, q=86):
    OUT.joinpath(name).parent.mkdir(parents=True, exist_ok=True)
    im.save(OUT / f"{name}.webp", quality=q, method=5, alpha_quality=95, exact=im.mode == "RGBA")


def ground(im, key, known=None):
    """The ground of a place, cut to what is in it, and where in it the ledge she rides and the floor below it lie, px."""
    a = np.asarray(im.convert("RGBA")).copy(); a[..., 3] = np.where(a[..., 3] < 24, 0, a[..., 3])
    solid = a[..., 3] > 128; h, w = solid.shape
    # The upper edge of each column, where there is ground under it all the way down.
    top = np.where(solid.any(0), solid.argmax(0), h)
    mode = lambda part: int(np.bincount(part[part < h]).argmax())
    ledge, floor = mode(top[int(w * .04):int(w * .4)]), mode(top[int(w * .68):int(w * .97)])
    if known: ledge, floor = known
    mid = (ledge + floor) / 2
    near = lambda line: np.where(np.abs(top - line) <= max(5, h * .009))[0]
    on, off = near(ledge), near(floor)
    ends = int(on[on < off.max()].max()); toe = int(off[off > ends].min())
    y0 = max(0, int(min(top.min(), ledge)))
    saved(Image.fromarray(bleed(a[y0:])), f"place.{key}-ground", 88)
    return {"wide": w, "high": h - y0, "ledge": ledge - y0, "floor": floor - y0, "ends": ends, "toe": toe}


def edge_of(a, given=None):
    """The row of a place's picture on which its ground begins: the uppermost of the strong level edges round its middle, or as places.json says ("edge", in shares)."""
    h = a.shape[0]
    if given: return round(given * h)
    grey = a[..., :3].astype(float).mean(-1); d = np.abs(np.median(grey[1:] - grey[:-1], axis=1)); lo, hi = int(h * .42), int(h * .72)
    return lo + int(np.where(d[lo:hi] >= .35 * d[lo:hi].max())[0][0])


#: The ground of a place put together: where its floor lies, and how much higher what she rides is, px of a picture 1536 wide.
FLOOR, STEP = 560, 118


def together(raw, places, key):
    """
    A place out of its one picture: everything behind its edge is what is far, the edge itself with what is below it is the floor,
    and what she rides there is a row of the sheet "rides-<group>" (places.json "rides"). Another hour of a place has the row of that place, in its own light.
    """
    p = places["places"][key]; base = p.get("of", key); group = next((g for g, all_ in places["rides"].items() if base in all_), None)
    sheet = raw / f"rides-{group}.png"
    if not (raw / f"{key}.png").exists(): return None
    im = np.asarray(Image.open(raw / f"{key}.png").convert("RGB")).copy(); h, w = im.shape[:2]; at = edge_of(im, p.get("edge"))
    # What is far: with its edge on the middle line, a hair under the floor's own, so that the ground in front hides it.
    far = np.concatenate([im[at - h // 2 - 4:], np.repeat(im[-1:], max(0, at - h // 2 - 4), 0)])[:h] if at > h // 2 + 4 else im
    out = np.zeros((h, w, 4), "uint8"); strip = im[at:at + h - FLOOR]; out[FLOOR:FLOOR + len(strip), :, :3] = strip; out[FLOOR:FLOOR + len(strip), :, 3] = 255
    if FLOOR + len(strip) < h: out[FLOOR + len(strip):, :, :3] = strip[-1:]; out[FLOOR + len(strip):, :, 3] = 255
    if not sheet.exists() or places["places"][base].get("plain"):
        # What she rides is not painted yet, or was painted sloping: a block of the same ground, one step higher.
        high = FLOOR - STEP; long = int(w * .52); out[high:FLOOR + 6, :long, :3] = im[at:at + STEP + 6, :long]; out[high:FLOOR + 6, :long, 3] = 255
        side = np.linspace(1, .35, 26)[None, :, None]; out[high:FLOOR + 6, long - 26:long, :3] = (out[high:FLOOR + 6, long - 26:long, :3] * side).astype("uint8")
        return Image.fromarray(far), Image.fromarray(out), (high, FLOOR)
    row = cuts(Image.open(sheet).convert("RGBA"), len(places["rides"][group]), len(places["rides"][group]))[places["rides"][group].index(base)]
    x0, y0, x1, y1, mask = row; piece = np.asarray(Image.open(sheet).convert("RGBA")).copy(); piece[..., 3] = np.where(mask, piece[..., 3], 0); piece = piece[y0:y1, x0 + round((x1 - x0) * places["places"][base].get("from", 0)):x1]
    # Its level upper edge is what she rides; what is below the floor's edge is behind it.
    solid = piece[..., 3] > 128; tops = np.where(solid.any(0), solid.argmax(0), 9999); level = int(np.bincount(tops[tops < 9999][: int(len(tops) * .7)]).argmax())
    k = (STEP + 8) / (piece.shape[0] - level); size = (round(piece.shape[1] * k * p.get("longer", 1)), round(piece.shape[0] * k)); small = Image.fromarray(bleed(piece)).resize(size, Image.LANCZOS)
    if "of" in p:
        mean = lambda q: np.asarray(Image.open(q).convert("RGB")).astype(float)[at:at + 40].mean((0, 1)) + 4
        light = np.clip(mean(raw / f"{key}.png") / mean(raw / f"{base}.png"), .3, 1.6); b = np.asarray(small).astype(float); b[..., :3] = np.clip(b[..., :3] * light, 0, 255); small = Image.fromarray(b.astype("uint8"))
    # Under it the floor is in its shade.
    shade = np.linspace(.45, 1, 26)[:, None, None]; end = min(w, size[0]); out[FLOOR:FLOOR + 26, :end, :3] = (out[FLOOR:FLOOR + 26, :end, :3] * shade).astype("uint8")
    # Of a long one the end is what counts: the floor begins well before the picture ends.
    canvas = Image.fromarray(out); cut = max(round(size[0] * .02), size[0] - round(w * .72)); canvas.alpha_composite(small.crop((cut, 0, min(size[0], cut + w), size[1])), (0, (up := max(0, FLOOR + 8 - size[1]))))
    # The floor's own edge stands before the foot of it.
    lip = out[FLOOR + 5:FLOOR + 40]; canvas.paste(Image.fromarray(lip), (0, FLOOR + 5))
    return Image.fromarray(far), canvas, (up + round(level * k), FLOOR)


def main():
    raw = Path(sys.argv[1]).resolve(); look = sys.argv[sys.argv.index("--look") + 1] if "--look" in sys.argv else None
    people, places, plan = (json.loads((HERE / f"{n}.json").read_text()) for n in ("people", "places", "plan"))
    figures = {}; feet = json.loads((HERE / "feet.json").read_text()) if (HERE / "feet.json").exists() else {}
    for name, fig in plan["figures"].items():
        # The sheets that are not here any more are in the game already: those stay as sheets.ts has them.
        figures[name] = {**fig, "sheets": [{**s, "file": str(raw / Path(s["file"]).name if (raw / Path(s["file"]).name).exists() else raw.parent.parent / s["file"])} for s in fig["sheets"]]}
    small = []; tall_of = lambda f, s: (lambda c: c[3] - c[1])(cuts(Image.open(f).convert("RGBA"), len(s["poses"]), 2 if len(s["poses"]) > 3 else 1)[0])
    def another(key, p):
        """One who is like another: as he himself stands, does his own and lies, and in every other pose as the one he is like, as large."""
        own, base = raw / f"{key}-1.png", people[p["like"]]; hand = plan["figures"].get(p["like"])
        theirs = [dict(s) for s in figures[p["like"]]["sheets"]] if hand else [{"file": str(raw / f"{p['like']}-{n + 1}.png"), "poses": list(s["poses"]), "rows": 2 if len(s["poses"]) > 3 else 1, **{q: s[q] for q in ("size", "foot") if q in s}} for n, s in enumerate(base["sheets"])]; theirs = [s for s in theirs if Path(s["file"]).exists()]
        if not own.exists() or not theirs: return
        mine = {**p["sheets"][0], "poses": [q for q in p["sheets"][0]["poses"]]}; drop = p.get("drop", []); had = set(mine["poses"]) - set(drop); k = p.get("as_tall", 1) * tall_of(theirs[0]["file"], theirs[0]) / tall_of(own, mine)
        # Whatever else is painted of himself.
        more = [{"file": str(raw / f"{key}-{n}.png"), "rows": 1, **{q: s[q] for q in ("poses", "size", "foot") if q in s}} for n, s in enumerate(p["sheets"][1:], 2) if (raw / f"{key}-{n}.png").exists()]; had |= {q for s in more for q in s["poses"]}
        for s in theirs: s["size"] = s.get("size", 1) * k; s["poses"] = [None if q in had else q for q in s["poses"]]; s["foot"] = {q: v for q, v in s.get("foot", {}).items() if q not in had}
        figures[key] = {"unit": round(tall_of(own, mine) * p.get("self", 1)), "sheets": [{"file": str(own), "poses": [None if q in drop else q for q in mine["poses"]], "rows": 1, **({"foot": mine["foot"]} if "foot" in mine else {})}, *more, *[s for s in theirs if any(s["poses"])]]}
        small.append((key, p, own, cuts(Image.open(own).convert("RGBA"), len(mine["poses"]), 1)[0]))
    for key, p in people.items():
        if "like" in p and key not in plan["not"]: another(key, p); continue
        # Only his first sheet is waited for: until another is there its poses are the ones nearest to them (foes.ts `show`).
        have = [n for n in range(len(p["sheets"])) if (raw / f"{key}-{n + 1}.png").exists()]
        if key not in figures and 0 not in have: continue
        files = [raw / f"{key}-{n + 1}.png" for n in have]; p = {**p, "sheets": [p["sheets"][n] for n in have]}
        if key in figures or key in plan["not"] or "like" in p: continue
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
        # The first ones have a picture of what is far and one of their ground; all others are put together out of the one.
        two = (Image.open(far), Image.open(near)) if far.exists() and near.exists() else together(raw, places, key)
        if two is None: continue
        if near.exists(): two = (two[0], Image.open(near))  # and where its lines lie is read off it
        im = two[0].convert("RGB"); hero, floor = lane.levels(key); tone = places["places"][key].get("tone", places["places"].get(places["places"][key].get("of"), {}).get("tone"))
        if tone: im = Image.fromarray((np.asarray(im) * np.array(tone)).astype("uint8"))
        # Where a wall is of the same iron as whoever stands before it, it lies further off.
        soft = places["places"][key].get("soft", places["places"].get(places["places"][key].get("of"), {}).get("soft"))
        if soft: im = im.filter(ImageFilter.GaussianBlur(soft))
        im = lane.calms(im, hero, floor, she); finds.append(lane.told(key, lane.seen(im, hero, floor, she))[1])
        saved(im, f"place.{key}-far", 84); grounds[key] = ground(two[1], key, *two[2:])
    # Those of the plan as well, by whose names they go; one in another's clothes has that one's.
    for key, name in plan["small"].items():
        s = figures[name]["sheets"][0]; f = Path(s["file"]); small.append((key, people.get(name, {}), f, cuts(Image.open(f).convert("RGBA"), len(s["poses"]), s.get("rows", 1))[0]))
    # Whoever stands ready is on the map as he is painted, and his head on a sign.
    for key, p, f, (x0, y0, x1, y1, mask) in small:
        a = np.asarray(Image.open(f).convert("RGBA")).copy(); a[..., 3] = np.where(mask, a[..., 3], 0); one = Image.fromarray(bleed(a[y0:y1, x0:x1])); h = one.height
        x, y, side = p.get("head", (max(0, (one.width / h - .5) / 2), 0, .5)); head = Image.new("RGBA", (round(side * h),) * 2); head.paste(one, (-round(x * h), -round(y * h)))
        one.thumbnail((480, 480), Image.LANCZOS); saved(one, f"small/foe.{key}", 84); saved(head.resize((160, 160), Image.LANCZOS), f"small/sign.{key}", 84)
    # Whose base was taken away stands where its middle was (feet.json: across the sheet, px).
    for fig in figures.values():
        for s in fig["sheets"]:
            at = feet.get(Path(s["file"]).stem)
            if at: s["foot"] = {**s.get("foot", {}), **{q: [(at[q] - c[0]) / (c[2] - c[0]), 1] for q, c in zip(s["poses"], cuts(Image.open(s["file"]).convert("RGBA"), len(s["poses"]), s.get("rows", 1))) if q in at}}
    job = HERE / ".laying.json"; job.write_text(json.dumps({**{k: v for k, v in plan.items() if k == "quality"}, "out": str(OUT), "ts": str(TS), "figures": figures}))
    try: subprocess.run([sys.executable, str(HERE / "cut.py"), str(job), *(["--look", look] if look else [])], check=True)
    finally: job.unlink()
    rows = [f"  {json.dumps(k)}: {{ {', '.join(f'{n}: {v}' for n, v in g.items())} }}," for k, g in grounds.items()]
    with TS.open("a") as t:
        t.write("\n/** The painted places: how large each one's ground is, px, and where in it the ledge she rides and the floor before it lie, where the ledge ends and where the floor begins. */\nexport type Ground = { readonly wide: number; readonly high: number; readonly ledge: number; readonly floor: number; readonly ends: number; readonly toe: number };\nexport const GROUNDS: Readonly<Record<string, Ground>> = {\n" + "\n".join(rows) + "\n};\n")
    import marks
    with TS.open("a") as t: t.write(marks.main(raw, OUT))
    # A thing with a joint is two of its own cut ("parts" in places.json): of each, its box within the thing's and the point it turns about, px.
    import re
    for group, m in places["moves"].items():
        for name, parts in m.get("parts", {}).items():
            def split(got):
                x, y, *_ = (float(v) for v in got[2].split(",")); return got[0] + ", ".join([got[1]] + [f'"{q}": [{x + b[0]:g}, {y + b[1]:g}, {b[2]}, {b[3]}, {b[4]}, {b[5]}, 0, 0]' for q, b in parts.items()])
            TS.write_text(re.sub(rf'(  "moves-{group}": .*?)("{name}": \[([^\]]*)\])', lambda g: split((g[1], g[2], g[3])), TS.read_text()))
    # What ground each foe takes as he stands painted, for the page, which lays them out before the stage is there.
    laid = {k: [float(v) for v in c.split(",")] + [float(u)] for k, u, c in re.findall(r'"([\w-]+)": \{ wide: \d+, high: \d+, unit: ([\d.]+), cuts: \{.*?"stands": \[([^\]]*)\]', TS.read_text())}; foes = {k for k, *_ in small} | {"brother"}
    span = lambda c, k: f"{{ left: {c[4] / c[-1] / .92:.2f}, right: {(c[2] - c[4]) / c[-1] / .92:.2f}, top: {max(people.get(k, {}).get('top', 0), c[5] / c[-1]) / .92:.2f} }}"
    SPANS.write_text("// Written by art/painted/lay.py: do not edit. How far each painted foe reaches to both sides of his feet, in shares of the height a\n// figure is built in, and how high he is as he stands, what he holds over his head with him, in the same.\nexport const PAINTED: Readonly<Partial<Record<string, { readonly left: number; readonly right: number; readonly top: number }>>> = {\n" + "".join(f"  {k}: {span(c, k)},\n" for k, c in laid.items() if k in foes) + "  // She herself.\n  player: { left: 0.5, right: 0.5, top: 1 },\n};\n")
    print("\n".join(finds))
    print("places:", ", ".join(grounds) or "none", "| people:", ", ".join(k for k, *_ in small) or "none")


if __name__ == "__main__": main()
