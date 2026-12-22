"""calib2.py: told against won over the last series, each match counted once: mean over its positions, then over matches."""
import json,re,glob,statistics as S,math,random
R='$LEAD/reports/strong/series-mtg/'
won={}; seed={}
for l in open(R+'series.jsonl'):
    r=json.loads(l)
    if r["seed"]>=300: won[r["match"]]=r["won"]; seed[r["match"]]=(r["seed"],r["deck"],r["foe"],r["minutes"])
P={}
for f in glob.glob(R+'*.jsonl'):
    m=f.split("-")[-1].split(".")[0]
    if m not in won: continue
    said=[];tries=[]
    for l in open(f):
        try:l=json.loads(l)
        except Exception: continue
        if l["type"]!="user": continue
        c=l["message"]["content"][0]; c=c.get("content","") if isinstance(c,dict) else c
        t=c if isinstance(c,str) else "\n".join(x.get("text","") for x in c)
        a=re.search(r"1\. WINS (\d+)% of (\d+)",t)
        if a: said.append(int(a[1])); tries.append(int(a[2]))
    P[m]=(said,tries)
print(len(P),"matches; told, each match once:",round(S.mean(S.mean(s) for s,_ in P.values())),"won",round(100*S.mean(won[m] for m in P)))
for part,cut in (("first third",lambda s:s[:max(1,len(s)//3)]),("middle",lambda s:s[len(s)//3:max(len(s)//3+1,2*len(s)//3)]),("last",lambda s:s[2*len(s)//3:])):
    d=[S.mean(cut(s))-100*won[m] for m,(s,_) in P.items()]; print(part,"told",round(S.mean(S.mean(cut(s)) for s,_ in P.values())),"told minus won",round(S.mean(d)),"+-",round(2*S.stdev(d)/len(d)**.5))
for lo in range(0,100,10):
    w=[(sum(lo<=x<lo+10 for x in s)/len(s),won[m]) for m,(s,_) in P.items()]
    t=sum(a for a,_ in w)
    if t: print(lo,"won",round(100*sum(a*b for a,b in w)/t),"each match once, in",sum(a>0 for a,_ in w))
print("tries median",S.median([x for _,t in P.values() for x in t]))
for m,(s,_) in sorted(P.items(),key=lambda x:seed[x[0]]): 
    if not won[m]: print(seed[m][0],seed[m][1][:14],seed[m][2][:14],"positions",len(s),"told",s[:3],"...",s[-4:],seed[m][3])
