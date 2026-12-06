"""Build B3's review folder: ../review/index.html (a short page for the owner) and ../review/numbers.html (the numbers
and the wordings tried), with their images in ../review/img/.

usage: python3 -I review.py   (after compose.py, measure.py, gates.py, bandcheck.py and measure_all.sh)
Plain HTML, no scripts, relative image paths, one column on a phone. Not published.
"""
import csv
import html
import json
import shutil
from pathlib import Path

from PIL import Image

B3 = Path(__file__).resolve().parent.parent
B2 = B3.parent / 'B2'
ROOT = B3.parent.parent
OUT = B3 / 'review'
IMG = OUT / 'img'
GATES = json.loads((B3 / 'mock/gates.json').read_text())
NUM = json.loads((B3 / 'mock/numbers.json').read_text())
B2NUM = json.loads((B2 / 'mock/numbers.json').read_text())
REF = json.loads((B3 / 'measure/ref/covers_art.json').read_text())
PB = json.loads((B3 / 'measure/ref/paperbacks_art.json').read_text())
OLDM = json.loads((B3 / 'measure/old/cleared_mocks.json').read_text())
BANDCHECK = (B3 / 'measure/bandcheck.txt').read_text().split('\n')[0]

STRIP = ['ds_1930_01', 'ds_1930_03', 'bm_1930_09', 'bb_1934_04', 'dc_1930_11', 'pd_1935_08', 'ad_1934_11', 'sd_1935_04']
SCREENS = [('alley_rain', 'The alley at night, in the rain: the detective, the hoodlum and the pickpocket.'),
           ('court', 'The night court: the nightbird and the pickpocket come for a witness (the first case).'),
           ('dawn', 'Fulton Street at dawn, with the hoodlum and the nightbird.'),
           ('alley_dry', 'The same alley on a dry night, to set beside the rain.')]
LABEL = {'alley_rain': 'alley, raining', 'alley_dry': 'alley, dry', 'court': 'night court', 'dawn': 'dawn street'}
CAST = [  # (who, old sprite, new sprite)
    ('The detective', ROOT / 'raw/B/char.augie.idle.png', B3 / 'sprites/augie_idle.png'),
    ('The hoodlum', B2 / 'cleared/sprites/hoodlum_idle.png', B3 / 'sprites/hoodlum_idle.png'),
    ('The pickpocket', ROOT / 'raw/B/char.pickpocket.idle.png', B3 / 'sprites/pickpocket_idle.png'),
    ('The nightbird', ROOT / 'raw/B/char.nightbird.idle.png', B3 / 'sprites/nightbird_idle.png'),
]
PIECES = [('raw/card.haymaker.png', 'Haymaker'), ('raw/card.shot_of_rye.png', 'Shot of Rye'), ('raw/card.jab.png', 'Jab'),
          ('raw/card.process_of_elimination.png', 'Hunch'), ('sprites/relic.hip_flask.png', 'Hip flask'),
          ('sprites/relic.four_dollars.png', 'Four dollars')]
HISTORY = [('mock/r1/battle_court.png', 'Round 1: matched to today\u2019s scans; cool colours greyed, a charcoal band. Grey and dark.'),
           ('mock/r2/battle_court.png', 'Round 2: warm shadows, a greyed slate band.'),
           ('mock/r3/battle_court.png', 'Round 3: the band asked to be lighter; it came back as dark as round 2.'),
           ('mock/lift/battle_court.png', 'Not art: round 3 with the band lightened in code. The colour numbers improve, but '
                                          'the detective\u2019s grey trousers melt into it.'),
           ('mock/r4/battle_court.png', 'Round 4: print-fresh colour and a named bottle-green band, but very deep.'),
           ('mock/battle_court.png', 'Round 5 (shown on the first page): the band \u201crich, at middle depth\u201d.'),
           ('mock/r3/battle_alley_rain.png', 'Round 3, the raining alley: grey brick and a grey-blue night.'),
           ('mock/r4/battle_alley_rain.png', 'Round 4, the raining alley: Prussian blue, but the band nearly black.'),
           ('mock/r5/battle_dawn.png', 'Round 5\u2019s dawn, not used: its sky leaned orange and became the screen\u2019s '
                                       'leading hue. The first page uses round 4\u2019s.')]


