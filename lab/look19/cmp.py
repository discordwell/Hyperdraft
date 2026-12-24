import json
a,b=[json.load(open(f"{v}.json")) for v in("old","new")]
print(len(a),len(b),a["#paths"])
T=lambda v:v[:4] if isinstance(v,list) and len(v)==5 else v
n=0
for k in b:
    if T(a.get(k,[]))!=T(b[k]):
        n+=1
        print("*",k,"\n   old",str(a.get(k))[:330],"\n   new",str(b[k])[:330])
print("differ",n)
print("still >=500 in new:",[ (k,b[k][0]) for k in b if b[k] and isinstance(b[k],list) and (b[k][0]=="THROWS" or (isinstance(b[k][0],int) and b[k][0]>=500 and "first" not in k))])
print([ (k,b[k][2],b[k][4]) for k in b if k.startswith(("big","many"))]); print("429",b["429"]); print([(k,v) for k,v in b.items() if k.startswith("first")])
