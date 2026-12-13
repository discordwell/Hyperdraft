import json, sys
for line in sys.stdin:
    if "{" not in line: print(line.rstrip()); continue
    tag, js = line.split(" {", 1)
    d = json.loads("{" + js)
    f, b = d["fights"], d.get("boss", {})
    print(f"{tag:38s} won {f['won']:5.1f}% lost {f['lost_in_won']} turns {f['turns_won']} bursts {f['bursts']} holds {f['holds']}/{f['heldhp']}hp cap {f['capped']} | boss {b.get("won")}% n={b.get("n")} | acts {d.get('acts','')}")
