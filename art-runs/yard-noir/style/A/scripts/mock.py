"""Compose a 1920x1080 battle-screen mock for one act from style A's kept assets.

  python3 mock.py act1|act3
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

from inkui import (INK, PAPER, SPOT, SS, disc_mask, font, icon_mask, icon_tumbler, layer, octagon, paint,
                   text_mask)

A = Path(__file__).resolve().parent.parent
W, H = 1920, 1080
BASELINE = 652

# Per-character scale constants: the idle pose's figure height on screen (style.md, "Character facing and scale").
IDLE_H = {"detective": 410, "hoodlum": 392, "cultist": 440, "summoned": 450}
IDLE = {"detective": "detective_idle", "hoodlum": "hoodlum_idle", "cultist": "cultist_idle",
        "summoned": "summoned_idle"}


def sprite(char, pose):
    """Crop to the alpha box, scale by the character's constant from its idle pose."""
    idle = Image.open(A / "locked" / f"{IDLE[char]}.png")
    k = IDLE_H[char] / (idle.getchannel("A").getbbox()[3] - idle.getchannel("A").getbbox()[1])
    im = Image.open(A / "locked" / f"{pose}.png")
    im = im.crop(im.getchannel("A").getbbox())
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


def place(canvas, im, cx, seed):
    """Feet on the baseline, with a flat ink ground shadow drawn in code."""
    sw = int(im.width * 0.86)
    sh = 26
    paint(canvas, (cx - sw // 2, BASELINE - sh // 2 - 2),
          layer((sw, sh), lambda d, s: d.ellipse([0, 0, sw * s, sh * s], fill=255), seed=seed, amp=30), INK)
    x, y = cx - im.width // 2, BASELINE - im.height
    canvas.alpha_composite(im, (x, y))
    return x, y, im.width, im.height


def health_bar(canvas, cx, y, hp, hpmax, spot, block=0, seed=0):
    w, h = 250, 30
    x = cx - w // 2
    paint(canvas, (x - 6, y - 6), layer((w + 12, h + 12), lambda d, s: d.rectangle([0, 0, (w + 12) * s, (h + 12) * s],
                                                                                   fill=255), seed=seed), INK)
    fw = int((w - 8) * hp / hpmax)
    paint(canvas, (x + 4, y + 4), layer((fw, h - 8), lambda d, s: d.rectangle([0, 0, fw * s, (h - 8) * s], fill=255),
                                       seed=seed + 1, amp=24), spot)
    f = font("title", 26)
    paint(canvas, (x, y - 2), text_mask((w, h + 4), f"{hp} / {hpmax}", f, (w // 2, (h + 4) // 2), stroke=3,
                                        seed=seed), INK)
    paint(canvas, (x, y - 2), text_mask((w, h + 4), f"{hp} / {hpmax}", f, (w // 2, (h + 4) // 2), seed=seed),
          PAPER)
    if block:
        bx = x - 34
        paint(canvas, (bx - 6, y - 12), disc_mask(52, seed=seed + 5), PAPER)
        paint(canvas, (bx, y - 6), disc_mask(40, seed=seed + 6), INK)
        paint(canvas, (bx, y - 6), text_mask((40, 40), str(block), font("title", 26), (20, 21), seed=seed), PAPER)


def intent(canvas, cx, y, icon, label, spot, seed=0):
    w, h = 150, 66
    x = cx - w // 2
    tag = lambda d, s: d.polygon(octagon(w, h, 14, s) + [], fill=255)
    paint(canvas, (x, y), layer((w, h), tag, seed=seed), INK)
    tail = lambda d, s: d.polygon([(0, 0), (24 * s, 0), (12 * s, 18 * s)], fill=255)
    paint(canvas, (cx - 12, y + h - 4), layer((24, 18), tail, seed=seed + 1), INK)
    paint(canvas, (x + 10, y + 9), icon_mask(icon, 48, seed=seed), spot)
    paint(canvas, (x + 58, y), text_mask((w - 64, h), label, font("title", 44), ((w - 64) // 2, h // 2 + 1),
                                         seed=seed), PAPER)


def card(art, title, cost, kind, rules, symbol, spot, seed=0):
    """A card drawn in ink: octagonal frame, paper panel, art window, cost disc, case-symbol badge."""
    cw, ch = 250, 350
    c = Image.new("RGBA", (cw + 20, ch + 20), (0, 0, 0, 0))
    o = 10
    paint(c, (o, o), layer((cw, ch), lambda d, s: d.polygon(octagon(cw, ch, 22, s), fill=255), seed=seed), INK)
    paint(c, (o, o), layer((cw, ch), lambda d, s: d.polygon(octagon(cw, ch, 16, s, inset=10), fill=255),
                           seed=seed + 1, amp=30), PAPER)
    # title band
    paint(c, (o + 10, o + 16), layer((cw - 20, 40), lambda d, s: d.polygon(
        [(14 * s, 0), ((cw - 34) * s, 0), ((cw - 20) * s, 20 * s), ((cw - 34) * s, 40 * s), (14 * s, 40 * s),
         (0, 20 * s)], fill=255), seed=seed + 2), INK)
    paint(c, (o + 10, o + 16), text_mask((cw - 20, 40), title.upper(), font("title", 27), ((cw - 20) // 2 + 8, 21),
                                         seed=seed), PAPER)
    # art window: crop the illustration to the window's aspect
    aw, ah = cw - 32, 140
    im = Image.open(art).convert("RGBA")
    r = aw / ah
    if im.width / im.height > r:
        nw = int(im.height * r)
        im = im.crop(((im.width - nw) // 2, 0, (im.width - nw) // 2 + nw, im.height))
    else:
        nh = int(im.width / r)
        im = im.crop((0, (im.height - nh) // 2, im.width, (im.height - nh) // 2 + nh))
    im = im.resize((aw, ah), Image.LANCZOS)
    ax, ay = o + 16, o + 62
    paint(c, (ax - 5, ay - 5), layer((aw + 10, ah + 10), lambda d, s: d.rectangle([0, 0, (aw + 10) * s, (ah + 10) * s],
                                                                                  fill=255), seed=seed + 3), INK)
    c.alpha_composite(im, (ax, ay))
    # type line
    ty = ay + ah + 12
    paint(c, (o, ty), text_mask((cw, 24), f"-  {kind.upper()}  -", font("type", 19), (cw // 2, 12), seed=seed), INK)
    # rules text
    f = font("body", 23)
    for i, line in enumerate(rules):
        paint(c, (o, ty + 34 + i * 27), text_mask((cw, 28), line, f, (cw // 2, 14), rough=False), INK)
    # cost disc, top-left over the frame corner
    paint(c, (0, 0), disc_mask(58, seed=seed + 4), INK)
    paint(c, (5, 5), disc_mask(48, seed=seed + 5), spot)
    paint(c, (5, 5), text_mask((48, 48), str(cost), font("title", 38), (24, 25), seed=seed), INK)
    # case-symbol badge, bottom centre over the frame edge
    bx, by = o + cw // 2 - 29, o + ch - 50
    paint(c, (bx, by), disc_mask(58, seed=seed + 6), INK)
    paint(c, (bx + 5, by + 5), disc_mask(48, seed=seed + 7), PAPER)
    paint(c, (bx + 11, by + 11), icon_mask(symbol, 36, seed=seed + 8), INK)
    return c


def case_track(canvas, spot, case_name, seq, done, turn):
    band_h = 118
    paint(canvas, (0, 0), layer((W, band_h), lambda d, s: d.rectangle([0, 0, W * s, (band_h - 12) * s], fill=255),
                                seed=11, amp=60, grain=9), INK)
    paint(canvas, (40, 14), text_mask((560, 46), "CASE  " + case_name, font("title", 40), (0, 23), anchor="lm",
                                      seed=2), PAPER)
    paint(canvas, (40, 62), text_mask((560, 34), "Crack it in order. Each card can pay one symbol.",
                                      font("body", 22), (0, 17), anchor="lm", rough=False), spot)
    n = len(seq)
    step = 92
    x0 = W // 2 - (n - 1) * step // 2
    cy = 54
    paint(canvas, (x0, cy - 3), layer(((n - 1) * step, 6), lambda d, s: d.rectangle([0, 0, (n - 1) * step * s, 6 * s],
                                                                                    fill=255), seed=4, amp=30), PAPER)
    for i, sym in enumerate(seq):
        cx = x0 + i * step
        if i < done:      # paid: spot disc, ink symbol
            paint(canvas, (cx - 34, cy - 34), disc_mask(68, seed=20 + i), spot)
            paint(canvas, (cx - 22, cy - 22), icon_mask(sym, 44, seed=30 + i), INK)
        elif i == done:   # next: paper disc ringed in spot
            paint(canvas, (cx - 40, cy - 40), disc_mask(80, seed=20 + i), spot)
            paint(canvas, (cx - 33, cy - 33), disc_mask(66, seed=40 + i), PAPER)
            paint(canvas, (cx - 23, cy - 23), icon_mask(sym, 46, seed=30 + i), INK)
        else:             # still to pay: ink disc ringed in paper
            paint(canvas, (cx - 32, cy - 32), disc_mask(64, seed=20 + i), PAPER)
            paint(canvas, (cx - 28, cy - 28), disc_mask(56, seed=40 + i), INK)
            paint(canvas, (cx - 19, cy - 19), icon_mask(sym, 38, seed=30 + i), PAPER)
    paint(canvas, (W - 360, 14), text_mask((320, 46), turn, font("title", 40), (320, 23), anchor="rm", seed=3), PAPER)
    paint(canvas, (W - 360, 62), text_mask((320, 34), "Enemies keep coming", font("body", 22), (320, 17),
                                           anchor="rm", rough=False), spot)


def energy(canvas, spot, cur, mx, drinks):
    cx, cy = 128, 830
    paint(canvas, (14, 706), layer((362, 230), lambda d, s: d.polygon(octagon(362, 230, 30, s), fill=255), seed=49,
                                   amp=60, grain=9), INK)
    # the lamp: an ink shade over a disc of spot light
    paint(canvas, (cx - 84, cy - 84), disc_mask(168, seed=50), INK)
    paint(canvas, (cx - 72, cy - 72), disc_mask(144, seed=51), spot)
    paint(canvas, (cx - 70, cy - 120), layer((140, 60), lambda d, s: d.polygon(
        [(40 * s, 0), (100 * s, 0), (140 * s, 52 * s), (0, 52 * s)], fill=255), seed=52), INK)
    paint(canvas, (cx - 72, cy - 60), text_mask((144, 120), f"{cur}/{mx}", font("title", 62), (72, 64), seed=5), INK)
    # drink tracker: two tumblers, filled ones in spot
    for i in range(2):
        x, y = cx + 100 + i * 48, cy + 14
        paint(canvas, (x - 4, y - 4), layer((52, 60), lambda d, s: d.rectangle([0, 0, 52 * s, 60 * s], fill=255),
                                            seed=64 + i), INK)
        paint(canvas, (x, y), layer((44, 52), lambda d, s: icon_tumbler(d, s, 0.44), seed=60 + i, amp=26), PAPER)
        if i < drinks:
            paint(canvas, (x + 12, y + 22), layer((20, 22), lambda d, s: d.rectangle([0, 0, 20 * s, 22 * s],
                                                                                    fill=255), seed=62 + i), spot)
    paint(canvas, (cx + 96, cy + 72), text_mask((150, 30), f"DRINKS {drinks}/2", font("type", 20), (4, 15),
                                                 anchor="lm", rough=False), PAPER)


def pile(canvas, x, y, count, label, seed):
    paint(canvas, (x - 30, y - 22), layer((140, 150), lambda d, s: d.polygon(octagon(140, 150, 22, s), fill=255),
                                          seed=seed + 40, amp=60, grain=9), INK)
    for i in range(3):
        paint(canvas, (x + i * 5, y - i * 5), layer((70, 96), lambda d, s: d.polygon(octagon(70, 96, 10, s),
                                                                                     fill=255), seed=seed + i), INK)
        paint(canvas, (x + i * 5 + 6, y - i * 5 + 6), layer((58, 84), lambda d, s: d.polygon(
            octagon(58, 84, 8, s), fill=255), seed=seed + 10 + i, amp=30), PAPER)
    paint(canvas, (x + 16, y - 4), text_mask((60, 60), str(count), font("title", 40), (30, 34), seed=seed), INK)
    paint(canvas, (x - 20, y + 96), text_mask((120, 26), label, font("type", 19), (60, 13), rough=False), PAPER)


def end_turn(canvas, spot):
    x, y, w, h = 1664, 790, 210, 74
    paint(canvas, (x, y), layer((w, h), lambda d, s: d.polygon(octagon(w, h, 16, s), fill=255), seed=70), INK)
    paint(canvas, (x + 7, y + 7), layer((w - 14, h - 14), lambda d, s: d.polygon(octagon(w - 14, h - 14, 12, s),
                                                                                  fill=255), seed=71, amp=30), spot)
    paint(canvas, (x, y), text_mask((w, h), "END TURN", font("title", 40), (w // 2, h // 2 + 2), seed=7), INK)


def hand(canvas, cards):
    n = len(cards)
    spacing = 196
    angles = [-9, -4.5, 0, 4.5, 9][:n]
    lift = [20, 6, 0, 6, 20][:n]
    for i, c in enumerate(cards):
        c = c.resize((round(c.width * 0.94), round(c.height * 0.94)), Image.LANCZOS)
        r = c.rotate(-angles[i], resample=Image.BICUBIC, expand=True)
        cx = W // 2 + (i - (n - 1) / 2) * spacing
        top = 712 + lift[i]
        canvas.alpha_composite(r, (int(cx - r.width / 2), int(top)))


def mock(act):
    if act == "act1":
        spot, bg = SPOT["amber"], A / "locked/bg_alley.png"
        suffix = ""
    elif act == "act2":  # Act 1's assets with the spot ink swapped in code; no new generation
        spot, bg = SPOT["red"], A / "locked/recolour/bg_alley_red.png"
        suffix = "_red"
    else:
        spot, bg = SPOT["green"], A / "locked/bg_lodge.png"
        suffix = "_green"
    canvas = Image.open(bg).convert("RGBA").resize((W, H), Image.LANCZOS)
    det = sprite("detective", "detective_idle")
    dcx = 480 if act == "act3" else 760
    dx, dy, dw, dh = place(canvas, det, dcx, 1)
    health_bar(canvas, dcx, BASELINE + 18, 54, 70, spot, block=6, seed=100)
    if act != "act3":
        h = "hoodlum_idle" + suffix if not suffix else "recolour/hoodlum_idle" + suffix
        foes = [("hoodlum", h, 1236, ("pipe", "9")), ("hoodlum", h, 1546, ("pipe", "6x2"))]
        hps = [(22, 30), (30, 30)]
    else:
        foes = [("cultist", "cultist_idle", 1110, ("eye", "+1")), ("summoned", "summoned_idle", 1470,
                                                                    ("claw", "14"))]
        hps = [(41, 48), (66, 66)]
    for k, ((char, pose, cx, (ic, lab)), (hp, mx)) in enumerate(zip(foes, hps)):
        x, y, w, h = place(canvas, sprite(char, pose), cx, 10 + k)
        health_bar(canvas, cx, BASELINE + 18, hp, mx, spot, seed=200 + k * 10)
        intent(canvas, cx, max(126, y - 92), ic, lab, spot, seed=300 + k)
    if act != "act3":
        case_track(canvas, spot, "THE DOCKSIDE LETTER", ["lips", "glass", "brain", "key", "key", "boot"], 2, "DAY 3")
    else:
        case_track(canvas, spot, "THE LODGE ON HILL STREET", ["key", "brain", "glass", "lips", "brain", "boot"], 3,
                   "DAY 11")
    energy(canvas, spot, 3, 3, 1)
    pile(canvas, 52, 946, 12, "DRAW", 80)
    pile(canvas, 1800, 946, 3, "DISCARD", 90)
    end_turn(canvas, spot)
    hay = A / f"locked/card_haymaker.png" if not suffix else A / f"locked/recolour/card_haymaker{suffix}.png"
    rye = A / f"locked/card_rye.png" if not suffix else A / f"locked/recolour/card_rye{suffix}.png"
    cards = [card(hay, "Haymaker", 2, "Attack", ["Deal 14 damage.", "Stagger 1."], "boot", spot, seed=500),
             card(rye, "Rye, Neat", 0, "Drink", ["Gain 2 energy.", "Take 1 Drink."], "lips", spot, seed=520),
             card(hay, "Haymaker", 2, "Attack", ["Deal 14 damage.", "Stagger 1."], "boot", spot, seed=540),
             card(rye, "Rye, Neat", 0, "Drink", ["Gain 2 energy.", "Take 1 Drink."], "lips", spot, seed=560),
             card(hay, "Haymaker+", 2, "Attack", ["Deal 18 damage.", "Stagger 2."], "boot", spot, seed=580)]
    hand(canvas, cards)
    out = A / "mock" / f"mock_{act}.png"
    canvas.convert("RGB").save(out)
    print(out)


if __name__ == "__main__":
    mock(sys.argv[1])
