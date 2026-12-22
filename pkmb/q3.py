import sys; sys.path.insert(0,'/tmp/pkmb')
from q import *
M=load(sys.argv[1])
b=defaultdict(lambda: defaultdict(list)); P=defaultdict(Counter); G=defaultdict(Counter); boss=defaultdict(Counter); why=Counter(); early=Counter()
sac=defaultdict(list); energy=defaultdict(lambda: defaultdict(list)); one=defaultdict(list); lead=defaultdict(lambda: defaultdict(list))
small=defaultdict(list); io=defaultdict(list); us=defaultdict(list)
for m in M: why[m["why"]]+=1
for m,s,a,f,w in sides(M):
    T=turns(m,s); e2=0; pr=[6,6]
    for t in T:
        if t["who"]!=s: 
            continue
        mine,th=t["prizes"][s],t["prizes"][1-s]
        got=any(e[0]=="energy" and e[1]==s for e in t["ev"])
        if t["n"]<=3: e2+=got
        if t["n"]>1 and len(t["mine"])==1: one[a].append(w)
        for e in t["ev"]:
            if e[0]=="pick" and e[1]==s: P[a,e[2]][e[3]]+=1; 
            if e[0]=="ability" and e[1]==s and e[2] in("Dusknoir","Dusclops"): sac[f"{e[2]} when they need {min(th,3)}"].append(w)
            if e[0]=="play" and e[1]==s and e[2]=="Iono": io["ahead" if mine<th else "even" if mine==th else "behind", min(th,3)].append(w)
            if e[0]=="play" and e[1]==s and e[2]=="Unfair Stamp": us["ahead" if mine<th else "even" if mine==th else "behind", min(th,3)].append(w)
        if t["n"]==4: lead[a]["ahead" if mine<th else "even" if mine==th else "behind"].append(w)
    n=sum(1 for t in T if t["who"]==s)
    if n>=3: energy[a][e2].append(w)
print(why)
print("one Pokémon at the start of a later own turn:",{a:rate(v) for a,v in one.items()})
for a in energy: print(a,"turns with an Energy attached out of the first three:",{k:rate(v) for k,v in sorted(energy[a].items())})
for a in lead: print(a,"Prize cards at own turn 4:",{k:rate(v) for k,v in lead[a].items()})
print("sacrifice",{k:rate(v) for k,v in sorted(sac.items())})
print("Iono",{str(k):rate(v) for k,v in sorted(io.items())}); print("Stamp",{str(k):rate(v) for k,v in sorted(us.items())})
for k in sorted(P):
    n=sum(P[k].values())
    if n>400 and not k[1].startswith("opening"): print(k,n," ".join(f"{c} {100*x/n:.0f};" for c,x in P[k].most_common(7)))
