"""again.py <game> <matches.jsonl> <out.jsonl> [how many]: the decisions that took the most seconds and the most memory in the matches without a clock,
each again in a process of its own, without and with the table's clock. The position is reached by the recorded moves."""
import json, os, sys
from common import game, limit, measured
name, src, out = sys.argv[1:4]
n = int(sys.argv[4]) if len(sys.argv) > 4 else 10
reg, core, port = game(name)
from src.ai.core.seeds import seed_for
from src.table.patience import Patience, on_the_clock
limit()
rows = [json.loads(l) for l in open(src)]
at = {}
for by in (2, 3):  # seconds, megabytes
    for e, r in sorted(((e, r) for r in rows for e in r["each"]), key=lambda x: -x[0][by])[:n]:
        at[r["seed"], e[0]] = (r, e)
for (seed, move), (r, e) in at.items():
    told = {"seed": seed, "move": move, "bot": e[1], "decks": r["decks"], "then": e[2:5]}
    for how in ("free", "clock"):
        rd, wr = os.pipe()
        pid = os.fork()
        if not pid:
            os.close(rd)
            try:
                match = reg.build_match(seed, *r["decks"], lambda s: None, lambda s: None)
                g, seats = match.game, list(match.bots)
                for id in r["moves"][:move]:
                    d = port.decision(g)
                    assert port.apply(g, next(a for a in port.legal(g, d) if a.id == id)).ok
                d = port.decision(g)
                bot = reg.BOTS[e[1]](seed_for(seed, "table bot", seats.index(d.seat)), r["decks"][seats.index(d.seat)])(d.seat)
                if how == "clock":
                    on_the_clock(bot, Patience(e[1]))
                m = measured(core, lambda: bot.decide(g, d, port))[1]
            except MemoryError:
                m = {"died": "memory"}
            except Exception as x:
                m = {"e": repr(x)[:300]}
            os.write(wr, json.dumps(m).encode())
            os._exit(0)
        os.close(wr)
        with os.fdopen(rd) as f:
            told[how] = json.loads(f.read() or '{"died": "?"}')
        os.waitpid(pid, 0)
    with open(out, "a") as f:
        f.write(json.dumps(told) + "\n")
    print(told, flush=True)
