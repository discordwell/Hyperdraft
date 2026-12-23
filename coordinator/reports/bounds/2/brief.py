"""brief.py: again.py's lines from stdin, short."""
import ast, sys
for l in sys.stdin:
    r = ast.literal_eval(l)
    s = lambda m: f"{m['cpu']:.2f}s {m['mb']}MB {m['copies']}" if "cpu" in m else m
    print(r["seed"], r["move"], "/".join(r["decks"]), r["bot"], "| match", *r["then"], "| free", s(r["free"]), "| clock", s(r["clock"]))
