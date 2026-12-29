import json,math,glob
def pm(k,n): p=k/n if n else 0; return f"{100*p:.0f}±{196*math.sqrt(p*(1-p)/max(n,1)):.0f}({n})"
S={"hard theirs":["shots/even/proof2-h%d.jsonl"%i for i in(1,2,3)],"hard mine":["shots/recount/hard-new%d.jsonl"%i for i in(1,2)],"reg theirs":["shots/even/proof2-r%d.jsonl"%i for i in(1,2)],"reg mine":["shots/recount/reg-new.jsonl","shots/recount/reg-new2.jsonl"]}
for n,fs in S.items():
    m=[]
    for f in fs:
        for l in open(f):
            r=json.loads(l)
            if r.get("w") is None: continue
            s=int(r["b"]=="goat"); m.append((r["a"] if s else r["b"], r["w"]==s, r["turn"]))
    print("==",n,len(m))
    for foe in ("burn","warrior","monarch","dragon",None):
        v=[x for x in m if foe in (None,x[0])]
        print("  ",foe,"all",pm(sum(x[1] for x in v),len(v)),"|"," | ".join(f"{lo}-{hi} {pm(sum(x[1] for x in v if lo<=x[2]<=hi),sum(lo<=x[2]<=hi for x in v))}" for lo,hi in((1,11),(12,150),(12,15),(16,150))))
