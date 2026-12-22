"""random moves over all decks on the compiled core: which calls does the compiler's typing refuse?"""
import sys,random,time,traceback,collections; sys.path.insert(0,'.')
from src.ai.pokemon import registry as R, think as T
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.value import Value
from src.ai.pokemon.port import PORT,SEATS
from src.ai.core.fork import fork_for_seat
from src.engine import pokemon_core as C
D=sorted({p[0] for p in R.pairings()}); rng=random.Random(int(sys.argv[2])); bad=collections.Counter(); n=0; until=time.time()+float(sys.argv[1]); P,V=Policy(),Value()
while time.time()<until:
    g=R.build_match(rng.getrandbits(30),rng.choice(D),rng.choice(D),lambda x:None,lambda x:None).game; n+=1; p=rng.random(); k=0
    try:
        while not g.over and g.turn<100 and k<3000:
            k+=1; me=C.mover(g); o=T.options(g); C.make(g,rng.choice(PORT.moves(g)) if rng.random()<p else P.best(g,me,o) if len(o)>1 else o[0])
            if k%9==0: fork_for_seat(g,SEATS[rng.randrange(2)],PORT,rng); V(g,0)
    except Exception as e:
        tb=traceback.extract_tb(e.__traceback__); bad[(type(e).__name__,str(e)[:90],' < '.join(f'{f.filename.split("/")[-1]}:{f.lineno}' for f in tb[::-1][:3]))]+=1
print(n,'matches'); [print(v,k) for k,v in bad.most_common(20)]
