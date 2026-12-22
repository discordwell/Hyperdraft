import sys; sys.path.insert(0,'/tmp/pkmb')
from q import *
M=load(sys.argv[1])
b=defaultdict(list); act=defaultdict(list); inf=Counter()
for m,s,a,f,w in sides(M):
    T=turns(m,s); seen=set()
    for i,t in enumerate(T):
        if t["who"]!=s:
            continue
        # their front when a Charizard ex evolves
        for j,e in enumerate(t["ev"]):
            if a=="Charizard" and f=="Miraidon" and e[0] in("evolve",) and e[1]==s and e[2]=="Charizard ex":
                inf[t["theirs"][0][0], sum(1 for x in t["ev"][j:] if x[0]=="ability" and x[1]==s and x[2]=="Charizard ex")]+=1
        if t["n"]==3 and a=="Chien-Pao": b[a,"Chien-Pao ex in front at own turn 3", t["mine"][0][0]=="Chien-Pao ex"].append(w)
        if f=="Miraidon" and t["n"]==3: b[a+" v Miraidon","Iron Thorns ex faces own turn 3", t["theirs"][0][0]=="Iron Thorns ex"].append(w)
        if a=="Miraidon" and t["n"]==2: 
            # at end of own turn 2 (their next turn) our front
            n=T[i+1] if i+1<len(T) else None
            if n: b["Miraidon v "+f,"in front after own turn 2", n["theirs"][0][0]].append(w)
        if a=="Gardevoir" and t["n"]==2:
            n=T[i+1] if i+1<len(T) else None
            if n: b["Gardevoir v "+f,"in front after own turn 2", n["theirs"][0][0]].append(w)
        if a=="Charizard" and t["n"]==2:
            n=T[i+1] if i+1<len(T) else None
            if n: b["Charizard v "+f,"in front after own turn 2", n["theirs"][0][0]].append(w)
print(inf.most_common(14))
for k in sorted(b,key=str):
    if len(b[k])>60: print(*k,rate(b[k]))
