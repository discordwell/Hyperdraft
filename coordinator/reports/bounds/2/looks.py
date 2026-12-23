"""looks.py <matches.jsonl> <how many>: the most positions one beam of Minecraft's Hard came to (``bot._lines``) in the recorded decisions with the
most copies. In a tree that is not compiled (BOUNDS_TREE)."""
import json, sys
from common import game
reg, core, port = game("minecraft")
from src.ai.core.seeds import seed_for
from src.ai.minecraft import bot as B
rows = [json.loads(l) for l in open(sys.argv[1])]
big = sorted(((e[4], r["seed"], e[0]) for r in rows for e in r["each"] if e[1] == "hard"), reverse=True)[:int(sys.argv[2])]
at = {r["seed"]: r for r in rows}
real, seen = B._lines, []


def counted(root, seat, width, spent):
    was = core.COPIES[0]
    out = real(root, seat, width, spent)
    seen.append((core.COPIES[0] - was, width))
    return out


B._lines = counted
for copies, seed, move in big:
    r = at[seed]
    match = reg.build_match(seed, *r["decks"], lambda s: None, lambda s: None)
    g, seats = match.game, list(match.bots)
    for id in r["moves"][:move]:
        d = port.decision(g)
        port.apply(g, next(a for a in port.legal(g, d) if a.id == id))
    d = port.decision(g)
    n = len(seen)
    reg.BOTS["hard"](seed_for(seed, "table bot", seats.index(d.seat)), r["decks"][seats.index(d.seat)])(d.seat).decide(g, d, port)
    print(seed, move, "/".join(r["decks"]), copies, "beams", seen[n:], flush=True)
print("most in one beam", max(seen))
