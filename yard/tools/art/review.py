#!/usr/bin/env python3
"""Mattes a batch's transparent images and lays its images out the way the game shows them.

  review.py JOBS.json [--out DIR]

For every job in JOBS.json (a catalog jobs file or a slice of one) whose raw image
exists, it writes:
  - the matte of each transparent image beside raw/, in matte/ (raw/C/x.png ->
    matte/C/x.png), never over the raw file (PROBE.md recipe 8);
  - stage.<plate>.png: each plate with the detective at his slot and up to three
    enemies in the enemy row, each character scaled by one constant taken from its
    idle pose (recipe 7). A plate made for the whole-picture stage (its prompt
    carries a "Stage layout" line; packet B, the maintainer's ruling 2026-12-03)
    is shown whole at 1440 wide with heads at 40% of its height and feet at 82%;
    any other plate is cut to the client's old letterbox band (1440 by 424 from a
    plate 1440 wide; layout/encounter.ts), feet on its floor line;
  - sheets.png: every model sheet side by side, four to a row, so the cast can be
    judged as a set (its spread over the colour wheel, the detective unlike every enemy);
  - sprites.png: each matte over light grey and over the background black;
  - cards.png: each card cut to the face's 3:1 window (object-fit cover), at 300
    and at 138 px wide (a card in the hand);
  - relics.png: each matted relic at 64 and 48 px (the relic tile) on the
    interface black, the sheet blown up 3x so a viewer sees the pixels;
  - review.json: the matte report and a few measures per job (for a sprite, edge_px:
    the outer rings that are visibly translucent, the edge gate for style B); for a whole-picture
    plate, the band's mean luminance (38% to 82% of the height) and the brightest
    of the zones behind the figures' heads and shoulders (38% to 60%, at each slot).
It prints one line per job: the measures the recipe gates on.
"""
import argparse
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

sys.path.insert(0, str(Path(__file__).resolve().parent))
from codex_image import matte  # noqa: E402

STAGE_W, STAGE_H = 1440, 424
FEET_Y = 528 - 184  # the floor line inside the stage band
AUGIE = {"x": 300, "h": 280}
ENEMY_X = [733, 1000, 1267]  # three slots across the enemy row, 600 to 1400
PERSON = {"w": 220, "h": 190}  # the widest slot and the tallest person
# The whole-picture stage, as fractions of the plate (packet B's stage line; the composed cleared screens).
WHOLE = {"head": 0.40, "feet": 0.82, "band": (0.38, 0.82), "shoulders": 0.60, "augie_x": 0.17, "enemy_x": (0.62, 0.77, 0.92)}
PAPER = (6, 7, 10)
UI_BLACK = (10, 10, 13)
GREY = (196, 196, 196)


def lum(rgb):
    return rgb.convert("L")


def near_black_share(im, cut=32):
    hist = lum(im).histogram()
    return sum(hist[:cut + 1]) / sum(hist)


def shown_band(plate):
    w, h = plate.size
    big = plate.convert("RGB").resize((STAGE_W, round(STAGE_W * h / w)), Image.LANCZOS)
    top = (big.height - STAGE_H) // 2
    return big.crop((0, top, STAGE_W, top + STAGE_H))


def whole_stage(plate):
    w, h = plate.size
    return plate.convert("RGB").resize((STAGE_W, round(STAGE_W * h / w)), Image.LANCZOS)


def band_measures(stage):
    """Mean luminance of the figure band, and the brightest 95th-percentile luminance behind a head (38% to 60%, a slot's width)."""
    w, h = stage.size
    L = lum(stage)
    top, bottom = (round(h * f) for f in WHOLE["band"])
    band = ImageStat.Stat(L.crop((0, top, w, bottom))).mean[0]
    zones = []
    for fx in (WHOLE["augie_x"], *WHOLE["enemy_x"]):
        box = (round(w * (fx - 0.06)), top, round(w * (fx + 0.06)), round(h * WHOLE["shoulders"]))
        hist = L.crop(box).histogram()
        n, acc = sum(hist), 0
        for v, c in enumerate(hist):
            acc += c
            if acc >= 0.95 * n:
                zones.append(v)
                break
    return round(band, 1), max(zones)


def edge_px(sprite, rings=3, cut=224):
    """How many of the outer rings of a matted sprite are visibly translucent (median alpha under `cut`).

    The matte's fringe_px counts a ring as soft when most of it is under alpha 250. Style B's
    gouache edge is one ring at about alpha 115 and two at 240 to 249 (96% opaque), so fringe_px
    reads 3 where the eye sees a 1 px edge (packet B, Key colour; style B pilot, 2026-12-03)."""
    alpha = sprite.getchannel("A")
    solid = alpha.point(lambda v: 255 if v else 0)
    soft = 0
    for _ in range(rings):
        inner = solid.filter(ImageFilter.MinFilter(3))
        ring = ImageChops.subtract(solid, inner)
        hist = alpha.histogram(mask=ring)
        n, acc = sum(hist), 0
        if n == 0:
            break
        median = next(v for v, c in enumerate(hist) if (acc := acc + c) * 2 >= n)
        if median >= cut:
            break
        soft += 1
        solid = inner
    return soft


