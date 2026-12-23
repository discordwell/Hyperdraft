import sys; sys.path.insert(0,'~/wt/library')
from src.ai.minecraft.port import new_game
from src.cards.minecraft import world as K
from src.engine import minecraft_core as C
T=lambda m:''.join(f'{n}{k}' for n,k in zip(m,'wsird') if n) or '0'
done=set()
for deck,card in (('builder',"Alex's Scout"),('miner',"Alex's Scout"),('horrors','Hollowed Villager'),('builder',"Steve's Helper"),('builder',"Villager Mason"),('compleated','Compleated Villager'),('miner','Allay Courier')):
    for seed in range(3000):
        w=new_game((K.DECKS[deck],K.DECKS['raider']),seed).world
        while w.ask: C.apply(w,C.legal(w)[0]) if hasattr(C,'legal') else None
        i=w.me; s=w.seats[i]
        if i!=0: continue
        h=[c for c in s.hand if w.card(c).name==card]
        if not h: continue
        L=[f for f in dir(C) if f in('legal','acts','actions','options')]
        A=getattr(C,L[0])
        for lane in range(3):
            x=w.copy(); b=T(x.seats[i].mats); ms=[m for m in A(x) if m[0]=='play' and m[1]==h[0] and str(m[2])==f'lane{lane}']
            if not ms: print(deck,card,'lane',lane,'cannot; places',sorted({m[2] for m in A(x) if m[0]=='play' and m[1]==h[0]})[:4]); continue
            C.apply(x,ms[0]); a=T(x.seats[i].mats); wk=[m for m in A(x) if m[0]=='work']
            if wk: C.apply(x,wk[0])
            print(f'{deck:10} {card:20} lane {lane}: has {b}, after playing {a}, after its work {T(x.seats[i].mats)}','works the turn it comes' if wk else 'waits a turn','; the player may still mine:',[m[1] for m in A(x) if m[0]=='mine'])
        break
