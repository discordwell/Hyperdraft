"""match.py TREE loose N OUT      N matches of the tree's Hard against itself: every end of a turn that leaves something loose, as a pickle-free line (seed, decks, turn, what)
match.py TREE duel N [SEED0]      the tree's Hard (new) against yugioh_old's Hard, every pairing, both seats
match.py TREE decks N [old|new]   the five decks against each other, that Hard on both seats"""
import sys, json, random, time, itertools, math, collections, pickle
T = sys.argv[1]; sys.path.insert(0, T)
from multiprocessing import Pool
from src.ai.yugioh import bot as new, sense
from src.ai.yugioh_old import bot as old
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
D = list(DECKS)

def deal(a, b, seed): return Y.new_duel(((DECKS[a].main, DECKS[a].extra), (DECKS[b].main, DECKS[b].extra)), seed)

def loose(d, me):
    """What an end of the turn here leaves: monsters that would let less through lying down and may; an empty field with a monster that may be laid."""
    out = []; foe = sense.top_attack(d, 1 - me)
    ms = Y.moves(d)
    for m in ms:
        if m[0] == "turn" and d.mon(m[1]).pos == Y.ATK and Y.attack_of(d, d.mon(m[1])) < foe: out.append(("turn", d.name[m[1]], foe - Y.attack_of(d, d.mon(m[1]))))
    if not d.mons(me):
        got = sorted({d.name[m[1]] for m in ms if m[0] == "set" and d.card(m[1]).kind == Y.MONSTER and not m[2]})
        if got: out.append(("lay", got))
    return out

def one(job):
    a, b, seed, minds, watch = job
    d = deal(a, b, seed); rngs = [random.Random(seed * 2 + s) for s in (0, 1)]; n = 0; found = []; ends = 0; t = time.process_time(); dec = [0, 0]; cpu = [0.0, 0.0]
    while d.over is None and d.turn < 150 and n < 3000:
        s = d.ask.seat; ls = d.ask.moves if d.ask.moves is not None else Y.moves(d)
        if len(ls) == 1: m = ls[0]
        else:
            w = time.process_time(); B = minds[s]; m = B.think(d.copy(), s, rngs[s], B.HARD); dec[s] += 1; cpu[s] += time.process_time() - w
        if watch and m[0] == "end" and s == d.active:
            ends += 1; l = loose(d, s)
            if l: found.append((d.copy(), s, l))
        Y.take(d, m); n += 1
    return a, b, seed, None if d.over is None else d.over[0], found, ends, d.turn, dec, cpu

BOTS = {"new": new, "old": old}
def job(x): a, b, seed, names, watch = x; return (names, *one((a, b, seed, [BOTS[n] for n in names], watch)))
def wilson(w, n): return 100 * 1.96 * math.sqrt(max(w * (n - w), 1) / n) / n if n else 0

def gap(x):
    """An end that leaves something loose, and the best of what would have mended it: each as the last move of the turn, 400 times in the same worlds."""
    a, b, seed, d, s, l = x; r = random.Random(3); tidy = [m for m in new.worth_trying(d, s, Y.moves(d)) if m[0] == "turn" and d.mon(m[1]).pos == Y.ATK or m[0] == "set" and d.card(m[1]).kind == Y.MONSTER]
    if not tidy: return x, None
    tot = [0.0] * len(tidy); e = 0.0; sq = [0.0] * len(tidy)
    for _ in range(400):
        w = d.copy(); w.plain = True; Y.redeal(w, s, r, sense.guess); luck = r.getrandbits(60); v = new.play_on(w, s, new.END, luck, 3, True, True); e += v
        for i, m in enumerate(tidy): z = new.play_on(w, s, m, luck, 3, True, True) - v; tot[i] += z; sq[i] += z * z
    i = max(range(len(tidy)), key=lambda i: tot[i]); return x, (e / 400, tot[i] / 400, (sq[i] / 400) ** 0.5 / 20, tidy[i], [(d.name.get(m[1]), m[2], round(t / 400, 3)) for m, t in zip(tidy, tot)])

