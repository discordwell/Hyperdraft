"""Prompt blocks for B2, style B made less busy, in two treatments: quiet and poster.

Everything that names a character, a pose or a reference comes from B's own blocks.py, word for word,
so only the treatment differs. Quiet and poster share their scene and stage text and differ only in
their style blocks.

usage: python3 blocks.py <step>   writes ../jobs/<step>.json (paths relative to that file)
       python3 blocks.py md       writes ../<treatment>/blocks.md for both treatments
steps: pilot, stage1, stage2
"""
import json
import sys
from pathlib import Path

B2 = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(B2.parent / 'B' / 'scripts'))
import blocks as Bb  # noqa: E402  B's blocks.py: reads B/style.md

TREATMENTS = ('quiet', 'poster')

# ---- style blocks ---------------------------------------------------------------------------------
# Each treatment has one core sentence set, then one closing sentence set per layer.

CORE = {
    'quiet': (
        'Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. '
        'Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool '
        'shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest '
        'darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form '
        'is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth '
        'strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled '
        'or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink '
        'outlines, no airbrush gradients, no photo-realism, no text.'),
    'poster': (
        'Style: flat poster-colour gouache in the manner of 1930s travel and theatre posters. Hard-edged shapes '
        'of flat, saturated colour, each shape filled evenly, with almost no visible brushwork and no texture. '
        'Strong, simple silhouettes. One hot key light from the upper left in chrome yellow and orange, and cool '
        'shadow shapes in saturated ultramarine blue and deep violet: every form is cut into two or three flat '
        'value shapes, light, half-tone and shadow, with clean hard edges between them. No pure black and no grey '
        'anywhere; the darkest darks are deep blue-violet and burnt umber. Crisp, solid silhouette edges, never '
        'feathered. No ink outlines, no gradients, no photo-realism, no text, no lettering.'),
}

# Added after the first flasks (2026-12-03): "no grey anywhere" plus the hot key turned pewter into brass in both
# treatments. Only the object closing carries it, so every other block stays as it was when its images were made.
GREY_METAL = ('Grey metals such as pewter, steel and lead keep a cool colour: their planes are cool ultramarine and '
              'violet, with a pale cream highlight where the hot light catches them, never brass, copper or gold.')

CLOSE = {
    'quiet': {
        'figure': 'Few details: folds and seams are a few large shapes, not many small ones. No glow, no rim light, '
                  'no smoke, no rain.',
        'picture': 'The picture has one focal area, where the hot light falls, and large restful areas of nearly '
                   'even, saturated deep blue and violet around it, never grey or muddy. It is built from a few big '
                   'simple shapes laid in with broad, calm strokes; walls, brick and stone are flat planes of '
                   'colour, with no individual bricks, stones or cobbles drawn. No rain, no steam, no smoke, no '
                   'mist, no clutter.',
        'card': 'The subject stands against two or three large flat shapes of colour and nothing else: no props, '
                'no scenery, no other figures, no texture behind it.',
        'object': 'Few details: the object is a few large shapes, so it reads at a glance at a small size. ' + GREY_METAL +
                  ' No glow, no rim light, no sparkle.',
    },
    'poster': {
        'figure': 'Few details: folds and seams are a few large flat shapes, not many small ones. No glow, no rim '
                  'light, no smoke, no rain.',
        'picture': 'The picture has one focal area, where the hot light falls, and large plain areas of flat, '
                   'saturated deep blue and violet around it, never grey or muddy. It is built from a few big '
                   'simple shapes; walls, brick and stone are flat planes of colour, with no individual bricks, '
                   'stones or cobbles drawn. No rain, no steam, no smoke, no mist, no clutter.',
        'card': 'The subject stands against two or three large flat shapes of colour and nothing else: no props, '
                'no scenery, no other figures, no texture behind it.',
        'object': 'Few details: the object is a few large flat shapes, so it reads at a glance at a small size. ' +
                  GREY_METAL + ' No glow, no rim light, no sparkle.',
    },
}


def style(t, layer):
    return f'{CORE[t]} {CLOSE[t][layer]}'


# ---- text shared by both treatments ------------------------------------------------------------------

STAGE = ('A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider '
         'than tall. Stage layout: a low eye level; the bottom third of the picture is an open, flat floor running '
         'straight across the whole width, empty and uncluttered. Across the middle band of the picture, where '
         'characters will stand in front of it, the scene is a plain, darker, cooler band of deep ultramarine and '
         'violet shadow with no objects and no bright light, so warm-lit figures stand out clearly against it. The '
         'few details and the hot light sit in the upper part of the picture. No people, no figures, no '
         'silhouettes, no animals.')

