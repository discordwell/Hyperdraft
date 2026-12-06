"""Fringe check: light-coloured semi-transparent pixels (would glow on a dark backdrop) and
a composite of every sprite over both backgrounds at game size, plus 3x edge crops."""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
C = Path(__file__).resolve().parent.parent
names = ["detective_idle", "detective_punch", "detective_examine", "hoodlum_idle", "hoodlum_attack", "cultist_idle"]
rep = {}
for n in names:
    im = Image.open(C / "sprites" / f"{n}.png").convert("RGBA")
    part = light = 0
    for r, g, b, a in im.getdata():
        if 0 < a < 255:
            part += 1
            if 0.299 * r + 0.587 * g + 0.114 * b > 80: light += 1
    m = json.load(open(C / "sprites" / f"{n}.matte.json"))
    rep[n] = {"partial_px": part, "light_partial_px": light, "light_share": round(light / part, 4),
              "fringe_px": m["fringe_px"], "components": m["components"], "canvas": list(im.size)}
print(json.dumps(rep, indent=1))
json.dump(rep, open(C / "sprites" / "fringe_report.json", "w"), indent=1)

font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Futura.ttc", 22)
rows = []
for bgname, box in (("bg_alley", (560, 420, 1260, 941)), ("bg_lodge", (300, 420, 1000, 941))):
    bg = Image.open(C / "raw" / f"{bgname}.png").convert("RGBA").crop(box)
    tiles = []
    for n in names:
        sp = Image.open(C / "sprites" / f"{n}.png").convert("RGBA")
        sp = sp.crop(sp.getchannel("A").getbbox())
        k = 420 / Image.open(C / "sprites" / f"{n.split('_')[0]}_idle.png").getchannel("A").getbbox()[3] * 1.0
        k = 420 / (Image.open(C / "sprites" / f"{n.split('_')[0]}_idle.png").getchannel("A").getbbox()[3] - Image.open(C / "sprites" / f"{n.split('_')[0]}_idle.png").getchannel("A").getbbox()[1])
        sp = sp.resize((round(sp.width * k), round(sp.height * k)), Image.LANCZOS)
        t = bg.copy().resize((max(sp.width + 40, 300), 500))
        t.alpha_composite(sp, ((t.width - sp.width) // 2, 470 - sp.height))
        # 3x crop of the head/top edge from the full-res matte, over the same backdrop
        full = Image.open(C / "sprites" / f"{n}.png").convert("RGBA")
        x0, y0, x1, y1 = full.getchannel("A").getbbox()
        top = full.crop((x0, y0, x1, y0 + 40)).getchannel("A").getbbox()
        cx = x0 + (top[0] + top[2]) // 2
        crop = full.crop((cx - 60, y0 - 10, cx + 60, y0 + 70))
        b2 = bg.crop((0, 0, 120, 80)).copy(); b2.alpha_composite(crop)
        b2 = b2.resize((360, 240), Image.NEAREST)
        tile = Image.new("RGBA", (max(t.width, 360), 500 + 240 + 34), (20, 20, 24, 255))
        tile.paste(t, (0, 0)); tile.paste(b2, (0, 500))
        ImageDraw.Draw(tile).text((6, 744), n, font=font, fill=(239, 228, 201))
        tiles.append(tile)
    row = Image.new("RGBA", (sum(t.width for t in tiles) + 8 * len(tiles), tiles[0].height), (10, 10, 13, 255))
    x = 0
    for t in tiles:
        row.paste(t, (x, 0)); x += t.width + 8
    rows.append(row)
out = Image.new("RGB", (max(r.width for r in rows), sum(r.height for r in rows) + 10), (10, 10, 13))
y = 0
for r in rows:
    out.paste(r, (0, y)); y += r.height + 10
out.save(C / "mock" / "fringe_test.png")
print(C / "mock" / "fringe_test.png", out.size)
