"""play.py <game> <seed> <deck a> <deck b> <bot a> <bot b> <out.jsonl>: one match without a clock, every decision measured."""
import json, sys
from common import game, limit, measured

name, seed, da, db, ba, bb, out = sys.argv[1:8]
limit()
reg, core, port = game(name)
from src.ai.core.seeds import seed_for
seed = int(seed)
labels = (ba, bb)
makers = [reg.BOTS[b](seed_for(seed, "table bot", i), d) for i, (b, d) in enumerate(zip(labels, (da, db)))]
match = reg.build_match(seed, da, db, *makers)
g, seats = match.game, list(match.bots)
told = {"game": name, "seed": seed, "decks": [da, db], "bots": labels, "moves": [], "each": []}
try:
    while port.outcome(g) is None and len(told["moves"]) < reg.CAPS.decisions:
        d = port.decision(g)
        i = seats.index(d.seat)
        try:
            act, m = measured(core, lambda: match.bots[d.seat].decide(g, d, port))
        except MemoryError:
            told["died"] = "memory"
            break
        told["each"].append([len(told["moves"]), labels[i], m["cpu"], m["mb"], m["copies"], m["wall"], m["high"]])
        told["moves"].append(act.id)
        assert port.apply(g, act).ok
    o = port.outcome(g)
    told["end"] = None if o is None else [o.winner, o.cause, o.turns]
finally:
    with open(out, "a") as f:
        f.write(json.dumps(told) + "\n")
