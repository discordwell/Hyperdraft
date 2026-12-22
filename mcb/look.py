import json,sys,collections
R=[json.loads(l) for l in open(sys.argv[1])]; name,deck=sys.argv[2],sys.argv[3]
a=collections.defaultdict(list)
for r in R:
    for i in (0,1):
        if r["d"][i]!=deck: continue
        x=0.5 if r["over"] in (None,2) else float(r["over"]==i)
        h=[c for c in r["cards"] if c[1]==i and c[0]==name]
        a["opening hand" if any(c[2]==0 for c in h) else "drawn later" if h else "never"].append(x)
        p=[c[3] for c in h if c[3] is not None]
        if p: a["first played by turn 3" if min(p)<4 else "played later"].append(x)
for k,v in a.items(): print(name,k,len(v),round(sum(v)/len(v),2))
