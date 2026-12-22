import sys,random,math
sys.path.insert(0,'~/wt/yugioh-balance/scripts/table')
import duel_learn as L
from src.ai.yugioh import judge as J, sense as S
from src.engine import yugioh_core as Y
r=random.Random(3); n=0; worst=[0,0,0]
for g in range(60):
    a,b,d=L.deal(r)
    while d.over is None and d.turn<60:
        me=d.ask.seat
        v=sum(J.NUMBERS.get(k,0)*x for k,x in L.side(d,me)); worst[0]=max(worst[0],abs(v-J.side(d,me)))
        ms=[m for m in Y.moves(d) if m[0]!='guess']
        for m,l in zip(ms,S.look(d,ms)):
            t=sum(S.HABITS.get(k,0)*x for k,x in L.traits(d,me,m,l)); 
            if abs(t-S.lean(d,me,m,l))>1e-6 and worst[1]==0: print(m,L.traits(d,me,m,l),t,S.lean(d,me,m,l)); worst[1]=1
            n+=1
        Y.take(d,S.quick(d,r))
print(n,'moves; largest differences',worst)
