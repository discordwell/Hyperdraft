"""verify.py SNAP COUNT MATCHES NODES TRIES PROCS: every sure win the search claims, played in dealt worlds against random and best blocks"""
import sys, json, random
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}'); sys.path.insert(0, '/tmp/finsure')
import multiprocessing as mp
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import win as W, search as S
from gen import fz
N = int(sys.argv[4]); K = int(sys.argv[5])
def one(a):
    r, m = a
    f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])))
    for x in m['moves'][:r['at']]: C.apply(f, fz(x))
    me, turn = r['seat'], f.turn
    if not W.winning(f, me, N): return None
    bad = 0; rng = random.Random(1); why = ''
    for t in range(K):
        g = f.copy(); S.redeal(g, me, rng); q = []
        while g.winner is None and g.turn == turn:
            if g.phase == 'block':
                if rng.random() < .4: S.answer_block(g)
                else:
                    ms = [x for x, _ in C.legal(g)]; C.apply(g, rng.choice(ms) if rng.random() < .8 else ('done',))
                continue
            if not q:
                q = [x for st in W.winning(g, me, N) or [] for x in st]
                if not q: why = 'lost the thread'; break
            before = g.copy(); mv = q.pop(0); 
            if C.apply(g, mv) is not None: q = []; why = 'illegal'; break
        bad += g.winner != me
    return (r['seed'], r['turn'], bad, why, bool(r['sure']), r['won'])
if __name__ == '__main__':
    M = {(r['seed'], r['da'], r['db'], r['A']): r for r in map(json.loads, open(sys.argv[3]))}
    J = [(r, M[r['seed'], r['da'], r['db'], r['A']]) for r in map(json.loads, open(sys.argv[2]))]
    n = 0; bad = []; missed = 0
    with mp.Pool(int(sys.argv[6])) as p:
        for x in p.imap_unordered(one, J):
            if x: n += 1; missed += not x[5]; x[2] and bad.append(x)
    print('claims', n, 'not won in the match', missed, 'broken', bad)
