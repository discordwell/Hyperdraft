#!/usr/bin/env python3
"""The last blow of the game as a skateboard's graphic: whatever is seen in it a second time, printed over its own outlines.

  python3 prints.py RAW     (after lay.py, which has written where each pose lies)

RAW/NAME.print.png is the finished sheet NAME.png made anew in flat inks, every figure where it stood. Each pose of it is put where
the painted one lies on its picture, so that the client needs only the other file (client/skin/painted.ts `inPrint`): cutouts/print/NAME.webp.
What the gods have left on her is printed here out of the painted one, black where it is dark and bone where it is light.
"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
import lay
from cut import bleed, cuts
from marks import KINDS, aligned

HERE = Path(__file__).resolve().parent
OUT = lay.OUT / "print"
BLACK, BONE = (22, 18, 18), (240, 230, 204)


def table():
    """Where each pose of each figure lies on its picture (sheets.ts)."""
    row = re.compile(r'  "([\w.-]+)": \{ wide: (\d+), high: (\d+), unit: [\d.]+, cuts: \{(.*)\} \},'); one = re.compile(r'"(\w+)": \[([^\]]*)\]')
    return {m[1]: ((int(m[2]), int(m[3])), {q: [float(v) for v in c.split(",")] for q, c in one.findall(m[4])}) for m in map(row.match, lay.TS.read_text().splitlines()) if m}


def sheets_of(name, raw):
    """The sheets a figure's poses are cut from: file, poses, rows."""
    plan, people = (json.loads((HERE / f"{n}.json").read_text()) for n in ("plan", "people"))
    if name in plan["figures"]: return [(raw.parent.parent / s["file"], raw / f"{'player' if name == 'scuff' else name}{f'-{n}' if len(plan['figures'][name]['sheets']) > 1 else ''}.print.png", s["poses"], s.get("rows", 1)) for n, s in enumerate(plan["figures"][name]["sheets"], 1)]
    return [(raw / f"{name}-{n}.png", raw / f"{name}-{n}.print.png", list(s["poses"]), 2 if len(s["poses"]) > 3 else 1) for n, s in enumerate(people[name]["sheets"], 1)]


def main(raw):
    OUT.mkdir(exist_ok=True); at = table(); done = []
    for name in ("scuff", "board", "receiver"):
        size, cut = at[name]; page = Image.new("RGBA", size); had = 0
        for was, new, poses, rows in sheets_of(name, raw):
            if not new.exists(): continue
            a = Image.open(was).convert("RGBA"); got = cuts(a, len(poses), rows); b, owner = aligned(a, Image.open(new).convert("RGBA").resize(a.size, Image.LANCZOS), got)
            for i, (pose, (x0, y0, x1, y1, mask)) in enumerate(zip(poses, got)):
                if pose not in cut: continue
                # A brush goes a little over the outline it follows, and no further.
                near = ndimage.binary_dilation(mask[y0:y1, x0:x1], iterations=7); part = b[y0:y1, x0:x1].copy(); part[..., 3] = np.where(near & (owner[y0:y1, x0:x1] == i), part[..., 3], 0)
                x, y, w, h, *_ = cut[pose]; page.paste(Image.fromarray(bleed(part.astype("uint8"))).resize((round(w), round(h)), Image.LANCZOS), (round(x), round(y))); had += 1
        if had: page.save(OUT / f"{name}.webp", quality=86, method=5, alpha_quality=92, exact=True); done.append(f"{name} {had}")
    for kind in KINDS:
        f = lay.OUT / f"scuff-{kind}.webp"
        if not f.exists() or not done: continue
        a = np.asarray(Image.open(f).convert("RGBA")).copy(); light = ndimage.gaussian_filter((a[..., :3] * [.3, .59, .11]).sum(-1), .8); a[..., :3] = np.where((light > (150 if kind == "spin" else 84))[..., None], BONE, BLACK)
        Image.fromarray(a).save(OUT / f"scuff-{kind}.webp", quality=86, method=5, alpha_quality=92, exact=True)
    park = raw / "last-park.print.png"
    if park.exists():
        # Cut as the painted one is (lay.py): what is far, and the ground with her ledge.
        places = json.loads((HERE / "places.json").read_text()); was = np.asarray(Image.open(raw / "last-park.png").convert("RGB")); places["places"]["last-park"]["edge"] = lay.edge_of(was, places["places"]["last-park"].get("edge")) / was.shape[0]
        im = Image.open(park).convert("RGB").resize((was.shape[1], was.shape[0]), Image.LANCZOS); tmp = raw / "print"; tmp.mkdir(exist_ok=True); im.save(tmp / "last-park.png")
        far, near, *lines = lay.together(tmp, places, "last-park"); a = np.asarray(near.convert("RGBA")); g = json.loads("{" + re.search(r'"last-park": \{([^}]*)\}', lay.TS.read_text())[1].replace("wide", '"wide"').replace("high", '"high"').replace("ledge", '"ledge"').replace("floor", '"floor"').replace("ends", '"ends"').replace("toe", '"toe"') + "}")
        top = a.shape[0] - g["high"]; far.convert("RGB").save(OUT / "place.last-park-far.webp", quality=86, method=5); Image.fromarray(a[top:]).save(OUT / "place.last-park-ground.webp", quality=86, method=5, exact=True); done.append("the park")
    print("printed:", ", ".join(done) or "nothing")


if __name__ == "__main__": main(Path(sys.argv[1]).resolve())
