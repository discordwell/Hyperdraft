"""random moves and the quick player over all decks on the compiled core: which calls does the compiler's typing refuse?"""
import sys,random,time,traceback,collections; sys.path.insert(0,'.')
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B, quick as Q
D=sorted(DECKS); rng=random.Random(int(sys.argv[2])); bad=collections.Counter(); n=0; until=time.time()+float(sys.argv[1])
while time.time()<until:
    st=C.new_state(BOOK,(DECKS[rng.choice(D)].cards,DECKS[rng.choice(D)].cards),rng.getrandbits(30)); n+=1; p=rng.random()
    if rng.random()<.5: st.events=[]
    try:
        while st.winner is None and st.turn<100:
            C.do(st,rng.choice(C.moves(st)) if rng.random()<p else Q.pick(st,rng)); w=st.copy(); P.redeal(w,rng.randrange(2),rng)
        Q.chance(st,0)
    except Exception as e:
        tb=traceback.extract_tb(e.__traceback__); bad[(type(e).__name__,str(e)[:90],' < '.join(f'{f.filename.split("/")[-1]}:{f.lineno}' for f in tb[::-1][:3]))]+=1
print(n,'matches'); [print(v,k) for k,v in bad.most_common(20)]
