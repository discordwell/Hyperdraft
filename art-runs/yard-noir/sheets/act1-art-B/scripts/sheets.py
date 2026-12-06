#!/usr/bin/env python3
"""Contact sheets of style B pulp's finals (art-runs/yard-noir/final/B), one PNG per kind, for review.
Top-up 2's copy of review/act1-art-B/scripts/sheets.py (review/ is the owner's and is not written): it writes ../ here.

usage: python3 -B sheets.py [chars backgrounds people cards relics busts panels]   (default: all)
       SHEETS_FINAL=<finals dir> SHEETS_OUT=<dir> python3 -B sheets.py ...   to look at a scratch finals run

Reads the finals and their manifest.json the way the client draws them, and content.json (scripts/content.ts:
cases, cards, relics and enemies from the game's content). Writes ../<kind>.png. Every sprite is drawn from its
final canvas, scaled by (background height on screen / spritePxPerUnit), with its anchor on its slot and its
baseline on the feet line (82% of the background's height), as the stage draws it.

  chars        each character's poses on one baseline over a plate it fights on (tiled when the poses need more
               width than one plate), the detective's idle at its slot for scale, a red feet line, a cyan tick
               under each anchor, and an onion cell: every pose at once on one anchor, so a pose that jumps,
               floats or slides shows as a second outline.
  backgrounds  every plate whole at 640x360 with three sprites in the band: the detective at 0.17 and two
               enemies at 0.62 and 0.92 (the case's own enemies, else the darkest of the cast, to stress the band);
               the act plates (bg/act/<n>) after the cases.
  people       each bystander (person.<id>, top-up 2026-12-03): alone on grey and on its band colour, then on each
               plate it stands on at game size (1440 wide), behind the fight line at 85% of its manifest height
               (encounter v2 §2.6) at the x its case stages it (§6), beside the detective's idle and the case's enemies.
  cards        every card in skin B's hand window as the client crops it (2:1 from the middle; 138x69 px on the
               1440-wide layout), grouped by archetype; cards_2x.png the same at 2x (a 2x screen's pixels).
  relics       every relic on the client's paper tile at 128 and at 64 px.
  busts        the 16 busts in a row on paper.
  panels       the panels whole.
"""
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
import os
OUT = Path(os.environ['SHEETS_OUT']) if 'SHEETS_OUT' in os.environ else HERE.parent
RUNS = HERE.parent.parent.parent  # art-runs/yard-noir
FINAL = Path(os.environ['SHEETS_FINAL']) if 'SHEETS_FINAL' in os.environ else RUNS / 'final' / 'B'
CONTENT = json.loads((HERE / 'content.json').read_text())
MAN = json.loads((FINAL / 'manifest.json').read_text())
ST = MAN['stage']

CHARCOAL = (38, 39, 43)
PAPER = (246, 241, 227)
INK = (29, 26, 25)
RED = (230, 40, 40)
CYAN = (0, 230, 255)
FONT = '/System/Library/Fonts/Helvetica.ttc'


def font(size, bold=False):
    return ImageFont.truetype(FONT, size, index=1 if bold else 0)


def final(stem):
    for ext in ('webp', 'png'):
        p = FINAL / f'{stem}.{ext}'
        if p.exists():
            return p
    raise SystemExit(f'no final for {stem}')


def load(stem):
    with Image.open(final(stem)) as im:
        return im.convert('RGBA')


def plate_stem(key):
    """A background key's picture: its own, or for a case staged on a district, the district's."""
    row = next(r for r in CONTENT['rows'] if r['key'] == key)
    return (row['parent'] or key).replace('/', '.')


def plate(key, height):
    im = load(plate_stem(key))
    return im.resize((round(height * im.width / im.height), height), Image.LANCZOS)


def stand(canvas, who, pose, ax, feet, unit_px, alpha=1.0):
    """Draw a character's pose final with its anchor at x `ax` and its baseline on y `feet`; unit_px is the
    background's height on this canvas (a stage unit). Returns the box drawn."""
    c = MAN['characters'][who]
    src = c.get('shows', who)
    k = unit_px / ST['spritePxPerUnit']
    im = load(f'char.{src}.{pose}')
    sp = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    if alpha < 1:
        a = sp.getchannel('A').point(lambda v: round(v * alpha))
        sp.putalpha(a)
    x, y = round(ax - c['anchor'] * k), round(feet - c['baseline'] * k)
    canvas.alpha_composite(sp, (x, y))
    return x, y, x + sp.width, y + sp.height


