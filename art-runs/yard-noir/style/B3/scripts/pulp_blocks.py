"""B3 "pulp": cleared's layout with the colour and paint rules taken from real 1928-36 detective pulp covers.

Every prompt starts from a prompt that was really sent: the catalog's own prompts for the cast (the sidecars in
raw/B, so the frames, the story's words and the reference sentences are the catalog's) and B2 cleared's prompts for
the hoodlum and the alley. Only the packet's blocks are swapped, each by exact match, so a block that is not found
stops the script. What changed is listed in ../pulp/blocks.md.

usage: python3 pulp_blocks.py <step>    writes ../jobs/<step>.json  (steps: stage1, stage2)
       python3 pulp_blocks.py md        writes ../pulp/blocks.md
"""
import json
import sys
from pathlib import Path

B3 = Path(__file__).resolve().parent.parent
ROOT = B3.parent.parent  # art-runs/yard-noir
RAWB = ROOT / 'raw' / 'B'
B2 = B3.parent / 'B2'


def sent(name):
    return json.loads((RAWB / f'{name}.png.json').read_text())['prompt']


def b2(step, out_stem):
    for j in json.loads((B2 / 'jobs' / f'cleared_{step}.json').read_text()):
        if Path(j['out']).stem == out_stem:
            return j['prompt']
    raise SystemExit(f'no B2 job {out_stem}')


def swap(text, old, new):
    if old not in text:
        raise SystemExit(f'block not found: {old[:80]!r}')
    return text.replace(old, new)


# ---- the old blocks, exactly as packet B (and B2 cleared) send them -------------------------------------

OLD_CORE = (
    'Style: a painted 1930s pulp-magazine cover illustration in opaque gouache. Saturated, lurid colour: one hot key '
    'light from the upper left in chrome yellow and orange, and cool shadows in ultramarine blue and deep violet. No '
    'pure black anywhere; the darkest darks are deep blue-violet and burnt umber. Visible, confident brushstrokes, '
    'broad and unhurried rather than hatched, with dry-brush texture where the hot light falls and quieter, smoother '
    'paint in the shadows. Bold simplified planes and strong value contrast. Grey metals such as pewter, steel and '
    'lead keep a cool colour: their planes are cool ultramarine and violet, with a pale cream highlight where the hot '
    'light catches them, never brass, copper or gold. Crisp, solid painted silhouette edges, never feathered. No ink '
    'outlines, no airbrush gradients, no photo-realism, no text.')
OLD_FIGURE = (
    'The figure is painted in large, simple shapes of cloth with a few big folds, laid in with broad strokes, not cut '
    'into many small faceted planes. The face and hands are painted cleanly in simple planes, without texture. Pattern '
    'only where the description names it. No glow, no rim light, no smoke, no rain.')
OLD_PICTURE = (
    'The picture has one light source and one focal thing, and the eye goes there first. Inside the band where the '
    'characters stand, brick, stone and boards are suggested by a few broad strokes, not drawn one by one. No painted '
    'rain, no steam, no mist, no glare or bright puddles where the characters stand, and no small clutter such as '
    'bins, crates, pipes, litter or signs.')
OLD_CARD = ('One subject, seen close, against a simple painted ground of two or three broad areas of colour, with no '
            'props, scenery or other figures.')
OLD_BAND = 'cooler and darker than the warm-lit figures: deep ultramarine and violet, with no lamp'

# ---- the new blocks ------------------------------------------------------------------------------------

CORE = (
    'Style: a painted early-1930s detective pulp-magazine cover illustration in oil paint. One strong, clear light '
    'from the upper left, warm white to pale cream where it falls, never orange or amber: lit planes go pale and '
    'clean. The colour comes from the local colour of things, not from the light: each thing keeps its own colour in '
    'light and in shadow. Only a few things in a picture are strongly coloured, such as a face, one garment and the '
    'ground; everything else is quiet greys, creams, off-whites and dark neutrals. Cool colours stay greyed: slate '
    'blue, grey-green, blue-grey and mint, never electric blue or violet. Shadows are deep brown-black and charcoal '
    'with little colour in them, and the darkest darks are a soft true black, not violet or blue. Flesh is warm peach '
    'and pink, ruddy red-brown on its shadow side, with a near-white highlight. The oil paint is handled broadly: '
    'visible, confident strokes, broad and unhurried rather than hatched, soft modelling inside each form, texture '
    'only where the light falls and smooth paint in the shadows. Simple masses and strong value contrast. Grey metals '
    'such as pewter, steel and lead stay a cool grey with a white highlight; only what the description calls brass or '
    'gold is painted brass or gold. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no '
    'airbrush gradients, no photo-realism, no text.')
