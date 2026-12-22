from kinlab import *
import json
d=list(DECKS); st=C.new_state(BOOK,(DECKS[d[0]].cards,DECKS[d[1]].cards),0); rs=(random.Random(0),random.Random(99)); out=[]
while st.winner is None and st.turn<20:
    w=C.to_move(st)[0]; r=rs[w]; s0=hash(r.getstate()); m=Q.pick(st,r); out.append((st.turn,repr(m),s0,hash(r.getstate()),hash(str(C.key(st)))%1000)); C.do(st,m)
json.dump(out,open(sys.argv[1],'w'))
