from kinlab import *
d=list(DECKS); st=C.new_state(BOOK,(DECKS[d[0]].cards,DECKS[d[1]].cards),0); rs=(random.Random(0),random.Random(99))
while st.winner is None and st.turn<8:
    w=C.to_move(st)[0]; m=Q.pick(st,rs[w]); 
    if st.turn>=6: print(st.turn,m,C.key(st)); print()
    C.do(st,m)