CORE_R1 = CORE
CORE = swap(swap(swap(CORE_R1,
    'Only a few things in a picture are strongly coloured, such as a face, one garment and the ground; everything '
    'else is quiet greys, creams, off-whites and dark neutrals. Cool colours stay greyed: slate blue, grey-green, '
    'blue-grey and mint, never electric blue or violet.',
    'A few things in a picture carry strong, clear colour, such as a face, one garment and the ground; the rest is '
    'greys, creams and off-whites. Cool colours are softened toward grey but keep their colour, such as slate blue, '
    'grey-green and mint, never electric blue or violet.'),
    'Shadows are deep brown-black and charcoal with little colour in them, and the darkest darks are a soft true '
    'black, not violet or blue.',
    'Shadows on figures and things are warm: deep brown, red-brown and brown-black, and the darkest darks are a warm '
    'brown-black, never violet or blue.'),
    'The oil paint', 'The oil paint')
CORE_R3 = CORE
CORE = swap(swap(swap(CORE_R3,
    'Style: a painted early-1930s detective pulp-magazine cover illustration in oil paint.',
    'Style: a painted early-1930s detective pulp-magazine cover illustration in oil paint, with the strong, clean '
    'colour of a freshly printed cover.'),
    'A few things in a picture carry strong, clear colour, such as a face, one garment and the ground; the rest is '
    'greys, creams and off-whites. Cool colours are softened toward grey but keep their colour, such as slate blue, '
    'grey-green and mint, never electric blue or violet.',
    'Colour is strong and saturated: a picture is carried by its ground, a face and the figures\' garments, each a '
    'clear colour. Cool colours are clear and strong, such as Prussian blue, peacock blue, bottle green and deep teal.'),
    'Shadows on figures and things are warm: deep brown, red-brown and brown-black, and the darkest darks are a warm '
    'brown-black, never violet or blue.',
    'The darkest areas of a picture are a deep, saturated colour that belongs to its place, such as a Prussian blue '
    'night, a bottle-green room or a deep plum interior, never black, grey, slate or brown-black; the shadow on a '
    'thing is a deeper, richer shade of its own colour.')
CORE_R4 = CORE
CORE = swap(CORE_R4,
    'The darkest areas of a picture are a deep, saturated colour that belongs to its place, such as a Prussian blue '
    'night, a bottle-green room or a deep plum interior, never black, grey, slate or brown-black;',
    'The darkest areas of a picture are a rich, saturated colour that belongs to its place, at middle depth and plainly '
    'that colour, never near black, such as a Prussian blue night, a bottle-green room or a plum interior, never '
    'black, grey, slate or brown-black;')
FIGURE = OLD_FIGURE + (' Each garment keeps the colour the description gives it, lighter where the light falls and '
                       'darker in shadow, never tinted orange or violet by the light.')
GROUND_R1 = ('One ground colour carries the picture: the scene names it, and the large areas above the band are '
             'painted in it, flat and simple.')
GROUND = ('One ground colour carries the picture: the scene names it, and the large areas above the band are painted '
          'in it, clear and strong, flat and simple, as a cover\'s ground is.')
PICTURE = swap(OLD_PICTURE, 'and the eye goes there first. ', 'and the eye goes there first. ' + GROUND + ' ')
PICTURE_RAIN = swap(PICTURE, 'No painted rain, no steam,', 'No steam,')
CARD = ('One subject, seen close, against a flat painted ground of one clear colour, which the picture names, with '
        'no props, scenery or other figures.')
