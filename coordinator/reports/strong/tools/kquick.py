"""the quick player of this tree against the one in the file named (same decks, both seats); then play_on's word against it"""
import sys,random,importlib.util,time; sys.path.insert(0,'.')
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import quick as N
sp=importlib.util.spec_from_file_location('oldq',sys.argv[1]); O=importlib.util.module_from_spec(sp); sp.loader.exec_module(O)
D=sorted(DECKS); n=int(sys.argv[2]); w=0; k=0
for s in range(n):
    d=D[s%len(D)]
    for me in (0,1):
        st=C.new_state(BOOK,(DECKS[d].cards,DECKS[d].cards),s); r=random.Random(s*2+me)
        while st.winner is None and st.turn<140: C.do(st,(N if C.to_move(st)[0]==me else O).pick(st,r))
        w+=.5 if st.winner is None else st.winner==me; k+=1
print('new quick v old quick',f'{100*w/k:.1f} of {k}')
