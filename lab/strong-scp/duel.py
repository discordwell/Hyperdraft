"""duel.py A B PAIRS PROCS [SEED] [TREE]   every deal from both seats: how often A wins.
SPEC: hard[:tries=..,ahead=..,cheat=1,deck=1]   cheat: worlds are the true one (deck order too unless deck=1); no clock."""
import sys, time, random, itertools, math, multiprocessing as mp
A, B, N, P = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
SEED = int(sys.argv[5]) if len(sys.argv) > 5 else 1
TREE = sys.argv[6] if len(sys.argv) > 6 else '/tmp/strong-scp/tree'
sys.path.insert(0, TREE)

def player(spec, seat, rng):
    from src.ai.scp import bot
    from src.ai.scp.bot import Budget, choices, play_on
    name, _, rest = spec.partition(':')
    kv = dict(x.split('=') for x in rest.split(',') if x)
    if name in ('hard', 'regular') and not kv.get('cheat'):
        ah = kv.get('ahead')
        base = bot.LEVELS[name]
        b = Budget(int(kv.get('tries', base.tries)), (int(ah), int(ah)) if ah else base.ahead, 99, base.care)
        return lambda s: bot.think(s, seat, rng, b)[0]
    if name == 'hard':  # the cheat: same halving, in the true world
        tries, ahead = int(kv.get('tries', 4000)), int(kv.get('ahead', 2))
        def move(s):
            left = choices(s)
            if len(left) == 1: return left[0]
            sums = dict.fromkeys(left, 0.0); n = dict.fromkeys(left, 0)
            rounds = max(1, len(left).bit_length() - 1); each = max(1, tries // rounds); until = s.turn + 1 + ahead; order = left[:]
            while True:
                for _ in range(max(2, each // len(order))):
                    luck = rng.getrandbits(32)
                    for m in order:
                        w = s.clone()
                        if kv.get('deck'): 
                            w.rng = luck
                            for d in w.deck: random.Random(luck).shuffle(d)
                        w.do(m); v = play_on(w, random.Random(luck), until)
                        sums[m] += v if seat == 0 else 1 - v; n[m] += 1
                order.sort(key=lambda m: -sums[m] / n[m])
                if len(order) <= 2: return order[0]
                order = order[:(len(order) + 1) // 2]
        return move
    if name == 'guest':  # what `think` does: rules.lines + weigh
        from src.table.game import table_game
        from src.table.thinking import best, weigh
        rules = table_game('scp'); secs = float(kv.get('time', 0)); tries = int(kv.get('tries', 2000)); search = float(kv.get('search', 9))
        from src.ai.scp.port import Game, HAND
        who = ('guards', 'thieves')[seat]; queue = []
        def move(s):
            g = Game(s)
            ms = s.moves()
            if len(ms) == 1: queue.clear(); return ms[0]
            ids = {HAND.action(s, m).id: m for m in ms}
            while queue:
                w = queue.pop(0)
                if w in ids: return ids[w]
                queue.clear()
            sd = rng.getrandbits(30)
            if secs: f = best(rules, g, who, '', secs, sd)
            else: f = weigh(rules, g, who, rules.lines(g, who, '', search, sd), sd, tries=tries)
            line = f[0].line; queue[:] = [a.id for a in line[1:]]
            return ids[line[0].id]
        return move
    import importlib.util
    raise SystemExit('unknown ' + spec)

def one(job):
    pair, seed, swap = job
    from src.ai.scp import registry as R
    m = R.build_match(seed, *pair, lambda s: None, lambda s: None); s = m.game.site
    ps = [player((A, B)[(i + swap) % 2], i, random.Random(seed * 10 + i)) for i in (0, 1)]
    took = [0.0, 0.0]; n = [0, 0]
    while s.over is None:
        i = s.to_move()[0]; t = time.time(); mv = ps[i](s); dt = time.time() - t
        took[(i + swap) % 2] += dt; n[(i + swap) % 2] += 1; s.do(mv)
    return pair, swap, float(s.over[0] == (0 if not swap else 1)), took, n, s.turn, s.over[1]

if __name__ == '__main__':
    from src.ai.scp import registry as R
    pairs = R.pairings(); jobs = []
    for k in range(N):
        for sw in (0, 1): jobs.append((pairs[k % len(pairs)], SEED * 100000 + k, sw))
    t0 = time.time(); g = []; t = []; bydeck = {}; took = [0, 0]; n = [0, 0]; turns = 0; causes = {}
    with mp.get_context('fork').Pool(P) as pool:
        for i, (pair, sw, won, tk, nn, turn, cause) in enumerate(pool.imap_unordered(one, jobs)):
            (t if sw else g).append(won); bydeck.setdefault(pair[sw], []).append(won); turns += turn
            for j in (0, 1): took[j] += tk[j]; n[j] += nn[j]
            if (i + 1) % 60 == 0: print(i + 1, f"{100*sum(g+t)/len(g+t):.0f}%", f"{time.time()-t0:.0f}s", flush=True)
    a = g + t; p = sum(a) / len(a); f = lambda x: f"{100*sum(x)/max(1,len(x)):.0f}"
    print(f"{A} v {B}: {100*p:.1f}% of {len(a)} (+-{196*math.sqrt(p*(1-p)/len(a)):.0f}); as guards {f(g)}, as thieves {f(t)}; "
          f"{1000*took[0]/n[0]:.0f} v {1000*took[1]/n[1]:.0f} ms a move; {turns/len(a)/2:.1f} rounds; {time.time()-t0:.0f}s")
    print("  " + "; ".join(f"{d} {f(w)}" for d, w in sorted(bydeck.items())))
