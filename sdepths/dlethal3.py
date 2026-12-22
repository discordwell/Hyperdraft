"""Depths: does a way of playing the foe's turn foresee that Hard sinks the Flagship in it?   dlethal.py MATCHES PROCS [WORLDS]"""
import sys,os,random,time,math,collections; sys.path.insert(0,os.getcwd()); sys.path.insert(0,'/tmp/sdepths')
from multiprocessing import Pool
from dcal2 import C,T,B,FLEETS,D,mini
def quick(sea,me,rng): return T.carry_on(sea,me,1)
def dead(f):
    def g(sea,me,rng): return float(f(sea,me,rng)==0.0)
    return g
def beam(k):
    def f(sea,me,rng):
        t=T.Thinker(C.to_move(sea),T.Effort(beam=k,ends=1,worlds=1,steps=14),rng)
        return float(any(e[2].winner==1-me for e in t._beam(sea,lambda:False)))
    return f
from src.ai.depths.win import Win
def sure(k):
    def f(sea,me,rng): return float(Win(sea).found(sea,k,lambda:False)) if sea.winner is None else float(sea.winner!=me)
    return f
def opened(k):
    def f(sea,me,rng): return float(Win(sea,True).found(sea,k,lambda:False)) if sea.winner is None else float(sea.winner!=me)
    return f
def either(b):
    a=dead(quick)
    return lambda sea,me,rng: a(sea.copy(),me,rng) or b(sea,me,rng)
WAYS={'quick':dead(quick),'q+open40':either(opened(40)),'q+open120':either(opened(120)),'q+open400':either(opened(400)),'q+sure40':either(sure(40)),'q+sure120':either(sure(120))}
N=int(sys.argv[3]) if len(sys.argv)>3 else 8
def one(s):
    a,b=D[s%4],D[s//4%4]; sea=C.new_sea((FLEETS[a],FLEETS[b]),s); eff=B.LEVELS['hard'].effort._replace(tries=60)
    bots=[T.Thinker(j,eff,random.Random(s*2+j)) for j in (0,1)]; turn_=lambda b,sea: (lambda m: [m] if m is not None else b.turn(sea))(b.sure(sea)); plan=[[],[]]; rng=random.Random(s); rows=[]; cost=[0.0]*len(WAYS)
    while sea.winner is None and sea.turn<100:
        w=C.to_move(sea); turn=sea.turn
        if sea.shot is not None: plan[w]=[]; m=bots[w].answer(sea)
        else:
            if not plan[w] or plan[w][0] not in C.moves(sea): plan[w]=turn_(bots[w],sea)
            m=plan[w].pop(0)
            if m.kind in B.LEARNS: plan[w]=[]
        C.do(sea,m)
        if sea.winner is None and sea.turn!=turn and sea.boats[C.FLAG_IDS[w]].left<=16:
            out=[0.0]*len(WAYS)
            for _ in range(N):
                world=sea.copy(); T.redeal(world,w,rng)
                for i,f in enumerate(WAYS.values()):
                    t0=time.process_time(); out[i]+=f(world.copy(),w,rng); cost[i]+=time.process_time()-t0
            rows.append([sea.turn,w,[x/N for x in out],(a,b)[1-w],sea.boats[C.FLAG_IDS[w]].left])
    for r in rows: r.append(float(sea.winner==1-r[1] and sea.turn==r[0]))
    return rows,cost
if __name__=='__main__':
    n=k=0; sq=[0.0]*len(WAYS); ll=[0.0]*len(WAYS); cost=[0.0]*len(WAYS); by=collections.defaultdict(lambda:[0,0]+[0.0]*len(WAYS)); said=[[0,0] for _ in WAYS]; dead_n=0
    with Pool(int(sys.argv[2])) as pool:
        for rows,cs in pool.imap_unordered(one,range(8500,8500+int(sys.argv[1]))):
            k+=1
            for i,c in enumerate(cs): cost[i]+=c
            for turn,who,ps,foe,left,y in rows:
                n+=1; dead_n+=y; b=by[foe]; b[0]+=1; b[1]+=y
                for i,p in enumerate(ps):
                    sq[i]+=(p-y)**2; b[2+i]+=p; q=min(max(p,.03),.97); ll[i]-=math.log(q if y else 1-q); said[i][int(y)]+=p
            if k%15==0:
                print(k,'matches',n,'positions, sunk next turn',dead_n)
                for i,t in enumerate(WAYS): print(f'{t:9} square {sq[i]/n:.4f} logloss {ll[i]/n:.4f}; says {said[i][1]/max(1,dead_n):.2f} where it was sunk, {said[i][0]/max(1,n-dead_n):.3f} where not; {1000*cost[i]/n/N:.2f} ms')
                print('  '.join(f'{f}: {b[0]:.0f} pos, sunk {b[1]:.0f}, said '+' '.join(f'{x:.0f}' for x in b[2:]) for f,b in by.items()),flush=True)
