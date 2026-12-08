"""Draft-1's places in code: each act's ground as a printed cross-section, its dark and its light (story 5.2, 5.3).

None is led by wood, earth or flame. Act 1: frost-white turf over blue-grey slate with quartz seams, moonlight, green
curtains and moss-lamps. Act 2: white salt, sea-glass crusts, lilac shadow, the brine's cold cyan. Act 3: violet and
indigo gem-rock veined with pale metal, the caged sun's white from everywhere, so nothing casts a shadow.
"""
import math

from PIL import Image, ImageDraw

from print_kit import INK, SS, Plate, g_lamp, rgb

ACTS = {
    1: dict(name="The Fell", bands=["slate_lt", "slate", "#5B74A0", "slate_dk", "#5B74A0", "slate_dk"], seam="quartz",
            wall="#8FA5C9", wall2="#A9BCD8", floor="slate", floor2="slate_lt", dark="deep", dark2="#3A4684",
            rings=["#C4E8D6", "#B2D6DA", "#A3C1DC"], shadow=True),
    2: dict(name="The Salt", bands=["salt", "salt_sh", "#E7EEF0", "seaglass", "salt_sh", "#CFC6EA"], seam="seaglass",
            wall="#EEF3F1", wall2="#DDE6EE", floor="#E4ECEF", floor2="seaglass", dark="#6E67B4", dark2="#9C92D2",
            rings=["#BDEFF2", "#D3F3F4", "#E6F6F5"], shadow=True),
    3: dict(name="The Noon Hall", bands=["violet", "violet_dk", "#5A4AA6", "violet", "#7D68C4", "violet_dk"], seam="metal",
            wall="noon", wall2="lilac_lt", floor="lilac", floor2="lilac_lt", dark=None, dark2=None,
            rings=["noon", "noon", "noon"], shadow=False),
}


def wavy(pl, x0, x1, y, amp, n, phase):
    return [(x0 + (x1 - x0) * k / n, y + amp * math.sin(k * 1.7 + phase) + pl.rng.uniform(-amp / 3, amp / 3)) for k in range(n + 1)]


def strata(pl, act, x0, x1, y0, y1, n=6):
    """Horizontal floors of the ground, each a flat ink between carved wavy lines, with the act's seams."""
    a = ACTS[act]
    edges = [wavy(pl, x0 - 20, x1 + 20, y0 + (y1 - y0) * k / n, 6 if k else 0, 12, k * 1.3) for k in range(n + 1)]
    for k in range(n):
        top, bot = edges[k], edges[k + 1]
        pl.poly(top + bot[::-1], a["bands"][k % len(a["bands"])], key=None, offset=(0, 0), jitter=0)
        if k:
            pl.line(top, "key", 2.2)
    # seams: thin carved veins running along the floors
    for k in range(n):
        y = y0 + (y1 - y0) * (k + 0.5) / n
        xs = x0 + pl.rng.uniform(0, (x1 - x0) * 0.6)
        pts = [(xs + 26 * j, y + 4 * math.sin(j * 0.9 + k)) for j in range(pl.rng.randint(4, 9))]
        pl.line(pts, a["seam"], 4.0 if act != 3 else 2.4)
    if act == 3:  # crystals in the gem-rock
        for _ in range(7):
            cx, cy = pl.rng.uniform(x0, x1), pl.rng.uniform(y0 + 10, y1 - 10)
            crystal(pl, cx, cy, pl.rng.uniform(16, 30), pl.rng.choice(["lilac", "seaglass", "lilac_lt"]))
    if act == 2:  # the old sea's ripples, kept in the salt
        for _ in range(4):
            cx, cy = pl.rng.uniform(x0, x1), pl.rng.uniform(y0 + 10, y1 - 10)
            for r in (10, 18):
                pl.d.arc([(cx - r) * SS, (cy - r / 2) * SS, (cx + r) * SS, (cy + r / 2) * SS], 200, 340, fill=rgb("salt_sh"), width=3 * SS)


def crystal(pl, cx, cy, r, fill):
    pts = [(cx, cy - r), (cx + r * 0.45, cy - r * 0.2), (cx + r * 0.35, cy + r * 0.6), (cx - r * 0.35, cy + r * 0.6), (cx - r * 0.45, cy - r * 0.2)]
    pl.poly(pts, fill, width=2.0, offset=(1, 0.6), jitter=0)
    pl.line([(cx, cy - r), (cx, cy + r * 0.6)], "key", 1.2)


