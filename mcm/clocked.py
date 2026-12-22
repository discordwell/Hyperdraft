import sys; sys.path.insert(0, "/tmp/mcm")
import blunder as X, judge as J, pickle, random, time
C = X.C
recs = [r for f in sys.argv[1].split(",") for r in pickle.load(open(f, "rb")) if r[5] >= .75][:14]
for spec in sys.argv[3:]:
    m, lv = J.load(spec); live = 0; out = []
    calls = [0]; was = m.answer
    def counted(w): calls[0] += 1; was(w)
    m.answer = counted
    for r in recs:
        d, seed, lost, w, cause, best, line = r
        t0 = time.perf_counter(); calls[0] = 0; tb = []
        spent = lambda: (time.perf_counter() - t0) / m.SECONDS["hard"]
        l = m.plan(w, lost, lv, random.Random(seed), spent)
        v = X.lives(X.B, w, lost, l, [seed * 1000 + i for i in range(8)]) or 0
        live += v; out.append((calls[0], round(time.perf_counter() - t0, 1), v))
    print(spec, live / len(recs), out)
