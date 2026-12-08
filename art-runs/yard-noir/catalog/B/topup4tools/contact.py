#!/usr/bin/env python3
"""Top-up 4's contact sheets, one per item of the task, from the finals (final/B and its manifest).

  contact.py FINAL_DIR RAW_DIR OUT_DIR

item1_poses.png    each character the motion study named: every pose on its manifest canvas, feet on the baseline,
                   the new pose framed in yellow, and the new pose laid over the idle (blue ghost) at the end of the row
item2_own_skins.png the Runner, the Debtor and Hale's Shadow in every pose; the old and the trapped sandhog
item3_cards.png    the six cards whole and in both windows at hand size (2:1 at 138 px, 3:1 at 276 px)
item4_districts.png each district's earlier picture beside its new one, the floor strip 0.70-0.88 marked
item5_story_v2.png  the panels, people, busts, figures, plate and pieces story v2 asked for
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

final, raw, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
man = json.loads((final / "manifest.json").read_text())
REJ = raw.parent.parent / "rejected" / raw.name
GREY = (150, 150, 150, 255)

def load(name, d=final):
    for ext in (".webp", ".png"):
        q = d / (name + ext)
        if q.exists():
            return Image.open(q).convert("RGBA")
    raise SystemExit(f"no {name} in {d}")

def label(img, text, h=20):
    c = Image.new("RGBA", (img.width, img.height + h), (28, 28, 28, 255)); c.alpha_composite(img)
    ImageDraw.Draw(c).text((4, img.height + 4), text, fill=(240, 240, 240, 255)); return c

def row(cells, gap=8, bg=(28, 28, 28, 255)):
    W = sum(c.width for c in cells) + gap * (len(cells) - 1); H = max(c.height for c in cells)
    r = Image.new("RGBA", (W, H), bg); x = 0
    for c in cells:
        r.alpha_composite(c, (x, 0)); x += c.width + gap
    return r

def column(rows, gap=10, title=None):
    W = max(r.width for r in rows); H = sum(r.height for r in rows) + gap * len(rows) + (30 if title else 0)
    s = Image.new("RGBA", (W, H), (28, 28, 28, 255)); y = 0
    if title:
        ImageDraw.Draw(s).text((6, 8), title, fill=(255, 220, 80, 255)); y = 30
    for r in rows:
        s.alpha_composite(r, (0, y)); y += r.height + gap
    return s

def char_cell(cid, pose, h, frame=False):
    c = man["characters"][cid]; s = h / c["canvas"][1]
    im = load(f"char.{cid}.{pose}").resize((max(1, int(c["canvas"][0] * s)), h))
    cell = Image.new("RGBA", im.size, GREY); cell.alpha_composite(im)
    d = ImageDraw.Draw(cell); by = int(c["baseline"] * s); d.line([(0, by), (cell.width, by)], fill=(200, 0, 0, 255))
    if frame:
        d.rectangle([0, 0, cell.width - 1, cell.height - 1], outline=(255, 220, 0, 255), width=4)
    return label(cell, f"{cid}/{pose}")

def ghost_cell(cid, pose, h):
    c = man["characters"][cid]; idle = load(f"char.{cid}.idle"); p = load(f"char.{cid}.{pose}")
    g = Image.new("RGBA", idle.size, (60, 90, 200, 0)); g.putalpha(idle.getchannel("A").point(lambda v: int(v * 0.45)))
    base = Image.new("RGBA", idle.size, (225, 225, 225, 255)); base.alpha_composite(g); base.alpha_composite(p)
    s = h / base.height; base = base.resize((max(1, int(base.width * s)), h))
    d = ImageDraw.Draw(base); d.line([(0, int(c["baseline"] * s)), (base.width, int(c["baseline"] * s))], fill=(200, 0, 0, 255))
    d.line([(int(c["anchor"] * s), 0), (int(c["anchor"] * s), h)], fill=(0, 0, 220, 255))
    return label(base, f"over the idle")

def save(img, name):
    img.convert("RGB").save(out / name); print(out / name, img.size)

# 1. the motion study's poses
NEW = {"hale": ["contact"], "yard_bull": ["contact"], "flatfoot": ["contact"], "benny": ["contact"], "picket_captain": ["contact"],
       "sandhog": ["contact"], "bootlegger": ["contact"], "augie": ["guard", "stagger"], "big_sal": ["defeat"], "peacoat": ["defeat"]}
rows = []
for cid, new in NEW.items():
    poses = ["idle", "hurt", "boot"] if cid == "augie" else [p for p in man["characters"][cid]["poses"] if p not in new]
    cells = [char_cell(cid, p, 260) for p in poses] + [char_cell(cid, p, 260, True) for p in new] + [ghost_cell(cid, p, 260) for p in new]
    rows.append(row(cells))
save(column(rows, title="Top-up 4, item 1: the motion study's poses (new in yellow; the last cells lay each over the idle)"), "item1_poses.png")

# 2. own skins and the two sandhogs
rows = [row([char_cell(cid, p, 300) for p in man["characters"][cid]["poses"]]) for cid in ("runner", "debtor", "hales_shadow")]
pp = []
for pid in ("old_sandhog", "trapped_sandhog"):
    e = man["people"][pid]; im = load(f"person.{pid}"); s = 300 / e["canvas"][1]
    im = im.resize((max(1, int(e["canvas"][0] * s)), 300)); cell = Image.new("RGBA", im.size, GREY); cell.alpha_composite(im); pp.append(label(cell, f"person/{pid}"))
rows.append(row(pp))
save(column(rows, title="Top-up 4, item 2: the enemies' own skins (the Runner, the Debtor, Hale's Shadow) and the two sandhogs as people"), "item2_own_skins.png")

# 3. cards
def win(im, ratio):
    w, h = im.size
    if w / h > ratio:
        nw = int(h * ratio); x = (w - nw) // 2; return im.crop((x, 0, x + nw, h))
    nh = int(w / ratio); y = (h - nh) // 2; return im.crop((0, y, w, y + nh))
rows = []
for cid in ("airtight_case", "dead_to_rights", "method", "on_the_payroll", "rub_salt_in", "throw_the_book"):
    im = load(f"card.{cid}").convert("RGB")
    whole = im.resize((480, int(im.height * 480 / im.width))).convert("RGBA")
    rows.append(row([label(whole, f"card/{cid}"), label(win(im, 2).resize((138, 69)).convert("RGBA"), "2:1 at 138"), label(win(im, 3).resize((276, 92)).convert("RGBA"), "3:1 at 276")]))
save(column(rows, title="Top-up 4, item 3: the six cards, whole and at hand size"), "item3_cards.png")

# 4. districts
EARLIER = {"flats": "a2", "narrows": "a1", "lantern_row": "a1", "cut": "a2", "crown_hill": "a1"}
rows = []
for d, a in EARLIER.items():
    before = Image.open(REJ / f"bg.district.{d}.{a}.png").convert("RGBA").resize((700, 394))
    after = load(f"bg.district.{d}").resize((700, 394)); dr = ImageDraw.Draw(after)
    for y in (0.70, 0.88):
        dr.line([(0, int(y * 394)), (700, int(y * 394))], fill=(0, 255, 255, 255))
    rows.append(row([label(before, f"bg/district/{d}: before ({a})"), label(after, f"bg/district/{d}: painted to the bottom edge (cyan: the floor strip 0.70-0.88)")]))
save(column(rows, title="Top-up 4, item 4: the district plates repainted to the bottom edge"), "item4_districts.png")

# 5. story v2
PANELS = ["doorstep_home", "a1.book", "a1.pages", "a1.lighter", "a1.hill", "a2.home", "a2.office", "a2.pithead", "a2.under", "a2.dawn", "a2.dawn_walt",
          "a3.office", "a3.carbon", "a3.clerk", "a3.road", "mirror_open", "end.windows", "end.court"]
prow = []
for i in range(0, len(PANELS), 4):
    prow.append(row([label(load(f"panel.{p}").resize((420, 236)), f"panel/{p}") for p in PANELS[i:i + 4]]))
people = []
for pid in ("dot", "nell", "strikers", "old_miner", "laundry_driver", "ashworth", "dunne"):
    e = man["people"][pid]; im = load(f"person.{pid}"); s = 300 / e["canvas"][1]
    im = im.resize((max(1, int(e["canvas"][0] * s)), 300)); cell = Image.new("RGBA", im.size, GREY); cell.alpha_composite(im); people.append(label(cell, f"person/{pid}"))
b = load("bust.nell").resize((300, 300)); bc = Image.new("RGBA", b.size, GREY); bc.alpha_composite(b); people.append(label(bc, "bust/nell"))
figs = [char_cell("deep_shift", p, 300) for p in man["characters"]["deep_shift"]["poses"]] + [char_cell("diver", p, 300) for p in man["characters"]["diver"]["poses"]]
figs += [char_cell("ashworth", p, 300, p in ("attack2", "defeat")) for p in man["characters"]["ashworth"]["poses"]]
runner = [char_cell("runner", p, 300) for p in man["characters"]["runner"]["poses"]]
pieces = []
for k in ("book", "bell", "candle", "chant", "chalk"):
    im = load(f"piece.{k}"); s = 200 / max(im.size); im = im.resize((int(im.width * s), int(im.height * s)))
    c = Image.new("RGBA", (210, 210), GREY); c.alpha_composite(im, ((210 - im.width) // 2, (210 - im.height) // 2)); pieces.append(label(c, f"piece/{k}"))
plate = label(load("bg.case.down_number_nine").resize((700, 394)), "bg/case/down_number_nine")
save(column(prow + [row(people), row(figs), row(runner), row([plate] + pieces)], title="Top-up 4, item 5: story v2's pictures (art-list.md A1 to A7)"), "item5_story_v2.png")

# 6. the independent look's redos (art-topup-4-look.md): each failed picture beside the one that passed
LOOK = [("bg.district.crown_hill", "a3"), ("bg.case.down_number_nine", "a1"), ("panel.a2.home", "a1"), ("panel.a1.hill", "a1"), ("panel.a3.carbon", "a1")]
lrows = []
for stem, a in LOOK:
    before = Image.open(REJ / f"{stem}.{a}.png").convert("RGBA").resize((600, 338))
    lrows.append(row([label(before, f"{stem}: failed the look ({a})"), label(load(stem).resize((600, 338)), f"{stem}: now")]))
cells = []
for cid in ("yard_bull", "benny", "sandhog"):
    c = man["characters"][cid]; s = 320 / c["canvas"][1]
    old = Image.open(REJ / f"char.{cid}.contact.a1.png").convert("RGBA")
    old = old.crop(old.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox())
    os_ = 320 * 0.8 / old.height; old = old.resize((max(1, int(old.width * os_)), int(old.height * os_)))
    oc = Image.new("RGBA", (old.width + 20, 320), GREY); oc.alpha_composite(old, (10, 320 - old.height - 10))
    cells += [label(oc, f"{cid}/contact: failed (a1)"), ghost_cell(cid, "contact", 320)]
lrows.append(row(cells))
lrows.append(row([char_cell("benny_lusk", p, 280) for p in man["characters"]["benny_lusk"]["poses"]]))
save(column(lrows, title="Top-up 4: the independent look's redos (the failed picture, then the one in final/B; benny_lusk's own files last)"), "look_redos.png")
