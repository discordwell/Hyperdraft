"""Check that every character's legs and shoes differ from every band they can stand on in Act 1.

usage: python3 -I bandcheck.py      reads ../pulp/cast.md, the story and the client's settings; writes ../measure/bandcheck.txt
exit 1 when a pair fails.

Who stands where:
  - which plate a case is played on: yard/packages/client/src/assets/settings.ts (a "district" case uses its district's
    plate, so its band);
  - which enemies a case puts on screen: story 02-story.md §5 and §8, transcribed below as (anchor, enemies); the script
    stops if an anchor is missing from the story or an enemy's name is not in the text after it, so a story edit that
    changes a case shows up here;
  - the detective stands on every plate; the Ragman's Debtors are drawn on Mack, Goon, Mugger, Pickpocket and Nightbird
    (story §10, "Another Act 1 sprite with a name and portrait inset"); a street case, which the story does not yet
    staff, is checked against every regular Act 1 enemy; the probe's alley holds the detective, the hoodlum and the
    pickpocket.
A pair passes when legs and shoes each differ from the band by CIELAB dE76 >= 20 (measure.py calls an edge tile lost
under 15).
"""
import re
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hue as Hh  # noqa: E402

B3 = Path(__file__).resolve().parent.parent
REPO = B3.parents[3]
STORY = (REPO / 'docs/yard/noir/bible/02-story.md').read_text()
SETTINGS = (REPO / 'yard/packages/client/src/assets/settings.ts').read_text()
CAST = (B3 / 'pulp/cast.md').read_text()
MIN_DE = 20

REGULARS = ['Sewer Rat', 'Pickpocket', 'Mugger', 'Goon', 'Nightbird', 'Mack', 'Jungle Buzzard', 'Yard Bull', 'Ragpicker']
DEBTORS = ['Mack', 'Goon', 'Mugger', 'Pickpocket', 'Nightbird']
STAFF = {  # case: (anchor in the story, enemies the text names)
    'somebodys_been_in_her_room': ("Somebody's Been in Her Room.", ['Ragpicker']),
    'night_court': ('Night Court.*', ['Nightbird', 'Pickpocket', 'Mack']),
    'fulton_street_at_dawn': ('Fulton Street at Dawn.*', ['Pickpocket', 'Mugger']),
    'the_jungle_under_the_viaduct': ('The Jungle Under the Viaduct', ['Jungle Buzzard', 'Yard Bull', 'Goon']),
    'sorkins_vault': ("The Ragman's Loft", ['Ragman', 'Debtor']),
    'the_roofs': ("The Ragman's Loft", ['Ragman', 'Debtor']),
    'the_ledger_cage': ("The Ragman's Loft", ['Ragman', 'Debtor']),
    'wine_cellar': ('A1-1. Down in the Wine Cellar', ['Sewer Rat']),
    'closing_time_at_the_anchor': ('Closing Time at the Anchor', ['Goon']),
    'ashworth_study': ('The Ashworth Study', ['Butler']),
    'chalk_on_the_water_tower': ('A1-3. Chalk on the Water Tower', ['Yard Bull']),
    'the_gray_homburg': ('A1-4. The Gray Homburg', ['Sewer Rat']),
    'a_clean_pair_of_hands': ('A1-5. A Clean Pair of Hands', ['Ragpicker']),
    'ninth_street_shakedown': ('A1-6. Ninth Street Shakedown', ['Mugger', 'Pickpocket']),
    'smoke_over_tar_street': ('A1-7. Smoke Over Tar Street', []),
    'sorkin_writes_everything_down': ('A1-8. Sorkin Writes Everything Down', ['Ragpicker', 'Pickpocket']),
    'big_sals_back_office': ("A1-9. Big Sal's Back Office", ['Big Sal', 'Goon']),
    'twelve_dollars_and_a_watch': ('A1-10. Twelve Dollars and a Watch', ['Peacoat', 'Goon']),
    'the_school_on_cable_street': ('A1-11. The School on Cable Street', ['Professor', 'Pickpocket']),
}
# the Jungle's Goon: "*fire_unanswered* adds a Goon to the Act 1 midpoint" (A1-7); checked in that paragraph instead
EXTRA_TEXT = {'the_jungle_under_the_viaduct': {'Goon': 'adds a Goon to the Act 1 midpoint'}}
NAME = {'Butler': 'The Butler', 'Peacoat': 'The Peacoat', 'Professor': 'The Professor', 'Ragman': 'The Ragman'}


def table(md, header):
    """Rows of the markdown table whose header row starts with `header`."""
    lines = md.split('\n')
    i = next(k for k, l in enumerate(lines) if l.startswith(header))
    rows = []
    for l in lines[i + 2:]:
        if not l.startswith('|'):
            break
        rows.append([c.strip() for c in l.strip('|').split('|')])
    return rows


def hexlab(cell):
    m = re.search(r'#([0-9A-Fa-f]{6})', cell)
    rgb = np.array([int(m.group(1)[k:k + 2], 16) for k in (0, 2, 4)], float)
    return Hh.lab(rgb[None, None, :])[0, 0], '#' + m.group(1).upper()


