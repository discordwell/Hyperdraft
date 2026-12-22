"""the judge in the tree against the fit on the raw features"""
from kinlab import *
import json,math; from gen import feats; from src.ai.kindling import judge as J
w=json.load(open(sys.argv[1])); bad=0;n=0
for s in range(20):
    ds=list(DECKS); st=C.new_state(BOOK,(DECKS[ds[s%6]].cards,DECKS[ds[(s+1)%6]].cards),s); r=random.Random(s); t=0
    while st.winner is None and st.turn<60:
        a,k=C.to_move(st)
        if k=='main' and st.turn!=t:
            t=st.turn; z=w['c']+sum(w['w'].get(k,0)*v for k,v in feats(st,a).items()); y=J.judge(st,a); n+=1; bad+=abs(z-y)>.03
            assert abs(J.judge(st,1-a)+y)<1e-9
            if abs(z-y)>.03 and bad<4: print(z,y)
        C.do(st,Q.pick(st,r))
print(n,'positions',bad,'differ')
