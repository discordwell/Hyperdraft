"""Prompt blocks for B2's third treatment, "cleared": B's own paint, with each picture cleared out.

The paint is B's style block with two changes (broad unhurried strokes rather than hatching; texture strongest in
the light) and the grey-metal sentence moved into it. The calm comes from composition: one light source, one focal
thing, three to five named things above or beside the band where the figures stand, and that band given as
fractions of the frame and kept in shadow. Character blocks, poses and reference sentences come from B word for word.

usage: python3 cleared_blocks.py <step>   writes ../jobs/cleared_<step>.json (steps: stage1, stage2)
       python3 cleared_blocks.py md       writes ../cleared/blocks.md (Act 1 blocks as used, Act 3 written alongside)
"""
import json
import sys
from pathlib import Path

B2 = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(B2.parent / 'B' / 'scripts'))
import blocks as Bb  # noqa: E402  B's own blocks (B/style.md); B2's blocks.py is loaded below under another name
import importlib.util  # noqa: E402

_spec = importlib.util.spec_from_file_location('b2blocks', Path(__file__).resolve().parent / 'blocks.py')
B2b = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(B2b)  # quiet/poster blocks: grey-metal sentence, relic brief and frame, haymaker reference

ACTS = (1, 3)


def swap(text, old, new):
    if old not in text:
        raise SystemExit(f'B block changed: {old!r} not found')
    return text.replace(old, new)


# ---- paint: B's style blocks with the two changes, and the grey-metal sentence ----------------------

GREY_METAL = {
    1: B2b.GREY_METAL,
    3: ('Grey metals such as pewter, steel and lead keep a cool colour: their planes are pallid lilac and bruised '
        'plum, with a bone highlight where the light catches them, never brass, copper or gold.'),
}
CORE = {
    1: swap(Bb.A1, 'Visible, confident brushstrokes and dry-brush texture inside every form, bold simplified planes '
                   'and strong value contrast.',
            'Visible, confident brushstrokes, broad and unhurried rather than hatched, with dry-brush texture where '
            'the hot light falls and quieter, smoother paint in the shadows. Bold simplified planes and strong value '
            'contrast. ' + GREY_METAL[1]),
    3: swap(swap(Bb.A3, 'shadows modelled in dense stippled dots',
                 'shadows modelled in fine stippled dots along their edges and left as plain plum planes in their depths'),
            'Visible brushstrokes inside every form, bold simplified planes and an unhealthy light from below.',
            'Visible brushstrokes, broad and unhurried rather than hatched, with texture where the sick light falls '
            'and quieter, smoother paint in the shadows. Bold simplified planes and an unhealthy light from below. '
            + GREY_METAL[3]),
}

CLOSE = {
    'figure': ('The figure is painted in large, simple shapes of cloth with a few big folds, laid in with broad '
               'strokes, not cut into many small faceted planes. The face and hands are painted cleanly in simple '
               'planes, without texture. Pattern only where the description names it. No glow, no rim light, no '
               'smoke, no rain.'),
    'picture': ('The picture has one light source and one focal thing, and the eye goes there first. Inside the band '
                'where the characters stand, brick, stone and boards are suggested by a few broad strokes, not drawn '
                'one by one. No painted rain, no steam, no mist, no glare or bright puddles where the characters '
                'stand, and no small clutter such as bins, crates, pipes, litter or signs.'),
    'card': ('One subject, seen close, against a simple painted ground of two or three broad areas of colour, with '
             'no props, scenery or other figures.'),
    'object': ('One object, seen close, painted in a few large shapes so it reads at a glance at a small size. No '
               'glow, no rim light, no sparkle.'),
}


def style(act, layer):
    return f'{CORE[act]} {CLOSE[layer]}'


# ---- stage line: the band as fractions of the frame (mock layout: heads at 40%, feet at 82%) ----------

BAND_COLOURS = {1: 'deep ultramarine and violet', 3: 'bruised plum and deep violet'}


