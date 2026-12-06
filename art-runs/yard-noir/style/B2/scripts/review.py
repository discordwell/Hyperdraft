"""Build the review folder art-runs/yard-noir/review/b-quiet/ (index.html + img/) from B2's outputs.

usage: python3 review.py   (after compose.py and measure.py)
Plain HTML, no scripts, relative image paths, dark neutral page, one column on a phone.
Order: B as shown, then the proposal (cleared), then cleared on its two other stages, then the alternatives that
were tried (B under the calm interface, quiet, poster), then every picture side by side, then the numbers.
"""
import html
import json
import shutil
from pathlib import Path

from PIL import Image

B2 = Path(__file__).resolve().parent.parent
BDIR = B2.parent / 'B'
OUT = B2.parent.parent / 'review' / 'b-quiet'
IMG = OUT / 'img'
NUM = json.loads((B2 / 'mock/numbers.json').read_text())

INTRO = (
    'The owner, 2026-12-03: "I love the vibrancy of B I just wish it weren\'t so busy". The proposal is B\'s own '
    'paint, with each picture cleared out. The brushwork and the hot-light, cold-shadow colour stay. Each background '
    'keeps one light, one thing for the eye to land on and a few named things, all above the strip where the '
    'fighters stand, and that strip stays in cool shadow so the figures stand clear of it. Rain, steam, crates and '
    'bins are gone.',
    'Further down are two flatter versions that were tried first. Quiet flattens the paint into a few smooth planes; '
    'poster goes further, to hard-edged flat colour. Both are as calm as the proposal, but their backgrounds come out '
    'close to empty and lose most of B\'s painted surface.',
)
PROPOSAL = ('cleared', 'Proposed: B\'s paint, cleared. The alley keeps its lamp, a fire escape and the crane and ship '
                       'at the far end, all above the fighters; the wall behind them is in shadow.')
MORE = [
    ('cleared_office', 'The same treatment in the back office (window, safe, coat stand, desk and lamp), with a second '
                       'enemy, the nightbird.'),
    ('cleared_rooftop', 'The same treatment on a rooftop at night (moon, water tower, chimneys), with the nightbird.'),
]
ALTERNATIVES = [
    ('B_calm', 'B\'s own art under the same flat interface, with the mock\'s rain and wet reflections taken out.'),
    ('quiet', 'Quiet: B\'s palette, paint flattened into a few smooth planes, the alley reduced to big plain shapes.'),
    ('poster', 'Poster: the same palette in flat, hard-edged shapes with almost no brushwork, like a 1930s travel poster.'),
]
B_SHOWN = ('B_shown', 'B as the owner saw it: B\'s art, B\'s painted interface, and rain the mock drew over the whole frame.')

SETS = {'B': (BDIR / 'raw', BDIR / 'sprites'), 'cleared': (B2 / 'cleared/raw', B2 / 'cleared/sprites'),
        'quiet': (B2 / 'quiet/raw', B2 / 'quiet/sprites'), 'poster': (B2 / 'poster/raw', B2 / 'poster/sprites')}


def jpg(src, name, width=None):
    im = Image.open(src).convert('RGB')
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(IMG / name, quality=88)
    return f'img/{name}'


def png_sprite(src, name, h):
    im = Image.open(src).convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    im.save(IMG / name)
    return f'img/{name}', im.width


def cell(label, inner):
    return f'<figure><figcaption>{html.escape(label)}</figcaption>{inner}</figure>'


def none_cell(label, why):
    return f'<figure class="none"><figcaption>{html.escape(label)}</figcaption><p>{html.escape(why)}</p></figure>'


def row(title, note, cells):
    n = f'<p class="note">{html.escape(note)}</p>' if note else ''
    return f'<section class="row"><h3>{html.escape(title)}</h3>{n}<div class="grid">{"".join(cells)}</div></section>'


def picture(s, file, alt, width=1672):
    path = SETS[s][0] / file
    if not path.exists():
        return none_cell(s, f'{s} made none.')
    return cell(s, f'<img src="{jpg(path, f"{s}_{Path(file).stem}.jpg", width)}" alt="{html.escape(alt)}">')


