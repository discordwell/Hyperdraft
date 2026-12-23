"""series.py FILE...   The dearest decisions of measure.py's matches, and those made again with the table's clock."""
import json, sys
for file in sys.argv[1:]:
    rows = [json.loads(x) for x in open(file)]
    done = [x for x in rows if "match" in x]
    print("==", file.split("/")[-1], len(done), "matches", sum(x["decisions"] for x in done), "decisions; died or broke:", [x for x in rows if "died" in x or "broke" in x][:4])
    for i, by in enumerate(("by_s", "by_mb", "by_copies")):
        print("  free", by, sorted([(t[0], t[1], t[2], t[3], t[4], x["match"]["k"]) for x in done for t in x[by]], key=lambda t: -t[i])[:4])
    again = [x for x in rows if "again" in x]
    for by in ("s", "mb", "copies"):
        print("  clock by", by, len(again), [(x["clocked"]["s"], x["clocked"]["mb"], x["clocked"]["copies"], x["level"], x["kind"], x["again"]["k"]) for x in sorted(again, key=lambda x: -x["clocked"][by])[:10 if by == "s" else 3]])
    print("  errors", [x["error"] for x in rows if x.get("error")][:3])
