"""Which kept matches of Magic have nine or more bodies on a side, and when: python crowds.py <files...> -> n, both rows."""
import json, sys, os
sys.path.insert(0, '.'); sys.path.insert(0, '~/lab/m18')
from src.table.game import Setup
from src.table.match import Match
def scan(path):
    d = json.load(open(path)); s = d['setup']
    if s['game'] != 'mtg': return
    s['decks'] = tuple(s['decks'])
    best = None; m = None
    for cut in (len(d['log']),):
        try: m = Match.replay('0' * 16, Setup(**s), d['log'][:cut])
        except Exception as e: print(os.path.basename(path), 'x', str(e)[:80], flush=True); return
    # every step of it, as the page got it
    out = []
    for st in m.steps:
        b = st.board
        if not isinstance(b, dict) or 'you' not in b: continue
        y, f = len(b['you']['creatures']), len(b['foe']['creatures'])
        out.append((max(y, f), y + f, y, f, st.n))
    if out:
        top = max(out); print(os.path.basename(path), s['decks'], len(d['log']), 'most', top[2:], 'steps with 9+:', sum(o[0] >= 9 for o in out), 'of', len(out), flush=True)
for p in sys.argv[1:]: scan(p)
