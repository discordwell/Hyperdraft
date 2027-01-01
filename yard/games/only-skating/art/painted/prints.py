#!/usr/bin/env python3
"""Finished sheets in another hand, laid as the painted ones are: the last blow of the game as a skateboard's graphic, and Scuff on the golden board.

  python3 prints.py RAW     (after lay.py, which has written where each pose lies)

RAW/NAME.print.png is the finished sheet NAME.png made anew in flat inks, RAW/NAME.gold.png the same with every board golden, each figure
where it stood. Each pose of it is put where the painted one lies on its picture, so that the client needs only the other file
(client/skin/cutouts/files.ts `inHand`): cutouts/print/NAME.webp and cutouts/gold/NAME.webp.
What the gods have left on her is printed here out of the painted one, black where it is dark and bone where it is light.
"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
import house
import lay
from cut import bleed, cuts
from marks import KINDS, aligned

HERE = Path(__file__).resolve().parent
HANDS = {"print": ("scuff", "board", "receiver"), "gold": ("scuff", "board")}
BLACK, BONE = (22, 18, 18), (240, 230, 204)


def table():
    """Where each pose of each figure lies on its picture (sheets.ts)."""
    row = re.compile(r'  "([\w.-]+)": \{ wide: (\d+), high: (\d+), unit: [\d.]+, cuts: \{(.*)\} \},'); one = re.compile(r'"(\w+)": \[([^\]]*)\]')
    return {m[1]: ((int(m[2]), int(m[3])), {q: [float(v) for v in c.split(",")] for q, c in one.findall(m[4])}) for m in map(row.match, lay.TS.read_text().splitlines()) if m}


def sheets_of(name, raw, hand):
    """The sheets a figure's poses are cut from: file, the same in that hand, poses, rows."""
    plan, people = (json.loads((HERE / f"{n}.json").read_text()) for n in ("plan", "people"))
    if name in plan["figures"]: return [(raw / Path(s["file"]).name if (raw / Path(s["file"]).name).exists() else raw.parent.parent / s["file"], raw / f"{'player' if name == 'scuff' else name}{f'-{n}' if len(plan['figures'][name]['sheets']) > 1 else ''}.{hand}.png", s["poses"], s.get("rows", 1)) for n, s in enumerate(plan["figures"][name]["sheets"], 1)]
    return [(raw / f"{name}-{n}.png", raw / f"{name}-{n}.{hand}.png", list(s["poses"]), 2 if len(s["poses"]) > 3 else 1) for n, s in enumerate(people[name]["sheets"], 1)]


def outlined(part, px):
    """A black contour all round: where the brush went over the outline the painted pose is cut out by, it was cut off."""
    on = part[..., 3] > 128; edge = on & ~ndimage.binary_erosion(np.pad(on, px), iterations=px)[px:-px, px:-px]; part[edge, :3] = BLACK
    return part


#: The point the blow goes off from, in shares of the park's picture, right behind whom she hits; how many rays; and a point on the wall behind it.
BLOW, RAYS, WALL = (.7, .32), 26, (.4, .22)


def bursts(im):
    """The great white wall is no wall in this one: the rays of the blow go over it as over the sky, or the horned thing, black and bone, is lost on it."""
    a = np.asarray(im).astype(float); H, W = a.shape[:2]; bone = np.abs(a - a[int(WALL[1] * H), int(WALL[0] * W)]).max(-1) < 46; lab, _ = ndimage.label(bone); on = lab == lab[int(WALL[1] * H), int(WALL[0] * W)]; on = ndimage.binary_closing(on, iterations=3)
    y, x = np.mgrid[:H, :W]; turn = (np.arctan2(y - BLOW[1] * H, x - BLOW[0] * W) / (2 * np.pi) * RAYS) % 1; ray = np.where(turn[..., None] < .5, (236., 24., 142.), (250., 200., 20.)); paper = (a.mean(-1) / a[on].mean())[..., None]
    k = ndimage.gaussian_filter(on.astype(float), .8)[..., None]; return Image.fromarray((a * (1 - k) + (ray * paper).clip(0, 255) * k).astype("uint8"))


