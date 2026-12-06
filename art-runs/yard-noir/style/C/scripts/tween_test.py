"""Tween test: idle -> pull back -> swap to punch with smear and lunge -> hit-stop -> return,
using only the generated poses and code transforms (art-pipeline.md "Animation rig").
Writes an animated GIF, a key-frame filmstrip and the pose-swap measurements."""
import json
import math
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

C = Path(__file__).resolve().parent.parent
OUT = C / "mock"
W, H, FEET = 960, 540, 500


def load(name, k):
    im = Image.open(C / "sprites" / f"{name}.png").convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


def kconst(char, target):
    a = Image.open(C / "sprites" / f"{char}_idle.png").getchannel("A").getbbox()
    return target / (a[3] - a[1])


kd, kh = kconst("detective", 340), kconst("hoodlum", 325)
det = {p: load(f"detective_{p}", kd) for p in ("idle", "punch")}
hood = load("hoodlum_idle", kh)
bg = Image.open(C / "raw" / "bg_alley.png").convert("RGBA")
bg = bg.resize((round(bg.width * 0.85), round(bg.height * 0.85)), Image.LANCZOS).crop((120, 260, 120 + W, 260 + H))


def anchor(sp, pose):
    """Horizontal anchor: the back heel region stays put; use the bbox left third for the punch."""
    return sp.width * (0.5 if pose == "idle" else 0.40)


def place(frame, sp, cx, feet, sx=1.0, sy=1.0, alpha=1.0, flash=0.0, ax=0.5):
    if sx != 1.0 or sy != 1.0:
        sp = sp.resize((max(1, round(sp.width * sx)), max(1, round(sp.height * sy))), Image.BILINEAR)
    if flash:
        a = sp.getchannel("A")
        sp = Image.blend(sp.convert("RGB"), Image.new("RGB", sp.size, (255, 255, 255)), flash).convert("RGBA")
        sp.putalpha(a)
    if alpha < 1.0:
        sp = sp.copy()
        sp.putalpha(sp.getchannel("A").point(lambda v: int(v * alpha)))
    frame.alpha_composite(sp, (round(cx - sp.width * ax), round(feet - sp.height)))


def shadow(frame, cx, w):
    sh = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse((cx - w / 2, FEET - 10, cx + w / 2, FEET + 12), fill=(0, 0, 0, 150))
    frame.alpha_composite(sh)


ease = lambda t: 1 - (1 - t) ** 3
frames, labels = [], []
DX0, HX0 = 300, 585
for f in range(54):
    fr = bg.copy()
    hx, hflash, hsy = HX0, 0.0, 1.0
    pose, dx, sy, smear = "idle", DX0, 1.0 + 0.012 * math.sin(f / 30 * 2 * math.pi * 0.8), 0
    if 8 <= f < 13:            # anticipation: pull back 14 px, squash 2%
        t = (f - 8) / 4
        dx, sy, label = DX0 - 14 * ease(t), 1 - 0.02 * t, "pull back"
    elif f == 13:              # swap + smear, mid-lunge
        pose, dx, smear, label = "punch", DX0 + 55, 3, "swap + smear"
    elif 14 <= f < 21:         # contact and hit-stop (7 frames ~ 230 ms)
        pose, dx, label = "punch", DX0 + 90, "hit-stop"
        hx = HX0 + 20 + (4 if f % 2 else -4)
        hflash = 0.7 if f < 16 else 0.0
    elif 21 <= f < 33:         # ease back; target knockback eases home
        t = (f - 21) / 11
        pose = "punch" if f < 26 else "idle"
        dx, label = DX0 + 90 * (1 - ease(t)), "recover"
        hx = HX0 + 20 * (1 - ease(t))
    else:
        label = "idle breathing"
    shadow(fr, hx, 150)
    place(fr, hood, hx, FEET, sy=1.0 + 0.012 * math.sin(f / 30 * 2 * math.pi * 0.7 + 1), flash=hflash)
    sp = det[pose]
    shadow(fr, dx + (40 if pose == "punch" else 0), 150)
    for s in range(smear, 0, -1):
        place(fr, sp, dx - 26 * s, FEET, alpha=0.22, ax=anchor(sp, pose) / sp.width)
    place(fr, sp, dx, FEET, sy=sy if pose == "idle" else 1.0, ax=anchor(sp, pose) / sp.width)
    frames.append(fr.convert("RGB"))
    labels.append(label)

frames[0].save(OUT / "tween_punch.gif", save_all=True, append_images=frames[1:], duration=33, loop=0)
keys = [0, 10, 13, 15, 19, 24, 28, 40]
font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Futura.ttc", 20)
strip = Image.new("RGB", (4 * 480 + 30, 2 * 300 + 10), (10, 10, 13))
for i, k in enumerate(keys):
    t = frames[k].resize((480, 270), Image.LANCZOS)
    d = ImageDraw.Draw(t)
    d.rectangle((0, 0, 480, 28), fill=(10, 10, 13))
    d.text((8, 3), f"f{k:02d}  {k * 33} ms  {labels[k]}", font=font, fill=(239, 228, 201))
    strip.paste(t, ((i % 4) * 490, (i // 4) * 310))
strip.save(OUT / "tween_punch_strip.png")

# pose-swap measurements after normalisation: head (hat crown) jump and figure height change
def crown(sp, cx, ax):
    a = sp.getchannel("A"); top = a.crop((0, 0, sp.width, 12)).getbbox()
    return (cx - sp.width * ax + (top[0] + top[2]) / 2, FEET - sp.height)

ci = crown(det["idle"], DX0, 0.5)
cp = crown(det["punch"], DX0 + 90, anchor(det["punch"], "punch") / det["punch"].width)
rep = {"detective_idle_px": list(det["idle"].size), "detective_punch_px": list(det["punch"].size),
       "crown_jump_px": [round(cp[0] - ci[0]), round(cp[1] - ci[1])],
       "punch_height_vs_idle": round(det["punch"].height / det["idle"].height, 3),
       "frames": len(frames), "ms": len(frames) * 33}
json.dump(rep, open(OUT / "tween_report.json", "w"), indent=1)
print(json.dumps(rep))