BAND_R1 = ('cooler and darker than the lit figures: a deep, greyed charcoal with only a little of the scene\'s '
           'cool colour in it, with no lamp')
BAND_R2 = ('cooler and darker than the lit figures: a dark, greyed slate of the scene\'s cool colour, not black, '
           'about as dark as a grey suit in shadow, so black hats, black shoes and brown shadows still show against it, '
           'with no lamp')
BAND_R3 = ('cooler and darker than the lit figures: a mid-dark, greyed slate of the scene\'s cool colour, about half '
           'as light as the lit wall above it, clearly lighter than black hats, black shoes and dark trousers and '
           'clearly darker than a lit face or a lit coat, with no lamp')
BAND_R4 = ('cooler and darker than the lit figures: the deep, saturated colour of this place that the scene names, '
           'never black, grey, slate or brown-black, its colour plain to see, with no lamp')
BAND = ('cooler and darker than the lit figures: the rich, saturated colour of this place that the scene names, at '
        'middle depth like coloured enamel in shade, plainly that colour and never near black, so black hats and black '
        'shoes stand out darker than it; never grey, slate or brown-black, with no lamp')
RAIN = ('It is raining: thin, straight, slanted streaks of rain fall across the whole picture, pale where they cross '
        'the light and faint where they cross the band, and the floor is wet, with long soft reflections of the light '
        'running down into it, but no bright pool where the characters stand.')
FLOOR = 'The bottom 18% is a plain floor running straight across the whole width, dark where the characters stand.'


def restyle(p, layer, rain=False):
    p = swap(p, OLD_CORE, CORE)
    if layer == 'figure':
        p = swap(p, OLD_FIGURE, FIGURE)
    elif layer == 'picture':
        p = swap(p, OLD_PICTURE, PICTURE_RAIN if rain else PICTURE)
        p = swap(p, OLD_BAND, BAND)
        if rain:
            p = swap(p, FLOOR, FLOOR + ' ' + RAIN)
    elif layer == 'card':
        p = swap(p, OLD_CARD, CARD)
    return p


# ---- the cast: packet B's colour lines, recast (cast.md says why) -----------------------------------------

OLD_AUGIE = (
    'The overcoat is trench tan, hanging open off his stooped shoulders, its sleeves long over his wrists; the '
    'mismatched brass police button is the top button in the row of buttons down his right front edge: a plain round '
    'brass button the same size as the others, with no star or emblem, not a badge, and every other button is plain '
    'burnt umber. The fedora is dark umber-brown felt, its crown crushed in. A rumpled pulp-cream shirt, the collar '
    'open. Warm raw-umber brown trousers and scuffed burnt-umber shoes. The knuckles of his left hand are wound in '
    'pulp-cream cloth tape; his right hand is bare. A long, tired face, the nose broken crooked at the bridge, his '
    'stubble painted in cool blue-violet strokes along the jaw and cheeks.')
AUGIE_R1 = (
    'The overcoat is a pale, dusty tan, greyed like dry stone, hanging open off his stooped shoulders, its sleeves '
    'long over his wrists; the mismatched brass police button is the top button in the row of buttons down his right '
    'front edge: a plain round brass button the same size as the others, with no star or emblem, not a badge, and '
    'every other button is plain dark brown horn. The fedora is dark brown felt, its crown crushed in, the top of the '
    'crown catching the light. A rumpled off-white shirt, the collar open. Mid-grey flannel trousers, lighter than '
    'the shadows behind him, and scuffed dark brown shoes. The knuckles of his left hand are wound in white cloth '
    'tape; his right hand is bare. A long, tired face, the nose broken crooked at the bridge, grey stubble along the '
    'jaw and cheeks.')
OLD_PICKPOCKET = (
    'A thin, quick man in his early twenties. A raw-umber brown tweed newsboy cap. A cadmium-orange overcoat that is '
    'too long for him, hanging past his knees, its sleeves over his wrists. A pulp-cream shirt, a harbour-teal scarf, '
    'raw-umber trousers, worn brown shoes.')
