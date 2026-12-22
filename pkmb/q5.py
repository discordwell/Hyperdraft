import sys; sys.path.insert(0,'/tmp/pkmb')
from q import *
M=load(sys.argv[1]); b=defaultdict(list); pd=defaultdict(Counter)
for m,s,a,f,w in sides(M):
    T=turns(m,s); n=0; used=[]
    for t in T:
        if t["who"]!=s: continue
        if t["n"]<=2: n+=any(e[0]=="energy" and e[1]==s for e in t["ev"])
        if a=="Dragapult" and any(e[0]=="attack" and e[1]==s and e[2]=="Phantom Dive" for e in t["ev"]):
            pd[f][sum(1 for e in t["ev"] if e[0]=="ko" and e[1]!=s)]+=1
    if a=="Charizard" and f=="Miraidon" and len(T)>5: b["Char v Mir energy by hand first two turns",n].append(w)
    if a=="Gardevoir": b["Gard: Bravery Charm played v "+f, any(e[0]=="play" and e[1]==s and e[2]=="Bravery Charm" for e in m["log"])].append(w)
for k in sorted(b,key=str): print(*k,rate(b[k]))
print({f:{k:round(100*v/sum(c.values())) for k,v in sorted(c.items())} for f,c in pd.items()})