def jpg(src, name, width=None, bg=(128, 128, 128)):
    im = Image.open(src)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        back = Image.new('RGBA', im.size, bg + (255,))
        back.alpha_composite(im)
        im = back
    im = im.convert('RGB')
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(IMG / name, quality=86)
    return f'img/{name}', im.width, im.height


def img(src, name, alt, width=None, bg=(128, 128, 128)):
    p, w, h = jpg(src, name, width, bg)
    return f'<img src="{p}" width="{w}" height="{h}" alt="{html.escape(alt)}" loading="lazy">'


def sprite(src, name, alt, h=420):
    im = Image.open(src).convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    im.save(IMG / name)
    return f'<img src="img/{name}" width="{im.width}" height="{h}" alt="{html.escape(alt)}" loading="lazy">'


def fig(inner, cap):
    return f'<figure>{inner}<figcaption>{html.escape(cap)}</figcaption></figure>'


def slug(p):
    return str(p).replace(str(B3) + '/', '').replace(str(ROOT) + '/', '').replace('/', '_').replace('.', '_')


def pct(x):
    return '–' if x is None else f'{100 * x:.0f}%'


def pct1(x):
    return '–' if x is None else f'{100 * x:.1f}%'


def num(x, d=0):
    return '–' if x is None else f'{x:.{d}f}'


def sources():
    with open(B3 / 'ref/sources.tsv') as fh:
        return {Path(r['file']).stem: r for r in csv.DictReader(fh, delimiter='\t')}


CSS = '''
:root { color-scheme: dark; }
body { margin: 0; background: #18181a; color: #dcdcd8; font: 16px/1.5 system-ui, -apple-system, sans-serif; }
main { max-width: 1600px; margin: 0 auto; padding: 16px; }
h1 { font-size: 1.6rem; margin: 8px 0; } h2 { margin-top: 36px; } h3 { margin: 24px 0 6px; font-size: 1.1rem; }
p, li { max-width: 72ch; } .note { color: #a4a4a0; font-size: .92rem; }
img { max-width: 100%; height: auto; display: block; }
figure { margin: 0 0 20px; } figcaption { padding: 6px 0; font-size: .95rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; align-items: start; }
.pair { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; background: #808080; padding: 10px; }
.pair figure { margin: 0; } .pair figcaption { color: #18181a; }
.cast { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
.strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
.strip figcaption { font-size: .8rem; }
.scroll { overflow-x: auto; }
table { border-collapse: collapse; font-size: .88rem; }
th, td { padding: 4px 10px; border-bottom: 1px solid #303034; text-align: right; white-space: nowrap; }
th:first-child { text-align: left; } td.bad { color: #f08a7e; } td.ok { color: #cfe8c8; }
small { color: #8c8c88; } code { font-size: .85rem; } a { color: #9cc4ff; }
'''


def head(title):
    return (f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" '
            f'content="width=device-width, initial-scale=1"><title>{title}</title><style>{CSS}</style></head><body><main>')


