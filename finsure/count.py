"""count.py SNAP IN OUT PROCS [NODES]   for every turn of the matches in IN: a sure win at its start, and a death in sight that could be stopped"""
import sys, json, time
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}'); sys.path.insert(0, '/tmp/finsure')
import multiprocessing as mp
from src.engine import finance_core as C
from src.cards.finance import floor as F
import exact as X
from src.ai.finance import win as W
X.EXTRA = lambda g, me: X.mine_doomed(W, g, me, 20000)
NODES = int(sys.argv[5]) if len(sys.argv) > 5 else 12000

def fz(m): return tuple(fz(x) for x in m) if isinstance(m, list) else m

def one(line):
    r = json.loads(line); out = []
    f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])))
    start = at = None; t0 = time.time()
    def close(end, k):
        seat = start.active; won = end.winner == seat
        row = dict(seed=r['seed'], da=r['da'], db=r['db'], A=r['A'], B=r['B'], turn=start.turn, seat=seat, at=at, to=k, won=won, w=r['w'])
        got, n, x = X.sure(start, seat, NODES)
        mine = W.winning(start, seat, 60000)
        row.update(sure=got or mine, n=n, far=round(x, 1), by=[bool(got), bool(mine)])
        if not won:
            gone = lambda f: X.doomed(f, seat, 6000) or X.mine_doomed(W, f, seat, 40000) and ['by mine']
            dead = gone(end)
            idle = start.copy(); C.apply(idle, ('end',))
            row.update(dead=dead, idle=bool(gone(idle)))
            if dead:
                row['stop'] = X.stop(start, seat, 4000)
                if not row['stop']:
                    sh = W.Shelter(seat, 60000, W.unseen_orders(start, seat), 20000).lines([W.blind(start, seat)], 1)
                    if sh is not None and len(sh): row['stop'] = sh[0] + [[['end']]]; row['mine'] = True
        out.append(row)
    for k, m in enumerate(r['moves']):
        if f.phase == 'main' and f.ask is None and (start is None or start.turn != f.turn): start, at = f.copy(), k
        was = f.turn
        C.apply(f, fz(m))
        if start is not None and (f.winner is not None or f.turn != was): 
            # an attack may be decided by the other seat's own block: still this turn
            close(f, k + 1)
    return out, time.time() - t0

if __name__ == '__main__':
    lines = open(sys.argv[2]).read().splitlines()
    n = 0
    with mp.Pool(int(sys.argv[4]), maxtasksperchild=5) as p, open(sys.argv[3], 'w') as fo:
        for rows, t in p.imap_unordered(one, lines):
            n += 1
            for x in rows: fo.write(json.dumps(x) + '\n')
            fo.flush(); print(n, len(rows), f'{t:.0f}s', 'sure', sum(bool(x['sure']) for x in rows), 'missed', sum(bool(x['sure']) and not x['won'] for x in rows), 'dead&stop', sum(bool(x.get('stop')) for x in rows), flush=True)
