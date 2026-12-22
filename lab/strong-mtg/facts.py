"""facts(world, seat): what a learned judge may look at, by name. Symmetric where it can be: mine less theirs."""
from src.ai.mtg import worth as W, quick as Q
from src.engine.queries import get_power, get_toughness, is_creature
from src.engine.types import CardType
def facts(w, seat):
    s=w.state; foe=next(p for p in s.players if p!=seat); f={}
    v=W.value(w,W.Eye.of(w,seat),Q.WORK,W.QUICK)
    f["kill"]=(v>400)-(v<-400); f["worth"]=0.0 if abs(v)>400 else max(-90,min(90,v))/28
    f["move"]=1.0 if s.active_player==seat else -1.0
    a,b=s.players[seat].life,s.players[foe].life
    for k in (3,6,10,15,20,28): f[f"life{k}"]=(min(a,k)-min(b,k))/k
    side={seat:1,foe:-1}; n={"lands":0,"power":0,"tough":0,"bodies":0,"ready":0}
    for o in map(s.objects.get,s.zones["battlefield"].objects):
        g=side[o.controller]; land=CardType.LAND in o.characteristics.types
        n["lands"]+=g*land
        if is_creature(o,s):
            n["power"]+=g*min(12,max(0,get_power(o,s))); n["tough"]+=g*min(12,get_toughness(o,s)); n["bodies"]+=g
        if not land: f["on:"+o.name]=f.get("on:"+o.name,0)+g
    for k,x in n.items(): f[k]=x/5
    H=[s.objects[i] for i in s.zones[f"hand_{seat}"].objects]
    f["mine"]=len(H)/3; f["theirs"]=len(s.zones[f"hand_{foe}"].objects)/3
    for o in H:
        k="land" if CardType.LAND in o.characteristics.types else o.name
        f["in:"+k]=f.get("in:"+k,0)+1
    la,lb=(len(s.zones[f"library_{p}"].objects) for p in (seat,foe))
    f["books"]=(min(la,12)-min(lb,12))/6; f["one"]=1.0
    late=min(1.0,max(0,s.turn_number-6)/14); f["late*cards"]=late*(len(H)-len(s.zones[f"hand_{foe}"].objects))/3; f["late*worth"]=late*f["worth"]
    return {k:round(x,3) for k,x in f.items() if x}
