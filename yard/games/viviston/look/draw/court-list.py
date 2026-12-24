# court-list.py: the list of the Court on which every ship that it has sunk is struck out: twelve stones of its great wall, a ship cut into each, one stone left out under hers, where the reward stands. Hers is not struck out here: the page does that.
# Run with OpenCV: python court-list.py
import os
import cv2
import numpy as np
ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art')
SHIPS = [['oxpecker', 'whale-2', 'stop-port', 'bays-sperm-bare', 'albatross', 'runner'], ['whale', 'lapwing', 'magpie', None, 'winter-garden', 'usher-boat']]
HERS, GOLD, UP = (0, 3), np.array([104, 176, 214], np.float32), 3
load = lambda name: cv2.imread(os.path.join(ART, name + '.webp'), cv2.IMREAD_UNCHANGED).astype(np.float32)
wall = cv2.resize(load('sentence-blocks'), None, fx=UP / 2, fy=UP / 2, interpolation=cv2.INTER_LANCZOS4); H, W = wall.shape[:2]
pitch = (W / 6, H / 2)
def moved(m, x, y): return cv2.warpAffine(m, np.float32([[1, 0, x], [0, 1, y]]), (m.shape[1], m.shape[0]))
def cut(m, deep=0.5):
    """What is let into the stone: dark inside, darker under its upper left edge, and a light edge at its lower right."""
    m = cv2.GaussianBlur(np.clip(m, 0, 1), (0, 0), 0.8); shade = m * (1 - moved(cv2.GaussianBlur(m, (0, 0), 3), 7, 9)); light = np.clip(moved(m, 4, 5) - m, 0, 1)
    wall[..., :3] *= (1 - deep * m)[..., None]; wall[..., :3] *= (1 - 0.75 * np.clip(shade, 0, 1))[..., None]; wall[..., :3] += (light * 46)[..., None]
for row, ships in enumerate(SHIPS):
    for col, name in enumerate(ships):
        left, top = col * pitch[0] + 0.075 * pitch[0], row * pitch[1] + 0.02 * pitch[1]; wide, high = 0.9 * pitch[0], 0.8 * pitch[1]
        if name is None:
            # The stone is gone: one looks into the hole, along its left side, and on to its floor.
            x0, y0, x1, y1 = [round(v) for v in (left + 0.02 * wide, top + 0.03 * high, left + 0.98 * wide, top + 1.16 * high)]
            hole = np.zeros((y1 - y0, x1 - x0, 3), np.float32); hh, hw = hole.shape[:2]; yy, xx = np.mgrid[0:hh, 0:hw].astype(np.float32); deep = 0.16 * hw
            hole[:] = (22, 15, 17); side = xx < deep * (1 - np.maximum(0, (yy - 0.86 * hh) / (0.14 * hh))); hole[side] = (52, 44, 45); floor = yy > 0.86 * hh; hole[floor & ~side] = (86, 78, 78); hole *= (0.72 + 0.28 * (yy / hh))[..., None]
            wall[y0:y1, x0:x1, :3] = hole; wall[y0:y1, x0:x1, 3] = 255; continue
        ship = load(name)[..., 3] / 255; k = min((0.92 if (row, col) == HERS else 0.8) * wide / ship.shape[1], (0.46 if name in ('runner', 'usher-boat') else 0.66) * high / ship.shape[0]); ship = cv2.resize(ship, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); h, w = ship.shape
        m = np.zeros((H, W), np.float32); x, y = round(left + (wide - w) / 2), round(top + (high - h) / 2); m[y:y + h, x:x + w] = ship; cut(m)
        if (row, col) == HERS: print('hers, in dots of the picture:', [round(v / UP) for v in (left, top, wide, high)]); continue
        line = np.zeros((H, W), np.float32); at = round(top + 0.5 * high); cv2.line(line, (round(left + 0.05 * wide), at), (round(left + 0.95 * wide), at), 1.0, 11, cv2.LINE_AA); cut(line, 0.72)
        thin = np.zeros((H, W), np.float32); cv2.line(thin, (round(left + 0.055 * wide), at + 1), (round(left + 0.945 * wide), at + 1), 1.0, 5, cv2.LINE_AA); wall[..., :3] = wall[..., :3] * (1 - 0.7 * thin[..., None]) + 0.7 * thin[..., None] * GOLD * 0.62
wall[..., :3] *= wall[..., 3:] / 255; out = cv2.resize(wall, (round(W / UP), round(H / UP)), interpolation=cv2.INTER_AREA); a = np.maximum(out[..., 3:], 1) / 255; out[..., :3] /= a
at = os.path.join(ART, 'court-list.webp'); cv2.imwrite(at, np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(out.shape, os.path.getsize(at))
