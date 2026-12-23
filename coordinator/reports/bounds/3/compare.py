"""Two runs of measure.py, match by match: in how many the course changed, and the worst decision of each.  compare.py old.jsonl new.jsonl"""
import json, sys
def read(p): return {(r["x"], r["y"], r["seed"], str(r["levels"])): r for r in map(json.loads, open(p))}
a, b = read(sys.argv[1]), read(sys.argv[2])
both = [k for k in a if k in b]
def course(r): return (r["turns"], tuple(sorted((l, v["n"]) for l, v in r["by"].items())))
def top(r, f): return max(v[f] for v in r["by"].values())
print(len(both), "matches in both,", sum(bool(b[k]["err"]) for k in both), "errors now")
for k in both:
    if course(a[k]) != course(b[k]):
        print("changed", k[2], k[0][:24], k[1][:24], course(a[k]), course(b[k]), "copies", top(a[k], "top_copies"), "->", top(b[k], "top_copies"))
for f in ("top_cpu", "top_mb", "top_copies", "top_listing"):
    print(f, max(top(a[k], f) for k in both), "->", max(top(b[k], f) for k in both))
