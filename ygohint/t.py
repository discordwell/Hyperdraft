import sys; sys.path.insert(0,'~/wt/hints')
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
def duel():
    m=(["Luster Dragon"]*20,[]); d=Y.new_duel((m,m),1,0); Y.take(d,("end","",())); Y.take(d,("end","",())); 
    while d.ask.kind!="main": Y.take(d,Y.moves(d)[-1])
    return d
def add(d,seat,name,where,pos="atk"):
    cid="x%d"%len(d.name); d.name={**d.name,cid:name}; d.owner={**d.owner,cid:seat}
    if where=="hand": d.hand[seat].append(cid)
    elif where=="mon": Y.land(d,seat,cid,pos,"special"); d.mon(cid).born=d.mon(cid).moved=0
    else: d.back[seat][d.back[seat].index(None)]=Y.Back(cid,Y.CARDS[name],seat,False,0)
    return cid
# TER of the foe having swallowed; book of moon then attack
d=duel(); me=d.active; foe=1-me
t=add(d,foe,"Thousand-Eyes Restrict","mon"); big=add(d,me,"Blue-Eyes White Dragon","mon"); l=add(d,me,"Luster Dragon","mon")
Y.OPS["swallow"](d,foe,t,(big,)); print("TER atk",Y.attack_of(d,d.mon(t)), "my attacks",[m for m in Y.moves(d) if m[0]=="attack"])
e=d.copy(); r=add(e,me,"Ring of Destruction","back"); e.ask=Y.Ask(me,"main",None); Y.take(e,("play",r,(t,)))
while e.over is None and e.ask.kind=="respond": Y.take(e,Y.PASS)
print("ring: TER there",e.mon(t),"lp",e.lp)
b=add(d,me,"Book of Moon","hand"); Y.take(d,("play",b,(t,)))
while d.ask.kind=="respond": Y.take(d,Y.PASS)
print("moon attacks",[m for m in Y.moves(d) if m[0]=="attack"]); Y.take(d,("attack",l,(t,)))
while d.ask.kind=="respond": Y.take(d,Y.PASS)
print("TER after",d.mon(t),d.lp)
# monarch triggers though banished
d=duel(); me=d.active; foe=1-me
f=add(d,me,"Kuriboh","mon"); c=add(d,me,"Caius the Shadow Monarch","hand"); h=add(d,foe,"Bottomless Trap Hole","back"); v=add(d,foe,"Luster Dragon","mon")
Y.take(d,("summon",c,(f,))); print(d.ask); Y.take(d,("answer",h,()))
for _ in range(9):
    if d.ask.kind=="main": break
    Y.take(d,Y.PASS if d.ask.kind=="respond" else ("pick",c,(v,)))
print("caius",d.mon(c),"victim",d.mon(v))
# scapegoat on direct attack
d=duel(); me=d.active; foe=1-me
a=add(d,me,"Luster Dragon","mon"); a2=add(d,me,"Spear Dragon","mon"); s=add(d,foe,"Scapegoat","back")
Y.take(d,("attack",a,())); Y.take(d,("answer",s,()))
while d.ask.kind=="respond": Y.take(d,Y.PASS)
print("scapegoat lp",d.lp,"sheep",len(d.mons(foe)),"next",[m for m in Y.moves(d) if m[0]=="attack"])
# stealth bird twice
d=duel(); me=d.active; foe=1-me; s=add(d,me,"Stealth Bird","mon","set")
for _ in range(2):
    Y.take(d,("flip",s,()))
    while d.ask.kind=="respond": Y.take(d,Y.PASS)
    Y.take(d,("use",s,())); 
    for _ in range(12):
        if d.ask.kind=="main" and d.active==me and d.mon(s).moved<d.turn: break
        ms=Y.moves(d); Y.take(d,ms[-1] if d.ask.kind!="main" else ("end","",()))
    print("bird",d.lp,d.mon(s).pos)