def assets():
    rows = []
    for who in ('detective', 'hoodlum', 'nightbird'):
        sets = SETS if who != 'nightbird' else {'cleared': SETS['cleared']}
        note = 'Made for cleared only, to check the figure rule on a second enemy.' if who == 'nightbird' else ''
        rows.append(row(f'{who.capitalize()} model sheet', note, [picture(s, f'{who}_sheet.png', f'{s} {who} sheet', 1200)
                                                                 for s in sets]))
        poses = {'detective': ('idle',), 'hoodlum': ('idle', 'attack'), 'nightbird': ('idle',)}[who]
        for p in poses:
            cells = []
            for s, (_, sd) in sets.items():
                src, w = png_sprite(sd / f'{who}_{p}.png', f'{s}_{who}_{p}.png', 400)
                cells.append(cell(s, f'<img class="sprite" src="{src}" width="{w}" height="400" alt="{s} {who} {p}">'))
            rows.append(row(f'{who.capitalize()} {p}, 400 px tall', 'Matted sprite at about the height a player sees.', cells))
    bg = [picture(s, 'bg_alley.png', f'{s} alley') for s in SETS]
    bg.append(cell('B\'s own paint, quiet scene (test)',
                   f'<img src="{jpg(B2 / "pilot/bg_alley_Bstyle_quietscene.png", "test_B_paint_quiet_scene.jpg", 1672)}" '
                   'alt="B paint on the quiet scene">'))
    rows.append(row('Dockside alley', 'The last picture is the test that led to cleared: B\'s own style words over '
                    'quiet\'s scene and stage words.', bg))
    rows.append(row('Back office at night', 'Cleared names a window, a safe, a coat stand and a desk with a lamp; '
                    'quiet and poster were told "nothing else in the room".',
                    [picture(s, 'bg_office.png', f'{s} office') for s in SETS]))
    rows.append(row('Rooftop at night', 'Made for cleared only, as a third kind of stage.',
                    [picture('cleared', 'bg_rooftop.png', 'cleared rooftop')]))
    for card, title in (('haymaker', 'Card picture: Haymaker'), ('rye', 'Card picture: Rye, Neat')):
        cells = []
        for s, (r, _) in SETS.items():
            big = jpg(r / f'card_{card}.png', f'{s}_card_{card}.jpg', 1200)
            cells.append(cell(s, f'<img src="{big}" alt="{s} {card}"><img class="small" src="{big}" width="300" alt="">'
                                 '<span class="size">at 300 px wide</span>'))
        rows.append(row(title, '', cells))
    cells = [none_cell('B', 'B made no relic.')]
    for s in ('cleared', 'quiet', 'poster'):
        im = Image.open(SETS[s][1] / 'relic_flask.png').convert('RGBA')
        im = im.crop(im.getchannel('A').getbbox())
        big, small = im.copy(), im.copy()
        big.thumbnail((256, 256), Image.LANCZOS)
        small.thumbnail((64, 64), Image.LANCZOS)
        big.save(IMG / f'{s}_relic_flask.png')
        small.save(IMG / f'{s}_relic_flask_64.png')
        cells.append(cell(s, f'<div class="relic"><img src="img/{s}_relic_flask.png" width="{big.width}" alt="{s} flask">'
                             f'<img src="img/{s}_relic_flask_64.png" width="{small.width}" alt="">'
                             '<span class="size">at 64 px</span></div>'))
    rows.append(row('Relic: hip flask', 'Transparent, matted, on the page colour.', cells))
    return ''.join(rows)


def pct(x):
    return f'{100 * x:.1f}%'


