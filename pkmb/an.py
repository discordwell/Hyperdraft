"""an.py FILES : for the guides"""
import json,sys,math
from collections import Counter,defaultdict
M=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
print(len(M),"matches")
decks=sorted({x for m in M for x in m["d"]})
def rate(v): n=len(v); return f"{100*sum(v)/n:.0f}({n})" if n else "-"
for D in decks:
    rows=[]
    for m in M:
        for s in (0,1):
            if m["d"][s]!=D: continue
            won=.5 if m["w"] is None else float(m["w"]==s)
            own=0; r={"won":won,"foe":m["d"][1-s],"first":m["first"]==s,"open":None,"start":None,"came":{}, "attack1":0,"hits":Counter(),"kos":Counter(),"took":[],"lone":0,"turns":m["turns"],"why":m["why"],"used":Counter(),"abil":Counter()}
            cur=None;last=None;mover=None
            for e in m["log"]:
                k=e[0]
                if k=="turn":
                    mover=e[2]
                    if e[2]==s:
                        own+=1
                        mine=e[4]; hand=e[3]
                        if own==1: r["open"]=set(hand)|{x[0] for x in mine}; r["start"]=mine[0][0]; r["nb"]=len(mine)
                        if len(mine)==1: r["lone"]=own
                    else: mine=e[5]
                    for x in mine: r["came"].setdefault(x[0],own)
                    r["pz"]=e[6][s]; r["fpz"]=e[6][1-s]
                    if own==4 and e[2]==s: r["at4"]=(e[6][s],e[6][1-s])
                elif k=="attack":
                    last=(e[1],e[2])
                    if e[1]==s:
                        r["hits"][e[2]]+=1
                        if not r["attack1"] and e[2]!="Evolution": r["attack1"]=own
                elif k=="ko" and e[1]!=s and mover==s and last and last[0]==s: r["kos"][last[1]]+=1
                elif k in("play","evolve","bench") and e[1]==s: r["used"][e[2]]+=1
                elif k=="ability" and e[1]==s: r["abil"][e[2]]+=1
                if k in("evolve",) and e[1]==s: r["came"].setdefault(e[2],own)
            if r["open"] is not None: rows.append(r)
    base=[r["won"] for r in rows]
    print(f"\n#### {D}: wins {rate(base)}; first {rate([r['won'] for r in rows if r['first']])} second {rate([r['won'] for r in rows if not r['first']])}; turns {sum(r['turns'] for r in rows)/len(rows):.1f}")
    print(" v:", "; ".join(f"{f} {rate([r['won'] for r in rows if r['foe']==f])}" for f in decks if f!=D))
    c=Counter(x for r in rows for x in r["open"])
    d=sorted(((sum(r["won"] for r in rows if x in r["open"])/n - sum(r["won"] for r in rows if x not in r["open"])/max(1,len(rows)-n),x,n) for x,n in c.items() if n>40),reverse=True)
    print(" opening hand, points more with it:", "; ".join(f"{x} {100*v:+.0f}" for v,x,n in d))
    print(" start:", "; ".join(f"{x} {rate([r['won'] for r in rows if r['start']==x])}" for x,_ in Counter(r["start"] for r in rows).most_common(8)))
    print(" on the table at first turn:", "; ".join(f"{n}: {rate([r['won'] for r in rows if r['nb']==n])}" for n in range(1,5)))
    ks=[x for x,n in Counter(x for r in rows for x in r["came"]).most_common(40)]
    print(" came by own turn (2,3,4,later,never):")
    for x in ks:
        v=[r["came"].get(x,99) for r in rows]
        print("   ",x.ljust(24), " ".join(f"{t}:{rate([r['won'] for r,c in zip(rows,v) if (c<=2 if t=='2' else c==3 if t=='3' else c==4 if t=='4' else 5<=c<99 if t=='5+' else c==99)])}" for t in("2","3","4","5+","no")))
    print(" first attack on own turn:", "; ".join(f"{t}: {rate([r['won'] for r in rows if r['attack1']==t])}" for t in range(0,7)))
    print(" attacks a match / KOs:", "; ".join(f"{x} {sum(r['hits'][x] for r in rows)/len(rows):.2f}/{sum(r['kos'][x] for r in rows)/len(rows):.2f}" for x,_ in sum((r["hits"] for r in rows),Counter()).most_common()))
    print(" abilities:", "; ".join(f"{x} {n/len(rows):.2f}" for x,n in sum((r["abil"] for r in rows),Counter()).most_common()))
    print(" played:", "; ".join(f"{x} {n/len(rows):.2f}" for x,n in sum((r["used"] for r in rows),Counter()).most_common()))
    print(" lost by:", Counter(r["why"] for r in rows if r["won"]==0).most_common(), "short losses (<=6 turns)", sum(r["won"]==0 and r["turns"]<=6 for r in rows))
