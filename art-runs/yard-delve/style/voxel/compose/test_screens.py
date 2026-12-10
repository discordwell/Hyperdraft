#!/usr/bin/env python3
"""What the kept style's files must hold, checked from disk (after draft-2's test of its own output):

  the models       the built folder's props and scenes are what world.py writes
  the plates       each place's final is the catalog's plate, its floor at its foot (the shell stands a backdrop
                   picture on the stage's bottom, so a plate with ground under its floor would bury the feet)
  the figures      every fighter is built in every pose the pose plan asks of every enemy
  the screens      every screen of both strengths at both sizes, each with its figures' mask at its size, the mask not
                   empty and no figure cut by the screen's edge
  public           no home-folder path in any text file the style wrote (the repository is public)

  python3 test_screens.py
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
STYLE = HERE.parent
REPO = STYLE.parents[3]
FINAL = REPO / "art-runs/yard-delve/final/voxel"
BUILT = REPO / "yard/games/delve/art/built/voxel"
POSES = REPO / "yard/games/delve/style/poses.json"
PLATE = (1672, 941)
faults = []


def want(ok, what):
    if not ok:
        faults.append(what)


# the models
r = subprocess.run([sys.executable, str(HERE / "world.py"), "--check"], capture_output=True, text=True)
want(r.returncode == 0, f"world.py --check: {r.stdout.strip()}")

# the plates: the catalog's shape, and the lowest rows are the floor, not the sky the top rows are
for f in sorted(FINAL.glob("bg.*.webp")):
    im = Image.open(f).convert("RGB")
    want(im.size == PLATE, f"{f.name}: {im.size}, not the catalog's plate {PLATE}")
    if f.name.startswith("bg.run."):
        continue  # the run's layer is a slab in the sky, not a floor
    top = im.crop((0, 0, im.width, 8)).resize((1, 1)).getpixel((0, 0))
    foot = im.crop((0, im.height - 8, im.width, im.height)).resize((1, 1)).getpixel((0, 0))
    want(sum(abs(a - b) for a, b in zip(top, foot)) > 40, f"{f.name}: its foot is its sky's colour: no floor at the plate's foot")

# the figures: every fighter in every pose asked of every enemy
plan = json.loads(POSES.read_text())
fighters = sorted(p.stem for p in (BUILT / "figures").glob("*.vox") if p.stem not in ("smith",))
for fid in fighters:
    for pose in plan["painted"]:
        want((FINAL / f"char.{fid}.{pose}.webp").exists(), f"char.{fid}.{pose}: the pose plan asks it of every enemy and it is not built")
want(not set(plan["painted"]) & set(plan["code"]), "a pose is both built and made in code")

# the screens
made = json.loads((STYLE / "screens/screens.json").read_text())["made"]
want(len(made) == 20, f"{len(made)} screens, not 5 screens at 2 strengths and 2 sizes")
for name in made:
    f, m = STYLE / "screens" / name, STYLE / "screens/masks" / name
    want(f.exists() and m.exists(), f"{name}: the screen or its mask is missing")
    if not (f.exists() and m.exists()):
        continue
    W, H = (int(x) for x in name.rsplit(".", 2)[1].split("x"))
    im, mask = Image.open(f), Image.open(m)
    want(im.size == (W, H) and mask.size == (W, H), f"{name}: {im.size} and mask {mask.size}, not {(W, H)}")
    box = mask.getbbox()
    want(box is not None, f"{name}: no figure in its mask")
    if box is not None:
        want(box[0] > 0 and box[1] > 0 and box[2] < W and box[3] < H, f"{name}: a figure is cut by the screen's edge ({box})")
extra = sorted(p.name for p in (STYLE / "screens").glob("*.png") if p.name not in made)
want(not extra, f"screens not in screens.json: {extra}")

# public
for root in (STYLE, BUILT):
    for p in root.rglob("*"):
        if p.is_file() and p.suffix in (".py", ".mts", ".ts", ".json", ".vox", ".scene", ".md", ".txt", ".tsv"):
            text = p.read_text()
            want(not any(("/" + h + "/") in text for h in ("Users", "home")), f"{p.relative_to(REPO)}: holds a home-folder path")

if faults:
    print("\n".join(f"FAULT {x}" for x in faults))
    sys.exit(1)
print(f"ok: {len(made)} screens with masks, {len(list(FINAL.glob('bg.*.webp')))} plates, {len(fighters)} fighters in {len(plan['painted'])} poses each")
