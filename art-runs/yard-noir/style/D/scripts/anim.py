#!/usr/bin/env python3
"""Tween test: the art-pipeline rig (idle breathing, pull-back, pose swap with lunge, hit-stop, target shake
and knockback) driven in code over the alley, using only the poses generated here. Also an onion skin of
idle over punch and examine at the recipe's constant scale, feet aligned.

  python3 anim.py  -> mock/tween_punch.gif, mock/onion_det.png
"""
import json
import math
from pathlib import Path

from PIL import Image, ImageChops

from compose import BASE, background

ROOT = Path(__file__).resolve().parent.parent
REP = json.loads((ROOT / "norm/report.json").read_text())
FPS = 25  # GIF delays are whole centiseconds; 40 ms is exact
CROP = (180, 250, 1500, 830)  # the stage band of the 1920x1080 mock


def sprite(name):
    return Image.open(ROOT / "norm" / f"{name}.png").convert("RGBA")


def main():
    bg = background(ROOT / "bg/bg_alley.png")
    poses = {n: sprite(n) for n in ("det_idle", "det_punch", "hood_idle")}
    feet = {n: REP[n]["feet_x"] for n in poses}
    det_x, hood_x = 470, 1250

    def draw(frame, name, x, sx=1.0, sy=1.0, alpha=1.0, flash=0.0):
        im = poses[name]
        if sx != 1.0 or sy != 1.0:
            im = im.resize((max(1, round(im.width * sx)), max(1, round(im.height * sy))), Image.BICUBIC)
        if flash:
            cream = Image.new("RGBA", im.size, (241, 230, 204, 255))
            im = Image.composite(Image.blend(im, cream, flash), im, im.getchannel("A"))
            im.putalpha(poses[name].resize(im.size).getchannel("A"))
        if alpha < 1.0:
            im = im.copy()
            im.putalpha(im.getchannel("A").point(lambda v: round(v * alpha)))
        frame.alpha_composite(im, (round(x - feet[name] * sx), BASE - im.height))

    frames, durs = [], []
    T = 2.4
    n = int(T * FPS)
    for i in range(n):
        t = i / FPS
        f = bg.copy()
        breath = 1 + 0.012 * math.sin(t * 2 * math.pi / 1.6)
        # detective timeline
        if t < 0.6:
            draw(f, "det_idle", det_x, 1, breath)
        elif t < 0.7:  # pull back
            k = (t - 0.6) / 0.1
            draw(f, "det_idle", det_x - 22 * k, 1 - 0.02 * k, breath)
        elif t < 0.78:  # swap + lunge, with one cut-paper afterimage
            k = (t - 0.7) / 0.08
            draw(f, "det_idle", det_x - 22 + 50 * k, 1, 1, alpha=0.35)
            draw(f, "det_punch", det_x - 22 + 112 * k)
        elif t < 0.93:  # hit-stop
            draw(f, "det_punch", det_x + 90)
        elif t < 1.35:  # hold, then ease back
            k = min(1, (t - 0.93) / 0.42)
            e = 1 - (1 - k) ** 3
            draw(f, "det_punch" if k < 0.45 else "det_idle", det_x + 90 * (1 - e))
        else:
            draw(f, "det_idle", det_x, 1, breath)
        # hoodlum timeline: shake +-4 px during hit-stop, flash, 20 px knockback easing back over 0.3 s
        if 0.78 <= t < 0.93:
            sh = 4 * (1 if (i % 2) else -1)
            # a two-frame cream flash, not a grey blend: a cut-out is either lit through or not
            draw(f, "hood_idle", hood_x + 20 + sh, flash=1.0 if t - 0.78 < 0.08 else 0.0)
        elif 0.93 <= t < 1.23:
            k = (t - 0.93) / 0.3
            draw(f, "hood_idle", hood_x + 20 * (1 - k) ** 2, 1, 1 + 0.01 * math.sin(t * 4))
        else:
            draw(f, "hood_idle", hood_x, 1, 1 + 0.012 * math.sin(t * 2 * math.pi / 1.9 + 1))
        frames.append(f.crop(CROP).convert("RGB").resize(((CROP[2] - CROP[0]) * 3 // 4, (CROP[3] - CROP[1]) * 3 // 4),
                                                         Image.LANCZOS))
        durs.append(round(1000 / FPS))
    pal = [fr.quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE) for fr in frames]
    pal[0].save(ROOT / "mock/tween_punch.gif", save_all=True, append_images=pal[1:], duration=durs, loop=0,
                optimize=True)
    # a contact strip of key frames
    keys = [int(x * FPS) for x in (0.3, 0.65, 0.74, 0.85, 1.05, 1.5)]
    kw, kh = frames[0].size
    strip = Image.new("RGB", (kw * 3 + 20, kh * 2 + 10), (40, 30, 20))
    for j, k in enumerate(keys):
        strip.paste(frames[k], ((j % 3) * (kw + 10), (j // 3) * (kh + 10)))
    strip.save(ROOT / "mock/tween_keyframes.png")

    # onion skin: idle (red) over punch and examine (black), recipe constant scale, feet aligned
    W = 900
    out = Image.new("RGBA", (W, 520), (232, 224, 204, 255))
    for j, other in enumerate(("det_punch", "det_examine")):
        o = sprite(other)
        idle = sprite("det_idle")
        base = 490
        x = 150 + j * 450
        out.alpha_composite(o, (round(x - REP[other]["feet_x"]), base - o.height))
        tint = Image.new("RGBA", idle.size, (166, 42, 36, 0))
        tint.putalpha(idle.getchannel("A").point(lambda v: v * 110 // 255))
        out.alpha_composite(tint, (round(x - REP["det_idle"]["feet_x"]), base - idle.height))
    out.convert("RGB").save(ROOT / "mock/onion_det.png")
    print("frames", n)


if __name__ == "__main__":
    main()