PICKPOCKET_R1 = (
    'A thin, quick man in his early twenties. A grey tweed newsboy cap. A bottle-green overcoat, a clear mid green '
    'lighter than the shadows behind him, that is too long for him, hanging past his knees, its sleeves over his '
    'wrists. An off-white shirt, a pale lemon-yellow scarf, mid-grey trousers, worn black shoes.')
PICKPOCKET = (
    'A thin, quick man in his early twenties. A grey tweed newsboy cap. A bottle-green overcoat in a clear, light '
    'green, like a green glass bottle held up to the light, never dark, that is too long for him, hanging past his '
    'knees, its sleeves over his wrists. An off-white shirt, a pale lemon-yellow scarf, mid-grey trousers, worn black '
    'shoes.')
OLD_NIGHTBIRD = (
    'A long pale face, dark red lipstick and a short dark-auburn bob under a small close-fitting plum cloche hat. A '
    'russet fox stole across her shoulders. A long cadmium-red wool coat to mid-calf, belted at the waist. Dark '
    'stockings and dark brown heeled shoes. Her left hand holds a cigarette high at shoulder height, with no smoke; '
    'her right hand holds a small cream clutch bag low at her side.')
AUGIE = (
    'The overcoat is a warm golden khaki, plainly a colour and not beige, leaning to yellow, never orange or brown, '
    'hanging open off his stooped shoulders, its sleeves long over his wrists; the mismatched brass police button is '
    'the top button in the row of buttons down his right front edge: a plain round brass button the same size as the '
    'others, with no star or emblem, not a badge, and every other button is plain dark brown horn. Under the coat a '
    'rumpled light dove-grey suit, its trousers light enough to stand out against any deep shadow. The fedora is dark '
    'brown felt with a wide cream hatband, its crown crushed in, the top of the crown catching the light. A rumpled '
    'off-white shirt, the collar open. Dark oxblood-brown shoes. The knuckles of his left hand are wound in white cloth '
    'tape; his right hand is bare. A long, tired face, the nose broken crooked at the bridge, grey stubble along the '
    'jaw and cheeks.')
OLD_AUGIE_POSE = ('Pose: cupping a match: standing stooped, cupping a lit match to a cigarette at his mouth in both hands, '
                  'the flame a small flat shape with no glow, three-quarter view facing screen-right.')
AUGIE_POSE = ('Pose: standing ready, as upright as his stoop allows, three-quarter view facing screen-right, his weight on '
              'both feet, his shoulders squared under the open coat, both fists loosely raised in front of his chest, '
              'both hands in full view: the taped left fist and the bare right fist.')
NIGHTBIRD = (
    'A long pale face, dark red lipstick and a short black bob under a small close-fitting cloche hat of pale '
    'dove-grey felt. A silver fox stole across her shoulders, pale grey and white with dark tips. A long clear red '
    'wool coat to mid-calf, belted at the waist. Dark stockings and black heeled shoes. Her left hand holds a '
    'cigarette high at shoulder height, with no smoke; her right hand holds a small white clutch bag low at her side.')


def cast(p):
    for old, new in ((OLD_AUGIE, AUGIE), (OLD_PICKPOCKET, PICKPOCKET), (OLD_NIGHTBIRD, NIGHTBIRD), (OLD_AUGIE_POSE, AUGIE_POSE)):
        if old in p:
            p = p.replace(old, new)
    return p


# ---- scenes ------------------------------------------------------------------------------------------------

OLD_ALLEY = (
    'Scene: a back alley by the docks in a 1930s port city at night. A street lamp high on the left wall is the one '
    'light source and the focal point, throwing hot chrome-yellow and orange light across the brick of the upper left '
    'wall. An iron fire escape climbs high on the right wall, its lowest landing above the band. At the far end of the '
    'alley, above the band, the dark shape of a harbour crane and the funnel of a moored ship stand against a deep '
    'blue night sky. The cobbled floor is wet, dark and quiet, with one long warm reflection of the lamp in the middle '
    'of the floor.')


