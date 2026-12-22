"""Pokemon: what play-outs of several lengths say after each turn of Hard against how Hard v Hard ended.   pcal.py MATCHES PROCS"""
import sys,os,random,collections,math; sys.path.insert(0,os.getcwd())
from multiprocessing import Pool
from src.ai.pokemon import bot as B, registry as R, think as T_
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.value import Value
from src.ai.pokemon.port import SEATS,PORT
from src.ai.core.fork import fork_for_seat
from src.engine import pokemon_core as C
D=sorted({p[0] for p in R.pairings()}); T=(0,1,2,4,8,200); P,V=Policy(),Value()
def ests(g,me,rng,n=16):
    out=[0.0]*len(T)
    for _ in range(n):
        w=fork_for_seat(g,SEATS[me],PORT,random.Random(rng.getrandbits(32)))
        for i,t in enumerate(T): out[i]+=T_.chance(T_.run_on(w.copied(),P,w.turn+t),me,V)
    return [x/n for x in out]
def one(s):
    d=D[s%len(D)]; g=R.build_match(s,d,d,lambda x:None,lambda x:None).game; bots=[B.Bot(SEATS[i],'hard',random.Random(s*2+i)) for i in (0,1)]; rng=random.Random(s); rows=[]
    while not g.over and g.turn<100:
        turn,who=g.turn,g.mover; C.make(g,bots[C.mover(g)].move(g))
        if turn and g.turn!=turn and not g.over and g.asked is None: rows.append((turn,who,ests(g,who,rng),0))
    return s,d,g.winner,rows,[]
def say(ends,n,acc,sq):
    print(ends,n,'positions')
    for i,t in enumerate(T): print(f'{t:3} turns: square {sq[i]/n:.4f}  ',' | '.join(f'said {100*a[1]/a[0]:.0f} was {100*a[2]/a[0]:.0f} (n {a[0]})' for k,a in sorted(acc[i].items())))
    sys.stdout.flush()
if __name__=='__main__':
    acc=[collections.defaultdict(lambda:[0,0.0,0]) for _ in T]; sq=[0.0]*len(T); n=0; ends=collections.Counter()
    with Pool(int(sys.argv[2])) as pool:
        for s,d,won,rows,log in pool.imap_unordered(one,range(5000,5000+int(sys.argv[1]))):
            ends[won]+=1
            if sum(ends.values())%20==0 and n: say(ends,n,acc,sq)
            for turn,who,ps,at in rows:
                y=.5 if won is None else float(won==who); n+=1
                for i,p in enumerate(ps): a=acc[i][min(int(p*5),4)]; a[0]+=1; a[1]+=p; a[2]+=y; sq[i]+=(p-y)**2
    say(ends,n,acc,sq)
