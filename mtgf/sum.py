import json,glob,collections,sys,re
pat=sys.argv[1] if len(sys.argv)>1 else "*"
N={"mono_red":"Red","golgari":"Golg","simic":"Simic","mono_green":"Green","izzet":"Izzet","7th_ub":"Dimir","azorius":"Azor","jeskai":"Jesk"}
sh=lambda x: next(v for k,v in N.items() if k in x)
rows=[]; bad=0
for f in glob.glob(f"/tmp/mtgf/out/{pat}.out"):
    for l in open(f):
        if l.startswith("{\"k\""): rows.append(json.loads(l))
        elif "CRASH" in l or "REFUSED" in l or "Error" in l: bad+=1; print(f[-12:],l[:200].strip())
by=collections.defaultdict(list)
for r in rows: by[tuple(sorted((r["A"],r["B"])))].append(r)
for k,rs in by.items():
    T=sorted(r["turns"] for r in rs); print(k,len(rs),"games; turns median",T[len(T)//2],"p10",T[len(T)//10],"p90",T[len(T)*9//10],"causes",dict(collections.Counter(r["by"] for r in rs)))
    if k[0]!=k[1]: print("  hard score",sum(r["score"] for r in rs),"/",len(rs))
    if k==("hard","hard"):
        W=collections.defaultdict(lambda:[0,0]); D=collections.defaultdict(lambda:[0,0]); first=0
        for r in rs:
            if r["win"] is None: continue
            a,b=sh(r["a"]),sh(r["b"]); w,l=((a,b),(b,a))[r["win"]]
            W[w,l][0]+=1; W[l,w][1]+=1; D[w][0]+=1; D[l][1]+=1; first+=r["win"]==0
        print("  first seat wins",first,len(rs)); names=sorted(D,key=lambda d:-D[d][0]/sum(D[d]))
        print("        "+" ".join(f"{n:>6}" for n in names))
        for n in names: print(f"  {n:6}"+" ".join(f"{W[n,m][0]:>3}-{W[n,m][1]:<2}" if n!=m else "   -  " for m in names),"  total",D[n])
        cast=collections.defaultdict(collections.Counter); n=collections.Counter()
        for r in rs:
            for d,c in zip((r["a"],r["b"]),r["casts"]): cast[sh(d)].update(c); n[sh(d)]+=1
        if "-c" in sys.argv:
            for d in cast: print(d,n[d],{k:round(v/n[d],2) for k,v in sorted(cast[d].items(),key=lambda x:x[1])[:14]})
