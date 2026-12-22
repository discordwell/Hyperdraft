import sys; sys.path.insert(0,'/tmp/pkmb')
from q import *
M=load(sys.argv[1])
S=[]
for m,s,a,f,w in sides(M):
    T=turns(m,s); S.append((m,s,a,f,w,T))
def show(title,b): print(title,"|",", ".join(f"{k}: {rate(b[k])}" for k in sorted(b,key=str)))
def split(title,deck,key,foe=None):
    b=defaultdict(list)
    for m,s,a,f,w,T in S:
        if a==deck and (foe is None or f==foe):
            k=key(m,s,T)
            if k is not None: b[k].append(w)
    show(f"{deck}{' v '+foe if foe else ''}: {title}",b)
def inplay(card,n):
    def k(m,s,T):
        seen=False
        for t in T:
            if t["n"]>n and t["who"]==s: break
            mine=t["mine"] if t["who"]==s else t["theirs"]
            if any(x[0]==card for x in mine): seen=True
            if any(e[0] in("bench","evolve") and e[1]==s and e[2]==card for e in t["ev"]) : seen=True
        return f"{card} in play by own turn {n}" if seen else "not"
    return k
def did(kind,name):
    return lambda m,s,T: (f"{name} used" if any(e[0]==kind and e[1]==s and e[2]==name for e in m["log"]) else "not")
def foe_did(kind,name):
    return lambda m,s,T: (f"they use {name}" if any(e[0]==kind and e[1]==1-s and e[2]==name for e in m["log"]) else "not")
def start(m,s,T):
    for t in T: return (t["mine"] if t["who"]==s else t["theirs"])[0][0]
def startfirst(m,s,T): return ("first " if m["first"]==s else "second ")
def firsthit(m,s,T):
    for t in T:
        if t["who"]==s:
            for e in t["ev"]:
                if e[0]=="attack" and e[2]!="Evolution": return f"{'first' if m['first']==s else 'second'}, attack on own turn {min(t['n'],5)}"
def firstko(m,s,T):
    for t in T:
        for e in t["ev"]:
            if e[0]=="ko": return "takes the first Knock Out" if e[1]!=s else "loses the first"
def used(card): return lambda m,s,T: (f"{card} played" if any(e[0] in("play","bench","evolve") and e[1]==s and e[2]==card for e in m["log"]) else "not")
def front(card):
    """their Active or ours at the start of a turn"""
    def k(m,s,T): return f"{card} was in front" if any((t["mine"] if t["who"]==s else t["theirs"])[0][0]==card for t in T) else "not"
    return k
for d in sorted({a for _,_,a,_,_,_ in S}):
    split("start",d,start); split("first attack",d,firsthit); split("first KO",d,firstko); split("begins",d,startfirst)
