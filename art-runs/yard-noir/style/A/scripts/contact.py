"""Contact sheet of every kept style A asset, each labelled with its name and QC numbers.

  python3 contact.py
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw

from inkui import INK, PAPER, SPOT, font
from mock import card

A = Path(__file__).resolve().parent.parent
W = 2400
GAP = 24


def checker(size, n=16):
    c = Image.new("RGBA", size, (200, 200, 200, 255))
    d = ImageDraw.Draw(c)
    for y in range(0, size[1], n):
        for x in range((y // n) % 2 * n, size[0], 2 * n):
            d.rectangle([x, y, x + n - 1, y + n - 1], fill=(170, 170, 170, 255))
    return c


def qc(name):
    out = []
    m, l = A / "qc" / f"{name}.matte.json", A / "qc" / f"{name}.lock.json"
    if m.exists():
        j = json.loads(m.read_text())
        out.append(f"matte {j['alpha']}, {j['components']} piece, fringe {j['fringe_px']}px")
    if l.exists():
        j = json.loads(l.read_text())
        s = f"off-palette {j['off_palette_share'] * 100:.2f}%, mid-tone {j['flat_midtone_share'] * 100:.1f}%"
        if "spot_share" in j:
            s += f", spot {j['spot_share'] * 100:.1f}%"
        out.append(s)
    return out


def tile(img, name, notes, h, transparent=False):
    img = img.convert("RGBA")
    if transparent:
        img = img.crop(img.getchannel("A").getbbox())
    k = h / img.height
    im = img.resize((max(1, int(img.width * k)), h), Image.LANCZOS)
    tw = max([im.width, int(font("type", 22).getlength(name)) + 6] +
             [int(font("body", 19).getlength(n)) + 6 for n in notes])
    t = Image.new("RGBA", (tw, h + 30 + 24 * len(notes)), PAPER + (255,))
    if transparent:
        t.alpha_composite(checker(im.size), (0, 0))
    t.alpha_composite(im, (0, 0))
    d = ImageDraw.Draw(t)
    d.text((2, h + 4), name, font=font("type", 22), fill=INK)
    for i, n in enumerate(notes):
        d.text((2, h + 30 + i * 24), n, font=font("body", 19), fill=(90, 80, 70))
    return t


def row(canvas, y, tiles, title):
    d = ImageDraw.Draw(canvas)
    d.text((GAP, y), title, font=font("title", 34), fill=INK)
    y += 46
    x = GAP
    hmax = 0
    for t in tiles:
        if x + t.width > W - GAP:
            x, y = GAP, y + hmax + GAP
            hmax = 0
        canvas.alpha_composite(t, (x, y))
        x += t.width + GAP
        hmax = max(hmax, t.height)
    return y + hmax + 40


def main():
    L = lambda n: Image.open(A / "locked" / f"{n}.png")
    rows = [
        ("1  Detective: model sheet, then three poses made with it as a reference", [
            tile(Image.open(A / "raw/detective_sheet.png"), "detective_sheet (raw, grey key)", ["reference only"], 360),
            *[tile(L(n), n, qc(n), 360, True) for n in ("detective_idle", "detective_punch", "detective_examine")]]),
        ("2  Act 1 hoodlum (idle, then attack made with the idle as a reference) and Act 3 (cultist, summoned)", [
            *[tile(L(n), n, qc(n), 360, True) for n in ("hoodlum_idle", "hoodlum_attack", "cultist_idle",
                                                         "summoned_idle")]]),
        ("3  Card illustrations, locked, and the same pixels recoloured in code for Acts 2 and 3", [
            tile(L("card_haymaker"), "card_haymaker", qc("card_haymaker"), 220),
            tile(Image.open(A / "locked/recolour/card_haymaker_red.png"), "  -> red (code)", [], 220),
            tile(Image.open(A / "locked/recolour/card_haymaker_green.png"), "  -> green (code)", [], 220),
            tile(L("card_rye"), "card_rye", qc("card_rye"), 220),
            tile(Image.open(A / "locked/recolour/card_rye_red.png"), "  -> red (code)", [], 220),
            tile(Image.open(A / "locked/recolour/card_rye_green.png"), "  -> green (code)", [], 220)]),
        ("4  Backgrounds, locked", [
            tile(L("bg_alley"), "bg_alley", qc("bg_alley"), 400),
            tile(L("bg_lodge"), "bg_lodge (second try)", qc("bg_lodge"), 400)]),
        ("5  Procedural: card frame, icons, tween key frames", [
            tile(card(A / "locked/card_haymaker.png", "Haymaker", 2, "Attack", ["Deal 14 damage.", "Stagger 1."],
                      "boot", SPOT["amber"], seed=500), "card frame (code)", [], 360, True),
            tile(card(A / "locked/recolour/card_rye_green.png", "Rye, Neat", 0, "Drink",
                      ["Gain 2 energy.", "Take 1 Drink."], "lips", SPOT["green"], seed=520), "card frame, Act 3",
                 [], 360, True),
            tile(Image.open(A / "qc/icons_qc.png"), "icons (code): boot glass lips key brain | pipe eye", [], 300),
            tile(Image.open(A / "mock/tween_strip.png"), "tween key frames: swap, lunge, paper flash",
                 ["crossfade breaks the 3-ink rule; hard swaps only"], 300)]),
        ("6  Mock battle screens, 1920x1080, composed in code", [
            tile(Image.open(A / "mock/mock_act1.png"), "mock_act1 (alley, amber)", [], 640),
            tile(Image.open(A / "mock/mock_act3.png"), "mock_act3 (lodge, green)", [], 640),
            tile(Image.open(A / "mock/mock_act2.png"), "mock_act2: Act 1 assets with the spot swapped to red in code",
                 ["no new generation; small red-on-ink UI is weak (contrast 2.5:1 vs amber 7.9, green 9.3)"], 640)]),
    ]
    canvas = Image.new("RGBA", (W, 9000), PAPER + (255,))
    d = ImageDraw.Draw(canvas)
    d.rectangle([0, 0, W, 120], fill=INK)
    d.text((GAP, 18), "STYLE A  INK AND ONE LAMP", font=font("title", 56), fill=PAPER)
    d.text((GAP, 82), "Ink #0F0D0C, paper #EFE4CB, one spot per act: amber #E8931C, red #A3161A, absinthe #8FC43A. "
           "14 images generated, 12 kept, 2 regenerations. Sprites shown on a checkerboard.",
           font=font("body", 24), fill=SPOT["amber"])
    y = 150
    for title, tiles in rows:
        y = row(canvas, y, tiles, title)
    canvas = canvas.crop((0, 0, W, y))
    canvas.convert("RGB").save(A / "contact_sheet.png")
    print(A / "contact_sheet.png", canvas.size)


if __name__ == "__main__":
    main()
