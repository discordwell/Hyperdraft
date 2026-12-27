"""LAB=o3 python count.py IN OUT PROCS [NODES]   every turn of the matches in IN: a sure win at its start? won? dead at its end to what is in sight? could it have been stopped?"""
import base, sys, json, time, signal, multiprocessing as mp
from base import *
from src.ai.clankers import exact as X
N = int(sys.argv[4]) if len(sys.argv) > 4 else 60000
class Slow(BaseException): pass
def ring(*_): raise Slow()
def within(sec, f):
    signal.signal(signal.SIGALRM, ring); signal.alarm(sec)
    try: return f()
    except Slow: return 'slow'
    finally: signal.alarm(0)
def turn(u):
    s = up(u['start']); me = u['seat']; e = X.Exact(me, N); t = time.time(); got = within(20, lambda: e.solve(X.sight(s, me))); e.short = e.short or got == 'slow'; got = None if got == 'slow' else got
    end = u['end']; won = end['phase'] == 'over' and end['winner'] == me
    r = dict(k=u['k'], turn=u['turn'], seat=me, decks=u['decks'], win=got, short=e.short, opened=e.opened, won=won, over=end['phase'] == 'over', t=round(time.time() - t, 2))
    if got is None and not won:
        t = time.time(); foe = X.Exact(1 - me, N)
        if end['phase'] == 'over': r['dead'] = ['at once']
        else: r['dead'] = within(20, lambda: foe.solve(X.sight(up(end), me))); r['dead_short'] = foe.short or r['dead'] == 'slow'; r['dead'] = None if r['dead'] == 'slow' else r['dead']
        p = X.sight(s, me)
        while (w := C.to_move(p)) and w[1] == 'choice': C.do(p, C.moves(p)[-1])   # doing nothing
        C.do(p, ('end',)); f2 = X.Exact(1 - me, N); r['idle'] = True if p.phase == 'over' else within(20, lambda: f2.solve(p)) not in (None, 'slow')
        if r['dead'] or r['idle']:
            st = X.Stop(me, 3000, 500); r['stop'] = within(40, lambda: st.find(X.sight(s, me))) if r['dead'] else ['taken']; r['stop_short'] = st.short or r['stop'] == 'slow'; r['stop'] = None if r['stop'] == 'slow' else r['stop']; r['tried'] = st.tried
        r['t2'] = round(time.time() - t, 2)
    return r
def one(line):
    return [turn(u) for u in json.loads(line)['turns']]
if __name__ == '__main__':
    t0 = time.time(); n = 0
    with mp.Pool(int(sys.argv[3]), maxtasksperchild=10) as pool, open(sys.argv[2], 'w') as f:
        for rs in pool.imap_unordered(one, open(sys.argv[1])):
            n += 1
            for r in rs: f.write(json.dumps(r) + '\n')
            f.flush()
            if n % 20 == 0: print(n, round(time.time() - t0), flush=True)
