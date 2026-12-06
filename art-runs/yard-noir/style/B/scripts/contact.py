"""Contact sheet of every kept style B asset, named, plus the rejected attempts in their own row.
Writes ../contact_sheet.png."""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import paint as P  # noqa: E402

B = Path(__file__).resolve().parent.parent
WIDTH, GUT, LAB = 2600, 24, 74
MATTE = {json.loads(l)['name']: json.loads(l)['report'] for l in (B / 'measure/matte.jsonl').read_text().splitlines()}


def checker(w, h, s=16):
    im = Image.new('RGB', (w, h), (92, 92, 104))
    d = ImageDraw.Draw(im)
    for y in range(0, h, s):
        for x in range((y // s) % 2 * s, w, 2 * s):
            d.rectangle([x, y, x + s - 1, y + s - 1], fill=(120, 120, 132))
    return im


def tile(name, path, h):
    im = Image.open(path)
    if im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] == 0:
        im = im.crop(im.getchannel('A').getbbox())
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
        bg = checker(max(im.width, 280), h)
        bg.paste(im, ((bg.width - im.width) // 2, 0), im)
        im = bg
    else:
        im = im.convert('RGB').resize((round(im.width * h / im.height), h), Image.LANCZOS)
    src = Image.open(path)
    sub = f'{src.width}x{src.height}'
    if name in MATTE and MATTE[name]['alpha'] == 'real':
        m = MATTE[name]
        sub += f"\nmatte: real, {m['components']} piece, fringe {m['fringe_px']}"
    return im, name, sub


def row(items, h):
    tiles = [tile(n, p, h) for n, p in items]
    w = sum(t[0].width for t in tiles) + GUT * (len(tiles) - 1)
    if w > WIDTH - 2 * GUT:
        k = (WIDTH - 2 * GUT) / w
        tiles = [(t.resize((round(t.width * k), round(t.height * k)), Image.LANCZOS), n, s) for t, n, s in tiles]
    return tiles


S, R = B / 'sprites', B / 'raw'
ROWS = [
    ('Detective: model sheet, then idle, punch, examine (matted sprites on a checker)',
     [('detective_sheet', R / 'detective_sheet.png'), ('detective_idle', S / 'detective_idle.png'),
      ('detective_punch', S / 'detective_punch.png'), ('detective_examine', S / 'detective_examine.png')], 520),
    ('Act 1 hoodlum: model sheet, idle, attack. Act 3 cultist: idle',
     [('hoodlum_sheet', R / 'hoodlum_sheet.png'), ('hoodlum_idle', S / 'hoodlum_idle.png'),
      ('hoodlum_attack', S / 'hoodlum_attack.png'), ('cultist_idle', S / 'cultist_idle.png')], 520),
    ('Card illustrations', [('card_haymaker', R / 'card_haymaker.png'), ('card_rye', R / 'card_rye.png')], 520),
    ('Backgrounds', [('bg_alley', R / 'bg_alley.png'), ('bg_lodge', R / 'bg_lodge.png')], 700),
    ('Mock battle screens (composed in code; frames, icons and interface are procedural)',
     [('battle_act1', B / 'mock/battle_act1.png'), ('battle_act3', B / 'mock/battle_act3.png')], 700),
    ('Rejected (counted as regenerations): the first two detective sheets doubled the cheek plaster in the front view',
     [('rejected/detective_sheet_r1', B / 'rejected/detective_sheet_r1.png'),
      ('rejected/detective_sheet_r2', B / 'rejected/detective_sheet_r2.png')], 300),
]

if __name__ == '__main__':
    built = [(cap, row(items, h)) for cap, items, h in ROWS]
    head = 110
    H = head + sum(60 + max(t.height for t, _, _ in r) + LAB + GUT for _, r in built) + GUT
    sheet = Image.new('RGB', (WIDTH, H), tuple(int(v) for v in P.rgb('prussian')))
    d = ImageDraw.Draw(sheet)
    cream = tuple(int(v) for v in P.rgb('cream'))
    yellow = tuple(int(v) for v in P.rgb('yellow'))
    d.text((GUT, 24), 'STYLE B  PULP COVER GOUACHE', font=P.TITLE(64), fill=yellow)
    d.text((GUT + 900, 50), 'HYPERDRAFT YARD noir style sheet, 2026-12-02. Every kept asset, named.', font=P.BODY(28), fill=cream)
    y = head
    for cap, tiles in built:
        d.text((GUT, y + 14), cap, font=P.BODY(30), fill=yellow)
        y += 60
        x = GUT
        for im, name, sub in tiles:
            sheet.paste(im, (x, y))
            d.text((x, y + im.height + 6), name, font=P.TITLE(30), fill=cream)
            d.multiline_text((x, y + im.height + 34), sub, font=P.BODY(17), fill=cream, spacing=2)
            x += im.width + GUT
        y += max(t.height for t, _, _ in tiles) + LAB + GUT
    sheet.save(B / 'contact_sheet.png')
    print(sheet.size)