def index():
    src = sources()
    strip = ''.join(
        f'<figure>{img(B3 / "ref/covers" / f"{s}.jpg", f"ref_{s}.jpg", src[s]["title"], 360)}<figcaption>'
        f'<a href="{html.escape(src[s]["url"])}">{html.escape(src[s]["title"])}</a></figcaption></figure>' for s in STRIP)
    screens = ''.join(fig(img(B3 / 'mock' / f'battle_{k}.png', f'screen_{k}.jpg', cap, 1600), cap) for k, cap in SCREENS)
    cast = ''.join(
        f'<div><h3>{html.escape(who)}</h3><div class="pair">'
        + fig(sprite(old, f'old_{slug(old)}.png', f'old {who}'), 'Before')
        + fig(sprite(new, f'new_{slug(new)}.png', f'new {who}'), 'Now') + '</div></div>' for who, old, new in CAST)
    pieces = ''.join(fig(img(B3 / p, f'piece_{slug(p)}.jpg', cap, 900, bg=(24, 24, 26)), cap) for p, cap in PIECES)
    return head('Pulp cover colour') + f'''
<h1>Less orange, still vivid</h1>
<p>What changed: the light is white or cream instead of orange, every person and place keeps its own strong colour,
and each place stands on its own deep ground colour (a Prussian blue night, a bottle-green court, a peacock-blue
street at dawn) instead of orange against violet-black. The layout, the paint and the calm are cleared’s.</p>
<h2>Before</h2>
{fig(img(B2 / 'mock/battle_cleared.png', 'screen_cleared_old.jpg', 'cleared, as accepted', 1600), 'Cleared, as accepted.')}
<h2>Now</h2>
{screens}
<p class="note">Rain falls only where a scene is raining (about one Act 1 place in six). END TURN and the 3/3 burst are
B’s painted ones in the new colours, and the case band shows its symbols without the words.</p>
<h2>The detective and three enemies</h2>
<div class="cast">{cast}</div>
<h2>Cards and relics</h2>
<div class="grid">{pieces}</div>
<h2>Taken from real covers</h2>
<p>From covers of 1928 to 1936: white light, local colour, and one strong ground for each place.</p>
<div class="strip">{strip}</div>
<p class="note"><a href="numbers.html">The numbers behind this page, and the earlier tries</a></p>
</main></body></html>
'''


ROWS = [('chroma', 'mean colour strength (C*)', lambda v: num(v)), ('saturated', 'strongly coloured pixels', pct),
        ('black', 'near-black (L* under 20)', pct), ('neutral', 'greys', pct), ('black_C', 'colour in the blacks', num),
        ('dark_share', 'dark (L* under 30)', pct), ('light_share', 'light (L* over 70)', pct),
        ('L_mean', 'mean lightness (L*)', num), ('cool_cast', 'any cool cast', pct),
        ('warm_hue', 'middle of the warm colours (hue)', num), ('bands_over_8', 'hue bands over 8%', num)]
BANDS = ['red', 'orange', 'yellow', 'lime', 'green', 'emerald', 'cyan', 'azure', 'blue', 'violet', 'magenta', 'rose']