def tables():
    sc, fg = NUM['screens'], NUM['figure_ground']
    order = ('B_shown', 'cleared', 'cleared_office', 'cleared_rooftop', 'B_calm', 'B_calm_rain', 'quiet', 'poster')
    head = ('<tr><th></th><th>edge pixels</th><th>edge pixels, figure band</th><th>local contrast</th>'
            '<th>local contrast, figure band</th><th>saturation</th><th>chroma</th></tr>')

    def line(label, v):
        return (f'<tr><th>{html.escape(label)}</th><td>{pct(v["edge_share"])}</td><td>{pct(v["edge_share_band"])}</td>'
                f'<td>{v["local_contrast"]:.1f}</td><td>{v["local_contrast_band"]:.1f}</td>'
                f'<td>{pct(v["saturation"])}</td><td>{v["chroma"]:.1f}</td></tr>')
    t1 = ''.join(line(sc[k]['label'], sc[k]) for k in order)
    bhead = head.replace('</tr>', '<th>lightness above band</th><th>lightness in band</th>'
                                  '<th>light behind heads</th></tr>')
    t2 = ''.join(line(k, v).replace('</tr>', f'<td>{v["L_top"]:.0f}</td><td>{v["L_band"]:.0f}</td>'
                                             f'<td>{pct(v["head_zone_bright_share"])}</td></tr>')
                 for k, v in NUM['backgrounds'].items())
    fgh = '<tr><th></th><th>detective</th><th>enemy 1</th><th>enemy 2</th></tr>'

    def fg_cell(x, name):
        return f'<td>{pct(x["lost_edge_share"])} <small>(ΔE {x["median_dE"]:.0f}, {name.replace("_", " ")})</small></td>'
    t3 = ''.join(f'<tr><th>{html.escape(sc[k]["label"])}</th>' + ''.join(fg_cell(v, n) for n, v in fg[k].items()) + '</tr>'
                 for k in ('B_shown', 'B_calm', 'cleared', 'cleared_office', 'cleared_rooftop', 'quiet', 'poster'))
    sp, cd = NUM['sprite_interior_edge_share_400px'], NUM['card_edge_share_300px']
    t4h = ('<tr><th></th><th>detective idle</th><th>hoodlum idle</th><th>hoodlum attack</th><th>nightbird idle</th>'
           '<th>Haymaker card</th><th>Rye card</th></tr>')
    t4 = ''.join(f'<tr><th>{s}</th>' + ''.join(f'<td>{pct(sp[s][n]) if n in sp[s] else "–"}</td>'
                                               for n in ('detective_idle', 'hoodlum_idle', 'hoodlum_attack', 'nightbird_idle'))
                 + ''.join(f'<td>{pct(cd[s][n])}</td>' for n in ('haymaker', 'rye')) + '</tr>'
                 for s in ('B', 'cleared', 'quiet', 'poster'))
    nf = NUM['noise_floor_sheet_edge_share']
    return f'''
<h2>Numbers</h2>
<p><b>Edge pixels</b>: the share of pixels on an edge, by a Sobel filter on brightness with a fixed threshold
(a step of about 20 of 255 brightness levels). <b>Local contrast</b>: how much brightness varies inside each
15-pixel square, averaged. <b>Saturation</b> (HSV) and <b>chroma</b> (CIELAB C*) show how strong the colour is;
chroma is the better guide because dark violets count as fully saturated in HSV. The <b>figure band</b> is the
strip where the fighters stand, from y 430 to 880 of 1080. Everything is measured on the 1920 by 1080 screen.</p>
<div class="scroll"><table>{head}{t1}</table></div>
<h3>Backgrounds on their own</h3>
<p>The last three columns show where the light sits: average lightness (CIELAB L*, 0 to 100) above the figure band
and inside it, and the share of the strip behind the heads and shoulders (40% to 55% of the height) that is as light
as a lit coat (L* above 50).</p>
<div class="scroll"><table>{bhead}{t2}</table></div>
<h3>Do the figures stand out?</h3>
<p>Share of each figure's outline where figure and background are nearly the same colour (colour difference
under 15, in 24-pixel pieces of outline). Lower is better. In brackets, the median colour difference across the
outline (higher is better) and which figure it is.</p>
<div class="scroll"><table>{fgh}{t3}</table></div>
<h3>Texture inside the pictures</h3>
<p>Edge pixels inside each figure at 400 px tall, and across each card picture at 300 px wide.</p>
<div class="scroll"><table>{t4h}{t4}</table></div>
<p class="note">How much these numbers move by chance: three detective sheets made from one prompt gave
{", ".join(pct(x) for x in nf["B"])} edge pixels in B and {", ".join(pct(x) for x in nf["quiet"])} in quiet.
The script is <code>art-runs/yard-noir/style/B2/scripts/measure.py</code>; the raw numbers are in
<code>art-runs/yard-noir/style/B2/mock/numbers.json</code>.</p>'''