def text(d, xy, s, size=14, fill=PAPER, bold=False, anchor='la'):
    d.text(xy, s, font=font(size, bold), fill=fill, anchor=anchor)


# ---- characters ---------------------------------------------------------------------------------

CHAR_PLATE = {  # a plate each character fights on (content.json's cases), or for one with no case, a fitting one
    'augie': 'bg/district/flats', 'sewer_rat': 'bg/case/wine_cellar', 'pickpocket': 'bg/case/dips_on_the_trolley_act1',
    'mugger': 'bg/case/two_drunks_swinging_act1', 'goon': 'bg/case/closing_time_at_the_anchor',
    'nightbird': 'bg/case/night_court', 'mack': 'bg/case/shell_game_act1',
    'jungle_buzzard': 'bg/case/the_jungle_under_the_viaduct', 'yard_bull': 'bg/case/the_paddy_wagon_act1',
    'ragpicker': 'bg/case/somebodys_been_in_her_room', 'butler': 'bg/case/ashworth_study',
    'big_sal': 'bg/case/big_sals_back_office', 'peacoat': 'bg/case/twelve_dollars_and_a_watch',
    'professor': 'bg/case/the_school_on_cable_street', 'ragman': 'bg/case/the_ledger_cage',
    'chorister': 'bg/district/crown_hill',
    # Top-up 3: the Debtors as people (tools/art/debtors.ts), on the Ragman's plates.
    'debtor_june': 'bg/case/the_roofs', 'debtor_leon': 'bg/case/the_ledger_cage', 'debtor_haller': 'bg/case/the_ledger_cage',
    'debtor_stanley': 'bg/case/the_ragmans_cart_act1', 'debtor_yard_man_1': 'bg/case/sorkins_vault',
    'debtor_yard_man_2': 'bg/case/sorkins_vault', 'debtor_yard_man_3': 'bg/case/sorkins_vault',
}


def chars(rh=540):
    k = rh / ST['spritePxPerUnit']
    feet = round(ST['feet'] * rh)
    rows = []
    for who, c in MAN['characters'].items():
        if 'shows' in c:
            continue
        items = ([] if who == 'augie' else [('augie', 'idle', 'scale')]) + [(who, p, p) for p in c['poses']] + [(who, None, 'all poses')]
        slot = max(MAN['characters'][w]['canvas'][0] for w, _, _ in items) * k + 24
        bg = plate(CHAR_PLATE[who], rh)
        width = max(bg.width, round(slot * len(items) + 40))
        row = Image.new('RGBA', (width, rh + 30), CHARCOAL + (255,))
        for x in range(0, width, bg.width):
            row.alpha_composite(bg, (x, 0))
        d = ImageDraw.Draw(row)
        d.line((0, feet, width, feet), fill=RED + (255,), width=1)
        for i, (w, pose, lab) in enumerate(items):
            cc = MAN['characters'][w]
            ax = round(20 + slot * i + (slot - cc['canvas'][0] * k) / 2 + cc['anchor'] * k)
            if pose is None:  # the onion cell: every pose on one anchor
                for p in cc['poses']:
                    stand(row, w, p, ax, feet, rh, alpha=0.42)
            else:
                stand(row, w, pose, ax, feet, rh)
            d.line((ax, feet - 8, ax, feet + 8), fill=CYAN + (255,), width=2)
            text(d, (ax, rh + 6), lab, 15, PAPER if w == who else (170, 170, 170), anchor='ma')
        tag = f"{who}  height {c['height']:.3f}  canvas {c['canvas'][0]}x{c['canvas'][1]}  on {CHAR_PLATE[who].split('/')[-1]}"
        d.rectangle((0, 0, 11 * len(tag) + 16, 26), fill=(0, 0, 0, 200))
        text(d, (8, 4), tag, 17, bold=True)
        rows.append(row)
    w = max(r.width for r in rows)
    sheet = Image.new('RGB', (w, sum(r.height + 6 for r in rows)), CHARCOAL)
    y = 0
    for r in rows:
        sheet.paste(r.convert('RGB'), (0, y))
        y += r.height + 6
    sheet.save(OUT / 'chars.png')
    return sheet.size


# ---- backgrounds --------------------------------------------------------------------------------