def settings():
    out = {}
    for m in re.finditer(r'^\s+(\w+): s\("(\w+)", "(\w+)"', SETTINGS, re.M):
        out[m.group(1)] = (m.group(2), m.group(3))
    return out


def staff_checked():
    for case, (anchor, enemies) in STAFF.items():
        at = STORY.find(anchor)
        if at < 0:
            raise SystemExit(f'story has no "{anchor}" for {case}')
        window = STORY[at:at + 1400]
        for e in enemies:
            if e == 'Debtor':
                continue
            if e in EXTRA_TEXT.get(case, {}):
                if EXTRA_TEXT[case][e] not in STORY:
                    raise SystemExit(f'story no longer says "{EXTRA_TEXT[case][e]}"')
                continue
            if e not in window:
                raise SystemExit(f'story text after "{anchor}" does not name {e}')


def main():
    staff_checked()
    legs = {r[0]: (r[1], hexlab(r[2]), r[3], hexlab(r[4])) for r in table(CAST, '| Character | Legs |')}
    bands = {}
    for r in table(CAST, '| District | Acts |'):
        bands['district:' + r[0].replace('The ', '').lower().replace(' ', '_')] = (r[3], hexlab(r[4]))
    for r in table(CAST, '| Place | Case |'):
        bands[r[1]] = (r[4], hexlab(r[5]))
    sett = settings()
    pairs = []  # (plate key, band, who)
    for case, (district, place) in sett.items():
        if case not in STAFF and not case.endswith('_act1'):
            continue  # Act 2 and 3 cases
        plate = f'district:{district}' if place == 'district' else case
        if plate not in bands:
            raise SystemExit(f'cast.md gives no band for {plate} (case {case})')
        if case in STAFF:
            who = []
            for e in STAFF[case][1]:
                who += DEBTORS if e == 'Debtor' else [NAME.get(e, e)]
        else:
            who = REGULARS
        for w in ['Augie Sloane'] + who:
            pairs.append((case, plate, w))
    for w in ('Augie Sloane', 'Hoodlum (probe only)', 'Pickpocket'):
        pairs.append(('alley (probe)', 'alley', w))
    lines, fails, seen = [], 0, set()
    for case, plate, w in pairs:
        if (plate, w) in seen:
            continue
        seen.add((plate, w))
        if w not in legs:
            raise SystemExit(f'cast.md gives no legs for {w}')
        band_name, (bl, bhex) = bands[plate]
        lname, (ll, lhex), sname, (sl, shex) = legs[w]
        dl, ds = float(np.linalg.norm(ll - bl)), float(np.linalg.norm(sl - bl))
        ok = dl >= MIN_DE and ds >= MIN_DE
        fails += not ok
        lines.append(f"{'ok  ' if ok else 'FAIL'} {plate:34s} {band_name[:22]:22s} {bhex}  {w:22s} legs {lhex} dE {dl:5.1f}  "
                     f"shoes {shex} dE {ds:5.1f}")
    head = [f'{len(lines)} character-on-band pairs from {len(sett)} cases in settings.ts; {fails} fail (dE < {MIN_DE}).']
    # The same check against the bands the probe's plates really have (median colour of rows 40% to 82%).
    import measure as Mm
    probe = {'alley_rain': ('bg.alley_rain', ['Augie Sloane', 'Hoodlum (probe only)', 'Pickpocket']),
             'alley_dry': ('bg.alley_dry', ['Augie Sloane', 'Hoodlum (probe only)', 'Pickpocket']),
             'court': ('bg.night_court', ['Augie Sloane', 'Nightbird', 'Pickpocket']),
             'dawn': ('bg.fulton_street_at_dawn', ['Augie Sloane', 'Hoodlum (probe only)', 'Nightbird'])}
    lines.append('')
    for key, (plate, who) in probe.items():
        f = B3 / 'raw' / f'{plate}.png'
        if not f.exists():
            continue
        L = Mm.lab(Mm.arr(Mm.cover(f)))[430:880].reshape(-1, 3)
        bl = np.median(L, 0)
        for w in who:
            lname, (ll, lhex), sname, (sl, shex) = legs[w]
            dl, ds = float(np.linalg.norm(ll - bl)), float(np.linalg.norm(sl - bl))
            ok = dl >= MIN_DE and ds >= MIN_DE
            fails += 0  # reported, not counted: the plates are the probe's, the tables are the plan
            lines.append(f"{'ok  ' if ok else 'low '} measured band of {plate:26s} L* {bl[0]:4.1f} C* {np.hypot(bl[1], bl[2]):4.1f}  "
                         f"{w:22s} legs dE {dl:5.1f}  shoes dE {ds:5.1f}")
    out = '\n'.join(head + sorted(l for l in lines if l and not l.startswith(('ok   measured', 'low  measured')))
                     + [''] + [l for l in lines if 'measured band' in l]) + '\n'
    (B3 / 'measure').mkdir(exist_ok=True)
    (B3 / 'measure/bandcheck.txt').write_text(out)
    print(out)
    return fails


if __name__ == '__main__':
    sys.exit(1 if main() else 0)
