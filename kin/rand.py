import sys,random,time,collections
sys.path.insert(0,'~/wt/kin')
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
t=time.time(); n=0; used=collections.Counter(); ends=collections.Counter(); turns=[]
ids=list(DECKS)
for g in range(int(sys.argv[1])):
    a,b=ids[g%6],ids[(g//6)%6]
    st=C.new_state(BOOK,(DECKS[a].cards,DECKS[b].cards),g); r=random.Random(g); st.events=[]
    for i in range(3000):
        if C.to_move(st) is None: break
        ms=C.moves(st); assert ms,(st.phase,)
        m=r.choice(ms); c=st.copy(); C.key(c)
        st.events=[]; C.do(st,m); n+=1
        if m.kind=='grow': used[m.form]+=1
    ends[(st.winner is not None and st.cause if 'fell' not in st.cause else 'fell')]+=1; turns.append(st.turn)
print(n,'moves',round((time.time()-t)/n*1e6),'us each',ends,sorted(turns)[len(turns)//2]); print(len(BOOK.cards)); print(used)
