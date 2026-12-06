#!/usr/bin/env python3
"""Art-acts (2026-12-05): contact sheets of Acts 2 and 3's finals, per act, drawn as the stage draws them.

usage: python3 -B acts_sheets.py STAGING.json        (STAGING: acts.ts ACT_CASES as JSON, from acts_staging.ts)

Reads final/B and its manifest.json. A sprite is drawn from its final canvas scaled by (plate height on screen /
spritePxPerUnit), its anchor on its slot and its baseline on the feet line (82%); a bystander at 85% of that, a step
upstage. Writes ../act<N>_<kind>.png:

  chars   each figure's poses on one baseline over the plate of the first case it stands in, the detective's idle
          at 0.12 for scale, a red feet line, and an onion cell (every pose at once on one anchor).
  cases   every case of the act at 960 wide: its plate with its people where the design stands them, the detective
          at 0.17 and its first three enemies at 0.62, 0.77 and 0.92.
  people  the act's people and busts on grey; with Act 3, Dot's two dresses beside her Act 1 portrait.
  panels  (Act 3) the ending panels whole and the two overlays on the plates they lie on.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
RUNS = HERE.parents[2]
FINAL = RUNS / "final" / "B"
OUT = HERE.parent
M = json.loads((FINAL / "manifest.json").read_text())
PX = M["stage"]["spritePxPerUnit"]
FEET = M["stage"]["feet"]
STAGING = json.loads(Path(sys.argv[1]).read_text())
FIG = {2: "bootlegger torpedo sandhog picket_captain flatfoot precinct_dick bouncer bookkeeper coyle gus benny dunne".split(),
       3: "lamplighter masked_guest usher hollow_man guest_from_below pale_crawler ashworth vail penhallow hale".split()}
PEOPLE = {2: ["dot", "rosa", "chairman", "inspector", "men_in_the_forms"], 3: ["hale", "dot_league", "foreman"]}
BUSTS = {2: ["ostrow", "chairman", "shift_boss"], 3: []}
PANELS = ["ledger", "doorstep_home", "doorstep_shut", "last_image", "last_image_alone"]


def final(stem):
    for e in ("webp", "png"):
        p = FINAL / f"{stem}.{e}"
        if p.exists():
            return Image.open(p).convert("RGBA")
    return None


def plate(key, w):
    im = final(key.replace("/", "."))
    if im is None:
        im = Image.new("RGBA", (1672, 941), (40, 40, 40, 255))
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def sprite(kind, cid, pose=None):
    """(image, anchor, baseline) of a character pose or a person, from the manifest."""
    if kind == "char":
        e = M["characters"].get(cid)
        im = final(f"char.{cid}.{pose}")
    else:
        e = M["people"].get(cid)
        im = final(f"person.{cid}")
    return (None, 0, 0) if e is None or im is None else (im, e["anchor"], e["baseline"])


def stand(canvas, kind, cid, pose, x, scale=1.0, up=0.0, alpha=1.0):
    im, anchor, base = sprite(kind, cid, pose)
    if im is None:
        return
    H, W = canvas.height, canvas.width
    k = H / PX * scale
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    if alpha < 1:
        im.putalpha(im.getchannel("A").point(lambda a: int(a * alpha)))
    canvas.alpha_composite(im, (round(x * W - anchor * k), round((FEET - up) * H - base * k)))


def cases(act, w=960):
    tiles = []
    for cid, c in STAGING.items():
        if c["act"] != act:
            continue
        cv = plate(c["plate"], w)
        for p in c["people"]:
            up = 0.15 * 0.42 + p.get("lift", 0) * 0.42
            k = max(0.3, 1 - up / 0.42)
            if p.get("enemy"):
                stand(cv, "char", p["id"], "idle", p["x"], 0.85 * k, up)
            else:
                stand(cv, "person", p["id"], None, p["x"], 0.85 * k, up)
        stand(cv, "char", "augie", "idle", 0.17)
        for i, e in enumerate(c["enemies"][:3]):
            stand(cv, "char", e, "idle", (0.62, 0.77, 0.92)[i])
        ImageDraw.Draw(cv).text((8, 8), cid, fill=(255, 255, 255, 255))
        tiles.append(cv)
    grid(tiles, 2, OUT / f"act{act}_cases.png")


def chars(act, w=1440):
    rows = []
    for cid in FIG[act]:
        e = M["characters"].get(cid)
        if e is None:
            continue
        poses = e["poses"]
        c = next((c for c in STAGING.values() if cid in c["enemies"] or any(p["id"] == cid for p in c["people"])), None)
        cv = plate(c["plate"] if c else f"bg/act/{act}", w)
        stand(cv, "char", "augie", "idle", 0.08)
        xs = [0.2 + 0.62 * (i + 0.5) / (len(poses) + 1) for i in range(len(poses))]
        for x, pose in zip(xs, poses):
            stand(cv, "char", cid, pose, x)
            ImageDraw.Draw(cv).text((round(x * w) - 20, round(FEET * cv.height) + 6), pose, fill=(255, 255, 255, 255))
        for pose in poses:
            stand(cv, "char", cid, pose, 0.9, alpha=0.45)
        d = ImageDraw.Draw(cv)
        d.line([(0, FEET * cv.height), (w, FEET * cv.height)], fill=(255, 0, 0, 255), width=1)
        d.text((8, 8), f"{cid}  height {e['height']}  canvas {e['canvas']}  anchor {e['anchor']}", fill=(255, 255, 255, 255))
        rows.append(cv)
    grid(rows, 1, OUT / f"act{act}_chars.png", scale=0.6)


def people(act, cell=320):
    tiles = []
    for pid in PEOPLE[act]:
        im = final(f"person.{pid}")
        if im is not None:
            tiles.append(on_grey(im, cell, f"person.{pid}"))
    for bid in BUSTS[act]:
        im = final(f"bust.{bid}")
        if im is not None:
            tiles.append(on_grey(im, cell, f"bust.{bid}"))
    if act == 3:
        for stem in ("bust.dot", "person.dot", "person.dot_league"):
            im = final(stem)
            if im is not None:
                tiles.append(on_grey(im, cell, f"Dot: {stem}"))
    grid(tiles, 4, OUT / f"act{act}_people.png")


def panels(w=800):
    tiles = [plate(f"panel/{p}", w) for p in PANELS]
    for key, way, stem in (("bg/case/the_civic_improvement_ball", "mirror", "fx.mirror_door"), ("bg/case/under_crown_hill", "mirror", "fx.mirror_door"), ("bg/case/ashworth_study", "mirror", "fx.mirror_door"), ("bg/case/under_crown_hill", "mirror", "scene.landlord")):
        cv = plate(key, w)
        poly = M["backgrounds"].get(key, {}).get("ways", {}).get(way)
        ov = final(stem)
        if poly and ov is not None:
            xs = [x * w for x, _ in poly]; ys = [y * cv.height for _, y in poly]
            bw, bh = max(xs) - min(xs), max(ys) - min(ys)
            o = ov.resize((round(bw), round(bh)), Image.LANCZOS) if stem.startswith("fx.") else ov.resize((round(bw * 1.4), round(bw * 1.4 * ov.height / ov.width)), Image.LANCZOS)
            mask = Image.new("L", cv.size, 0)
            ImageDraw.Draw(mask).polygon(list(zip(xs, ys)), fill=255)
            layer = Image.new("RGBA", cv.size, (0, 0, 0, 0))
            layer.alpha_composite(o, (round(min(xs) - (o.width - bw) / 2), round(min(ys) if stem.startswith("fx.") else max(ys) - o.height)))
            layer.putalpha(Image.composite(layer.getchannel("A"), Image.new("L", cv.size, 0), mask))
            cv.alpha_composite(layer)
        ImageDraw.Draw(cv).text((8, 8), f"{stem} on {key}", fill=(255, 255, 255, 255))
        tiles.append(cv)
    grid(tiles, 2, OUT / "act3_panels.png")


def on_grey(im, cell, label):
    im = im.copy()
    im.thumbnail((cell, cell), Image.LANCZOS)
    bg = Image.new("RGBA", (cell, cell + 18), (150, 150, 150, 255))
    bg.alpha_composite(im, ((cell - im.width) // 2, cell - im.height))
    ImageDraw.Draw(bg).text((4, cell + 3), label, fill=(0, 0, 0, 255))
    return bg


def grid(tiles, cols, out, scale=1.0):
    if not tiles:
        return
    if scale != 1.0:
        tiles = [t.resize((round(t.width * scale), round(t.height * scale)), Image.LANCZOS) for t in tiles]
    w = max(t.width for t in tiles); h = max(t.height for t in tiles)
    rows = (len(tiles) + cols - 1) // cols
    s = Image.new("RGB", (cols * w, rows * h), (30, 30, 30))
    for i, t in enumerate(tiles):
        s.paste(t.convert("RGB"), ((i % cols) * w, (i // cols) * h))
    s.save(out)
    print(f"wrote {out}")


if __name__ == "__main__":
    for act in (2, 3):
        cases(act); chars(act); people(act)
    panels()