SCENE = {
    'alley': ('Scene: a back alley by the docks in a 1930s port city at night. Two tall brick walls run back to a '
              'narrow opening at the centre of the picture, where the dark shape of a harbour crane stands against '
              'a deep blue night sky. High on the left wall, a single street lamp throws hot chrome-yellow and '
              'orange light across the upper left wall and onto the middle of the wet floor in one warm pool. The '
              'cobbled floor is one smooth dark plane with a few long reflections of the lamp. Nothing else in the '
              'alley: no crates, no bins, no fire escapes, no pipes, no doors, no signs, no rain, no steam.'),
    'office': ('Scene: the back office of a waterfront speakeasy in a 1930s port city at night. A plain plaster '
               'back wall over bare floorboards. High on the left, one tall window with a half-drawn blind; the hot '
               'chrome-yellow and orange light of a neon sign outside pours through it in one long slanted shape '
               'across the upper back wall. High on the right wall, one plain shelf holding a few ledgers. A single '
               'teal-shaded lamp hangs unlit from the ceiling at the top centre. The floorboards are one smooth '
               'plane catching a little of the window\'s warm light. Nothing else in the room: no desk, no chairs, '
               'no boxes, no papers, no smoke.'),
    'rye': ('Scene: a still life on a bar top late at night. A single heavy cut-glass tumbler holds two fingers of '
            'amber rye whiskey and one ice cube. Hot orange light from an unseen neon sign rakes across the glass '
            'from the upper left. Behind it, the bar is two or three large flat shapes of deep ultramarine and '
            'violet shadow. Nothing else: no ashtray, no cigarette, no matchbook, no bottles.'),
    # B's own haymaker scene, word for word (B/scripts/blocks.py)
    'haymaker': ('Scene: an explosive close-up seen from a low angle. The detective throws a huge looping haymaker '
                 'with his right fist that smashes into the jaw of a burly thug in a flat cap; the thug\'s head '
                 'snaps sideways and spit flies. The detective\'s face is grim and exhausted.'),
}

# The relic's subject is the catalog's brief (yard/tools/art/subjects/relics.json, hip_flask), word for word.
FLASK_BRIEF = 'A curved pewter hip flask with a deep dent in one side and its screw cap hanging open on a tiny hinge.'
OBJECT_FRAME = ('One object for a small game icon, seen from slightly above at a three-quarter angle, centred, '
                'filling about 70% of the canvas, with clear margins. Object: ')
BG_OBJECT = ('Background: fully transparent. Only the object, with no backdrop, table, surface, cast shadow, '
             'reflection or glow.')
HAY_REF = ('The reference image is a character model sheet of the detective. Draw that same man, matching his '
           'face, stubble, hat, coat, shirt, tie, watch and plaster. This is a new image, not an edit of the reference.')


# ---- prompts -------------------------------------------------------------------------------------

def sheet(t, who, facing, block):
    return '\n'.join([
        f'Character model sheet for a 2D game: the same {who} drawn three times side by side at the same scale and '
        f'height, left to right: front view, three-quarter view facing screen-{facing}, and profile view facing '
        f'screen-{facing}. Full body in every view, from hat to shoes, standing straight with arms relaxed, evenly '
        'spaced with clear gaps between the views.',
        block, style(t, 'figure'), Bb.BG_SHEET])


def pose(t, ref, span, text, block):
    return '\n'.join([ref, Bb.FRAME.format(span=span) + ' Pose: ' + text, block, style(t, 'figure'), Bb.BG_SPRITE])


def background(t, scene, style_text=None):
    return '\n'.join([STAGE + ' ' + SCENE[scene], style_text or style(t, 'picture'), Bb.NO_TEXT])


def card(t, scene):
    if scene == 'haymaker':
        return '\n'.join([HAY_REF, Bb.CARD + ' ' + SCENE[scene], Bb.DET, style(t, 'card'), Bb.NO_TEXT])
    return '\n'.join([Bb.CARD + ' ' + SCENE[scene], style(t, 'card'), Bb.NO_TEXT])


def relic(t):
    return '\n'.join([OBJECT_FRAME + FLASK_BRIEF, style(t, 'object'), BG_OBJECT])


def raw(t, name):
    return f'../{t}/raw/{name}.png'


def stage1(t):
    return [
        {'out': raw(t, 'detective_sheet'), 'prompt': sheet(t, 'film-noir private detective', 'right', Bb.DET)},
        {'out': raw(t, 'hoodlum_sheet'), 'prompt': sheet(t, 'dockside hoodlum', 'left', Bb.HOOD)},
        {'out': raw(t, 'bg_alley'), 'prompt': background(t, 'alley')},
        {'out': raw(t, 'bg_office'), 'prompt': background(t, 'office')},
        {'out': raw(t, 'card_rye'), 'prompt': card(t, 'rye')},
        {'out': raw(t, 'relic_flask'), 'transparent': True, 'prompt': relic(t)},
    ]


def stage2(t):
    return [
        {'out': raw(t, 'detective_idle'), 'refs': [raw(t, 'detective_sheet')], 'transparent': True,
         'prompt': pose(t, Bb.DET_REF, 'hat to shoes', Bb.DET_POSES['idle'], Bb.DET)},
        {'out': raw(t, 'hoodlum_idle'), 'refs': [raw(t, 'hoodlum_sheet')], 'transparent': True,
         'prompt': pose(t, Bb.HOOD_REF, 'cap to boots', Bb.HOOD_POSES['idle'], Bb.HOOD)},
        {'out': raw(t, 'hoodlum_attack'), 'refs': [raw(t, 'hoodlum_sheet')], 'transparent': True,
         'prompt': pose(t, Bb.HOOD_REF, 'cap to boots', Bb.HOOD_POSES['attack'], Bb.HOOD)},
        {'out': raw(t, 'card_haymaker'), 'refs': [raw(t, 'detective_sheet')], 'prompt': card(t, 'haymaker')},
    ]


