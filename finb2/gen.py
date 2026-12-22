"""gen.py OUT JUDGE secs procs seed : positions of quick matches"""
import sys,os,random,time,json
sys.argv,av=['x'],sys.argv; sys.path.insert(0,'/tmp/finb2')
import lab
from lab import C,F,S,M
from src.ai.finance import judge as J
from multiprocessing import Pool
OUT,JN,SECS,PROCS,SEED=av[1],av[2],float(av[3]),int(av[4]),int(av[5])
def one(rng,bases):
    D=list(F.DECKS); a,b=rng.choice(D),rng.choice(D)
    f=C.new_floor(rng.getrandbits(40),(F.deck(a),F.deck(b))); f.log=None
    js=[]
    for d in (a,b):
        w=rng.choice(bases).weights
        if w and rng.random()<.6:
            w=dict(w)
            for c in rng.sample(sorted(F.DECKS[d]),3):
                x=rng.choice((-.5,.4,.8)); w['floor.'+c]=w.get('floor.'+c,0)+x
                if C.CARDS[c].kind=='order': w['hand.'+c]=w.get('hand.'+c,0)-abs(x)
        js.append(J.Judge(w))
    ms=[M.Mind(i,S.Level(width=1,nodes=60 if rng.random()<.3 else 100),rng,js[i]) for i in (0,1)]
    rows=[]; day=-1
    while f.winner is None and f.turn<90:
        if f.phase=='main' and f.ask is None and f.turn!=day:
            day=f.turn
            if rng.random()<.45: rows.append((f.active,J.features(f)))
            m=ms[f.active]
            if rng.random()<.08:                      # now and then not the best line
                ls=S.plan(f,f.active,S.Level(width=1,nodes=90),m.judge)
                g=rng.choice(ls[:6]).floor
                f=g
                if f.winner is None: C.apply(f,('end',))
                continue
        i=C.to_move(f); C.apply(f,ms[i].move(f))
    for s,r in rows:
        x,y=(a,b) if s==0 else (b,a)
        if x!=y: r['~d.'+x]=1.0; r['~d.'+y]=-1.0; r['~p.'+min(x,y)+'/'+max(x,y)]=1.0 if x<y else -1.0
    return rows,f.winner
def work(n):
    rng=random.Random(f'{SEED}:{n}'); base=[lab.JD(x) for x in JN.split(',')]; end=time.time()+SECS; k=p=0
    with open(f'{OUT}.{SEED}-{n}','w') as o:
        while time.time()<end:
            rows,w=one(rng,base); k+=1
            if w is None: continue
            for s,r in rows: o.write(json.dumps([int(s==w),{a:round(x,3) for a,x in r.items() if x}])+'\n'); p+=1
    return k,p
if __name__=='__main__':
    with Pool(PROCS) as p: r=p.map(work,range(PROCS))
    print(sum(a for a,_ in r),'matches',sum(b for _,b in r),'positions')
