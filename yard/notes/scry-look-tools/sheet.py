# One contact sheet per walk: every enabled control that moves on, cropped from its screen's photograph with a margin,
# labelled with the screen and the control's key (packages/client/shots/scry-look/sheet-<size>.png).
import json, os, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.abspath(os.path.join(HERE, "../../packages/client/shots/scry-look"))
for tag in sys.argv[1:]:
    rows = json.load(open(os.path.join(HERE, "out", f"walk-{tag}.json")))
    zoom = 1.25 if "z125" in tag else 1.1 if "z110" in tag else 1.0
    tiles = []
    seen = set()
    for r in rows:
        for c in r["controls"]:
            if c["inert"] or c["disabled"] or c["hits"] < 5 or c["key"] == "(unmarked)":
                continue
            k = (r["label"].split("-")[0], c["key"])
            if k in seen:
                continue
            seen.add(k)
            im = Image.open(os.path.join(SHOTS, r["shot"] + ".png"))
            m = 24
            box = [int((c["x"] - m) * zoom), int((c["y"] - m) * zoom), int((c["x"] + c["w"] + m) * zoom), int((c["y"] + c["h"] + m) * zoom)]
            box = [max(0, box[0]), max(0, box[1]), min(im.width, box[2]), min(im.height, box[3])]
            t = im.crop(box)
            t.thumbnail((360, 240))
            tiles.append((f"{r['label']} / {c['key']}", t))
    W = 380; H = 270; cols = 4
    sheet = Image.new("RGB", (cols * W, ((len(tiles) + cols - 1) // cols) * H + 30), (20, 20, 24))
    d = ImageDraw.Draw(sheet)
    d.text((8, 8), f"move-on controls, {tag}", fill=(255, 220, 80))
    for i, (label, t) in enumerate(tiles):
        x, y = (i % cols) * W + 10, (i // cols) * H + 36
        sheet.paste(t, (x, y + 16))
        d.text((x, y), label, fill=(230, 230, 230))
    out = os.path.join(SHOTS, f"sheet-{tag}.png")
    sheet.save(out)
    print(out, len(tiles))
