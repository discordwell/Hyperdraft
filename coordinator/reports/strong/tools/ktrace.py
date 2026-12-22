import sys,random,collections; sys.path.insert(0,'.')
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B, quick as Q
s,want=int(sys.argv[1]),int(sys.argv[2]); D=sorted(DECKS); d=D[s%len(D)]
st=C.new_state(BOOK,(DECKS[d].cards,DECKS[d].cards),s); bots=[B.Bot(P.SEATS[i],B.HARD,random.Random(s*2+i)) for i in (0,1)]
while st.winner is None and st.turn<140:
    who=C.to_move(st)[0]; turn=st.turn; m=bots[who].move(st); C.do(st,m)
    if st.turn!=turn and turn==want: break
def show(st):
    for i,x in enumerate(st.sides): print(' ',i,'candles',x.candles,'hand',len(x.hand),'deck',len(x.deck),'front',x.front and (x.front.form.id,C.left(st,x.front),x.front.lights,'asleep' if x.front.asleep else '','guard',x.front.guard),'bench',[(b.form.id,C.left(st,b),b.lights) for b in x.bench],'ghosts',[g[1].id for g in x.ghosts],'reach',Q.reach(st,i,1))
print('after turn',turn,'of',who,'now turn',st.turn,'active',st.active,C.to_move(st)); show(st)
for t in (0,1,2,3,4,6,10,40):
    r=random.Random(1); v=[]; n=collections.Counter()
    for _ in range(60): w=st.copy(); P.redeal(w,who,r); v.append(Q.play_on(w,who,r,t)); n[w.winner]+=1
    print(t,'turns: mean %.2f'%(sum(v)/60),dict(n))
r=random.Random(3); w=st.copy(); P.redeal(w,who,r)
for _ in range(60):
    if w.winner is not None or w.turn>st.turn+5: break
    m=Q.pick(w,r); print('   ',w.turn,C.to_move(w)[0],P.move_id(m),[x.candles for x in w.sides]); C.do(w,m)
print(w.winner,w.cause); show(w); print('chance',Q.chance(w,who))