def alley(rain):
    return (
        f'Scene: a back alley by the docks in a 1930s port city at night{", in the rain" if rain else ""}. A street '
        'lamp high on the left wall is the one light source and the focal point, throwing a pool of cream light across '
        'the brick of the upper left wall. An iron fire escape climbs high on the right wall, its lowest landing above '
        'the band. At the far end of the alley, above the band, the dark shape of a harbour crane and the funnel of a '
        'moored ship stand against the night sky. The ground colour is a strong Prussian blue: the night sky and every '
        'wall away from the lamp are a clear, saturated Prussian blue, and the brick in the lamp\'s pool is cream and '
        'warm white, not grey. The band below is a rich, saturated Prussian blue at middle depth, plainly blue, never '
        'near black. '
        + ('The cobbled floor is wet and a rich Prussian blue.' if rain else
           'The cobbled floor is a rich Prussian blue, one plain, flat plane.'))


SCENE_SWAPS = {
    'bg.case.night_court': [
        ('throwing hot chrome-yellow light across the upper panelling.',
         'throwing a clear warm-white light across the upper walls.'),
        ("in the band's deep ultramarine and violet shadow", "in the band's rich bottle-green shade"),
        ('Tall dark wood panelling runs along the back wall, its top above the band.',
         'Tall wood panelling painted a rich bottle green runs along the back wall, its top above the band.'),
        ('Worn floorboards run straight across the floor, one plain dark plane.',
         'The ground colour is a strong institutional green: the plaster walls above the panelling are a clear, '
         'saturated mint-to-emerald green, and the band below is a rich, saturated bottle green at middle depth, plainly '
         'green, never near black. The floor is worn boards stained a rich green, one plain dark plane.'),
    ],
    'bg.case.fulton_street_at_dawn': [
        ('throwing hot chrome-yellow and orange light across the upper storeys and rooftops on the right.',
         'throwing a clear, pale warm light across the upper storeys and rooftops on the right.'),
        ('The upper storeys of the buildings on the right catch the dawn light, their cornices and chimneys bright '
         'against the pale sky above the band; they are the focal point.',
         'The upper storeys of the buildings on the right catch the dawn light, plain flat walls with only three or four '
         'dark windows each, laid in with a few broad strokes, their cornices and chimneys bright against the sky; they '
         'are the focal point. The shadow line '
         'across every building is straight and level at 38% of the height: above it the storeys are lit, below it '
         'every wall and shutter is in shadow, so no lit wall shows behind the characters.'),
        ('The street is dark cobbles still in shadow, one plain, flat plane.',
         'The ground colour is a strong warm yellow, a cadmium yellow, neither lemon nor orange: the dawn sky is a flat '
         'warm yellow, the lit storeys are cream and pale grey, and the band below is a rich, saturated peacock blue at middle depth, plainly blue, never near black. The '
         'street is dark cobbles still in shadow, one plain, flat plane.'),
    ],
}

# ---- cards and relics: the catalog's frame and briefs (subjects/*.json), and a ground for each card -----------

CARD_FRAME = ('A card illustration for a noir detective card game, wide landscape format, with everything that matters '
              'inside the middle third of the picture\'s height, which is all the card shows: ')
REF_DET = ('The reference image is a character model sheet showing one detective from the front, in three-quarter '
           'view and in profile. Draw that same character, matching the face, hair, hat, clothes, props, colours and '
           'proportions exactly. This is a new image, not an edit of the reference.')
NO_TEXT = 'No border, no frame, no text, no letters, no numbers, no logo.'
OBJECT_FRAME = ('One object for a small game icon, seen from slightly above at a three-quarter angle, centred, filling '
                'about 70% of the canvas, with clear margins. Object: ')
OBJECT_CLOSE = ('One object, seen close, painted in a few large shapes so it reads at a glance at a small size. No '
                'glow, no rim light, no sparkle.')
BG_OBJECT = ('Background: fully transparent. Only the object, with no backdrop, table, surface, cast shadow, '
             'reflection or glow.')
SUBJECTS = json.loads((ROOT.parent.parent / 'yard/tools/art/subjects/cards.json').read_text())
RELICS = json.loads((ROOT.parent.parent / 'yard/tools/art/subjects/relics.json').read_text())
CARD_GROUND = {'haymaker': 'a strong lemon yellow', 'shot_of_rye': 'a deep bottle green', 'jab': 'a clear red',
               'process_of_elimination': 'the plain cream wall'}


