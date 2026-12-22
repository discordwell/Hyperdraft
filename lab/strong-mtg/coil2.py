import json,glob,re
R='$LEAD/reports/strong/series-mtg/'
won={}
for l in open(R+'series.jsonl'):
    r=json.loads(l)
    if r["seed"]>=300: won[r["match"]]=r
for f in sorted(glob.glob(R+'*.jsonl')):
    m=f.split("-")[-1].split(".")[0]
    if m not in won: continue
    out=[]
    for l in open(f):
        try:l=json.loads(l)
        except Exception: continue
        cs=l.get("message",{}).get("content",[])
        if l["type"]=="assistant":
            for c in cs:
                if c.get("type")=="tool_use": last=json.dumps(c["input"])[:200]
        if l["type"]!="user": continue
        c=cs[0]; c=c.get("content","") if isinstance(c,dict) else c
        t=c if isinstance(c,str) else "\n".join(x.get("text","") for x in c)
        turn=(re.search(r"[Tt]urn (\d+)",t) or [0,"?"])[1]
        # done by either side
        for line in t.splitlines():
            if re.search(r"(You|They): .*(Marang River Regent: Coil and Catch|Harvester of Misery on )",line): out.append((turn,line.strip()[:230]))
    if out:
        print(won[m]["seed"],won[m]["deck"][:10],won[m]["foe"][:10],"won" if won[m]["won"] else "lost")
        for o in out: print("    T",*o)
