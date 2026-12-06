#!/usr/bin/env python3
"""Compose the two 1920x1080 battle mocks from the generated art and the procedural UI in ui.py.

  python3 compose.py   -> mock/mock_alley.png, mock/mock_lodge.png
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from ui import (AMBER, BLACK, CREAM, GREEN, RAMP1, RAMP3, card, drop, end_turn, energy_medallion,
                health_bar, intent_tag, pile, valance)

ROOT = Path(__file__).resolve().parent.parent
W, H = 1920, 1080
BASE = 752  # feet line
REP = json.loads((ROOT / "norm/report.json").read_text())
CONTRAST = {}


def background(path, k=1.2):
    """Cover the screen, anchored at the bottom: the generated floor sits low in frame, so scale up a
    little and crop the sky to bring the floor's far edge up to the feet line."""
    bg = Image.open(path).convert("RGBA")
    s = W / bg.width * k
    bg = bg.resize((round(bg.width * s), round(bg.height * s)), Image.LANCZOS)
    out = Image.new("RGBA", (W, H))
    out.alpha_composite(bg, (0, 0), ((bg.width - W) // 2, bg.height - H, (bg.width - W) // 2 + W, bg.height))
    return out


def stand(scene, name, feet_x, scale=1.0, base=BASE):
    """Put a normalised sprite on the feet line; returns its top y and centre x."""
    sp = Image.open(ROOT / "norm" / f"{name}.png").convert("RGBA")
    fx = REP[name]["feet_x"]
    if scale != 1.0:
        sp = sp.resize((round(sp.width * scale), round(sp.height * scale)), Image.LANCZOS)
        fx *= scale
    x, y = round(feet_x - fx), base - sp.height
    # figure-ground: luminance of the scene behind the figure's body, before it is drawn
    behind = np.asarray(scene.crop((x, y, x + sp.width, y + sp.height)).convert("L"), float)
    body = np.asarray(sp.getchannel("A")) > 128
    CONTRAST[f"{scene.info.get('mock')}:{name}@{feet_x}"] = {"bg_lum_mean": round(float(behind[body].mean()), 1),
                                    "bg_lum_p10": round(float(np.percentile(behind[body], 10)), 1),
                                    "share_behind_lum_lt_60": round(float((behind[body] < 60).mean()), 3)}
    scene.alpha_composite(sp, (x, y))
    return y, x + sp.width / 2


def string(scene, x, y0, y1):
    d = ImageDraw.Draw(scene)
    d.line([(x, y0), (x, y1)], fill=CREAM + (255,), width=2)


def hang_tag(scene, tag, x, top_y, from_y=104):
    string(scene, x, from_y, top_y + 10)
    scene.alpha_composite(drop(tag, (4, 4), 90), (round(x - tag.width / 2), top_y))


def bar(scene, cur, mx, cx):
    hb = health_bar(cur, mx)
    scene.alpha_composite(drop(hb, (3, 3), 90), (round(cx - hb.width / 2), BASE + 12))


def hand(scene):
    cards = [
        ("card_haymaker", "Haymaker", 2, "Attack", ["Deal 12 damage."], ["boot"]),
        ("card_rye", "Glass of Rye", 0, "Drink", ["Gain 2 energy.", "Drunk +1."], ["lips"]),
        ("card_haymaker", "Haymaker", 2, "Attack", ["Deal 12 damage."], ["boot"]),
        ("card_rye", "Glass of Rye", 0, "Drink", ["Gain 2 energy.", "Drunk +1."], ["lips"]),
        ("card_haymaker", "Haymaker", 2, "Attack", ["Deal 12 damage."], ["boot"]),
    ]
    for i, (art, *rest) in enumerate(cards):
        c = drop(card(ROOT / "cards" / f"{art}.png", *rest), (7, 7), 120)
        ang = (i - 2) * -5
        c = c.rotate(ang, resample=Image.BICUBIC, expand=True)
        cx = W / 2 + (i - 2) * 196
        top = 792 + abs(i - 2) ** 2 * 9
        scene.alpha_composite(c, (round(cx - c.width / 2), round(top)))


def chrome(scene, steps, case_name, accent, dim, deck, discard, energy):
    v = valance(W, steps, case_name, accent, dim)
    scene.alpha_composite(v, (0, 0))
    em = energy_medallion(*energy, accent=accent)
    scene.alpha_composite(drop(em, (5, 5), 110), (52, 770))
    scene.alpha_composite(pile(deck, "Deck"), (34, 912))
    scene.alpha_composite(pile(discard, "Filed"), (W - 150, 912))
    scene.alpha_composite(drop(end_turn(accent=accent), (5, 5), 110), (W - 250, 812))


def mock_alley():
    s = background(ROOT / "bg/bg_alley.png")
    s.info["mock"] = "alley"
    top_d, cx_d = stand(s, "det_idle", 470)
    bar(s, 54, 70, cx_d)
    for fx, sc, hp, (kind, val) in ((1250, 1.0, (22, 22), ("attack", 8)), (1545, 0.96, (17, 22), ("block", 7))):
        top, cx = stand(s, "hood_idle", fx, sc)
        bar(s, *hp, cx)
        hang_tag(s, intent_tag(kind, val), cx + 10, top - 104)
    hand(s)
    chrome(s, [("boot", 2, 2, "done"), ("glass", 1, 0, "active"), ("lips", 2, 0, "open"),
               ("key", 1, 0, "open"), ("brain", 1, 0, "open")],
           "Pier Nine", AMBER, RAMP1[3], 11, 4, (3, 3))
    s.convert("RGB").save(ROOT / "mock/mock_alley.png")


def mock_lodge():
    s = background(ROOT / "bg/bg_lodge.png")
    s.info["mock"] = "lodge"
    top_d, cx_d = stand(s, "det_idle", 470)
    bar(s, 31, 70, cx_d)
    top, cx = stand(s, "thing_idle", 1330)
    bar(s, 96, 140, cx)
    hang_tag(s, intent_tag("curse", 12, GREEN), cx - 330, 150)
    hand(s)
    chrome(s, [("boot", 1, 1, "done"), ("glass", 2, 2, "done"), ("lips", 2, 2, "done"),
               ("key", 1, 0, "active"), ("brain", 3, 0, "open")],
           "The Lodge", GREEN, RAMP3[3], 6, 9, (2, 3))
    s.convert("RGB").save(ROOT / "mock/mock_lodge.png")


if __name__ == "__main__":
    (ROOT / "mock").mkdir(exist_ok=True)
    mock_alley()
    mock_lodge()
    (ROOT / "mock/contrast.json").write_text(json.dumps(CONTRAST, indent=1) + "\n")
    print(json.dumps(CONTRAST, indent=1))
