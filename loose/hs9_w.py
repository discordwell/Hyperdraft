import sys,os
sys.path.insert(0,os.getcwd()); sys.path.insert(0,os.path.expanduser('~/lab/hs-ninth'))
from speed import positions
import truth
from src.table.games import hearthstone as H
from src.engine.hearthstone_core import *
for i,g in enumerate(positions(8)):
    if i%5 or g.core.phase!="main": continue
    w=H._strikers(g.core,1,1)
    if w is None or w.sides[0].cls!="Warlock" or w.sides[1].cls!="Paladin": continue
    t=H._most(w,1); f=H._fire(w,1,t)
    if (t,f[0])!=(12,5): continue
    s=w.sides[0]
    print(s.mana,s.max_mana if hasattr(s,'max_mana') else '',[(x.card.key,x.down,w.cost(0,x.card)) for x in s.hearth],len(s.hand),s.power_used,s.tended, s.life,[(m.key,m.atk,m.hp,m.swings,m.kw) for m in s.board],w.sides[1].life,w.sides[1].armor)
    print(f)
    foe=0
    for st in H._powered(w,1):
        x=st.clone(); x.sides[0].hand=x.sides[0].hand[:9]
        x.do(Move("take",32)); c=next(c for c in x.sides[0].hand if c.id==32)
        for m in x.plays(0,c):
            n=H._surely(x,m)
            print("power" if st is not w else "", m, n and (n.sides[1].hurt-w.sides[1].hurt, H._most(n,1), [(q.key,q.atk,n.attack_of(0,q),q.hp,q.swings) for q in n.sides[0].board], n.ask))
