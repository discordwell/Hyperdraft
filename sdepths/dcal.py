"""Depths: what play-outs of several lengths say after each turn of Hard, against how Hard v Hard ended.   dcal.py MATCHES PROCS [DEALS]"""
import sys,os,random,collections,time; sys.path.insert(0,os.getcwd())
from multiprocessing import Pool
from src.engine import depths_core as C
from src.ai.depths import think as T, bot as B
from src.cards.depths.fleets import FLEETS
D=list(FLEETS); TS=(0,1,2,3,4,6,8); N=int(sys.argv[3]) if len(sys.argv)>3 else 16
def one(s):
    a,b=D[s%4],D[s//4%4]; sea=C.new_sea((FLEETS[a],FLEETS[b]),s); eff=B.LEVELS['hard'].effort._replace(tries=60)
    bots=[T.Thinker(j,eff,random.Random(s*2+j)) for j in (0,1)]; plan=[[],[]]; rng=random.Random(s); rows=[]; cost=[0.0]*len(TS)
    while sea.winner is None and sea.turn<100:
        w=C.to_move(sea); turn=sea.turn
        if sea.shot is not None: plan[w]=[]; m=bots[w].answer(sea)
        else:
            if not plan[w] or plan[w][0] not in C.moves(sea): plan[w]=bots[w].turn(sea)
            m=plan[w].pop(0)
            if m.kind in B.LEARNS: plan[w]=[]
        C.do(sea,m)
        if sea.winner is None and sea.turn!=turn:
            out=[0.0]*len(TS)
            for _ in range(N):
                world=sea.copy(); T.redeal(world,w,rng)
                for i,t in enumerate(TS):
                    t0=time.process_time(); out[i]+=T.carry_on(world.copy(),w,t); cost[i]+=time.process_time()-t0
            rows.append((sea.turn,w,[x/N for x in out]))
    return s,(a,b),sea.winner,rows,cost
if __name__=='__main__':
    acc=[collections.defaultdict(lambda:[0,0.0,0]) for _ in TS]; sq=[0.0]*len(TS); n=0; k=0; cost=[0.0]*len(TS)
    with Pool(int(sys.argv[2])) as pool:
        for s,d,won,rows,cs in pool.imap_unordered(one,range(7000,7000+int(sys.argv[1]))):
            if won is None: continue
            k+=1
            for i,c in enumerate(cs): cost[i]+=c
            for turn,who,ps in rows:
                y=float(won==who); n+=1
                for i,p in enumerate(ps): a=acc[i][min(int(p*5),4)]; a[0]+=1; a[1]+=p; a[2]+=y; sq[i]+=(p-y)**2
            if k%20==0:
                print(k,'matches',n,'positions')
                for i,t in enumerate(TS): print(f'{t:3} turns: square {sq[i]/n:.4f}, {1000*cost[i]/n/N:.2f} ms ',' | '.join(f'said {100*a[1]/a[0]:.0f} was {100*a[2]/a[0]:.0f} (n {a[0]})' for _,a in sorted(acc[i].items())),flush=True)
