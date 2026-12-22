import sys, json
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}'); sys.path.insert(0, '/tmp/finsure')
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import win as W
import exact as X, see
from gen import fz
def at(matches, count, seed, turn):
    M = {(r['seed'], r['da'], r['db'], r['A']): r for r in map(json.loads, open(matches))}
    r = next(r for r in map(json.loads, open(count)) if r['seed'] == seed and r['turn'] == turn)
    m = M[r['seed'], r['da'], r['db'], r['A']]
    f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])))
    for x in m['moves'][:r['at']]: C.apply(f, fz(x))
    return f, r, m
if __name__ == '__main__':
    f, r, m = at(sys.argv[3], sys.argv[2], int(sys.argv[4]), int(sys.argv[5]))
    print(r['da'], r['db'], 'sure?', r['sure']); see.show(f, r['seat'])
    for n in (2000, 20000):
        line = W.winning(f, r['seat'], n); print(n, line and see.said(f, line, r['seat']))
    print('judge', X.sure(f, r['seat'], 60000)[1:])
