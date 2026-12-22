import lab,sys,random,see,statistics as st
from lab import C,B
from src.ai.clankers.port import deal_hidden
seed,x,y=int(sys.argv[1]),sys.argv[2],sys.argv[3]; mk=lab.level('hard'); bots=[mk(q,random.Random(seed+i)) for i,q in enumerate(C.SEATS)]; s=C.new_game(seed,x,y); s.log=None; rng=random.Random(seed); stop=int(sys.argv[4])
while (w:=C.to_move(s)) is not None:
    if s.turn==stop and w[1]=='main': break
    C.do(s,bots[w[0]].move(s))
print('turn',s.turn,'hand',[(s.names[c].name,s.names[c].cost) for c in s.seats[s.active].hand]); print(see.show(s)); me=s.active
for lv in (B.QUICKEST,B.QUICKER,B.HARD):
    r=[]; T=[]
    for k in range(40):
        d=C.clone(s); deal_hidden(d,me,rng); r.append(B.play_on(d,me,random.Random(k),999,lv)); T.append(d.turn)
    print('play on',lv.beam,st.mean(r),'turns',sorted(T)[20])
