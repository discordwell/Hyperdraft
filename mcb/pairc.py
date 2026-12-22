"""pairc.py deckA deckB files..: within the pairing, share won by A when a card (of either) was played, against the pairing's share."""
import json,sys,collections
A,B=sys.argv[1:3]; S=collections.defaultdict(list); base=[]; ca=collections.Counter(); T=collections.Counter()
for p in sys.argv[3:]:
    for l in open(p):
        r=json.loads(l)
        if set(r["d"])!={A,B}: continue
        i=r["d"].index(A); x=.5 if r["over"] in (None,2) else float(r["over"]==i); base.append(x); ca[r["cause"],x]+=1
        T["turn"]+=r["turn"]
        for b in r["beds"]: T["bed used by "+r["d"][b[0]]]+=1
        for c in {(c[0],c[1]) for c in r["cards"] if c[3] is not None}: S["A" if c[1]==i else "B",c[0]].append(x)
b=sum(base)/len(base); print(A,"wins",round(100*b),"of",len(base),dict(ca),{k:round(v/len(base),2) for k,v in T.items()})
for (s,c),v in sorted(S.items(),key=lambda kv:(kv[0][0],-sum(kv[1])/len(kv[1]))): print("  ",s,"%-32s %+4.0f /%d"%(c,100*(sum(v)/len(v)-b),len(v)))