def stage(act):
    return ('A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider '
            'than tall. Stage layout, with heights measured down from the top edge of the picture: characters will '
            'stand in front of it across the whole width, their heads at about 40% and their feet at about 82%. The '
            f'band from 38% to 82% is in shadow, cooler and darker than the warm-lit figures: {BAND_COLOURS[act]}, '
            'with no lamp, window, lit wall, glow or bright reflection inside it, so no light falls behind the '
            'characters\' heads and shoulders. Anything the scene places inside the band stays low and dark, in that '
            'shadow. The one light source and the other named things sit above the band, in the top 38% of the '
            'picture. The bottom 18% is a plain floor running straight across the whole width, dark where the '
            'characters stand. No people, no figures, no silhouettes, no animals.')


SCENE = {
    'alley': ('Scene: a back alley by the docks in a 1930s port city at night. A street lamp high on the left wall '
              'is the one light source and the focal point, throwing hot chrome-yellow and orange light across the '
              'brick of the upper left wall. An iron fire escape climbs high on the right wall, its lowest landing '
              'above the band. At the far end of the alley, above the band, the dark shape of a harbour crane and '
              'the funnel of a moored ship stand against a deep blue night sky. The cobbled floor is wet, dark and '
              'quiet, with one long warm reflection of the lamp in the middle of the floor.'),
    'office': ('Scene: the back office of a waterfront speakeasy in a 1930s port city at night, plaster walls and '
               'bare floorboards. High in the left wall, a tall window with a half-drawn blind is the one light '
               'source: the hot chrome-yellow and orange light of a neon sign outside pours through it in one '
               'slanted shape across the upper back wall. High on the back wall to the right, above head height, a '
               'heavy steel wall safe with its door shut catches that light; it is the focal point. A coat stand '
               'with a dark hat and coat on it stands at the far left edge of the picture, in shadow. In the middle '
               'of the back wall, between where the fighters stand, a low wooden desk sits in shadow with an unlit '
               'brass desk lamp on it.'),
    'rooftop': ('Scene: a flat tar rooftop in a 1930s port city at night. A huge chrome-yellow full moon low in the '
                'upper left sky is the one light source, throwing hot yellow and orange light across the tops of '
                'the chimneys and the water tower. On the roof of the next building, above the band, a round wooden '
                'water tower stands on tall legs, lit on its left side by the moon; it is the focal point. Two squat '
                'brick chimney stacks rise on the far right, their tops above the band. The low parapet wall at the '
                'back of this roof and the dark walls of the next buildings run across the band in shadow; the tar '
                'roof in front is one flat, dark plane.'),
    'rye': ('Scene: a single heavy cut-glass tumbler of amber rye whiskey with one ice cube, seen close, on a '
            'dark-wood bar top late at night. Hot orange light from an unseen neon sign rakes across the glass from '
            'the upper left, and the bar behind falls into deep ultramarine and violet shadow.'),
    'haymaker': B2b.SCENE['haymaker'],  # B's own, word for word
}

# A second enemy, to check that the figure rule does not depend on the hoodlum. Written in B's palette.
NIGHTBIRD = ('The nightbird: an adult woman in her thirties, tall and poised, with a long pale face, high '
             'cheekbones, dark red lipstick and a short dark-auburn bob under a small close-fitting plum cloche hat '
             'with a narrow band. A russet fox stole across her shoulders, the fox\'s small head and tail hanging '
             'down her front. A long cadmium-red wool coat to mid-calf, belted at the waist and closed to the throat. '
             'Dark stockings and dark brown heeled shoes. A small cream clutch bag in her left hand; her right hand '
             'holds a cigarette at shoulder height, with no smoke.')
NIGHTBIRD_REF = ('The reference image is a character model sheet showing one woman from the front, three-quarter and '
                 'side. Draw that same character, matching her face, lipstick, hair, hat, stole, coat, belt, '
                 'stockings, shoes, bag, cigarette, colours and proportions exactly. This is a new image, not an edit '
                 'of the reference.')
NIGHTBIRD_IDLE = ('standing with her weight on one hip in a three-quarter view facing screen-left, her chin raised, '
                  'cold and watchful, her right hand raised to shoulder height holding the cigarette, her left hand '
                  'low at her side holding the clutch bag.')


def sheet(act, who, facing, block):
    return '\n'.join([
        f'Character model sheet for a 2D game: the same {who} drawn three times side by side at the same scale and '
        f'height, left to right: front view, three-quarter view facing screen-{facing}, and profile view facing '
        f'screen-{facing}. Full body in every view, from hat to shoes, standing straight with arms relaxed, evenly '
        'spaced with clear gaps between the views.',
        block, style(act, 'figure'), Bb.BG_SHEET])


