"""Check B3's mock screens against the round 4 gates (set by the coordinator after the owner's "I love the vibrancy
of B" and "keep the style of B": match the covers as printed, not as scanned today). Written before round 4's images.

usage: python3 -I gates.py      reads ../mock/battle_*.png, ../mock/numbers.json (measure.py); writes ../mock/gates.json

Each screen, as the player sees it (interface included):
  chroma          mean CIELAB C* from 28 to 42 (cleared 41, round 3's dawn 28)
  strong colour   share of strongly coloured pixels (hue.py "saturated") above 40%
  light           the lightest 3% is white or cream: its mean colour has C* under 25
  not orange      the screen's largest hue band is not orange
  near-black      share of pixels with L* under 20 below 38%
  edges           dry screens only: whole-screen edge share <= 12.3%, figure band <= 10.5% (cleared's highest)
  outlines        lost-edge share <= 5% for the detective, <= 6% for each enemy
The three probe screens (raining alley, court, dawn) must have three different largest hue bands.
Dropped in round 4, as marks of aged paper: grey share, colour in the blacks, the upper limit on cool cast. The other
cover ranges of rounds 1 to 3 (dark share, mean L*, light share, bands over 8%, warm hue) are reported, not gated.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hue as Hh  # noqa: E402

B3 = Path(__file__).resolve().parent.parent
REF = json.loads((B3 / 'measure/ref/covers_art.json').read_text())['summary']
EDGE_MAX, BAND_EDGE_MAX = 0.123, 0.105
DET_LOST, ENEMY_LOST = 0.05, 0.06
PROBE = ('alley_rain', 'court', 'dawn')
REPORTED = ('dark_share', 'L_mean', 'light_share', 'bands_over_8', 'warm_hue', 'cool_cast', 'black_C', 'neutral')
OLD = {k: B3.parent / 'B2/mock' / f'battle_{k}.png' for k in ('cleared', 'cleared_office', 'cleared_rooftop')}


def colour_gates(r):
    return {
        'chroma': {'value': r['chroma'], 'rule': '28 to 42', 'pass': 28 <= r['chroma'] <= 42},
        'saturated': {'value': r['saturated'], 'rule': 'above 40%', 'pass': r['saturated'] > 0.40},
        'light_C': {'value': r['light']['C'], 'rule': 'under 25', 'pass': r['light']['C'] < 25},
        'top_band': {'value': r['top_band'], 'rule': 'not orange', 'pass': r['top_band'] != 'orange'},
        'black': {'value': r['black'], 'rule': 'under 38%', 'pass': r['black'] < 0.38},
    }


def reported(r):
    out = {k: r[k] for k in REPORTED}
    out['cover_range_p10_p90'] = {k: [REF[k]['p10'], REF[k]['p90']] for k in REPORTED if k in REF}
    return out


if __name__ == '__main__':
    mock = B3 / 'mock'
    num = json.loads((mock / 'numbers.json').read_text())
    res = {'method': __doc__, 'screens': {}, 'probe_leading_hues': {}, 'old': {}}
    for key in ('alley_rain', 'alley_dry', 'court', 'dawn'):
        f = mock / f'battle_{key}.png'
        if not f.exists():
            continue
        r = Hh.measure(f)
        g = {'colour': colour_gates(r), 'reported': reported(r), 'hue_numbers': r}
        sc = num['screens'].get(key, {})
        if key != 'alley_rain' and sc:
            g['edge'] = {'edge_share': {'value': sc['edge_share'], 'max': EDGE_MAX, 'pass': sc['edge_share'] <= EDGE_MAX},
                         'edge_share_band': {'value': sc['edge_share_band'], 'max': BAND_EDGE_MAX,
                                             'pass': sc['edge_share_band'] <= BAND_EDGE_MAX}}
        elif sc:
            g['edge_reported'] = {'edge_share': sc['edge_share'], 'edge_share_band': sc['edge_share_band']}
        g['figures'] = {n: {'lost_edge_share': v['lost_edge_share'],
                            'max': DET_LOST if n.startswith('augie') else ENEMY_LOST,
                            'pass': v['lost_edge_share'] <= (DET_LOST if n.startswith('augie') else ENEMY_LOST)}
                        for n, v in num['figure_ground'].get(key, {}).items()}
        g['failed'] = [k for k, x in g['colour'].items() if not x['pass']] + \
                      [k for k, x in g.get('edge', {}).items() if not x['pass']] + \
                      [k for k, x in g['figures'].items() if not x['pass']]
        g['all_pass'] = not g['failed']
        res['screens'][key] = g
    tops = {k: res['screens'][k]['hue_numbers']['top_band'] for k in PROBE if k in res['screens']}
    res['probe_leading_hues'] = {'tops': tops, 'pass': len(set(tops.values())) == len(tops) == 3}
    for k, f in OLD.items():
        r = Hh.measure(f)
        res['old'][k] = {'failed': [x for x, v in colour_gates(r).items() if not v['pass']],
                         'chroma': r['chroma'], 'saturated': r['saturated'], 'black': r['black'], 'top_band': r['top_band'],
                         'light_C': r['light']['C']}
    (mock / 'gates.json').write_text(json.dumps(res, indent=1) + '\n')
    for k, g in res['screens'].items():
        c = g['colour']
        print(f"{k:11s} {'PASS' if g['all_pass'] else 'FAIL'} failed: {g['failed']}")
        print(f"            C* {c['chroma']['value']} sat {c['saturated']['value']} lightC {c['light_C']['value']} "
              f"top {c['top_band']['value']} black {c['black']['value']} | figures "
              + ', '.join(f"{n.split('_')[0]} {v['lost_edge_share']}" for n, v in g['figures'].items()))
    print('probe leading hues:', res['probe_leading_hues'])
    print('old:', res['old'])
