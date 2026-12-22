import sys; sys.path.insert(0,'/tmp/pkmb')
from q import *
M=load("/tmp/pkmb/lg/p/m.*")
def kos(victim):
    c=defaultdict(Counter)
    for m in M:
        last=None; mover=None
        for e in m["log"]:
            if e[0]=="turn": mover=e[2]; last=None
            elif e[0]=="attack": last=e[2]
            elif e[0]=="ability": last="*"+e[2]
            elif e[0]=="ko" and e[2] and e[2][-1]==victim and e[1]!=mover: c[m["d"][mover]][last]+=1
    for d in c: print(victim,"falls to",d,c[d].most_common(5))
for v in ("Mimikyu","Iron Thorns ex","Charizard ex","Gardevoir ex","Dragapult ex","Baxcalibur","Manaphy"): kos(v)
# arrival by own turn, win rate
def arrive(deck,card,foe=None):
    b=defaultdict(list)
    for m,s,a,f,w in sides(M):
        if a!=deck or (foe and f!=foe): continue
        n=0;t=99
        for e in m["log"]:
            if e[0]=="turn":
                if e[2]==s: n+=1
                if any(x[0]==card for x in (e[4] if e[2]==s else e[5])): t=n if e[2]!=s else n-1; break
        b[min(t,5) if t<99 else 99].append(w)
    print(deck,card,foe or "",{k:rate(b[k]) for k in sorted(b)})
arrive("Charizard","Charizard ex"); arrive("Chien-Pao","Baxcalibur"); arrive("Dragapult","Dragapult ex"); arrive("Festival","Dipplin"); arrive("Festival","Thwackey"); arrive("Gardevoir","Gardevoir ex"); arrive("Gardevoir","Kirlia"); arrive("Miraidon","Iron Thorns ex")
arrive("Charizard","Dusknoir","Gardevoir"); arrive("Charizard","Pidgeot ex")
# bench counts at end of own turn 1
for d in sorted({x for m in M for x in m["d"]}):
    b=defaultdict(list); lone=defaultdict(list)
    for m,s,a,f,w in sides(M):
        if a!=d: continue
        n=0
        for e in m["log"]:
            if e[0]=="turn":
                if e[2]==s: n+=1
                elif n==1: b[len(e[5])].append(w); break
    print(d,"Pokémon in play after the first turn:",{k:rate(b[k]) for k in sorted(b)})
