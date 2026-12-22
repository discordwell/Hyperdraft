"""paired.py IN SPEC SPEC [--seconds S]: every turn of the matches played by each bot one right after the other, in changing order: CPU ms of a decision and of a turn."""
import argparse, json, multiprocessing as mp, os, sys, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), 'scripts')); sys.path.insert(0, '/tmp/pksure')
argv, sys.argv = sys.argv[1:], sys.argv[:1]
import pokemon_lab as L
from judge import turns
from src.engine import pokemon_core as C
def one(g0, make, foe, seed):
    g = g0.copied(); me, t = g.mover, g.turn; b, f, ms = make(seed)(L.SEATS[me]), foe(seed + 1)(L.SEATS[1 - me]), []
    while not g.over and g.turn == t:
        who = C.mover(g)
        if who != me: C.make(g, f.move(g)); continue
        a = time.process_time(); mv = b.move(g); ms.append(1000 * (time.process_time() - a)); C.make(g, mv)
    return ms
def work(ask, k, q):
    M = [json.loads(l) for l in open(ask.inp)]; makers = [L.maker(s) for s in ask.specs]; foe = L.maker('hard:deals=0,win=0,safe=0'); until = time.time() + ask.seconds; n = 0
    for m in M[k::ask.procs]:
        for i, g in turns(m):
            if time.time() > until: break
            n += 1; r = [None, None]
            for j in ((0, 1) if n % 2 else (1, 0)): r[j] = one(g, makers[j], foe, i)
            q.put(r)
    q.put(None)
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('inp'); p.add_argument('specs', nargs=2); p.add_argument('--seconds', type=float, default=200); p.add_argument('--procs', type=int, default=3)
    ask = p.parse_args(argv); q = mp.Queue(); ws = [mp.Process(target=work, args=(ask, k, q)) for k in range(ask.procs)]; [w.start() for w in ws]
    R, done = [], 0
    while done < ask.procs:
        r = q.get(); done += r is None
        if r is not None: R.append(r)
    for j, s in enumerate(ask.specs):
        T = sorted(x for r in R for x in r[j]); S = sorted(sum(r[j]) for r in R)
        print(f"{s:30} {len(R)} turns, {len(T)} decisions: mean {sum(T)/len(T):.1f} p95 {T[int(.95*len(T))]:.0f} p99 {T[int(.99*len(T))]:.0f} p99.9 {T[int(.999*len(T))]:.0f} max {T[-1]:.0f} ms; a turn mean {sum(S)/len(S):.0f} p99 {S[int(.99*len(S))]:.0f} max {S[-1]:.0f} ms")
