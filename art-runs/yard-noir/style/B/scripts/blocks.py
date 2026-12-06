"""Build style B's job files from the prompt blocks in style.md, so every request carries them word for word.

usage: python3 blocks.py <step>   writes ../jobs/<step>.json (paths relative to that file)
steps: detective_sheet, detective_poses, hoodlum_sheet, hoodlum_poses, cultist, cards, backgrounds
"""
import json
import re
import sys
from pathlib import Path

B = Path(__file__).resolve().parent.parent
STYLE = (B / 'style.md').read_text()


def fence(heading):
    m = re.search(r'^#+ ' + re.escape(heading) + r'.*?\n```\n(.*?)\n```', STYLE, re.S | re.M)
    if not m:
        raise SystemExit(f'no block under heading {heading!r}')
    return m.group(1).strip()


def line(label):
    m = re.search(r'^- ' + re.escape(label) + r'.*?: `(Background: [^`]*)`', STYLE, re.M)
    if not m:
        raise SystemExit(f'no background line {label!r}')
    return m.group(1)


A1 = fence('Style block, Acts 1 and 2')
A3 = fence('Style block, Act 3')
SPRITE_EXTRA = fence('Sprite extras')
BG_SPRITE = line('Sprite')
BG_SHEET = line('Model sheet')
DET = fence('Detective')
HOOD = fence('Dockside hoodlum')
CULT = fence('Society cultist')

FRAME = ('One full-body 2D game character sprite, one figure only. Full body in frame, {span}, centred, '
         'filling about 70% of the canvas height, with clear margins.')
NO_TEXT = 'No border, no frame, no text, no letters, no numbers, no logo.'

DET_REF = ('The reference image is a character model sheet showing one detective from the front, three-quarter and side. '
           'Draw that same character, matching his face, stubble, hair, hat, coat, belt, shirt, tie, watch, plaster, '
           'trousers, shoes, colours and proportions exactly. This is a new image, not an edit of the reference.')
HOOD_REF = ('The reference image is a character model sheet showing one dockside thug from the front, three-quarter and side. '
            'Draw that same character, matching his face, ear, cap, jersey, jacket, braces, trousers, boots, pipe, bandage, '
            'colours and proportions exactly. This is a new image, not an edit of the reference.')


def sheet(who, facing, block):
    return '\n'.join([
        f'Character model sheet for a 2D game: the same {who} drawn three times side by side at the same scale and '
        f'height, left to right: front view, three-quarter view facing screen-{facing}, and profile view facing '
        f'screen-{facing}. Full body in every view, from hat to shoes, standing straight with arms relaxed, evenly '
        'spaced with clear gaps between the views.',
        block, f'{A1} {SPRITE_EXTRA}', BG_SHEET])


def pose(ref, span, text, block, style=A1):
    return '\n'.join(([ref] if ref else []) + [FRAME.format(span=span) + ' Pose: ' + text, block,
                                               f'{style} {SPRITE_EXTRA}', BG_SPRITE])


DET_POSES = {
    'idle': 'standing in a tired, wary fighting stance in a three-quarter view facing screen-right, weight on the back '
            'foot, shoulders a little hunched, both fists loosely raised in front of his chest.',
    'punch': 'throwing a hard straight punch with his right fist toward screen-right, three-quarter view facing '
             'screen-right, his right arm fully extended at shoulder height with the fist clenched, his left fist '
             'guarding his chin, front knee bent and weight thrown forward, coat tails swinging out behind him.',
    'examine': 'leaning forward from the waist in a three-quarter view facing screen-right, peering closely through a '
               'round brass magnifying glass held up in his right hand at eye level, studying a small matchbook '
               'pinched between the fingers of his left hand at chest height.',
}
HOOD_POSES = {
    'idle': 'standing in a menacing slouch in a three-quarter view facing screen-left, feet planted wide, the lead pipe '
            'in his left hand resting on his left shoulder, his bandaged right fist hanging at his side.',
    'attack': 'swinging the lead pipe in a vicious downward blow toward screen-left, three-quarter view facing '
              'screen-left, lunging forward onto his bent front leg, his left arm sweeping the pipe down and forward '
              'in front of his body, his bandaged right fist pulled back, mouth open in a snarl.',
}