print()
split("",'Charizard',did("ability","Dusknoir"),"Gardevoir"); split("",'Charizard',did("attack","Scorching Earth"),"Festival"); split("",'Charizard',front("Chi-Yu"),"Festival")
split("",'Charizard',front("Chi-Yu"),"Dragapult"); split("",'Charizard',did("ability","Pidgeot ex")); split("",'Charizard',did("ability","Dusknoir"))
split("",'Charizard',foe_did("attack","Moonlight Shuriken"),"Chien-Pao"); split("",'Charizard',foe_did("attack","Ghost Eye"),"Gardevoir"); split("",'Charizard',foe_did("attack","Volt Cyclone"),"Miraidon")
split("",'Charizard',used("Unfair Stamp")); split("",'Charizard',did("attack","Evolution"))
print()
split("",'Chien-Pao',did("attack","Moonlight Shuriken")); 
for f in ("Charizard","Dragapult","Festival","Gardevoir"): split("",'Chien-Pao',did("attack","Moonlight Shuriken"),f)
split("",'Chien-Pao',did("attack","Buster Tail"),"Gardevoir"); split("",'Chien-Pao',foe_did("attack","Ghost Eye"),"Gardevoir"); split("",'Chien-Pao',front("Baxcalibur"),"Gardevoir")
for f in ("Gardevoir","Festival","Dragapult"): split("their Manaphy",'Chien-Pao',lambda m,s,T: "Manaphy" if any(any(x[0]=="Manaphy" for x in (t["theirs"] if t["who"]==s else t["mine"])) for t in T if t["n"]<=3) else "no Manaphy",f)
split("",'Chien-Pao',foe_did("attack","Photon Blaster"),"Miraidon"); split("",'Chien-Pao',foe_did("attack","Volt Cyclone"),"Miraidon")
split("Frigibax after own first turn",'Chien-Pao',lambda m,s,T: next((min(3,sum(x[0]=="Frigibax" for x in (t["theirs"]))) for t in T if t["who"]!=s and t["n"]>=1 and any(u["who"]==s for u in T[:T.index(t)+1])),None))
print()
split("",'Dragapult',did("attack","Evolution")); split("Drakloak in play at own third turn",'Dragapult',lambda m,s,T: next((sum(x[0]=="Drakloak" for x in t["mine"]) for t in T if t["who"]==s and t["n"]==3),None)); split("Dreepy line after first turn",'Dragapult',lambda m,s,T: next((sum(x[0] in("Dreepy","Drakloak") for x in t["theirs"]) for t in T if t["who"]!=s and any(u["who"]==s for u in T[:T.index(t)+1])),None))
split("",'Dragapult',inplay("Manaphy",2),"Chien-Pao"); split("",'Dragapult',used("Battle Cage")); split("",'Dragapult',did("attack","Blood Moon")); 
for f in ("Charizard","Chien-Pao","Festival","Gardevoir","Miraidon"): split("",'Dragapult',did("attack","Blood Moon"),f)
split("",'Dragapult',foe_did("attack","Ghost Eye"),"Gardevoir")
print()
split("Bench after first turn",'Festival',lambda m,s,T: next((len(t["theirs"])-1 for t in T if t["who"]!=s and any(u["who"]==s for u in T[:T.index(t)+1])),None))
split("",'Festival',inplay("Manaphy",2),"Chien-Pao"); split("",'Festival',inplay("Thwackey",2)); split("",'Festival',inplay("Thwackey",3)); split("",'Festival',used("Black Belt's Training")); split("",'Festival',foe_did("attack","Scorching Earth"),"Charizard"); split("",'Festival',foe_did("attack","Amp You Very Much"),"Miraidon"); split("",'Festival',did("attack","Rapid Draw"))
print()
split("",'Gardevoir',inplay("Manaphy",2),"Chien-Pao"); split("",'Gardevoir',did("attack","Ghost Eye"));
for f in ("Charizard","Chien-Pao","Dragapult","Festival","Miraidon"): split("",'Gardevoir',did("attack","Ghost Eye"),f)
split("",'Gardevoir',did("ability","Munkidori")); split("",'Gardevoir',did("attack","Balloon Blast")); split("",'Gardevoir',did("attack","Roaring Scream")); split("",'Gardevoir',foe_did("attack","Electro Fall"),"Miraidon"); split("Kirlia at own third turn",'Gardevoir',lambda m,s,T: next((sum(x[0]=="Kirlia" for x in t["mine"]) for t in T if t["who"]==s and t["n"]==3),None))
split("",'Gardevoir',foe_did("ability","Dusknoir"),"Charizard"); split("",'Gardevoir',used("Secret Box"))
print()
split("",'Miraidon',did("attack","Volt Cyclone")); split("",'Miraidon',did("attack","Amp You Very Much"))
for f in ("Charizard","Chien-Pao","Dragapult","Festival","Gardevoir"): split("",'Miraidon',did("attack","Amp You Very Much"),f); split("",'Miraidon',did("attack","Volt Cyclone"),f); split("",'Miraidon',did("attack","Electro Fall"),f); split("",'Miraidon',did("attack","Photon Blaster"),f)
split("",'Miraidon',used("Battle Cage"),"Dragapult"); split("Generators in the first two turns",'Miraidon',lambda m,s,T: min(3,sum(e[0]=="play" and e[1]==s and e[2]=="Electric Generator" for t in T if t["who"]==s and t["n"]<=2 for e in t["ev"])))
