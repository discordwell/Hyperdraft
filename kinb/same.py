from kinlab import *
import hashlib
spec=sys.argv[1]; h=[]
for i in range(int(sys.argv[2])):
    d=list(DECKS); st=C.new_state(BOOK,(DECKS[d[i%6]].cards,DECKS[d[(i//6+i+1)%6]].cards),i); bots=(mk(spec,0,i),mk(spec,1,i+99)); n=0
    while st.winner is None and st.turn<100:
        m=bots[C.to_move(st)[0]](st); n+=1; h.append((i,st.turn,n,(m.kind,m.source,m.targets,m.form,m.n,m.light))); C.do(st,m)
import json; json.dump(h,open(sys.argv[3],'w')); print(len(h),hashlib.md5(json.dumps(h).encode()).hexdigest())
