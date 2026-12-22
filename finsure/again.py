"""again.py SNAP COUNT MATCHES OUT PROCS TRIES LEVEL...   the turns with a sure win, and those with a death in sight that can be stopped, played again by each bot; old Hard's own mind blocks"""
import sys, json, time, random
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}'); sys.path.insert(0, '/tmp/finsure')
from dataclasses import replace
import multiprocessing as mp
from src.table import patience
class T: monotonic = staticmethod(time.process_time)
patience.time = T
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import bot as B
from src.ai.finance.port import PORT, SEATS, move_of
import exact as X
from src.ai.finance import win as W
from gen import level, fz
def make(spec, i, seed):
    name, lv = level(spec); b = B.Bot(SEATS[i], name, random.Random(seed)); b.mind.level = lv; b.clock = patience.Patience(name); return b
def one(a):
    r, m, spec, t = a
    f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])))
    for x in m['moves'][:r['at']]: C.apply(f, fz(x))
    me, turn = r['seat'], f.turn
    bots = [make(spec if i == me else 'hard:sure=0', i, 99 * t + i + r['seed']) for i in (0, 1)]
    ms = []; done = []
    bots[me].clock.begin()
    while f.winner is None and f.turn == turn:
        i = C.to_move(f)
        if i != me: bots[i].clock.begin()
        u = time.process_time(); mv = move_of(bots[i].decide(f, PORT.decision(f), PORT).id); u = time.process_time() - u
        if i == me: ms.append(round(u * 1000)); done.append(mv)
        C.apply(f, mv)
    return dict(id=[r['seed'], r['A'], r['turn']], spec=spec, t=t, sure=bool(r['sure']), won=f.winner == me, ms=ms, moves=done, dead=None if r['sure'] or f.winner == me else bool(X.doomed(f, me, 6000) or X.mine_doomed(W, f, me, 40000)))
if __name__ == '__main__':
    M = {(r['seed'], r['da'], r['db'], r['A']): r for r in map(json.loads, open(sys.argv[3]))}
    R = [r for r in map(json.loads, open(sys.argv[2])) if r['sure'] or not r['won'] and (r.get('stop') or r.get('idle') and not r.get('dead'))]
    J = [(r, M[r['seed'], r['da'], r['db'], r['A']], s, t) for r in R for t in range(int(sys.argv[6])) for s in sys.argv[7:]]
    with mp.Pool(int(sys.argv[5])) as p, open(sys.argv[4], 'w') as fo:
        for x in p.imap_unordered(one, J): fo.write(json.dumps(x) + '\n'); fo.flush()
    A = [json.loads(l) for l in open(sys.argv[4])]
    for s in sys.argv[7:]:
        a = [x for x in A if x['spec'] == s]; w = [x for x in a if x['sure']]; d = [x for x in a if not x['sure']]; ms = sorted(sum(x['ms']) for x in a)
        print(s, 'sure', sum(x['won'] for x in w), 'of', len(w), '| death stopped', sum(not x['dead'] for x in d), 'of', len(d), '| ms a turn, middle and most', ms[len(ms) // 2], ms[-1])