def augie_text():
    """The catalog's Augie text as it sent it (story + packet line), recast."""
    p = sent('card.jab')
    start = p.index('The detective, Augie Sloane, 41:')
    return cast(p[start:p.index('\nStyle:')])


def card(cid):
    brief = SUBJECTS[cid]
    det = 'the detective' in brief.lower()
    subject = brief + (' ' + augie_text() if det else '')
    ground = f' The ground behind {"them" if det or cid == "process_of_elimination" else "it"} is {CARD_GROUND[cid]}.'
    if cid == 'process_of_elimination':
        ground = ''  # the brief already sets a plain cream wall
    parts = ([REF_DET] if det else []) + [CARD_FRAME + subject + ground, CORE + ' ' + CARD, NO_TEXT]
    return '\n'.join(parts), det


def relic(rid):
    return '\n'.join([OBJECT_FRAME + RELICS[rid], CORE + ' ' + OBJECT_CLOSE, BG_OBJECT])


# ---- jobs --------------------------------------------------------------------------------------------------

def raw(name):
    return f'../raw/{name}.png'


def jobs(step):
    if step == 'stage1':
        out = [
            {'out': raw('sheet.augie'), 'prompt': cast(restyle(sent('sheet.augie'), 'figure'))},
            {'out': raw('sheet.pickpocket'), 'prompt': cast(restyle(sent('sheet.pickpocket'), 'figure'))},
            {'out': raw('sheet.nightbird'), 'prompt': cast(restyle(sent('sheet.nightbird'), 'figure'))},
            {'out': raw('sheet.hoodlum'), 'prompt': restyle(b2('stage1', 'hoodlum_sheet'), 'figure')},
            {'out': raw('bg.alley_rain'), 'prompt': swap(restyle(b2('stage1', 'bg_alley'), 'picture', rain=True), OLD_ALLEY, alley(True))},
            {'out': raw('bg.alley_dry'), 'prompt': swap(restyle(b2('stage1', 'bg_alley'), 'picture'), OLD_ALLEY, alley(False))},
        ]
        for name in ('bg.case.night_court', 'bg.case.fulton_street_at_dawn'):
            p = restyle(sent(name), 'picture')
            for old, new in SCENE_SWAPS[name]:
                p = swap(p, old, new)
            out.append({'out': raw(name.replace('bg.case.', 'bg.')), 'prompt': p})
        for cid in ('shot_of_rye', 'process_of_elimination'):
            out.append({'out': raw(f'card.{cid}'), 'prompt': card(cid)[0]})
        for rid in ('hip_flask', 'four_dollars'):
            out.append({'out': raw(f'relic.{rid}'), 'transparent': True, 'prompt': relic(rid)})
        return out
    if step == 'stage2':
        out = []
        for who, old in (('augie', 'char.augie.idle'), ('pickpocket', 'char.pickpocket.idle'),
                         ('nightbird', 'char.nightbird.idle')):
            p = cast(restyle(sent(old), 'figure'))
            out.append({'out': raw(f'char.{who}.idle'), 'refs': [raw(f'sheet.{who}')], 'transparent': True, 'prompt': p})
        out.append({'out': raw('char.hoodlum.idle'), 'refs': [raw('sheet.hoodlum')], 'transparent': True,
                    'prompt': restyle(b2('stage2', 'hoodlum_idle'), 'figure')})
        for cid in ('haymaker', 'jab'):
            p, det = card(cid)
            out.append({'out': raw(f'card.{cid}'), 'refs': [raw('sheet.augie')], 'prompt': p})
        return out
    if step == 'r2a':
        return [j for j in jobs('stage1') if Path(j['out']).stem.startswith(('bg.', 'sheet.pickpocket'))]
    if step == 'r5':
        return [j for j in jobs('stage1') if Path(j['out']).stem.startswith('bg.')]
    if step == 'r4a':
        return [j for j in jobs('stage1') if Path(j['out']).stem.startswith(('bg.', 'sheet.augie'))]
    if step == 'r4b':
        return [j for j in jobs('stage2') if Path(j['out']).stem in ('char.augie.idle', 'card.haymaker', 'card.jab')]
    if step == 'r3':
        return [j for j in jobs('stage1') if Path(j['out']).stem.startswith('bg.')]
    if step == 'r2b':
        return [j for j in jobs('stage2') if Path(j['out']).stem.startswith('char.')]
    raise SystemExit(f'unknown step {step}')


