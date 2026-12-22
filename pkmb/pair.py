import sys; sys.path.insert(0,'/tmp/pkmb')
from q import *
M=load(sys.argv[1]); D=sorted({x for m in M for x in m["d"]})
P=defaultdict(list)
for m,s,a,b,w in sides(M):
    r={"w":w,"ko":Counter(),"koed":Counter(),"used":set(),"turns":m["turns"]}; mover=None; last=None; n=[0,0]; by={}
    for e in m["log"]:
        k=e[0]
        if k=="turn": mover=e[2]; n[e[2]]+=1
        elif k=="attack":
            last=e[2]
            if e[1]==s: r["used"].add("!"+e[2]); by.setdefault("!"+e[2],n[s])
        elif k=="ability": 
            if e[1]==s: r["used"].add("*"+e[2]); by.setdefault("*"+e[2],n[s]); 
            last="*"+e[2]
        elif k in("play","evolve","bench"):
            if e[1]==s: r["used"].add(e[2]); by.setdefault(e[2],n[s])
        elif k=="ko":
            v=e[2][-1] if e[2] else "?"
            if e[1]!=s and mover==s: r["ko"][(last,v)]+=1
            elif e[1]==s and mover!=s: r["koed"][(last,v)]+=1
    r["by"]=by; P[a,b].append(r)
for a in D:
    if len(sys.argv)>2 and a!=sys.argv[2]: continue
    for b in D:
        if a==b: continue
        R=P[a,b]; n=len(R); ws=[r["w"] for r in R]
        print(f"\n## {a} v {b}: {rate(ws)}; turns {sum(r['turns'] for r in R)/n:.1f}")
        A=Counter(); V=Counter(); K=Counter(); KV=Counter()
        for r in R:
            for (x,v),c in r["ko"].items(): A[x]+=c; V[v]+=c
            for (x,v),c in r["koed"].items(): K[x]+=c; KV[v]+=c
        print("  its KOs by:", "; ".join(f"{x} {c/n:.2f}" for x,c in A.most_common(6)), "| of:", "; ".join(f"{x} {c/n:.2f}" for x,c in V.most_common(8)))
        print("  loses by:", "; ".join(f"{x} {c/n:.2f}" for x,c in K.most_common(6)), "| :", "; ".join(f"{x} {c/n:.2f}" for x,c in KV.most_common(8)))
        U=Counter(x for r in R for x in r["used"]); z=[]
        for x,c in U.items():
            if .06*n<c<.94*n:
                p=sum(r["w"] for r in R if x in r["used"])/c; q=sum(r["w"] for r in R if x not in r["used"])/(n-c); z.append((100*(p-q),x,c/n))
        z.sort(reverse=True)
        print("  used (points more, share):", "; ".join(f"{x} {d:+.0f} ({c:.2f})" for d,x,c in z[:12]), " ... ", "; ".join(f"{x} {d:+.0f} ({c:.2f})" for d,x,c in z[-5:]))
