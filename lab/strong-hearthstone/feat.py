"""feat.py FILE... TO-DIR PART   the end-of-turn positions of recorded matches as hearth_learn's fit reads them"""
import sys, os, json, random; sys.path.insert(0, os.getcwd())
from array import array
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone.judge import features, names
index = {n: i for i, n in enumerate(names())}; at, much, rows, won = array('i'), array('f'), array('i', [0]), array('f')
*files, to, part = sys.argv[1:]; os.makedirs(to, exist_ok=True); n = 0
for f in files:
    for l in open(f):
        m = json.loads(l); g = C.new_game((decks.deck(m['da']), decks.deck(m['db'])), m['seed']); n += 1
        for mv in m['moves']:
            mv = C.Move(*mv)
            if mv.kind == 'end' and g.phase == 'main':
                for name, x in features(g, g.active).items(): at.append(index[name]); much.append(x)
                rows.append(len(at)); won.append(.5 if m['w'] is None else float(m['w'] == g.active))
            g.do(mv)
        assert g.winner == m['w']
for name, x in (('at', at), ('much', much), ('rows', rows), ('won', won)):
    with open(f'{to}/{part}.{name}', 'wb') as fo: x.tofile(fo)
print(n, 'matches', len(won), 'positions')