def check(prompts):
    """Nothing of the old palette may survive in a prompt."""
    banned = ('chrome yellow', 'chrome-yellow', 'ultramarine', 'deep violet', 'burnt umber', 'raw-umber', 'cadmium orange', 'cadmium-orange', 'cadmium red', 'cadmium-red',
              'pulp-cream', 'trench tan', 'hot key', 'harbour-teal', 'russet', 'blue-violet', 'orange light')
    for p in prompts:
        for b in banned:
            if b in p.lower():
                raise SystemExit(f'old palette word {b!r} left in: {p[:120]!r}')


# ---- blocks.md --------------------------------------------------------------------------------------------

OLD_A3 = ('Style: a painted 1930s weird-fiction pulp-magazine cover illustration in gouache with fine ink stipple. Sickly '
          'pastel colour: bile chartreuse, pallid lilac, mauve, seafoam green and corpse pink, with bruised plum and deep '
          'violet shadows modelled in fine stippled dots along their edges and left as plain plum planes in their depths. '
          'No pure black anywhere. Visible brushstrokes, broad and unhurried rather than hatched, with texture where the '
          'sick light falls and quieter, smoother paint in the shadows. Bold simplified planes and an unhealthy light '
          'from below. Grey metals such as pewter, steel and lead keep a cool colour: their planes are pallid lilac and '
          'bruised plum, with a bone highlight where the light catches them, never brass, copper or gold. Crisp, solid '
          'painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text.')


def fenced(title, text):
    return f'### {title}\n\n```\n{text}\n```\n'


def stage_line(rain):
    p = restyle(b2('stage1', 'bg_alley'), 'picture', rain=rain)
    return p.split(' Scene:')[0]