def figure(sprite):
    """The sprite cropped to its alpha box."""
    return sprite.crop(sprite.getchannel("A").getbbox())


def label(im, text):
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 8 * len(text) + 8, 16), fill=(0, 0, 0))
    d.text((4, 2), text, fill=(255, 255, 255))
    return im


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("jobs")
    ap.add_argument("--out", help="folder for the review sheets (default: review/<jobs name> beside the jobs file)")
    a = ap.parse_args(argv)
    jobs_path = Path(a.jobs).resolve()
    base = jobs_path.parent
    out_dir = Path(a.out) if a.out else base / "review" / jobs_path.stem
    out_dir.mkdir(parents=True, exist_ok=True)
    report, sprites, plates, cards, relics, sheets = {}, {}, [], [], [], []
    for job in json.loads(jobs_path.read_text()):
        raw = (base / job["out"]).resolve()
        if not raw.exists():
            continue
        rep = {"file": job["file"], "kind": job["kind"]}
        im = Image.open(raw)
        rep["size"] = list(im.size)
        if job.get("transparent"):
            dst = Path(str(raw).replace("/raw/", "/matte/"))
            if dst == raw:
                raise SystemExit(f"{raw} is not under raw/")
            dst.parent.mkdir(parents=True, exist_ok=True)
            m = matte(raw, dst)
            m.pop("src"), m.pop("dst")
            rep["mode"] = im.mode
            rep["matte"] = m
            sp = Image.open(dst).convert("RGBA")
            rep["edge_px"] = edge_px(sp)
            box = sp.getchannel("A").getbbox()
            rep["margins"] = [box[0], box[1], sp.width - box[2], sp.height - box[3]]
            fig = figure(sp)
            body = fig.getchannel("A").point(lambda v: 255 if v == 255 else 0)
            rep["body_median_lum"] = ImageStat.Stat(lum(fig.convert("RGB")), body).median[0]
            if job["kind"] == "relic":
                relics.append((job["key"], fig))
            else:
                sprites[job["key"]] = fig
        else:
            rgb = im.convert("RGB")
            rep["near_black"] = round(near_black_share(rgb), 3)
            if job["kind"] == "sheet":
                sheets.append((job["key"], rgb))
            elif job["kind"] in ("bgCase", "bgDistrict"):
                whole = "Stage layout" in job["prompt"]
                if whole:
                    rep["band_lum"], rep["behind_heads_p95"] = band_measures(whole_stage(rgb))
                else:
                    rep["near_black_shown"] = round(near_black_share(shown_band(rgb)), 3)
                plates.append((job["key"], rgb, whole))
            elif job["kind"] == "card":
                cards.append((job["key"], rgb))
            else:
                plates.append((job["key"], rgb, False))
        report[job["key"]] = rep
        gate = ""
        if "matte" in rep:
            m = rep["matte"]
            gate = f"alpha={m['alpha']} mode={rep['mode']} components={m['components']} fringe={m['fringe_px']} edge={rep['edge_px']} margins={rep['margins']} body_lum={rep['body_median_lum']:.0f}"
        else:
            gate = f"near_black={rep['near_black']}" + (f" shown={rep['near_black_shown']}" if "near_black_shown" in rep else "")
            if "band_lum" in rep:
                gate += f" band_lum={rep['band_lum']} behind_heads_p95={rep['behind_heads_p95']}"
        print(f"{job['key']:40s} {im.size[0]}x{im.size[1]} {gate}")

    # One scale per character, from its idle pose when the batch has it.
    def char_of(key):
        return key.split("/")[1]

    def target(key, fig):
        """The figure's height on stage: the detective's idle height, a person's slot, half for a rat."""
        if char_of(key) == "augie":
            return AUGIE["h"] / fig.height
        h = PERSON["h"] / 2 if char_of(key) == "sewer_rat" else PERSON["h"]
        return min(h / fig.height, PERSON["w"] / fig.width) if fig.width > fig.height else h / fig.height

    scale = {}
    for key, fig in sprites.items():
        if key.startswith("char/") and (key.endswith("/idle") or char_of(key) not in scale):
            scale[char_of(key)] = target(key, fig)

    def place(canvas, fig, cx, s, feet=FEET_Y):
        f = fig.resize((max(1, round(fig.width * s)), max(1, round(fig.height * s))), Image.LANCZOS)
        canvas.alpha_composite(f, (round(cx - f.width / 2), feet - f.height))

    augies = [k for k in sprites if k.startswith("char/augie/")]
    enemies = [k for k in sprites if k.startswith("char/") and not k.startswith("char/augie/")]
    groups = [enemies[i:i + 3] for i in range(0, len(enemies), 3)] or [[]]
    for key, plate, whole in plates:
        if not key.startswith("bg/"):
            continue
        band = (whole_stage(plate) if whole else shown_band(plate)).convert("RGBA")
        # On the whole-picture stage a person stands from 40% to 82% of the height; the scale constants above are for the letterbox band's 280 px detective.
        k_whole = (WHOLE["feet"] - WHOLE["head"]) * band.height / AUGIE["h"] if whole else 1
        feet = round(WHOLE["feet"] * band.height) if whole else FEET_Y
        a_x = round(WHOLE["augie_x"] * band.width) if whole else AUGIE["x"]
        e_xs = [round(f * band.width) for f in WHOLE["enemy_x"]] if whole else ENEMY_X
        for n, group in enumerate(groups):
            st = band.copy()
            if augies:
                a_key = augies[n % len(augies)]
                place(st, sprites[a_key], a_x, scale["augie"] * k_whole, feet)
            for x, k in zip(e_xs, group):
                # An enemy person stands as tall as the detective on the whole-picture stage.
                s = scale[char_of(k)] * k_whole * (AUGIE["h"] / PERSON["h"] if whole else 1)
                place(st, sprites[k], x, s, feet)
            label(st, f"{key}  |  {', '.join(([augies[n % len(augies)]] if augies else []) + group)}")
            st.convert("RGB").save(out_dir / f"stage.{key.replace('/', '.')}.{n}.png")

    if sheets:
        cw, ch, cols = 600, 400, 4
        grid = Image.new("RGB", (cw * cols, ch * -(-len(sheets) // cols)), UI_BLACK)
        for i, (key, im) in enumerate(sheets):
            tile = im.copy()
            tile.thumbnail((cw - 8, ch - 8), Image.LANCZOS)
            cell_im = Image.new("RGB", (cw, ch), UI_BLACK)
            cell_im.paste(tile, ((cw - tile.width) // 2, (ch - tile.height) // 2))
            grid.paste(label(cell_im, key), ((i % cols) * cw, (i // cols) * ch))
        grid.save(out_dir / "sheets.png")

    if sprites:
        cell = 360
        sheet = Image.new("RGB", (cell * 2, cell * len(sprites)), GREY)
        for i, (key, fig) in enumerate(sprites.items()):
            s = (cell - 24) / max(fig.width, fig.height)
            f = fig.resize((round(fig.width * s), round(fig.height * s)), Image.LANCZOS)
            for j, bg in enumerate((GREY, PAPER)):
                tile = Image.new("RGBA", (cell, cell), bg + (255,))
                tile.alpha_composite(f, ((cell - f.width) // 2, (cell - f.height) // 2))
                sheet.paste(label(tile.convert("RGB"), key), (j * cell, i * cell))
        sheet.save(out_dir / "sprites.png")

    if cards:
        rows = []
        for key, im in cards:
            h3 = im.width // 3
            top = (im.height - h3) // 2
            win = im.crop((0, top, im.width, top + h3))
            big = win.resize((300, 100), Image.LANCZOS)
            small = win.resize((138, 46), Image.LANCZOS)
            row = Image.new("RGB", (300 + 138 + 30, 120), UI_BLACK)
            row.paste(big, (10, 18))
            row.paste(small, (320, 18))
            rows.append(label(row, key))
        sheet = Image.new("RGB", (rows[0].width, sum(r.height for r in rows)), UI_BLACK)
        for i, r in enumerate(rows):
            sheet.paste(r, (0, i * 120))
        sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(out_dir / "cards.png")

    if relics:
        cell = 140
        sheet = Image.new("RGB", (cell * len(relics), 100), UI_BLACK)
        for i, (key, fig) in enumerate(relics):
            for size, x in ((64, 4), (48, 80)):
                s = size / max(fig.width, fig.height)
                f = fig.resize((max(1, round(fig.width * s)), max(1, round(fig.height * s))), Image.LANCZOS)
                tile = Image.new("RGBA", (size, size), UI_BLACK + (255,))
                tile.alpha_composite(f, ((size - f.width) // 2, (size - f.height) // 2))
                sheet.paste(tile.convert("RGB"), (i * cell + x, 30))
            ImageDraw.Draw(sheet).text((i * cell + 4, 4), key.split("/")[1][:22], fill=(255, 255, 255))
        sheet.resize((sheet.width * 3, sheet.height * 3), Image.NEAREST).save(out_dir / "relics.png")

    (out_dir / "review.json").write_text(json.dumps(report, indent=1) + "\n")
    print(f"wrote {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
