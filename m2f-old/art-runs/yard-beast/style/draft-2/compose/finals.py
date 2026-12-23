"""This draft's finals: the pictures the art check reads and the screens are built from, in ../final/.

  python3 finals.py      mattes and sizes this draft's new figures, copies its cards and panels, carries the kept
                         style's finals it does not paint again, draws the plates, and writes ../final/manifest.json

- A new figure is matted with the image tool's own `matte` (yard/tools/art/codex_image.py), trimmed to its alpha, and
  sized at the kept style's scale: 1882 sprite pixels a stage unit, the hero's idle 0.42 units from the top of his head
  to his feet (art-runs/yard-beast/final/gloss/manifest.json). A pose's `share` is its picture's height as a share of the
  hero's idle; it is judged by eye, because a raised hand or a crouch moves the top of the picture.
- A carried final is copied from final/gloss as it is: the same pixels, the same scale.
- The manifest gives each figure picture its canvas, its baseline (the lowest opaque row) and its anchor (the middle of
  what stands on the ground), so a screen stands every figure on one floor line.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
RUN = HERE.parents[2]
LANE = HERE.parents[4]
RAW, FINAL, GLOSS = DRAFT / "raw", DRAFT / "final", RUN / "final" / "gloss"
TOOL = LANE / "yard/tools/art/codex_image.py"
GLOSS_MANIFEST = json.loads((GLOSS / "manifest.json").read_text())
PX_PER_UNIT = 1882
HERO = 0.42 * PX_PER_UNIT  # the hero's idle, top of the head to the feet, in sprite pixels

# share: the picture's height (its alpha box) as a share of the hero's idle. Judged by eye on each picture.
NEW = {
    "char.player.idle": 1.11,  # his waving hand stands above his head
    "char.player.host": 1.04,  # the camera, held up beside his head
    "char.boss_1.idle": 1.12,
    "char.boss_1.attack": 1.0,
    "char.boss_1.hit": 1.08,
    "char.boss_1.defeat": 0.98,
    "char.runner.idle": 0.62,
    "char.runner.attack": 0.62,
    "char.runner.hit": 0.5,
    "char.runner.defeat": 0.78,
}
CARRIED = (
    "char.player.attack", "char.player.hit", "char.player.defeat", "char.villain.idle", "char.trader.idle",
    "char.hall_moth.idle", "char.hall_moth.attack", "char.hall_moth.hit", "char.hall_moth.defeat",
    "char.office_guard.idle", "char.office_guard.attack", "char.office_guard.hit",
    "char.kennel_dog.idle", "char.kennel_dog.attack", "char.kennel_dog.hit",
    "char.fence_walker.idle", "char.fence_walker.attack", "char.fence_walker.hit",
    "card.hundred_days", "card.enormous_tip", "card.last_to_leave", "card.do_not_hide",
    "relic.runner_up_cup", "relic.keys_to_nothing", "relic.night_guards_cap",
    "panel.intro_1",
)
PICTURES = ("card.keep_a_camera_on_it", "card.shut_the_door", "card.back_to_your_cells", "panel.intro_3", "panel.act1_close")


def stand(im):
    """The baseline and the anchor of a figure: its lowest opaque row, and the middle of its opaque pixels in the
    bottom tenth of its height (its feet, or the base of its cage)."""
    a = im.getchannel("A").point(lambda v: 255 if v > 127 else 0)
    box = a.getbbox()
    h = box[3] - box[1]
    foot = a.crop((0, box[3] - max(4, h // 10), im.width, box[3]))
    fb = foot.getbbox()
    return box[3] - 1, round((fb[0] + fb[2]) / 2)


def matte(name):
    tmp = FINAL / f".{name}.matte.png"
    out = subprocess.run([sys.executable, str(TOOL), "matte", str(RAW / f"{name}.png"), str(tmp)], capture_output=True, text=True)
    if out.returncode != 0:
        raise SystemExit(f"matte failed on {name}: {out.stderr or out.stdout}")
    im = Image.open(tmp).convert("RGBA")
    tmp.unlink()
    return im


def main():
    FINAL.mkdir(parents=True, exist_ok=True)
    manifest = {"by": "art-runs/yard-beast/style/draft-2/compose/finals.py", "spritePxPerUnit": PX_PER_UNIT, "heroIdleUnits": 0.42, "figures": {}, "carried": [], "painted": [], "drawn": []}
    for name, share in NEW.items():
        if not (RAW / f"{name}.png").exists():
            print("not painted yet:", name)
            continue
        im = matte(name)
        box = im.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
        im = im.crop(box)
        k = share * HERO / im.height
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        pad = 4
        canvas = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
        canvas.paste(im, (pad, pad))
        canvas.save(FINAL / f"{name}.png")
        base, anchor = stand(canvas)
        manifest["figures"][name] = {"canvas": list(canvas.size), "baseline": base, "anchor": anchor, "share": share}
        manifest["painted"].append(name)
        print("final", name, canvas.size)
    for name in PICTURES:
        if not (RAW / f"{name}.png").exists():
            print("not painted yet:", name)
            continue
        Image.open(RAW / f"{name}.png").convert("RGB").save(FINAL / f"{name}.png")
        manifest["painted"].append(name)
    for name in CARRIED:
        src = next((GLOSS / f"{name}.{e}" for e in ("webp", "png") if (GLOSS / f"{name}.{e}").exists()), None)
        if src is None:
            raise SystemExit(f"the kept style has no final {name}")
        shutil.copyfile(src, FINAL / src.name)
        manifest["carried"].append(src.name)
        if name.startswith("char."):  # stood where the kept style's own manifest stands it
            cid = name.split(".")[1]
            g = GLOSS_MANIFEST["characters"][cid]
            manifest["figures"][name] = {"canvas": g["canvas"], "baseline": g["baseline"], "anchor": g["anchor"], "share": None}
    import grounds  # noqa: E402  (this draft's plates, drawn in code)
    for name in grounds.PLATES:
        grounds.draw(name).save(FINAL / f"{name}.png")
        manifest["drawn"].append(f"{name}.png")
    (FINAL / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
    print("wrote final/manifest.json:", len(manifest["painted"]), "painted,", len(manifest["carried"]), "carried,", len(manifest["drawn"]), "drawn")


if __name__ == "__main__":
    main()
