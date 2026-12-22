import sys,os; sys.path.insert(0,os.environ["SNAP"]); sys.path.insert(1,"/tmp/mcb")
import random,src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
w=C.new_world((W.DECKS["raider"],W.DECKS["compleated"]),8); w.log=None
m=C.raise_token(w,0,"Hidden Creeper","foe1"); C.apply(w,("end",)); C.apply(w,("end",))
print(w.turn,w.me,m.tired,m.fresh,C.power(w,w.pieces[m.id]),C.targets_of(w,w.pieces[m.id]))
print(B.value(w,0)); 
for t in C.targets_of(w,w.pieces[m.id]):
    c=w.copy(); C.apply(c,("strike",m.id,t)); print(t,B.value(c,0), c.seats[1].hp, m.id in c.pieces)
