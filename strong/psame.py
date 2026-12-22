"""Pokemon: matches by fixed seeds, some moves at random: a digest of every move, and the cpu time; plain against compiled"""
import sys,random,hashlib,time; sys.path.insert(0,'.')
from src.ai.pokemon import bot as B, registry as R
from src.ai.pokemon.port import SEATS,PORT
from src.ai.pokemon.think import Effort
from src.engine import pokemon_core as C
names=sorted({p[0] for p in R.pairings()}); out=[]; t=time.process_time()
for s in range(int(sys.argv[1])):
    rng=random.Random(s); g=R.build_match(s,rng.choice(names),rng.choice(names),lambda x:None,lambda x:None).game; acts=[]
    bots=[B.Bot(SEATS[i],l,random.Random(s*2+i),e) for i,(l,e) in enumerate((('hard',Effort(8,8,1)),('regular',Effort(4,6,0))))]
    while not g.over and g.turn<100 and len(acts)<3000:
        m=rng.choice(PORT.moves(g)) if rng.random()<.1 else bots[C.mover(g)].move(g); acts.append(m); C.make(g,m)
    out.append((g.winner,g.turn,len(acts),hashlib.md5(repr(acts).encode()).hexdigest()[:8]))
print(C.__file__[-16:],hashlib.md5(repr(out).encode()).hexdigest(),out[:3],'%.1f s'%(time.process_time()-t))