def pose(act, ref, span, text, block):
    return '\n'.join([ref, Bb.FRAME.format(span=span) + ' Pose: ' + text, block, style(act, 'figure'), Bb.BG_SPRITE])


def background(act, scene):
    return '\n'.join([stage(act) + ' ' + SCENE[scene], style(act, 'picture'), Bb.NO_TEXT])


def card(act, scene):
    if scene == 'haymaker':
        return '\n'.join([B2b.HAY_REF, Bb.CARD + ' ' + SCENE[scene], Bb.DET, style(act, 'card'), Bb.NO_TEXT])
    return '\n'.join([Bb.CARD + ' ' + SCENE[scene], style(act, 'card'), Bb.NO_TEXT])


def relic(act):
    return '\n'.join([B2b.OBJECT_FRAME + B2b.FLASK_BRIEF, style(act, 'object'), B2b.BG_OBJECT])


def raw(name):
    return f'../cleared/raw/{name}.png'


def jobs(step):
    if step == 'stage1':
        return [
            {'out': raw('detective_sheet'), 'prompt': sheet(1, 'film-noir private detective', 'right', Bb.DET)},
            {'out': raw('hoodlum_sheet'), 'prompt': sheet(1, 'dockside hoodlum', 'left', Bb.HOOD)},
            {'out': raw('nightbird_sheet'), 'prompt': sheet(1, 'woman', 'left', NIGHTBIRD)},
            {'out': raw('bg_alley'), 'prompt': background(1, 'alley')},
            {'out': raw('bg_office'), 'prompt': background(1, 'office')},
            {'out': raw('bg_rooftop'), 'prompt': background(1, 'rooftop')},
            {'out': raw('card_rye'), 'prompt': card(1, 'rye')},
            {'out': raw('relic_flask'), 'transparent': True, 'prompt': relic(1)},
        ]
    if step == 'stage2':
        return [
            {'out': raw('detective_idle'), 'refs': [raw('detective_sheet')], 'transparent': True,
             'prompt': pose(1, Bb.DET_REF, 'hat to shoes', Bb.DET_POSES['idle'], Bb.DET)},
            {'out': raw('hoodlum_idle'), 'refs': [raw('hoodlum_sheet')], 'transparent': True,
             'prompt': pose(1, Bb.HOOD_REF, 'cap to boots', Bb.HOOD_POSES['idle'], Bb.HOOD)},
            {'out': raw('hoodlum_attack'), 'refs': [raw('hoodlum_sheet')], 'transparent': True,
             'prompt': pose(1, Bb.HOOD_REF, 'cap to boots', Bb.HOOD_POSES['attack'], Bb.HOOD)},
            {'out': raw('nightbird_idle'), 'refs': [raw('nightbird_sheet')], 'transparent': True,
             'prompt': pose(1, NIGHTBIRD_REF, 'hat to shoes', NIGHTBIRD_IDLE, NIGHTBIRD)},
            {'out': raw('card_haymaker'), 'refs': [raw('detective_sheet')], 'prompt': card(1, 'haymaker')},
        ]
    raise SystemExit(f'unknown step {step}')


# ---- blocks.md ------------------------------------------------------------------------------------

def fenced(title, text):
    return f'### {title}\n\n```\n{text}\n```\n'


