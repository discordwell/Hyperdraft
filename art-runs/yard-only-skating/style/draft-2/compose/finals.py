"""This draft's finals: the pictures the art check reads and the screens are built from, in ../final/.

  python3 finals.py      mattes and trims the figures and relics, copies the sheets, cards and panels, draws the
                         places (grounds.py), and writes ../final/manifest.json

- A figure or relic is matted with the image tool's own `matte` (yard/tools/art/codex_image.py), trimmed to its
  alpha, and kept at most 1400 px on its long side (relics 640).
- Every painted picture is printed through the key plate (`key_plate`): the image tool's black is printed in the
  game's key ink, a photocopier graphite with a cool cast (CIELAB L* 21 at its darkest, as a riso's dark ink is
  never true black), and the tones up to L* 32 are spread between it and their own. So nothing in the game is
  near-black (L* under 20), and a solid black area keeps its drawing inside it. The places and every drawn part use
  the same ink (frame.INK).
- The manifest gives each figure its canvas, its baseline (the lowest opaque row), its anchor (the middle of what
  stands on the ground) and `units`: its height where a fight stands it, in units of Scuff's height on her board
  (judged by eye on each picture against the story: a conscript a head taller than her, an Attendant taller and
  thinner, a brute and one of the Unbending about twice her height).
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
LANE = HERE.parents[4]
RAW, FINAL = DRAFT / "raw", DRAFT / "final"
TOOL = LANE / "yard/tools/art/codex_image.py"
LONG = 1400

FIGURES = {
    "char.player.idle": 1.0,
    "char.player.attack": 0.9,
    "char.player.hit": 1.0,
    "char.villain.idle": 1.42,
    "char.wheels.idle": 1.02,
    "char.trooper.idle": 1.18,
    "char.trooper.attack": 1.02,
    "char.trooper.hit": 1.16,
    "char.knight.idle": 2.2,
    "char.brute.idle": 1.75,
    "char.brute.attack": 1.5,
    "char.brute.hit": 1.7,
    "char.attendant.idle": 1.45,
    "char.attendant.attack": 1.32,
    "char.attendant.hit": 1.4,
}
PICTURES = ("card.ollie", "card.grind", "card.kickflip", "card.carve", "card.drop_in", "card.seven_twenty", "panel.intro_1", "panel.act1_lift")
SHEETS = ("sheet.player", "sheet.villain")
RELICS = ("relic.marble_wheels", "relic.bell_truck", "relic.ration_grip")


KEY_L, KEY_TOP, KEY_TINT = 21.0, 32.0, (1.5, -7.0)  # the key ink: CIELAB L* 21, a* +1.5, b* -7 at its darkest


def _lab(rgb):
    c = rgb / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T
    xyz /= np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def _rgb(L):
    fy = (L[..., 0] + 16) / 116
    fx, fz = fy + L[..., 1] / 500, fy - L[..., 2] / 200
    inv = lambda f: np.where(f ** 3 > 216 / 24389, f ** 3, (116 * f - 16) / (24389 / 27))  # noqa: E731
    xyz = np.stack([inv(fx), inv(fy), inv(fz)], -1) * np.array([0.95047, 1.0, 1.08883])
    c = xyz @ np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]]).T
    c = np.where(c <= 0.0031308, 12.92 * c, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
    return np.clip(np.round(c * 255), 0, 255)


def key_plate(im):
    """Print a picture's darks in the key ink: L* 0 to 32 spread over 21 to 32, the darkest taking the ink's cool cast;
    everything lighter is left as painted."""
    a = np.asarray(im.convert("RGBA")).astype(float)
    L = _lab(a[..., :3])
    t = np.clip(L[..., 0] / KEY_TOP, 0, 1)
    dark = L[..., 0] < KEY_TOP
    L2 = L.copy()
    L2[..., 0] = np.where(dark, KEY_L + (KEY_TOP - KEY_L) * t, L[..., 0])
    w = np.where(dark, 1 - t, 0)
    L2[..., 1] += w * KEY_TINT[0]
    L2[..., 2] += w * KEY_TINT[1]
    a[..., :3] = _rgb(L2)
    out = Image.fromarray(a.astype(np.uint8), "RGBA")
    return out if im.mode == "RGBA" else out.convert("RGB")


def alpha_box(im):
    return im.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()


def stand(im):
    """The baseline and the anchor of a figure: its lowest opaque row, and the middle of its opaque pixels in the
    bottom tenth of its height."""
    a = im.getchannel("A").point(lambda v: 255 if v > 127 else 0)
    box = a.getbbox()
    h = box[3] - box[1]
    foot = a.crop((0, box[3] - max(4, h // 10), im.width, box[3]))
    fb = foot.getbbox()
    return box[3] - 1, round((fb[0] + fb[2]) / 2)


def matte(src):
    tmp = FINAL / f".{src.stem}.matte.png"
    out = subprocess.run([sys.executable, str(TOOL), "matte", str(src), str(tmp)], capture_output=True, text=True)
    if out.returncode != 0:
        raise SystemExit(f"matte failed on {src.name}: {out.stderr or out.stdout}")
    im = Image.open(tmp).convert("RGBA")
    tmp.unlink()
    return im


def trim(im, pad=4, long=LONG):
    im = im.crop(alpha_box(im))
    k = min(1.0, long / max(im.size))
    if k < 1:
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    canvas = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
    canvas.paste(im, (pad, pad))
    return canvas


def main():
    FINAL.mkdir(parents=True, exist_ok=True)
    manifest = {"by": "art-runs/yard-only-skating/style/draft-2/compose/finals.py", "units": "Scuff's height on her board", "figures": {}, "painted": [], "drawn": []}
    for name, units in FIGURES.items():
        src = RAW / f"{name}.png"
        if not src.exists():
            print("not painted yet:", name)
            continue
        im = key_plate(trim(matte(src)))
        im.save(FINAL / f"{name}.png")
        base, anchor = stand(im)
        manifest["figures"][name] = {"canvas": list(im.size), "baseline": base, "anchor": anchor, "units": units}
        manifest["painted"].append(name)
        print("final", name, im.size)
    for name in SHEETS + PICTURES:
        src = RAW / f"{name}.png"
        if not src.exists():
            print("not painted yet:", name)
            continue
        key_plate(Image.open(src).convert("RGB")).save(FINAL / f"{name}.png")
        manifest["painted"].append(name)
    for name in RELICS:
        src = RAW / f"{name}.png"
        if not src.exists():
            print("not painted yet:", name)
            continue
        key_plate(trim(matte(src), long=640)).save(FINAL / f"{name}.png")
        manifest["painted"].append(name)
    sys.path.insert(0, str(HERE))
    import grounds  # noqa: E402  the places, drawn in code
    for name in grounds.PLACES:
        grounds.draw(name, 1920, 1080).save(FINAL / f"{name}.png")
        manifest["drawn"].append(f"{name}.png")
    (FINAL / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
    print("wrote final/manifest.json:", len(manifest["painted"]), "painted,", len(manifest["drawn"]), "drawn")


if __name__ == "__main__":
    main()
