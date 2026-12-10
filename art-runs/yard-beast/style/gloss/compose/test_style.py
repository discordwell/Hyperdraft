"""A test of the kept style's own files: what a later art stage may break without the art check saying so.

  python3 art-runs/yard-beast/style/gloss/compose/test_style.py      prints ok, or each fault, and exits 1 on any

It reads files only; it paints and measures nothing.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
RUN = HERE.parents[2]
REPO = RUN.parents[1]
FINAL = RUN / "final" / "gloss"
SCREENS = HERE.parent / "screens"
faults = []
HOMES = ("/" + "Users/", "/" + "home/")  # written apart, so this file does not hold what it looks for


def check(ok, what):
    if not ok:
        faults.append(what)


def hue_share(path, lo, hi, sat, light):
    """The share of a picture's opaque pixels whose hue is between lo and hi degrees, at least `sat` strong and `light` light."""
    import numpy as np

    im = np.asarray(Image.open(path).convert("RGBA")).astype(float)
    a = im[..., 3] > 127
    rgb = im[..., :3] / 255
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = np.maximum(mx - mn, 1e-9)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60 % 360
    inside = ((h > lo) & (h < hi)) if lo < hi else ((h > lo) | (h < hi))
    hot = a & inside & (d / np.maximum(mx, 1e-9) > sat) & (mx > light)
    return hot.sum() / max(1, a.sum())


def pink(path):
    """The share of a figure's pixels that are his hot pink (a hue of 295 to 345 degrees, strong and light)."""
    return hue_share(path, 295, 345, 0.55, 0.6)


def kept(name):
    return next(FINAL / f"{name}.{e}" for e in ("webp", "png") if (FINAL / f"{name}.{e}").exists())


# 1. Every kept final has a name the catalog uses, and every figure the manifest lists has its idle.
names = sorted(p.stem for p in FINAL.iterdir() if p.suffix in (".png", ".webp"))
for n in names:
    check(re.match(r"^(char\.[a-z0-9_]+\.[a-z0-9]+|bg\.[a-z]+\.[a-z_]+|card\.[a-z_]+|relic\.[a-z_]+|panel\.[a-z0-9_]+)$", n), f"final/gloss/{n}: not a name the catalog uses")
manifest = json.loads((FINAL / "manifest.json").read_text())
for cid, c in manifest["characters"].items():
    for pose in c["poses"]:
        check(f"char.{cid}.{pose}" in names, f"the manifest lists char.{cid}.{pose} and final/gloss lacks it")

# 2. The pink is his alone: no other figure wears it, but for the tag on a cage he has filled (a `defeat` pose).
for n in names:
    if n.startswith("char.") and not n.startswith("char.player.") and not n.endswith(".defeat"):
        share = pink(kept(n))
        check(share < 0.002, f"{n}: {share * 100:.2f}% of it is the Beast's pink; paint it again from its prompt")
for pose in ("idle", "host", "attack", "hit", "camidle", "camattack", "camhit"):
    check(pink(kept(f"char.player.{pose}")) > 0.002, f"char.player.{pose}: his pink is gone from him")

# 3. Every composed screen has a mask of its own size beside it, and the record lists what is on disk.
shots = sorted(p.name for p in SCREENS.glob("*.png"))
check(len(shots) == 16, f"{len(shots)} composed screens, not the eight at two sizes")
check(len(list((HERE.parent / "scenes").glob("*.png"))) == 2, "scenes/: the Act 1 close is not there at two sizes")
check(json.loads((SCREENS / "screens.json").read_text())["screens"] == [s for n in sorted({x.split(".")[0] for x in shots}) for s in (f"{n}.2560x1440.png", f"{n}.1024x768.png")], "screens.json does not list the screens on disk")
for s in shots:
    m = SCREENS / "masks" / s
    check(m.exists() and Image.open(m).size == Image.open(SCREENS / s).size, f"screens/{s}: no mask of its size in masks/")