def write_md():
    used = []
    for step in ('stage1', 'stage2'):
        f = B2 / 'jobs' / f'cleared_{step}.json'
        if f.exists():
            used += json.loads(f.read_text())
    p = [
        '# B2 cleared: prompt blocks\n',
        'Written by `../scripts/cleared_blocks.py md` from the strings that built the job files. Act 1 blocks are '
        'exactly as used; the appendix holds every prompt as sent, and each raw image\'s `.json` sidecar records what '
        'the tool received. Act 3 blocks follow the same rules with B\'s Act 3 palette; no Act 3 image was made '
        'from them.\n',
        '## What changed from B\n',
        '- Paint: B\'s style block word for word except one sentence. B\'s "Visible, confident brushstrokes and '
        'dry-brush texture inside every form" becomes broad, unhurried strokes with texture where the light falls '
        'and quieter paint in shadow. Act 3 also keeps its stipple to the edges of shadows. The grey-metal sentence '
        'sits in the core block for every layer.\n',
        '- Each layer adds closing sentences after the core block, joined by one space.\n',
        '- Backgrounds open with a stage line that gives the figure band as fractions of the frame (for the mock\'s '
        'layout; see "Fractions for the game\'s stage" below), then a scene that names its light source, its focal '
        'thing and three or four other things, all above the band or low and dark inside it.\n',
        '- Characters, poses, reference sentences, the sprite frame line and the background lines for sprites and '
        'sheets are B\'s, word for word. The nightbird is new, written in B\'s palette.\n',
    ]
    for act in ACTS:
        p += [f'## Act {act}{" (as used)" if act == 1 else " (written, not generated)"}\n',
              fenced(f'Core, Act {act}', CORE[act]),
              fenced('Figure closing (sprites and model sheets)', CLOSE['figure']),
              fenced('Picture closing (backgrounds)', CLOSE['picture']),
              fenced('Card closing (card illustrations)', CLOSE['card']),
              fenced('Object closing (relics)', CLOSE['object']),
              fenced(f'Stage line, Act {act} (backgrounds)', stage(act))]
        if act == 3:
            p.append('B\'s Act 3 lights figures and objects from below; the stage line still keeps every light above '
                     'the band, so an Act 3 plate is lit from above the figures while its figures are lit from below. '
                     'Untested.\n')
    p += ['## Scenes (Act 1)\n', *[fenced(f'Scene: {k}', v) for k, v in SCENE.items()],
          '## Characters\n', fenced('Detective (B)', Bb.DET), fenced('Hoodlum (B)', Bb.HOOD),
          fenced('Nightbird (new)', NIGHTBIRD), fenced('Nightbird reference sentence', NIGHTBIRD_REF),
          fenced('Nightbird idle pose', NIGHTBIRD_IDLE),
          '## Lines kept from B and from quiet/poster\n',
          fenced('Background line for sprites (B)', Bb.BG_SPRITE),
          fenced('Background line for model sheets (B)', Bb.BG_SHEET),
          fenced('No-text line for pictures (B)', Bb.NO_TEXT),
          fenced('Relic frame line + catalog brief', B2b.OBJECT_FRAME + B2b.FLASK_BRIEF),
          fenced('Background line for objects', B2b.BG_OBJECT),
          '## Fractions for the game\'s stage\n',
          'The mock shows the whole 16:9 plate with heads at 40% and feet at 82%. The game\'s stage '
          '(`yard/packages/client/src/stage/app.ts`, `fitPlate`; `shared/layout/encounter.ts`) covers a 1440 x 424 '
          'stage with the plate, centred, so a 16:9 plate shows only rows 24% to 76%, with heads at about 32% and '
          'feet at about 66%. For the full run, the stage line\'s fractions become: heads at about 32%, feet at about '
          '66%, the band from 30% to 68%, and the light and named things in rows 24% to 30% or beside the figures. '
          'That leaves little room above the band, so most named things must sit beside the figures, between the '
          'detective and the enemy row. Not yet tested.\n',
          '## Appendix: every prompt as sent\n']
    for j in used:
        extra = ', '.join(x for x in [('refs ' + ' '.join(j['refs'])) if j.get('refs') else '',
                                      'transparent' if j.get('transparent') else ''] if x)
        p.append(f"### {Path(j['out']).stem}{' (' + extra + ')' if extra else ''}\n\n```\n{j['prompt']}\n```\n")
    (B2 / 'cleared' / 'blocks.md').write_text('\n'.join(p))


if __name__ == '__main__':
    step = sys.argv[1]
    if step == 'md':
        write_md()
        print('wrote', B2 / 'cleared' / 'blocks.md')
        sys.exit()
    out = B2 / 'jobs' / f'cleared_{step}.json'
    out.write_text(json.dumps(jobs(step), indent=1) + '\n')
    for j in jobs(step):
        print('==', j['out'], j.get('refs', ''), 'transparent' if j.get('transparent') else '')
        print(j['prompt'])