def numbers():
    sc = GATES['screens']
    gate_rows = ''
    for k, g in sc.items():
        c = g['colour']
        cells = [(num(c['chroma']['value'], 1), c['chroma']['pass']), (pct1(c['saturated']['value']), c['saturated']['pass']),
                 (num(c['light_C']['value']), c['light_C']['pass']), (c['top_band']['value'], c['top_band']['pass']),
                 (pct1(c['black']['value']), c['black']['pass'])]
        if 'edge' in g:
            cells += [(pct1(g['edge']['edge_share']['value']), g['edge']['edge_share']['pass']),
                      (pct1(g['edge']['edge_share_band']['value']), g['edge']['edge_share_band']['pass'])]
        else:
            cells += [(pct(g['edge_reported']['edge_share']) + ' (rain, not gated)', True),
                      (pct(g['edge_reported']['edge_share_band']), True)]
        cells += [(f"{pct1(v['lost_edge_share'])} <small>{n.split('_')[0]}</small>", v['pass']) for n, v in g['figures'].items()]
        gate_rows += f'<tr><th>{LABEL[k]}</th>' + ''.join(f'<td class="{"ok" if ok else "bad"}">{v}</td>' for v, ok in cells) + '</tr>'
    old_rows = ''.join(f'<tr><th>old: {k.replace("_", " ")}</th><td>{num(v["chroma"])}</td><td>{pct(v["saturated"])}</td>'
                       f'<td>{num(v["light_C"])}</td><td>{v["top_band"]}</td><td>{pct(v["black"])}</td></tr>'
                       for k, v in GATES['old'].items())
    lead = GATES['probe_leading_hues']
    new = [(k, v['hue_numbers']) for k, v in sc.items()]
    rows = ''
    for k, label, f in ROWS:
        rs = REF['summary'][k]
        rows += (f'<tr><th>{label}</th><td>{f(rs["median"])} <small>({f(rs["p10"])} to {f(rs["p90"])})</small></td>'
                 f'<td>{f(PB["summary"][k]["median"])}</td><td>{f(OLDM["summary"][k]["median"])}</td>'
                 + ''.join(f'<td>{f(r[k])}</td>' for _, r in new) + '</tr>')
    bands = ''.join(f'<tr><th>{b}</th><td>{pct(REF["summary"]["band_" + b]["mean"])}</td>'
                    f'<td>{pct(OLDM["summary"]["band_" + b]["mean"])}</td>'
                    + ''.join(f'<td>{pct(r["bands"][b])}</td>' for _, r in new) + '</tr>' for b in BANDS)
    hist = ''.join(fig(img(B3 / p, f'hist_{slug(p)}.jpg', cap, 1200), cap) for p, cap in HISTORY)
    return head('Pulp palette numbers') + f'''
<h1>The numbers behind the pulp palette</h1>
<p>Every colour number comes from one script, <code>art-runs/yard-noir/style/B3/scripts/hue.py</code>, run the same way
on 40 detective pulp covers of 1928 to 1936 (without their mastheads), 10 crime paperbacks of 1943 to 1950, the old art and
the new screens. Busyness and figure outlines come from cleared’s <code>measure.py</code>.</p>
<h2>Gates for this round</h2>
<p>Set after the owner’s “I love the vibrancy of B” and “keep the style of B”: the covers as printed,
not as they look after ninety years of yellowed paper. Colour strength 28 to 42; more than 40% strongly coloured; the lightest
3% white or cream (C* under 25); no screen led by orange; near-black under 38%; edges no busier than cleared (12.3% whole,
10.5% in the figure band); outlines lost at most 5% for the detective and 6% for an enemy. Green passes, red fails.</p>
<div class="scroll"><table><tr><th></th><th>C*</th><th>strong colour</th><th>light C*</th><th>leading hue</th><th>near-black</th>
<th>edges</th><th>edges, figure band</th><th>outline 1</th><th>outline 2</th><th>outline 3</th></tr>{gate_rows}{old_rows}</table></div>
<p>Leading hues of the three probe screens: {", ".join(f"{LABEL[k]} {v}" for k, v in lead["tops"].items())}
({"three different" if lead["pass"] else "not three different"}).</p>
<p>Legs and shoes against the bands: {html.escape(BANDCHECK)} Against round 3’s greyed slate band the dark-legged
figures gave a colour difference of only 7 to 13, the pairs that lost 15 to 25% of their outline on screen.</p>
<h2>Against the covers as scanned</h2>
<p class="note">Rounds 1 to 3 aimed at these ranges; round 4 keeps them for reference only.</p>
<div class="scroll"><table><tr><th></th><th>covers 1928-36, median (10th to 90th)</th><th>paperbacks, median</th>
<th>old cleared screens, median</th>{"".join(f"<th>{LABEL[k]}</th>" for k, _ in new)}</tr>{rows}</table></div>
<h3>Hue bands</h3>
<div class="scroll"><table><tr><th></th><th>covers, mean</th><th>old cleared, mean</th>{"".join(f"<th>{LABEL[k]}</th>" for k, _ in new)}</tr>{bands}</table></div>
<h2>Earlier tries</h2>
<div class="grid">{hist}</div>
<p class="note">Prompt blocks: <code>B3/pulp/blocks.md</code>. Cast, places, bands and the legs check:
<code>B3/pulp/cast.md</code>. Log: <code>B3/notes.md</code>. Sources: <code>B3/ref/sources.tsv</code>.</p>
<p><a href="index.html">Back</a></p>
</main></body></html>
'''


if __name__ == '__main__':
    if IMG.exists():
        shutil.rmtree(IMG)
    IMG.mkdir(parents=True)
    (OUT / 'index.html').write_text(index())
    (OUT / 'numbers.html').write_text(numbers())
    (OUT / 'extra.json').unlink(missing_ok=True)
    print('wrote', OUT / 'index.html', OUT / 'numbers.html', sum(f.stat().st_size for f in IMG.iterdir()) // 1024, 'KB')