CSS = '''
:root { color-scheme: dark; }
body { margin: 0; background: #17171a; color: #d6d6da; font: 16px/1.5 system-ui, -apple-system, sans-serif; }
main { max-width: 1920px; margin: 0 auto; padding: 16px; }
h1 { font-size: 1.6rem; margin: 8px 0; } h2 { margin-top: 40px; } h3 { margin: 28px 0 6px; font-size: 1.1rem; }
p { max-width: 70ch; } .note { color: #a0a0a8; font-size: .92rem; }
.screen { margin: 0 0 28px; } .screen img { width: 100%; height: auto; display: block; }
.screen figcaption { padding: 6px 0; font-weight: 400; }
img { max-width: 100%; height: auto; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; align-items: start; }
figure { margin: 0; } figcaption { font-weight: 600; margin-bottom: 4px; }
.none p { color: #7c7c84; }
.sprite { display: block; }
.small { display: block; margin-top: 8px; }
.size { color: #8a8a92; font-size: .85rem; }
.relic { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.scroll { overflow-x: auto; }
table { border-collapse: collapse; font-size: .9rem; }
th, td { padding: 4px 10px; border-bottom: 1px solid #2e2e34; text-align: right; white-space: nowrap; }
th:first-child { text-align: left; }
code { font-size: .85rem; }
'''


def screens(items, start):
    return ''.join(f'<figure class="screen"><img src="{jpg(B2 / "mock" / f"battle_{k}.png", f"screen_{k}.jpg")}" '
                   f'width="1920" height="1080" alt="{html.escape(cap)}"><figcaption>{i}. {html.escape(cap)}</figcaption></figure>'
                   for i, (k, cap) in enumerate(items, start))


def page():
    top = [B_SHOWN, PROPOSAL]
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>B, less busy</title><style>{CSS}</style></head>
<body><main>
<h1>Style B, less busy</h1>
{"".join(f"<p>{html.escape(p)}</p>" for p in INTRO)}
<h2>Battle screens</h2>
{screens(top, 1)}
<h3>The proposal on two more stages</h3>
{screens(MORE, 3)}
<h2>Alternatives that were tried</h2>
{screens(ALTERNATIVES, 5)}
<h2>The pictures, side by side</h2>
{assets()}
{tables()}
<h2>The game's own stage</h2>
<p>The screens above follow the mock's layout, which shows the whole background. The game's stage shows a wide strip
cut from the middle of it, with the figures standing lower in the picture. Here are the three cleared backgrounds cut
the way the game cuts them today. The figures' feet land on the wall, not the floor; in the alley and the office the
lit wall sits behind the detective's head, and in the office the nightbird stands on the desk. The backgrounds for the
game need the strip's own fractions.</p>
{"".join(f'<figure class="screen"><img src="{jpg(B2 / "cleared/measure" / f"client_stage_{n}.png", f"client_stage_{n}.jpg")}" '
         f'width="1440" height="424" alt="{n} in the game stage"><figcaption>{c}</figcaption></figure>'
         for n, c in (("bg_alley", "Alley"), ("bg_office", "Back office"), ("bg_rooftop", "Rooftop")))}
</main></body></html>
'''


if __name__ == '__main__':
    if IMG.exists():
        shutil.rmtree(IMG)
    IMG.mkdir(parents=True)
    (OUT / 'index.html').write_text(page())
    print('wrote', OUT / 'index.html', sum(f.stat().st_size for f in IMG.iterdir()) // 1024, 'KB of images')
