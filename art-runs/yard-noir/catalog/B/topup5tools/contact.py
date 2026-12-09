#!/usr/bin/env python3
"""Top-up 5's contact sheets, from the finals (final/B and its manifest), with top-up 4's cells (topup4tools/contact.py).

  contact.py FINAL_DIR RAW_DIR OUT_DIR

recover.png   the four figures hit most: hit, recover (yellow), idle on the manifest canvas, feet on the baseline; the
              three laid as tinted silhouettes (three.py); the detective's three tries, none shipped, from rejected/B
contacts.png  the five raises left: idle, attack, contact (yellow), the contact over the idle; each blow against the
              detective's hurt pose (contact_on.py)
defeats.png   the five heavies: idle, hit, defeat (yellow), the defeat over the idle
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

final, raw, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
man = json.loads((final / "manifest.json").read_text())
REJ = raw.parent.parent / "rejected" / raw.name
GREY = (150, 150, 150, 255)
H = 260


def load(name, d=final):
    for ext in (".webp", ".png"):
        q = d / (name + ext)
        if q.exists():
            return Image.open(q).convert("RGBA")
    raise SystemExit(f"no {name} in {d}")


def label(img, text, h=20):
    c = Image.new("RGBA", (img.width, img.height + h), (28, 28, 28, 255)); c.alpha_composite(img)
    ImageDraw.Draw(c).text((4, img.height + 4), text, fill=(240, 240, 240, 255)); return c


def row(cells, gap=8):
    W = sum(c.width for c in cells) + gap * (len(cells) - 1); Hh = max(c.height for c in cells)
    r = Image.new("RGBA", (W, Hh), (28, 28, 28, 255)); x = 0
    for c in cells:
        r.alpha_composite(c, (x, 0)); x += c.width + gap
    return r


def column(rows, gap=10, title=None):
    W = max(r.width for r in rows); Hh = sum(r.height for r in rows) + gap * len(rows) + (30 if title else 0)
    s = Image.new("RGBA", (W, Hh), (28, 28, 28, 255)); y = 0
    if title:
        ImageDraw.Draw(s).text((6, 8), title, fill=(255, 220, 80, 255)); y = 30
    for r in rows:
        s.alpha_composite(r, (0, y)); y += r.height + gap
    return s


def char_cell(cid, pose, frame=False):
    c = man["characters"][cid]; s = H / c["canvas"][1]
    im = load(f"char.{cid}.{pose}").resize((max(1, int(c["canvas"][0] * s)), H))
    cell = Image.new("RGBA", im.size, GREY); cell.alpha_composite(im)
    d = ImageDraw.Draw(cell); by = int(c["baseline"] * s); d.line([(0, by), (cell.width, by)], fill=(200, 0, 0, 255))
    if frame:
        d.rectangle([0, 0, cell.width - 1, cell.height - 1], outline=(255, 220, 0, 255), width=4)
    return label(cell, f"{cid}/{pose}")


def ghost_cell(cid, pose):
    c = man["characters"][cid]; idle = load(f"char.{cid}.idle"); p = load(f"char.{cid}.{pose}")
    g = Image.new("RGBA", idle.size, (60, 90, 200, 0)); g.putalpha(idle.getchannel("A").point(lambda v: int(v * 0.45)))
    base = Image.new("RGBA", idle.size, (225, 225, 225, 255)); base.alpha_composite(g); base.alpha_composite(p)
    s = H / base.height; base = base.resize((max(1, int(base.width * s)), H))
    d = ImageDraw.Draw(base); d.line([(0, int(c["baseline"] * s)), (base.width, int(c["baseline"] * s))], fill=(200, 0, 0, 255))
    d.line([(int(c["anchor"] * s), 0), (int(c["anchor"] * s), H)], fill=(0, 0, 220, 255))
    return label(base, f"{pose} over the idle")


def three_cell(cid, hit):
    ims = [load(f"char.{cid}.{p}") for p in (hit, "recover", "idle")]
    base = Image.new("RGBA", ims[0].size, (235, 235, 235, 255))
    for im, col in zip(ims, [(220, 50, 50), (40, 160, 40), (50, 80, 220)]):
        g = Image.new("RGBA", im.size, col + (0,)); g.putalpha(im.getchannel("A").point(lambda v: int(v * 0.38))); base.alpha_composite(g)
    s = H / base.height
    return label(base.resize((max(1, int(base.width * s)), H)), f"{hit} red, recover green, idle blue")


def raw_cell(path, text):
    im = Image.open(path).convert("RGBA"); im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox())
    s = (H - 20) / im.height; im = im.resize((max(1, int(im.width * s)), H - 20))
    cell = Image.new("RGBA", (im.width + 20, H), GREY); cell.alpha_composite(im, (10, 10)); return label(cell, text)


def save(img, name):
    img.convert("RGB").save(out / name); print(out / name, img.size)


rows = []
for cid in ("mugger", "goon", "pickpocket"):
    rows.append(row([char_cell(cid, "hit"), char_cell(cid, "recover", True), char_cell(cid, "idle"), three_cell(cid, "hit")]))
tries = [raw_cell(REJ / f"char.augie.recover.a{n}.png", f"augie/recover try {n} (not shipped)") for n in (1, 2, 3)]
rows.append(row([char_cell("augie", "hurt"), *tries, char_cell("augie", "idle")]))
save(column(rows, title="Top-up 5: recover, halfway from the hit painting back to rest (new in yellow); the detective's three tries, none halfway, not shipped"), "recover.png")

rows = []
for cid in ("chorister", "bookkeeper", "professor", "penhallow", "dunne"):
    attack = "attack1" if cid == "dunne" else "attack"
    rows.append(row([char_cell(cid, "idle"), char_cell(cid, attack), char_cell(cid, "contact", True), ghost_cell(cid, "contact")]))
on = Path(sys.argv[3]).parents[1] / "looks" / "topup5" / "in_place" / "contacts_on_augie.png"
if on.exists():
    im = Image.open(on).convert("RGBA"); rows.append(label(im, "each blow against the detective's hurt pose at game size (green: 55% of the attacker's idle height)"))
save(column(rows, title="Top-up 5: a contact frame for the five raises left (new in yellow)"), "contacts.png")

rows = []
for cid in ("bouncer", "picket_captain", "gus", "penhallow", "sandhog"):
    rows.append(row([char_cell(cid, "idle"), char_cell(cid, "hit"), char_cell(cid, "defeat", True), ghost_cell(cid, "defeat")]))
save(column(rows, title="Top-up 5: a fall for the five heavies that drained in their hit paintings (new in yellow)"), "defeats.png")