STRESS = ['butler', 'yard_bull']  # the darkest of the cast: true black tailcoat, true black oilskin
EXTRA = {  # plates whose case names no enemy: a pair from the cast that has no plate of its own, or Act 2/3's
    'bg/case/smoke_over_tar_street': ['mack', 'nightbird'], 'bg/case/a_truck_off_pier_nine_act1': ['peacoat', 'yard_bull'],
    'bg/district/flats': ['mugger', 'pickpocket'], 'bg/district/crown_hill': ['chorister', 'sewer_rat'],
    'bg/district/lantern_row': ['goon', 'butler'], 'bg/district/narrows': ['goon', 'yard_bull'], 'bg/district/cut': ['goon', 'butler'],
    # The act plates hold any enemy of their act: the darkest of Act 1, Act 2's one enemy in content with the black Butler, Act 3's two.
    'bg/act/1': ['nightbird', 'yard_bull'], 'bg/act/2': ['goon', 'butler'], 'bg/act/3': ['chorister', 'sewer_rat'],
}


def pair(key):
    if key in EXTRA:
        return EXTRA[key]
    cid = key.split('/')[-1]
    case = CONTENT['cases'].get(cid)
    names = []
    for e in (case['enemies'] + case['summons']) if case else []:
        if e in MAN['characters'] and e not in names:
            names.append(e)
    names = names or STRESS
    return (names * 2)[:2]


def plate_keys():
    keys = [r['key'] for r in CONTENT['rows'] if r['kind'] in ('bgCase', 'bgDistrict', 'bgAct') and r['parent'] is None]
    return sorted(keys, key=lambda k: (k.startswith('bg/act'), k.startswith('bg/case'), k))


