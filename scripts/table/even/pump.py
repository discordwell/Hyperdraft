"""pump.py CAND..: how much Capital Pump and Dump takes from the Vulture Fund a match, Regular and Hard (60 tries)."""
import json, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import finance as G, cloud
from src.engine import finance_core as C
from multiprocessing import get_context
def one(a):
    name, level, s = a; d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cand', name + '.json')))['decks'].get('Quick Money', {})
    q = cloud.listed(G, 'Quick Money', d); f = C.new_floor(900000 + s, tuple([C.CARDS[c] for c, n in x.items() for _ in range(n)] for x in (q, G.DECKS['Vulture Fund'])), s % 2)
    ms = [G.mind(level, i, s * 2 + 1 + i) for i in (0, 1)]; took = 0; plays = 0
    while f.winner is None and f.turn < 120:
        i = C.to_move(f); m = ms[i].move(f); f.log = []; C.apply(f, m); took += sum(-e['n'] for e in f.log if e['what'] == 'capital' and e['seat'] == 1 and e['why'] == 'Pump and Dump'); plays += any(e.get('why') == 'Pump and Dump' for e in f.log)
    return took, plays, f.winner == 0
if __name__ == '__main__':
    with get_context('fork').Pool(4) as p:
        for name in sys.argv[1:]:
            for level, n in (('regular', 800), ('hard:tries=60', 60)):
                R = p.map(one, [(name, level, s) for s in range(n)]); print(name, level, n, 'Capital a match', round(sum(r[0] for r in R) / n, 1), 'where played', round(sum(r[0] for r in R) / max(1, sum(r[1] for r in R)), 1), 'won', round(100 * sum(r[2] for r in R) / n))