CARD = 'A landscape card illustration for a card game, wider than tall, with the subject filling the frame edge to edge.'
STAGE = ('A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider than '
         'tall. Stage layout: a low eye level; the bottom third of the picture is an open, flat floor running straight '
         'across the whole width, empty and uncluttered, where characters will stand; the middle band is kept clear '
         'of objects so figures can stand in front of it; detail sits at the left and right edges and in the upper '
         'half. No people, no figures, no silhouettes, no animals.')


def jobs(step):
    if step == 'detective_sheet':
        return [{'out': '../raw/detective_sheet.png', 'prompt': sheet('film-noir private detective', 'right', DET)}]
    if step == 'detective_poses':
        return [{'out': f'../raw/detective_{k}.png', 'refs': ['../raw/detective_sheet.png'], 'transparent': True,
                 'prompt': pose(DET_REF, 'hat to shoes', v, DET)} for k, v in DET_POSES.items()]
    if step == 'hoodlum_sheet':
        return [{'out': '../raw/hoodlum_sheet.png', 'prompt': sheet('dockside hoodlum', 'left', HOOD)}]
    if step == 'hoodlum_poses':
        return [{'out': f'../raw/hoodlum_{k}.png', 'refs': ['../raw/hoodlum_sheet.png'], 'transparent': True,
                 'prompt': pose(HOOD_REF, 'cap to boots', v, HOOD)} for k, v in HOOD_POSES.items()]
    if step == 'cultist':
        return [{'out': '../raw/cultist_idle.png', 'transparent': True, 'prompt': pose(
            None, 'hood to hem',
            'standing tall and unnaturally still in a three-quarter view facing screen-left, both hands raised at '
            'chest height holding open a thick book bound in pale leather, his masked head tilted slightly to one side.',
            CULT, A3)}]
    if step == 'cards':
        return [
            {'out': '../raw/card_haymaker.png', 'refs': ['../raw/detective_sheet.png'], 'prompt': '\n'.join([
                'The reference image is a character model sheet of the detective. Draw that same man, matching his '
                'face, stubble, hat, coat, shirt, tie, watch and plaster. This is a new image, not an edit of the reference.',
                CARD + ' Scene: an explosive close-up seen from a low angle. The detective throws a huge looping '
                'haymaker with his right fist that smashes into the jaw of a burly thug in a flat cap; the thug\'s '
                'head snaps sideways and spit flies. The detective\'s face is grim and exhausted.',
                DET, A1, NO_TEXT])},
            {'out': '../raw/card_rye.png', 'prompt': '\n'.join([
                CARD + ' Scene: a still life on a scarred dark-wood bar top late at night. A single heavy cut-glass '
                'tumbler holds two fingers of amber rye whiskey and one ice cube; beside it lie a crumpled matchbook '
                'and a cigarette smouldering in a tin ashtray. Hot orange light from an unseen neon sign rakes across '
                'the glass from the upper left, and the bar behind dissolves into deep ultramarine and violet shadow.',
                A1, NO_TEXT])},
        ]
    if step == 'backgrounds':
        return [
            {'out': '../raw/bg_alley.png', 'prompt': '\n'.join([
                STAGE + ' Scene: a rain-wet back alley in a 1930s port city at night. Tall brick walls fall into '
                'ultramarine and violet shadow, with iron fire escapes, a back door under a bare bulb, stacked crates '
                'and battered trash cans along the walls. A single hot sodium-yellow street lamp at the upper left '
                'throws a pool of light, and the red-orange glow of an unseen neon sign spills across the wet bricks '
                'on the right. Rain streaks, puddles on the cobblestone floor reflecting the lamp, steam rising from '
                'a grate.', A1, NO_TEXT])},
            {'out': '../raw/bg_lodge.png', 'prompt': '\n'.join([
                STAGE + ' Scene: the inside of a secret lodge hall where the city\'s elite hold their rites. A long '
                'hall of fluted pale marble columns and heavy mauve velvet drapes; at the back, a raised dais with an '
                'altar draped in lilac cloth under a huge painted emblem of an open eye; tall iron candelabra with '
                'sickly chartreuse flames; a haze of incense. The floor is pale chartreuse and plum checkerboard tiles.',
                A3, NO_TEXT])},
        ]
    raise SystemExit(f'unknown step {step}')


if __name__ == '__main__':
    step = sys.argv[1]
    out = B / 'jobs' / f'{step}.json'
    out.write_text(json.dumps(jobs(step), indent=1) + '\n')
    for j in jobs(step):
        print('==', j['out'], j.get('refs', ''), 'transparent' if j.get('transparent') else '')
        print(j['prompt'])