# 4. The pose plan is in the art check's shape and paints the cage.
plan = json.loads((REPO / "yard/games/beast/style/poses.json").read_text())
check("idle" in plan["painted"] and "defeat" in plan["painted"], "poses.json: every enemy is painted idle and in its cage (defeat)")
check(not set(plan["painted"]) & set(plan["code"]), "poses.json: a pose is both painted and made in code")

# 5. The manifest names this style, and the references it names record its floor and its lines.
art = json.loads((REPO / "yard/games/beast/game.json").read_text())["art"]
check(art["style"] == "gloss" and art["run"] == "art-runs/yard-beast", "game.json's art does not name the run and the style gloss")
refs = json.loads((REPO / art["references"]).read_text())
check(refs["picked"] is not None and refs["picked"]["style"] == "gloss", "the references record no picked style gloss")
check(refs["accepted"] is not None and "screens" in refs["accepted"] and "outline" in refs["accepted"], "the references lack the screens' anchors or the outline line")

# 6. The old things keep the one strong cold colour each was given (the second round: a pale thing is the bet, a
#    colourless one is not), in every pose, so a later repaint cannot wash them out and drop the cast under its floor.
for pose in ("idle", "attack", "hit", "defeat"):
    share = hue_share(kept(f"char.boss_1.{pose}"), 215, 250, 0.5, 0.3)
    check(share > 0.04, f"char.boss_1.{pose}: {share * 100:.1f}% of it is its ink blue; its hands, forearms and feet are painted in it")
for pose in ("idle", "hit", "defeat"):  # its attack is painted with every eye shut
    share = hue_share(kept(f"char.runner.{pose}"), 170, 200, 0.4, 0.5)
    check(share > 0.01, f"char.runner.{pose}: {share * 100:.1f}% of it is its eyes' pool cyan; every iris is painted in it")

# 7. The plan's key and the end-turn label say the bible's words (story 6.1, 5.4; LN22, LN24).
sys.path.insert(0, str(HERE))
import frame as frame_  # noqa: E402

bible = (REPO / "yard/games/beast/bible/story.ts").read_text()
strings = dict(re.findall(r'path: "([^"]+)", text: "([^"]+)"', bible))
check([frame_.KIND_WORD[k] for k in frame_.KINDS] == [strings[f"plan/key/{k}"] for k in ("fight", "hard-fight", "unknown", "stores", "rest", "shop", "boss")], "the plan's key does not say the bible's seven words")
check('def play_disc(im, cx, cy, r, u, label="End turn"' in (HERE / "frame.py").read_text() and strings["fight/end-turn"] == "End turn", "the play disc's label is not the bible's End turn")

# 8. The owner's two examples are built first as given, each marked with its date where it is drawn (LN17, LN18).
ftext = (HERE / "frame.py").read_text()
for row in ("LN17", "LN18"):
    check(re.search(row + r" \(the owner, 2026-12-10", ftext), f"frame.py: no dated comment for {row}")

# 9. Nobody's site (LN24): no red on a fight's frame. The play disc is slate-blue steel and his chalk, the Route bar is
#    steel and his chalk; a red box or a red bar would show here. (A plan's red ring is the guards' own mark.)
for s in ("1-the-Deep-Cells-fight.2560x1440.png", "7-one-beyond-the-fight.2560x1440.png"):
    red = hue_share(SCREENS / s, 345, 15, 0.6, 0.5)
    check(red < 0.0005, f"screens/{s}: {red * 100:.2f}% of it is red; the frame holds no red (LN24)")

# 10. The repository is public: no text file of the art run or the style's documents names an account's folder.
for base in (RUN, REPO / "docs/yard/beast/style", REPO / "yard/games/beast/art", REPO / "yard/games/beast/style"):
    for p in base.rglob("*"):
        if p.is_file() and p.suffix in (".json", ".jsonl", ".md", ".txt", ".py", ".ts", ".mts", ".tsv"):
            t = p.read_text(errors="ignore")
            check(not any(home in t for home in HOMES), f"{p.relative_to(REPO)}: holds an absolute path that names an account")

for f in faults:
    print("FAULT", f)
print("ok" if not faults else f"{len(faults)} faults")
sys.exit(1 if faults else 0)
