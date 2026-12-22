"""log.py OUT SPEC SECONDS PROCS RUN : whole matches as compact lists of what happened, for the guides"""
import sys, json, time, io, contextlib, multiprocessing as mp
sys.path.insert(0,'.'); sys.path.insert(0,'scripts')
with contextlib.redirect_stdout(io.StringIO()):
    from pokemon_lab import maker
    from src.ai.pokemon import registry
    from src.ai.pokemon.port import SEATS
    from src.engine import pokemon_core as C
    from src.cards.pokemon.printed import decks as D
    from src.ai.core.seeds import seed_for
out, spec, seconds, procs, run = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
names = list(D.DECKS); pairs = [(a, b) for a in names for b in names if a != b]
def nm(g, c): return g.cards[c].name
def work(k):
    mk = maker(spec); until = time.time() + seconds; i = k
    with open(f"{out}.{k}", "w") as f:
        while time.time() < until:
            a, b = pairs[i % len(pairs)]; seed = seed_for(run, "log", i); i += procs
            g = registry.build_match(seed, a, b, lambda s: None, lambda s: None).game
            bots = [mk(seed + 1)(SEATS[0]), mk(seed + 2)(SEATS[1])]
            log = []; seen = 0; turn = -1
            while not g.over and g.turn < 100:
                me = C.mover(g)
                if g.phase != "setup" and g.turn != turn:
                    turn = g.turn
                    s = g.seats[me]
                    side = lambda s: [[nm(g, m.cards[-1]), len(m.energy), m.damage] for m in s.mons()]
                    log.append(["turn", turn, me, [nm(g, c) for c in s.hand], side(s), side(g.seats[1 - me]), [len(x.prizes) for x in g.seats], g.stadium_name(), [len(x.deck) for x in g.seats]])
                m = bots[me].move(g); asked = g.asked
                if asked is None:
                    if m[0] == "attack": log.append(["attack", me, g.attacks(g.seats[me].active)[int(m[1])].name, nm(g, g.seats[1 - me].active.cards[-1])])
                    elif m[0] == "ability": log.append(["ability", me, g.face(g.mon(m[1])).name])
                    elif m[0] in ("play", "bench", "evolve", "energy"): log.append([m[0], me, nm(g, m[1]), nm(g, g.mon(m[2]).cards[-1]) if len(m) > 2 and g.mon(m[2]) else None])
                    else: log.append([m[0], me])
                elif asked.where != "play" and m[0] == "pick" and m[1] in g.cards: log.append(["pick", me, asked.source or asked.kind, nm(g, m[1])])
                g.beats.clear() if hasattr(g.beats, "clear") else None
                C.make(g, m)
                for x in g.beats:
                    if x["do"] in ("ko", "prize"): log.append([x["do"], x.get("seat"), [nm(g, c) for c in x.get("cards", [])] if x["do"] == "ko" else x.get("n")])
            f.write(json.dumps({"d": [a, b], "w": g.winner, "first": g.first, "turns": g.turn, "why": g.cause, "log": log}) + "\n")
ps = [mp.Process(target=work, args=(k,)) for k in range(procs)]; [p.start() for p in ps]; [p.join() for p in ps]