def backgrounds(w=640, cols=3):
    h = round(w * 941 / 1672)
    feet = round(ST['feet'] * h)
    cells = []
    for key in plate_keys():
        cell = Image.new('RGBA', (w, h + 40), CHARCOAL + (255,))
        cell.alpha_composite(plate(key, h), (0, 0))
        who = ['augie'] + pair(key)
        for name, x in zip(who, [ST['detectiveX'], ST['enemyX'][0], ST['enemyX'][2]]):
            stand(cell, name, 'idle', x * w, feet, h)
        d = ImageDraw.Draw(cell)
        rain = MAN['backgrounds'].get(key, {}).get('raining')
        text(d, (6, h + 4), key.replace('bg/', '') + ('   RAINING' if rain else ''), 16, bold=True, fill=(120, 190, 255) if rain else PAPER)
        text(d, (6, h + 22), 'with ' + ', '.join(pair(key)), 13, fill=(190, 190, 190))
        cells.append(cell)
    rows = math.ceil(len(cells) / cols)
    sheet = Image.new('RGB', (cols * (w + 8) + 8, rows * (h + 48) + 8), CHARCOAL)
    for i, c in enumerate(cells):
        sheet.paste(c.convert('RGB'), (8 + (i % cols) * (w + 8), 8 + (i // cols) * (h + 48)))
    sheet.save(OUT / 'backgrounds.png')
    return sheet.size


# ---- people (bystanders) ------------------------------------------------------------------------

# Where each case stages its bystander, as a share of the plate's width (encounter v2 §6; Sorkin's is not given: behind his
# desk, between the detective and the enemies).
STAND_X = {'bridget': 0.07, 'landlady': 0.04, 'lottie': 0.86, 'june': 0.34, 'tuesday': 0.06, 'sorkin': 0.45,
           # Top-up 2: the driver by the ladder and the drifter as content stages them (yard-core2); the voices, unstaged, where they could stand.
           'driver': 0.14, 'drifter': 0.12, 'desk_sergeant': 0.47, 'brakeman': 0.47, 'motorman': 0.42, 'super': 0.30, 'housekeeper': 0.06}
BYSTANDER_SCALE = 0.85
BAND = CONTENT.get('bands', {})  # plate key to its band colour (scenes.ts)


def stand_person(canvas, pid, ax, feet, unit_px, scale=BYSTANDER_SCALE):
    c = MAN['people'][pid]
    k = unit_px / ST['spritePxPerUnit'] * scale
    im = load(f'person.{pid}')
    sp = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    x, y = round(ax - c['anchor'] * k), round(feet - c['baseline'] * k)
    canvas.alpha_composite(sp, (x, y))
    return x, y, x + sp.width, y + sp.height


def people(w=1440):
    h = round(w * 941 / 1672)
    feet = round(ST['feet'] * h)
    rows = []
    for pid, info in CONTENT['people'].items():
        if pid not in MAN.get('people', {}):
            continue
        for case in info['cases']:
            key = f'bg/case/{case}'
            alone_h = h
            fig = load(f'person.{pid}')
            s = (alone_h - 40) / fig.height
            fig = fig.resize((round(fig.width * s), round(fig.height * s)), Image.LANCZOS)
            band = tuple(int(BAND[key][i:i + 2], 16) for i in (1, 3, 5)) if key in BAND else (90, 90, 90)
            aw = fig.width * 2 + 60
            row = Image.new('RGBA', (aw + w + 20, h + 40), CHARCOAL + (255,))
            row.paste(Image.new('RGBA', (fig.width + 20, alone_h), (128, 128, 128, 255)), (10, 0))
            row.alpha_composite(fig, (20, 20))
            row.paste(Image.new('RGBA', (fig.width + 20, alone_h), band + (255,)), (fig.width + 40, 0))
            row.alpha_composite(fig, (fig.width + 50, 20))
            cell = Image.new('RGBA', (w, h), CHARCOAL + (255,))
            cell.alpha_composite(plate(key, h), (0, 0))
            stand_person(cell, pid, STAND_X[pid] * w, feet, h)
            stand(cell, 'augie', 'idle', ST['detectiveX'] * w, feet, h)
            case_info = CONTENT['cases'].get(case) or {'enemies': [], 'summons': []}
            foes = list(dict.fromkeys(e for e in case_info['enemies'] + case_info['summons'] if e in MAN['characters']))[:3]  # the case's own, none for a case with none
            for name, x in zip(foes, ST['enemyX'][::2] if len(foes) <= 2 else ST['enemyX']):
                stand(cell, name, 'idle', x * w, feet, h)
            row.alpha_composite(cell, (aw, 0))
            d = ImageDraw.Draw(row)
            c = MAN['people'][pid]
            text(d, (aw + 6, h + 6), f"person.{pid} on {case}  at x {STAND_X[pid]}, {BYSTANDER_SCALE:.0%} of height {c['height']:.3f}, faces {c['facing']}, canvas {c['canvas'][0]}x{c['canvas'][1]}", 17, bold=True)
            text(d, (10, h + 6), 'alone, on grey and on the band', 15, fill=(200, 200, 200))
            rows.append(row)
    if not rows:
        return None
    wmax = max(r.width for r in rows)
    sheet = Image.new('RGB', (wmax, sum(r.height + 8 for r in rows)), CHARCOAL)
    y = 0
    for r in rows:
        sheet.paste(r.convert('RGB'), (0, y))
        y += r.height + 8
    sheet.save(OUT / 'people.png')
    return sheet.size


# ---- cards --------------------------------------------------------------------------------------

ORDER = ['starter', 'bruiser', 'grifter', 'legwork', 'scholar', 'fixer', 'bridge', 'neutral', 'drink', None]


def window(stem, ww, wh):
    """skin B's hand window: object-fit cover of the whole picture into ww x wh, centred (Art.tsx, Card.tsx)."""
    with Image.open(final(stem)) as im:
        im = im.convert('RGB')
    s = max(ww / im.width, wh / im.height)
    im = im.resize((math.ceil(im.width * s), math.ceil(im.height * s)), Image.LANCZOS)
    x0, y0 = (im.width - ww) // 2, (im.height - wh) // 2
    return im.crop((x0, y0, x0 + ww, y0 + wh))


def cards(scale=1, cols=12):
    ww, wh = 138 * scale, 69 * scale
    cw, ch = ww + 10 * scale, wh + 22 * scale
    groups = {}
    for cid, c in CONTENT['cards'].items():
        groups.setdefault(c.get('archetype'), []).append(cid)
    blocks = []
    for g in ORDER:
        ids = sorted(groups.get(g, []), key=lambda i: (CONTENT['cards'][i]['type'], i))
        if not ids:
            continue
        rows = math.ceil(len(ids) / cols)
        blk = Image.new('RGB', (cols * cw + 10, 24 * scale + rows * ch), CHARCOAL)
        d = ImageDraw.Draw(blk)
        text(d, (6, 4 * scale), f"{g or 'junk'} ({len(ids)})", 15 * scale, bold=True)
        for i, cid in enumerate(ids):
            x, y = 6 + (i % cols) * cw, 24 * scale + (i // cols) * ch
            d.rectangle((x - 2, y - 2, x + ww + 1, y + wh + 1), fill=PAPER)
            blk.paste(window(f'card.{cid}', ww, wh), (x, y))
            t = CONTENT['cards'][cid]['type'][0].upper()
            text(d, (x, y + wh + 3 * scale), f"{t} {CONTENT['cards'][cid]['name']}"[:24], 11 * scale, fill=(215, 215, 215))
        blocks.append(blk)
    sheet = Image.new('RGB', (max(b.width for b in blocks), sum(b.height for b in blocks)), CHARCOAL)
    y = 0
    for b in blocks:
        sheet.paste(b, (0, y))
        y += b.height
    name = 'cards.png' if scale == 1 else f'cards_{scale}x.png'
    sheet.save(OUT / name)
    return sheet.size


# ---- relics, busts, panels ----------------------------------------------------------------------

def tile(stem, side, pad):
    t = Image.new('RGBA', (side + 2 * pad, side + 2 * pad), PAPER + (255,))
    im = load(stem).resize((side, side), Image.LANCZOS)
    t.alpha_composite(im, (pad, pad))
    ImageDraw.Draw(t).rectangle((0, 0, t.width - 1, t.height - 1), outline=INK, width=2)
    return t


def relics(cols=8):
    ids = sorted(CONTENT['relics'])
    cw, ch = 230, 176
    sheet = Image.new('RGBA', (cols * cw + 10, math.ceil(len(ids) / cols) * ch + 10), CHARCOAL + (255,))
    d = ImageDraw.Draw(sheet)
    for i, rid in enumerate(ids):
        x, y = 10 + (i % cols) * cw, 10 + (i // cols) * ch
        sheet.alpha_composite(tile(f'relic.{rid}', 128, 4), (x, y))
        sheet.alpha_composite(tile(f'relic.{rid}', 64, 3), (x + 144, y + 33))
        text(d, (x, y + 142), CONTENT['relics'][rid]['name'][:26], 13, fill=(220, 220, 220))
    sheet.convert('RGB').save(OUT / 'relics.png')
    return sheet.size


BUSTS = [r['contentId'] for r in CONTENT['rows'] if r['kind'] == 'bust']
# Top-up 3: the off-duty tiles' pictures (Study's), drawn as the busts are, after them.
DUTY = [r['contentId'] for r in CONTENT['rows'] if r['kind'] == 'duty']


def busts(side=200):
    cells = [f'bust.{b}' for b in BUSTS] + [f'duty.{t}' for t in DUTY]
    sheet = Image.new('RGBA', (len(cells) * (side + 18) + 10, side + 56), CHARCOAL + (255,))
    d = ImageDraw.Draw(sheet)
    for i, b in enumerate(cells):
        x = 10 + i * (side + 18)
        sheet.alpha_composite(tile(b, side, 4), (x, 10))
        text(d, (x + side // 2 + 4, side + 24), b.split('.', 1)[1], 16, bold=True, anchor='ma')
    sheet.convert('RGB').save(OUT / 'busts.png')
    return sheet.size


def panels(w=800):
    ids = [r['contentId'] for r in CONTENT['rows'] if r['kind'] == 'panel']
    ims = [load(f'panel.{p}').convert('RGB') for p in ids]
    ims = [im.resize((w, round(w * im.height / im.width)), Image.LANCZOS) for im in ims]
    sheet = Image.new('RGB', (len(ims) * (w + 10) + 10, max(i.height for i in ims) + 44), CHARCOAL)
    d = ImageDraw.Draw(sheet)
    for i, (p, im) in enumerate(zip(ids, ims)):
        sheet.paste(im, (10 + i * (w + 10), 10))
        text(d, (10 + i * (w + 10), im.height + 16), f'panel.{p}', 16, bold=True)
    sheet.save(OUT / 'panels.png')
    return sheet.size


KINDS = {'chars': chars, 'backgrounds': backgrounds, 'people': people, 'cards': cards, 'relics': relics, 'busts': busts, 'panels': panels}

if __name__ == '__main__':
    for kind in sys.argv[1:] or list(KINDS):
        print(kind, KINDS[kind]())
        if kind == 'cards':
            print('cards 2x', cards(scale=2, cols=8))