def night_sky(pl, x0, x1, y0, y1):
    """Act 1's sky over the Fell: the night that stayed, green curtains at its edge, the moon. It never changes."""
    pl.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], "night", key=None, offset=(0, 0), jitter=0)
    h = y1 - y0
    # the green curtains: long ribbons that lean across the sky, as the generated pictures print them
    for k, (base, amp, thick, ink, phase) in enumerate([(0.36, 0.1, 0.26, "seaglass", 0.0), (0.62, 0.08, 0.16, "moss", 2.6)]):
        n = 24
        top, bot = [], []
        for j in range(n + 1):
            x = x0 - 20 + (x1 - x0 + 40) * j / n
            yc = y0 + h * (base + amp * math.sin(j * 0.32 + phase)) - h * 0.18 * (j / n - 0.5)
            t = h * thick * (0.6 + 0.4 * math.sin(j * 0.55 + phase * 2))
            top.append((x, yc - t / 2))
            bot.append((x, yc + t / 2))
        pl.poly(top + bot[::-1], ink, key=None, offset=(0, 0), jitter=0)
        for j in range(2, n, 4):  # the curtain's carved folds
            x, yt = top[j]
            pl.line([(x, yt + 3), (x + 3, bot[j][1] - 3)], "night", 2.0)
    mx = x0 + (x1 - x0) * 0.66
    pl.ellipse((mx - 22, y0 + h * 0.18, mx + 22, y0 + h * 0.18 + 44), "quartz", width=2)


def turf(pl, x0, x1, y):
    pts = wavy(pl, x0 - 20, x1 + 20, y, 5, 16, 0.4)
    pl.poly(pts + [(x1 + 20, y + 26), (x0 - 20, y + 26)], "frost", width=2.4, offset=(0, 0), jitter=0)
    for k in range(40):
        x = x0 + (x1 - x0) * k / 40 + pl.rng.uniform(0, 12)
        pl.line([(x, y + 6), (x + 4, y - 4)], "sky", 2)


def chamber(pl, act, x0, y0, x1, y1, floor_y, light=None):
    """The fight's room: a cut in the ground with the act's wall, its dark at the edges and its own light.
    light: (cx, cy, r) of the place's light; the rings are flat inks, as a print lays them, never a gradient."""
    a = ACTS[act]
    w, h = x1 - x0, y1 - y0
    outline = [(x0 + w * u, y0 + h * v) for u, v in [(0.0, 0.18), (0.05, 0.05), (0.22, 0.0), (0.5, 0.03), (0.78, 0.0), (0.95, 0.06),
                                                     (1.0, 0.2), (1.0, 1.0), (0.0, 1.0)]]
    outline = pl.jitter(outline, 6)
    mask = Image.new("L", pl.im.size, 0)
    ImageDraw.Draw(mask).polygon(pl.p(outline), fill=255)
    room = Image.new("RGBA", pl.im.size, rgb(a["wall"]))
    rd = ImageDraw.Draw(room)
    sub = Plate(pl.w, pl.h, ground=None, seed=11)
    sub.im, sub.d = room, rd
    # the back wall's two inks: a band of the paler ink and a few carved facets
    sub.poly([(x0, y0 + h * 0.45), (x1, y0 + h * 0.38), (x1, floor_y), (x0, floor_y)], a["wall2"], key=None, offset=(0, 0), jitter=3)
    for k in range(5):
        fx = x0 + w * (0.12 + 0.19 * k) + sub.rng.uniform(-20, 20)
        sub.line([(fx, y0 + h * 0.15), (fx + 18, y0 + h * 0.35)], "key" if act != 3 else "lilac", 1.6)
    if a["dark"]:  # the dark at the edge of the light: two flat inks closing in from the sides
        for side in (0, 1):
            xs = x0 if side == 0 else x1
            d = 1 if side == 0 else -1
            for ink, reach in ((a["dark2"], 0.2), (a["dark"], 0.13)):
                edge = [(xs + d * w * reach * (0.75 + 0.25 * math.sin(t * 2.3 + side)) + d * sub.rng.uniform(-10, 10), y0 + h * t / 10) for t in range(11)]
                sub.poly([(xs, y0)] + edge + [(xs, y1)], ink, key=None, offset=(0, 0), jitter=0)
    if light:
        cx, cy, r = light
        for k, ink in enumerate(a["rings"]):
            rr = r * (1 - 0.28 * k)
            sub.ellipse((cx - rr * 1.5, cy - rr * 0.8, cx + rr * 1.5, cy + rr * 0.8), ink, key=None, offset=(0, 0))
    # each place's own marks on the room: rime at the roof and a quartz seam (Fell), salt crystals (Salt), gem crystals (Hall)
    if act == 1:
        sub.line([(x0 + w * 0.3, y0 + h * 0.12), (x0 + w * 0.42, y0 + h * 0.3), (x0 + w * 0.55, y0 + h * 0.34), (x0 + w * 0.7, y0 + h * 0.55)], "quartz", 5)
        for k in range(26):
            fx = x0 + w * (0.06 + 0.88 * k / 25) + sub.rng.uniform(-8, 8)
            top = y0 + h * 0.04 + 10 * math.sin(k)
            ln = sub.rng.uniform(16, 44)
            sub.poly([(fx - 7, top), (fx + 7, top), (fx + 1, top + ln)], "frost", key="key", width=1.4, offset=(0.8, 0.5), jitter=0)
    elif act == 2:
        for cx, n in ((x0 + w * 0.08, 4), (x0 + w * 0.93, 5), (x0 + w * 0.57, 3)):
            for k in range(n):  # a cluster of salt crystals, each leaning its own way
                hgt = sub.rng.uniform(22, 64)
                wid = sub.rng.uniform(8, 16)
                lean = sub.rng.uniform(-0.5, 0.5) * hgt
                bx = cx + (k - n / 2) * 13 + sub.rng.uniform(-4, 4)
                sub.poly([(bx - wid / 2, floor_y + 2), (bx - wid / 2 + lean * 0.7, floor_y - hgt * 0.72), (bx + lean, floor_y - hgt),
                          (bx + wid / 2 + lean * 0.7, floor_y - hgt * 0.72), (bx + wid / 2, floor_y + 2)],
                         "salt" if k % 2 else "salt_sh", width=1.6, offset=(0.8, 0.5), jitter=0)
    elif act == 3:
        for k in range(4):
            vx = x0 + w * (0.1 + 0.25 * k)
            sub.line([(vx, y0 + h * 0.1), (vx + 30, y0 + h * 0.3), (vx + 10, y0 + h * 0.5)], "metal", 3)
        for cx, n in ((x0 + w * 0.06, 4), (x0 + w * 0.36, 3), (x0 + w * 0.97, 4)):
            for k in range(n):
                crystal(sub, cx + (k - n / 2) * 22, floor_y - 18 - (k % 2) * 10, sub.rng.uniform(22, 36), "lilac" if k % 2 else "seaglass")
    # the floor
    sub.poly([(x0 - 10, floor_y), (x1 + 10, floor_y - 4), (x1 + 10, y1 + 10), (x0 - 10, y1 + 10)], a["floor"], key="key", width=2.4, offset=(0, 0), jitter=2)
    for k in range(6):
        fx = x0 + w * (0.08 + 0.16 * k)
        sub.line([(fx, floor_y + 10), (fx + 40, floor_y + 14)], a["floor2"], 3)
    pl.im.paste(room, (0, 0), mask)
    pl.line(outline + [outline[0]], "key", 3.0)
    return outline


