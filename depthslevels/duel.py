"""duel.py FILE...: two bots, how often the first named wins, over all and by the fleet it had"""
import sys, json, collections
from math import sqrt
R = [json.loads(l) for f in sys.argv[1:] for l in open(f)]; R = [r for r in R if r["winner"] is not None and r["by"][0] != r["by"][1]]
sh = lambda w, n: f"{100*w/max(1,n):.0f} of {n} (+-{196*sqrt(max(w/max(1,n)*(1-w/max(1,n)), .05)/max(1,n)):.0f})"
a = sys.argv[0] and R[0]["by"][0]; names = sorted({x for r in R for x in r["by"]}, key=lambda x: ("hard" not in x, "judge" not in x, -len(x))); a = names[0]
w = collections.Counter(); n = collections.Counter()
for r in R:
    i = r["by"].index(a); d = r["decks"][i]; o = r["winner"] == i
    for k in ("all", d, d + " v " + r["decks"][1 - i]): w[k] += o; n[k] += 1
print(a, "v", [x for x in names if x != a], ":", sh(w["all"], n["all"])); print("  as " + "; ".join(f"{k} {sh(w[k], n[k])}" for k in sorted(n) if k != "all" and " v " not in k))
for x in names:
    q = [r["waits"][r["by"].index(x)] for r in R]; print("  wait", x, f"mean {sum(y[0] for y in q)/len(q):.3f} slowest {max(y[1] for y in q)}")