def write_md(kept):
    """kept: list of (title, sidecar path) for every image the mocks use, in the order to print them."""
    intro = (Path(__file__).resolve().parent / 'blocks_intro.md').read_text()
    p = [intro,
         '## Acts 1 and 2 (as used in round 5, the last)\n',
         fenced('Core, Acts 1 and 2', CORE),
         fenced('Figure closing (sprites, model sheets, busts)', FIGURE),
         fenced('Picture closing (backgrounds), dry', PICTURE),
         fenced('Picture closing (backgrounds), raining', PICTURE_RAIN),
         fenced('Card closing (card illustrations, story panels)', CARD),
         fenced('Object closing (relics)', OBJECT_CLOSE),
         fenced('Stage line, Acts 1 and 2 (backgrounds), dry', stage_line(False)),
         fenced('Stage line, Acts 1 and 2 (backgrounds), raining', stage_line(True)),
         '## Act 3 (not changed, not generated)\n',
         'Act 3 keeps packet B\'s weird-fiction palette, which the owner did not question. Its core is packet B\'s '
         'word for word except the grey-metal sentence, which now leaves brass and gold to the description, as Acts 1 '
         'and 2 do. Its stage line takes the same band sentence as Acts 1 and 2 with its own colours ("bruised plum").\n',
         fenced('Core, Act 3', swap(OLD_A3, 'Grey metals such as pewter, steel and lead keep a cool colour: their planes '
                'are pallid lilac and bruised plum, with a bone highlight where the light catches them, never brass, '
                'copper or gold.', 'Grey metals such as pewter, steel and lead keep a cool colour: their planes are '
                'pallid lilac and bruised plum, with a bone highlight where the light catches them; only what the '
                'description calls brass or gold is painted brass or gold.')),
         '## Wording tried in rounds 1 to 4 (kept for the comparison)\n',
         'Rounds 1 to 3 matched the covers as scanned today: round 1 greyed the cool colours and asked for a charcoal band; '
         'round 2 kept colour in the cool colours, made shadows warm and asked for a dark greyed slate band; round 3 '
         'asked for that band to be mid-dark, and it came back no lighter (median L* 16 to 18). Round 4 took the covers '
         'as printed: strong colour, darks in the place\'s own saturated colour, a band colour named per place; the '
         'bands came back saturated but very deep (L* 8 to 14). Round 5 changed "deep" to "rich, at middle depth". '
         'Screens: `../mock/r1/` to `../mock/r4/`; plates and figures: `../raw/r1/` to `../raw/r4/`.\n',
         fenced('Core, round 4', CORE_R4),
         fenced('Core, round 3 (rounds 2 and 3 shared it)', CORE_R3),
         fenced('Core, round 1 (the fourth to the sixth sentences changed)', CORE_R1),
         fenced('Band phrase in the stage line, round 1', BAND_R1),
         fenced('Band phrase in the stage line, round 2', BAND_R2),
         fenced('Band phrase in the stage line, round 3', BAND_R3),
         fenced('Band phrase in the stage line, round 4', BAND_R4),
         fenced('Ground sentence in the picture closing, round 1', GROUND_R1),
         fenced('Pickpocket\'s coat, round 1', PICKPOCKET_R1),
         '## Scenes as used\n',
         fenced('Alley, raining', alley(True)), fenced('Alley, dry', alley(False))]
    for name, swaps in SCENE_SWAPS.items():
        txt = sent(name)
        txt = 'Scene:' + txt.split('Scene:')[1].split('\nStyle:')[0]
        for old, new in swaps:
            txt = txt.replace(old, new)
        p.append(fenced(name.replace('bg.case.', '').replace('_', ' ').capitalize(), txt))
    p += ['## Cast lines as used\n', 'The other twelve characters and the eight busts are written in `cast.md`, '
          'not generated.\n', fenced('Augie Sloane', AUGIE), fenced('Augie\'s idle pose (replaces the story\'s "cupping a match")', AUGIE_POSE), fenced('Pickpocket', PICKPOCKET),
          fenced('Nightbird', NIGHTBIRD),
          'The hoodlum is B2 cleared\'s sample, word for word, as the control: only the style blocks around him '
          'changed.\n',
          '## Appendix: every prompt as sent\n',
          'Each image the mock screens, cards and relics use, with its prompt from the tool\'s own sidecar '
          '(`<image>.png.json`).\n']
    for title, side in kept:
        d = json.loads(Path(side).read_text())
        refs = ', '.join(Path(r['path']).name for r in (d.get('refs') or []) if isinstance(r, dict) and 'path' in r)
        extra = ', '.join(x for x in [('refs ' + refs) if refs else '', 'transparent' if d.get('transparent') else ''] if x)
        p.append(f"### {title}{' (' + extra + ')' if extra else ''}\n\n```\n{d['prompt']}\n```\n")
    (B3 / 'pulp' / 'blocks.md').write_text('\n'.join(p))


if __name__ == '__main__':
    step = sys.argv[1]
    if step == 'md':
        R = B3 / 'raw'
        kept = [(f'{n}', R / f'{n}.png.json') for n in (
            'sheet.augie', 'char.augie.idle', 'sheet.hoodlum', 'char.hoodlum.idle', 'sheet.pickpocket',
            'char.pickpocket.idle', 'sheet.nightbird', 'char.nightbird.idle', 'bg.alley_rain', 'bg.alley_dry',
            'bg.night_court', 'bg.fulton_street_at_dawn', 'card.haymaker', 'card.shot_of_rye', 'card.jab',
            'card.process_of_elimination', 'relic.hip_flask', 'relic.four_dollars')]
        write_md(kept)
        print('wrote', B3 / 'pulp' / 'blocks.md')
        sys.exit()
    js = jobs(step)
    check(j['prompt'] for j in js)
    (B3 / 'jobs').mkdir(exist_ok=True)
    (B3 / 'jobs' / f'{step}.json').write_text(json.dumps(js, indent=1) + '\n')
    for j in js:
        print('==', j['out'], j.get('refs', ''), 'transparent' if j.get('transparent') else '')
        print(j['prompt'])
