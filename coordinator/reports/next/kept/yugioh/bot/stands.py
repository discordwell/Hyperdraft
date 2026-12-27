"""stands.py TREE N K [SEED0]: N matches of the tree's Hard with itself. Every monster that Hard itself brought up into attack this turn (summoned,
turned up or turned to attack), that did not strike, that may not lie down any more, and through which 500 or more comes that lying would keep out.
For each: the position it was brought up in, and that move, the same one laid face-down, and ending the turn, played on by Hard to the end K times."""
import sys, random, collections, math, time
T = sys.argv[1]; N = int(sys.argv[2]); K = int(sys.argv[3]); S0 = int(sys.argv[4]) if len(sys.argv) > 4 else 41000
sys.path.insert(0, T); sys.path.insert(1, "~/lab/ygo15/bot"); sys.argv = ["x", T]
from multiprocessing import Pool
import match as M, truth
from src.engine.yugioh_strike import strike
Y, bot = M.Y, M.new
def through(d, s, cid):
    m = d.mon(cid); then = d.copy(); low = then.mon(cid); low.pos = Y.DEF
    safe = not any(Y.clash_of(then, f, low).target_falls and not Y.clash_of(d, f, m).target_falls for f in d.up(1 - s))
    return strike(d, 1 - s, s) - strike(then, 1 - s, s), safe
def one(j):
    a, b, seed = j; d = M.deal(a, b, seed); rs = [random.Random(seed * 2 + s) for s in (0, 1)]; n = 0; out = []; ends = 0; came = {}; ups = collections.Counter()
    while d.over is None and d.turn < 150 and n < 3000:
        s = d.ask.seat; ls = d.ask.moves if d.ask.moves is not None else Y.moves(d)
        m = ls[0] if len(ls) == 1 else bot.think(d.copy(), s, rs[s], bot.HARD)
        if s == d.active and d.ask.kind == "main":
            if m[0] in ("flip", "summon") or m[0] == "turn" and d.mon(m[1]).pos != Y.ATK: came[m[1]] = (d.turn, d.copy(), m, d.name[m[1]]); ups[m[0]] += 1
            if m[0] == "end":
                ends += 1
                for x in d.up(s):
                    if x.pos == Y.ATK and x.id in came and came[x.id][0] == d.turn and not x.hits:
                        lost, safe = through(d, s, x.id)
                        if lost >= 500: out.append((a, b, seed, s, came[x.id], x.card.name, Y.attack_of(d, x), lost, safe, "slain" in x.card.on, len(d.backs(s)), d.lp[s], [(f.card.name, Y.attack_of(d, f)) for f in d.up(1 - s)]))
        Y.take(d, m); n += 1
    return ends, ups, out
if __name__ == "__main__":
    t0 = time.time(); D = M.D; pairs = [(a, b) for a in D for b in D]; ends = 0; ups = collections.Counter(); xs = []
    with Pool(8) as p:
        for e, u, o in p.imap_unordered(one, [(*pairs[i % 25], S0 + i) for i in range(N)]): ends += e; ups += u; xs += o
        print(N, "matches", ends, "ends", dict(ups), "stand open:", len(xs), collections.Counter((x[4][2][0], x[8]) for x in xs), f"{time.time()-t0:.0f} s", flush=True)
        opts = []
        for x in xs:
            _, d, m, name = x[4]; ms = Y.moves(d); alt = [m, bot.END] + [q for q in ms if q[0] == "set" and q[1] == m[1] and q[2] == m[2]]
            opts.append([q for q in alt if q in ms])
        vals = p.imap(truth.one, [(x[4][1], x[3], q, k) for x, o in zip(xs, opts) for k in range(K) for q in o], 4)
        sums = collections.defaultdict(list)
        for x, o in zip(xs, opts):
            v = collections.defaultdict(list)
            for k in range(K):
                for q in o: v[q].append(next(vals)[1])
            a, b, seed, s, (turn, d, m, name), _, atk, lost, safe, slain, backs, life, foes = x
            line = f"{a}-{b} {seed} T{turn} {m[0]} {name} {atk} life {life} loses {lost}{'' if safe else ' (falls only lying)'}{' slain' if slain else ''} backs {backs} against {foes}:"
            for q in o:
                line += f" {q[0]} {100*sum(v[q])/max(K,1):.0f}"
                if q != m and K: z = [i - j for i, j in zip(v[q], v[m])]; mean = sum(z) / K; line += f"({100*mean:+.0f})"; sums[m[0], q[0], safe, slain].append(mean)
            print(line, flush=True)
        for k, z in sums.items(): n = len(z); mean = sum(z) / n; print(k, n, f"{100*mean:+.1f} +-{196*(sum((q-mean)**2 for q in z)/n)**.5/n**.5:.1f}")
        print(f"{time.time()-t0:.0f} s")
