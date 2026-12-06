"""Contact sheet of every kept style C asset, each labelled with its name."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

C = Path(__file__).resolve().parent.parent
FUT = "/System/Library/Fonts/Supplemental/Futura.ttc"
BOD = "/System/Library/Fonts/Supplemental/Bodoni 72.ttc"
f_lab, f_head, f_title = ImageFont.truetype(FUT, 24), ImageFont.truetype(FUT, 30), ImageFont.truetype(BOD, 64)
INK, GILT, CREAM = (10, 10, 13), (201, 165, 74), (239, 228, 201)
SW, PAD, LAB = 2480, 28, 40


def checker(size, a=(58, 60, 66), b=(74, 76, 82), s=24):
    im = Image.new("RGB", size, a)
    d = ImageDraw.Draw(im)
    for y in range(0, size[1], s):
        for x in range(0, size[0], s):
            if (x // s + y // s) % 2:
                d.rectangle((x, y, x + s - 1, y + s - 1), fill=b)
    return im


def fit_h(im, h):
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)


def sprite_tile(path, h):
    sp = Image.open(path).convert("RGBA")
    sp = sp.crop(sp.getchannel("A").getbbox())
    sp = fit_h(sp, h - 20)
    bg = checker((max(sp.width + 40, 330), h)).convert("RGBA")
    bg.alpha_composite(sp, ((bg.width - sp.width) // 2, h - 10 - sp.height))
    return bg.convert("RGB")


rows = []  # (heading, [(name, image)])
rows.append(("Model sheets (references, not matted)", [
    ("raw/detective_sheet.png", fit_h(Image.open(C / "raw/detective_sheet.png").convert("RGB"), 420)),
    ("raw/hoodlum_sheet.png", fit_h(Image.open(C / "raw/hoodlum_sheet.png").convert("RGB"), 420))]))
rows.append(("Sprites after matte (transparent; shown on checker)", [
    (f"{n}", sprite_tile(C / f"sprites/{n}.png", 440))
    for n in ("detective_idle", "detective_punch", "detective_examine", "hoodlum_idle", "hoodlum_attack", "cultist_idle")]))
rows.append(("Card illustrations and backgrounds (16:9)", [
    (f"raw/{n}.png", fit_h(Image.open(C / f"raw/{n}.png").convert("RGB"), 328))
    for n in ("card_haymaker", "card_rye", "bg_alley", "bg_lodge")]))
m1 = Image.open(C / "mock/battle_act1.png").convert("RGB")
m3 = Image.open(C / "mock/battle_act3.png").convert("RGB")
rows.append(("Procedural interface (drawn in code: mock/ui_plate.png)", [
    ("mock/ui_plate.png", fit_h(Image.open(C / "mock/ui_plate.png").convert("RGB"), 700)),
    ("case track, Act I state", fit_h(m1.crop((640, 0, 1280, 100)), 120)),
    ("case track, Act III state", fit_h(m3.crop((640, 0, 1280, 100)), 120))]))
rows.append(("Mock battle screens, 1920x1080", [
    ("mock/battle_act1.png", m1.resize((1200, 675), Image.LANCZOS)),
    ("mock/battle_act3.png", m3.resize((1200, 675), Image.LANCZOS))]))
rows.append(("Tween test: three poses + code (mock/tween_punch.gif)", [
    ("mock/tween_punch_strip.png", Image.open(C / "mock/tween_punch_strip.png").convert("RGB").resize((2400, 746), Image.LANCZOS))]))
rows.append(("Fringe test: every sprite on both backgrounds, 3x edge crops", [
    ("mock/fringe_test.png", fit_h(Image.open(C / "mock/fringe_test.png").convert("RGB"), 900))]))

# flow-layout each row, wrapping when it exceeds the sheet width
laid, y = [], 150
for head, items in rows:
    laid.append(("head", head, PAD, y)); y += 46
    x, rowh = PAD, 0
    for name, im in items:
        if x + im.width > SW - PAD and x > PAD:
            x, y = PAD, y + rowh + LAB + 14
            rowh = 0
        laid.append(("img", (name, im), x, y))
        x += im.width + 18
        rowh = max(rowh, im.height)
    y += rowh + LAB + 30

sheet = Image.new("RGB", (SW, y + 20), INK)
d = ImageDraw.Draw(sheet)
d.text((PAD, 30), "Style C  ·  Dark Deco cel", font=f_title, fill=CREAM)
d.text((PAD + 760, 58), "clean-line cel figures over light-on-black deco paintings; Act III turns Expressionist", font=f_lab, fill=GILT)
d.line((PAD, 126, SW - PAD, 126), fill=GILT, width=2)
for kind, payload, x, yy in laid:
    if kind == "head":
        d.text((x, yy), payload, font=f_head, fill=GILT)
    else:
        name, im = payload
        sheet.paste(im, (x, yy))
        d.rectangle((x - 1, yy - 1, x + im.width, yy + im.height), outline=(60, 52, 30))
        d.text((x, yy + im.height + 6), name, font=f_lab, fill=CREAM)
out = C / "contact_sheet.png"
sheet.save(out)
print(out, sheet.size)
