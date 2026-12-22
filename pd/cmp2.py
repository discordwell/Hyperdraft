import json,glob,collections,math
def rd(p): return {r["k"]:r for f in glob.glob(p) for r in map(json.loads,open(f))}
o,n=rd("/tmp/pd/pairs2/old*.jsonl"),rd("/tmp/pd/pairs2/new*.jsonl"); ks=sorted(set(o)&set(n))
print(len(o),len(n),"both",len(ks),"illegal old",sum(r["bad"] for r in o.values()),"new",sum(r["bad"] for r in n.values()), "winner changed", sum(o[k]["won"]!=n[k]["won"] for k in ks), "moves changed", sum((o[k]["n"],o[k]["turn"])!=(n[k]["n"],n[k]["turn"]) for k in ks))
W=collections.defaultdict(lambda:[0,0,0,0,0])
for k in ks:
    for s in (0,1):
        d=o[k]["decks"][s]; w=W[d]; w[0]+=1; a,b=o[k]["won"]==s,n[k]["won"]==s; w[1]+=a; w[2]+=b; w[3]+=b and not a; w[4]+=a and not b
print("deck matches old% new% gained lost")
for d,(m,a,b,g,l) in sorted(W.items(), key=lambda e:e[1][1]-e[1][2]): print(d,m,round(100*a/m,1),round(100*b/m,1),g,l, "net %+.1f +-%.1f"%(100*(g-l)/m, 196*math.sqrt(max(1,g+l))/m))
