"""replay.py MATCHES NAME SPEC... [--tries 2]: the turns of NAME.win.jsonl and NAME.death.jsonl played again from their start by each bot."""
import argparse, json, multiprocessing as mp, os, sys, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), 'scripts')); sys.path.insert(0, '/tmp/pksure')
argv, sys.argv = sys.argv[1:], sys.argv[:1]
import pokemon_lab as L
from judge import start, names
from death import threat, passed
from src.engine import pokemon_core as C
def turn(g0, spec, seed):
    g = g0.copied(); me, t = g.mover, g.turn
    bots = [L.maker(spec)(seed)(L.SEATS[me]), L.maker('hard:deals=0,win=0,safe=0')(seed + 1)(L.SEATS[1 - me])]
    ms, g1, did = [], None, []
    while not g.over and g.turn == t:
        who = C.mover(g)
        b = bots[0 if who == me else 1]
        a = time.perf_counter(); mv = b.move(g); a = time.perf_counter() - a
        if who == me: ms.append(1000 * a); did.append(mv)
        C.make(g, mv)
        if who == me: g1 = g.copied()
    return g, g1, ms, did
def work(ask, k, jobs, q):
    M = {m['i']: m for m in map(json.loads, open(ask.inp))}
    for kind, i, at in jobs[k::ask.procs]:
        m = M[i]; g = start(m)
        for mv in m['moves'][:at]: C.make(g, tuple(mv.split('|')))
        me = g.mover
        for spec in ask.specs:
            for n in range(ask.tries):
                end, g1, ms, did = turn(g, spec, 1000 * n + at)
                won = end.over and end.winner == me
                ok = won if kind == 'win' else won or threat(g1, me) is False
                q.put(dict(kind=kind, i=i, at=at, spec=spec, n=n, ok=bool(ok), ms=[round(x, 1) for x in ms], did=['|'.join(x) for x in did]))
    q.put(None)
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('inp'); p.add_argument('name'); p.add_argument('specs', nargs='+'); p.add_argument('--tries', type=int, default=2); p.add_argument('--procs', type=int, default=3)
    p.add_argument('--out', default='/tmp/pksure/out/replay.jsonl'); p.add_argument('--only', default='')
    ask = p.parse_args(argv); d = '/tmp/pksure/out/' + ask.name
    jobs = [('win', r['i'], r['at']) for r in map(json.loads, open(d + '.win.jsonl')) if r['sure'] == 'win']
    jobs += [('death', r['i'], r['at']) for r in map(json.loads, open(d + '.death.jsonl')) if 'saved' in (r.get('save'), r.get('late'))]
    if ask.only: jobs = [j for j in jobs if j[0] == ask.only]
    q = mp.Queue(); ws = [mp.Process(target=work, args=(ask, k, jobs, q)) for k in range(ask.procs)]; [w.start() for w in ws]
    R, done = [], 0
    while done < ask.procs:
        r = q.get()
        if r is None: done += 1
        else: R.append(r)
    with open(ask.out, 'w') as f: [f.write(json.dumps(r) + '\n') for r in R]
    for spec in ask.specs:
        for kind in ('win', 'death'):
            G = [r for r in R if r['spec'] == spec and r['kind'] == kind]
            if G:
                T = sorted(x for r in G for x in r['ms']); S = sorted(sum(r['ms']) for r in G)
                print(f"{spec:28}{kind:6} {sum(r['ok'] for r in G)} of {len(G)}   ms a move: p50 {T[len(T)//2]:.0f} p99 {T[int(.99*len(T))]:.0f} max {T[-1]:.0f}; a turn: p50 {S[len(S)//2]:.0f} p99 {S[int(.99*len(S))]:.0f}")
                bad = sorted({(r['i'], r['at']) for r in G if not r['ok']}); print('     missed:', *[f'{i}:{a}' for i, a in bad][:40])