def lampstone(pl, cx, floor_y, s=1.0):
    """A lampstone set down: a built light that stays (story 6.2, 5.3)."""
    g_lamp(pl, cx - 22 * s, floor_y - 40 * s, 44 * s)


def cage(pl, cx, top, bottom, w):
    """The caged sun at the back of the Noon Hall: bars of ripened metal, white inside, a touch of gold at its heart."""
    pl.ellipse((cx - w * 0.42, top + (bottom - top) * 0.25, cx + w * 0.42, bottom - (bottom - top) * 0.15), "noon", width=0, offset=(0, 0))
    pl.ellipse((cx - 10, (top + bottom) / 2 - 10, cx + 10, (top + bottom) / 2 + 10), "gold", key=None, offset=(0, 0))
    for k in range(7):
        x = cx - w / 2 + w * k / 6
        pl.line([(x, top + abs(k - 3) * 10), (x, bottom)], "violet_dk", 5)
    pl.d.arc([(cx - w / 2) * SS, top * SS, (cx + w / 2) * SS, (top + 80) * SS], 180, 360, fill=rgb("violet_dk"), width=6 * SS)
    pl.line([(cx - w / 2 - 10, bottom), (cx + w / 2 + 10, bottom)], "violet_dk", 8)


def cottage(pl, x, y, s=1.0):
    pl.poly([(x, y), (x + 40 * s, y), (x + 40 * s, y - 24 * s), (x, y - 24 * s)], "slate_lt", width=2, offset=(1, 0.6), jitter=0.5)
    pl.poly([(x - 6 * s, y - 22 * s), (x + 20 * s, y - 42 * s), (x + 46 * s, y - 22 * s)], "slate_dk", width=2, offset=(1, 0.6), jitter=0.5)
    pl.rrect((x + 14 * s, y - 14 * s, x + 24 * s, y - 4 * s), 1, "lamp", width=1.4, offset=(0, 0))
