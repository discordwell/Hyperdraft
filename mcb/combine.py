import json,sys,collections
D=["builder","miner","raider","compleated","horrors"]; pr=collections.defaultdict(list); f=[0,0]; c=collections.Counter()
for p in sys.argv[1:]:
    for l in open(p):
        r=json.loads(l); a,b=r["d"]; x=.5 if r["over"] in (None,2) else float(r["over"]==0)
        if a==b: continue
        pr[a,b].append(x); pr[b,a].append(1-x); f[0]+=x; f[1]+=1; c[r["cause"]]+=1
print("n",f[1],"first",round(f[0]/f[1],3),dict(c))
for a in D: 
    al=[x for b in D for x in pr[a,b]]; print("%-11s %3.0f/%-4d"%(a,100*sum(al)/len(al),len(al))," ".join("   .   " if a==b else "%3.0f/%-3d"%(100*sum(pr[a,b])/max(1,len(pr[a,b])),len(pr[a,b])) for b in D))