def main(raw):
    at = table(); done = []; OUT = lay.OUT / "print"; OUT.mkdir(exist_ok=True); (lay.OUT / "gold").mkdir(exist_ok=True)
    for hand, name in [(h, n) for h, all_ in HANDS.items() for n in all_]:
        size, cut = at[name]; page = Image.new("RGBA", size); had = 0; all_ = sheets_of(name, raw, hand)
        if not any(new.exists() for _, new, *_ in all_): continue
        # Of Her Highness what nobody has printed by hand yet is printed by program.
        if (hand, name) == ("print", "receiver"): page = house.her_print()
        for was, new, poses, rows in all_:
            # Golden, a sheet that has no other stays as it is painted; printed, it is not seen.
            if not new.exists() and hand == "gold": new = was
            if not new.exists(): continue
            a = Image.open(was).convert("RGBA"); got = cuts(a, len(poses), rows); b, owner = aligned(a, Image.open(new).convert("RGBA").resize(a.size, Image.LANCZOS), got)
            for i, (pose, (x0, y0, x1, y1, mask)) in enumerate(zip(poses, got)):
                if pose not in cut: continue
                # A brush goes a little over the outline it follows, and no further.
                near = ndimage.binary_dilation(mask[y0:y1, x0:x1], iterations=7); part = b[y0:y1, x0:x1].copy(); part[..., 3] = np.where(near & (owner[y0:y1, x0:x1] == i), part[..., 3], 0)
                x, y, w, h, *_ = cut[pose]; whole = bleed(part.astype("uint8")); page.paste(Image.fromarray(outlined(whole, 4) if hand == "print" else whole).resize((round(w), round(h)), Image.LANCZOS), (round(x), round(y))); had += 1
        page.save(lay.OUT / hand / f"{name}.webp", quality=86, method=5, alpha_quality=92, exact=True); done.append(f"{hand} {name} {had}")
    for kind in KINDS:
        f = lay.OUT / f"scuff-{kind}.webp"
        if not f.exists() or not (OUT / "scuff.webp").exists(): continue
        a = np.asarray(Image.open(f).convert("RGBA")).copy(); light = ndimage.gaussian_filter((a[..., :3] * [.3, .59, .11]).sum(-1), .8); a[..., :3] = np.where((light > (150 if kind == "spin" else 84))[..., None], BONE, BLACK)
        Image.fromarray(a).save(OUT / f"scuff-{kind}.webp", quality=86, method=5, alpha_quality=92, exact=True)
    park = raw / "last-park.print.png"
    if park.exists():
        # Cut as the painted one is (lay.py): what is far, and the ground with her ledge.
        places = json.loads((HERE / "places.json").read_text()); was = np.asarray(Image.open(raw / "last-park.png").convert("RGB")); places["places"]["last-park"]["edge"] = lay.edge_of(was, places["places"]["last-park"].get("edge")) / was.shape[0]
        im = Image.open(park).convert("RGB").resize((was.shape[1], was.shape[0]), Image.LANCZOS); tmp = raw / "print"; tmp.mkdir(exist_ok=True); bursts(im).save(tmp / "last-park.png")
        far, near, *lines = lay.together(tmp, places, "last-park"); a = np.asarray(near.convert("RGBA")); g = json.loads("{" + re.search(r'"last-park": \{([^}]*)\}', lay.TS.read_text())[1].replace("wide", '"wide"').replace("high", '"high"').replace("ledge", '"ledge"').replace("floor", '"floor"').replace("ends", '"ends"').replace("toe", '"toe"') + "}")
        top = a.shape[0] - g["high"]; far.convert("RGB").save(OUT / "place.last-park-far.webp", quality=86, method=5); Image.fromarray(a[top:]).save(OUT / "place.last-park-ground.webp", quality=86, method=5, exact=True); done.append("the park")
    print("printed:", ", ".join(done) or "nothing")


if __name__ == "__main__": main(Path(sys.argv[1]).resolve())