if __name__ == "__main__":
    what, N = sys.argv[2], int(sys.argv[3]); procs = 6
    pairs = [(a, b) for a in D for b in D]
    if what == "gaps":
        jobs = [(*pairs[i % 25], 7000 + i, ("new", "new"), True) for i in range(N)]
        with Pool(procs) as p:
            ends = [(r[1], r[2], r[3], d, s, l) for r in p.imap_unordered(job, jobs) for d, s, l in r[5]]
            for (a, b, seed, d, s, l), g in p.imap(gap, ends):
                print(a, b, seed, "turn", d.turn, "life", d.lp[s], d.lp[1-s], l, "| end %.3f, best tidy %+.3f +-%.3f %s" % (*g[:3], g[3]) if g else "", "| hand", [d.name[c] for c in d.hand[s]], "foe", [(m.card.name, m.pos) for m in d.mons(1-s)], "mine", [(m.card.name, m.pos) for m in d.mons(s)], "backs", len(d.backs(s)), len(d.backs(1-s)))
        sys.exit()
    if what == "loose":
        jobs = [(*pairs[i % 25], 7000 + i, (sys.argv[5] if len(sys.argv) > 5 else "old",) * 2, True) for i in range(N)]
    elif what == "duel":
        s0 = int(sys.argv[4]) if len(sys.argv) > 4 else 50000
        jobs = [(*pairs[i // 2 % 25], s0 + i // 2, ("new", "old") if i % 2 == 0 else ("old", "new"), True) for i in range(N)]
    else:
        who = sys.argv[4]; only = [set(x.split("-")) for x in sys.argv[5:]]; ps = [(a, b) for a in D for b in D if a != b and (not only or {a, b} in only)]
        jobs = [(*ps[i % len(ps)], (90000 if not only else 120000) + i, (who, who), False) for i in range(N)]
    t0 = time.time(); got = []
    with Pool(procs) as p:
        for r in p.imap_unordered(job, jobs): got.append(r)
    if what == "loose":
        pickle.dump([(r[1], r[2], r[3], [([f[0].turn, f[0].phase], f[1], f[2]) for f in r[5]]) for r in got], open(sys.argv[4], "wb"))
        print(f"{len(got)} matches, {sum(r[6] for r in got)} ends, {sum(len(r[5]) for r in got)} loose, {time.time()-t0:.0f} s")
        for r in got:
            for d, s, l in r[5]: print(r[1], r[2], r[3], "turn", d.turn, d.phase, "life", d.lp[s], d.lp[1-s], l, "hand", [d.name[c] for c in d.hand[s]], "foe", [(m.card.name, m.pos) for m in d.mons(1-s)], "mine", [(m.card.name, m.pos) for m in d.mons(s)], "backs", len(d.backs(s)))
    elif what == "duel":
        w = sum(r[4] is not None and r[0][r[4]] == "new" for r in got); n = sum(r[4] is not None for r in got)
        print(f"new won {w} of {n} = {100*w/max(n,1):.1f}% +-{wilson(w,n):.1f}  ({time.time()-t0:.0f} s)")
        for k in ("new", "old"):
            c = sum(r[9][r[0].index(k)] for r in got); q = sum(r[8][r[0].index(k)] for r in got); e = [l for r in got for d, s, ls in r[5] if r[0][s] == k for l in ls]
            print(f"  {k}: {1000*c/max(q,1):.0f} ms a decision; ends that leave: turn {sum(x[0]=='turn' for x in e)}, lay {sum(x[0]=='lay' for x in e)}")
        print("  turns", sum(r[7] for r in got) / len(got))
        for r in got:
            for d, s, l in r[5]:
                if r[0][s] == "new": print("   ", r[1], r[2], r[3], "turn", d.turn, d.phase, "life", d.lp[s], d.lp[1-s], l, "hand", [d.name[c] for c in d.hand[s]], "foe", [(m.card.name, m.pos) for m in d.mons(1-s)], "mine", [(m.card.name, m.pos) for m in d.mons(s)], "backs", len(d.backs(s)))
    else:
        tab = collections.defaultdict(lambda: [0, 0])
        for r in got:
            if r[4] is None: continue
            a, b = r[1], r[2]; k = tuple(sorted((a, b))); won = (a, b)[r[4]]; tab[k][0] += won == k[0]; tab[k][1] += 1
        for k, (w, n) in sorted(tab.items()): print(f"{k[0]:8} {k[1]:8} {100*w/n:5.1f}% of {n} +-{wilson(w,n):.0f}")
        print(f"{time.time()-t0:.0f} s, first won {sum(r[4]==0 for r in got)} of {len(got)}")
