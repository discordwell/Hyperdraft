"""Key frames of the art-pipeline rig (pull-back, swap + lunge, hit-stop, target flash and shake,
knockback, return) built from the real sprites, to judge whether pose swaps plus code tweens read
as animation in this style. Also writes a GIF of the full 30 fps sequence.

  python3 tween_strip.py
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw

from inkui import INK, PAPER, SPOT, layer, paint
from mock import sprite

A = Path(__file__).resolve().parent.parent
W, H, BASE = 1100, 560, 500


def frame(bg, det, dx, foe, fx, sx=1.0, sy=1.0, flash=False, smear=0, label=""):
    c = bg.copy()
    for im, cx, kx, ky, fl in ((det, 300 + dx, sx, sy, False), (foe, 800 + fx, 1.0, 1.0, flash)):
        im2 = im.resize((max(1, int(im.width * kx)), max(1, int(im.height * ky))), Image.LANCZOS)
        if fl:  # hit flash: the figure filled with paper, inside its own silhouette
            solid = Image.new("RGBA", im2.size, PAPER + (255,))
            solid.putalpha(im2.getchannel("A"))
            im2 = solid
        c.alpha_composite(im2, (int(cx - im2.width / 2), BASE - im2.height))
    if smear:  # speed lines drawn in ink behind the fist, not a blur
        x0 = 300 + dx - 40
        d = lambda dr, s: [dr.rectangle([0, (i * 22) * s, (smear - i * 30) * s, (i * 22 + 7) * s], fill=255)
                           for i in range(4)]
        paint(c, (x0 - smear, 150), layer((smear, 90), d, seed=3, amp=40), INK)
    ImageDraw.Draw(c).text((10, 8), label, fill=INK)
    return c


def main():
    bg = Image.new("RGBA", (W, H), SPOT["amber"] + (255,))
    ImageDraw.Draw(bg).rectangle([0, BASE, W, H], fill=INK)
    idle, punch = sprite("detective", "detective_idle"), sprite("detective", "detective_punch")
    foe_idle, foe_hit = sprite("hoodlum", "hoodlum_idle"), sprite("hoodlum", "hoodlum_idle")
    keys = [
        ("idle", dict(det=idle, dx=0, foe=foe_idle, fx=0)),
        ("idle breath +1.5%", dict(det=idle, dx=0, foe=foe_idle, fx=0, sy=1.015, sx=0.995)),
        ("pull-back 100ms", dict(det=idle, dx=-24, foe=foe_idle, fx=0, sx=0.97, sy=1.02)),
        ("swap + lunge 90px", dict(det=punch, dx=90, foe=foe_idle, fx=0, smear=180)),
        ("hit-stop: flash", dict(det=punch, dx=90, foe=foe_hit, fx=4, flash=True)),
        ("knockback 20px", dict(det=punch, dx=70, foe=foe_hit, fx=20)),
        ("return, swap back", dict(det=idle, dx=20, foe=foe_idle, fx=8)),
        ("idle", dict(det=idle, dx=0, foe=foe_idle, fx=0)),
    ]
    tiles = [frame(bg, label=l, **kw) for l, kw in keys]
    tw, th = W // 2, H // 2
    strip = Image.new("RGB", (tw * 4, th * 2), PAPER)
    for i, t in enumerate(tiles):
        strip.paste(t.convert("RGB").resize((tw, th), Image.LANCZOS), ((i % 4) * tw, (i // 4) * th))
    strip.save(A / "mock" / "tween_strip.png")
    # crossfade check: what a 50% blend between idle and punch looks like in a 3-ink style
    ghost = Image.blend(frame(bg, det=idle, dx=45, foe=foe_idle, fx=0), frame(bg, det=punch, dx=45, foe=foe_idle,
                                                                             fx=0), 0.5)
    ghost.convert("RGB").save(A / "mock" / "tween_crossfade_50.png")
    # 30 fps GIF of the sequence
    seq = []
    for t in range(24):   # idle breathing, 0.8 s
        import math
        b = math.sin(t / 24 * 2 * math.pi) * 0.012
        seq.append(frame(bg, det=idle, dx=0, foe=foe_idle, fx=0, sy=1 + b, sx=1 - b / 3))
    for t in range(3):    # pull-back
        seq.append(frame(bg, det=idle, dx=-8 * (t + 1), foe=foe_idle, fx=0, sx=0.99, sy=1.01))
    for t in range(3):    # swap + lunge
        seq.append(frame(bg, det=punch, dx=30 * (t + 1), foe=foe_idle, fx=0, smear=180 - t * 40))
    for t in range(4):    # hit-stop with flash and shake
        seq.append(frame(bg, det=punch, dx=90, foe=foe_hit, fx=4 if t % 2 else -4, flash=t < 2))
    for t in range(9):    # knockback eases back over 0.3 s
        k = 1 - (t / 9)
        seq.append(frame(bg, det=punch if t < 3 else idle, dx=int(90 * k * 0.8), foe=foe_idle, fx=int(20 * k)))
    seq += [frame(bg, det=idle, dx=0, foe=foe_idle, fx=0)] * 10
    seq = [s.convert("RGB").resize((W // 2, H // 2), Image.LANCZOS) for s in seq]
    seq[0].save(A / "mock" / "tween.gif", save_all=True, append_images=seq[1:], duration=33, loop=0)
    print(json.dumps({"strip": str(A / "mock/tween_strip.png"), "gif_frames": len(seq)}))


if __name__ == "__main__":
    main()
