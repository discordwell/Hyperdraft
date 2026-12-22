"""tune.py COUNT MATCHES PROCS NODES 'DEEP=.5,WIDE=2' ...   positions needed by the claimed wins, by variant"""
import base, sys, json, time
from base import *
import multiprocessing as mp
files = sys.argv[2]
def load():
    cnt = {}
    for x in map(json.loads, open(sys.argv[1])):
        if x['line']: cnt.setdefault(x['seed'], set()).add(x['turn'])
    return [(m, sorted(cnt[m['seed']])) for m in matches(files) if m['seed'] in cnt]
def one(a):
    (m, ts), spec, nodes = a; out = []
    for kv in filter(None, spec.split(',')):
        k, v = kv.split('='); setattr(W, k, type(getattr(W, k))(float(v)))
    for seat, t, start, did, before, end in turns(m):
        if t not in ts: continue
        c = time.process_time(); e = W.Eyes(start); w = e.winning(nodes)
        out.append((m['seed'], t, w is not None, e.looked, round(1000 * (time.process_time() - c))))
    return out
if __name__ == '__main__':
    J = load(); nodes = int(sys.argv[4]); base_ = {}
    with mp.Pool(int(sys.argv[3])) as p:
        for spec in sys.argv[5:]:
            r = [y for x in p.imap_unordered(one, [(j, spec, nodes) for j in J], 2) for y in x]
            got = sorted(x[3] for x in r if x[2])
            print(f"{spec:28} {len(got)} of {len(r)}; within " + ' '.join(f"{n}:{sum(g <= n for g in got)}" for n in (100, 300, 1000, 2000, 4000, 8000, 16000)) + f"; ms {sum(x[4] for x in r)}", flush=True)
