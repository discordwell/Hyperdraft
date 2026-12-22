"""judge.py IN procs bot.py[:kw=..] ... : of the losses that could have been lived through, how many each bot lives through."""
import sys; sys.path.insert(0, "/tmp/mcm")
import blunder as X, pickle, random, importlib.util, multiprocessing as mp, time
from dataclasses import replace
def load(spec):
    path, _, kw = spec.partition(":")
    sp = importlib.util.spec_from_file_location("b" + str(abs(hash(path))), path); m = importlib.util.module_from_spec(sp); sys.modules[sp.name] = m; sp.loader.exec_module(m)
    lv = m.LEVELS["hard"]
    if kw: lv = replace(lv, **{k: int(v) for k, v in (x.split("=") for x in kw.split(","))})
    return m, lv
def one(a):
    spec, (d, seed, lost, w, cause, best, line), rep = a
    m, lv = load(spec); t = time.process_time()
    l = m.plan(w, lost, lv, random.Random(seed + rep)); t = time.process_time() - t
    return spec, X.lives(X.B, w, lost, l, [seed * 1000 + i for i in range(8)]) or 0, t
if __name__ == "__main__":
    recs = [r for f in sys.argv[1].split(",") for r in pickle.load(open(f, "rb")) if r[5] >= .75]
    ref = [X.lives(X.B, r[3], r[2], r[6], [r[1] * 1000 + i for i in range(8)]) for r in recs]
    print(len(recs), "positions; the wide search lives in", sum(ref) / len(ref))
    with mp.Pool(int(sys.argv[2])) as p:
        res = p.map(one, [(s, r, k) for s in sys.argv[3:] for r in recs for k in range(4)], 1)
    for s in sys.argv[3:]:
        v = [x for x in res if x[0] == s]
        print(s, "lives in", round(sum(x[1] for x in v) / len(v), 3), "seconds a turn", round(sum(x[2] for x in v) / len(v), 2))
