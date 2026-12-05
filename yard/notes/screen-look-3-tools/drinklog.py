import json, sys
for tag in sys.argv[1:]:
    rows=[json.loads(l) for l in open(f"out/{tag}.jsonl")]
    print("##", tag)
    for r in rows:
        if r.get("drunkread"):
            print(f"t{r['turn']} drunk {r['drunk']} chip {r['chip'] and r['chip']['text']} | " + "; ".join(f"{h['name']}{' MISS' if h['miss'] else ''}{' DEAD'+str(h['dead']) if h['dead'] else ''}{' REFUSED' if h['refused'] else ''}" for h in r['hand']) + f" | spendable {r['spendable']}")
            dead = {h['uid'] for h in r['hand'] if h['dead'] and len(h['dead']) > 0}
            bad = dead & set(r['spendable'])
            if bad: print("   DEAD BUT SPENDABLE", bad)
        if "drinkplay" in r: print("   played", r["card"], r["miss"], r["before"], "->", r["after"])
        if "end" in r: print("END", r)
