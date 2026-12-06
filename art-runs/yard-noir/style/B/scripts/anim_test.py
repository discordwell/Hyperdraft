"""Tween test: three detective poses plus code motion, per the art-pipeline.md rig (idle breathing, 100 ms pull-back,
swap to the attack pose with a smear, 90 px lunge, hit-stop, target flash, +-4 px shake and 20 px knockback, return),
then a swap to the examine pose. Writes ../measure/anim_test.gif (30 fps) and ../measure/anim_strip.png (9 frames)."""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import mock as M  # noqa: E402
import paint as P  # noqa: E402

B = M.B
FPS = 30
BG = M.background('alley')
POSE = {n: M.sized(n) for n in ('detective_idle', 'detective_punch', 'detective_examine', 'hoodlum_idle')}


def centroid_x(sp):
    a = np.asarray(sp.getchannel('A')).astype(float)
    return float((a.sum(0) * np.arange(a.shape[1])).sum() / a.sum())


ANCHOR = {n: centroid_x(sp) for n, sp in POSE.items()}  # pivot: mass centroid x, feet on the baseline


def smear(sp, px=26):
    acc = Image.new('RGBA', (sp.width + px, sp.height), (0, 0, 0, 0))
    for i in range(0, px + 1, 3):
        layer = Image.new('RGBA', acc.size, (0, 0, 0, 0))
        layer.alpha_composite(sp, (i, 0))
        a = np.asarray(layer).astype(float)
        a[..., 3] *= 0.35 if i < px else 1.0
        acc.alpha_composite(Image.fromarray(a.astype(np.uint8), 'RGBA'))
    return acc


def flash(sp, k):
    a = np.asarray(sp).astype(float)
    a[..., :3] = a[..., :3] * (1 - k) + 255 * k
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def put(c, sp, anchor_x, cx, sy=1.0):
    if sy != 1.0:
        sp = sp.resize((sp.width, round(sp.height * sy)), Image.BICUBIC)
    P.over(c, sp, cx - anchor_x, M.BASE_Y - sp.height)


def ease_out(t):
    return 1 - (1 - t) ** 3


def frame(ms):
    c = BG.copy()
    det_x, hood_x = 640, 1240
    pose, dx, sy, sm = 'detective_idle', 0.0, 1 + 0.012 * math.sin(ms / 1000 * 2 * math.pi * 0.8), False
    hood_dx, hood_flash, hood_pose = 0.0, 0.0, 'hoodlum_idle'
    if 600 <= ms < 700:            # pull back
        dx = -24 * ease_out((ms - 600) / 100)
    elif 700 <= ms < 790:          # swap + lunge with smear on the first frames
        pose, sm = 'detective_punch', ms < 760
        dx = -24 + 114 * ease_out((ms - 700) / 90)
    elif 790 <= ms < 900:          # hit-stop hold, target reacts
        pose, dx = 'detective_punch', 90
        hood_flash = 0.85 if ms < 840 else 0.3
        hood_dx = 20 + (4 if (ms // 33) % 2 else -4)
    elif 900 <= ms < 1200:         # return
        k = ease_out((ms - 900) / 300)
        pose = 'detective_punch' if ms < 960 else 'detective_idle'
        dx = 90 * (1 - k)
        hood_dx = 20 * (1 - k)
    elif ms >= 1300:               # investigate
        pose = 'detective_examine'
    sp = POSE[pose]
    put(c, flash(POSE[hood_pose], hood_flash) if hood_flash else POSE[hood_pose], ANCHOR[hood_pose], hood_x + hood_dx)
    if sm:
        put(c, smear(sp), ANCHOR[pose] + 26, det_x + dx)
    else:
        put(c, sp, ANCHOR[pose], det_x + dx, sy if pose == 'detective_idle' else 1.0)
    return c.crop((320, 300, 1600, 1020)).convert('RGB')


if __name__ == '__main__':
    times = list(range(0, 1800, 1000 // FPS))
    frames = [frame(t).resize((640, 360), Image.LANCZOS) for t in times]
    frames[0].save(B / 'measure' / 'anim_test.gif', save_all=True, append_images=frames[1:], duration=1000 // FPS, loop=0)
    picks = [0, 650, 700, 733, 800, 866, 1000, 1200, 1500]
    strip = Image.new('RGB', (640 * 3, 360 * 3))
    for i, t in enumerate(picks):
        f = frame(t).resize((640, 360), Image.LANCZOS)
        ImageDraw.Draw(f).text((10, 8), f'{t} ms', fill=(255, 255, 255))
        strip.paste(f, ((i % 3) * 640, (i // 3) * 360))
    strip.save(B / 'measure' / 'anim_strip.png')
    print(len(frames), 'frames')
