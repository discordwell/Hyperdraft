import json,sys
j=json.load(open(sys.argv[1]))
for p in ("water.","force.","hand."):
    print(p, ", ".join(f"{k[len(p):]} {v:.2f}" for k,v in sorted(j.items(), key=lambda x:-x[1]) if k.startswith(p)))
print("turn", j.get("turn"), {k:(v, j.get("me."+k)) for k,v in j.items() if not k.startswith(("water.","force.","hand.","me.","turn"))})
