"""stats.py OUT POLICY SECONDS PROCS RUN : what opening cards, starts, speed and attacks mean for winning; policy only"""
import sys, json, time, random, io, contextlib, multiprocessing as mp
from collections import Counter
from pathlib import Path
sys.path.insert(0,'.'); sys.path.insert(0,'scripts')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry, policy as P
    from src.ai.pokemon.policy import Policy
    from src.ai.pokemon.think import options
    from src.engine import pokemon_core as C
    from src.cards.pokemon.printed import decks as D
    from src.ai.core.seeds import seed_for
out, pol, seconds, procs, run = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
names = list(D.DECKS); pairs = [(a, b) for a in names for b in names if a != b]
def work(k):
    policy = Policy(P.kept(Path(pol))); until = time.time() + seconds; i = k
    with open(f"{out}.{k}", "w") as f:
        while time.time() < until:
            a, b = pairs[i % len(pairs)]; seed = seed_for(run, "stats", i); i += procs
            g = registry.build_match(seed, a, b, lambda s: None, lambda s: None).game
            opening = [None, None]; start = [None, None]; came = [{}, {}]; struck = [Counter(), Counter()]; first_ko = [0, 0]; first_hit = [0, 0]; used = [Counter(), Counter()]; own = [0, 0]; turn = 0; prizes = [[], []]
            while not g.over and g.turn < 100:
                if g.phase != "setup" and g.turn != turn:
                    if turn == 0:
                        for s in (0, 1): start[s] = g.cards[g.seats[s].active.cards[0]].name
                    turn = g.turn; own[g.mover] += 1; prizes[0].append(len(g.seats[0].prizes)); prizes[1].append(len(g.seats[1].prizes))
                    if own[g.mover] == 1:
                        s = g.seats[g.mover]; opening[g.mover] = sorted({g.cards[c].name for c in s.hand} | {g.cards[c].name for m in s.mons() for c in m.cards})
                me = C.mover(g); moves = options(g); m = moves[0] if len(moves) == 1 else policy.best(g, me, moves)
                if m[0] == "attack": struck[me][g.attacks(g.seats[me].active)[int(m[1])].name] += 1; first_hit[me] = first_hit[me] or own[me]
                elif m[0] in ("play", "bench", "evolve"): used[me][g.cards[m[1]].name] += 1
                before = [len(s.prizes) for s in g.seats]
                C.make(g, m)
                for s in (0, 1):
                    if len(g.seats[s].prizes) < before[s] and not first_ko[s]: first_ko[s] = max(1, own[s])
                    for x in g.seats[s].mons():
                        n = g.cards[x.cards[-1]].name
                        if n not in came[s]: came[s][n] = own[s]
            f.write(json.dumps({"d": [a, b], "w": g.winner, "first": g.first, "turns": g.turn, "why": g.cause, "open": opening, "start": start, "came": came, "hit": first_hit, "ko": first_ko, "struck": struck, "used": used, "prizes": prizes}) + "\n")
ps = [mp.Process(target=work, args=(k,)) for k in range(procs)]; [p.start() for p in ps]; [p.join() for p in ps]
