"""read.py FILE...   What the lines of full.py come to: for each kind the dearest, by seconds and by memory."""
import json, sys
from collections import defaultdict
got = defaultdict(list)
for file in sys.argv[1:]:
    for line in open(file):
        x = json.loads(line)
        got[file.split("/")[-1], x["what"]].append(x)
for (file, what), all_ in sorted(got.items()):
    bad = [x for x in all_ if "s" not in x]
    fine = [x for x in all_ if "s" in x]
    print(f"{file} {what}: {len(all_)}", "killed or broke:", [(x["k"], x.get("killed") or x["broke"][-120:]) for x in bad][:4])
    for by in ("s", "mb", "copies"):
        print("   ", by, [(x["k"], x["s"], x["mb"], x["copies"], x["moves"], x["deck"], (x["error"] or "")[-60:]) for x in sorted(fine, key=lambda x: -x[by])[:4]])
