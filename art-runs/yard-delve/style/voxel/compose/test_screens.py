#!/usr/bin/env python3
"""What the kept style's files must hold, checked from disk (after draft-2's test of its own output):

  the models       the built folder's props and scenes are what world.py writes
  the plates       each place's final is the catalog's plate, its floor at its foot (the shell stands a backdrop
                   picture on the stage's bottom, so a plate with ground under its floor would bury the feet)
  the figures      every fighter is built in every pose the pose plan asks of every enemy
  the screens      every screen of both strengths at both sizes, each with its figures' mask at its size, the mask not
                   empty and no figure cut by the screen's edge
  public           no home-folder path in any text file the style wrote (the repository is public)
  the dark         every fight's screen draws the dark by the mechanic's rule: who is unread, dimmed or Ravenous, with
                   a light standing and with none (round 4's referee, F1)
  the grounds      no two places share the ink under the hand, and the lowest fifth of each built fight leads in a
                   hue of its own by the art check's measure (F2)
  the seam         the seam's ore is one piece across its block, not loose flecks (F3)
  the names        no ink, model or part in the built folder carries a word of the game's title (F4, LN12)
  the prompts      no prompt block of the packet names a sign of the founder's (F5)
  the run's Home   the run's Home chip is whole, on the page and under the bar at every size and strength (F6)
  the forge        at home no figure stands over the forge or the anvil (F7)

  python3 test_screens.py
"""
import copy
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
STYLE = HERE.parent
REPO = STYLE.parents[3]
FINAL = REPO / "art-runs/yard-delve/final/voxel"
BUILT = REPO / "yard/games/delve/art/built/voxel"
POSES = REPO / "yard/games/delve/style/poses.json"
PLATE = (1672, 941)
faults = []

sys.path.insert(0, str(HERE))
import screens  # noqa: E402
import world  # noqa: E402

spec = importlib.util.spec_from_file_location("m", REPO / "yard/tools/art/check/measure.py")
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)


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

# the dark: every fight keeps the rule, and the checker sees each way round 4's screens broke it
for f in screens.dark_faults():
    want(False, f"the dark: {f}")
planted = copy.deepcopy(screens.FIGHTS)
planted["meadow"]["beside"] = "lamp"  # a light stands and the wolf behind is still unread
planted["hall"]["laid"] = [x for x in planted["hall"]["laid"] if x[1] != "lamp"]  # no light, and every intent read
foe = planted["caves"]["foes"][0]
planted["caves"]["foes"][0] = foe[:5] + (([("g", "fang"), ("t", "+2")],),) + foe[6:]  # a light, and a Ravenous crawler
seen = {x.split(":")[0] for x in screens.dark_faults(planted)}
want(seen == {"meadow", "hall", "caves"}, f"the dark's check misses a planted fault: it saw {sorted(seen)}")

# the grounds: the ink under each hand is its place's own, and each built fight's lowest fifth leads in its own hue
fights = ["meadow", "caves", "hall"]
deep = [screens.GROUND[p]["strata"][-1][0] for p in fights]
want(len(set(deep)) == 3, f"two places share the ink under the hand: {deep}")
for (W, H) in screens.SIZES:
    leads = []
    for name in screens.SCREEN_NAMES[:3]:
        f = STYLE / "screens" / f"{screens.STRENGTHS[0][1]}-{name}.{W}x{H}.png"
        if f.exists():
            im, alpha = M.open_image(f)
            leads.append(M.colour(M.colour_pixels(im, alpha, (0.8, 1, 0, 1), False))["top_band"])
    want(len(leads) == 3 and len(set(leads)) == 3, f"the built fights at {W}x{H}: the lowest fifths lead in {leads}, not three hues")

# the seam: its ore, drawn on a block, is one piece
plain, seam = (screens.Canvas(Image.new("RGBA", (120, 120))) for _ in range(2))
screens.block(plain, 10, 10, 100, "#8aa0cf", 1.0)
screens.block(seam, 10, 10, 100, "#8aa0cf", 1.0, seam=True)
ore = np.abs(np.asarray(seam.ui).astype(int) - np.asarray(plain.ui).astype(int)).sum(-1) > 24
pieces = ndimage.label(ore)[1]
want(pieces == 1, f"the seam's ore is {pieces} pieces on its block, not one vein")
want(ore.any(1).sum() < ore.any(0).sum(), "the seam's ore does not run across its block")

# the names: no ink, model or part carries a word of the title
title = json.loads((REPO / "yard/games/delve/game.json").read_text())["title"]
words = [w.lower() for w in re.findall(r"[A-Za-z]+", title) if len(w) > 3]
for p in sorted(BUILT.rglob("*.vox")):
    for line in p.read_text().splitlines():
        m = re.match(r"\s*(colour|model|part)\s+(\S+)", line)
        if m:
            want(not any(w in m.group(2).lower() for w in words), f"{p.relative_to(REPO)}: {m.group(1)} {m.group(2)} carries a word of the title")

# the prompts: a block says what is wanted and names no sign of one game
packet = (REPO / "docs/yard/delve/style/packet-voxel.md").read_text()
blocks = re.findall(r"^```\n(.*?)^```", packet.split("## 12.")[1], re.S | re.M)
want(len(blocks) >= 9, f"{len(blocks)} prompt blocks read from the packet, not nine")
for b in blocks:
    for pull in ("square", "pixel", "flat on a box"):
        want(pull not in b.lower(), f"a prompt block names \"{pull}\": {b.strip()[:60]}...")

# the run's Home chip: whole, on the page, under the bar
for (W, H) in screens.SIZES:
    for built, tag in screens.STRENGTHS:
        x0, y0, x1, y1 = screens.run_screen(W, H, built).home_chip
        bar = 36 * screens.Box(W, H).s
        want(x0 >= 0 and x1 <= W and y1 <= H and y0 >= bar + 4, f"{tag} the run at {W}x{H}: the Home chip's box ({x0:.0f}, {y0:.0f}, {x1:.0f}, {y1:.0f}) is off the page or on the bar ({bar:.0f})")

# the forge: at home neither figure stands over the forge or the anvil
for name in made:
    if "the-home" not in name or not (STYLE / "screens/masks" / name).exists():
        continue
    mask = np.asarray(Image.open(STYLE / "screens/masks" / name)) > 0
    k = mask.shape[1] / PLATE[0]
    x0 = PLATE[0] * 0.02 * k + world.FORGE_X * world.FIGHT_PX * k
    x1 = PLATE[0] * 0.02 * k + (18 * world.BLOCK + 5) * world.FIGHT_PX * k
    over = int(mask[:, round(x0):round(x1)].any(0).sum())
    want(over == 0, f"{name}: a figure stands over {over} px of the forge and the anvil's {round(x1 - x0)}")

if faults:
    print("\n".join(f"FAULT {x}" for x in faults))
    sys.exit(1)
print(f"ok: {len(made)} screens with masks, {len(list(FINAL.glob('bg.*.webp')))} plates, {len(fighters)} fighters in {len(plan['painted'])} poses each")
