"""hands.py files.. : per deck, share won with a card in the opening hand less the deck's own share (seat i has 5 cards at turn 0)."""
import json,sys,collections
S=collections.defaultdict(list); base=collections.defaultdict(list); T=collections.defaultdict(list)
for p in sys.argv[1:]:
    for l in open(p):
        r=json.loads(l)
        for i in (0,1):
            d=r["d"][i]; x=.5 if r["over"] in (None,2) else float(r["over"]==i); base[d].append(x)
            for c in {c[0] for c in r["cards"] if c[1]==i and c[2]==0}: S[d,c].append(x)
            for c in {c[0]: c[3] for c in r["cards"] if c[1]==i and c[3] is not None and c[3]<6}: T[d,c].append(x)
for d in base:
    b=sum(base[d])/len(base[d]); print(d,len(base[d]),round(100*b))
    for (e,c),v in sorted(S.items(),key=lambda kv:-sum(kv[1])/len(kv[1])):
        if e==d: t=T[d,c]; print("   %-32s keep %+4.0f /%-4d  played in first three turns %+4.0f /%d"%(c,100*(sum(v)/len(v)-b),len(v),100*(sum(t)/max(1,len(t))-b) if t else 0,len(t)))
