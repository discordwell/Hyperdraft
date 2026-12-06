#!/usr/bin/env python3
"""Contact sheet of every kept style-D asset, each labelled with its file name.

  python3 contact.py  -> contact_sheet.png
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from compose import background
from ui import (AMBER, BLACK, CREAM, GREEN, card, end_turn, energy_medallion, font, health_bar, icon,
                intent_tag, pile, valance)

ROOT = Path(__file__).resolve().parent.parent
PAPER = (232, 223, 202)
W = 2400
PAD = 28


def label_tile(im, name, h, bg=None):
    im = im.convert("RGBA")
    w = round(im.width * h / im.height)
    im = im.resize((w, h), Image.LANCZOS)
    f = ImageFont.truetype("/System/Library/Fonts/Supplemental/Futura.ttc", 15, index=0)
    tw = round(ImageDraw.Draw(im).textlength(name, font=f)) + 12
    tw = max(w, tw)
    tile = Image.new("RGBA", (tw, h + 30), PAPER + (255,))
    ox = (tw - w) // 2
    if bg is not None:
        tile.paste(Image.new("RGBA", (w, h), bg + (255,)), (ox, 0))
    tile.alpha_composite(im, (ox, 0))
    d = ImageDraw.Draw(tile)
    d.text((tw / 2, h + 15), name, font=f, fill=BLACK, anchor="mm")
    return tile


def row(tiles, title):
    h = max(t.height for t in tiles)
    out = Image.new("RGBA", (W, h + 56), PAPER + (255,))
    d = ImageDraw.Draw(out)
    d.text((PAD, 8), title, font=font("title", 30), fill=BLACK)
    d.rectangle((PAD, 46, W - PAD, 47), fill=BLACK)
    x = PAD
    for t in tiles:
        if x + t.width > W - PAD:
            break
        out.alpha_composite(t, (x, 56))
        x += t.width + 22
    return out


def on_backgrounds(name):
    """The sprite at game scale over a slice of each background, plus a 3x edge crop over each."""
    sp = Image.open(ROOT / "norm" / f"{name}.png").convert("RGBA")
    tiles = []
    for bgname, bgp in (("alley", "bg/bg_alley.png"), ("lodge", "bg/bg_lodge.png")):
        bg = background(ROOT / bgp)
        x0 = 960 - sp.width // 2 - 20
        y0 = 752 - sp.height - 20
        sl = bg.crop((x0, y0, x0 + sp.width + 40, y0 + sp.height + 40))
        sl.alpha_composite(sp, (20, 20))
        tiles.append(label_tile(sl, f"{name} / {bgname}", 300))
    return tiles


def ui_kit():
    tiles = []
    for n in ("boot", "glass", "lips", "key", "brain"):
        t = Image.new("RGBA", (180, 90), PAPER + (255,))
        t.alpha_composite(icon(n, 80, BLACK), (5, 5))
        blk = Image.new("RGBA", (86, 86), BLACK + (255,))
        blk.alpha_composite(icon(n, 70, CREAM), (8, 8))
        t.alpha_composite(blk, (92, 2))
        tiles.append(label_tile(t, f"icon_{n}", 90))
    for kind, val, acc in (("attack", 8, AMBER), ("block", 7, AMBER), ("curse", 12, GREEN)):
        t = Image.new("RGBA", (90, 90), PAPER + (255,))
        t.alpha_composite(intent_tag(kind, val, acc), (8, 3))
        tiles.append(label_tile(t, f"intent_{kind}", 90))
    return tiles


def ui_kit2():
    tiles = []
    t = Image.new("RGBA", (300, 150), PAPER + (255,))
    t.alpha_composite(energy_medallion(3, 3), (0, 0))
    t.alpha_composite(energy_medallion(2, 3, GREEN), (150, 0))
    tiles.append(label_tile(t, "energy (act 1, act 3)", 150))
    t = Image.new("RGBA", (190, 150), PAPER + (255,))
    t.alpha_composite(health_bar(54, 70), (7, 30))
    t.alpha_composite(health_bar(96, 140), (7, 80))
    tiles.append(label_tile(t, "health bars", 150))
    t = Image.new("RGBA", (220, 150), (90, 53, 24, 255))
    t.alpha_composite(end_turn(), (10, 40))
    tiles.append(label_tile(t, "end turn", 150))
    t = Image.new("RGBA", (130, 160), (90, 53, 24, 255))
    t.alpha_composite(pile(11, "Deck"), (6, 0))
    tiles.append(label_tile(t, "draw pile", 150))
    v = valance(1400, [("boot", 2, 2, "done"), ("glass", 1, 0, "active"), ("lips", 2, 0, "open"),
                       ("key", 1, 0, "open"), ("brain", 1, 0, "open")], "Pier Nine")
    t = Image.new("RGBA", v.size, (224, 166, 90, 255))
    t.alpha_composite(v)
    tiles.append(label_tile(t, "case track valance (done, active, open)", 118))
    return tiles


def main():
    rows = []
    rows.append(row([label_tile(Image.open(ROOT / "raw/det_sheet.png"), "raw/det_sheet.png", 360),
                     label_tile(Image.open(ROOT / "raw/hood_sheet.png"), "raw/hood_sheet.png", 360)],
                    "Model sheets (light grey reference ground)"))
    rows.append(row([label_tile(Image.open(ROOT / "norm" / f"{n}.png"), f"norm/{n}.png",
                                round(Image.open(ROOT / "norm" / f"{n}.png").height * 0.9), bg=PAPER)
                     for n in ("det_idle", "det_punch", "det_examine", "hood_idle", "hood_attack", "thing_idle")],
                    "Sprites: matted, palette-snapped, one scale per character (shown at 0.9x game size)"))
    t1 = on_backgrounds("det_idle") + on_backgrounds("hood_idle") + on_backgrounds("thing_idle")
    rows.append(row(t1, "Sprites over both backgrounds at game scale"))
    t2 = on_backgrounds("det_punch") + on_backgrounds("det_examine") + on_backgrounds("hood_attack")
    rows.append(row(t2, "Action poses over both backgrounds"))
    rows.append(row([label_tile(Image.open(ROOT / "cards/card_haymaker.png"), "cards/card_haymaker.png", 300),
                     label_tile(Image.open(ROOT / "cards/card_rye.png"), "cards/card_rye.png", 300),
                     label_tile(card(ROOT / "cards/card_haymaker.png", "Haymaker", 2, "Attack",
                                     ["Deal 12 damage."], ["boot"]), "framed: Haymaker", 300),
                     label_tile(card(ROOT / "cards/card_rye.png", "Glass of Rye", 0, "Drink",
                                     ["Gain 2 energy.", "Drunk +1."], ["lips"]), "framed: Glass of Rye", 300)],
                    "Card illustrations and the procedural card frame"))
    rows.append(row([label_tile(Image.open(ROOT / "bg/bg_alley.png"), "bg/bg_alley.png", 400),
                     label_tile(Image.open(ROOT / "bg/bg_lodge.png"), "bg/bg_lodge.png", 400)],
                    "Backgrounds (16:9 as generated)"))
    rows.append(row(ui_kit(), "Procedural kit: case symbols (paper on cream, cut-out on black) and intents"))
    rows.append(row(ui_kit2(), "Procedural kit: energy, health, buttons, piles, case track"))
    rows.append(row([label_tile(Image.open(ROOT / "mock/mock_alley.png"), "mock/mock_alley.png", 380),
                     label_tile(Image.open(ROOT / "mock/mock_lodge.png"), "mock/mock_lodge.png", 380),
                     label_tile(Image.open(ROOT / "mock/onion_det.png"), "mock/onion_det.png", 380)],
                    "Battle mocks (1920x1080) and the idle-over-pose onion skin"))
    rows.append(row([label_tile(Image.open(ROOT / "mock/tween_keyframes.png"), "mock/tween_keyframes.png (from tween_punch.gif)", 420)],
                    "Tween test: idle, pull-back, swap and lunge, cream hit flash, hold, return"))
    head = Image.new("RGBA", (W, 110), BLACK + (255,))
    d = ImageDraw.Draw(head)
    d.text((PAD, 18), "Style D: Shadow theatre", font=font("title", 48), fill=CREAM)
    rej = len(list((ROOT / "rejected").glob("*.png.json")))
    gen = len(list((ROOT / "raw").glob("*.png.json"))) + len(list((ROOT / "cards").glob("*.png.json"))) \
        + len(list((ROOT / "bg").glob("*.png.json")))
    d.text((PAD, 76), f"{gen} kept generations, {rej} rejected and regenerated, every image through codex_image.py; "
                      "UI drawn in code", font=font("body", 22), fill=AMBER)
    total_h = head.height + sum(r.height + 10 for r in rows) + PAD
    sheet = Image.new("RGB", (W, total_h), PAPER)
    sheet.paste(head.convert("RGB"), (0, 0))
    y = head.height + 10
    for r in rows:
        sheet.paste(r.convert("RGB"), (0, y))
        y += r.height + 10
    sheet.save(ROOT / "contact_sheet.png")
    print(sheet.size, "kept", gen, "rejected", rej)


if __name__ == "__main__":
    main()
