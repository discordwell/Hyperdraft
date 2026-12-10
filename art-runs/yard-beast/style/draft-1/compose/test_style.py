"""A test of style draft-1's own files: what the art check does not hold.

  python3 art-runs/yard-beast/style/draft-1/compose/test_style.py     prints ok, or each fault, and exits 1 on any

It reads files only; it paints and measures nothing.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
REPO = DRAFT.parents[3]
FINAL = DRAFT / "final"
SCREENS = DRAFT / "screens"
DOC = REPO / "docs/yard/beast/style/draft-1.md"
faults = []
HOMES = ("/" + "Users/", "/" + "home/")  # written apart, so this file does not hold what it looks for

sys.path.insert(0, str(HERE))


def check(ok, what):
    if not ok:
        faults.append(what)


def pink(path):
    """The share of a figure's pixels that are his hot pink (a hue of 295 to 345 degrees, strong and light)."""
    import numpy as np

    im = np.asarray(Image.open(path).convert("RGBA")).astype(float)
    a = im[..., 3] > 127
    rgb = im[..., :3] / 255
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = np.maximum(mx - mn, 1e-9)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60 % 360
    hot = a & (h > 295) & (h < 345) & (d / np.maximum(mx, 1e-9) > 0.55) & (mx > 0.6)
    return hot.sum() / max(1, a.sum())


# 1. Every final has a name the catalog uses, and every pose the manifest lists is on disk.
names = sorted(p.stem for p in FINAL.iterdir() if p.suffix in (".png", ".webp"))
for n in names:
    check(re.match(r"^(char\.[a-z_]+\.[a-z0-9]+|sheet\.[a-z_]+|bg\.[a-z]+\.[a-z_]+|card\.[a-z_]+|relic\.[a-z_]+|panel\.[a-z0-9_]+)$", n), f"final/{n}: not a name the catalog uses")
manifest = json.loads((FINAL / "manifest.json").read_text())
for cid, c in manifest["characters"].items():
    for pose in c["poses"]:
        check(f"char.{cid}.{pose}" in names, f"the manifest lists char.{cid}.{pose} and final/ lacks it")
for want in ("player", "keeper", "thousand_eyes", "every_warning", "tall_thing"):
    check(want in manifest["characters"], f"the manifest has no figure {want}")
for cid in ("player", "thousand_eyes", "every_warning", "tall_thing"):
    got = set(manifest["characters"].get(cid, {}).get("poses", []))
    check({"idle", "attack", "hit"} <= got, f"{cid}: idle, attack and hit are not all painted ({sorted(got)})")

# 2. The pink is his alone: no other figure wears it. His camera's light and his chalk keep it on him.
for n in names:
    if n.startswith("char.") and not n.startswith("char.player."):
        share = pink(FINAL / f"{n}.png")
        check(share < 0.002, f"{n}: {share * 100:.2f}% of it is the Beast's pink; paint it again from its prompt")
for pose in ("idle", "attack", "hit"):
    f = FINAL / f"char.player.{pose}.png"
    check(f.exists() and pink(f) > 0.002, f"char.player.{pose}: his pink is gone from him")

# 3. Five composed screens at two sizes (three fights, the run, the home), each with a mask of its own size; the record
#    lists what is on disk. The scene in the frame is apart, in scenes/, at the same two sizes.
shots = sorted(p.name for p in SCREENS.glob("*.png"))
check(len(shots) == 10, f"{len(shots)} composed screens, not five at two sizes")
check(len(list((DRAFT / "scenes").glob("*.png"))) == 2, "scenes/: the Act 1 close is not there at two sizes")
check(json.loads((SCREENS / "screens.json").read_text())["screens"] == [s for n in sorted({x.split(".")[0] for x in shots}) for s in (f"{n}.2560x1440.png", f"{n}.1024x768.png")], "screens.json does not list the screens on disk")
for s in shots:
    m = SCREENS / "masks" / s
    check(m.exists() and Image.open(m).size == Image.open(SCREENS / s).size, f"screens/{s}: no mask of its size in masks/")

# 4. The pose plan is in the art check's shape: every enemy painted idle and in its cage, nothing both painted and coded.
plan = json.loads((DRAFT / "poses.json").read_text())
check("idle" in plan["painted"] and "defeat" in plan["painted"], "poses.json: every enemy is painted idle and in its cage (defeat)")
check(not set(plan["painted"]) & set(plan["code"]), "poses.json: a pose is both painted and made in code")
check("recover" in plan["code"], "poses.json: recover is made in code")

# 5. The plan's key and the end-turn label say the bible's words (story 6.1, 5.4; LN22, LN24).
bible = (REPO / "yard/games/beast/bible/story.ts").read_text()
strings = dict(re.findall(r'path: "([^"]+)", text: "([^"]+)"', bible))
import plan as plan_  # noqa: E402

check([w for _, w in plan_.KEY] == [strings[f"plan/key/{k}"] for k in ("fight", "hard-fight", "unknown", "stores", "rest", "shop", "boss")], "the plan's key does not say the bible's seven words")
check('"End turn"' in (HERE / "screens.py").read_text() and strings["fight/end-turn"] == "End turn", "the play disc's label is not the bible's End turn")
for row in plan_.FLOOR.values():
    for _, kind in row:
        check(kind in {k for k, _ in plan_.KEY} | {"post", "middle"}, f"the plan holds a room of kind {kind}, which the key does not say")

# 6. No prompt asks for a picture in a real person's, site's or game's terms.
import jobs  # noqa: E402

for j in jobs.A + jobs.B_:
    b = jobs.banned(j["prompt"])
    check(b is None, f"{j['out']}: its prompt holds {b}")

# 7. The repository is public: no text file of this draft or its document names an account's folder.
for p in [*DRAFT.rglob("*"), DOC]:
    if p.is_file() and p.suffix in (".json", ".jsonl", ".md", ".txt", ".py", ".ts", ".mts", ".tsv"):
        t = p.read_text(errors="ignore")
        check(not any(home in t for home in HOMES), f"{p.relative_to(REPO)}: holds an absolute path that names an account")

for f in faults:
    print("FAULT", f)
print("ok" if not faults else f"{len(faults)} faults")
sys.exit(1 if faults else 0)