def jobs(step):
    if step == 'pilot':
        # The two alleys and detective sheets land at their final paths (kept if the blocks hold), plus one
        # diagnostic: B's own style block over the quiet scene and stage, to split "fewer things" from "calmer paint".
        return [j for t in TREATMENTS for j in stage1(t) if 'alley' in j['out'] or 'detective_sheet' in j['out']] + [
            {'out': '../pilot/bg_alley_Bstyle_quietscene.png', 'prompt': background('quiet', 'alley', style_text=Bb.A1)}]
    if step == 'stage1':
        return [j for t in TREATMENTS for j in stage1(t)]
    if step == 'stage2':
        return [j for t in TREATMENTS for j in stage2(t)]
    raise SystemExit(f'unknown step {step}')


# ---- blocks.md ------------------------------------------------------------------------------------

def fenced(title, text):
    return f'### {title}\n\n```\n{text}\n```\n'


def write_md(t):
    used = []
    for step in ('stage1', 'stage2'):
        f = B2 / 'jobs' / f'{step}.json'
        if f.exists():
            used += [j for j in json.loads(f.read_text()) if f'/{t}/' in j['out']]
    parts = [
        f'# B2 {t}: prompt blocks, exactly as used\n',
        'Written by `../scripts/blocks.py md` from the same strings that built the job files. The appendix holds '
        'every prompt as it was sent; each raw image\'s `.json` sidecar records the prompt the tool received.\n',
        '## Style blocks\n',
        'Each layer\'s block is the core block followed by that layer\'s closing sentences, joined by one space.\n',
        fenced('Core', CORE[t]),
        fenced('Figure closing (sprites and model sheets)', CLOSE[t]['figure']),
        fenced('Picture closing (backgrounds)', CLOSE[t]['picture']),
        fenced('Card closing (card illustrations)', CLOSE[t]['card']),
        fenced('Object closing (relics)', CLOSE[t]['object']),
        'The grey-metal sentence was added after the first flasks came back brass-orange. The rejected flasks '
        '(`rejected/relic_flask_r1.png.json`) hold the wording without it. No other block changed during the run.\n',
        '## Shared with the other treatment\n',
        fenced('Stage line (backgrounds; replaces B\'s)', STAGE),
        *[fenced(f'Scene: {k}', v) for k, v in SCENE.items()],
        fenced('Relic frame line (followed by the catalog brief)', OBJECT_FRAME + FLASK_BRIEF),
        fenced('Background line for objects', BG_OBJECT),
        '## Taken from B word for word (`../../B/scripts/blocks.py`, `../../B/style.md`)\n',
        'Detective and hoodlum appearance blocks, both reference sentences, the sprite frame line, the idle and '
        'attack pose lines, the sheet layout sentence, the card opening sentence, the no-text line, and the '
        'background lines for sprites and model sheets.\n',
        fenced('Detective', Bb.DET), fenced('Hoodlum', Bb.HOOD),
        fenced('Background line for sprites', Bb.BG_SPRITE), fenced('Background line for model sheets', Bb.BG_SHEET),
        '## Assembly order\n',
        '- Model sheet: sheet layout sentence, appearance block, figure block, sheet background line.\n'
        '- Pose (with the sheet passed as `--ref`, `--transparent`): reference sentence, frame line + pose, '
        'appearance block, figure block, sprite background line.\n'
        '- Background: stage line + scene, picture block, no-text line.\n'
        '- Card: (haymaker only: reference sentence) card opening sentence + scene, (haymaker only: detective '
        'block), card block, no-text line.\n'
        '- Relic (`--transparent`): relic frame line + brief, object block, object background line.\n',
        '## Appendix: every prompt as sent\n',
    ]
    for j in used:
        extra = ', '.join(x for x in [('refs ' + ' '.join(j['refs'])) if j.get('refs') else '',
                                      'transparent' if j.get('transparent') else ''] if x)
        parts.append(f"### {Path(j['out']).stem}{' (' + extra + ')' if extra else ''}\n\n```\n{j['prompt']}\n```\n")
    (B2 / t / 'blocks.md').write_text('\n'.join(parts))


if __name__ == '__main__':
    step = sys.argv[1]
    if step == 'md':
        for t in TREATMENTS:
            write_md(t)
        print('wrote', [str(B2 / t / 'blocks.md') for t in TREATMENTS])
        sys.exit()
    out = B2 / 'jobs' / f'{step}.json'
    out.write_text(json.dumps(jobs(step), indent=1) + '\n')
    for j in jobs(step):
        print('==', j['out'], j.get('refs', ''), 'transparent' if j.get('transparent') else '')
        print(j['prompt'])
