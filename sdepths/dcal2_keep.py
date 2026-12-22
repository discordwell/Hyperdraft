"""Depths: how well a foe's turn is foreseen by the greedy player and by a small beam.   dcal2.py MATCHES PROCS [DEALS]"""
import sys,os,random,time; sys.path.insert(0,os.getcwd())
from multiprocessing import Pool
from src.engine import depths_core as C
from src.ai.depths import think as T, bot as B
from src.cards.depths.fleets import FLEETS
D=list(FLEETS); N=int(sys.argv[3]) if len(sys.argv)>3 else 12
def mini(beam):
    def f(sea,me,rng):
        if sea.winner is None:
            t=T.Thinker(C.to_move(sea),T.Effort(beam=beam,ends=1,worlds=1,steps=12),rng)
            sea=max(t._beam(sea,lambda:False),key=lambda e:e[0])[2]
            if sea.winner is None: C.do(sea,T.END)
        return float(sea.winner==me) if sea.winner is not None else T.chance(T.JUDGE.value(sea,me))
    return f
def ahead(k): return lambda sea,me,rng: T.carry_on(sea,me,k)
WAYS={'now':ahead(0),'quick1':ahead(1),'quick3':ahead(3),'beam1':mini(1),'beam2':mini(2),'beam4':mini(4)}
def one(s):
    a,b=D[s%4],D[s//4%4]; sea=C.new_sea((FLEETS[a],FLEETS[b]),s); eff=B.LEVELS['hard'].effort._replace(tries=60)
    bots=[T.Thinker(j,eff,random.Random(s*2+j)) for j in (0,1)]; plan=[[],[]]; rng=random.Random(s); rows=[]; cost=[0.0]*len(WAYS)
    while sea.winner is None and sea.turn<100:
        w=C.to_move(sea); turn=sea.turn
        if sea.shot is not None: plan[w]=[]; m=bots[w].answer(sea)
        else:
            if not plan[w] or plan[w][0] not in C.moves(sea): plan[w]=bots[w].turn(sea)
            m=plan[w].pop(0)
            if m.kind in B.LEARNS: plan[w]=[]
        C.do(sea,m)
        if sea.winner is None and sea.turn!=turn:
            out=[0.0]*len(WAYS)
            for _ in range(N):
                world=sea.copy(); T.redeal(world,w,rng)
                for i,f in enumerate(WAYS.values()):
                    t0=time.process_time(); out[i]+=f(world.copy(),w,rng); cost[i]+=time.process_time()-t0
            rows.append((sea.turn,w,[x/N for x in out],T.JUDGE.value(sea,w)))
    return s,(a,b),sea.winner,rows,cost
if __name__=='__main__':
    import math,collections
    sq=[0.0]*len(WAYS); n=0; k=0; cost=[0.0]*len(WAYS); d=[[] for _ in WAYS]; bias=[0.0]*len(WAYS)
    with Pool(int(sys.argv[2])) as pool:
        for s,_,won,rows,cs in pool.imap_unordered(one,range(8000,8000+int(sys.argv[1]))):
            if won is None: continue
            k+=1
            for i,c in enumerate(cs): cost[i]+=c
            base=sum((float(won==who)-ps[1])**2 for _,who,ps,_ in rows)
            for i in range(len(WAYS)): d[i].append(sum((float(won==who)-ps[i])**2 for _,who,ps,_ in rows)-base)
            for turn,who,ps,_ in rows:
                n+=1
                for i,p in enumerate(ps): sq[i]+=(p-float(won==who))**2; bias[i]+=p-float(won==who)
            if k%20==0:
                print(k,'matches',n,'positions')
                for i,t in enumerate(WAYS):
                    m=sum(d[i])/k; se=math.sqrt(sum((x-m)**2 for x in d[i])/k/k); print(f'{t:7}: square {sq[i]/n:.4f}, less quick1 {m*k/n:+.4f} (+-{1.96*se*k/n:.4f}), says {100*bias[i]/n:+.1f} too much, {1000*cost[i]/n/N:.2f} ms',flush=True)
