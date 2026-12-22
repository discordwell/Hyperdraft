"""dec.py GENDIR every: how long the first decision of every so-many-th turn takes (OLD=1 the old bot), at the table's clock"""
import sys
gen,every=sys.argv[1],int(sys.argv[2]); sys.argv=['x']
from judge import *
import glob
rows=[]; n=0
for m in sorted((m for f in glob.glob(gen+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))),key=lambda m:m["k"]):
    for T,s,i in m["turns"]:
        n+=1
        if n%every: continue
        w=again(m,i); seat=w.seats[s]; b=bot(seat,"hard",1,True); pass
        from src.ai.mtg.port import PORT
        d=PORT.decision(w.g); t=time.perf_counter()
        with counted(Counter(1<<25)): a=b.decide(w.g,d,PORT)
        rows.append((time.perf_counter()-t,m["k"],T,a.label[:40]))
q=lambda x,p: sorted(x)[min(len(x)-1,int(len(x)*p))]; x=[r[0] for r in rows]
print(len(x),"median",round(q(x,.5),3),"p90",round(q(x,.9),3),"p99",round(q(x,.99),3),"sum",round(sum(x),1),"slowest",[(round(a,2),k,T) for a,k,T,_ in sorted(rows)[-6:]])
