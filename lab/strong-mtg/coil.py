import json,glob,re,collections
R='$LEAD/reports/strong/series-mtg/'
won={}
for l in open(R+'series.jsonl'):
    r=json.loads(l)
    if r["seed"]>=300: won[r["match"]]=r
C=collections.Counter()
for f in sorted(glob.glob(R+'*.jsonl')):
    m=f.split("-")[-1].split(".")[0]
    if m not in won: continue
    seen=collections.Counter()
    for l in open(f):
        try:l=json.loads(l)
        except Exception: continue
        if l["type"]!="user": continue
        c=l["message"]["content"][0]; c=c.get("content","") if isinstance(c,dict) else c
        t=c if isinstance(c,str) else "\n".join(x.get("text","") for x in c)
        for line in t.splitlines():
            if re.search("Coil and Catch|Harvester of Misery:|Discard this|discard Harvester",line) : seen[line.strip()[:170]]+=1
    if seen:
        print(won[m]["seed"],won[m]["deck"][:10],won[m]["foe"][:10],"won" if won[m]["won"] else "lost")
        for k,n in seen.most_common(7): print("    ",n,k)
